import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { createCms } from "./server/app.js";

/** Menjalankan CMS di dalam `npm run dev` dan `npm run preview`. Isinya disimpan di folder .cms/, terpisah dari situs yang tayang. */
const cms = () => {
  const attach = (server) => {
    const run = createCms({ dir: process.env.CMS_DIR ?? ".cms", seed: "public/content/site.json", secure: false, serveFiles: true });
    server.middlewares.use((req, res, next) => (req.url === "/admin" ? res.writeHead(302, { Location: "/admin/" }).end() : run(req, res, next)));
  };
  return { name: "cms", configureServer: attach, configurePreviewServer: attach };
};

// base "./" membuat hasil build bisa di-host di root domain
// maupun di sub-folder (mis. GitHub Pages: /Portofolio/).
export default defineConfig({
  plugins: [react(), cms()],
  base: "./",
  build: {
    // Pisahkan file hasil build dari folder public/assets milik kita
    assetsDir: "static",
    rolldownOptions: { input: { main: "index.html", admin: "admin/index.html" } },
    // three.js memang besar, tapi hanya dimuat oleh tampilan 3D
    chunkSizeWarningLimit: 900,
  },
});
