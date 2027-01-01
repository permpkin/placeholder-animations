import { defineConfig } from "vite";

export default defineConfig({
  root: "previewer",
  base: "./",
  build: { outDir: "../dist", emptyOutDir: true, chunkSizeWarningLimit: 2000 },
  server: { port: 5180 },
});
