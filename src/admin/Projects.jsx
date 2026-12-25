import { lazy, Suspense, useMemo, useState } from "react";
import { HiArrowLeft, HiArrowRight, HiOutlineSwitchHorizontal } from "react-icons/hi";
import { PROJECT, slugOf } from "../../server/schema.js";
import { distance, projectColors } from "../shared/colors";
import { brief } from "../shared/text";
import { asset } from "./api";
import Fields, { apply, move } from "./Fields";

const Miniature = lazy(() => import("./Miniature"));
const { mini, fx, color: paint, ...FORM } = PROJECT, { kota, ...TEXT } = FORM, CROWD = 40;

function Add({ projects, onAdd }) {
  const [title, setTitle] = useState("");
  return (
    <form className="new" onSubmit={(e) => { e.preventDefault(); if (title.trim()) onAdd({ id: slugOf(brief(title.trim()), projects.map((p) => p.id)), title: title.trim(), tech: [] }); }}>
      <label htmlFor="judul-baru">Project baru</label>
      <input id="judul-baru" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Judul project" maxLength={PROJECT.title.max} required />
      <button className="brick">Buat project</button>
    </form>
  );
}

export function ProjectList({ projects, onChange, errors }) {
  const colors = useMemo(() => projectColors(projects), [projects]);
  const [held, setHeld] = useState(null), [over, setOver] = useState(null), inCity = projects.filter((p) => p.kota !== false).length;
  const drop = () => { if (held !== null && over !== null && held !== over) onChange(move(projects, held, over)); setHeld(null); setOver(null); };
  return (
    <>
      <h1>Project</h1>
      <p className="lead">{projects.length} project, {inCity} di antaranya tampil di kota 3D. Urutannya sama dengan di situs.</p>
      {inCity > CROWD && <p className="note">Di atas {CROWD} project, bangunan di kota mulai terlihat kecil. Matikan “Di kota” untuk project yang kurang penting; project itu tetap ada di tampilan ringan.</p>}
      {errors.projects && <p className="f-error">{errors.projects}</p>}
      <Add projects={projects} onAdd={(p) => { onChange([p, ...projects]); location.hash = `#/project/${p.id}`; }} />
      <ol className="plist">
        {projects.map((p, n) => (
          <li
            key={p.id} className={`${held === n ? "held" : ""}${over === n && held !== n ? (held > n ? " above" : " below") : ""}${Object.keys(errors).some((k) => k.startsWith(`projects.${n}.`) || k === `projects.${n}`) ? " wrong" : ""}`}
            draggable={held === n} onDragStart={(e) => { e.dataTransfer.effectAllowed = "move"; }} onDragOver={(e) => { if (held !== null) { e.preventDefault(); setOver(n); } }} onDrop={(e) => { e.preventDefault(); drop(); }} onDragEnd={() => { setHeld(null); setOver(null); }}
          >
            <span className="grip" aria-hidden="true" title="Seret untuk memindahkan" onPointerDown={() => setHeld(n)} onPointerUp={() => setHeld(null)}><HiOutlineSwitchHorizontal /></span>
            <a href={`#/project/${p.id}`} style={{ "--c": colors[n] }}>
              <span className="jacket"><i className="vinyl" /><span>{p.image ? <img src={asset(p.image)} alt="" loading="lazy" /> : "Belum ada gambar"}</span></span>
              <span className="what"><b>{brief(p.title) || "Tanpa judul"}</b><span>{[p.category, p.highlight].filter(Boolean).join(", ") || "Belum lengkap"}</span></span>
            </a>
            <label className="switch"><input type="checkbox" role="switch" checked={p.kota !== false} onChange={(e) => onChange(projects.map((x, i) => (i === n ? { ...x, kota: e.target.checked ? undefined : false } : x)))} /><i /><span>Di kota<span className="sr">: {brief(p.title)}</span></span></label>
            <span className="row-move">
              <button type="button" className="icon" disabled={!n} aria-label={`Majukan ${brief(p.title)}`} onClick={() => onChange(move(projects, n, n - 1))}><HiArrowLeft /></button>
              <button type="button" className="icon" disabled={n === projects.length - 1} aria-label={`Mundurkan ${brief(p.title)}`} onClick={() => onChange(move(projects, n, n + 1))}><HiArrowRight /></button>
            </span>
          </li>
        ))}
      </ol>
    </>
  );
}

export function ProjectEditor({ site, id, onChange, onDelete }) {
  const n = site.projects.findIndex((p) => p.id === id), p = site.projects[n], colors = useMemo(() => projectColors(site.projects), [site.projects]);
  if (!p) return <><h1>Project tidak ditemukan</h1><p className="lead">Mungkin sudah dihapus. <a href="#/project">Kembali ke daftar project</a></p></>;
  const set = (next) => onChange((now) => now.map((x) => (x.id === id ? apply(next, x) : x)));
  const twin = colors.findIndex((c, i) => i !== n && distance(c, colors[n]) < 0.035);
  return (
    <>
      <a className="back" href="#/project"><HiArrowLeft /> Semua project</a>
      <h1>{brief(p.title) || "Tanpa judul"}</h1>
      <div className="split">
        <div className="form card">
          <Fields fields={{ kota, ...TEXT }} at={`projects.${n}`} value={p} onChange={set} name={p.id} options={{ category: [...new Set(site.projects.map((x) => x.category).filter(Boolean))] }} />
          <button type="button" className="link danger" disabled={site.projects.length < 2} onClick={() => onDelete(p, n)}>Hapus project ini</button>
        </div>
        <Suspense fallback={<section className="mini"><div className="mini-view"><p>Menyiapkan pratinjau</p></div></section>}>
          <Miniature key={p.id} site={site} project={p} color={colors[n]} taken={twin >= 0 ? brief(site.projects[twin].title) : null} onChange={set} />
        </Suspense>
      </div>
    </>
  );
}
