import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { FaSpotify, FaYoutube } from "react-icons/fa";
import { HiChevronDown, HiFastForward, HiPause, HiPlay, HiRewind, HiVolumeOff, HiVolumeUp } from "react-icons/hi";
import { readLink } from "../../server/songs.js";
import { useContent } from "../content/ContentProvider";
import { createPlayer } from "./player.js";
import "./music.css";

const Tune = createContext(null);
/** Sama dengan batas tampilan kartu di city.css: di sini pemutar menjadi lembar yang menutupi halaman. */
const SHEET = "(max-width: 860px), (max-aspect-ratio: 105/100), (max-height: 519px)";
const NOTE = { wait: "Memuat lagu…", tap: "Tekan tombol putar di pemutar ini untuk mulai.", off: "Pemutarnya tidak bisa dimuat di jaringan ini.", none: "Lagu di daftar ini sedang tidak bisa diputar." };

/** Bawaannya pelan supaya pengunjung tidak kaget. */
const QUIET = 25, KEY = "volume-musik";
const saved = () => { try { const v = parseInt(localStorage.getItem(KEY), 10); return v >= 0 && v <= 100 ? v : QUIET; } catch { return QUIET; } };
/** iPhone dan iPad tidak mengizinkan halaman web mengatur volume. */
const APPLE = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

/** Tombol piringan kecil di menu atas ponsel. */
export function MusicButton() {
  const tune = useContext(Tune);
  if (!tune) return null;
  return <button type="button" className={`tune-key${tune.playing ? " spin" : ""}`} aria-label="Pemutar Musik" aria-expanded={tune.open} onClick={tune.flip}><i className="disc" aria-hidden="true" /></button>;
}

/**
 * Pemutar musik milik kedua tampilan, jadi lagunya tidak terputus saat pengunjung pindah tampilan.
 * Selama belum diputar, tidak ada satu pun permintaan ke YouTube atau Spotify.
 */
export default function Music({ children }) {
  const { music: songs = [] } = useContent(), many = songs.length > 1;
  const [n, setN] = useState(0), [state, setState] = useState("idle"), [open, setOpen] = useState(false), [slim, setSlim] = useState(false); // idle | wait | play | pause | tap | off | none | done
  const box = useRef(null), player = useRef(null), dock = useRef(null), at = useRef(0), missed = useRef(0);
  const [volume, setVolume] = useState(saved), loud = useRef(volume), before = useRef(volume || QUIET);
  const tone = (v) => { if (v) before.current = v; loud.current = v; setVolume(v); player.current?.volume(v); try { localStorage.setItem(KEY, v); } catch { /* penyimpanan diblokir: berlaku sampai halaman ditutup */ } };

  const start = useCallback((k) => {
    at.current = (k + songs.length) % songs.length;
    setN(at.current);
    player.current ??= createPlayer(box.current, {
      state: (s) => { if (s === "play") missed.current = 0; setState(s); },
      end: () => { if (songs.length > 1) start(at.current + 1); else setState("done"); },
      // lagu yang dicabut pemiliknya dilewati; berhenti bila satu daftar penuh gagal semua
      fail: () => { if (++missed.current < songs.length) start(at.current + 1); else setState("none"); },
    }, () => loud.current);
    player.current.open(songs[at.current].url);
  }, [songs]);
  const choose = (k) => { missed.current = 0; setOpen(true); start(k); };
  const toggle = () => { if (state === "play") player.current.pause(); else if (player.current?.ready && ["pause", "tap"].includes(state)) player.current.play(); else choose(n); };
  const flip = useCallback(() => setOpen((v) => !v), []);
  useEffect(() => () => player.current?.shut(), []);
  // di tampilan ringan pemutar menciut menjadi piringan setelah pembuka lewat atau saat judul keahlian sampai di tempatnya, supaya tidak menutupi isi halaman
  useEffect(() => {
    const on = () => { const h = document.querySelector("#r-keahlian h2")?.getBoundingClientRect(); setSlim(scrollY > innerHeight * 0.35 || (!!h && h.left < 316 && h.top < innerHeight - 30)); };
    const watch = new ResizeObserver(on); watch.observe(document.body); on(); addEventListener("scroll", on, { passive: true }); addEventListener("resize", on);
    return () => { watch.disconnect(); removeEventListener("scroll", on); removeEventListener("resize", on); };
  }, []);
  useEffect(() => {
    if (!open) return;
    const key = (e) => { if (e.key === "Escape" && !document.querySelector("dialog[open]")) setOpen(false); };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [open]);

  // Simulasi ponsel di Chrome menggambar bingkai dari situs lain terlalu kecil: kerapatannya memakai layar asli, bukan layar yang ditiru.
  // Selisihnya terlihat dari piksel fisik sebuah elemen; di perangkat sungguhan keduanya selalu sama. Selama cacat itu ada, bingkainya diisi gambar sampul.
  const [mimic, setMimic] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const watch = new ResizeObserver(([e]) => {
      if (e.contentRect.width) setMimic(devicePixelRatio * e.contentRect.width > e.devicePixelContentBoxSize[0].inlineSize * 1.05);
    });
    try { watch.observe(el, { box: "device-pixel-content-box" }); } catch { /* Safari: belum mengenal ukuran ini, dan tidak punya cacatnya */ }
    return () => watch.disconnect();
  }, [songs.length]);

  // lembar di ponsel: halaman di baliknya tidak bisa disentuh, dan fokus kembali ke tombol pembukanya
  useEffect(() => {
    if (!open) return;
    const me = dock.current, from = document.activeElement, sheet = matchMedia(SHEET).matches;
    const behind = sheet ? [...me.parentElement.children].filter((e) => e !== me && !e.classList.contains("tune-veil") && !e.inert) : [];
    for (const e of behind) e.inert = true;
    const t = sheet && setTimeout(() => me.querySelector(".tune-top button").focus({ preventScroll: true }), 60);
    return () => {
      clearTimeout(t);
      for (const e of behind) e.inert = false;
      if (document.activeElement === document.body || me.querySelector(".tune-panel").contains(document.activeElement)) (from?.isConnected && !me.querySelector(".tune-panel").contains(from) ? from : me.querySelector(".tune-now")).focus({ preventScroll: true });
    };
  }, [open]);

  if (!songs.length) return <Tune.Provider value={null}>{children}</Tune.Provider>;
  const song = songs[n], link = readLink(song.url), cover = mimic && state !== "idle" && link?.from === "youtube", playing = state === "play", began = state !== "idle";
  return (
    <Tune.Provider value={{ open, playing, flip }}>
      {children}
      {open && <div className="tune-veil" onClick={() => setOpen(false)} />}
      <section ref={dock} className={`tune${open ? " open" : ""}${playing ? " spin" : ""}${began ? " began" : ""}${slim && !open ? " slim" : ""}`} aria-label="Pemutar Musik">
        <div className="tune-panel" inert={!open}>
          <div className="tune-top"><h2>Pemutar Musik</h2><button type="button" onClick={() => setOpen(false)}>Ciutkan<HiChevronDown aria-hidden="true" /></button></div>
          <div className="tune-stage" ref={box} hidden={!began || state === "off"} data-cover={cover ? "" : undefined} style={cover ? { backgroundImage: `url(https://i.ytimg.com/vi/${link.id}/hqdefault.jpg)` } : undefined} />
          {cover && <p>Simulasi HP di Chrome hanya menampilkan sampulnya. Di HP asli, videonya yang tampil.</p>}
          <p role="status">{NOTE[state]}{["off", "none", "tap"].includes(state) && <> <a href={song.url} target="_blank" rel="noopener noreferrer">Buka lagunya di {readLink(song.url)?.from === "spotify" ? "Spotify" : "YouTube"}</a></>}</p>
          {APPLE || readLink(song.url)?.from === "spotify" ? <p>{APPLE ? "Atur volume dengan tombol di perangkatmu." : "Volume lagu Spotify mengikuti perangkatmu."}</p> : (
            <div className="tune-volume">
              <button type="button" aria-label={volume ? "Bisukan" : "Bunyikan"} onClick={() => tone(volume ? 0 : before.current)}>{volume ? <HiVolumeUp /> : <HiVolumeOff />}</button>
              <input type="range" min="0" max="100" step="5" value={volume} aria-label="Volume" style={{ "--v": `${volume}%` }} onChange={(e) => tone(+e.target.value)} />
              <output>{volume}%</output>
            </div>
          )}
          {many && (
            <ol>
              {songs.map((s, k) => {
                const Mark = readLink(s.url)?.from === "spotify" ? FaSpotify : FaYoutube;
                return <li key={s.id}><button type="button" aria-current={k === n && began ? "true" : undefined} onClick={() => choose(k)}><span><b>{s.title}</b><span>{s.artist}</span></span><Mark aria-hidden="true" /></button></li>;
              })}
            </ol>
          )}
        </div>
        <div className="tune-bar">
          <button type="button" className="tune-now" aria-expanded={open} aria-label={`${open ? "Ciutkan" : "Buka"} Pemutar Musik. ${song.title}, ${song.artist}`} onClick={flip}><i className="disc" aria-hidden="true" /><span><b>{song.title}</b><span>{song.artist}</span></span></button>
          {many && <button type="button" className="tune-skip" aria-label="Lagu sebelumnya" onClick={() => choose(n - 1)}><HiRewind /></button>}
          <button type="button" className="tune-play" aria-label={playing ? "Jeda" : "Putar Musik"} onClick={toggle}>{playing ? <HiPause /> : <HiPlay />}</button>
          {many && <button type="button" className="tune-skip" aria-label="Lagu berikutnya" onClick={() => choose(n + 1)}><HiFastForward /></button>}
        </div>
      </section>
    </Tune.Provider>
  );
}
