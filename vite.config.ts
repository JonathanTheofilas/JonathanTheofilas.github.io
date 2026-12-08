import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// User site served at the root domain (https://jonathantheofilas.github.io),
// so the base path stays '/'.
export default defineConfig({
  base: "/",
  plugins: [react()],
  build: {
    target: "es2022",
    outDir: "dist",
    // two pages: the site, and the 404 GitHub Pages serves for unknown paths
    rollupOptions: {
      input: {
        main: "index.html",
        notFound: "404.html",
      },
    },
  },
});
