import { defineConfig } from "vite";
import { resolve } from "node:path";

export default defineConfig({
  root: ".",
  build: {
    outDir: "dist",
    emptyOutDir: true,
    // WebView de Android 7+ (API 24). Chrome 60 es un objetivo seguro.
    target: "chrome61",
    rollupOptions: {
      input: resolve(process.cwd(), "index.html")
    }
  }
});
