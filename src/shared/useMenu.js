import { useEffect, useRef, useState } from "react";

/** Menu yang membuka dari tombol: tertutup lagi saat Esc ditekan atau bagian lain halaman disentuh. */
export function useMenu() {
  const [open, setOpen] = useState(false), ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const away = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const key = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", away); document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", key); };
  }, [open]);
  return [open, setOpen, ref];
}
