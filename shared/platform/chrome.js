/**
 * Adaptador de plataforma: extension de Chrome (Manifest V3).
 */

import { fetchHttpAdapter } from "../core/lm-client.js";

export const platform = "chrome";

export const storage = {
  async get(key) {
    const res = await chrome.storage.sync.get(key);
    return res?.[key] ?? null;
  },
  async set(key, value) {
    await chrome.storage.sync.set({ [key]: value });
  },
  async remove(key) {
    await chrome.storage.sync.remove(key);
  }
};

export const http = fetchHttpAdapter;

export const pdfjsUrl = chrome.runtime.getURL("vendor/pdf.min.mjs");
export const workerUrl = chrome.runtime.getURL("vendor/pdf.worker.min.mjs");

export function appVersion() {
  return chrome.runtime.getManifest().version;
}

export function openSettings() {
  chrome.runtime.openOptionsPage();
}

/**
 * Descarga archivos mediante chrome.downloads.
 * @param {{name:string, content:string, mime:string}[]} files
 */
export async function saveFiles(files, labels = {}) {
  const saved = [];
  for (const f of files) {
    const blob = new Blob([f.content], { type: f.mime });
    const url = URL.createObjectURL(blob);
    try {
      await chrome.downloads.download({ url, filename: f.name, saveAs: false });
      saved.push(f.name);
    } catch {
      const a = document.createElement("a");
      a.href = url;
      a.download = f.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      saved.push(f.name);
    }
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }
  return { saved, location: labels.downloadsFolder || "Downloads" };
}

/** Abre una URL en una pestana nueva del navegador. */
export async function openExternal(url) {
  await chrome.tabs.create({ url });
}

/** Abre un selector de archivo nativo. Chrome usa el <input type=file> de la UI. */
export const usesNativeFilePicker = false;
