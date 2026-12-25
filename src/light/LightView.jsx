import { useEffect, useRef, useState } from "react";
import { FaBriefcase, FaGithub, FaGraduationCap, FaInstagram, FaLink, FaLinkedin, FaTrophy, FaWhatsapp } from "react-icons/fa";
import { HiArrowUp, HiMenuAlt3, HiX } from "react-icons/hi";
import { MusicButton } from "../music/Music";
import { useContent } from "../content/ContentProvider";
import ContactForm from "../shared/ContactForm";
import CvMenu from "../shared/CvMenu";
import { glide } from "../shared/glide";
import { artOf, kitOf } from "../shared/kits";
import { bits } from "../shared/text";
import { useMenu } from "../shared/useMenu";
import { inOrder, KINDS, period } from "../shared/timeline";
import { useTilt, useTypewriter } from "./hooks";
import Projects from "./Projects";
import Reveal from "./Reveal";
import "./light.css";

const MENU = [["r-beranda", "Awal"], ["r-keahlian", "Keahlian"], ["r-riwayat", "Riwayat"], ["r-project", "Project"], ["r-tentang", "Tentang"], ["r-kontak", "Kontak"]];
const ICONS = { whatsapp: FaWhatsapp, linkedin: FaLinkedin, instagram: FaInstagram, github: FaGithub };
const iconOf = (l) => ICONS[l.id] ?? FaLink;

function Socials({ links }) {
  return links.map((l) => { const Icon = iconOf(l); return <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" aria-label={l.label}><Icon /></a>; });
}

/** Menggulir ke sebuah bagian; 56px = tempat menu atas. */
const toPart = (el) => glide(el.getBoundingClientRect().top + scrollY - (el.id === "r-beranda" ? 0 : 56));

/** Tempat berhenti tiap tahap: semua bagian menu, ditambah tiap project selama daftarnya dalam mode Scroll. */
function places() {
  const max = document.documentElement.scrollHeight - innerHeight;
  return MENU.flatMap(([id]) => {
    const el = document.getElementById(id); if (!el) return [];
    const list = id === "r-project" && el.querySelector(".stack-list"), at = [id === "r-beranda" ? 0 : el.getBoundingClientRect().top + scrollY - 56];
    if (list) for (const [i, li] of [...list.children].entries()) at.push(list.getBoundingClientRect().top + scrollY + i * li.offsetHeight - (parseFloat(getComputedStyle(li).top) || 0) + 2);
    return at.map((y) => Math.min(y, max));
  });
}

/** Panah kanan dan kiri pindah satu tahap; tekanan beruntun dihitung dari tujuan terakhir, bukan dari posisi di tengah guliran. */
function useArrows() {
  useEffect(() => {
    let aim = 0, till = 0;
    const key = (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!d || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || e.target.closest?.("input, textarea, select, .tune-panel, .cards")) return;
      e.preventDefault();
      if (e.repeat && e.timeStamp < till - 750) return;
      const all = places(), now = e.timeStamp < till ? aim : Math.max(0, all.findLastIndex((y) => y <= scrollY + innerHeight * 0.3)), i = now + d;
      if (all[i] === undefined) return;
      aim = i; till = e.timeStamp + 1150; glide(all[i]);
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);
}

function Header({ onOpen3d }) {
  const { profile, timeline } = useContent(), menu = MENU.filter(([id]) => id !== "r-riwayat" || timeline?.length), [active, setActive] = useState(MENU[0][0]), [open, setOpen, top] = useMenu(), line = useRef(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      let now = MENU[0][0];
      for (const [id] of MENU) if (document.getElementById(id)?.getBoundingClientRect().top < innerHeight * 0.45) now = id;
      const max = document.documentElement.scrollHeight - innerHeight;
      setActive(max - scrollY < 4 ? "r-kontak" : now);
      line.current.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    };
    const plan = () => { raf ||= requestAnimationFrame(update); };
    update();
    addEventListener("scroll", plan, { passive: true }); addEventListener("resize", plan);
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", plan); removeEventListener("resize", plan); };
  }, []);
  return (
    <header ref={top} className={open ? "open" : ""}>
      <i className="line" ref={line} aria-hidden="true" />
      <div className="wrap">
        <a className="name" href="#r-beranda">{profile.name.split(" ").slice(0, 2).join(" ")}</a>
        <nav aria-label="Bagian Halaman" onClick={() => setOpen(false)}>{menu.map(([id, name]) => <a key={id} href={`#${id}`} aria-current={active === id ? "true" : undefined}>{name}</a>)}</nav>
        <MusicButton />
        {onOpen3d && <button type="button" className="to-3d" onClick={onOpen3d}><span>Tampilan </span>3D</button>}
        <button type="button" className="menu" aria-expanded={open} aria-label={open ? "Tutup Menu" : "Buka Menu"} onClick={() => setOpen((v) => !v)}>{open ? <HiX /> : <HiMenuAlt3 />}</button>
      </div>
    </header>
  );
}

function Hero() {
  const { profile: me, sections: { hero }, links } = useContent(), typed = useTypewriter(me.roles), ref = useRef(null);
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const move = (e) => { ref.current.style.setProperty("--px", ((e.clientX / innerWidth) * 2 - 1).toFixed(3)); ref.current.style.setProperty("--py", ((e.clientY / innerHeight) * 2 - 1).toFixed(3)); };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, []);
  return (
    <section id="r-beranda" className="top" ref={ref}>
      <div className="wrap">
        <div className="top-copy">
          <Reveal as="h1" delay={80}>Hi, Saya {me.name}</Reveal>
          <Reveal as="p" delay={160} className="typed"><span className="sr">{me.roles.join(", ")}</span><span aria-hidden="true">{typed}<i /></span></Reveal>
          <Reveal as="p" delay={240} className="intro">{hero.intro}</Reveal>
          <Reveal delay={320} className="row"><a href="#r-project" className="brick">Lihat Project</a><a href="#r-kontak" className="ghost">Hubungi Saya</a><CvMenu files={me.cv} /></Reveal>
          <Reveal delay={400} className="row round"><Socials links={links} /></Reveal>
        </div>
        <Reveal delay={200} className="top-art">
          <i className="vinyl" aria-hidden="true"><i /></i>
          <img src="assets/ringan/kota.webp" width="1240" height="817" alt="Miniatur kota berisi bangunan untuk tiap project" fetchPriority="high" />
        </Reveal>
      </div>
    </section>
  );
}

/** Kartu yang miring mengikuti kursor. */
function Tilt({ as: Tag = "article", max = 4, ...rest }) { return <Tag ref={useTilt(max)} {...rest} />; }

const TRAYS = ["#69b7dd", "#ef7c5c", "#f0bf3a", "#a3c94f", "#74c9a8", "#f09a45"];
function Skill({ skill, n }) {
  const ref = useTilt(7);
  return (
    <article ref={ref} className="skill" style={{ "--c": TRAYS[n % TRAYS.length] }}>
      <div className="skill-box"><img src={artOf(kitOf(skill))} alt="" loading="lazy" /></div>
      <h3>{skill.title}</h3>
      <p>{skill.description}</p>
      <ul className="chips">{skill.tools.map((t, i) => <li key={t} style={{ "--i": i }}>{t}</li>)}</ul>
    </article>
  );
}

function Skills() {
  const { skills, sections: { skills: t } } = useContent();
  return (
    <section id="r-keahlian" className="skills-flat">
      <div className="wrap">
        <Reveal as="h2">{t.title}</Reveal>
        {t.subtitle && <Reveal as="p" className="sub">{t.subtitle}</Reveal>}
        <div className="skill-grid">{skills.map((s, n) => <Reveal key={s.id} delay={n * 90}><Skill skill={s} n={n} /></Reveal>)}</div>
      </div>
    </section>
  );
}

const MARKS = { pendidikan: FaGraduationCap, pekerjaan: FaBriefcase, pencapaian: FaTrophy };
function Timeline() {
  const { timeline, sections: { timeline: t } } = useContent();
  if (!timeline?.length) return null;
  return (
    <section id="r-riwayat" className="life sunlit">
      <div className="wrap">
        <Reveal as="h2">{t?.title ?? "Riwayat Hidup"}</Reveal>
        {t?.subtitle && <Reveal as="p" className="sub">{t.subtitle}</Reveal>}
        <ol className="life-line">
          {inOrder(timeline).map((e) => {
            const Mark = MARKS[e.kind];
            return (
              <Reveal as="li" key={e.id} style={{ "--c": KINDS[e.kind].color }}>
                <i aria-hidden="true"><Mark /></i>
                <Tilt><p className="life-when">{KINDS[e.kind].name}, {period(e)}</p><h3>{e.title}</h3>{e.place && <p className="life-place">{e.place}</p>}{e.story && <p>{e.story}</p>}</Tilt>
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

function About() {
  const { profile: me, projects, sections: { about }, links } = useContent();
  return (
    <section id="r-tentang" className="me">
      <div className="wrap">
        <Reveal className="photo"><i className="vinyl" aria-hidden="true"><i /></i><img src={me.photo} alt={me.name} loading="lazy" /></Reveal>
        <div>
          <Reveal as="h2">{about.title}</Reveal>
          <Reveal as="p" delay={60} className="school">{me.degree}, {me.university}</Reveal>
          <ul className="story">{me.summary.flatMap((x) => bits(x)).map((x, i) => <Reveal as="li" key={x} delay={100 + i * 50}><div>{x}</div></Reveal>)}</ul>
          <Reveal as="dl" delay={200} className="facts">
            {[["IPK", me.gpa], ["Project", projects.length], ["Bahasa", me.languages?.join(", ")], ["Status", me.availability]].filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </Reveal>
          <Reveal delay={240} className="row"><CvMenu files={me.cv} className="brick" /><span className="row round"><Socials links={links} /></span></Reveal>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const { sections: { contact: t }, links } = useContent();
  return (
    <section id="r-kontak" className="reach">
      <div className="wrap">
        <Reveal as="h2">{t.title}</Reveal>
        <Reveal as="p" className="sub">{t.subtitle}</Reveal>
        <div className="reach-grid">
          <Reveal className="sheet-form"><ContactForm whatsapp={links.find((l) => l.id === "whatsapp")?.href} /></Reveal>
          <ul>
            {links.map((l, n) => { const Icon = iconOf(l); return <Reveal as="li" key={l.href} delay={n * 80}><a href={l.href} target="_blank" rel="noopener noreferrer"><Icon /><span><b>{l.label}</b>{l.note}</span></a></Reveal>; })}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** Versi tanpa WebGL: susunan situs lama dengan bahan meja kayu dan sampul piringan. */
export default function LightView({ focus, onOpen3d }) {
  const { profile } = useContent(); useArrows();
  const jump = (e) => {
    const a = e.target.closest('a[href^="#r-"]'), el = a && document.getElementById(a.hash.slice(1));
    if (!el) return;
    e.preventDefault();
    toPart(el);
    if (!e.detail) { el.tabIndex = -1; el.focus({ preventScroll: true }); }
  };
  return (
    <div className="light" onClick={jump}>
      <a className="skip" href="#r-project">Langsung ke project</a>
      <Header onOpen3d={onOpen3d} />
      <main><Hero /><Skills /><Timeline /><Projects focus={focus} /><div className="wall sunlit"><About /><Contact /></div></main>
      <footer><div className="wrap"><p>© {new Date().getFullYear()} {profile.name}</p><a href="#r-beranda" className="up"><HiArrowUp /> Kembali ke Atas</a></div></footer>
    </div>
  );
}
