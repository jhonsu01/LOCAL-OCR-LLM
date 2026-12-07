/**
 * Adaptador de plataforma: Tauri 2 (escritorio Windows).
 *
 * Usa los plugins oficiales:
 *   @tauri-apps/plugin-store  -> persistencia de configuracion
 *   @tauri-apps/plugin-dialog -> selector de carpeta al guardar
 *   @tauri-apps/plugin-fs     -> escritura de archivos
 */

import { load as loadStore } from "@tauri-apps/plugin-store";
import { save as saveDialog } from "@tauri-apps/plugin-dialog";
import { writeTextFile, mkdir, exists } from "@tauri-apps/plugin-fs";
import { fetch as tauriFetch } from "@tauri-apps/plugin-http";
import { invoke } from "@tauri-apps/api/core";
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

/**
 * Adaptador HTTP nativo.
 *
 * No se usa el `fetch` del WebView: WebView2 aplica la politica CORS del
 * navegador y LM Studio no devuelve `Access-Control-Allow-Origin` para el
 * origen `tauri.localhost`, asi que la peticion se bloquea con un
 * "Failed to fetch" indistinguible de un fallo de red.
 *
 * El `fetch` del plugin http se ejecuta en Rust, fuera del motor CORS,
 * exactamente igual que CapacitorHttp en Android.
 */
export const http = {
  async request({ url, method, headers, body, timeoutMs = 180000 }) {
    const res = await tauriFetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      connectTimeout: Math.min(timeoutMs, 30000)
    });
    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      /* respuesta no-JSON: queda en `text` */
    }
    return { status: res.status, ok: res.ok, data, text };
  }
};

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
export async function saveFiles(files, labels = {}) {
  const primary = files[0];
  const defaultDir = await downloadDir();

  const target = await saveDialog({
    title: labels.saveDialogTitle || "Save result",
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

/**
 * Abre una URL en el navegador predeterminado del sistema.
 *
 * Usa un comando propio de Rust (`open_external`) en lugar de
 * `tauri-plugin-opener`, que en Windows resolvia la promesa sin abrir nada
 * ni lanzar error: el boton parecia no responder.
 */
export async function openExternal(url) {
  await invoke("open_external", { url });
}

export const usesNativeFilePicker = false;
