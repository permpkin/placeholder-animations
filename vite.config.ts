import { defineConfig } from "vite";
import { assistants } from "./mcp/plugin.ts";

export default defineConfig({
  root: "previewer",
  base: "./",
  build: { outDir: "../dist", emptyOutDir: true, chunkSizeWarningLimit: 2000 },
  server: { port: 5180 },
  plugins: [assistants()],
});
