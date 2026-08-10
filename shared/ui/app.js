/**
 * Controlador de UI compartido por las tres plataformas.
 *
 * Se inicializa con un adaptador de plataforma (`shared/platform/*.js`), que
 * resuelve almacenamiento, HTTP, rutas de pdf.js y guardado de archivos.
 */

import { ConfigStore, normalizeEndpoint, validateEndpoint } from "../core/config.js";
import { LMStudioClient } from "../core/lm-client.js";
import { MODES, MODE_KEYS } from "../core/modes.js";
import { processFile } from "../core/processor.js";

const $ = (id) => document.getElementById(id);

const KOFI_URL = "https://ko-fi.com/V7V81LV7GX";
const REPO_URL = "https://github.com/jhonsu01/LOCAL-OCR-LLM";

export async function initApp(adapter) {
  const state = {
    adapter,
    configStore: new ConfigStore(adapter.storage, adapter.platform),
    config: null,
    client: null,
    file: null,
    result: null,
    lastUris: null
  };

  if (typeof adapter.initVersion === "function") await adapter.initVersion();
  state.config = await state.configStore.load();
  rebuildClient(state);

  renderStatic(state);
  bindEvents(state);
  populateSettings(state);
  await checkConnection(state, false);
}

/* ============================ Infraestructura ============================ */

function rebuildClient(state) {
  state.client = new LMStudioClient({
    endpoint: state.config.endpoint,
    model: state.config.model,
    apiKey: state.config.apiKey,
    timeoutMs: state.config.requestTimeoutMs,
    http: state.adapter.http
  });
}

function renderStatic(state) {
  $("app-version").textContent = "v" + state.adapter.appVersion();

  const modeSel = $("mode");
  modeSel.innerHTML = "";
  for (const key of MODE_KEYS) {
    const opt = document.createElement("option");
    opt.value = key;
    opt.textContent = MODES[key].label;
    modeSel.appendChild(opt);
  }
  updateModeHint();

  // Bloques de prompt por modo (DOM directo: nada de innerHTML)
  const container = $("prompts-container");
  container.replaceChildren();
  for (const key of MODE_KEYS) {
    container.appendChild(buildPromptBlock(key));
  }

  // Aviso especifico de Android sobre la IP de la LAN
  $("endpoint-hint").replaceChildren(
    ...(state.adapter.platform === "capacitor"
      ? [
          text("Introduce la IP del PC donde corre LM Studio en tu red local, por ejemplo "),
          el("code", "http://192.168.1.50:1234"),
          text(". "),
          el("b", "No uses 127.0.0.1"),
          text(": en el movil apunta al propio telefono.")
        ]
      : [text("URL base del servidor de LM Studio, sin "), el("code", "/v1"), text(".")])
  );

  if (state.adapter.platform === "capacitor") {
    $("dz-sub").textContent = "Pulsa para elegir desde tu dispositivo";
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

function buildPromptBlock(key) {
  const block = el("div", null, "prompt-block");

  const head = el("div", null, "prompt-head");
  head.appendChild(el("h3", MODES[key].label));

  const temp = document.createElement("input");
  temp.type = "number";
  temp.className = "temp-input";
  temp.id = `temp-${key}`;
  temp.min = "0";
  temp.max = "2";
  temp.step = "0.05";
  temp.setAttribute("aria-label", `Temperatura para ${MODES[key].label}`);
  head.appendChild(temp);

  const area = document.createElement("textarea");
  area.id = `prompt-${key}`;
  area.rows = 4;

  block.append(head, area, el("p", MODES[key].hint, "hint"));
  return block;
}

function bindEvents(state) {
  $("btn-settings").addEventListener("click", () => showView("settings"));
  $("btn-back").addEventListener("click", () => showView("main"));
  window.addEventListener("app:open-settings", () => showView("settings"));

  $("statusbar").addEventListener("click", () => checkConnection(state, true));
  $("mode").addEventListener("change", updateModeHint);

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
  $("btn-toggle-key").addEventListener("click", toggleKeyVisibility);

  $("btn-kofi").addEventListener("click", () => openExternalLink(state, KOFI_URL));
  $("btn-repo").addEventListener("click", () => openExternalLink(state, REPO_URL));
}

/**
 * Abre un enlace en el navegador del sistema, nunca dentro de la aplicacion.
 * Si el adaptador falla se informa al usuario con la URL, para que no quede
 * la sensacion de que el boton no hace nada.
 */
async function openExternalLink(state, url) {
  try {
    if (typeof state.adapter.openExternal === "function") {
      await state.adapter.openExternal(url);
      return;
    }
    window.open(url, "_blank", "noopener,noreferrer");
  } catch (err) {
    console.warn("No se pudo abrir el enlace:", err);
    showError(`No se pudo abrir el navegador. Copia esta direccion: ${url}`);
  }
}

function showView(name) {
  $("view-main").classList.toggle("hidden", name !== "main");
  $("view-settings").classList.toggle("hidden", name !== "settings");
  window.scrollTo(0, 0);
}

function updateModeHint() {
  $("mode-hint").textContent = MODES[$("mode").value]?.hint || "";
}

/* ============================== Conexion ================================ */

async function checkConnection(state, verbose) {
  setStatus("unknown", "Comprobando conexion...");

  const check = validateEndpoint(state.config.endpoint, state.adapter.platform);
  if (!check.ok) {
    setStatus("error", check.reason);
    if (verbose) showView("settings");
    return;
  }

  const res = await state.client.testConnection();
  if (!res.ok) {
    setStatus("error", `Sin conexion: ${res.error}`);
    if (verbose) {
      showError(
        `No se pudo conectar con ${state.config.endpoint}. ` +
          "Comprueba que LM Studio este ejecutandose con el servidor activo y el modelo cargado."
      );
    }
    return;
  }

  const found = res.models.some((m) =>
    m.toLowerCase().includes(state.config.model.toLowerCase())
  );
  setStatus(
    found ? "ok" : "warning",
    found
      ? `Conectado. Modelo "${state.config.model}" disponible.`
      : `Conectado, pero "${state.config.model}" no esta cargado.`
  );
}

function setStatus(level, text) {
  const dot = $("status-dot");
  dot.className = `dot dot-${level}`;
  $("status-text").textContent = text;
}

/* =============================== Archivo ================================ */

function selectFile(state, file) {
  state.file = file;
  $("file-info").classList.remove("hidden");
  $("file-name").textContent = file.name;
  $("file-type").textContent = file.type || "(desconocido)";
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

  const check = validateEndpoint(state.config.endpoint, state.adapter.platform);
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
    showError(`Error al procesar: ${err?.message || err}`);
  } finally {
    $("btn-process").disabled = false;
  }
}

async function saveResult(state) {
  if (!state.result) return;
  const r = state.result;
  try {
    const out = await state.adapter.saveFiles([
      { name: r.mdName, content: r.markdown, mime: "text/markdown;charset=utf-8" },
      { name: r.integrityName, content: r.integrityJson, mime: "application/json;charset=utf-8" }
    ]);
    if (out.cancelled) return;
    state.lastUris = out.uris || null;
    const note = $("saved-note");
    note.textContent = `Guardado en: ${out.location}`;
    note.classList.remove("hidden");
  } catch (err) {
    showError(`No se pudo guardar: ${err?.message || err}`);
  }
}

async function shareResult(state) {
  if (typeof state.adapter.shareFiles !== "function") return;
  try {
    if (!state.lastUris) await saveResult(state);
    if (state.lastUris) await state.adapter.shareFiles(state.lastUris);
  } catch (err) {
    showError(`No se pudo compartir: ${err?.message || err}`);
  }
}

function resetJob(state) {
  state.file = null;
  state.result = null;
  state.lastUris = null;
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

/* =============================== Ajustes ================================ */

function populateSettings(state) {
  const c = state.config;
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
  pill.textContent = "Probando...";

  const cfg = readSettings(state);
  const check = validateEndpoint(cfg.endpoint, state.adapter.platform);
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
    http: state.adapter.http
  });
  const res = await client.testConnection();

  const box = $("models-box");
  const list = $("models-list");
  list.innerHTML = "";

  if (!res.ok) {
    pill.className = "pill err";
    pill.textContent = `Sin conexion: ${res.error}`;
    box.classList.add("hidden");
    return;
  }

  const needle = cfg.model.toLowerCase();
  const found = res.models.some((m) => m.toLowerCase().includes(needle));
  pill.className = `pill ${found ? "ok" : "warn"}`;
  pill.textContent = found
    ? `Conectado. ${res.models.length} modelo(s).`
    : `Conectado, "${cfg.model}" no esta cargado.`;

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
  rebuildClient(state);
  flash($("save-result"), "ok", "Ajustes guardados.");
  await checkConnection(state, false);
}

async function resetSettings(state) {
  state.config = await state.configStore.reset();
  rebuildClient(state);
  populateSettings(state);
  flash($("save-result"), "warn", "Valores restaurados.");
}

function toggleKeyVisibility() {
  const input = $("cfg-apikey");
  const btn = $("btn-toggle-key");
  const hidden = input.type === "password";
  input.type = hidden ? "text" : "password";
  btn.textContent = hidden ? "Ocultar" : "Ver";
}

function flash(el, level, text) {
  el.className = `pill ${level}`;
  el.textContent = text;
  setTimeout(() => {
    el.className = "pill";
    el.textContent = "";
  }, 3000);
}
