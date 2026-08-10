/**
 * sync_shared.mjs - Distribuye el codigo compartido a cada plataforma.
 *
 * `shared/` es la unica fuente de verdad. Este script lo copia a los tres
 * proyectos y genera el HTML de entrada insertando `shared/ui/app.html`
 * dentro de la plantilla de cada plataforma.
 *
 * Se ejecuta antes de cualquier build. Es idempotente.
 *
 *   node scripts/sync_shared.mjs [chrome|desktop|mobile|all]
 */

import { cp, mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const SHARED = join(ROOT, "shared");

const target = process.argv[2] || "all";

const version = JSON.parse(
  await readFile(join(ROOT, "version.json"), "utf8")
);

/**
 * Copia core/ y ui/ dentro de `destRoot`, mas el adaptador de la plataforma
 * indicada, que queda como `platform-<adapter>.js` junto a ellos.
 */
async function copyShared(destRoot, adapterName) {
  await mkdir(destRoot, { recursive: true });
  for (const part of ["core", "ui"]) {
    const dest = join(destRoot, part);
    await rm(dest, { recursive: true, force: true });
    await cp(join(SHARED, part), dest, { recursive: true });
  }
  // El adaptador vive en shared/platform/ y importa "../core/...". Al copiarlo
  // aplanado junto a core/ y ui/, esa ruta debe pasar a ser "./core/...".
  const adapterSrc = await readFile(
    join(SHARED, "platform", `${adapterName}.js`),
    "utf8"
  );
  const rewritten = adapterSrc.replace(/(["'])\.\.\/core\//g, "$1./core/");
  if (rewritten === adapterSrc && adapterSrc.includes("../core/")) {
    throw new Error(`No se pudieron reescribir los imports de ${adapterName}.js`);
  }
  await writeFile(join(destRoot, `platform-${adapterName}.js`), rewritten, "utf8");
}

/** Copia shared/vendor (pdf.js) al directorio indicado. */
async function copyVendor(vendorDest) {
  await mkdir(vendorDest, { recursive: true });
  await cp(join(SHARED, "vendor"), vendorDest, { recursive: true });
}

/**
 * Construye el HTML final: toma una plantilla con el marcador
 * `<!--APP_BODY-->` y lo sustituye por el contenido de shared/ui/app.html.
 */
async function buildHtml(templatePath, outPath) {
  const [template, body] = await Promise.all([
    readFile(templatePath, "utf8"),
    readFile(join(SHARED, "ui", "app.html"), "utf8")
  ]);
  if (!template.includes("<!--APP_BODY-->")) {
    throw new Error(`La plantilla ${templatePath} no contiene <!--APP_BODY-->`);
  }
  await writeFile(outPath, template.replace("<!--APP_BODY-->", body), "utf8");
  console.log(`  html  ${outPath.replace(ROOT + "\\", "").replace(ROOT + "/", "")}`);
}

async function syncChrome() {
  console.log("Chrome:");
  // La extension no usa bundler: vendor/ va en su raiz para poder declararlo
  // en web_accessible_resources.
  await copyShared(join(ROOT, "extension", "shared"), "chrome");
  await copyVendor(join(ROOT, "extension", "vendor"));
  console.log("  copiado shared/{core,ui,platform-chrome} + vendor/");
  await buildHtml(
    join(ROOT, "extension", "templates", "panel.template.html"),
    join(ROOT, "extension", "panel.html")
  );
}

async function syncDesktop() {
  console.log("Desktop (Tauri):");
  await copyShared(join(ROOT, "desktop", "src", "shared"), "tauri");
  await copyVendor(join(ROOT, "desktop", "public", "vendor"));
  console.log("  copiado src/shared/{core,ui,platform-tauri} + public/vendor/");
  await buildHtml(
    join(ROOT, "desktop", "templates", "index.template.html"),
    join(ROOT, "desktop", "index.html")
  );
}

async function syncMobile() {
  console.log("Mobile (Capacitor):");
  await copyShared(join(ROOT, "mobile", "src", "shared"), "capacitor");
  await copyVendor(join(ROOT, "mobile", "public", "vendor"));
  console.log("  copiado src/shared/{core,ui,platform-capacitor} + public/vendor/");
  await buildHtml(
    join(ROOT, "mobile", "templates", "index.template.html"),
    join(ROOT, "mobile", "index.html")
  );
}

const jobs = { chrome: syncChrome, desktop: syncDesktop, mobile: syncMobile };

console.log(`Sincronizando codigo compartido (v${version.version})\n`);
if (target === "all") {
  for (const [name, fn] of Object.entries(jobs)) {
    if (existsSync(join(ROOT, name === "chrome" ? "extension" : name))) await fn();
  }
} else if (jobs[target]) {
  await jobs[target]();
} else {
  console.error(`Destino desconocido: ${target}`);
  process.exit(1);
}
console.log("\nListo.");
