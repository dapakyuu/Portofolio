import { useContext, useMemo } from "react";
import { FaBriefcase, FaGraduationCap, FaTrophy } from "react-icons/fa";
import { HiChevronDown } from "react-icons/hi";
import { STEP } from "../../server/schema.js";
import { inOrder, KINDS, period } from "../shared/timeline";
import Fields, { apply, Errors } from "./Fields";
import { useMedia, WIDE } from "./Panels";

export const MARKS = { pendidikan: FaGraduationCap, pekerjaan: FaBriefcase, pencapaian: FaTrophy };
const { end, start, ...REST } = STEP;
/** Pencapaian terjadi pada satu waktu, jadi hanya punya satu tanggal. */
const fieldsOf = (kind) => { const { story, ...head } = REST; return kind === "pencapaian" ? { ...head, start: { ...start, label: "Tanggal" }, story } : { ...head, start, end, story }; };

/** Penyunting riwayat hidup. Kartu yang terbuka mengikuti alamat halaman, dan urutannya mengikuti tanggal. */
export default function Life({ list, open, onChange, onDelete }) {
  const errors = useContext(Errors), wide = useMedia(WIDE);
  // urutan dihitung ulang saat kartu ditutup atau dibuka, supaya kartu tidak berpindah selagi tanggalnya diketik
  const order = useMemo(() => inOrder(list).map((e) => e.id), [open, list.length]); // eslint-disable-line
  const add = (kind) => { const id = `r${Date.now().toString(36)}`; onChange((now) => [...now, { id, kind }]); location.hash = `#/riwayat/${id}`; setTimeout(() => document.querySelector(".life .open input")?.focus(), 80); };
  const set = (id) => (next) => onChange((now) => now.map((e) => { if (e.id !== id) return e; const out = apply(next, e); return out.kind === "pencapaian" && out.end ? { ...out, end: undefined } : out; }));
  const half = Math.ceil(order.length / 2), rails = wide && order.length > 1 ? [order.slice(0, half), order.slice(half)] : [order];
  return (
    <>
      <h1>Riwayat Hidup</h1>
      <p className="lead">Pendidikan, pekerjaan, dan pencapaian menjadi satu jalur kereta di situs. Urutannya mengikuti tanggal, jadi boleh diisi dari mana saja.</p>
      <div className="life-add">
        {Object.entries(KINDS).map(([k, { name, color }]) => { const Mark = MARKS[k]; return <button key={k} type="button" style={{ "--c": color }} disabled={list.length >= 24} onClick={() => add(k)}><i aria-hidden="true"><Mark /></i>Tambah {name}</button>; })}
      </div>
      {errors.timeline && <p className="f-error">{errors.timeline}</p>}
      {!list.length && <p className="note">Belum ada riwayat. Selama kosong, bagian ini tidak tampil di situs.</p>}
      <div className="rails">{rails.map((rail, r) => <ol key={r} className="life">
        {rail.map((id) => {
          const n = list.findIndex((e) => e.id === id), e = list[n];
          if (!e) return null;
          const Mark = MARKS[e.kind], on = open === id, wrong = Object.keys(errors).some((k) => k.startsWith(`timeline.${n}`));
          return (
            <li key={id} className={`${on ? "open" : ""}${wrong ? " wrong" : ""}`} style={{ "--c": KINDS[e.kind].color }}>
              <i aria-hidden="true"><Mark /></i>
              <div className="card">
                <button type="button" className="life-head" aria-expanded={on} onClick={() => { location.hash = on ? "#/riwayat" : `#/riwayat/${id}`; }}>
                  <span><small>{[KINDS[e.kind].name, period(e)].filter(Boolean).join(", ")}</small><b>{e.title || "Tanpa Judul"}</b>{e.place && <span>{e.place}</span>}</span><HiChevronDown />
                </button>
                {on && <div className="life-form"><Fields fields={fieldsOf(e.kind)} at={`timeline.${n}`} value={e} onChange={set(id)} /><button type="button" className="link danger" onClick={() => onDelete(e, n)}>Hapus Riwayat Ini</button></div>}
              </div>
            </li>
          );
        })}
      </ol>)}</div>
    </>
  );
}
