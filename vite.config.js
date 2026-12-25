import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" membuat hasil build bisa di-host di root domain
// maupun di sub-folder (mis. GitHub Pages: /Portofolio/).
export default defineConfig({
  plugins: [react()],
  base: "./",
  build: {
    // Pisahkan file hasil build dari folder public/assets milik kita
    assetsDir: "static",
    // three.js memang besar, tapi hanya dimuat oleh tampilan 3D
    chunkSizeWarningLimit: 900,
  },
});
