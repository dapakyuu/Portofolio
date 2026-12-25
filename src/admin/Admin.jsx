import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { check, LINK, PROFILE, SECTIONS, SKILL, slugOf } from "../../server/schema.js";
import { api } from "./api";
import Fields, { apply, Errors, List } from "./Fields";
import { ProjectEditor, ProjectList } from "./Projects";

const MENU = [["project", "Project"], ["keahlian", "Keahlian"], ["profil", "Profil dan CV"], ["teks", "Teks halaman"], ["tautan", "Kontak"], ["riwayat", "Riwayat"]];
/** Halaman tempat sebuah kolom diisi, untuk melompat ke isian yang salah. */
const PAGE_OF = { projects: "project", skills: "keahlian", profile: "profil", sections: "teks", links: "tautan" };
const DRAFT = "cms-draf", when = new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeStyle: "short" });
const store = {
  get() { try { return JSON.parse(localStorage.getItem(DRAFT)); } catch { return null; } },
  set(v) { try { if (v) localStorage.setItem(DRAFT, JSON.stringify(v)); else localStorage.removeItem(DRAFT); } catch { /* penyimpanan diblokir: draf hilang bila halaman ditutup */ } },
};
const useRoute = () => {
  const read = () => decodeURI(location.hash).replace(/^#\/?/, "").split("/"), [route, setRoute] = useState(read);
  useEffect(() => {
    const on = () => { setRoute(read()); scrollTo(0, 0); };
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);
  return route;
};

function SignIn({ ready, onDone, again }) {
  const [sandi, setSandi] = useState(""), [state, setState] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    setState("Memeriksa…");
    try {
      await api.signIn(sandi);
      onDone();
    } catch (err) {
      setSandi("");
      setState(err.message);
    }
  };
  return (
    <main className="door">
      <h1>Kelola portofolio</h1>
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
          <button type="button" className="brick" onClick={() => location.reload()}>Periksa lagi</button>
        </div>
      )}
      <a href="../">Kembali ke situs</a>
    </main>
  );
}

function History({ onLoad }) {
  const [list, setList] = useState(null), [error, setError] = useState("");
  const load = useCallback(() => { setError(""); api.history().then(setList, (e) => setError(e.message)); }, []);
  useEffect(load, [load]);
  return (
    <>
      <h1>Riwayat</h1>
      <p className="lead">Setiap kali kamu menerbitkan, versi sebelumnya disimpan di sini. Yang disimpan 40 versi terakhir.</p>
      {error && <p className="f-error">{error} <button type="button" className="link" onClick={load}>Coba lagi</button></p>}
      {!list && !error && <p>Memuat riwayat…</p>}
      {list?.length === 0 && <p>Belum ada versi lama. Versi pertama muncul setelah kamu menerbitkan perubahan.</p>}
      {list?.length > 0 && (
        <ul className="past">
          {list.map((v) => <li key={v.id}><span><b>Tayang sampai {when.format(v.until)}</b><span>{v.projects} project</span></span><button type="button" className="ghost" onClick={() => api.version(v.id).then((r) => onLoad(r.content, v.until), (e) => setError(e.message))}>Muat ke editor</button></li>)}
        </ul>
      )}
    </>
  );
}

export default function Admin() {
  const [door, setDoor] = useState(null); // null = memeriksa, lalu { masuk, siap, again }
  const [base, setBase] = useState(null), [site, setSite] = useState(null);
  const [errors, setErrors] = useState({}), [busy, setBusy] = useState(false), [toast, setToast] = useState(null), [stale, setStale] = useState(false);
  const [page, id] = useRoute(), timer = useRef(0);
  const dirty = useMemo(() => !!site && JSON.stringify(site) !== JSON.stringify(base.content), [site, base]);

  const say = useCallback((text, action) => {
    clearTimeout(timer.current);
    setToast({ text, action });
    timer.current = setTimeout(() => setToast(null), action ? 9000 : 6000);
  }, []);
  const enter = useCallback(async () => {
    try {
      const s = await api.session();
      if (s.masuk && !site) {
        const fresh = await api.read(), draft = store.get();
        const clash = draft && draft.rev !== fresh.rev && JSON.stringify(draft.content) !== JSON.stringify(fresh.content);
        setBase(clash ? { ...fresh, rev: draft.rev } : fresh);
        setSite(clash || draft?.rev === fresh.rev ? draft.content : fresh.content);
        setStale(!!clash);
      }
      setDoor(s);
    } catch (e) {
      setDoor({ error: e.message });
    }
  }, [site, say]);
  useEffect(() => { enter(); }, []); // eslint-disable-line
  useEffect(() => { if (base) store.set(dirty ? { rev: base.rev, content: site } : null); }, [site, base, dirty]);

  const set = (key) => (value) => setSite((s) => ({ ...s, [key]: apply(value, s[key]) }));
  // setelah gagal terbit, tanda kesalahan ikut hilang begitu isiannya diperbaiki
  const wrong = Object.keys(errors).length > 0;
  useEffect(() => { if (wrong) setErrors(Object.fromEntries(check(site).errors.map((e) => [e.at, e.message]))); }, [site]); // eslint-disable-line

  const point = (list) => {
    setErrors(Object.fromEntries(list.map((e) => [e.at, e.message])));
    const [part, n] = list[0].at.split(".");
    location.hash = `#/${PAGE_OF[part] ?? "project"}${part === "projects" && n !== undefined ? `/${site.projects[n].id}` : ""}`;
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
      say("Sudah tayang di situs.", { label: "Lihat situs", href: "../" });
    } catch (e) {
      if (e.status === 401) setDoor({ masuk: false, siap: true, again: true });
      else if (e.errors) point(e.errors);
      else if (e.status === 409) setStale(true);
      else say(e.message);
    } finally {
      setBusy(false);
    }
  };
  const discard = () => { const old = site; setSite(base.content); setErrors({}); say("Perubahan dibuang.", { label: "Urungkan", run: () => setSite(old) }); };
  const remove = (p, n) => {
    setSite((s) => ({ ...s, projects: s.projects.filter((x) => x.id !== p.id) }));
    location.hash = "#/project";
    say(`${p.title || "Project"} dihapus dari draf.`, { label: "Urungkan", run: () => setSite((s) => ({ ...s, projects: s.projects.toSpliced(n, 0, p) })) });
  };

  if (!door) return <main className="door" aria-busy="true" />;
  if (door.error) return <main className="door"><h1>Kelola portofolio</h1><p>{door.error}</p><button type="button" className="brick" onClick={enter}>Coba lagi</button></main>;
  if (!door.masuk || !site) return <SignIn ready={door.siap} again={door.again} onDone={enter} />;

  const known = new Set(base.content.links.map((l) => l.id)), spot = MENU.some(([k]) => k === page) ? page : "project";
  /** Id tautan menentukan ikonnya di tampilan ringan, jadi tautan baru mengikuti namanya. */
  const named = (next, old) => (known.has(old.id) ? next : { ...next, id: slugOf(next.label ?? "tautan", site.links.filter((l) => l !== old).map((l) => l.id)) });
  return (
    <Errors.Provider value={errors}>
      <div className="desk">
        <aside>
          <p className="brand">Kelola portofolio</p>
          <nav aria-label="Menu">{MENU.map(([k, name]) => <a key={k} href={`#/${k}`} aria-current={spot === k ? "page" : undefined}>{name}</a>)}</nav>
          <div className="aside-end"><a href="../" target="_blank" rel="noopener">Lihat situs</a><button type="button" onClick={() => api.signOut().finally(() => location.reload())}>Keluar</button></div>
        </aside>
        <div className="work">
          <div className="publish">
            <p role="status">{busy ? "Menerbitkan…" : stale ? "Situs sudah diubah dari jendela atau perangkat lain sejak draf ini dibuat. Versi yang ditimpa tetap ada di Riwayat." : dirty ? "Ada perubahan yang belum terbit. Drafnya tersimpan di browser ini." : "Semua perubahan sudah tayang."}</p>
            {stale && <button type="button" className="ghost" onClick={() => { store.set(null); location.reload(); }} disabled={busy}>Buang draf ini</button>}
            {dirty && !stale && <button type="button" className="ghost" onClick={discard} disabled={busy}>Buang perubahan</button>}
            <button type="button" className="brick" onClick={() => publish(stale)} disabled={!dirty || busy}>{stale ? "Timpa dengan draf ini" : "Terbitkan"}</button>
          </div>
          <main>
            {spot === "project" && (id ? <ProjectEditor site={site} id={id} onChange={set("projects")} onDelete={remove} /> : <ProjectList projects={site.projects} onChange={set("projects")} errors={errors} />)}
            {spot === "keahlian" && (
              <><h1>Keahlian</h1><p className="lead">Menjadi kotak-kotak di meja. Isi kotak dipilih dari namanya: web, AI, mobile, atau game.</p>
                <List f={{ one: "keahlian", fields: SKILL, min: 1, most: 12 }} at="skills" value={site.skills} onChange={set("skills")} make={() => ({ id: slugOf("keahlian", site.skills.map((s) => s.id)), tools: [] })} /></>
            )}
            {spot === "profil" && <><h1>Profil dan CV</h1><Fields fields={PROFILE} at="profile" value={site.profile} onChange={set("profile")} /></>}
            {spot === "teks" && (
              <><h1>Teks halaman</h1>
                {Object.entries(SECTIONS).map(([k, s]) => <section key={k} className="part"><h2>{s.label}</h2><Fields fields={s.fields} at={`sections.${k}`} value={site.sections[k]} onChange={(v) => set("sections")((now) => ({ ...now, [k]: apply(v, now[k]) }))} /></section>)}</>
            )}
            {spot === "tautan" && (
              <><h1>Kontak</h1><p className="lead">Tautan di bagian Kontak. Yang bernama WhatsApp juga ditawarkan saat formulir pesan gagal terkirim.</p>
                <List f={{ one: "tautan", fields: LINK, most: 12 }} at="links" value={site.links} onChange={set("links")} onRow={named} make={() => ({ id: slugOf("tautan", site.links.map((l) => l.id)), fresh: true })} /></>
            )}
            {spot === "riwayat" && <History onLoad={(content, until) => { const old = site; setSite(content); setErrors({}); location.hash = "#/project"; say(`Versi ${when.format(until)} dimuat ke editor. Terbitkan bila sudah cocok.`, { label: "Urungkan", run: () => setSite(old) }); }} />}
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
