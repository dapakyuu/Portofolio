import { createWorld, DEAL, isTall } from "./world.js";
import { HOUSE } from "../shared/colors.js";
import { brief } from "../shared/text.js";

const html = document.documentElement, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
/** Bagian mana dari tiap jenis yang paling enak dilihat (0 awal, 1 akhir): miniatur sudah terpasang, teks sudah di tempatnya. */
const REST = { hero: 0, skills: 0.85, timeline: 0.95, index: 0.93, project: 0.84, about: 0.84, contact: 1 };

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
  const sections = $$(".stop"), copies = $$(".copy"), dots = [...map.children], skills = $$("[data-skill]").sort((a, b) => a.dataset.skill - b.dataset.skill), titles = $$(".index a"), steps = $$("[data-step]");
  let world = null;

  /** Ruang kosong di tengah sebuah bagian: di antara judul, kolom kiri dan kanan, serta kaki. */
  const room = (s) => {
    const c = s.querySelector(".copy").getBoundingClientRect(), at = (q) => s.querySelector(q)?.getBoundingClientRect(), head = at(".head"), foot = at(".foot"), left = at(".left"), right = at(".right"), W = innerWidth, gap = Math.max(18, W * 0.018);
    if (isTall()) { // panggung berada di antara judul dan kartu
      const caps = [...s.querySelectorAll(".head, .kind, .left > h2")].map((e) => e.getBoundingClientRect().bottom - c.top), y0 = Math.max(60, ...caps) + 6, sheet = s.querySelector(".sheet").getBoundingClientRect(), y1 = sheet.top - c.top - 8;
      if (sheet.left > W * 0.3) return [W * 0.03, y0, sheet.left - 10, innerHeight - bar.offsetHeight - 8]; // ponsel miring: kartu di kanan, panggung di kiri
      return [W * 0.03, y0, W * 0.97, Math.max(y1, y0 + innerHeight * 0.2)];
    }
    return [left ? left.right + gap : W * 0.035, head ? head.bottom - c.top + 14 : 72, right ? right.left - gap : left ? W - left.right - gap : W * 0.965, foot ? foot.top - c.top - 14 : innerHeight - bar.offsetHeight - 34];
  };
  let count = 0;
  const kinds = sections.map((s) => ({ id: s.id, kind: s.dataset.kind, n: s.dataset.kind === "project" ? count++ : undefined, cards: +s.dataset.cards, deal: s.querySelector(".deal"), el: s }));
  /** Kartu di ponsel berhenti tepat di atas kendali bawah, setinggi apa pun kendali itu: area gestur ponsel membuatnya lebih tinggi. */
  const settle = () => { if (isTall()) root.style.setProperty("--floor", `${Math.max(0, copies[0].offsetHeight - innerHeight) + bar.offsetHeight + 12}px`); };
  const stops = () => (settle(), kinds).map(({ el, deal, ...k }) => ({ ...k, top: el.offsetTop, height: el.offsetHeight, room: room(el) }));

  /* ---- berpindah: tombol, papan ketik, klik sisi layar, titik, dan daftar lompat memakai jalan yang sama ---- */
  let seen = [0, 0], ride = 0, aim = -1, aimCard = 0, card = 0;
  /** Di layar tegak satu bagian terdiri dari beberapa kartu, dan tiap kartu punya tempat berhentinya sendiri. */
  const cardsIn = (i) => (isTall() ? kinds[i].cards : 1);
  const rest = (i, c) => { const { el, kind } = kinds[i], n = cardsIn(i); return el.offsetTop + Math.max(0, el.offsetHeight - innerHeight) * (n > 1 ? DEAL[0] + ((DEAL[1] - DEAL[0]) * c) / (n - 1) : isTall() && (kind === "skills" || kind === "timeline" || kind === "about") ? 0.5 : REST[kind]); };
  const halt = () => { cancelAnimationFrame(ride); ride = 0; aim = -1; };
  function travel(i, c = 0) {
    const rolling = ride !== 0, from = scrollY, y = rest(i, c), far = Math.abs(y - from); cancelAnimationFrame(ride); aim = i; aimCard = c; tell(i, c);
    if (far > innerHeight * 3.4) { // jauh: layar meredup sebentar lalu tiba di dekat tujuan
      html.classList.add("hop"); ride = -1;
      setTimeout(() => { scrollTo(0, y); world.jump(y); halt(); requestAnimationFrame(() => html.classList.remove("hop")); }, 130); return;
    }
    const t0 = performance.now(), ms = clamp(600 + (far / innerHeight) * 520, 600, 1700);
    const step = (t) => { const k = clamp((t - t0) / ms, 0, 1), e = rolling ? 1 - (1 - k) ** 3 : k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2; scrollTo(0, from + (y - from) * e); if (k < 1) ride = requestAnimationFrame(step); else halt(); };
    ride = requestAnimationFrame(step);
  }
  const here = () => (aim >= 0 ? aim : world.state.now), spot = () => [here(), aim >= 0 ? aimCard : card], move = (d, [i, at] = spot()) => { const c = at + d; if (c >= 0 && c < cardsIn(i)) travel(i, c); else if (kinds[i + d]) travel(i + d, d < 0 ? cardsIn(i + d) - 1 : 0); };
  /* papan ketik: kanan dan kiri pindah satu tahap (tiap project juga satu tahap), bawah dan atas menyusuri isi tahap itu satu per satu */
  let picked = [-1, -1], glowing = []; // [tahap, isi yang ditunjuk]; -1 = belum menunjuk apa pun
  const cardsOf = (i) => kinds[i].el.querySelectorAll("[data-card]"), keysOf = (i) => kinds[i].el.querySelectorAll(".foot a, .foot button");
  const itemsIn = (i) => {
    const { kind, n } = kinds[i];
    if (kind === "project") return world.layers(n); if (kind === "index") return titles.length; if (kind === "contact") return keysOf(i).length;
    return isTall() ? 0 : { skills: skills.length, timeline: steps.length, about: cardsOf(i).length }[kind] ?? 0; // di layar tegak isinya sudah berupa kartu
  };
  const glow = (list) => { for (const e of glowing) e.classList.remove("now"); glowing = list; for (const e of list) e.classList.add("now"); };
  /** Teknologi yang menempel pada sebuah lapisan bangunan; sama dengan garis penunjuknya di labels(). */
  const layerOf = (i, n, L) => (n === 1 ? L : 1 + Math.round((n - 1 - i) * (L - 1) / (n - 1)));
  function show() {
    const [i, k] = picked, { kind, el, n } = kinds[i]; el.classList.toggle("pick", k >= 0);
    if (kind === "skills") lift(k); else if (kind === "timeline") world.step(k); else if (kind === "index") world.peek(k);
    else if (kind === "about") glow(k < 0 ? [] : [cardsOf(i)[k]]);
    else if (kind === "contact") { const a = keysOf(i)[k]; if (a) a.focus({ preventScroll: true, focusVisible: true }); else if (el.contains(document.activeElement)) document.activeElement.blur(); }
    else if (kind === "project") { // lapisan teratas terangkat lebih dulu
      world.peel(k + 1); const L = world.layers(n), list = [...el.querySelectorAll(".stack li")], at = list.map((_, j) => layerOf(j, list.length, L)), near = Math.min(...at.filter((x) => x >= L - k)); glow(k < 0 ? [] : list.filter((_, j) => at[j] === near));
    }
  }
  const unpick = () => { if (picked[0] < 0) return; if (picked[0] === world.state.now) { picked[1] = -1; show(); } picked = [-1, -1]; };
  /** Tiba di tahap lain: penunjuk tahap sebelumnya dilepas, lalu isi yang diminta papan ketik ditunjuk. */
  const arrive = (index) => { for (const k of kinds) k.el.classList.remove("pick"); glow([]); lift(-1); world?.step(-1); world?.peek(-1); world?.peel(0); if (picked[0] === index) show(); else if (aim < 0) picked = [-1, -1]; };
  const leap = (d) => { const i = here() + d; if (kinds[i]) { unpick(); travel(i); } };
  function inch(d) {
    const i = here(), n = itemsIn(i), low = kinds[i].kind === "index" ? 0 : -1, k = (picked[0] === i ? picked[1] : low) + d; // di daftar project sampul pertama memang sudah di depan
    if (n && k >= low && k < n) { picked = [i, k]; if (world.state.now === i) show(); if (aim !== i && Math.abs(scrollY - rest(i, 0)) > innerHeight * 0.15) travel(i); return; }
    if (!kinds[i + d] && !(cardsIn(i) > 1)) return;
    unpick(); if (d < 0 && kinds[i - 1] && itemsIn(i - 1) && !(cardsIn(i) > 1 && spot()[1] > 0)) picked = [i - 1, itemsIn(i - 1) - 1];
    move(d);
  }
  /** Tombol Bongkar, tombol B, dan klik pada bangunan; bila sedang disusuri per lapisan, bangunannya dirakit kembali. */
  const rebuild = () => (world.state.peel ? unpick() : world.toggle());
  function go(id, focus) {
    const i = kinds.findIndex((k) => k.id === id); if (i < 0) return false;
    travel(i); if (focus) { const h = kinds[i].el.querySelector("h1, h2"); h.tabIndex = -1; h.focus({ preventScroll: true }); }
    return true;
  }
  /** Menandai posisi sekarang di menu, titik, dan tombol. */
  let told = "";
  function tell(i, c) {
    const of = cardsIn(i), key = `${i} ${c} ${of}`; if (key === told) return; told = key;
    const { id, kind, n } = kinds[i], menu = kind === "project" || kind === "index" ? "project" : id;
    for (const a of $$("header nav a")) if (a.hash === `#${menu}`) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    dots.forEach((a, k) => { if (k === i) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    where.textContent = kind === "project" ? `${brief(site.projects[n].title)}, ${n + 1} dari ${site.projects.length}` : places[i].name + (of > 1 ? `, ${c + 1} dari ${of}` : "");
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
      const p = now.at(now.lot, layerOf(i, n, L), now.wide), [x, y, h] = list.home[i], want = Math.max(p.y - top, low + h + 6); low = want;
      li.style.transform = `translateY(${((want - y) * e).toFixed(1)}px)`; li.style.setProperty("--l", `${Math.max(0, (x - p.x - 14) * e).toFixed(0)}px`); li.style.setProperty("--o", e.toFixed(2)); if (!i) cap.style.transform = li.style.transform;
    });
  }
  /* di peti piringan, judul yang sampulnya sedang di depan ikut ditandai; begitu juga keahlian yang kotaknya terangkat */
  let hand = false; // deretan sampul di ponsel sedang digeser dengan jari
  let marked = -1, lifted = -1, stood = -1;
  const stand = (n) => { if (n === stood) return; steps[stood]?.classList.remove("now"); steps[n]?.classList.add("now"); stood = n; };
  const highlight = (now) => { const n = now.crate ? now.pick : -1; if (n === marked) return; titles[marked]?.classList.remove("now"); titles[n]?.classList.add("now"); marked = n; };
  const lift = (n) => { if (n === lifted) return; skills[lifted]?.classList.remove("now"); skills[n]?.classList.add("now"); lifted = n; world.lift(n); };
  function swatches(now) {
    const own = now.stop.kind === "project" ? world.colors[now.stop.n] : HOUSE, [first, ...rest] = paint.querySelectorAll("button"), c = world.painted();
    first.style.setProperty("--c", own); first.setAttribute("aria-pressed", !c); for (const b of rest) b.setAttribute("aria-pressed", b.dataset.c === c);
  }

  /* ---- menyiapkan dunia ---- */
  const need = [...site.projects.map((p) => [p.id, p.image]), ["foto", site.profile.photo]], shots = new Map(), late = new Set(need.map(([id]) => id)), pause = (ms) => new Promise((r) => setTimeout(r, ms));
  let done = 0, stale = 0;
  /* kota tidak menunggu semua gambar: yang belum tiba setelah PATIENCE digambar menyusul */
  const PATIENCE = 2200, send = () => { clearTimeout(stale); stale = 0; world.refresh(); };
  const pictures = Promise.all(need.map(([id, src]) => picture(src).then((im) => {
    if (world) { world.fill(id, im); late.delete(id); if (!late.size) send(); else stale ||= setTimeout(send, 2500); return; }
    late.delete(id); if (im) shots.set(id, im); onStatus(62 + (++done / need.length) * 18, 82, "Memuat gambar project");
  })));
  await Promise.all([Promise.race([document.fonts.load('800 40px "Gabarito"'), pause(PATIENCE)]), Promise.race([pictures, pause(PATIENCE)])]);
  onStatus(84, 97, "Menyusun bangunan"); await pause(40); // memberi layar kesempatan menggambar angkanya
  while (root.hidden) await pause(200); // pengunjung pindah ke tampilan ringan: kota disusun nanti, saat ukurannya bisa dibaca lagi
  const missing = new Set(late), arrived = new Map(shots);
  let last = -1, over = null; // over = benda yang sedang ditunjuk tetikus
  world = await createWorld(canvas, site, arrived, stops, (now) => {
    // teks memudar saat keluar-masuk layar, memberi ruang untuk adegan perakitan
    now.plan.forEach((p, k) => { const d = now.s < p.a ? (p.a - now.s) * 1.15 : now.s > p.b ? (now.s - p.b) * 1.5 : 0, o = Math.round(clamp(1.12 - d / (now.H * 0.26), 0, 1) * 50) / 50, c = copies[k]; if (c.o !== o) { c.o = o; c.style.opacity = o; c.style.visibility = o ? "" : "hidden"; } });
    if (now.index !== last) {
      last = now.index; html.classList.toggle("sides", now.stop.kind !== "hero" && now.stop.kind !== "contact"); swatches(now); arrive(now.index);
      paint.classList.toggle("on", now.stop.kind === "project" || now.stop.kind === "about"); $(".hint").classList.toggle("on", now.stop.kind === "hero");
    }
    card = Math.round(now.card); seen = [now.index, card]; if (aim < 0) tell(now.index, card);
    if (now.tall) { // kartu bergeser mengikuti gulir, dan miniaturnya ikut menunjuk isi kartu itu
      const { kind, deal } = kinds[now.index];
      if (deal && kind !== "index" && deal.u !== now.card) { deal.u = now.card; deal.style.setProperty("--u", now.card.toFixed(3)); }
      if (kind === "skills") lift(card);
      if (kind === "index" && !hand) deal.scrollLeft = now.flick * (deal.scrollWidth - deal.clientWidth) / Math.max(1, titles.length - 1);
    }
    labels(now); highlight(now); stand(now.step); html.classList.toggle("night", now.night > 0.5);
    if (!now.grid && !(over?.kind === "arm" && world?.state.grow > 0.5)) tag.hidden = true;
  }, missing);
  for (const id of missing) if (!late.has(id)) world.fill(id, shots.get(id) ?? null); // tiba selagi kota disusun
  world.refresh();
  world.warm();

  /* ---- menunjuk, mengeklik, dan memutar miniatur ---- */
  const busy = () => html.classList.contains("flat") || !!document.querySelector("dialog[open]"), OWN = "a, button, input, textarea, label, dialog, header, .bar, .paint, .cv, .tune, .tune-veil";
  const name = (id) => { const p = site.projects.find((x) => x.id === id); return p ? brief(p.title) : { rumah: "Tentang", pos: "Kontak" }[id]; };
  /** Bagian yang boleh ditunjuk: panggung dan teks, kecuali tombol dan tautan. Di ponsel hanya panggungnya. */
  const free = (e) => !e.target.closest?.(OWN) && !(isTall() && e.target.closest?.(".sheet")), side = (x) => (x < innerWidth * 0.42 ? -1 : x > innerWidth * 0.58 ? 1 : 0);
  const canGo = (d) => d && !!kinds[here() + d];
  let drag = null, down = null;
  const armText = () => (world.state.play ? "Hentikan Piringan" : "Putar Piringan");
  addEventListener("pointermove", (e) => {
    if (drag) { const d = e.clientX - drag.x; drag.far += Math.abs(d); if (drag.far > 5) { world.spin(d * 0.009); drag.x = e.clientX; html.classList.add("grab"); } return; }
    if (e.pointerType !== "mouse" || busy()) return;
    const open = free(e); over = open ? world.pick(e.clientX, e.clientY) : null; const arm = over?.kind === "arm", text = arm ? armText() : over?.kind === "city" && name(over.id); world.point(arm);
    const d = open && !over ? side(e.clientX) : 0; html.dataset.side = canGo(d) ? (d < 0 ? "kiri" : "kanan") : "";
    root.style.cursor = over ? (over.kind === "lot" ? "grab" : ["sleeve", "station"].includes(over.kind) || text ? "pointer" : "default") : ""; tag.hidden = !text;
    if (text) { tag.textContent = text; tag.style.transform = `translate(${Math.round(over.x)}px, ${Math.round(over.y)}px) translate(${arm ? "-92%, -115%" : "-50%, -100%"})`; }
    if (over?.kind === "sleeve") world.peek(over.n); else if (!e.target.closest?.(".index a")) world.peek(-1);
    if (isTall()) return;
    lift(over?.kind === "tray" ? over.n : Number(e.target.closest?.("[data-skill]")?.dataset.skill ?? -1));
    world.step(over?.kind === "station" ? over.n : Number(e.target.closest?.("[data-step]")?.dataset.step ?? -1));
  }, { passive: true });
  addEventListener("pointerdown", (e) => { down = [e.clientX, e.clientY]; if (e.button || busy() || !free(e)) return; if (world.pick(e.clientX, e.clientY)?.kind === "lot") { drag = { x: e.clientX, far: 0 }; world.tap(); } });
  let turned = false;
  for (const n of ["pointerup", "pointercancel"]) addEventListener(n, () => { turned = !!drag; if (drag && drag.far <= 5 && n === "pointerup") rebuild(); drag = null; html.classList.remove("grab"); });
  addEventListener("click", (e) => {
    if (busy()) return;
    const a = e.target.closest?.('a[href^="#"]'); if (a && root.contains(a)) { if (go(a.hash.slice(1), e.detail === 0)) e.preventDefault(); return; }
    if (e.target.closest?.(".take")) return rebuild();
    if (e.target.closest?.("[data-write]")) return onWrite();
    const b = e.target.closest?.("[data-look]");
    if (b) { const p = site.projects[b.dataset.look]; look.querySelector("img").src = p.image; look.querySelector("img").alt = `Tampilan ${brief(p.title)}`; look.querySelector("p").textContent = brief(p.title); return look.showModal(); }
    const near = e.target.closest?.("[data-card]"); if (near && cardsIn(here()) > 1) { if (+near.dataset.card !== card) travel(here(), +near.dataset.card); return; }
    if (!free(e) || turned) { turned = false; return; }
    const h = world.pick(e.clientX, e.clientY);
    if (h?.kind === "arm") { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) <= 8) { world.needle(); tag.textContent = armText(); } return; }
    if (h?.kind === "tray") return cardsIn(here()) > 1 ? travel(here(), h.n) : lift(h.n);
    if (h?.kind === "station") return cardsIn(here()) > 1 ? travel(here(), h.n) : world.step(h.n);
    if (h?.kind === "sleeve" || (h?.kind === "city" && name(h.id))) { tag.hidden = true; root.style.cursor = ""; return go({ rumah: "tentang", pos: "kontak" }[h.id] ?? h.id); }
    if (h || !e.detail || String(getSelection()) || !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) return;
    const d = side(e.clientX); if (canGo(d)) move(d);
  });
  /* ponsel: kartu digeser ke samping untuk berpindah; deretan sampul project digeser bebas dan petinya mengikuti */
  const strip = $(".index .deal"); let swipe = null;
  strip.addEventListener("touchstart", () => { hand = true; }, { passive: true });
  strip.addEventListener("scroll", () => { if (hand && isTall()) world.peek(Math.round((strip.scrollLeft / Math.max(1, strip.scrollWidth - strip.clientWidth)) * (titles.length - 1))); }, { passive: true });
  addEventListener("touchstart", (e) => { const t = e.touches[0]; swipe = !busy() && isTall() && e.touches.length === 1 && e.target.closest?.(".sheet") && !strip.contains(e.target) ? [t.clientX, t.clientY, spot()] : null; }, { passive: true });
  addEventListener("touchend", (e) => { if (!swipe) return; const t = e.changedTouches[0], x = t.clientX - swipe[0], y = t.clientY - swipe[1], from = swipe[2]; swipe = null; if (Math.abs(x) > 44 && Math.abs(x) > Math.abs(y) * 1.6) move(x < 0 ? 1 : -1, from); }, { passive: true }); // dihitung dari kartu tujuan saat jari menempel, bukan dari posisi di tengah luncuran
  addEventListener("focusin", (e) => { // Tab ke tombol di kartu yang belum tampil: kartunya digeser masuk
    const el = e.target.closest?.("[data-card]"), i = el ? kinds.findIndex((k) => k.el.contains(el)) : -1;
    if (i >= 0 && !busy() && cardsIn(i) > 1 && e.target.matches(":focus-visible") && (i !== here() || +el.dataset.card !== spot()[1])) travel(i, +el.dataset.card);
  });
  let wide = innerWidth, dealing = isTall();
  addEventListener("resize", () => { // ponsel diputar: tinggi bagian berubah, jadi kembali ke bagian dan kartu yang tadi dibuka
    if (innerWidth === wide && isTall() === dealing) return;
    const was = dealing, [i, c] = seen; wide = innerWidth; dealing = isTall(); if (html.classList.contains("flat") || !(was || dealing)) return;
    halt(); const y = i ? rest(i, Math.min(c, cardsIn(i) - 1)) : 0; scrollTo(0, y); world.measure(); world.jump(y);
  });
  addEventListener("scroll", () => { if (hand && Math.abs(scrollY - world.state.s) > 2) { hand = false; world.peek(-1); } }, { passive: true });
  look.addEventListener("click", (e) => { if (e.target === look || e.target.closest(".close")) look.close(); });
  prev.addEventListener("click", () => move(-1)); next.addEventListener("click", () => move(1));
  paint.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; world.paint(b.dataset.c ?? null); swatches({ stop: kinds[world.state.cur] }); });
  for (const t of titles) { const on = () => world.peek(+t.dataset.n), off = () => world.peek(-1); t.addEventListener("pointerenter", on); t.addEventListener("focus", on); t.addEventListener("pointerleave", off); t.addEventListener("blur", off); }

  let pressed = 0;
  let tabbed = false; // tombol terpilih lewat Tab, bukan karena baru diklik
  addEventListener("pointerdown", () => { tabbed = false; }, { passive: true });
  const typing = (e) => busy() || e.altKey || e.target.closest?.("input, textarea, select, [contenteditable], .tune-panel");
  const space = (e) => { if (e.key === " " && (!tabbed || !e.target.closest?.("button, summary"))) e.preventDefault(); }; // spasi tidak menggulir; hanya menekan tombol yang dipilih dengan Tab
  addEventListener("keyup", (e) => { if (!typing(e)) space(e); }); // Firefox baru menekan tombol saat spasi dilepas
  addEventListener("keydown", (e) => {
    if (e.key === "Tab") tabbed = true;
    if (typing(e)) return;
    if (e.key === "/" || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) { e.preventDefault(); return onJump(); }
    if (e.key === " ") return space(e);
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key], along = e.key === "ArrowLeft" || e.key === "ArrowRight", to = { Home: "beranda", End: "kontak", 1: "keahlian", 2: "riwayat", 3: "project", 4: "tentang", 5: "kontak" }[e.key];
    if (d) { e.preventDefault(); if (e.repeat && e.timeStamp - pressed < 420) return; pressed = e.timeStamp; if (along) leap(d); else inch(d); }
    else if (to) { e.preventDefault(); go(to); }
    else if (e.key.toLowerCase() === "b" && world.state.grow > 0.5) rebuild();
    else if (e.key.toLowerCase() === "p" && world.state.grow > 0.5) { world.needle(); if (over?.kind === "arm") tag.textContent = armText(); }
    else if (e.key.startsWith("Page")) halt();
  });
  for (const n of ["wheel", "touchmove"]) addEventListener(n, () => { if (ride > 0) halt(); unpick(); world.step(-1); }, { passive: true }); // kereta kembali mengikuti scroll
  canvas.addEventListener("putus", () => { world.stop(); onLost(); });

  const start = () => { for (const c of copies) c.o = null; world.start(); };
  html.classList.add("ready"); if (!html.classList.contains("flat")) start();
  try { if (location.hash.length > 1) go(decodeURIComponent(location.hash.slice(1))); } catch { /* alamat dengan tanda % yang rusak: tetap di awal */ }
  if (import.meta.env.DEV || import.meta.env.VITE_UJI) window.mini = world; // pegangan untuk pemeriksaan
  return { go, start, stop: () => { halt(); world.stop(); html.classList.remove("night", "sides"); html.dataset.side = ""; } };
}
