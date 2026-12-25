import { useEffect, useRef, useState } from "react";

export function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const mql = matchMedia(query), change = () => setMatches(mql.matches);
    change();
    mql.addEventListener("change", change);
    return () => mql.removeEventListener("change", change);
  }, [query]);
  return matches;
}

/** [ref, terlihat]. Dengan once, nilainya tetap true setelah sekali terlihat. */
export function useOnScreen({ threshold = 0.15, once = false } = {}) {
  const ref = useRef(null), [seen, setSeen] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => {
      if (e.isIntersecting || !once) setSeen(e.isIntersecting);
      if (e.isIntersecting && once) watch.disconnect();
    }, { threshold });
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, [threshold, once]);
  return [ref, seen];
}

/** Kartu miring mengikuti kursor: menulis --rx, --ry, --mx, dan --my ke elemennya. */
export function useTilt(max = 7) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let rect = null;
    const enter = () => { rect = el.getBoundingClientRect(); };
    const move = (e) => {
      rect ??= el.getBoundingClientRect();
      const x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)), y = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
      el.style.setProperty("--rx", `${((0.5 - y) * max * 2).toFixed(2)}deg`);
      el.style.setProperty("--ry", `${((x - 0.5) * max * 2).toFixed(2)}deg`);
    };
    const leave = () => { rect = null; el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); };
    el.addEventListener("pointerenter", enter); el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointerenter", enter); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, [max]);
  return ref;
}

/** Mengetik lalu menghapus tiap kata bergantian. */
export function useTypewriter(words) {
  const [at, setAt] = useState({ word: 0, n: 0, back: false });
  const full = words[at.word % words.length];
  useEffect(() => {
    const done = !at.back && at.n === full.length;
    const t = setTimeout(() => setAt((v) => {
      if (!v.back) return v.n < full.length ? { ...v, n: v.n + 1 } : { ...v, back: true };
      return v.n > 0 ? { ...v, n: v.n - 1 } : { word: v.word + 1, n: 0, back: false };
    }), done ? 1600 : at.back ? 45 : 85);
    return () => clearTimeout(t);
  }, [at, full]);
  return full.slice(0, at.n);
}
