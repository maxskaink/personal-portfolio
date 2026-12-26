import { defineConfig } from "astro/config";

export default defineConfig({
  output: "static",
  vite: {
    server: {
      fs: {
        // Permite importar JSONs versionados desde ../data en la raíz del repositorio
        allow: [".."],
      },
    },
  },
});
