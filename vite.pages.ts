import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "node:path";

export default defineConfig({
  root: "pages",
  base: "/block-blast/",
  publicDir: resolve("public"),
  build: { outDir: resolve("dist/pages"), emptyOutDir: true },
  resolve: { alias: {
    "@": resolve("src"),
    "./BlockBlastAuth": resolve("pages/Guest.tsx"),
  } },
  plugins: [react(), tailwindcss()],
});
