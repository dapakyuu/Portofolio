import { createWorld } from "./world.js";
import { HOUSE } from "../shared/colors.js";
import { brief } from "../shared/text.js";

const html = document.documentElement, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const isTall = () => innerWidth < 860 || innerWidth / innerHeight < 1.05;
/** Bagian mana dari tiap jenis yang paling enak dilihat (0 awal, 1 akhir): miniatur sudah terpasang, teks sudah di tempatnya. */
const REST = { hero: 0, skills: 0.85, index: 0.93, project: 0.84, about: 0.84, contact: 1 };

/** Gambar diambil sebagai blob supaya tetap boleh dipakai sebagai tekstur di halaman yang disematkan. */
const picture = async (src) => {
  try {
    const r = await fetch(src); if (!r.ok) return null;
    const im = new Image(); im.src = URL.createObjectURL(await r.blob());
    await im.decode(); return im;
  } catch { return null; }
};

/** Menyalakan miniatur 3D di atas markup CityView, lalu mengurus semua cara berpindah dan menyentuhnya. */
export async function startCity({ root, site, places, onStatus, onJump, onWrite, onLost }) {
  const $ = (q) => root.querySelector(q), $$ = (q) => [...root.querySelectorAll(q)];
  const canvas = $(".scene"), tag = $(".tag"), map = $(".map"), paint = $(".paint"), look = $(".look"), bar = $(".bar"), where = $(".where"), prev = $(".prev"), next = $(".next");
  const sections = $$(".stop"), copies = $$(".copy"), dots = [...map.children], skills = $$("[data-skill]").sort((a, b) => a.dataset.skill - b.dataset.skill), titles = $$(".index a");
  let world = null;

  /** Ruang kosong di tengah sebuah bagian: di antara judul, kolom kiri dan kanan, serta kaki. */
  const room = (s) => {
    const c = s.querySelector(".copy").getBoundingClientRect(), at = (q) => s.querySelector(q)?.getBoundingClientRect(), head = at(".head"), foot = at(".foot"), left = at(".left"), right = at(".right"), W = innerWidth, gap = Math.max(18, W * 0.018);
    return [left ? left.right + gap : W * 0.035, head ? head.bottom - c.top + 14 : 72, right ? right.left - gap : left ? W - left.right - gap : W * 0.965, foot ? foot.top - c.top - 14 : innerHeight - bar.offsetHeight - 34];
  };
  let count = 0;
  const kinds = sections.map((s) => ({ id: s.id, kind: s.dataset.kind, n: s.dataset.kind === "project" ? count++ : undefined, long: s.classList.contains("long"), el: s }));
  const stops = () => kinds.map(({ el, ...k }) => ({ ...k, top: el.offsetTop, height: el.offsetHeight, sheet: el.querySelector(".sheet").offsetHeight + (isTall() ? bar.offsetHeight + 8 : 0), room: room(el) }));

  /* ---- berpindah: tombol, papan ketik, klik sisi layar, titik, dan daftar lompat memakai jalan yang sama ---- */
  let ride = 0, aim = -1;
  const rest = (i) => { const { el, kind, long } = kinds[i]; return el.offsetTop + (long && isTall() ? 0 : Math.max(0, el.offsetHeight - innerHeight) * REST[kind]); };
  const halt = () => { cancelAnimationFrame(ride); ride = 0; aim = -1; };
  function travel(i) {
    const rolling = ride !== 0, from = scrollY, y = rest(i), far = Math.abs(y - from); cancelAnimationFrame(ride); aim = i; tell(i);
    if (far > innerHeight * 3.4) { // jauh: layar meredup sebentar lalu tiba di dekat tujuan
      html.classList.add("hop"); ride = -1;
      setTimeout(() => { scrollTo(0, y); world.jump(y); halt(); requestAnimationFrame(() => html.classList.remove("hop")); }, 130); return;
    }
    const t0 = performance.now(), ms = clamp(600 + (far / innerHeight) * 520, 600, 1700);
    const step = (t) => { const k = clamp((t - t0) / ms, 0, 1), e = rolling ? 1 - (1 - k) ** 3 : k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2; scrollTo(0, from + (y - from) * e); if (k < 1) ride = requestAnimationFrame(step); else halt(); };
    ride = requestAnimationFrame(step);
  }
  const here = () => (aim >= 0 ? aim : world.state.now), move = (d) => { const i = here() + d; if (kinds[i]) travel(i); };
  function go(id, focus) {
    const i = kinds.findIndex((k) => k.id === id); if (i < 0) return false;
    travel(i); if (focus) { const h = kinds[i].el.querySelector("h1, h2"); h.tabIndex = -1; h.focus({ preventScroll: true }); }
    return true;
  }
  /** Menandai posisi sekarang di menu, titik, dan tombol. */
  let told = -1;
  function tell(i) {
    if (i === told) return; told = i;
    const { id, kind, n } = kinds[i], menu = kind === "project" || kind === "index" ? "project" : id;
    for (const a of $$("header nav a")) if (a.hash === `#${menu}`) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    dots.forEach((a, k) => { if (k === i) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    where.textContent = kind === "project" ? `${brief(site.projects[n].title)}, ${n + 1} dari ${site.projects.length}` : places[i].name;
    prev.disabled = i === 0; next.disabled = i === kinds.length - 1; prev.title = places[i - 1]?.name ?? ""; next.title = places[i + 1]?.name ?? "";
  }

  /* ---- label teknologi menempel pada lapisan bangunan selama terbongkar ---- */
  let stuck = null;
  function labels(now) {
    const el = kinds[now.index].el, list = now.lot && !now.tall && now.open > 0.01 ? el.querySelector(".stack") : null;
    if (stuck && stuck !== list) { stuck.classList.remove("tied"); stuck.previousElementSibling.style.transform = ""; for (const li of stuck.children) li.style.cssText = ""; stuck = null; }
    const take = el.querySelector(".take"); if (take && take.on !== now.apart) { take.on = now.apart; take.textContent = now.apart ? "Rakit" : "Bongkar"; take.setAttribute("aria-pressed", now.apart); }
    if (!list) return;
    if (!stuck) { stuck = list; list.classList.add("tied"); const c = list.closest(".copy").getBoundingClientRect(); list.home = [...list.children].map((li) => { const r = li.getBoundingClientRect(); return [r.left, r.top - c.top + r.height / 2, r.height]; }); }
    const n = list.children.length, top = list.closest(".copy").getBoundingClientRect().top, L = now.lot.layers.length - 1, k = Math.min(1, now.open * 1.6), e = k * k * (3 - 2 * k), cap = list.previousElementSibling; let low = -1e9;
    [...list.children].forEach((li, i) => {
      const up = n - 1 - i, layer = n === 1 ? L : 1 + Math.round(up * (L - 1) / (n - 1)), p = now.at(now.lot, layer, now.open), [x, y, h] = list.home[i], want = Math.max(p.y - top, low + h + 6); low = want;
      li.style.transform = `translateY(${((want - y) * e).toFixed(1)}px)`; li.style.setProperty("--l", `${Math.max(0, (x - p.x - 14) * e).toFixed(0)}px`); li.style.setProperty("--o", e.toFixed(2)); if (!i) cap.style.transform = li.style.transform;
    });
  }
  /* di peti piringan, judul yang sampulnya sedang di depan ikut ditandai; begitu juga keahlian yang kotaknya terangkat */
  let marked = -1, lifted = -1;
  const highlight = (now) => { const n = now.crate ? now.pick : -1; if (n === marked) return; titles[marked]?.classList.remove("now"); titles[n]?.classList.add("now"); marked = n; };
  const lift = (n) => { if (n === lifted) return; skills[lifted]?.classList.remove("now"); skills[n]?.classList.add("now"); lifted = n; world.lift(n); };
  function swatches(now) {
    const own = now.stop.kind === "project" ? world.colors[now.stop.n] : HOUSE, [first, ...rest] = paint.querySelectorAll("button"), c = world.painted();
    first.style.setProperty("--c", own); first.setAttribute("aria-pressed", !c); for (const b of rest) b.setAttribute("aria-pressed", b.dataset.c === c);
  }

  /* ---- menyiapkan dunia ---- */
  const need = [...site.projects.map((p) => [p.id, p.image]), ["foto", site.profile.photo]], shots = new Map(); let done = 0;
  const loaded = () => onStatus(`Menyiapkan miniatur kota, ${Math.round((++done / (need.length + 2)) * 100)}%`);
  await Promise.all([
    Promise.race([document.fonts.load('800 40px "Gabarito"'), new Promise((r) => setTimeout(r, 2500))]).then(loaded),
    ...need.map(([id, src]) => picture(src).then((im) => { if (im) shots.set(id, im); loaded(); })),
  ]);
  let last = -1;
  world = await createWorld(canvas, site, shots, stops, (now) => {
    // teks memudar saat keluar-masuk layar, memberi ruang untuk adegan perakitan
    now.plan.forEach((p, k) => { const d = now.s < p.a ? (p.a - now.s) * 1.15 : now.s > p.b ? (now.s - p.b) * 1.5 : 0, o = now.tall ? 1 : Math.round(clamp(1.12 - d / (now.H * 0.26), 0, 1) * 50) / 50, c = copies[k]; if (c.o !== o) { c.o = o; c.style.opacity = o; c.style.visibility = o ? "" : "hidden"; } });
    if (now.index !== last) {
      last = now.index; html.classList.toggle("sides", now.stop.kind !== "hero" && now.stop.kind !== "contact"); swatches(now); lift(-1);
      paint.classList.toggle("on", now.stop.kind === "project" || now.stop.kind === "about"); $(".hint").classList.toggle("on", now.stop.kind === "hero");
    }
    if (aim < 0) tell(now.index);
    labels(now); highlight(now); html.classList.toggle("night", now.night > 0.5);
    if (!now.grid) tag.hidden = true;
  });
  world.warm();

  /* ---- menunjuk, mengeklik, dan memutar miniatur ---- */
  const busy = () => html.classList.contains("flat") || !!document.querySelector("dialog[open]"), OWN = "a, button, input, textarea, label, dialog, header, .bar, .paint, .cv";
  const name = (id) => { const p = site.projects.find((x) => x.id === id); return p ? brief(p.title) : { rumah: "Tentang", pos: "Kontak" }[id]; };
  /** Bagian yang boleh ditunjuk: panggung dan teks, kecuali tombol dan tautan. Di ponsel hanya panggungnya. */
  const free = (e) => !e.target.closest?.(OWN) && !(isTall() && e.target.closest?.(".sheet")), side = (x) => (x < innerWidth * 0.42 ? -1 : x > innerWidth * 0.58 ? 1 : 0);
  const canGo = (d) => d && !!kinds[here() + d];
  let over = null, drag = null, down = null;
  addEventListener("pointermove", (e) => {
    if (drag) { const d = e.clientX - drag.x; drag.far += Math.abs(d); if (drag.far > 5) { world.spin(d * 0.009); drag.x = e.clientX; html.classList.add("grab"); } return; }
    if (e.pointerType !== "mouse" || busy()) return;
    const open = free(e); over = open ? world.pick(e.clientX, e.clientY) : null; const text = over?.kind === "city" && name(over.id);
    const d = open && !over ? side(e.clientX) : 0; html.dataset.side = canGo(d) ? (d < 0 ? "kiri" : "kanan") : "";
    root.style.cursor = over ? (over.kind === "lot" ? "grab" : over.kind === "sleeve" || text ? "pointer" : "default") : ""; tag.hidden = !text;
    if (text) { tag.textContent = text; tag.style.transform = `translate(${Math.round(over.x)}px, ${Math.round(over.y)}px) translate(-50%, -100%)`; }
    if (over?.kind === "sleeve") world.peek(over.n); else if (!e.target.closest?.(".index a")) world.peek(-1);
    lift(over?.kind === "tray" ? over.n : Number(e.target.closest?.("[data-skill]")?.dataset.skill ?? -1));
  }, { passive: true });
  addEventListener("pointerdown", (e) => { down = [e.clientX, e.clientY]; if (e.button || busy() || !free(e)) return; if (world.pick(e.clientX, e.clientY)?.kind === "lot") { drag = { x: e.clientX, far: 0 }; world.tap(); } });
  let turned = false;
  for (const n of ["pointerup", "pointercancel"]) addEventListener(n, () => { turned = !!drag; if (drag && drag.far <= 5 && n === "pointerup") world.toggle(); drag = null; html.classList.remove("grab"); });
  addEventListener("click", (e) => {
    if (busy()) return;
    const a = e.target.closest?.('a[href^="#"]'); if (a && root.contains(a)) { if (go(a.hash.slice(1), e.detail === 0)) e.preventDefault(); return; }
    if (e.target.closest?.(".take")) return world.toggle();
    if (e.target.closest?.("[data-write]")) return onWrite();
    const b = e.target.closest?.("[data-look]");
    if (b) { const p = site.projects[b.dataset.look]; look.querySelector("img").src = p.image; look.querySelector("img").alt = `Tampilan ${brief(p.title)}`; look.querySelector("p").textContent = brief(p.title); return look.showModal(); }
    if (!free(e) || turned) { turned = false; return; }
    const h = world.pick(e.clientX, e.clientY);
    if (h?.kind === "tray") return lift(h.n);
    if (h?.kind === "sleeve" || (h?.kind === "city" && name(h.id))) { tag.hidden = true; root.style.cursor = ""; return go({ rumah: "tentang", pos: "kontak" }[h.id] ?? h.id); }
    if (h || !e.detail || String(getSelection()) || !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) return;
    const d = side(e.clientX); if (canGo(d)) move(d);
  });
  look.addEventListener("click", (e) => { if (e.target === look || e.target.closest(".close")) look.close(); });
  prev.addEventListener("click", () => move(-1)); next.addEventListener("click", () => move(1));
  paint.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; world.paint(b.dataset.c ?? null); swatches({ stop: kinds[world.state.cur] }); });
  for (const t of titles) { const on = () => world.peek(+t.dataset.n), off = () => world.peek(-1); t.addEventListener("pointerenter", on); t.addEventListener("focus", on); t.addEventListener("pointerleave", off); t.addEventListener("blur", off); }

  let pressed = 0;
  addEventListener("keydown", (e) => {
    if (busy() || e.altKey || e.target.closest?.("input, textarea, select, [contenteditable]")) return;
    if (e.key === "/" || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) { e.preventDefault(); return onJump(); }
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key], to = { Home: "beranda", End: "kontak", 1: "keahlian", 2: "project", 3: "tentang", 4: "kontak" }[e.key];
    if (d) { e.preventDefault(); if (e.repeat && e.timeStamp - pressed < 420) return; pressed = e.timeStamp; move(d); }
    else if (to) { e.preventDefault(); go(to); }
    else if (e.key.toLowerCase() === "b" && world.state.grow > 0.5) world.toggle();
    else if (e.key === " " || e.key.startsWith("Page")) halt();
  });
  for (const n of ["wheel", "touchmove"]) addEventListener(n, () => ride > 0 && halt(), { passive: true });
  canvas.addEventListener("putus", () => { world.stop(); onLost(); });

  const start = () => { for (const c of copies) c.o = null; world.start(); };
  html.classList.add("ready"); if (!html.classList.contains("flat")) start();
  try { if (location.hash.length > 1) go(decodeURIComponent(location.hash.slice(1))); } catch { /* alamat dengan tanda % yang rusak: tetap di awal */ }
  if (import.meta.env.DEV || import.meta.env.VITE_UJI) window.mini = world; // pegangan untuk pemeriksaan
  return { go, start, stop: () => { halt(); world.stop(); html.classList.remove("night", "sides"); html.dataset.side = ""; } };
}
