/**
 * Punto de entrada de la aplicacion de escritorio (Tauri / Windows).
 */

import * as adapter from "./shared/platform-tauri.js";
import { initApp } from "./shared/ui/app.js";

initApp(adapter).catch((err) => {
  console.error("Fallo al iniciar la aplicacion:", err);
  document.body.textContent = `Error al iniciar: ${err?.message || err}`;
});
