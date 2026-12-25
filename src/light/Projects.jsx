import { useEffect, useMemo, useRef, useState } from "react";
import { HiChevronLeft, HiChevronRight, HiOutlineCollection, HiOutlineViewGrid } from "react-icons/hi";
import { useContent } from "../content/ContentProvider";
import { inkOn, projectColors } from "../shared/colors";
import { glide } from "../shared/glide";
import { useMediaQuery, useOnScreen, useTilt } from "./hooks";
import ProjectFx from "./ProjectFx";
import Reveal from "./Reveal";

const ALL = "Semua", KEY = "project-ringan", AUTOPLAY = 5000;
const VIEWS = [["scroll", "Scroll", HiOutlineCollection], ["kartu", "Kartu", HiOutlineViewGrid]];
const saved = () => { try { return localStorage.getItem(KEY) === "kartu" ? "kartu" : "scroll"; } catch { return "scroll"; } };
const tint = (p) => ({ "--c": p.color, "--on": inkOn(p.color) });

/** Sampul project: gambar di atas warna khasnya, dengan piringan yang keluar dan berputar saat aktif. */
function Sleeve({ project: p, playing }) {
  return (
    <div className="sleeve">
      <i className="vinyl" aria-hidden="true"><i /></i>
      <div className="shot"><img src={p.image} alt={`Tampilan ${p.title}`} loading="lazy" draggable="false" /><ProjectFx name={p.fx} playing={playing} /></div>
    </div>
  );
}

function Details({ project: p }) {
  return (
    <>
      <p className="p-kind">{[p.category, p.highlight].filter(Boolean).join(", ")}</p>
      <h3>{p.title}</h3>
      <p className="p-text">{p.description}</p>
      {p.tech?.length > 0 && <ul className="chips">{p.tech.map((t, i) => <li key={t} style={{ "--i": i }}>{t}</li>)}</ul>}
      <div className="p-links">
        {p.demo && <a href={p.demo} className="brick" target="_blank" rel="noopener noreferrer">{p.demoLabel ?? "Buka Web"}</a>}
        {p.github && <a href={p.github} className="ghost" target="_blank" rel="noopener noreferrer">Kode di GitHub</a>}
        {!p.demo && !p.github && <span className="p-private">Kode project ini tidak dipublikasikan.</span>}
      </div>
    </>
  );
}

/** Tampilan scroll: tiap project selembar panel setinggi layar yang ditutupi panel berikutnya. */
function Stack({ items, focus }) {
  const list = useRef(null), [active, setActive] = useState(0), [on, setOn] = useState(false);
  const goTo = (i) => { const el = list.current.children[i]; if (el) glide(list.current.getBoundingClientRect().top + scrollY + i * el.offsetHeight - (parseFloat(getComputedStyle(el).top) || 0) + 2); };

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const els = [...list.current.children];
      if (!els.length) return;
      const top = parseFloat(getComputedStyle(els[0]).top) || 0, r = els.map((e) => e.getBoundingClientRect());
      let now = 0;
      els.forEach((el, i) => {
        if (r[i].top < top + r[i].height * 0.5) now = i;
        const cover = r[i + 1] ? Math.min(1, Math.max(0, (r[i].bottom - r[i + 1].top) / r[i].height)) : 0;
        el.style.setProperty("--cover", cover.toFixed(3));
        el.style.visibility = cover > 0.999 ? "hidden" : "";
      });
      setActive(now);
      const box = list.current.getBoundingClientRect();
      setOn(box.top < innerHeight * 0.6 && box.bottom > innerHeight * 0.5);
    };
    const plan = () => { raf ||= requestAnimationFrame(update); };
    update();
    addEventListener("scroll", plan, { passive: true }); addEventListener("resize", plan);
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", plan); removeEventListener("resize", plan); };
  }, [items]);
  // datang dari daftar lompat di kota: langsung ke project yang dipilih
  useEffect(() => {
    const el = list.current.children[items.findIndex((p) => p.id === focus)];
    if (el) window.scrollTo(0, list.current.getBoundingClientRect().top + scrollY + [...list.current.children].indexOf(el) * el.offsetHeight - (parseFloat(getComputedStyle(el).top) || 0) + 2);
  }, []); // eslint-disable-line
  // panah kiri dan kanan berpindah project selama daftarnya di layar
  useEffect(() => {
    if (!on) return;
    const key = (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (d && !e.ctrlKey && !e.altKey && !e.metaKey && !e.target.closest?.("input, textarea")) { e.preventDefault(); goTo(active + d); }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [on, active]);

  return (
    <>
      <ol className="stack-list" ref={list}>
        {items.map((p, i) => (
          <li key={p.id} style={tint(p)}>
            <article className={`panel${on && i === active ? " playing" : ""}`}>
              <Sleeve project={p} playing={on && i === active} />
              <div className="panel-body">
                <Details project={p} />
                <div className="panel-move">
                  <button type="button" disabled={!i} onClick={() => goTo(i - 1)} aria-label="Project sebelumnya"><HiChevronLeft /></button>
                  <button type="button" disabled={i === items.length - 1} onClick={() => goTo(i + 1)} aria-label="Project berikutnya"><HiChevronRight /></button>
                  <span>{i + 1} dari {items.length}</span>
                </div>
              </div>
            </article>
          </li>
        ))}
      </ol>
      <nav className={`rail${on ? " on" : ""}`} aria-label="Lompat ke Project">
        {items.map((p, i) => <button key={p.id} type="button" style={tint(p)} aria-label={p.title} aria-current={i === active ? "true" : undefined} onClick={() => goTo(i)}><span>{p.title}</span></button>)}
      </nav>
    </>
  );
}

function Card({ project: p, visible }) {
  const tilt = useTilt(6), [ref, seen] = useOnScreen({ threshold: 0.5 });
  return (
    <article ref={tilt} className={`card${visible && seen ? " playing" : ""}`} style={tint(p)}>
      <div ref={ref}><Sleeve project={p} playing={visible && seen} /></div>
      <div className="card-body"><Details project={p} /></div>
    </article>
  );
}

/** Tampilan kartu: digeser, memakai tombol, atau berjalan sendiri selama tidak ditunjuk. */
function Cards({ items, focus }) {
  const wide = useMediaQuery("(min-width: 1024px)"), mid = useMediaQuery("(min-width: 680px)"), per = wide ? 3 : mid ? 2 : 1;
  const max = Math.max(0, items.length - per), [index, setIndex] = useState(() => Math.max(0, items.findIndex((p) => p.id === focus))), [hold, setHold] = useState(false), [ref, seen] = useOnScreen({ threshold: 0.3 }), from = useRef(null), box = useRef(null);
  const at = Math.min(index, max), go = (i) => setIndex(i < 0 ? max : i > max ? 0 : i);
  useEffect(() => {
    if (hold || !seen || !max) return;
    const t = setInterval(() => setIndex((i) => (i >= max ? 0 : i + 1)), AUTOPLAY);
    return () => clearInterval(t);
  }, [hold, seen, max, at]);
  useEffect(() => { if (items.some((p) => p.id === focus)) box.current.scrollIntoView({ block: "center" }); }, []); // eslint-disable-line
  return (
    <div ref={box}><div
      ref={ref} className="cards" role="region" aria-label="Daftar project" tabIndex={0} onKeyDown={(e) => { if (e.key === "ArrowRight") go(at + 1); if (e.key === "ArrowLeft") go(at - 1); }}
      onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}
    >
      <div className="cards-view" onPointerDown={(e) => { from.current = e.clientX; }} onPointerUp={(e) => { const d = from.current === null ? 0 : e.clientX - from.current; from.current = null; if (Math.abs(d) > 50) go(at + (d < 0 ? 1 : -1)); }} onPointerCancel={() => { from.current = null; }}>
        <ul style={{ transform: `translateX(-${(at * 100) / per}%)`, justifyContent: max ? "" : "center" }}>
          {items.map((p, i) => { const off = i < at || i >= at + per; return <li key={p.id} style={{ flexBasis: `${100 / per}%` }} inert={off}><Card project={p} visible={!off} /></li>; })}
        </ul>
      </div>
      {max > 0 && (
        <div className="cards-move">
          <button type="button" onClick={() => go(at - 1)} aria-label="Project sebelumnya"><HiChevronLeft /></button>
          <span>{at + 1}{per > 1 ? `–${at + per}` : ""} dari {items.length}</span>
          <button type="button" onClick={() => go(at + 1)} aria-label="Project berikutnya"><HiChevronRight /></button>
        </div>
      )}
    </div></div>
  );
}

export default function Projects({ focus }) {
  const { projects, sections: { projects: t } } = useContent();
  const [filter, setFilter] = useState(ALL), [view, setView] = useState(saved), target = useRef(focus);
  const { sorted, groups } = useMemo(() => {
    const colors = projectColors(projects), all = projects.map((p, n) => ({ ...p, color: colors[n] }));
    const order = [...new Set([...(t.categoryOrder ?? []), ...projects.map((p) => p.category)])].filter((c) => projects.some((p) => p.category === c));
    return { sorted: all.sort((a, b) => order.indexOf(a.category) - order.indexOf(b.category)), groups: [[ALL, projects.length], ...order.map((c) => [c, projects.filter((p) => p.category === c).length])] };
  }, [projects, t]);
  const items = useMemo(() => (filter === ALL ? sorted : sorted.filter((p) => p.category === filter)), [sorted, filter]);
  const change = (v) => { target.current = null; setView(v); try { localStorage.setItem(KEY, v); } catch { /* penyimpanan diblokir */ } };

  return (
    <section id="r-project" className="works">
      <div className="wrap">
        <div className="works-head">
          <div><Reveal as="h2">{t.title}</Reveal><Reveal as="p" className="sub">{t.subtitle}</Reveal></div>
          <Reveal className="views" role="group" aria-label="Tampilan Project">
            {VIEWS.map(([id, label, Icon]) => <button key={id} type="button" aria-pressed={view === id} onClick={() => change(id)}><Icon /> {label}</button>)}
          </Reveal>
        </div>
        <Reveal className="filters" role="group" aria-label="Kategori">
          {groups.map(([name, n]) => <button key={name} type="button" aria-pressed={filter === name} onClick={() => { target.current = null; setFilter(name); }}>{name} <span>{n}</span></button>)}
        </Reveal>
        {view === "scroll" ? <Stack key={filter} items={items} focus={target.current} /> : <Cards key={filter} items={items} focus={target.current} />}
      </div>
    </section>
  );
}
