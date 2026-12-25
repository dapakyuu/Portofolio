import { createContext, useContext, useId, useRef, useState } from "react";
import { HiArrowDown, HiArrowUp, HiX } from "react-icons/hi";
import { MONTHS } from "../shared/timeline";
import { guess } from "../shared/kits";
import { api, asset, shrink } from "./api";
import Panels, { usePanels } from "./Panels";

/** Pesan kesalahan per kolom, kuncinya alamat kolom seperti "projects.0.title". */
export const Errors = createContext({});
/** onChange menerima nilai baru, atau fungsi (nilai sekarang) => nilai baru. Bentuk fungsi dipakai supaya hasil yang datang
 *  belakangan, misalnya unggahan, tidak mengembalikan isian lain ke keadaan lama. */
export const apply = (v, now) => (typeof v === "function" ? v(now) : v);
export const cap = (s) => s[0].toUpperCase() + s.slice(1);
export const move = (list, from, to) => { const out = [...list]; out.splice(to, 0, ...out.splice(from, 1)); return out; };

function Shell({ f, at, id, children, as: As = "div" }) {
  const error = useContext(Errors)[at];
  return (
    <As className={`f f-${f.type}${error ? " wrong" : ""}`} data-at={at}>
      <label htmlFor={id}>{f.label}{!f.required && !f.min && f.type !== "bool" && <small>opsional</small>}</label>
      {children}
      {error ? <p className="f-error" id={`${id}-note`}>{error}</p> : f.hint && <p className="f-hint" id={`${id}-note`}>{f.hint}</p>}
    </As>
  );
}

function Tags({ f, id, value = [], onChange }) {
  const [text, setText] = useState("");
  const add = (raw) => {
    const fresh = raw.split(",").map((x) => x.trim()).filter((x) => x && !value.includes(x));
    if (fresh.length) onChange([...value, ...new Set(fresh)]);
    setText("");
  };
  return (
    <div className="tags">
      {value.map((t) => <span key={t}>{t}<button type="button" aria-label={`Hapus ${t}`} onClick={() => onChange(value.filter((x) => x !== t))}><HiX /></button></span>)}
      <input
        id={id} aria-describedby={`${id}-note`} value={text} maxLength={f.max} onBlur={() => add(text)}
        onChange={(e) => (e.target.value.includes(",") ? add(e.target.value) : setText(e.target.value))}
        onKeyDown={(e) => {
          if (e.key === "Enter") { e.preventDefault(); add(text); }
          if (e.key === "Backspace" && !text && value.length) onChange(value.slice(0, -1));
        }}
      />
    </div>
  );
}

function Lines({ f, id, value = [], onChange }) {
  const rows = value.length ? value : [""];
  return (
    <div className="lines">
      {rows.map((t, n) => (
        <div key={n}>
          <textarea id={n ? undefined : id} aria-label={`${f.label}, ${f.one} ${n + 1}`} rows={4} value={t} maxLength={f.max} onChange={(e) => onChange(rows.map((x, i) => (i === n ? e.target.value : x)))} />
          {rows.length > 1 && <button type="button" className="icon" aria-label={`Hapus ${f.one} ${n + 1}`} onClick={() => onChange(rows.filter((_, i) => i !== n))}><HiX /></button>}
        </div>
      ))}
      <button type="button" className="add" onClick={() => onChange([...rows, ""])}>Tambah {cap(f.one)}</button>
    </div>
  );
}

/** Bulan dan tahun; bulannya boleh dikosongkan. */
function Month({ f, id, value = "", bad, onChange }) {
  const [y, m = ""] = value.split("-"), set = (year, month) => onChange(month ? `${year}-${month}` : year);
  return (
    <div className="month">
      <select aria-label={`${f.label}, bulan`} value={m} onChange={(e) => set(y, e.target.value)}><option value="">Tanpa bulan</option>{MONTHS.map((name, n) => <option key={name} value={String(n + 1).padStart(2, "0")}>{name}</option>)}</select>
      <input id={id} type="text" inputMode="numeric" maxLength={4} placeholder="Tahun" aria-invalid={bad} aria-describedby={`${id}-note`} value={y} onChange={(e) => set(e.target.value.replace(/\D/g, ""), m)} />
    </div>
  );
}

/** Gambar dan PDF: langsung diunggah saat dipilih, tetapi baru tayang setelah diterbitkan. */
function Upload({ f, id, value, onChange, name }) {
  const pdf = f.type === "pdf", input = useRef(null);
  const [state, setState] = useState(""), [over, setOver] = useState(false);
  const send = async (file) => {
    if (!file) return;
    setState("Mengunggah…");
    try {
      const { path } = await api.upload(pdf ? file : await shrink(file), name || file.name, pdf ? "pdf" : "gambar");
      onChange((now) => (now === value ? path : now)); // sudah diganti selagi mengunggah: yang terbaru yang dipakai
      setState("");
    } catch (e) {
      setState(e.message);
    }
  };
  return (
    <div
      className={`upload${over ? " over" : ""}`} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); send(e.dataTransfer.files[0]); }}
    >
      {!pdf && (value ? <img src={asset(value)} alt="" /> : <div className="blank">Belum ada gambar</div>)}
      <div>
        <button type="button" className="ghost" disabled={state === "Mengunggah…"} onClick={() => input.current.click()}>{value ? "Ganti" : "Pilih"} {pdf ? "PDF" : "Gambar"}</button>
        <input ref={input} id={id} type="file" hidden accept={pdf ? "application/pdf" : "image/png,image/jpeg,image/webp"} onChange={(e) => { send(e.target.files[0]); e.target.value = ""; }} />
        <p role="status">{state || (value ? value.split("/").pop() : pdf ? "Maksimal 10 MB." : "Atau seret gambar ke sini. Ukurannya disesuaikan otomatis.")}</p>
      </div>
    </div>
  );
}

/** Daftar berisi beberapa kolom, seperti tautan, keahlian, dan CV. panels: nama halaman, bila barisnya menjadi kartu yang bisa diciutkan. */
export function List({ panels, ...p }) {
  return panels ? <Folding page={panels} {...p} /> : <Rows {...p} />;
}

function Tools({ f, n, value, onChange }) {
  /** Kartunya bisa pindah kolom dan dipasang ulang, jadi fokus dikembalikan ke tombol yang sama. */
  const shift = (to, act) => { onChange(move(value, n, to)); setTimeout(() => { const at = (a) => document.querySelector(`[aria-label="${a} ${f.one} ${to + 1}"]:not(:disabled)`); (at(act) ?? at(act === "Naikkan" ? "Turunkan" : "Naikkan"))?.focus(); }, 40); };
  return (
    <div className="row-move">
      <button type="button" className="icon" disabled={!n} aria-label={`Naikkan ${f.one} ${n + 1}`} onClick={() => shift(n - 1, "Naikkan")}><HiArrowUp /></button>
      <button type="button" className="icon" disabled={n === value.length - 1} aria-label={`Turunkan ${f.one} ${n + 1}`} onClick={() => shift(n + 1, "Turunkan")}><HiArrowDown /></button>
      <button type="button" className="icon" disabled={value.length <= (f.min ?? 0)} aria-label={`Hapus ${f.one} ${n + 1}`} onClick={() => onChange(value.filter((_, i) => i !== n))}><HiX /></button>
    </div>
  );
}
const editRow = (n, onChange, onRow) => (next) => onChange((now) => now.map((x, i) => (i !== n ? x : onRow ? onRow(apply(next, x), x) : apply(next, x))));

function Folding({ page, shut, f, at, value = [], onChange, make, onRow, art, sub, extra }) {
  const state = usePanels(page, shut), keyOf = (row, n) => (row.id && !row.fresh ? row.id : `baru-${n}`);
  const add = () => { const row = make(); onChange([...value, row]); state.flip(keyOf(row, value.length), true); setTimeout(() => { const all = document.querySelectorAll(`[data-at="${at}.${value.length}.${Object.keys(f.fields)[0]}"] input`); all[0]?.focus(); }, 80); };
  const items = value.map((row, n) => ({
    id: keyOf(row, n), ats: [`${at}.${n}`], title: row.title || row.label || `${cap(f.one)} ${n + 1}`, sub: sub?.(row), art: art?.(row), tools: <Tools f={f} n={n} value={value} onChange={onChange} />,
    body: <Fields fields={f.fields} at={`${at}.${n}`} value={row} onChange={editRow(n, onChange, onRow)} />,
  }));
  return (
    <>
      <Panels items={items} state={state} />
      {(make || extra) && <div className="after">{make && value.length < f.most && <button type="button" className="add" onClick={add}>Tambah {cap(f.one)}</button>}{extra}</div>}
    </>
  );
}

function Rows({ f, at, value = [], onChange, make = () => ({}), onRow, art }) {
  return (
    <div className="rows">
      {value.map((row, n) => (
        <fieldset key={row.id && !row.fresh ? row.id : n}>
          <legend>{art?.(row)}<span>{row.title || row.label || `${f.one} ${n + 1}`}</span></legend>
          <Tools f={f} n={n} value={value} onChange={onChange} />
          <Fields fields={f.fields} at={`${at}.${n}`} value={row} onChange={editRow(n, onChange, onRow)} />
        </fieldset>
      ))}
      {value.length < f.most && <button type="button" className="add" onClick={() => onChange([...value, make()])}>Tambah {cap(f.one)}</button>}
    </div>
  );
}

/** Model 3D di kotak keahlian. Selama belum dipilih, modelnya ditebak dari nama keahlian. */
function Kit({ f, value, onChange, row }) {
  const [open, setOpen] = useState(false), auto = guess(row.title), now = value ?? auto, list = useId();
  return (
    <div className="kit">
      <div className="kit-now">
        <img src={`../assets/ringan/keahlian-${now}.webp`} alt="" />
        <p role="status"><b>{f.options[now]}</b><span>{value ? "Pilihanmu sendiri." : "Dipilih otomatis dari nama keahlian. Kalau namanya diubah, modelnya bisa ikut berganti."}</span></p>
        <button type="button" className="ghost" aria-expanded={open} aria-controls={list} onClick={() => setOpen(!open)}>{open ? "Tutup Pilihan" : "Ganti Model"}</button>
      </div>
      <div id={list} className="kits" role="group" aria-label={f.label} hidden={!open}>
        {open && Object.entries(f.options).map(([k, name]) => (
          <button key={k} type="button" aria-pressed={now === k} onClick={() => onChange(k)}><img src={`../assets/ringan/keahlian-${k}.webp`} alt="" loading="lazy" /><span>{name}</span></button>
        ))}
      </div>
      {open && value && <button type="button" className="link" onClick={() => onChange(undefined)}>Pilihkan Otomatis dari Nama</button>}
    </div>
  );
}

function Field({ f, at, value, onChange, options, name, row }) {
  const id = useId(), note = `${id}-note`, bad = !!useContext(Errors)[at];
  if (f.type === "list") return <Shell f={f} at={at}><List f={f} at={at} value={value} onChange={onChange} /></Shell>;
  if (f.type === "bool") return (
    <div className="f f-bool"><label><input type="checkbox" role="switch" checked={value !== false} onChange={(e) => onChange(e.target.checked ? undefined : false)} /><i />{f.label}</label></div>
  );
  if (f.type === "kit") return <Shell f={f} at={at}><Kit f={f} value={value} onChange={onChange} row={row} /></Shell>;
  if (f.type === "choice") return (
    <Shell f={f} at={at}>
      <div className="picks" role="group" aria-label={f.label}>{Object.entries(f.options).map(([k, name]) => <button key={k} type="button" aria-pressed={value === k} onClick={() => onChange(k)}>{name}</button>)}</div>
    </Shell>
  );
  const common = { id, value: value ?? "", maxLength: f.max, "aria-invalid": bad, "aria-describedby": note, onChange: (e) => onChange(e.target.value) };
  return (
    <Shell f={f} at={at} id={id}>
      {f.type === "tags" ? <Tags f={f} id={id} value={value} onChange={onChange} />
        : f.type === "lines" ? <Lines f={f} id={id} value={value} onChange={onChange} />
        : f.type === "month" ? <Month f={f} id={id} value={value} bad={bad} onChange={onChange} />
        : f.type === "image" || f.type === "pdf" ? <Upload f={f} id={id} value={value} onChange={onChange} name={name} />
        : f.type === "long" ? <textarea rows={f.max > 400 ? 5 : 3} {...common} />
        : <input type={["url", "song"].includes(f.type) ? "url" : "text"} placeholder={["url", "song"].includes(f.type) ? "https://" : undefined} list={options && `${id}-list`} {...common} />}
      {options && <datalist id={`${id}-list`}>{options.map((o) => <option key={o} value={o} />)}</datalist>}
    </Shell>
  );
}

/** Menggambar formulir dari definisi kolom di server/schema.js. */
export default function Fields({ fields, at, value = {}, onChange, options = {}, name }) {
  return Object.entries(fields).map(([k, f]) => (
    <Field key={k} f={f} at={`${at}.${k}`} value={value[k]} options={options[k]} name={name} row={value} onChange={(v) => onChange((now) => ({ ...now, [k]: apply(v, now?.[k]) }))} />
  ));
}
