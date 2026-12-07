/**
 * Persisted configuration. Receives a platform-injected StorageAdapter,
 * keeping this module platform-agnostic.
 *
 * StorageAdapter must implement:
 *   async get(key) -> any | null
 *   async set(key, value) -> void
 *   async remove(key) -> void
 */

import { defaultPrompts, defaultTemperatures, MODE_KEYS } from "./modes.js";
import { LANGUAGE_CODES, resolveLanguage, t } from "./i18n.js";

const STORAGE_KEY = "local_ocr_llm_config_v1";
const VALID_LANG_PREFS = new Set(["auto", ...LANGUAGE_CODES]);

function cloneObj(obj) {
  return JSON.parse(JSON.stringify(obj));
}

/**
 * @param {"chrome"|"tauri"|"capacitor"} platform
 * @param {string} [langPref="auto"]
 */
export function buildDefaults(platform, langPref = "auto") {
  const resolvedLang = resolveLanguage(langPref);
  return {
    language: VALID_LANG_PREFS.has(langPref) ? langPref : "auto",
    // On Android 127.0.0.1 points to the phone itself, not the PC running
    // LM Studio. Keep default empty so the UI guides users to enter the LAN IP.
    endpoint: platform === "capacitor" ? "" : "http://127.0.0.1:1234",
    model: "glm-ocr",
    apiKey: "",
    maxImageDimension: 2048,
    pdfRenderScale: 2.0,
    maxTokens: 4096,
    requestTimeoutMs: 180000,
    prompts: defaultPrompts(resolvedLang),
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
      return cloneObj(this.defaults);
    }
  }

  async save(config) {
    const merged = this._merge(config);
    await this.storage.set(STORAGE_KEY, merged);
    return merged;
  }

  async reset(langPref = "auto") {
    await this.storage.remove(STORAGE_KEY);
    return buildDefaults(this.platform, langPref);
  }

  _merge(partial) {
    const langPref =
      partial && typeof partial.language === "string" && VALID_LANG_PREFS.has(partial.language)
        ? partial.language
        : "auto";
    const base = buildDefaults(this.platform, langPref);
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

/** Normalizes an endpoint URL (adds http:// if missing, trims trailing slashes). */
export function normalizeEndpoint(input) {
  if (!input) return "";
  let s = String(input).trim();
  if (!s) return "";
  if (!/^https?:\/\//i.test(s)) s = "http://" + s;
  return s.replace(/\/+$/, "");
}

/** Validates that the endpoint is usable on the given platform. */
export function validateEndpoint(endpoint, platform, lang = "en") {
  const e = normalizeEndpoint(endpoint);
  if (!e) return { ok: false, reasonKey: "errEndpointEmpty", reason: t(lang, "errEndpointEmpty") };

  let url;
  try {
    url = new URL(e);
  } catch {
    return { ok: false, reasonKey: "errEndpointInvalid", reason: t(lang, "errEndpointInvalid") };
  }

  const isLoopback =
    url.hostname === "127.0.0.1" ||
    url.hostname === "localhost" ||
    url.hostname === "::1";

  if (platform === "capacitor" && isLoopback) {
    return {
      ok: false,
      reasonKey: "errEndpointLoopbackMobile",
      reason: t(lang, "errEndpointLoopbackMobile")
    };
  }
  return { ok: true, endpoint: e };
}
