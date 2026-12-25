import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FaGithub, FaInstagram, FaLink, FaLinkedin, FaWhatsapp } from "react-icons/fa";
import { HiClock, HiCollection, HiDocumentText, HiExternalLink, HiFlag, HiHome, HiInbox, HiLogout, HiMail, HiMenuAlt3, HiMusicNote, HiPuzzle, HiUser, HiX } from "react-icons/hi";
import { check, LINK, PROFILE, SECTIONS, SKILL, slugOf } from "../../server/schema.js";
import { api, asset } from "./api";
import Fields, { apply, Errors, List } from "./Fields";
import { kitOf } from "../shared/kits";
import { changes } from "./changes";
import Home from "./Home";
import Letters from "./Letters";
import Life from "./Life";
import Panels, { usePanels } from "./Panels";
import { ProjectEditor, ProjectList } from "./Projects";
import Songs from "./Songs";
import { useMenu } from "../shared/useMenu";

const MENU = [
  ["beranda", "Beranda", HiHome], ["pesan", "Pesan", HiInbox], ["project", "Project", HiCollection], ["riwayat", "Riwayat Hidup", HiFlag], ["keahlian", "Keahlian", HiPuzzle],
  ["profil", "Profil dan CV", HiUser], ["teks", "Teks Halaman", HiDocumentText], ["tautan", "Kontak", HiMail], ["musik", "Musik", HiMusicNote], ["versi", "Versi Lama", HiClock],
];
const { cv, summary, photo, name, title, roles, ...SCHOOL } = PROFILE;
const PROFILE_PARTS = [["Kartu Nama", { photo, name, title, roles }], ["Pendidikan dan Status", SCHOOL], ["Cerita", { summary }], ["CV", { cv }]];
const ICONS = { whatsapp: FaWhatsapp, linkedin: FaLinkedin, instagram: FaInstagram, github: FaGithub };
/** Halaman tempat sebuah kolom diisi, untuk melompat ke isian yang salah. */
const PAGE_OF = { projects: "project", timeline: "riwayat", skills: "keahlian", profile: "profil", sections: "teks", links: "tautan", music: "musik" };
const DRAFT = "cms-draf", when = new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeStyle: "short" });
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const store = {
  get() { try { return JSON.parse(localStorage.getItem(DRAFT)); } catch { return null; } },
  set(v) { try { if (v) localStorage.setItem(DRAFT, JSON.stringify(v)); else localStorage.removeItem(DRAFT); } catch { /* penyimpanan diblokir: draf hilang bila halaman ditutup */ } },
};
const useRoute = () => {
  const read = () => decodeURI(location.hash).replace(/^#\/?/, "").split("/"), [route, setRoute] = useState(read);
  useEffect(() => {
    let was = read()[0];
    const on = () => { const next = read(); setRoute(next); if (next[0] !== was || next[0] === "project") scrollTo(0, 0); was = next[0]; };
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);
  return route;
};

function SignIn({ ready, onDone, again }) {
  const [sandi, setSandi] = useState(""), [state, setState] = useState(""), [play, setPlay] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setState("Memeriksa…");
    setPlay(true);
    try {
      await api.signIn(sandi);
      if ((await onDone()) === false) throw new Error("Browser tidak menyimpan sesi masuk. Izinkan cookie untuk situs ini, lalu coba lagi.");
    } catch (err) {
      setPlay(false);
      setSandi("");
      setState(err.message);
    }
  };
  return (
    <main className="door">
      <img className="door-town" src="../assets/ringan/kota-kecil.webp" width="760" height="501" alt="" />
      <section className={play ? "case play" : "case"}>
      <i className="vinyl" aria-hidden="true" />
      <div className="case-face">
      <h1>Kelola Portofolio</h1>
      {ready ? (
        <form onSubmit={submit}>
          {again && <p>Sesi sudah berakhir. Perubahan kamu masih tersimpan; masuk lagi untuk melanjutkan.</p>}
          <input type="text" name="username" autoComplete="username" value="admin" readOnly hidden />
          <label htmlFor="sandi">Sandi</label>
          <input id="sandi" type="password" autoComplete="current-password" value={sandi} onChange={(e) => setSandi(e.target.value)} autoFocus required />
          <button className="brick" disabled={state === "Memeriksa…"}>Masuk</button>
          <p role="alert">{state}</p>
        </form>
      ) : (
        <div>
          <p>Sandi admin belum dibuat. Di komputer ini, buka terminal di folder project lalu jalankan:</p>
          <pre>npm run cms:sandi</pre>
          <p>Untuk situs yang tayang, simpan hasilnya sebagai secret CMS_PASSWORD_HASH di GitHub, lalu deploy ulang.</p>
          <button type="button" className="brick" onClick={() => location.reload()}>Periksa Lagi</button>
        </div>
      )}
      <a href="../">Kembali ke Situs</a>
      </div>
      </section>
    </main>
  );
}

function History({ onLoad }) {
  const [list, setList] = useState(null), [error, setError] = useState("");
  const load = useCallback(() => { setError(""); api.history().then(setList, (e) => setError(e.message)); }, []);
  useEffect(load, [load]);
  return (
    <>
      <h1>Versi Lama</h1>
      <p className="lead">Setiap kali kamu menerbitkan, versi sebelumnya disimpan di sini. Yang disimpan 40 versi terakhir.</p>
      {error && <p className="f-error">{error} <button type="button" className="link" onClick={load}>Coba Lagi</button></p>}
      {!list && !error && <p>Memuat daftar versi…</p>}
      {list?.length === 0 && <p>Belum ada versi lama. Versi pertama muncul setelah kamu menerbitkan perubahan.</p>}
      {list?.length > 0 && (
        <ul className="past">
          {list.map((v) => <li key={v.id}><span><b>Tayang sampai {when.format(v.until)}</b><span>{v.projects} project</span></span><button type="button" className="ghost" onClick={() => api.version(v.id).then((r) => onLoad(r.content, v.until), (e) => setError(e.message))}>Muat ke Editor</button></li>)}
        </ul>
      )}
    </>
  );
}

/** Isian tetap, dikelompokkan menjadi kartu. */
function Sheets({ page, title, items }) {
  const state = usePanels(page);
  return <><h1>{title}</h1><Panels items={items} state={state} /></>;
}

export default function Admin() {
  const [letters, setLetters] = useState({ list: null, error: "" }), [menu, setMenu, aside] = useMenu();
  const [door, setDoor] = useState(null); // null = memeriksa, lalu { masuk, siap, again }
  const [base, setBase] = useState(null), [site, setSite] = useState(null);
  const [errors, setErrors] = useState({}), [busy, setBusy] = useState(false), [toast, setToast] = useState(null), [stale, setStale] = useState(false);
  const [page, id] = useRoute(), timer = useRef(0);
  const dirty = useMemo(() => !!site && JSON.stringify(site) !== JSON.stringify(base.content), [site, base]);
  const diff = useMemo(() => (dirty ? changes(base.content, site) : []), [site, base, dirty]);

  const say = useCallback((text, action) => {
    clearTimeout(timer.current);
    setToast({ text, action });
    timer.current = setTimeout(() => setToast(null), action ? 9000 : 6000);
  }, []);
  const enter = useCallback(async () => {
    if (!site) window.splash?.open("Membuka dashboard"); // sudah terbuka saat halaman baru dimuat; dibuka lagi setelah sandi diterima
    const since = performance.now();
    try {
      const s = await api.session();
      if (s.masuk && !site) {
        window.splash?.to(45, 80, "Memuat isi situs");
        const fresh = await api.read(), draft = store.get();
        const clash = draft && draft.rev !== fresh.rev && JSON.stringify(draft.content) !== JSON.stringify(fresh.content);
        setBase(clash ? { ...fresh, rev: draft.rev } : fresh);
        setSite(clash || draft?.rev === fresh.rev ? draft.content : fresh.content);
        setStale(!!clash);
        window.splash?.to(80, 97, "Menata dashboard");
        const covers = [...fresh.content.projects.slice(0, 6).map((p) => p.image).filter(Boolean).map(asset), "../assets/ringan/kota-kecil.webp", "../assets/ringan/kayu.webp"];
        await Promise.race([Promise.all(covers.map((src) => { const im = new Image(); im.src = src; return im.decode().catch(() => {}); })), pause(4000)]);
        await pause(900 - (performance.now() - since)); // terlalu sekejap malah terlihat seperti kedipan
      }
      setDoor(s);
      return s.masuk;
    } catch (e) {
      setDoor({ error: e.message });
    } finally {
      window.splash?.done();
    }
  }, [site, say]);
  useEffect(() => { enter(); }, []); // eslint-disable-line
  useEffect(() => { if (base) store.set(dirty ? { rev: base.rev, content: site } : null); }, [site, base, dirty]);

  const expire = () => setDoor({ masuk: false, siap: true, again: true });
  const acts = useRef(0); // daftar yang diminta sebelum sebuah pesan diubah sudah basi, jadi dilewati
  const fetchLetters = useCallback(() => { const n = acts.current; return api.letters().then((list) => n === acts.current && setLetters({ list, error: "" }), (e) => (e.status === 401 && location.hash === "#/pesan" ? expire() : setLetters((s) => ({ ...s, error: e.message })))); }, []);
  const actLetter = (what, ...args) => { acts.current++; return api[what](...args).then((list) => setLetters({ list, error: "" }), (e) => (e.status === 401 ? expire() : say(e.message))); };
  const inside = !!door?.masuk;
  useEffect(() => {
    if (!inside) return;
    fetchLetters();
    addEventListener("focus", fetchLetters);
    return () => removeEventListener("focus", fetchLetters);
  }, [inside, page === "pesan"]); // eslint-disable-line
  const set = (key) => (value) => setSite((s) => ({ ...s, [key]: apply(value, s[key]) }));
  // setelah gagal terbit, tanda kesalahan ikut hilang begitu isiannya diperbaiki
  const wrong = Object.keys(errors).length > 0;
  useEffect(() => { if (wrong) setErrors(Object.fromEntries(check(site).errors.map((e) => [e.at, e.message]))); }, [site]); // eslint-disable-line

  const point = (list) => {
    setErrors(Object.fromEntries(list.map((e) => [e.at, e.message])));
    const [part, n] = list[0].at.split(".");
    location.hash = `#/${PAGE_OF[part] ?? "project"}${["projects", "timeline"].includes(part) && n !== undefined ? `/${site[part][n].id}` : ""}`;
    setTimeout(() => document.querySelector(`[data-at="${CSS.escape(list[0].at)}"]`)?.scrollIntoView({ block: "center" }), 80);
    say(list.length > 1 ? `Ada ${list.length} isian yang perlu diperbaiki.` : list[0].message);
  };
  const publish = async (over) => {
    const sent = site, { value, errors: found } = check(sent);
    if (found.length) return point(found);
    setBusy(true);
    try {
      const next = await api.publish(over === true ? (await api.read()).rev : base.rev, value);
      setErrors({}); setStale(false); setBase(next);
      setSite((now) => (now === sent ? next.content : now)); // yang diketik selagi menerbitkan tetap menjadi draf
      say("Sudah tayang di situs.", { label: "Lihat Situs", href: "../" });
    } catch (e) {
      if (e.status === 401) expire();
      else if (e.errors) point(e.errors);
      else if (e.status === 409) setStale(true);
      else say(e.message);
    } finally {
      setBusy(false);
    }
  };
  const discard = () => { const old = site; setSite(base.content); setErrors({}); say("Perubahan dibuang.", { label: "Urungkan", run: () => setSite(old) }); };
  const remove = (key) => (p, n) => {
    setSite((s) => ({ ...s, [key]: s[key].filter((x) => x.id !== p.id) }));
    location.hash = `#/${PAGE_OF[key]}`;
    say(`${p.title || (key === "projects" ? "Project" : "Riwayat")} dihapus dari draf.`, { label: "Urungkan", run: () => setSite((s) => ({ ...s, [key]: s[key].toSpliced(n, 0, p) })) });
  };

  if (!door) return <main className="door" aria-busy="true" />;
  if (door.error) return <main className="door"><section className="case"><i className="vinyl" aria-hidden="true" /><div className="case-face"><h1>Kelola Portofolio</h1><p>{door.error}</p><button type="button" className="brick" onClick={enter}>Coba Lagi</button></div></section></main>;
  if (!door.masuk || !site) return <SignIn ready={door.siap} again={door.again} onDone={enter} />;

  const known = new Set(base.content.links.map((l) => l.id)), spot = MENU.some(([k]) => k === page) ? page : "beranda", edited = new Set(diff.map((d) => d.page)), unread = letters.list?.filter((x) => !x.dibaca).length ?? 0;
  /** Id tautan menentukan ikonnya di tampilan ringan, jadi tautan baru mengikuti namanya. */
  const named = (next, old) => (known.has(old.id) ? next : { ...next, id: slugOf(next.label ?? "tautan", site.links.filter((l) => l !== old).map((l) => l.id)) });
  return (
    <Errors.Provider value={errors}>
      <div className="desk">
        <aside ref={aside} className={menu ? "open" : undefined}>
          <p className="brand"><i className="vinyl" aria-hidden="true" />Kelola Portofolio</p>
          <button type="button" className="menu" aria-expanded={menu} aria-label={menu ? "Tutup Menu" : "Buka Menu"} onClick={() => setMenu((v) => !v)}>{menu ? <HiX /> : <HiMenuAlt3 />}{unread > 0 && !menu && <b className="count">{unread}<span className="sr"> pesan belum dibaca</span></b>}</button>
          <div className="aside-body" onClick={() => setMenu(false)}>
          <nav aria-label="Menu">{MENU.map(([k, label, Icon]) => <a key={k} href={`#/${k}`} aria-current={spot === k ? "page" : undefined}><Icon aria-hidden="true" />{label}{edited.has(k) && <em title="Ada perubahan yang belum terbit"><span className="sr">, ada perubahan yang belum terbit</span></em>}{k === "pesan" && unread > 0 && <b className="count">{unread}<span className="sr"> belum dibaca</span></b>}</a>)}</nav>
          <div className="aside-end"><a href="../" target="_blank" rel="noopener"><HiExternalLink aria-hidden="true" />Lihat Situs</a><button type="button" onClick={() => api.signOut().finally(() => location.reload())}><HiLogout aria-hidden="true" />Keluar</button></div>
          </div>
        </aside>
        <div className="work">
          <div className={dirty || stale ? "publish" : "publish idle"}>
            <p role="status">{busy ? "Menerbitkan…" : stale ? "Situs sudah diubah dari jendela atau perangkat lain sejak draf ini dibuat. Versi yang ditimpa tetap ada di Versi Lama." : dirty ? "Ada perubahan yang belum terbit. Drafnya tersimpan di browser ini." : "Semua perubahan sudah tayang."}</p>
            {stale && <button type="button" className="ghost" onClick={() => { store.set(null); location.reload(); }} disabled={busy}>Buang Draf Ini</button>}
            {dirty && !stale && <button type="button" className="ghost" onClick={discard} disabled={busy}>Buang Perubahan</button>}
            <button type="button" className="brick" onClick={() => publish(stale)} disabled={!dirty || busy}>{stale ? "Timpa dengan Draf Ini" : "Terbitkan"}</button>
          </div>
          <main className={`page-${spot}`}>
            {spot === "beranda" && <Home site={site} diff={diff} letters={letters.list} />}
            {spot === "pesan" && <Letters {...letters} onRetry={fetchLetters} act={actLetter} />}
            {spot === "musik" && <Songs list={site.music ?? []} onChange={(v) => set("music")((now) => apply(v, now ?? []))} say={say} onExpire={expire} />}
            {spot === "riwayat" && <Life list={site.timeline ?? []} open={id} onChange={(v) => set("timeline")((now) => apply(v, now ?? []))} onDelete={remove("timeline")} />}
            {spot === "project" && (id ? <ProjectEditor site={site} id={id} onChange={set("projects")} onDelete={remove("projects")} /> : <ProjectList projects={site.projects} onChange={set("projects")} errors={errors} />)}
            {spot === "keahlian" && (
              <><h1>Keahlian</h1><p className="lead">Menjadi kotak-kotak di meja. Model di dalam tiap kotak bisa dipilih sendiri.</p>
                <List panels="keahlian" f={{ one: "keahlian", fields: SKILL, min: 1, most: 12 }} at="skills" value={site.skills} onChange={set("skills")} art={(s) => <img src={`../assets/ringan/keahlian-${kitOf(s)}.webp`} alt="" />} make={() => ({ id: slugOf("keahlian", site.skills.map((s) => s.id)), tools: [] })} /></>
            )}
            {spot === "profil" && <Sheets key="profil" page="profil" title="Profil dan CV" items={PROFILE_PARTS.map(([label, fields]) => ({ id: label, title: label, ats: Object.keys(fields).map((k) => `profile.${k}`), body: <Fields fields={fields} at="profile" value={site.profile} onChange={set("profile")} /> }))} />}
            {spot === "teks" && (
              <Sheets key="teks" page="teks" title="Teks Halaman" items={Object.entries(SECTIONS).map(([k, s]) => ({ id: k, title: s.label, ats: [`sections.${k}`], body: <Fields fields={s.fields} at={`sections.${k}`} value={site.sections[k] ?? s.fallback ?? {}} onChange={(v) => set("sections")((now) => ({ ...now, [k]: apply(v, now[k] ?? s.fallback ?? {}) }))} /> }))} />
            )}
            {spot === "tautan" && (
              <><h1>Kontak</h1><p className="lead">Tautan di bagian Kontak. Yang bernama WhatsApp juga ditawarkan saat formulir pesan gagal terkirim.</p>
                <List panels="tautan" f={{ one: "tautan", fields: LINK, most: 12 }} at="links" value={site.links} onChange={set("links")} onRow={named} art={(l) => { const Icon = ICONS[l.id] ?? FaLink; return <Icon />; }} make={() => ({ id: slugOf("tautan", site.links.map((l) => l.id)), fresh: true })} /></>
            )}
            {spot === "versi" && <History onLoad={(content, until) => { const old = site; setSite(content); setErrors({}); location.hash = "#/project"; say(`Versi ${when.format(until)} dimuat ke editor. Terbitkan bila sudah cocok.`, { label: "Urungkan", run: () => setSite(old) }); }} />}
          </main>
        </div>
        <div className="toast" role="status" hidden={!toast}>
          {toast?.text}
          {toast?.action && (toast.action.href ? <a href={toast.action.href} target="_blank" rel="noopener">{toast.action.label}</a> : <button type="button" onClick={() => { toast.action.run(); setToast(null); }}>{toast.action.label}</button>)}
        </div>
      </div>
    </Errors.Provider>
  );
}
