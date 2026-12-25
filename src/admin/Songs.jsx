import { useState } from "react";
import { FaSpotify, FaYoutube } from "react-icons/fa";
import { SONG } from "../../server/schema.js";
import { readLink } from "../../server/songs.js";
import { api } from "./api";
import { List } from "./Fields";

const MOST = 200;
/** Isi pemutar musik di situs. Lagu dimasukkan dengan menempel tautan satu lagu atau satu playlist. */
export default function Songs({ list, onChange, say, onExpire }) {
  const [url, setUrl] = useState(""), [state, setState] = useState(""), [busy, setBusy] = useState(false);
  const bring = async (e) => {
    e.preventDefault();
    if (!readLink(url)) return setState("Tautan ini tidak dikenali. Pakai tautan lagu atau playlist dari YouTube, YouTube Music, atau Spotify.");
    setBusy(true);
    setState("Mengambil judul dan artis…");
    try {
      const { songs } = await api.songs(url.trim()), have = new Set(list.map((s) => s.url)), fresh = songs.filter((s) => !have.has(s.url)).slice(0, MOST - list.length), stamp = Date.now().toString(36);
      const added = fresh.map((s, n) => ({ id: `l${stamp}-${n}`, ...s })), ids = new Set(added.map((s) => s.id));
      if (added.length) {
        onChange((now) => { const got = new Set(now.map((s) => s.url)); return [...now, ...added.filter((s) => !got.has(s.url))].slice(0, MOST); }); // daftar bisa berubah selagi menunggu
        say(`${added.length} lagu ditambahkan ke draf.`, { label: "Urungkan", run: () => onChange((now) => now.filter((s) => !ids.has(s.id))) });
      }
      setUrl((now) => (now === url ? "" : now));
      setState(added.length ? (added.length < songs.length ? `${songs.length - added.length} lagu dilewati karena sudah ada atau daftarnya penuh.` : "") : list.length >= MOST ? `Daftar sudah penuh, maksimal ${MOST} lagu.` : "Semua lagu dari tautan ini sudah ada di daftar.");
    } catch (err) {
      if (err.status === 401) return onExpire();
      setState(err.message);
    } finally {
      setBusy(false);
    }
  };
  const empty = () => { const old = list; onChange([]); say("Daftar lagu dikosongkan.", { label: "Urungkan", run: () => onChange(old) }); };
  return (
    <>
      <h1>Musik</h1>
      <p className="lead">Lagu untuk pemutar di situs. Pemutarnya baru muncul kalau daftar ini berisi, dan lagunya baru dimuat setelah pengunjung menekan putar.</p>
      <form className="new import" onSubmit={bring}>
        <label htmlFor="tautan-lagu">Impor dari YouTube, YouTube Music, atau Spotify</label>
        <input id="tautan-lagu" type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Tempel tautan lagu atau playlist" maxLength={500} required />
        <button className="brick" disabled={busy}>Impor Lagu</button>
        <p role="status">{state}</p>
      </form>
      <p className="note">Playlist harus bisa dilihat publik. Lagu Spotify hanya terdengar sebagai cuplikan sekitar 30 detik bagi pengunjung yang belum masuk ke Spotify, dan volumenya tidak bisa diatur dari situs. Untuk lagu penuh yang mulai pelan, pakai YouTube.</p>
      {list.length > 0 && (
        <List
          panels="musik" shut f={{ one: "lagu", fields: SONG, most: MOST }} at="music" value={list} onChange={onChange} sub={(s) => s.artist}
          art={(s) => (readLink(s.url)?.from === "spotify" ? <FaSpotify style={{ color: "#17803d" }} /> : <FaYoutube style={{ color: "#c4302b" }} />)}
          extra={<button type="button" className="link danger" onClick={empty}>Kosongkan Daftar</button>}
        />
      )}
    </>
  );
}
