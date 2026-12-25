import { useEffect, useRef, useState } from "react";
import { DECOR, recipe, SHAPES } from "../city/auto.js";
import { MODELS } from "../city/town.js";
import { asset } from "./api";
import { createPreview } from "./preview.js";

/** Pratinjau miniatur dan pengaturannya. Yang tidak diatur mengikuti kategori dan teknologi project. */
export default function Miniature({ site, project: p, color, taken, onChange }) {
  const host = useRef(null), scene = useRef(null), drag = useRef(null);
  const [apart, setApart] = useState(false), [broken, setBroken] = useState(false);
  const own = !!MODELS[p.fx], hand = own && !p.mini, auto = recipe({ ...p, mini: undefined }), now = recipe(p);
  const set = (mini) => onChange({ ...p, mini });
  const change = (part) => set({ ...p.mini, ...part });

  useEffect(() => {
    try {
      scene.current = createPreview(host.current);
    } catch (e) {
      console.warn(e);
      setBroken(true);
    }
    return () => { scene.current?.stop(); scene.current = null; };
  }, []);
  // hanya kolom yang memengaruhi bentuk miniatur yang memicu pembangunan ulang
  const look = JSON.stringify([p.id, p.title, p.category, p.tech, p.image, p.mini, p.fx, color]);
  useEffect(() => {
    const t = setTimeout(() => scene.current?.show(site, p, color, asset(p.image)).catch((e) => { console.warn(e); setBroken(true); }), 300);
    return () => clearTimeout(t);
  }, [look]);

  const decor = (k) => {
    const list = now.hiasan.includes(k) ? now.hiasan.filter((x) => x !== k) : [...now.hiasan, k].slice(-3);
    change({ hiasan: list });
  };
  return (
    <section className="mini" aria-label="Miniatur">
      <div className="mini-view">
        <div
          className="mini-canvas" ref={host} aria-hidden="true" onPointerDown={(e) => { drag.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); }}
          onPointerMove={(e) => { if (drag.current === null) return; scene.current?.spin((e.clientX - drag.current) * 0.01); drag.current = e.clientX; }}
          onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
        />
        {broken ? <p>Pratinjau 3D tidak bisa ditampilkan di perangkat ini. Pengaturannya tetap tersimpan.</p>
          : <button type="button" className="brick" aria-pressed={apart} onClick={() => setApart(scene.current.toggle())}>{apart ? "Rakit" : "Bongkar"}</button>}
      </div>
      <div className="f">
        <label htmlFor="warna">Warna {hand ? "Sampul" : "Bangunan"} dan Pemutar</label>
        <div className="color">
          <input id="warna" type="color" value={color} onChange={(e) => onChange({ ...p, color: e.target.value })} />
          <span>{p.color ? color : `${color}, dipilihkan otomatis`}</span>
          {p.color && <button type="button" className="link" onClick={() => onChange({ ...p, color: undefined })}>Pilihkan Otomatis</button>}
        </div>
        {taken && <p className="f-hint">Mirip dengan warna {taken}.</p>}
      </div>
      {own && (
        <div className="f" role="group" aria-label="Jenis miniatur">
          <div className="picks">
            <button type="button" aria-pressed={hand} onClick={() => set(undefined)}>Buatan Tangan</button>
            <button type="button" aria-pressed={!hand} onClick={() => set(p.mini ?? {})}>Dibuat Otomatis</button>
          </div>
        </div>
      )}
      {!hand && (
        <>
          <div className="f" role="group" aria-label="Bentuk bangunan">
            <span className="f-name">Bentuk Bangunan</span>
            <div className="picks">
              <button type="button" aria-pressed={!p.mini?.bentuk} onClick={() => change({ bentuk: undefined })}>Otomatis ({SHAPES[auto.bentuk][0]})</button>
              {Object.entries(SHAPES).map(([k, [name]]) => <button key={k} type="button" aria-pressed={p.mini?.bentuk === k} onClick={() => change({ bentuk: k })}>{name}</button>)}
            </div>
          </div>
          <div className="f" role="group" aria-label="Hiasan">
            <span className="f-name">Hiasan, Paling Banyak Tiga</span>
            <div className="picks">
              <button type="button" aria-pressed={!p.mini?.hiasan} onClick={() => change({ hiasan: undefined })}>Otomatis dari Teknologi</button>
              {Object.entries(DECOR).map(([k, [name]]) => <button key={k} type="button" className={p.mini?.hiasan ? "" : "soft"} aria-pressed={now.hiasan.includes(k)} onClick={() => decor(k)}>{name}</button>)}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
