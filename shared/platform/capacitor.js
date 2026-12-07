/**
 * Adaptador de plataforma: Capacitor 7 (Android).
 *
 * Puntos criticos de Android resueltos aqui:
 *  1. CORS: el WebView carga desde https://localhost, por lo que un `fetch`
 *     a la IP del PC dispara preflight. Se usa CapacitorHttp, que ejecuta la
 *     peticion en codigo NATIVO y no pasa por el motor CORS del WebView.
 *  2. Guardado: no hay carpeta de descargas accesible via Blob. Se escribe en
 *     Documents con el plugin Filesystem y se ofrece compartir.
 */

import { Preferences } from "@capacitor/preferences";
import { Filesystem, Directory, Encoding } from "@capacitor/filesystem";
import { CapacitorHttp } from "@capacitor/core";
import { App } from "@capacitor/app";
import { Share } from "@capacitor/share";
import { AppLauncher } from "@capacitor/app-launcher";

export const platform = "capacitor";

export const storage = {
  async get(key) {
    const { value } = await Preferences.get({ key });
    if (!value) return null;
    try {
      return JSON.parse(value);
    } catch {
      return null;
    }
  },
  async set(key, value) {
    await Preferences.set({ key, value: JSON.stringify(value) });
  },
  async remove(key) {
    await Preferences.remove({ key });
  }
};

/**
 * Adaptador HTTP nativo. Evita CORS y permite cleartext HTTP hacia la LAN.
 */
export const http = {
  async request({ url, method, headers, body, timeoutMs = 180000 }) {
    const options = {
      url,
      method,
      headers,
      connectTimeout: Math.min(timeoutMs, 30000),
      readTimeout: timeoutMs
    };
    if (body !== undefined) options.data = body;

    const res = await CapacitorHttp.request(options);
    const status = res.status;
    // CapacitorHttp ya parsea JSON cuando el Content-Type lo indica.
    let data = res.data;
    let text = "";
    if (typeof data === "string") {
      text = data;
      try {
        data = JSON.parse(text);
      } catch {
        /* se conserva como texto plano */
      }
    } else {
      try {
        text = JSON.stringify(data);
      } catch {
        text = "";
      }
    }
    return { status, ok: status >= 200 && status < 300, data, text };
  }
};

export const pdfjsUrl = "/vendor/pdf.min.mjs";
export const workerUrl = "/vendor/pdf.worker.min.mjs";

let cachedVersion = "0.0.0";
export async function initVersion() {
  try {
    const info = await App.getInfo();
    cachedVersion = info.version;
  } catch {
    /* mantiene el valor por defecto */
  }
  return cachedVersion;
}
export function appVersion() {
  return cachedVersion;
}

export function openSettings() {
  window.dispatchEvent(new CustomEvent("app:open-settings"));
}

const OUTPUT_DIR = "LocalOcrLlm";

/**
 * Escribe los archivos en Documents/LocalOcrLlm y ofrece compartirlos.
 * @param {{name:string, content:string, mime:string}[]} files
 */
export async function saveFiles(files, labels = {}) {
  try {
    await Filesystem.mkdir({
      path: OUTPUT_DIR,
      directory: Directory.Documents,
      recursive: true
    });
  } catch {
    /* ya existe */
  }

  const saved = [];
  const uris = [];

  for (const f of files) {
    const path = `${OUTPUT_DIR}/${f.name}`;
    await Filesystem.writeFile({
      path,
      data: f.content,
      directory: Directory.Documents,
      encoding: Encoding.UTF8,
      recursive: true
    });
    saved.push(f.name);
    const { uri } = await Filesystem.getUri({
      path,
      directory: Directory.Documents
    });
    uris.push(uri);
  }

  return {
    saved,
    uris,
    location: labels.documentsFolder || `Documents/${OUTPUT_DIR}`
  };
}

/** Comparte los archivos ya guardados mediante la hoja nativa de Android. */
export async function shareFiles(uris, labels = {}) {
  if (!uris?.length) return;
  await Share.share({
    title: labels.shareTitle || "OCR Result",
    files: uris
  });
}

/** Abre una URL en el navegador del sistema, fuera de la app. */
export async function openExternal(url) {
  try {
    await AppLauncher.openUrl({ url });
  } catch {
    // Si no hay navegador registrado para el intent, se intenta la via del WebView.
    window.open(url, "_blank");
  }
}

export const usesNativeFilePicker = false;
