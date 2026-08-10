/**
 * Orquestador del pipeline OCR. Es el corazon compartido por las tres
 * plataformas: recibe un archivo, devuelve el Markdown y el registro de
 * integridad firmado. No toca UI ni almacenamiento.
 */

import { sha256Hex, buildIntegrityRecord } from "./integrity.js";
import { rasterizePdf, imageToDataUrl } from "./pdf.js";

export function isPdf(fileName, mimeType) {
  return mimeType === "application/pdf" || /\.pdf$/i.test(fileName || "");
}

/**
 * @param {object} params
 * @param {Blob}   params.blob          contenido del archivo
 * @param {string} params.fileName
 * @param {string} params.mimeType
 * @param {string} params.mode
 * @param {object} params.config        configuracion resuelta
 * @param {import("./lm-client.js").LMStudioClient} params.client
 * @param {string} params.platform      "chrome" | "tauri" | "capacitor"
 * @param {string} params.appVersion
 * @param {string} params.pdfjsUrl
 * @param {string} params.workerUrl
 * @param {(s:{percent:number,message:string})=>void} [params.onProgress]
 * @returns {Promise<{markdown:string, mdName:string, integrityName:string,
 *                    integrityJson:string, originalSha:string, mdSha:string,
 *                    timestamp:string, pageCount:number}>}
 */
export async function processFile(params) {
  const {
    blob,
    fileName,
    mimeType,
    mode,
    config,
    client,
    platform,
    appVersion,
    pdfjsUrl,
    workerUrl,
    onProgress = () => {}
  } = params;

  const prompt = config.prompts[mode];
  const temperature = config.temperatures[mode];

  onProgress({ percent: 2, message: "Calculando SHA-256 del original..." });
  const originalBuffer = await blob.arrayBuffer();
  const originalSha = await sha256Hex(originalBuffer);

  let pages;
  let pageCount;
  const pdf = isPdf(fileName, mimeType);

  if (pdf) {
    onProgress({ percent: 8, message: "Rasterizando PDF..." });
    const result = await rasterizePdf(originalBuffer, {
      pdfjsUrl,
      workerUrl,
      scale: config.pdfRenderScale,
      maxDimension: config.maxImageDimension,
      onProgress: ({ page, total }) =>
        onProgress({
          percent: 8 + (page / total) * 22,
          message: `Rasterizando pagina ${page}/${total}...`
        })
    });
    pages = result.pages;
    pageCount = result.pageCount;
  } else {
    onProgress({ percent: 15, message: "Preparando imagen..." });
    pages = [await imageToDataUrl(blob, { maxDimension: config.maxImageDimension })];
    pageCount = 1;
  }

  const chunks = [];
  for (let i = 0; i < pages.length; i++) {
    const label = pdf ? `pagina ${i + 1}/${pages.length}` : "imagen";
    onProgress({
      percent: 30 + (i / pages.length) * 65,
      message: `Procesando ${label} con ${config.model}...`
    });

    const res = await client.chatWithImage({
      prompt,
      imageDataUrl: pages[i],
      temperature,
      maxTokens: config.maxTokens
    });

    const body = (res.text || "").trim();
    chunks.push(
      pdf && pages.length > 1
        ? `<!-- Pagina ${i + 1}/${pages.length} -->\n\n${body}\n`
        : body
    );
  }

  onProgress({ percent: 96, message: "Generando archivo de integridad..." });

  const baseName = (fileName || "documento").replace(/\.[^.]+$/, "");
  const mdName = `${baseName}.md`;
  const integrityName = `${baseName}.integrity.json`;
  const timestampPreview = new Date().toISOString();

  const markdown =
    buildHeader({ fileName, mode, model: config.model, timestamp: timestampPreview, pageCount, platform }) +
    "\n\n" +
    chunks.join("\n\n---\n\n") +
    "\n";

  const mdBytes = new TextEncoder().encode(markdown);
  const mdSha = await sha256Hex(mdBytes);

  const { record, json: integrityJson } = await buildIntegrityRecord({
    originalName: fileName,
    originalSize: blob.size,
    originalMime: mimeType || "application/octet-stream",
    originalSha256: originalSha,
    outputName: mdName,
    outputBytes: mdBytes.byteLength,
    outputSha256: mdSha,
    endpoint: config.endpoint,
    model: config.model,
    mode,
    prompt,
    temperature,
    pageCount,
    platform,
    appVersion
  });

  onProgress({ percent: 100, message: "Listo." });

  return {
    markdown,
    mdName,
    integrityName,
    integrityJson,
    originalSha,
    mdSha,
    timestamp: record.timestamp,
    pageCount
  };
}

function buildHeader({ fileName, mode, model, timestamp, pageCount, platform }) {
  return [
    "<!-- Generado por Local OCR LLM -->",
    `<!-- Archivo original: ${fileName} -->`,
    `<!-- Modo: ${mode} | Modelo: ${model} | Paginas: ${pageCount} -->`,
    `<!-- Plataforma: ${platform} | Timestamp: ${timestamp} -->`,
    "",
    `# ${fileName}`,
    "",
    "> Generado automaticamente. Verifica la firma con el archivo `.integrity.json`."
  ].join("\n");
}
