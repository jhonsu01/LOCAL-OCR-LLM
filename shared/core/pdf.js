/**
 * Rasterizacion de PDF con pdf.js. Agnostico: recibe las URLs del bundle y
 * del worker desde la plataforma.
 */

let pdfjsPromise = null;

/**
 * @param {string} pdfjsUrl   URL del modulo ESM pdf.min.mjs
 * @param {string} workerUrl  URL de pdf.worker.min.mjs
 */
export async function loadPdfJs(pdfjsUrl, workerUrl) {
  if (!pdfjsPromise) {
    pdfjsPromise = import(/* @vite-ignore */ pdfjsUrl).then((mod) => {
      mod.GlobalWorkerOptions.workerSrc = workerUrl;
      return mod;
    });
  }
  return pdfjsPromise;
}

/**
 * Rasteriza un PDF a un array de dataURL PNG (una por pagina).
 *
 * @param {ArrayBuffer} buffer
 * @param {object} options
 * @param {string} options.pdfjsUrl
 * @param {string} options.workerUrl
 * @param {number} [options.scale=2.0]
 * @param {number} [options.maxDimension=2048]
 * @param {(p:{page:number,total:number})=>void} [options.onProgress]
 */
export async function rasterizePdf(buffer, options) {
  const {
    pdfjsUrl,
    workerUrl,
    scale = 2.0,
    maxDimension = 2048,
    onProgress
  } = options;

  const pdfjs = await loadPdfJs(pdfjsUrl, workerUrl);
  const pdf = await pdfjs.getDocument({ data: buffer }).promise;
  const pageCount = pdf.numPages;
  const pages = [];

  for (let i = 1; i <= pageCount; i++) {
    const page = await pdf.getPage(i);
    let viewport = page.getViewport({ scale });

    const maxSide = Math.max(viewport.width, viewport.height);
    if (maxSide > maxDimension) {
      viewport = page.getViewport({ scale: scale * (maxDimension / maxSide) });
    }

    const { canvas, ctx } = createCanvas(
      Math.ceil(viewport.width),
      Math.ceil(viewport.height)
    );
    await page.render({ canvasContext: ctx, viewport, canvas }).promise;
    pages.push(await canvasToDataUrl(canvas));

    if (onProgress) onProgress({ page: i, total: pageCount });
    page.cleanup();
  }

  await pdf.cleanup();
  return { pages, pageCount };
}

/**
 * Convierte una imagen a dataURL, redimensionando si excede maxDimension.
 */
export async function imageToDataUrl(blob, { maxDimension = 2048 } = {}) {
  const original = await blobToDataUrl(blob);
  const bitmap = await createImageBitmap(blob);
  const maxSide = Math.max(bitmap.width, bitmap.height);

  if (maxSide <= maxDimension) {
    bitmap.close?.();
    return original;
  }

  const ratio = maxDimension / maxSide;
  const w = Math.round(bitmap.width * ratio);
  const h = Math.round(bitmap.height * ratio);
  const { canvas, ctx } = createCanvas(w, h);
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close?.();
  return await canvasToDataUrl(canvas);
}

/** OffscreenCanvas si existe; si no, canvas del DOM (WebView antiguo). */
function createCanvas(width, height) {
  if (typeof OffscreenCanvas !== "undefined") {
    const canvas = new OffscreenCanvas(width, height);
    return { canvas, ctx: canvas.getContext("2d") };
  }
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return { canvas, ctx: canvas.getContext("2d") };
}

async function canvasToDataUrl(canvas) {
  if (typeof canvas.convertToBlob === "function") {
    return blobToDataUrl(await canvas.convertToBlob({ type: "image/png" }));
  }
  return canvas.toDataURL("image/png");
}

export function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}
