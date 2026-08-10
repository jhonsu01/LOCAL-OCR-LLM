/**
 * Punto de entrada de la aplicacion Android (Capacitor).
 */

import * as adapter from "./shared/platform-capacitor.js";
import { initApp } from "./shared/ui/app.js";

initApp(adapter).catch((err) => {
  console.error("Fallo al iniciar la aplicacion:", err);
  document.body.textContent = `Error al iniciar: ${err?.message || err}`;
});
