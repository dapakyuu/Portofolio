import { memo, useEffect, useMemo, useRef, useState } from "react";
import { FaBriefcase, FaGraduationCap, FaTrophy } from "react-icons/fa";
import ContactForm from "../shared/ContactForm";
import { HiMenuAlt3, HiX } from "react-icons/hi";
import CvMenu from "../shared/CvMenu";
import { useMenu } from "../shared/useMenu";
import { MusicButton } from "../music/Music";
import { useContent } from "../content/ContentProvider";
import { HOUSE, PAINTS, projectColors } from "../shared/colors";
import { startCity } from "./engine";
import Jump from "./Jump";
import { bits, brief } from "../shared/text";
import { inOrder, KINDS, period } from "../shared/timeline";
import "./city.css";

const Web = ({ href, className, children }) => (
  <a href={href} className={className} target="_blank" rel="noopener noreferrer">{children}</a>
);

const MARKS = { pendidikan: FaGraduationCap, pekerjaan: FaBriefcase, pencapaian: FaTrophy };

/** Tiap bagian memakai kerangka yang sama: judul di atas, kolom kiri dan kanan, kaki di bawah. Tengahnya kosong untuk miniatur.
 *  Di layar tegak isi `.deal` menjadi sederet kartu kecil; `cards` = banyaknya kartu yang dilewati saat digulir. */
const Stop = ({ kind, id, cards = 1, many, crowd, children }) => (
  <section className={`stop ${kind}${many ? " many" : ""}${crowd ? " crowd" : ""}`} id={id} data-kind={kind} data-cards={cards} style={{ "--cards": cards }}>
    <div className="copy"><div className="sheet">{children}</div></div>
  </section>
);

const Skill = ({ skill, n }) => (
  <li data-skill={n} data-card={n}>
    <h3>{skill.title}</h3>
    <p>{skill.description}</p>
    <p className="set">{skill.tools.map((t) => <span key={t}>{t}</span>)}</p>
  </li>
);

const Step = ({ step: e, n, Mark = MARKS[e.kind] }) => (
  <li data-step={n} data-card={n} style={{ "--c": KINDS[e.kind].color }}>
    <i className="mark" aria-hidden="true"><Mark /></i>
    <p className="when">{KINDS[e.kind].name}, {period(e)}</p>
    <h3>{e.title}</h3>
    {e.place && <p className="place">{e.place}</p>}
    {e.story && <p className="story">{e.story}</p>}
  </li>
);

const Project = ({ project: p, n, total }) => (
  <Stop kind="project" id={p.id}>
    <div className="left">
      <p className="kind">{[p.category, p.highlight].filter(Boolean).join(", ")}</p>
      <h2>{p.title}</h2>
      <p className="about-this">{p.description}</p>
      <div className="acts">
        {p.demo && <Web href={p.demo} className="brick">{p.demoLabel ?? "Buka Web"}</Web>}
        <button type="button" className={p.demo ? "ghost" : "brick"} data-look={n}><span>Lihat </span>Tampilan</button>
        {p.github && <Web href={p.github} className="ghost"><span>Kode di </span>GitHub</Web>}
        <button type="button" className="ghost take" aria-pressed="false">Bongkar</button>
      </div>
      <p className="count">Project {n + 1} dari {total}</p>
    </div>
    {p.tech?.length > 0 && (
      <div className="right">
        <h3>Dibuat Dengan</h3>
        <ul className="stack">{[...p.tech].reverse().map((t) => <li key={t}>{t}</li>)}</ul>
      </div>
    )}
  </Stop>
);

/** Isi halaman tidak pernah digambar ulang oleh React, karena posisinya diatur mesin 3D. */
const Pages = memo(function Pages({ site }) {
  const { profile: me, sections: t, projects, rest, skills, links, timeline } = site;
  const half = Math.ceil(projects.length / 2), side = Math.ceil(skills.length / 2), early = Math.ceil(timeline.length / 2);
  const facts = [["Pendidikan", `${me.degree}, ${me.university}`], ["IPK", me.gpa], ["Bahasa", me.languages?.join(", ")], ["Status", me.availability]].filter(([, v]) => v);
  const title = (p, n) => <li key={p.id}><a href={`#${p.id}`} data-n={n} style={{ "--c": p.color }}><img src={p.image} alt="" loading="lazy" />{brief(p.title)}</a></li>;
  let card = 0;
  const story = me.summary.map((x) => <p key={x} className="about-this">{bits(x).map((b) => <span key={b} data-card={card++}>{b} </span>)}</p>);
  return (
    <main style={{ "--rows": half, "--steps": early }}>
      <Stop kind="hero" id="beranda">
        <div className="head"><h1>{me.name}</h1><p className="roles">{me.roles.join(", ")}</p></div>
        <div className="foot">
          <p className="lead">{t.hero.intro}</p>
          <div className="acts">
            <a className="brick" href="#project">Lihat Project</a>
            <a className="ghost" href="#kontak">Hubungi Saya</a>
            <CvMenu files={me.cv} />
          </div>
        </div>
      </Stop>
      <Stop kind="skills" id="keahlian" cards={skills.length} many={skills.length > 6}>
        <div className="head"><h2>{t.skills.title}</h2></div>
        <div className="deal">
          <ul className="left">{skills.slice(0, side).map((s, n) => <Skill key={s.id} skill={s} n={n} />)}</ul>
          <ul className="right">{skills.slice(side).map((s, n) => <Skill key={s.id} skill={s} n={n + side} />)}</ul>
        </div>
      </Stop>
      {timeline.length > 0 && (
        <Stop kind="timeline" id="riwayat" cards={timeline.length} many={timeline.length > 6} crowd={timeline.length > 10}>
          <div className="head"><h2>{t.timeline?.title ?? "Riwayat Hidup"}</h2>{t.timeline?.subtitle && <p className="lead">{t.timeline.subtitle}</p>}</div>
          <div className="deal">
          <ol className="left">{timeline.slice(0, early).map((e, n) => <Step key={e.id} step={e} n={n} />)}</ol>
          <ol className="right" start={early + 1}>{timeline.slice(early).map((e, n) => <Step key={e.id} step={e} n={n + early} />)}</ol>
          </div>
        </Stop>
      )}
      <Stop kind="index" id="project">
        <div className="head"><h2>{t.projects.title}</h2><p className="lead">{t.projects.subtitle}{rest.length > 0 && <> <button type="button" className="rest" data-rest>{rest.length} project lain ada di tampilan ringan</button></>}</p></div>
        <div className="deal">
        <ol className="left">{projects.slice(0, half).map(title)}</ol>
        <ol className="right" start={half + 1}>{projects.slice(half).map((p, n) => title(p, n + half))}</ol>
        </div>
      </Stop>
      {projects.map((p, n) => <Project key={p.id} project={p} n={n} total={projects.length} />)}
      <Stop kind="about" id="tentang" cards={card + 1}>
        <div className="deal">
        <div className="left">
          <h2>{t.about.title}</h2>
          {story}
        </div>
        <div className="right" data-card={card}>
          <dl>{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <div className="acts"><CvMenu files={me.cv} /></div>
        </div>
        </div>
      </Stop>
      <Stop kind="contact" id="kontak">
        <div className="head"><h2>{t.contact.title}</h2><p className="lead">{t.contact.subtitle}</p></div>
        <ul className="foot">
          <li><button type="button" data-write><b>Tulis Pesan</b><span>Langsung dari halaman ini</span></button></li>
          {links.map((l) => <li key={l.id ?? l.href}><a href={l.href} target="_blank" rel="noopener noreferrer"><b>{l.label}</b><span>{l.note}</span></a></li>)}
        </ul>
      </Stop>
    </main>
  );
});

const entry = (p) => ({ id: p.id, name: brief(p.title), group: "Project", note: p.category, color: p.color, words: (p.tech ?? []).join(" ") });

export default function CityView({ active, onLight, onFail }) {
  const content = useContent();
  /** Kota hanya memuat project yang dipilih; sisanya (`kota: false` di konten) dibuka lewat tampilan ringan. */
  const site = useMemo(() => {
    const colors = projectColors(content.projects), all = content.projects.map((p, n) => ({ ...p, color: colors[n] }));
    return { ...content, timeline: inOrder(content.timeline), projects: all.filter((p) => p.kota !== false), rest: all.filter((p) => p.kota === false) };
  }, [content]);
  const root = useRef(null), city = useRef(null), started = useRef(false), write = useRef(null);
  const [jump, setJump] = useState(false), [menu, setMenu, top] = useMenu();
  const { projects, rest, profile, links, timeline } = site, lived = timeline.length > 0;
  const places = useMemo(() => [
    { id: "beranda", name: "Awal", group: "Bagian" }, { id: "keahlian", name: "Keahlian", group: "Bagian" }, ...(lived ? [{ id: "riwayat", name: "Riwayat Hidup", group: "Bagian", words: "pendidikan pekerjaan pencapaian" }] : []), { id: "project", name: "Daftar Project", group: "Bagian" },
    ...projects.map(entry),
    { id: "tentang", name: "Tentang", group: "Bagian" }, { id: "kontak", name: "Kontak", group: "Bagian" },
  ], [projects, lived]);
  const everywhere = useMemo(() => [...places, ...rest.map((p) => ({ ...entry(p), note: "tampilan ringan", flat: true }))], [places, rest]);

  useEffect(() => {
    if (started.current || !active) return; // ukuran halaman tidak terbaca selagi disembunyikan
    started.current = true;
    startCity({ root: root.current, site, places, onStatus: (v, cap, text) => window.splash?.to(v, cap, text), onJump: () => setJump(true), onWrite: () => write.current.showModal(), onLost: onFail })
      .then((c) => { city.current = c; window.splash?.done(); if (document.documentElement.classList.contains("flat")) c.stop(); })
      .catch((e) => { console.warn("Miniatur 3D tidak bisa ditampilkan, memakai tampilan ringan.", e); onFail(); });
  }, [site, places, onFail, active]);
  useEffect(() => {
    if (active) city.current?.start(); else city.current?.stop();
  }, [active]);

  return (
    <div ref={root} className="city" hidden={!active} onClick={(e) => e.target.closest("[data-rest]") && onLight(rest[0].id)}>
      <a className="skip" href="#project">Langsung ke project</a>
      <canvas className="scene" aria-hidden="true" />
      <header ref={top} className={menu ? "open" : undefined}>
        <a className="brand" href="#beranda">{profile.name.split(" ").slice(0, 2).join(" ")}</a>
        <nav aria-label="Bagian Halaman" onClick={() => setMenu(false)}>
          <a href="#keahlian">Keahlian</a>{lived && <a href="#riwayat">Riwayat</a>}<a href="#project">Project</a><a href="#tentang">Tentang</a><a href="#kontak">Kontak</a>
          <button type="button" className="nav-jump" onClick={() => setJump(true)}>Lompat ke Project</button>
        </nav>
        <button type="button" className="find" onClick={() => setJump(true)}>Lompat ke <kbd>/</kbd></button>
        <MusicButton />
        <button type="button" className="mode" onClick={() => onLight()}><span>Tampilan </span>Ringan</button>
        <button type="button" className="menu" aria-expanded={menu} aria-label={menu ? "Tutup Menu" : "Buka Menu"} onClick={() => setMenu((v) => !v)}>{menu ? <HiX /> : <HiMenuAlt3 />}</button>
      </header>
      <Pages site={site} />
      <div className="bar" role="group" aria-label="Pindah bagian">
        <button type="button" className="prev" aria-label="Sebelumnya"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button>
        <nav className="map" aria-label="Semua bagian">
          {places.map((p) => <a key={p.id} href={`#${p.id}`} className={p.color ? "" : "wide"} style={p.color && { "--c": p.color }} data-t={p.name} aria-label={p.name} />)}
        </nav>
        <button type="button" className="where" onClick={() => setJump(true)}>Awal</button>
        <button type="button" className="next" aria-label="Berikutnya"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button>
      </div>
      <p className="hint">Pindah dengan tombol panah, klik sisi kiri atau kanan, atau scroll</p>
      <div className="paint" role="group" aria-label="Warna Pemutar">
        <span>Warna Pemutar</span>
        <button type="button" aria-pressed="true" aria-label="Warna asli project" title="Warna asli" style={{ "--c": HOUSE }} />
        {PAINTS.map(([n, c]) => <button key={c} type="button" aria-pressed="false" aria-label={n} title={n} data-c={c} style={{ "--c": c }} />)}
      </div>
      <output className="tag" hidden />
      <dialog className="look" aria-label="Tampilan project"><button type="button" className="close">Tutup</button><img alt="" /><p /></dialog>
      <dialog className="write" ref={write} aria-label="Tulis Pesan" onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <div className="write-top"><h2>Tulis Pesan</h2><button type="button" className="close" onClick={() => write.current.close()}>Tutup</button></div>
        <ContactForm whatsapp={links.find((l) => l.id === "whatsapp")?.href} />
      </dialog>
      <Jump open={jump} onClose={() => setJump(false)} places={everywhere} onGo={(p) => (p.flat ? onLight(p.id) : city.current?.go(p.id))} />
    </div>
  );
}
