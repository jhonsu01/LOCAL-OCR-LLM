/**
 * Test de reproducibilidad de la firma de integridad.
 * Genera un registro con el core JS y lo escribe para que el verificador
 * Python (`scripts/verify_integrity.py`) lo valide de forma independiente.
 *
 * Uso: node scripts/test_integrity.mjs <ruta-salida.json>
 */

import { writeFileSync } from "node:fs";
import { buildIntegrityRecord, verifyIntegrityRecord, sha256Hex } from "../shared/core/integrity.js";

const outPath = process.argv[2] || "integrity-test.json";

// Casos borde deliberados: temperatura entera (1.0 -> "1.0000"), acentos y
// caracteres no ASCII en el prompt, pageCount nulo.
const cases = [
  { temperature: 1.0, prompt: "Prompt con acentos: transcripción fiel, ñ, ¿signos?", pageCount: 3 },
  { temperature: 0, prompt: "cero exacto", pageCount: 1 },
  { temperature: 0.15, prompt: "decimal normal", pageCount: null }
];

const records = [];
for (const [i, c] of cases.entries()) {
  const originalSha = await sha256Hex(`contenido-original-${i}`);
  const outputSha = await sha256Hex(`# Markdown ${i}\n`);

  const { record } = await buildIntegrityRecord({
    originalName: `documento-${i}.pdf`,
    originalSize: 1024 + i,
    originalMime: "application/pdf",
    originalSha256: originalSha,
    outputName: `documento-${i}.md`,
    outputBytes: 64 + i,
    outputSha256: outputSha,
    endpoint: "http://127.0.0.1:1234",
    model: "glm-ocr",
    mode: "extract_document_text",
    prompt: c.prompt,
    temperature: c.temperature,
    pageCount: c.pageCount,
    platform: "test",
    appVersion: "1.0.0"
  });

  const check = await verifyIntegrityRecord(record);
  if (!check.ok) {
    console.error(`FAIL auto-verificacion caso ${i}: ${check.reason}`);
    process.exit(1);
  }
  console.log(`OK  caso ${i}: temperature=${record.processing.temperature} sig=${record.signature.slice(0, 16)}...`);
  records.push(record);
}

writeFileSync(outPath, JSON.stringify(records, null, 2), "utf8");
console.log(`\nEscrito ${outPath} con ${records.length} registros para validacion cruzada en Python.`);
