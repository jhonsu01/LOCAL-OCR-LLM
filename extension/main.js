/**
 * Punto de entrada de la extension de Chrome (panel lateral).
 */

import * as adapter from "./shared/platform-chrome.js";
import { initApp } from "./shared/ui/app.js";

initApp(adapter).catch((err) => {
  console.error("Fallo al iniciar la extension:", err);
  document.body.textContent = `Error al iniciar: ${err?.message || err}`;
});
