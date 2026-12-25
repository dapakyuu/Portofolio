import { createContext, useCallback, useContext, useEffect, useState } from "react";

/**
 * Satu-satunya pintu masuk konten situs. Alamat ini berisi versi terakhir dari CMS,
 * atau public/content/site.json bila belum ada yang diterbitkan.
 */
const CONTENT_URL = "content/site.json";

const ContentContext = createContext(null);

export const useContent = () => useContext(ContentContext);

export default function ContentProvider({ children }) {
  const [content, setContent] = useState(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    setFailed(false);
    window.splash?.open("Memuat isi"); // hanya berpengaruh saat mencoba lagi
    try {
      const res = await fetch(CONTENT_URL);
      if (!res.ok) throw new Error(`Konten gagal dimuat (HTTP ${res.status})`);
      setContent(await res.json());
      window.splash?.to(30, 60, "Memuat miniatur kota");
    } catch (err) {
      console.error(err);
      setFailed(true);
      window.splash?.done(); // pesan galatnya ada di bawah layar pembuka
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (failed) {
    return (
      <div className="boot" role="alert">
        <p>Konten portofolio gagal dimuat. Periksa koneksi internet kamu, lalu coba lagi.</p>
        <button type="button" className="brick" onClick={load}>
          Muat Ulang
        </button>
      </div>
    );
  }
  if (!content) return <div className="boot" aria-busy="true" />;
  return <ContentContext.Provider value={content}>{children}</ContentContext.Provider>;
}
