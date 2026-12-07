/**
 * Shared UI controller across all three platforms (Chrome, Windows Tauri,
 * Android Capacitor) with 9-language i18n support.
 */

import { ConfigStore, normalizeEndpoint, validateEndpoint } from "../core/config.js";
import { LMStudioClient } from "../core/lm-client.js";
import {
  MODE_KEYS,
  getModeLabel,
  getModeHint,
  getModeDefaultPrompt
} from "../core/modes.js";
import { processFile } from "../core/processor.js";
import {
  LANGUAGES,
  resolveLanguage,
  getHtmlLang,
  isDefaultPrompt,
  t
} from "../core/i18n.js";

const $ = (id) => document.getElementById(id);

const KOFI_URL = "https://ko-fi.com/V7V81LV7GX";
const REPO_URL = "https://github.com/jhonsu01/LOCAL-OCR-LLM";

export async function initApp(adapter) {
  const state = {
    adapter,
    configStore: new ConfigStore(adapter.storage, adapter.platform),
    config: null,
    lang: "en",
    client: null,
    file: null,
    result: null,
    lastUris: null,
    lastStatus: { level: "unknown", key: "statusChecking", vars: null, raw: null },
    lastSavedLocation: null
  };

  if (typeof adapter.initVersion === "function") await adapter.initVersion();
  state.config = await state.configStore.load();
  state.lang = resolveLanguage(state.config.language);
  rebuildClient(state);

  renderStatic(state);
  bindEvents(state);
  populateSettings(state);
  applyTranslations(state);
  await checkConnection(state, false);
}

/* ============================ Infrastructure ============================= */

function rebuildClient(state) {
  state.client = new LMStudioClient({
    endpoint: state.config.endpoint,
    model: state.config.model,
    apiKey: state.config.apiKey,
    timeoutMs: state.config.requestTimeoutMs,
    http: state.adapter.http,
    lang: state.lang
  });
}

function renderStatic(state) {
  $("app-version").textContent = "v" + state.adapter.appVersion();

  // Topbar quick language switcher (9 explicit languages)
  const topLang = $("lang-select");
  setChildren(topLang);
  for (const item of LANGUAGES) {
    const opt = document.createElement("option");
    opt.value = item.code;
    opt.textContent = item.label;
    topLang.appendChild(opt);
  }

  // Settings language selector ("auto" + 9 languages)
  const cfgLang = $("cfg-language");
  setChildren(cfgLang);
  const autoOpt = document.createElement("option");
  autoOpt.value = "auto";
  autoOpt.id = "cfg-lang-auto-opt";
  autoOpt.textContent = t(state.lang, "langAuto");
  cfgLang.appendChild(autoOpt);
  for (const item of LANGUAGES) {
    const opt = document.createElement("option");
    opt.value = item.code;
    opt.textContent = item.label;
    cfgLang.appendChild(opt);
  }

  // Mode dropdown
  const modeSel = $("mode");
  setChildren(modeSel);
  for (const key of MODE_KEYS) {
    const opt = document.createElement("option");
    opt.value = key;
    opt.textContent = getModeLabel(key, state.lang);
    modeSel.appendChild(opt);
  }

  // Prompt blocks per mode (direct DOM nodes, no innerHTML)
  const container = $("prompts-container");
  setChildren(container);
  for (const key of MODE_KEYS) {
    container.appendChild(buildPromptBlock(key, state.lang));
  }
}

function applyTranslations(state) {
  const lang = state.lang;
  document.documentElement.lang = getHtmlLang(lang);

  // Sync selectors
  $("lang-select").value = lang;
  $("cfg-language").value = state.config.language || "auto";
  const autoOpt = $("cfg-lang-auto-opt");
  if (autoOpt) autoOpt.textContent = t(lang, "langAuto");

  // Generic data-i18n elements
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    const key = node.getAttribute("data-i18n");
    if (key) node.textContent = t(lang, key);
  });

  // Attributes & placeholders
  $("lang-select").setAttribute("aria-label", t(lang, "langLabel"));
  $("lang-select").setAttribute("title", t(lang, "langLabel"));
  $("btn-settings").setAttribute("title", t(lang, "settingsTitle"));
  $("btn-settings").setAttribute("aria-label", t(lang, "settingsTitle"));
  $("statusbar").setAttribute("title", t(lang, "statusRetryTitle"));
  $("dropzone").setAttribute("aria-label", t(lang, "dropzoneAria"));
  $("cfg-apikey").setAttribute("placeholder", t(lang, "apiKeyPlaceholder"));
  $("btn-repo").setAttribute("title", t(lang, "footerRepoTitle"));

  // Toggle key button preserves current visibility state
  const keyVisible = $("cfg-apikey").type === "text";
  $("btn-toggle-key").textContent = t(lang, keyVisible ? "btnHide" : "btnShow");

  // Dropzone subtitle (desktop vs mobile)
  $("dz-sub").textContent = t(
    lang,
    state.adapter.platform === "capacitor" ? "dropzoneSubMobile" : "dropzoneSubDesktop"
  );

  // Rich hints with inline <code> / <b>
  renderRichHint(
    $("endpoint-hint"),
    t(lang, state.adapter.platform === "capacitor" ? "endpointHintMobile" : "endpointHintDesktop")
  );
  renderRichHint($("model-hint"), t(lang, "modelHint"));
  renderRichHint($("apikey-hint"), t(lang, "apiKeyHint"));

  // Mode options and hints
  const modeSel = $("mode");
  for (const opt of modeSel.options) {
    opt.textContent = getModeLabel(opt.value, lang);
  }
  updateModeHint(state);

  // Prompt block headers, aria-labels, and hints
  for (const key of MODE_KEYS) {
    const label = getModeLabel(key, lang);
    const titleEl = $(`prompt-title-${key}`);
    if (titleEl) titleEl.textContent = label;
    const tempEl = $(`temp-${key}`);
    if (tempEl) tempEl.setAttribute("aria-label", t(lang, "tempAria", { mode: label }));
    const hintEl = $(`prompt-hint-${key}`);
    if (hintEl) hintEl.textContent = getModeHint(key, lang);
  }

  // Dynamic elements if already visible
  if (state.file && !state.file.type) {
    $("file-type").textContent = t(lang, "typeUnknown");
  }
  if (state.lastSavedLocation) {
    $("saved-note").textContent = t(lang, "savedTo", { location: state.lastSavedLocation });
  }
  if (state.lastStatus) {
    const s = state.lastStatus;
    const msg = s.key ? t(lang, s.key, s.vars) : s.raw || "";
    $("status-dot").className = `dot dot-${s.level}`;
    $("status-text").textContent = msg;
  }
}

/**
 * Safely renders hint templates containing `{code:...}` and `{bold:...}`
 * tokens into DOM nodes without using innerHTML.
 */
function renderRichHint(container, template) {
  const nodes = [];
  const regex = /\{(code|bold):([^}]+)\}/g;
  let lastIndex = 0;
  let match;
  while ((match = regex.exec(template)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text(template.slice(lastIndex, match.index)));
    }
    const tag = match[1] === "code" ? "code" : "b";
    nodes.push(el(tag, match[2]));
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < template.length) {
    nodes.push(text(template.slice(lastIndex)));
  }
  setChildren(container, ...nodes);
}

/**
 * Replaces all child nodes of `container` without relying on
 * `Element.prototype.replaceChildren` (unsupported on Android WebView < 86).
 */
function setChildren(container, ...nodes) {
  while (container.firstChild) {
    container.removeChild(container.firstChild);
  }
  for (const node of nodes) {
    container.appendChild(node);
  }
}

function text(value) {
  return document.createTextNode(value);
}

function el(tag, textContent, className) {
  const node = document.createElement(tag);
  if (textContent != null) node.textContent = textContent;
  if (className) node.className = className;
  return node;
}

function buildPromptBlock(key, lang) {
  const block = el("div", null, "prompt-block");
  const label = getModeLabel(key, lang);

  const head = el("div", null, "prompt-head");
  const h3 = el("h3", label);
  h3.id = `prompt-title-${key}`;
  head.appendChild(h3);

  const temp = document.createElement("input");
  temp.type = "number";
  temp.className = "temp-input";
  temp.id = `temp-${key}`;
  temp.min = "0";
  temp.max = "2";
  temp.step = "0.05";
  temp.setAttribute("aria-label", t(lang, "tempAria", { mode: label }));
  head.appendChild(temp);

  const area = document.createElement("textarea");
  area.id = `prompt-${key}`;
  area.rows = 4;

  const hint = el("p", getModeHint(key, lang), "hint");
  hint.id = `prompt-hint-${key}`;

  block.append(head, area, hint);
  return block;
}

async function switchLanguage(state, newPref) {
  const nextLang = resolveLanguage(newPref);
  const updatedPrompts = { ...state.config.prompts };

  // Update unmodified default prompts to the newly selected language while
  // preserving any custom prompts edited by the user.
  for (const k of MODE_KEYS) {
    const currentInput = $(`prompt-${k}`)?.value ?? state.config.prompts[k];
    if (isDefaultPrompt(k, currentInput)) {
      const localizedDefault = getModeDefaultPrompt(k, nextLang);
      updatedPrompts[k] = localizedDefault;
      if ($(`prompt-${k}`)) $(`prompt-${k}`).value = localizedDefault;
    } else {
      updatedPrompts[k] = currentInput;
    }
  }

  state.lang = nextLang;
  state.config = await state.configStore.save({
    ...state.config,
    language: newPref,
    prompts: updatedPrompts
  });
  rebuildClient(state);
  applyTranslations(state);
}

function bindEvents(state) {
  $("lang-select").addEventListener("change", (e) => {
    switchLanguage(state, e.target.value);
  });
  $("cfg-language").addEventListener("change", (e) => {
    switchLanguage(state, e.target.value);
  });

  $("btn-settings").addEventListener("click", () => showView("settings"));
  $("btn-back").addEventListener("click", () => showView("main"));
  window.addEventListener("app:open-settings", () => showView("settings"));

  $("statusbar").addEventListener("click", () => checkConnection(state, true));
  $("mode").addEventListener("change", () => updateModeHint(state));

  const dz = $("dropzone");
  const input = $("file-input");
  dz.addEventListener("click", () => input.click());
  dz.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      input.click();
    }
  });
  dz.addEventListener("dragover", (e) => {
    e.preventDefault();
    dz.classList.add("drag-active");
  });
  dz.addEventListener("dragleave", () => dz.classList.remove("drag-active"));
  dz.addEventListener("drop", (e) => {
    e.preventDefault();
    dz.classList.remove("drag-active");
    const f = e.dataTransfer?.files?.[0];
    if (f) selectFile(state, f);
  });
  input.addEventListener("change", (e) => {
    const f = e.target.files?.[0];
    if (f) selectFile(state, f);
  });

  $("btn-process").addEventListener("click", () => runProcess(state));
  $("btn-save").addEventListener("click", () => saveResult(state));
  $("btn-share").addEventListener("click", () => shareResult(state));
  $("btn-reset").addEventListener("click", () => resetJob(state));
  $("btn-error-close").addEventListener("click", () => $("error-box").classList.add("hidden"));

  $("btn-test").addEventListener("click", () => testFromSettings(state));
  $("btn-save-cfg").addEventListener("click", () => saveSettings(state));
  $("btn-reset-cfg").addEventListener("click", () => resetSettings(state));
  $("btn-toggle-key").addEventListener("click", () => toggleKeyVisibility(state));

  $("btn-kofi").addEventListener("click", () => openExternalLink(state, KOFI_URL));
  $("btn-repo").addEventListener("click", () => openExternalLink(state, REPO_URL));
}

async function openExternalLink(state, url) {
  try {
    if (typeof state.adapter.openExternal === "function") {
      await state.adapter.openExternal(url);
      return;
    }
    window.open(url, "_blank", "noopener,noreferrer");
  } catch (err) {
    console.warn("Could not open link:", err);
    showError(t(state.lang, "errOpenLink", { url }));
  }
}

function showView(name) {
  $("view-main").classList.toggle("hidden", name !== "main");
  $("view-settings").classList.toggle("hidden", name !== "settings");
  window.scrollTo(0, 0);
}

function updateModeHint(state) {
  $("mode-hint").textContent = getModeHint($("mode").value, state.lang);
}

/* ============================== Connection =============================== */

async function checkConnection(state, verbose) {
  setStatus(state, "unknown", "statusChecking");

  const check = validateEndpoint(state.config.endpoint, state.adapter.platform, state.lang);
  if (!check.ok) {
    if (check.reasonKey) {
      setStatus(state, "error", check.reasonKey);
    } else {
      setStatusRaw(state, "error", check.reason);
    }
    if (verbose) showView("settings");
    return;
  }

  const res = await state.client.testConnection();
  if (!res.ok) {
    setStatus(state, "error", "statusDisconnected", { error: res.error });
    if (verbose) {
      showError(t(state.lang, "errConnectDetail", { endpoint: state.config.endpoint }));
    }
    return;
  }

  const found = res.models.some((m) =>
    m.toLowerCase().includes(state.config.model.toLowerCase())
  );
  setStatus(
    state,
    found ? "ok" : "warning",
    found ? "statusConnectedModelOk" : "statusConnectedModelMissing",
    { model: state.config.model }
  );
}

function setStatus(state, level, key, vars = null) {
  state.lastStatus = { level, key, vars, raw: null };
  $("status-dot").className = `dot dot-${level}`;
  $("status-text").textContent = t(state.lang, key, vars);
}

function setStatusRaw(state, level, message) {
  state.lastStatus = { level, key: null, vars: null, raw: message };
  $("status-dot").className = `dot dot-${level}`;
  $("status-text").textContent = message;
}

/* =============================== File OCR ================================ */

function selectFile(state, file) {
  state.file = file;
  $("file-info").classList.remove("hidden");
  $("file-name").textContent = file.name;
  $("file-type").textContent = file.type || t(state.lang, "typeUnknown");
  $("file-size").textContent = formatBytes(file.size);
  $("btn-process").disabled = false;
  $("results-card").classList.add("hidden");
  $("error-box").classList.add("hidden");
}

function formatBytes(b) {
  if (b < 1024) return `${b} B`;
  if (b < 1048576) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / 1048576).toFixed(2)} MB`;
}

async function runProcess(state) {
  if (!state.file) return;

  const check = validateEndpoint(state.config.endpoint, state.adapter.platform, state.lang);
  if (!check.ok) {
    showError(check.reason);
    showView("settings");
    return;
  }

  $("btn-process").disabled = true;
  $("error-box").classList.add("hidden");
  $("results-card").classList.add("hidden");
  $("progress-card").classList.remove("hidden");
  $("saved-note").classList.add("hidden");
  state.lastUris = null;
  state.lastSavedLocation = null;

  try {
    const result = await processFile({
      blob: state.file,
      fileName: state.file.name,
      mimeType: state.file.type,
      mode: $("mode").value,
      config: state.config,
      client: state.client,
      platform: state.adapter.platform,
      appVersion: state.adapter.appVersion(),
      pdfjsUrl: state.adapter.pdfjsUrl,
      workerUrl: state.adapter.workerUrl,
      lang: state.lang,
      onProgress: ({ percent, message }) => {
        $("pbar-fill").style.width = `${Math.max(0, Math.min(100, percent))}%`;
        $("progress-text").textContent = message;
      }
    });

    state.result = result;
    $("hash-original").textContent = result.originalSha;
    $("hash-md").textContent = result.mdSha;
    $("hash-time").textContent = result.timestamp;
    $("md-preview").textContent = result.markdown;
    $("results-card").classList.remove("hidden");
    $("btn-share").classList.toggle(
      "hidden",
      typeof state.adapter.shareFiles !== "function"
    );
    setTimeout(() => $("progress-card").classList.add("hidden"), 500);
  } catch (err) {
    console.error(err);
    $("progress-card").classList.add("hidden");
    showError(t(state.lang, "errProcess", { error: err?.message || err }));
  } finally {
    $("btn-process").disabled = false;
  }
}

async function saveResult(state) {
  if (!state.result) return;
  const r = state.result;
  try {
    const out = await state.adapter.saveFiles(
      [
        { name: r.mdName, content: r.markdown, mime: "text/markdown;charset=utf-8" },
        { name: r.integrityName, content: r.integrityJson, mime: "application/json;charset=utf-8" }
      ],
      {
        saveDialogTitle: t(state.lang, "saveDialogTitle"),
        downloadsFolder: t(state.lang, "downloadsFolder"),
        documentsFolder: t(state.lang, "documentsFolder", { dir: "LocalOcrLlm" })
      }
    );
    if (out.cancelled) return;
    state.lastUris = out.uris || null;
    state.lastSavedLocation = out.location;
    const note = $("saved-note");
    note.textContent = t(state.lang, "savedTo", { location: out.location });
    note.classList.remove("hidden");
  } catch (err) {
    showError(t(state.lang, "errSave", { error: err?.message || err }));
  }
}

async function shareResult(state) {
  if (typeof state.adapter.shareFiles !== "function") return;
  try {
    if (!state.lastUris) await saveResult(state);
    if (state.lastUris) {
      await state.adapter.shareFiles(state.lastUris, {
        shareTitle: t(state.lang, "shareTitle")
      });
    }
  } catch (err) {
    showError(t(state.lang, "errShare", { error: err?.message || err }));
  }
}

function resetJob(state) {
  state.file = null;
  state.result = null;
  state.lastUris = null;
  state.lastSavedLocation = null;
  $("file-input").value = "";
  $("file-info").classList.add("hidden");
  $("results-card").classList.add("hidden");
  $("error-box").classList.add("hidden");
  $("progress-card").classList.add("hidden");
  $("btn-process").disabled = true;
}

function showError(msg) {
  $("error-text").textContent = msg;
  $("error-box").classList.remove("hidden");
}

/* =============================== Settings ================================ */

function populateSettings(state) {
  const c = state.config;
  $("cfg-language").value = c.language || "auto";
  $("cfg-endpoint").value = c.endpoint;
  $("cfg-model").value = c.model;
  $("cfg-apikey").value = c.apiKey || "";
  $("cfg-maxdim").value = c.maxImageDimension;
  $("cfg-scale").value = c.pdfRenderScale;
  $("cfg-maxtokens").value = c.maxTokens;
  for (const k of MODE_KEYS) {
    $(`prompt-${k}`).value = c.prompts[k];
    $(`temp-${k}`).value = c.temperatures[k];
  }
}

function readSettings(state) {
  const d = state.configStore.defaults;
  const cfg = {
    language: $("cfg-language").value || "auto",
    endpoint: normalizeEndpoint($("cfg-endpoint").value),
    model: $("cfg-model").value.trim() || d.model,
    apiKey: $("cfg-apikey").value,
    maxImageDimension: parseInt($("cfg-maxdim").value, 10) || d.maxImageDimension,
    pdfRenderScale: parseFloat($("cfg-scale").value) || d.pdfRenderScale,
    maxTokens: parseInt($("cfg-maxtokens").value, 10) || d.maxTokens,
    requestTimeoutMs: d.requestTimeoutMs,
    prompts: {},
    temperatures: {}
  };
  for (const k of MODE_KEYS) {
    cfg.prompts[k] = $(`prompt-${k}`).value;
    cfg.temperatures[k] = parseFloat($(`temp-${k}`).value);
  }
  return cfg;
}

async function testFromSettings(state) {
  const pill = $("test-result");
  pill.className = "pill";
  pill.textContent = t(state.lang, "testing");

  const cfg = readSettings(state);
  const check = validateEndpoint(cfg.endpoint, state.adapter.platform, state.lang);
  if (!check.ok) {
    pill.className = "pill err";
    pill.textContent = check.reason;
    return;
  }

  const client = new LMStudioClient({
    endpoint: cfg.endpoint,
    model: cfg.model,
    apiKey: cfg.apiKey,
    timeoutMs: 10000,
    http: state.adapter.http,
    lang: state.lang
  });
  const res = await client.testConnection();

  const box = $("models-box");
  const list = $("models-list");
  setChildren(list);

  if (!res.ok) {
    pill.className = "pill err";
    pill.textContent = t(state.lang, "statusDisconnected", { error: res.error });
    box.classList.add("hidden");
    return;
  }

  const needle = cfg.model.toLowerCase();
  const found = res.models.some((m) => m.toLowerCase().includes(needle));
  pill.className = `pill ${found ? "ok" : "warn"}`;
  pill.textContent = found
    ? t(state.lang, "testConnectedCount", { count: res.models.length })
    : t(state.lang, "testConnectedMissing", { model: cfg.model });

  if (res.models.length) {
    box.classList.remove("hidden");
    for (const m of res.models) {
      const li = document.createElement("li");
      li.textContent = m;
      if (m.toLowerCase().includes(needle)) li.classList.add("match");
      li.addEventListener("click", () => {
        $("cfg-model").value = m;
      });
      list.appendChild(li);
    }
  } else {
    box.classList.add("hidden");
  }
}

async function saveSettings(state) {
  state.config = await state.configStore.save(readSettings(state));
  state.lang = resolveLanguage(state.config.language);
  rebuildClient(state);
  applyTranslations(state);
  flash($("save-result"), "ok", t(state.lang, "cfgSaved"));
  await checkConnection(state, false);
}

async function resetSettings(state) {
  const langPref = state.config.language || "auto";
  state.config = await state.configStore.reset(langPref);
  state.lang = resolveLanguage(state.config.language);
  rebuildClient(state);
  populateSettings(state);
  applyTranslations(state);
  flash($("save-result"), "warn", t(state.lang, "cfgReset"));
}

function toggleKeyVisibility(state) {
  const input = $("cfg-apikey");
  const btn = $("btn-toggle-key");
  const hidden = input.type === "password";
  input.type = hidden ? "text" : "password";
  btn.textContent = t(state.lang, hidden ? "btnHide" : "btnShow");
}

function flash(node, level, message) {
  node.className = `pill ${level}`;
  node.textContent = message;
  setTimeout(() => {
    node.className = "pill";
    node.textContent = "";
  }, 3000);
}
