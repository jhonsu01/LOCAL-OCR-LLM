import { defineConfig } from "vite";
import { resolve } from "node:path";

// Tauri sirve el frontend compilado desde `dist/`.
export default defineConfig({
  root: ".",
  clearScreen: false,
  server: { port: 5173, strictPort: true },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    target: "chrome110", // WebView2 moderno
    rollupOptions: {
      input: resolve(process.cwd(), "index.html")
    }
  },
  // pdf.js se carga en tiempo de ejecucion mediante import() dinamico desde
  // /vendor, por lo que no debe pasar por el bundler.
  optimizeDeps: { exclude: ["pdfjs-dist"] }
});
