/**
 * Configuracion persistida. Recibe un StorageAdapter inyectado por la
 * plataforma, por lo que este modulo es agnostico.
 *
 * StorageAdapter debe implementar:
 *   async get(key) -> any | null
 *   async set(key, value) -> void
 *   async remove(key) -> void
 */

import { defaultPrompts, defaultTemperatures, MODE_KEYS } from "./modes.js";

const STORAGE_KEY = "local_ocr_llm_config_v1";

/**
 * @param {"chrome"|"tauri"|"capacitor"} platform
 */
export function buildDefaults(platform) {
  return {
    // En Android 127.0.0.1 apunta al PROPIO telefono, no al PC que corre
    // LM Studio. Por eso el default se deja vacio y la UI obliga a introducir
    // la IP de la red local.
    endpoint: platform === "capacitor" ? "" : "http://127.0.0.1:1234",
    model: "glm-ocr",
    apiKey: "",
    maxImageDimension: 2048,
    pdfRenderScale: 2.0,
    maxTokens: 4096,
    requestTimeoutMs: 180000,
    prompts: defaultPrompts(),
    temperatures: defaultTemperatures()
  };
}

export class ConfigStore {
  /**
   * @param {{get:Function,set:Function,remove:Function}} storage
   * @param {string} platform
   */
  constructor(storage, platform) {
    this.storage = storage;
    this.platform = platform;
    this.defaults = buildDefaults(platform);
  }

  async load() {
    try {
      const raw = await this.storage.get(STORAGE_KEY);
      return this._merge(raw);
    } catch (err) {
      console.warn("ConfigStore.load -> defaults:", err);
      return structuredClone(this.defaults);
    }
  }

  async save(config) {
    const merged = this._merge(config);
    await this.storage.set(STORAGE_KEY, merged);
    return merged;
  }

  async reset() {
    await this.storage.remove(STORAGE_KEY);
    return structuredClone(this.defaults);
  }

  _merge(partial) {
    const base = structuredClone(this.defaults);
    if (!partial || typeof partial !== "object") return base;

    const strFields = ["endpoint", "model", "apiKey"];
    for (const f of strFields) {
      if (typeof partial[f] === "string") base[f] = partial[f].trim();
    }
    const numFields = [
      "maxImageDimension",
      "pdfRenderScale",
      "maxTokens",
      "requestTimeoutMs"
    ];
    for (const f of numFields) {
      if (Number.isFinite(partial[f])) base[f] = partial[f];
    }

    if (partial.prompts && typeof partial.prompts === "object") {
      for (const k of MODE_KEYS) {
        if (typeof partial.prompts[k] === "string" && partial.prompts[k].trim()) {
          base.prompts[k] = partial.prompts[k];
        }
      }
    }
    if (partial.temperatures && typeof partial.temperatures === "object") {
      for (const k of MODE_KEYS) {
        if (Number.isFinite(partial.temperatures[k])) {
          base.temperatures[k] = partial.temperatures[k];
        }
      }
    }
    return base;
  }
}

/** Normaliza una URL de endpoint (agrega http:// si falta, quita trailing slash). */
export function normalizeEndpoint(input) {
  if (!input) return "";
  let s = String(input).trim();
  if (!s) return "";
  if (!/^https?:\/\//i.test(s)) s = "http://" + s;
  return s.replace(/\/+$/, "");
}

/** Valida que el endpoint sea utilizable en la plataforma dada. */
export function validateEndpoint(endpoint, platform) {
  const e = normalizeEndpoint(endpoint);
  if (!e) return { ok: false, reason: "Endpoint vacio." };

  let url;
  try {
    url = new URL(e);
  } catch {
    return { ok: false, reason: "URL invalida." };
  }

  const isLoopback =
    url.hostname === "127.0.0.1" ||
    url.hostname === "localhost" ||
    url.hostname === "::1";

  if (platform === "capacitor" && isLoopback) {
    return {
      ok: false,
      reason:
        "En Android, 127.0.0.1 apunta al propio telefono. Usa la IP del PC " +
        "en tu red local, por ejemplo http://192.168.1.50:1234"
    };
  }
  return { ok: true, endpoint: e };
}
