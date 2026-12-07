/**
 * Client for LM Studio (OpenAI-compatible API).
 *
 * Receives an injected `httpAdapter` because each platform handles HTTP
 * differently:
 *   - chrome     -> standard fetch (host_permissions)
 *   - tauri      -> tauri-plugin-http (native Rust, bypasses WebView2 CORS)
 *   - capacitor  -> CapacitorHttp (native Android, bypasses WebView CORS)
 */

import { t } from "./i18n.js";

export class LMStudioClient {
  constructor({ endpoint, model, apiKey, timeoutMs = 180000, http, lang = "en" } = {}) {
    this.endpoint = (endpoint || "").replace(/\/+$/, "");
    this.model = model || "glm-ocr";
    this.apiKey = typeof apiKey === "string" ? apiKey.trim() : "";
    this.timeoutMs = timeoutMs;
    this.lang = lang;
    if (!http) throw new Error("LMStudioClient requires an httpAdapter");
    this.http = http;
  }

  _headers(extra = {}) {
    const h = { ...extra };
    if (this.apiKey) h["Authorization"] = `Bearer ${this.apiKey}`;
    return h;
  }

  /** GET /v1/models -> {ok, models[], error?} */
  async testConnection(timeoutMs = 10000) {
    if (!this.endpoint) {
      return { ok: false, error: t(this.lang, "errEndpointNotConfigured") };
    }
    try {
      const res = await this.http.request({
        url: `${this.endpoint}/v1/models`,
        method: "GET",
        headers: this._headers(),
        timeoutMs,
        lang: this.lang
      });
      if (!res.ok) {
        return { ok: false, error: `HTTP ${res.status}` };
      }
      const models = Array.isArray(res.data?.data)
        ? res.data.data.map((m) => m.id)
        : [];
      return { ok: true, models };
    } catch (err) {
      return { ok: false, error: err?.message || String(err) };
    }
  }

  /**
   * Multimodal chat completion with an image data URI.
   * @returns {Promise<{text:string, usage:object|null}>}
   */
  async chatWithImage({
    prompt,
    imageDataUrl,
    temperature = 0.1,
    maxTokens = 4096,
    systemPrompt
  }) {
    if (!this.endpoint) throw new Error(t(this.lang, "errEndpointNotConfigured"));

    const messages = [];
    if (systemPrompt) messages.push({ role: "system", content: systemPrompt });
    messages.push({
      role: "user",
      content: [
        { type: "text", text: prompt },
        { type: "image_url", image_url: { url: imageDataUrl } }
      ]
    });

    const res = await this.http.request({
      url: `${this.endpoint}/v1/chat/completions`,
      method: "POST",
      headers: this._headers({ "Content-Type": "application/json" }),
      body: {
        model: this.model,
        messages,
        temperature,
        max_tokens: maxTokens,
        stream: false
      },
      timeoutMs: this.timeoutMs,
      lang: this.lang
    });

    if (!res.ok) {
      const detail = (res.text || JSON.stringify(res.data || {})).slice(0, 300);
      throw new Error(`LM Studio HTTP ${res.status}: ${detail}`);
    }

    const text = res.data?.choices?.[0]?.message?.content || "";
    return { text, usage: res.data?.usage || null };
  }
}

/**
 * Standard fetch-based HTTP adapter (used by Chrome extension).
 */
export const fetchHttpAdapter = {
  async request({ url, method, headers, body, timeoutMs = 180000, lang = "en" }) {
    const ctrl = new AbortController();
    const timer = setTimeout(
      () => ctrl.abort(new Error(t(lang, "errTimeout"))),
      timeoutMs
    );
    try {
      const res = await fetch(url, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: ctrl.signal
      });
      const text = await res.text();
      let data = null;
      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        /* non-JSON response kept in `text` */
      }
      return { status: res.status, ok: res.ok, data, text };
    } finally {
      clearTimeout(timer);
    }
  }
};
