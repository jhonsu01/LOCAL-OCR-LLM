/**
 * Integridad criptografica. 100% agnostico de plataforma (Web Crypto API).
 *
 * El registro de integridad es un JSON canonico (claves ordenadas, sin
 * espacios) cuyo SHA256 se calcula con `signature: null`. Ese hash se guarda
 * luego en `signature`. Cualquier modificacion del archivo invalida la firma.
 *
 * Los SHA256 individuales son verificables externamente:
 *   sha256sum archivo.pdf
 *   Get-FileHash archivo.pdf -Algorithm SHA256
 */

export const INTEGRITY_VERSION = "1.0";
export const HASH_ALGORITHM = "SHA-256";

export async function sha256Hex(input) {
  let buffer;
  if (input instanceof ArrayBuffer) {
    buffer = input;
  } else if (input instanceof Uint8Array) {
    buffer = input.buffer.slice(input.byteOffset, input.byteOffset + input.byteLength);
  } else if (typeof Blob !== "undefined" && input instanceof Blob) {
    buffer = await input.arrayBuffer();
  } else if (typeof input === "string") {
    buffer = new TextEncoder().encode(input).buffer;
  } else {
    throw new TypeError("sha256Hex: tipo no soportado");
  }
  const digest = await crypto.subtle.digest("SHA-256", buffer);
  return bytesToHex(new Uint8Array(digest));
}

function bytesToHex(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i++) {
    s += bytes[i].toString(16).padStart(2, "0");
  }
  return s;
}

/**
 * JSON canonico: claves ordenadas alfabeticamente en cada nivel, sin espacios.
 * Debe producir bytes IDENTICOS a:
 *   json.dumps(obj, sort_keys=True, separators=(",", ":"), ensure_ascii=False)
 */
export function canonicalJsonStringify(value) {
  return JSON.stringify(sortKeys(value));
}

function sortKeys(value) {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value && typeof value === "object" && value.constructor === Object) {
    return Object.keys(value)
      .sort()
      .reduce((acc, k) => {
        acc[k] = sortKeys(value[k]);
        return acc;
      }, {});
  }
  return value;
}

/**
 * Construye el registro de integridad firmado.
 *
 * NOTA CRITICA: `temperature` se serializa como STRING con 4 decimales.
 * Motivo: JavaScript serializa `1.0` como `"1"` y Python como `"1.0"`, lo que
 * rompe la reproducibilidad del hash entre la app y el verificador.
 */
export async function buildIntegrityRecord(params) {
  const timestamp = new Date().toISOString();

  const baseRecord = {
    version: INTEGRITY_VERSION,
    algorithm: HASH_ALGORITHM,
    timestamp,
    original: {
      name: params.originalName,
      size: params.originalSize,
      mimeType: params.originalMime,
      sha256: params.originalSha256
    },
    output: {
      name: params.outputName,
      bytes: params.outputBytes,
      sha256: params.outputSha256
    },
    processing: {
      endpoint: params.endpoint,
      model: params.model,
      mode: params.mode,
      prompt: params.prompt,
      temperature: Number(params.temperature).toFixed(4),
      pageCount: params.pageCount ?? null,
      platform: params.platform || "unknown",
      appVersion: params.appVersion || "unknown"
    },
    signature: null
  };

  const canonical = canonicalJsonStringify(baseRecord);
  const signature = await sha256Hex(canonical);

  const finalRecord = { ...baseRecord, signature };
  return { record: finalRecord, json: JSON.stringify(finalRecord, null, 2) };
}

/** Recalcula la firma y la compara con la almacenada. */
export async function verifyIntegrityRecord(record) {
  if (!record || typeof record !== "object") {
    return { ok: false, reason: "Registro invalido" };
  }
  const provided = record.signature;
  if (!provided) return { ok: false, reason: "signature ausente" };
  const stripped = { ...record, signature: null };
  const expected = await sha256Hex(canonicalJsonStringify(stripped));
  return {
    ok: provided === expected,
    expected,
    provided,
    reason: provided === expected ? "ok" : "Firma no coincide"
  };
}
