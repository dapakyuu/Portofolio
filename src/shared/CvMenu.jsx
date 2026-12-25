import { useEffect, useRef, useState } from "react";

/** Tombol CV dengan pilihan versi. File PDF baru diminta setelah salah satunya diklik. */
export default function CvMenu({ files, className = "ghost" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const away = (e) => !ref.current.contains(e.target) && setOpen(false);
    const key = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  if (!files?.length) return null;
  return (
    <div ref={ref} className="cv">
      <button type="button" className={className} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        Lihat CV
      </button>
      {open && (
        <ul className="cv-list">
          {files.map((f) => (
            <li key={f.href}>
              <a href={f.href} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>{f.label}</a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
