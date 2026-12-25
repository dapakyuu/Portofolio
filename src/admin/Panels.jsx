import { useContext, useEffect, useState, useSyncExternalStore } from "react";
import { HiChevronDown } from "react-icons/hi";
import { Errors } from "./Fields";

/** Mengikuti satu media query. */
export function useMedia(query) {
  return useSyncExternalStore((on) => { const m = matchMedia(query); m.addEventListener("change", on); return () => m.removeEventListener("change", on); }, () => matchMedia(query).matches);
}
export const WIDE = "(min-width: 1180px)";

const KEY = "cms-ciut";
const memory = {
  get() { try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; } },
  set(page, open) { try { localStorage.setItem(KEY, JSON.stringify({ ...memory.get(), [page]: open })); } catch { /* penyimpanan diblokir: pilihan hanya berlaku sampai halaman ditutup */ } },
};

/** Kartu mana yang terbuka di satu halaman. shut: bawaannya tertutup, untuk daftar yang bisa sangat panjang. */
export function usePanels(page, shut) {
  const small = useMedia("(max-width: 820px)"), [open, setOpen] = useState(() => memory.get()[page] ?? {});
  useEffect(() => { if (Object.keys(open).length) memory.set(page, open); }, [page, open]);
  return { isOpen: (id) => open[id] ?? !(shut || small), flip: (id, v) => setOpen((now) => ({ ...now, [id]: v })), all: (ids, v) => setOpen(Object.fromEntries(ids.map((id) => [id, v]))) };
}

function Panel({ item: { id, ats, title, sub, art, tools, body }, open, onFlip }) {
  const errors = useContext(Errors), wrong = Object.keys(errors).some((k) => ats.some((at) => k === at || k.startsWith(`${at}.`)));
  const on = open || wrong;
  // isian yang salah tidak boleh tersembunyi, dan kartunya tetap terbuka setelah isiannya mulai diperbaiki
  useEffect(() => { if (wrong && !open) onFlip(id, true); }, [wrong, open]); // eslint-disable-line
  return (
    <section className={`panel card${on ? " open" : ""}${wrong ? " wrong" : ""}`}>
      <div className="panel-top">
        <h2><button type="button" aria-expanded={on} onClick={() => onFlip(id, !on)}>{art}<span>{title}{sub && <small>{sub}</small>}</span><HiChevronDown aria-hidden="true" /></button></h2>
        {tools}
      </div>
      {on && <div className="panel-body">{body}</div>}
    </section>
  );
}

/** Kartu-kartu isian: dua kolom di layar lebar, dan masing-masing bisa diciutkan. */
export default function Panels({ items, state }) {
  const wide = useMedia(WIDE) && items.length > 1, ids = items.map((x) => x.id), some = ids.some(state.isOpen);
  const stacks = wide ? [items.filter((_, n) => !(n % 2)), items.filter((_, n) => n % 2)] : [items];
  return (
    <>
      {items.length > 1 && <button type="button" className="ghost fold" onClick={() => state.all(ids, !some)}>{some ? "Ciutkan Semua" : "Buka Semua"}</button>}
      <div className="panels">{stacks.map((stack, n) => <div key={n}>{stack.map((x) => <Panel key={x.id} item={x} open={state.isOpen(x.id)} onFlip={state.flip} />)}</div>)}</div>
    </>
  );
}
