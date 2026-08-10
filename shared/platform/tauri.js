/**
 * Adaptador de plataforma: Tauri 2 (escritorio Windows).
 *
 * Usa los plugins oficiales:
 *   @tauri-apps/plugin-store  -> persistencia de configuracion
 *   @tauri-apps/plugin-dialog -> selector de carpeta al guardar
 *   @tauri-apps/plugin-fs     -> escritura de archivos
 */

import { fetchHttpAdapter } from "../core/lm-client.js";
import { load as loadStore } from "@tauri-apps/plugin-store";
import { save as saveDialog } from "@tauri-apps/plugin-dialog";
import { writeTextFile, mkdir, exists } from "@tauri-apps/plugin-fs";
import { getVersion } from "@tauri-apps/api/app";
import { downloadDir, join, dirname } from "@tauri-apps/api/path";

export const platform = "tauri";

let storePromise = null;
async function getStore() {
  if (!storePromise) storePromise = loadStore("config.json", { autoSave: true });
  return storePromise;
}

export const storage = {
  async get(key) {
    const s = await getStore();
    return (await s.get(key)) ?? null;
  },
  async set(key, value) {
    const s = await getStore();
    await s.set(key, value);
    await s.save();
  },
  async remove(key) {
    const s = await getStore();
    await s.delete(key);
    await s.save();
  }
};

// Tauri corre sobre WebView2 con acceso de red sin restricciones de CORS
// para el origen de la app, por lo que `fetch` es suficiente.
export const http = fetchHttpAdapter;

export const pdfjsUrl = "/vendor/pdf.min.mjs";
export const workerUrl = "/vendor/pdf.worker.min.mjs";

let cachedVersion = "0.0.0";
export async function initVersion() {
  try {
    cachedVersion = await getVersion();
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

/**
 * Guarda los archivos. Pregunta al usuario donde poner el .md y escribe el
 * .integrity.json junto a el, para que ambos queden en la misma carpeta.
 *
 * @param {{name:string, content:string, mime:string}[]} files
 */
export async function saveFiles(files) {
  const primary = files[0];
  const defaultDir = await downloadDir();

  const target = await saveDialog({
    title: "Guardar resultado",
    defaultPath: await join(defaultDir, primary.name),
    filters: [{ name: "Markdown", extensions: ["md"] }]
  });

  if (!target) return { saved: [], cancelled: true };

  const folder = await dirname(target);
  if (!(await exists(folder))) await mkdir(folder, { recursive: true });

  const saved = [];
  await writeTextFile(target, primary.content);
  saved.push(target);

  for (const f of files.slice(1)) {
    const p = await join(folder, f.name);
    await writeTextFile(p, f.content);
    saved.push(p);
  }

  return { saved, location: folder };
}

export const usesNativeFilePicker = false;
