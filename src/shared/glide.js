let frame = 0;
const halt = () => cancelAnimationFrame(frame);
for (const n of ["wheel", "touchmove"]) addEventListener(n, halt, { passive: true });

/** Gulir halus buatan sendiri, supaya tetap halus di perangkat yang efek animasinya dimatikan. */
export function glide(y) {
  halt();
  const from = scrollY, to = Math.max(0, Math.min(y, document.documentElement.scrollHeight - innerHeight)), far = Math.abs(to - from);
  const ms = Math.min(1100, 350 + (far / innerHeight) * 260), start = performance.now();
  const step = (t) => {
    const k = Math.min(1, Math.max(0, (t - start) / ms));
    scrollTo(0, from + (to - from) * (k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2));
    if (k < 1) frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
}
