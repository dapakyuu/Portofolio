import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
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

/** Layar pembuka yang sama untuk situs dan dashboard; hanya alamat gambarnya yang berbeda satu folder. */
const splash = () => ({
  name: "splash",
  transformIndexHtml: { order: "pre", handler: (html, { path }) => html.replace("<!--splash-->", () => readFileSync("src/shared/splash.html", "utf8").replaceAll("./assets/", path.includes("admin") ? "../assets/" : "./assets/")) },
});

/** Penanda versi gambar kota dan model keahlian. Browser menyimpan gambar seminggu, jadi alamatnya harus berubah saat gambarnya diganti. */
const artVersion = () => { const h = createHash("sha1"), dir = "public/assets/ringan"; for (const f of readdirSync(dir).filter((f) => /^(keahlian|kota)/.test(f)).sort()) h.update(readFileSync(`${dir}/${f}`)); return h.digest("hex").slice(0, 8); };

// base "./" membuat hasil build bisa di-host di root domain
// maupun di sub-folder (mis. GitHub Pages: /Portofolio/).
export default defineConfig({
  plugins: [react(), splash(), cms()],
  base: "./",
  define: { __ART__: JSON.stringify(artVersion()) },
  build: {
    // Pisahkan file hasil build dari folder public/assets milik kita
    assetsDir: "static",
    rolldownOptions: { input: { main: "index.html", admin: "admin/index.html" } },
    // three.js memang besar, tapi hanya dimuat oleh tampilan 3D
    chunkSizeWarningLimit: 900,
  },
});
