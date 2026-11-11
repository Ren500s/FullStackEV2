import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { readdirSync, readFileSync } from "node:fs";
import { resolve, relative } from "node:path";
const legacyDirectories = [
  "js",
  "productos",
  "detalle-producto",
  "login",
  "registro",
  "contacto",
  "vendedor",
];
const pages = [
  "index.html",
  "app.html",
  ...[
    "admin",
    "carrito",
    "checkout",
    "productos",
    "detalle-producto",
    "login",
    "registro",
    "contacto",
    "vendedor",
    "blogs",
    "nosotros",
  ].flatMap((dir) =>
    readdirSync(dir)
      .filter((file) => file.endsWith(".html"))
      .map((file) => `${dir}/${file}`),
  ),
];
export default defineConfig({
  plugins: [
    react(),
    {
      name: "preserve-legacy-resources",
      generateBundle() {
        for (const dir of [...legacyDirectories, "img"]) {
          for (const entry of readdirSync(dir, {
            recursive: true,
            withFileTypes: true,
          })) {
            if (
              !entry.isFile() ||
              (dir !== "img" && !entry.name.endsWith(".js"))
            )
              continue;
            const path = resolve(entry.parentPath, entry.name);
            this.emitFile({
              type: "asset",
              fileName: relative(".", path).replaceAll("\\", "/"),
              source: readFileSync(path),
            });
          }
        }
      },
    },
  ],
  build: { rollupOptions: { input: pages.map((page) => resolve(page)) } },
});
