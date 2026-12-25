import { useEffect, useMemo, useRef, useState } from "react";

const KEYS = [["→ ←", "pindah tahap"], ["↓ ↑", "satu per satu di tahap itu"], ["1 – 5", "Keahlian, Riwayat, Project, Tentang, Kontak"], ["B", "bongkar atau rakit"], ["P", "putar atau hentikan piringan"], ["/", "buka daftar ini"]];

/** Daftar semua bagian dan project yang bisa dicari, untuk berpindah langsung tanpa scroll. */
export default function Jump({ open, onClose, places, onGo }) {
  const box = useRef(null), list = useRef(null);
  const [text, setText] = useState(""), [at, setAt] = useState(0);
  const found = useMemo(() => {
    const words = text.toLowerCase().split(/\s+/).filter(Boolean);
    return places.filter((p) => words.every((w) => `${p.name} ${p.note ?? ""} ${p.words ?? ""} ${p.group}`.toLowerCase().includes(w)));
  }, [places, text]);

  useEffect(() => {
    if (open) {
      setText("");
      setAt(0);
      box.current.showModal();
    } else box.current.close();
  }, [open]);
  useEffect(() => { list.current?.children[at]?.scrollIntoView({ block: "nearest" }); }, [at]);

  const go = (p) => {
    onClose();
    if (p) onGo(p);
  };
  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") setAt((v) => Math.min(found.length - 1, v + 1));
    else if (e.key === "ArrowUp") setAt((v) => Math.max(0, v - 1));
    else if (e.key === "Enter") go(found[at]);
    else return;
    e.preventDefault();
  };

  return (
    <dialog className="jump" ref={box} aria-label="Lompat ke Bagian Lain" onClose={onClose} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="jump-top">
        <input
          type="text" role="combobox" aria-expanded="true" aria-controls="jump-list" aria-activedescendant={found[at] ? `jump-${found[at].id}` : undefined}
          aria-label="Cari bagian, project, atau teknologi" placeholder="Cari bagian, project, atau teknologi" value={text}
          onChange={(e) => { setText(e.target.value); setAt(0); }} onKeyDown={onKeyDown}
        />
        <button type="button" className="close" onClick={onClose}>Tutup</button>
      </div>
      <ul id="jump-list" role="listbox" aria-label="Hasil" ref={list}>
        {found.map((p, n) => (
          <li key={p.id} id={`jump-${p.id}`} role="option" aria-selected={n === at} onClick={() => go(p)} onPointerMove={() => n !== at && setAt(n)}>
            <i style={{ background: p.color ?? "transparent" }} /><span>{p.name}</span><small>{p.note ?? p.group}</small>
          </li>
        ))}
        {!found.length && <li className="none">Tidak ada yang cocok dengan “{text}”. Coba nama project atau teknologi lain.</li>}
      </ul>
      <dl className="keys">{KEYS.map(([k, v]) => <div key={k}><dt><kbd>{k}</kbd></dt><dd>{v}</dd></div>)}</dl>
    </dialog>
  );
}
