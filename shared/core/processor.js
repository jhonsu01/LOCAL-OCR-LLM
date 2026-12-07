/**
 * OCR pipeline orchestrator shared across all three platforms.
 * Receives a file and returns Markdown + signed integrity record.
 */

import { sha256Hex, buildIntegrityRecord } from "./integrity.js";
import { rasterizePdf, imageToDataUrl } from "./pdf.js";
import { t } from "./i18n.js";

export function isPdf(fileName, mimeType) {
  return mimeType === "application/pdf" || /\.pdf$/i.test(fileName || "");
}

/**
 * @param {object} params
 * @param {Blob}   params.blob
 * @param {string} params.fileName
 * @param {string} params.mimeType
 * @param {string} params.mode
 * @param {object} params.config
 * @param {import("./lm-client.js").LMStudioClient} params.client
 * @param {string} params.platform      "chrome" | "tauri" | "capacitor"
 * @param {string} params.appVersion
 * @param {string} params.pdfjsUrl
 * @param {string} params.workerUrl
 * @param {string} [params.lang="en"]
 * @param {(s:{percent:number,message:string})=>void} [params.onProgress]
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
    lang = "en",
    onProgress = () => {}
  } = params;

  const prompt = config.prompts[mode];
  const temperature = config.temperatures[mode];

  onProgress({ percent: 2, message: t(lang, "progHashing") });
  const originalBuffer = await blob.arrayBuffer();
  const originalSha = await sha256Hex(originalBuffer);

  let pages;
  let pageCount;
  const pdf = isPdf(fileName, mimeType);

  if (pdf) {
    onProgress({ percent: 8, message: t(lang, "progPdfStart") });
    const result = await rasterizePdf(originalBuffer, {
      pdfjsUrl,
      workerUrl,
      scale: config.pdfRenderScale,
      maxDimension: config.maxImageDimension,
      onProgress: ({ page, total }) =>
        onProgress({
          percent: 8 + (page / total) * 22,
          message: t(lang, "progPdfPage", { page, total })
        })
    });
    pages = result.pages;
    pageCount = result.pageCount;
  } else {
    onProgress({ percent: 15, message: t(lang, "progImagePrep") });
    pages = [await imageToDataUrl(blob, { maxDimension: config.maxImageDimension })];
    pageCount = 1;
  }

  const chunks = [];
  for (let i = 0; i < pages.length; i++) {
    onProgress({
      percent: 30 + (i / pages.length) * 65,
      message: pdf
        ? t(lang, "progPageOcr", { page: i + 1, total: pages.length, model: config.model })
        : t(lang, "progImageOcr", { model: config.model })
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
        ? `<!-- ${t(lang, "mdPageComment", { page: i + 1, total: pages.length })} -->\n\n${body}\n`
        : body
    );
  }

  onProgress({ percent: 96, message: t(lang, "progIntegrity") });

  const baseName = (fileName || "document").replace(/\.[^.]+$/, "");
  const mdName = `${baseName}.md`;
  const integrityName = `${baseName}.integrity.json`;
  const timestampPreview = new Date().toISOString();

  const markdown =
    buildHeader({
      fileName,
      mode,
      model: config.model,
      timestamp: timestampPreview,
      pageCount,
      platform,
      lang
    }) +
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

  onProgress({ percent: 100, message: t(lang, "progDone") });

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

function buildHeader({ fileName, mode, model, timestamp, pageCount, platform, lang }) {
  return [
    `<!-- ${t(lang, "mdHeaderGeneratedBy")} -->`,
    `<!-- ${t(lang, "mdHeaderOriginalFile")}: ${fileName} -->`,
    `<!-- ${t(lang, "mdHeaderMode")}: ${mode} | ${t(lang, "mdHeaderModel")}: ${model} | ${t(lang, "mdHeaderPages")}: ${pageCount} -->`,
    `<!-- ${t(lang, "mdHeaderPlatform")}: ${platform} | ${t(lang, "mdHeaderTimestamp")}: ${timestamp} -->`,
    "",
    `# ${fileName}`,
    "",
    `> ${t(lang, "mdHeaderNotice")}`
  ].join("\n");
}
