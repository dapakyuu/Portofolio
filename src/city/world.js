import * as THREE from "./three.js";
import { createAtlas } from "./atlas.js";
import { createTown, STEP } from "./town.js";
import { createDeck, DECK } from "./deck.js";
import { createPost } from "./post.js";
import { frame, drum, block } from "./frame.js";
import { projectColors, HOUSE } from "../shared/colors.js";
import { createStage } from "./stage.js";

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const part = (x, a, b) => clamp((x - a) / (b - a || 1)), ease = (k) => k * k * (3 - 2 * k), glide = (k) => k * k * k * (k * (k * 6 - 15) + 10);
const back = (k) => { const c = 1.5, q = k - 1; return 1 + (c + 1) * q * q * q + c * q * q; };
/** Layar ponsel dan tablet, tegak maupun miring: isi tampil sebagai kartu. Syaratnya sama dengan yang di city.css. */
const CARDS = matchMedia("(max-width: 860px), (max-aspect-ratio: 105/100), (max-height: 519px)");
export const isTall = () => CARDS.matches;
/** Bagian gulir tempat kartu-kartu di layar tegak dibagikan. */
export const DEAL = [0.07, 0.93];
/** Putaran piringan beserta miniaturnya, searah jarum jam: satu putaran sekitar 30 detik. */
const TURN = -0.21;
const FOV = 27, YAW = 0.7, CITY = 0.2, CITY_TALL = 0.34; // makin lurus, makin besar benda di layar tegak

export async function createWorld(canvas, site, shots, stops, onTick, late) {
  const small = Math.min(innerWidth, innerHeight) < 620 || matchMedia("(pointer: coarse)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", stencil: false, depth: false });
  renderer.debug.checkShaderErrors = import.meta.env.DEV; renderer.toneMapping = THREE.NeutralToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(FOV, 1, 4, 400), U = { uNight: { value: 0 } };
  const stage = createStage(renderer, scene, small), T = stage.T, colors = projectColors(site.projects); renderer.toneMapping = stage.tone;

  // project bertambah: gambar dirapatkan sampai semuanya muat
  const pages = stops();
  const shape = (s) => ((s.room[2] - s.room[0]) / Math.max(200, s.room[3] - s.room[1]));
  const TL = pages.findIndex((s) => s.kind === "timeline"), INDEX = pages.findIndex((s) => s.kind === "index"), FIRST = INDEX + 1, ratio0 = shape(pages[0]), ratioRail = TL > 0 ? shape(pages[TL]) : 1; let atlas, town, face;
  for (let S = 4096; !town; S = Math.round(S * 1.25)) {
    atlas = createAtlas(small ? 2048 : 4096, shots, S, late);
    try { town = createTown(site, atlas, U, { ratio: ratio0, ratioRail, T, colors, board: stage.board }); face = atlas.has("foto") ? atlas.shot("foto", undefined, 420) : atlas.shot(site.projects[0].id); } catch (e) { town = null; atlas.texture.dispose(); if (!(e instanceof RangeError) || S > 16000) throw e; }
  }
  const { lots, trays, cars, tray, crate, rail, cols } = town, N = site.projects.length, HOME = N;
  const deck = createDeck(atlas, [...crate.covers, { region: face, color: HOUSE }], T);
  atlas.texture.needsUpdate = true; scene.add(town.solid, town.clear, town.halo, deck.root);
  const post = createPost(renderer, { samples: small ? 2 : 4 });

  /* ---- keadaan ---- */
  const state = { s: 0, goal: 0, t: 0, dt: 0, intro: 0, now: 0, px: 0, py: 0, mx: 0, my: 0, open: false, own: null, cur: 0, grow: 0, build: 1, lift: -1, spin: 0, spinTo: 0, orbit: 0, whole: 0, play: true, run: 1, rest: 0, point: false, press: 0, vPress: 0, peek: -1, pick: N - 1, ride: 0, step: -1, peel: 0, paints: new Map() }, raise = [], lifts = site.skills.map(() => 0), hops = rail ? rail.spots.map(() => 0) : [];
  let W = 1, H = 1, tall = false, ratio = 1, plan = [];
  const cityY = T + 1.9, [cw, cd] = town.size;

  function measure() {
    W = innerWidth; H = innerHeight; tall = isTall(); resize();
    plan = stops().map((s) => ({ ...s, a: s.top, b: Math.max(s.top, s.top + s.height - H), ...views(s) }));
  }
  function resize() { const q = Math.min(devicePixelRatio, small ? 1.6 : 1.75) * ratio; renderer.setPixelRatio(1); renderer.setSize(Math.round(W * q), Math.round(H * q), false); post.size(Math.round(W * q), Math.round(H * q)); camera.aspect = W / H; }

  /** Kamera tiap bagian dihitung dari ukuran bendanya, jadi benda selalu utuh dan tepat di tengah ruang yang tersedia. */
  function views(s) {
    const room = s.room;
    const look = (points, at, pitch, o) => ({ x: at[0], y: at[1], z: at[2], pitch, night: 0, range: 9, half: 20, wall: -21, ...frame(points, at, pitch, FOV, W, H, room), ...o });
    const p = stage.pitch, base = drum(DECK.r + 0.2, T).concat(drum(DECK.r + 0.2, T + 2), [[DECK.r + 1.8, T + 2.4, -5.4], [DECK.r + 1.8, T, -5.4]]);
    if (s.kind === "hero" || s.kind === "contact") {
      const turn = tall ? CITY_TALL : CITY, v = look(block(cw, cd, cityY - 1.9, cityY + 0.5, turn).concat(block(cw - 6, cd - 8, cityY, cityY + (s.kind === "hero" ? 10.8 : 9.2), turn)), [0, 0, 0], (tall ? 0.72 : 0.5) + p * 0.6, { night: s.kind === "contact" ? 1 : 0, range: 34, half: Math.hypot(cw, cd) / 2 + 3, wall: -Math.hypot(cd, cw * 0.2) / 2 - 14 });
      return { shut: v, wide: v };
    }
    if (s.kind === "skills") { const tray = tall ? 0.2 : 0.42, v = look(block(trays.cols * 5.9, 11.4, T, T + 1.3, tray, -0.4).concat(block(trays.cols * 5.9 - 3.4, 8.6, T, T + 3.6, tray, -0.8), block(trays.cols * 5.9 - 0.6, 5, T + 3, T + 7.4, tray * 0.7, -2.2)), [0, T + 1, 0], 0.72 + p, { half: 15, range: 12 }); return { shut: v, wide: v }; }
    if (s.kind === "timeline") {
      const [w, d] = rail.size, turn = tall ? 0.14 : 0.24, shift = (list) => list.map(([x, y, z]) => [x, y, z]), v = look(shift(block(w, d, T, T + 0.8, turn, rail.mid).concat(block(w - 5, d - 6.4, T, T + 0.75 + rail.tops, turn, rail.mid - 1.6))), [0, T + 1, rail.mid], (tall ? 0.74 : 0.64) + p, { half: Math.hypot(w, d) / 2 + 2.5, range: 8 + d * 0.7, wall: -Math.max(21, d / 2 + w * 0.12 + 13) });
      return { shut: v, wide: v };
    }
    if (s.kind === "index") { const v = look(block(crate.width, crate.depth, T, T + 4.4, 0.36).concat(block(crate.S, crate.depth, T + 4, T + crate.S + 0.9, 0.36, 1.5)).concat(block(crate.S, 1, T + 9, T + crate.S + 5.2, 0.36, -3)), [0, T + 5, 0], 0.4 + p, { half: 17, range: 13 }); return { shut: v, wide: v }; }
    const lot = s.kind === "about" ? lots[HOME] : lots[s.n];
    const disc = Array.from({ length: 24 }, (_, i) => [Math.cos(i / 12 * Math.PI) * DECK.vinyl, DECK.top + 9.7 + Math.sin(i / 12 * Math.PI) * DECK.vinyl, 0]);
    return { flip: look(base.concat(disc), [0, 4, 0], 0.42 + p), shut: look(base.concat(drum(5.6, lot.height)), [0, lot.height * 0.34, 0], 0.46 + p), wide: look(base.concat(drum(5.8, lot.open + 0.4)), [0, lot.open * 0.36, 0], 0.36 + p * 0.7, { range: 15 }) };
  }

  /* ---- keping: posisi di kapling x keadaan (mengecil, terangkat, bergerak) x induknya ---- */
  const m = new THREE.Matrix4(), root = new THREE.Matrix4(), pos = new THREE.Vector3(), quat = new THREE.Quaternion(), turnQ = new THREE.Quaternion(), rot = new THREE.Euler(), size = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), RIGHT = new THREE.Vector3(1, 0, 0), V = new THREE.Vector3();
  const trayBase = new THREE.Matrix4(), back0 = new THREE.Matrix4(), trayAt = site.skills.map(() => new THREE.Matrix4());
  const o = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1, sx: 1, sy: 1, sz: 1 };
  const show = (p, on) => { if (p.seen !== on) { p.seen = on; for (const [b, i] of p.on) b.setVisibleAt(i, on); } };
  const commit = (p) => { show(p, true); p.m = (p.m ?? new THREE.Matrix4()).copy(m); for (const [b, i] of p.on) b.setMatrixAt(i, m); };
  const base = (x, y, z, turn, s = 1, sy = s) => root.compose(pos.set(x, y, z), quat.setFromAxisAngle(UP, turn), size.set(s, sy, s));
  function place(p, scale, lift, spin = 0, dx = 0, dz = 0) {
    if (scale <= 0.004) return show(p, false);
    o.x = o.y = o.z = o.rx = o.ry = o.rz = 0; o.s = o.sx = o.sy = o.sz = 1;
    p.warm = p.live && scale > 0.99 && lift < 0.02 ? Math.min(1, (p.warm ?? 0) + state.dt * 1.4) : 0;
    if (p.warm) { p.live(o, p.clock = (p.clock ?? 0) + state.dt, ease(p.warm)); if (p.warm < 1) { const q = ease(p.warm); for (const k of ["x", "y", "z", "rx", "ry", "rz"]) o[k] *= q; for (const k of ["s", "sx", "sy", "sz"]) o[k] = lerp(1, o[k], q); } }
    quat.setFromEuler(rot.set(o.rx, o.ry + spin, o.rz)); if (p.face) quat.premultiply(turnQ.setFromAxisAngle(UP, p.face));
    m.compose(pos.set(p.at[0] + o.x + dx, p.at[1] + o.y + lift, p.at[2] + o.z + dz), quat, size.set(o.s * o.sx, o.s * o.sy, o.s * o.sz).multiplyScalar(scale)).premultiply(root); commit(p);
  }
  /** Kapling: grow = lapisan muncul dari bawah ke atas; build = lapisan turun satu per satu dan terpasang; hold = bongkar paksa. */
  function setLot(lot, grow, build, hold = 0, up = null) { // up = tinggi tiap lapisan yang sedang disusuri dengan papan ketik
    if (grow <= 0.001) return hideLot(lot);
    const L = lot.layers.length, n = L - 1;
    for (const p of lot.parts) {
      const k = p.layer, a = part(grow, k / L * 0.62, k / L * 0.62 + 0.38), q = part(build * (n + 0.9), (k - 1) + p.order * 0.35, k + 0.55 + p.order * 0.35);
      const away = k ? Math.max(1 - glide(q), hold) : 0, snap = q > 0.86 && q < 1 && !hold ? Math.sin((q - 0.86) / 0.14 * Math.PI) * 0.05 : 0;
      const high = Math.max(p.lift * away, up?.[k] ?? 0); place(p, a <= 0 ? 0 : back(a), high - snap, p.turn * (high > p.lift * away ? high / p.lift : away) * 0.22);
    }
  }
  /** Setinggi apa kapling masih menjulang (1 = terbongkar penuh, 0 = terpasang). */
  function aloft(lot, build, up = null) {
    const n = lot.layers.length - 1; let top = lot.height;
    for (const p of lot.parts) if (p.layer) top = Math.max(top, p.top + Math.max(up?.[p.layer] ?? 0, p.lift * (1 - glide(part(build * (n + 0.9), (p.layer - 1) + p.order * 0.35, p.layer + 0.55 + p.order * 0.35)))));
    return part(top, lot.height, lot.open);
  }
  const hideLot = (lot) => { for (const p of lot.parts) show(p, false); };

  /* ---- posisi gulir menjadi bagian halaman ---- */
  function locate(s) { let i = 0; while (i < plan.length - 1 && s >= plan[i + 1].a) i++; const at = plan[i], next = plan[i + 1]; return { i, f: !next || s <= at.b ? 0 : part(s, at.b, next.a) }; }
  /** Seberapa jauh sebuah bagian dimasuki, dijalani, dan ditinggalkan. */
  function phase(j, s) { const at = plan[j], prev = plan[j - 1], next = plan[j + 1]; return { in: prev ? part(s, prev.b, at.a) : 1, pin: part(s, at.a, at.b), out: next ? part(s, at.b, next.a) : 0 }; }
  /** Kartu ke berapa yang sedang tampil di layar tegak. Kartu berhenti sejenak, lalu bergeser ke berikutnya. */
  const dealt = (pin, n) => { if (n < 2) return 0; const u = part(pin, DEAL[0], DEAL[1]) * (n - 1), k = Math.floor(u); return Math.min(n - 1, k + ease(part(u - k, 0.22, 0.78))); };
  const cam = {}, KEYS = ["x", "y", "z", "pitch", "night", "sx", "sy", "range", "half", "wall"];
  const blend = (out, A, B, e) => { for (const k of KEYS) out[k] = lerp(A[k], B[k], e); out.dist = Math.exp(lerp(Math.log(A.dist), Math.log(B.dist), e)); return out; };
  const from = {}, to = {}, rider = {}, built = (pin) => part(pin, 0.2, 0.76);

  function update(dt) {
    state.dt = dt; state.t += dt; const t = state.t;
    state.s += (state.goal - state.s) * (1 - Math.exp(-dt * 7)); if (Math.abs(state.goal - state.s) < 0.2) state.s = state.goal;
    state.px += (state.mx - state.px) * (1 - Math.exp(-dt * 3)); state.py += (state.my - state.py) * (1 - Math.exp(-dt * 3));
    state.intro = Math.min(1, state.intro + dt / 3);
    const s = state.s, { i, f } = locate(s), here = f > 0.5 ? i + 1 : i, now = plan[here], last = plan.length - 1, ABOUT = last - 1;
    state.now = here; state.spin += (state.spinTo - state.spin) * (1 - Math.exp(-dt * 7));
    state.vPress += (-state.press * 190 - state.vPress * 15) * dt; state.press += state.vPress * dt;

    /* kota di pembuka: kapling membuka dan menutup bergantian seperti gelombang */
    const city = tall ? CITY_TALL : CITY, a0 = phase(0, s).out, leave = part(a0, 0, 0.42), hero = leave < 1, end = phase(last, s), join = part(end.in, 0.5, 1) * 0.34 + end.pin * 0.66, final = !hero && end.in > 0.46;
    const sway = Math.sin(t * 0.21) * 0.025, cityTurn = city + sway + state.px * 0.05;
    if (hero) lots.forEach((lot) => {
      const [gx, gz] = lot.cell, late = (gx + (cols - 1) / 2) / cols * 0.45 + ((town.rows - 1) / 2 - gz) * 0.06, d = part(state.intro, late, late + 0.42), out = part(leave, (1 - late) * 0.3, 0.7 + (1 - late) * 0.3);
      const wave = ease(clamp(Math.sin(t * 0.55 - gx * 0.9 + gz * 1.1) * 2.1 - 1.05)) * part(state.intro, 0.85, 1) * (1 - part(leave, 0, 0.2));
      base(...turned(gx * STEP, gz * STEP, cityTurn), cityTurn, 1 - ease(out)); setLot(lot, d, d, wave * 0.32);
    });
    else if (final) lots.forEach((lot, n) => {
      const [gx, gz] = lot.cell, late = (Math.abs(gx) + (town.rows - 1) / 2 + gz) / (cols / 2 + town.rows) * 0.52, d = part(join, late, late + 0.34);
      if (d <= 0) return hideLot(lot);
      base(...turned(gx * STEP, gz * STEP, cityTurn), cityTurn); setLot(lot, part(d, 0, 0.55), part(d, 0.35, 1), n % 7 === -1 ? 1 : 0);
    });
    base(0, cityY, 0, cityTurn, 1); place(tray, hero ? ease(part(state.intro, 0, 0.2)) * (1 - ease(part(leave, 0.6, 1))) : ease(part(end.in, 0.4, 0.62)), 0);

    /* peti keahlian */
    const sk = phase(1, s), trayIn = part(sk.in, 0.42, 1), trayOut = part(sk.out, 0, 0.42);
    if (trayIn > 0 && trayOut < 1) {
      base(0, T + 0.5, 0, (tall ? 0.2 : 0.42) + sway + state.px * 0.06, 1 - ease(part(trayOut, 0.35, 1))); trayBase.copy(root);
      lifts.forEach((v, k) => { // kotak yang ditunjuk terangkat dan menengadah supaya tulisannya terbaca
        const e = (lifts[k] = v + ((state.lift === k ? 1 : 0) - v) * (1 - Math.exp(-dt * 8))), [x, z] = trays.spots[k];
        trayAt[k].compose(pos.set(x, 3.3 * e, z + 0.5 * e), quat.setFromAxisAngle(UP, -0.34 * e).multiply(turnQ.setFromAxisAngle(RIGHT, -0.55 * e)), size.setScalar(1)).multiply(back0.makeTranslation(-x, 0, -z)).premultiply(trayBase);
      });
      const n = trays.parts.length, M = lifts.length, turnOf = part(sk.pin, 0, DEAL[0]) + dealt(sk.pin, M); let box = 0, own = 0, was = -1;
      trays.parts.forEach((p, k) => {
        own = p.tray === was ? own + 1 : 0; was = p.tray; // di layar tegak isi tiap kotak turun ketika kartunya tiba
        const lid = p.lid ? box++ : -1, q = tall && lid < 0 ? part(turnOf - p.tray, Math.min(0.55, own * 0.09), Math.min(0.55, own * 0.09) + 0.4) : lid >= 0 ? part(trayIn, lid * 0.4 / M, 0.5 + lid * 0.4 / M) : part(trayIn * 0.45 + sk.pin * 0.8, 0.3 + (k / n) * 0.55, 0.5 + (k / n) * 0.55), g = ease(q);
        root.copy(trayAt[p.tray]); place(p, q <= 0 ? 0 : back(q), (1 - g) * 2.4, p.turn * (1 - g));
      });
    } else hideLot(trays);

    /* rel riwayat hidup: stasiun terpasang satu per satu, kereta mengikuti yang terakhir terpasang atau yang ditunjuk */
    const tl = TL > 0 ? phase(TL, s) : null, railIn = tl ? part(tl.in, 0.42, 1) : 0, railOut = tl ? part(tl.out, 0, 0.42) : 1;
    if (railIn > 0 && railOut < 1) {
      const M = rail.spots.length, u0 = dealt(tl.pin, M), done = tall ? part(railIn, 0.6, 1) * 0.35 + part(tl.pin, 0, DEAL[0]) * 0.65 + u0 : part(tl.pin, 0, 0.86) * M + part(railIn, 0.6, 1) * 0.35, reach = tall ? u0 : clamp(done - 0.7, 0, M - 1), goal = state.step >= 0 ? Math.min(state.step, reach) : reach, g = (tall ? ease : back)(part(railIn, 0, 0.75)) * (1 - ease(part(railOut, 0.35, 1)));
      state.ride += (goal - state.ride) * (1 - Math.exp(-dt * (state.step >= 0 ? 3.2 : 7)));
      const turn = (tall ? 0.14 : 0.24) + sway + state.px * 0.05; base(0, T + 0.72, 0, turn, Math.max(0.001, g));
      const near = Math.round(state.ride); hops.forEach((v, k) => { hops[k] = v + ((near === k && done > k + 0.8 ? 1 : 0) - v) * (1 - Math.exp(-dt * 8)); });
      for (const p of rail.parts) {
        if (p.step < 0) { place(p, 1, 0); continue; }
        const q = part(done - p.step, p.part * 0.13, p.part * 0.13 + 0.32); place(p, q <= 0 ? 0 : p.part ? back(q) : ease(q), (1 - glide(q)) * (p.part ? 3 : 0.8) + (p.part > 1 ? hops[p.step] * 0.34 : 0), p.turn * (1 - ease(q)));
      }
      const k0 = Math.floor(state.ride), u = lerp(rail.stops[k0], rail.stops[Math.min(M - 1, k0 + 1)], state.ride - k0), on = ease(part(done, 0.25, 0.6));
      for (const p of rail.train) { rail.at(u + p.gap + 0.9, rider); if (on < 0.01) { show(p, false); continue; } m.compose(pos.set(rider.x, 0.2 + (1 - on) * 2, rider.z), quat.setFromAxisAngle(UP, rider.ry), size.setScalar(on)).premultiply(root); commit(p); }
      rail.at(u + 1.5, rider); rail.smoke.forEach((p, k) => { const q = (t * 0.5 + k / 3) % 1, a = on * Math.sin(Math.min(1, q * 1.2) * Math.PI) * (0.5 + q * 0.7); if (a < 0.02) return show(p, false); m.compose(pos.set(rider.x - Math.cos(rider.ry) * q * 1.3, 1.95 + q * 1.5, rider.z + Math.sin(rider.ry) * q * 1.3), quat.identity(), size.setScalar(a)).premultiply(root); commit(p); });
    } else if (rail) hideLot({ parts: rail.every });

    /* peti piringan */
    const ix = phase(INDEX, s), crateIn = part(ix.in, 0.4, 0.95), crateOut = part(ix.out, 0.12, 0.48), crateOn = crateIn > 0 && crateOut < 1;
    if (crateOn) {
      const goal = state.peek >= 0 ? state.peek : (N - 1) * (1 - ease(part(ix.pin, 0.04, 0.9))); state.pick += (goal - state.pick) * (1 - Math.exp(-dt * 9));
      const g = back(part(crateIn, 0, 0.7)) * (1 - ease(crateOut)); base(0, T * (1 - g), 0, 0.36 + sway + state.px * 0.08, g); place(crate.box, 1, 0);
      crate.sleeves.forEach((p, k) => {
        const d = k - state.pick, b = ease(clamp(d + 1)), near = Math.max(0, 1 - Math.abs(d)), pull = k ? 0 : ease(part(ix.out, 0, 0.3)), rise = ease(part(crateIn, 0.3 + k / N * 0.4, 0.6 + k / N * 0.4));
        const slope = crate.lean(b), up = near * near * 4.3 + (1 - rise) * 1.5 + pull * 1.6; // naik sepanjang sampulnya sendiri, jadi tidak menembus sampul lain
        quat.setFromEuler(rot.set(slope, 0, 0)); m.compose(pos.set(0, crate.floor + 0.08 * Math.sin(Math.abs(slope)) + up * Math.cos(slope), crate.z(k) + up * Math.sin(slope)), quat, size.setScalar(Math.max(0.01, rise))).premultiply(root); commit(p);
      });
    } else { show(crate.box, false); crate.sleeves.forEach((p) => show(p, false)); }

    /* pemutar: satu piringan untuk tiap project, di tengah layar */
    const j = clamp(i < FIRST ? FIRST : i, FIRST, ABOUT), g0 = phase(FIRST, s).in, off = end.in, deckIn = ease(part(g0, 0.34, 0.62)) * (1 - ease(part(off, 0.3, 0.52))), k0 = i >= FIRST && i < ABOUT ? f : 0;
    const mid = k0 > 0.46, cur = i < FIRST ? FIRST : mid ? i + 1 : Math.min(i, ABOUT), ph = phase(cur, s), lot = lots[cur - FIRST];
    if (state.cur !== cur) { state.cur = cur; state.own = null; state.open = false; state.spinTo = 0; state.orbit = 0; } // tiap project mulai dari sisi depannya
    // lengan diklik: jarum menepi lebih dulu lalu piringan melambat; saat diputar lagi keduanya kembali
    state.rest = clamp(state.rest + (state.play ? -dt : dt) / 0.9); state.run += ((state.play ? 1 : 0) - state.run) * (1 - Math.exp(-dt * 2.6)); if (!state.play && state.run < 0.004) state.run = 0;
    if (deckIn > 0) { state.orbit += TURN * dt * state.run; state.whole += TURN * dt * state.run; }
    /* diklik: bangunan menyusul ke keadaan yang diminta berapa pun posisi gulirnya, lalu kembali mengikuti gulir setelah keduanya sama */
    const auto = built(ph.pin); if (state.own !== null) { const goal = state.open ? 0 : 1; state.own += clamp(goal - state.own, -dt / 1.1, dt / 1.1); if (state.own === goal && Math.abs(auto - goal) < 0.01) state.own = null; }
    const pile = lot.layers, down = pile.length - 1 - state.peel; let apart = 0; // disusuri: lapisan di atas "down" terangkat dengan jarak yang sama seperti saat dibongkar
    for (let k = 1; k < pile.length; k++) { const goal = k > down ? pile[k].lift - pile[Math.max(0, down)].lift : 0; raise[k] = (raise[k] ?? 0) + (goal - (raise[k] ?? 0)) * (1 - Math.exp(-dt * 6)); apart = Math.max(apart, raise[k]); }
    const grow = Math.min(part(ph.in, 0.6, 1), 1 - part(ph.out, 0, 0.4)), build = state.own ?? auto, theta = YAW + state.orbit + [0, 0.1, -0.1][cur % 3] + sway * 1.6 + state.px * 0.09 + state.spin + (1 - ease(part(ph.in, 0.55, 1))) * -1.5 + ease(part(ph.out, 0, 0.45)) * 1.1;
    if (!hero && !final) lots.forEach((l) => { if (l !== lot || g0 <= 0.6) hideLot(l); });
    if (!hero && !final && g0 > 0.6) { base(0, 0, 0, theta, 1 + state.press * 0.5, 1 - state.press); setLot(lot, grow, build, 0, raise); }
    state.grow = hero || final || g0 <= 0.6 ? 0 : grow; state.build = build; deck.color(state.paints.get(cur) ?? colors[cur - FIRST] ?? HOUSE);
    deck.update(dt, { size: hero ? 0 : deckIn, a: j - FIRST, b: Math.min(j - FIRST + 1, ABOUT - FIRST), flip: part(k0, 0.3, 0.68), drop: part(g0, 0.46, 0.74), needle: Math.min(part(cur === FIRST ? g0 : ph.in, 0.76, 1), 1 - part(ph.out, 0, 0.14), 1 - state.rest), lit: state.point, turn: theta - state.orbit + state.whole });

    /* mobil */
    const grid = hero || final, L = cols * STEP, wake = hero ? part(state.intro, 0.92, 1) * (1 - part(leave, 0, 0.1)) : part(join, 0.94, 1);
    cars.forEach((car, k) => {
      const right = k % 2, dir = right ? 1 : -1, lane = 4.7 + (right ? 0.62 : -0.62), v = (1.9 + (k % 3) * 0.5) * t * dir + k * 17.3, span = grid ? L : 14, x = (((v % span) + span) % span) - span / 2, edge = grid ? L / 2 : 5.9;
      const a = clamp((edge - Math.abs(x)) / 1.1) * (grid ? wake : k < 2 && ph.pin > 0.6 ? part(ph.pin, 0.78, 0.9) * (1 - part(ph.out, 0, 0.1)) * part(build, 0.9, 1) : 0);
      if (a <= 0.01) return show(car, false);
      if (grid) base(0, cityY, 0, cityTurn); else base(0, 0, 0, theta);
      m.compose(pos.set(x, 0.02, grid ? (k % town.rows - (town.rows - 1) / 2) * STEP + lane : lane), quat.setFromAxisAngle(UP, right ? Math.PI : 0), size.setScalar(a)).premultiply(root); commit(car);
    });

    /* kamera: selalu lurus dari depan, benda di tengah */
    const pose = (n, out) => { const p = plan[n], open = n < FIRST || n > ABOUT ? 0 : aloft(lots[n - FIRST], n === cur ? build : built(phase(n, s).pin), n === cur ? raise : null); return blend(out, p.shut, p.wide, open); };
    pose(i, from); const zoom = i === 0 ? part(f, 0.3, 0.95) : i === ABOUT ? part(f, 0.18, 0.62) : f; if (plan[i + 1]) blend(cam, from, pose(i + 1, to), glide(zoom)); else Object.assign(cam, from);
    if (k0 > 0.16 && k0 < 0.84) blend(cam, cam, plan[i].flip, ease(Math.min(part(k0, 0.16, 0.42), 1 - part(k0, 0.6, 0.84)))); // mundur selagi piringan dibalik
    const pitch = clamp(cam.pitch - state.py * 0.025 + (1 - ease(state.intro)) * 0.12, 0.1, 1.3), dist = cam.dist * (1.02 + (1 - ease(state.intro)) * 0.25);
    camera.position.set(cam.x, cam.y + Math.sin(pitch) * dist, cam.z + Math.cos(pitch) * dist); camera.lookAt(cam.x, cam.y, cam.z);
    camera.near = Math.max(1, dist * 0.3); camera.far = dist * 5 + 120; camera.setViewOffset(W, H, -cam.sx * W, cam.sy * H, W, H); camera.updateMatrixWorld();

    /* cahaya */
    const night = ease(part(cam.night, 0.2, 1)); U.uNight.value = night; town.halo.visible = night > 0.01; town.halo.material.opacity = night * 0.85;
    stage.update({ A: plan[i], B: plan[i + 1] ?? plan[i], mix: ease(part(f, 0.15, 0.85)), t, night, half: cam.half, aspect: W / H, late: part(s, plan[FIRST].a, plan[ABOUT].b), wallZ: cam.wall });
    onTick?.({ plan, s, tall, H, W, stop: now, index: here, night, grid: hero || join > 0.95, wide: (1 - build) * (cur === here ? grow : 0), open: now.kind === "project" || now.kind === "about" ? Math.max(1 - build, clamp(apart / 1.2)) * (cur === here ? grow : 0) : 0, apart: state.peel > 0 || (state.own !== null ? state.open : build < 0.5), build, lot: cur === here ? lot : null, pick: Math.round(state.pick), crate: here === INDEX, step: here === TL ? Math.round(state.ride) : -1, card: tall ? dealt(phase(here, s).pin, now.cards) : 0, flick: state.pick, at });
    post.render(scene, camera, { bloom: lerp(0.03, 0.2, night), focus: dist, range: cam.range, night, heart: V.set(0.5 + cam.sx, 0.5 + cam.sy, 0) });
  }
  const spot = [0, 0, 0], turned = (x, z, a) => { spot[0] = x * Math.cos(a) + z * Math.sin(a); spot[1] = cityY; spot[2] = z * Math.cos(a) - x * Math.sin(a); return spot; };
  /** Titik di layar untuk ujung kanan sebuah lapisan bangunan. */
  const tip = { x: 0, y: 0 }, at = (lot, k, amount) => { const l = lot.layers[k]; V.set(7.2, l.y + Math.max(l.lift * amount, raise[k] ?? 0), 1).project(camera); tip.x = (V.x + 1) / 2 * W; tip.y = (1 - V.y) / 2 * H; return tip; };

  /* ---- menunjuk benda ---- */
  const ray = new THREE.Raycaster(), box = new THREE.Box3(), hit = new THREE.Vector3(), inv = new THREE.Matrix4(), local = new THREE.Ray(), mouse = new THREE.Vector2();
  function aim(x, y) { ray.setFromCamera(mouse.set((x / W) * 2 - 1, 1 - (y / H) * 2), camera); }
  const bySleeve = (x, y) => { aim(x, y); let best = -1, d = 1e9; crate.sleeves.forEach((p, k) => { if (!p.seen) return; local.copy(ray.ray).applyMatrix4(inv.copy(p.m).invert()); box.min.set(p.box[0], p.box[1], p.box[2]); box.max.set(p.box[3], p.box[4], p.box[5]); if (local.intersectBox(box, hit)) { const q = hit.applyMatrix4(p.m).distanceTo(camera.position); if (q < d) { d = q; best = k; } } }); return best; };
  /** Menembakkan sinar ke kotak [x0, y0, z0, x1, y1, z1] di ruang sebuah matriks; hasilnya jarak atau null. */
  const shoot = (m, b) => { local.copy(ray.ray).applyMatrix4(inv.copy(m).invert()); box.min.set(b[0], b[1], b[2]); box.max.set(b[3], b[4], b[5]); return local.intersectBox(box, hit) ? hit.applyMatrix4(m).distanceTo(camera.position) : null; };
  const WORLD = new THREE.Matrix4();
  function pick(x, y) {
    const { i, f } = locate(state.s), kind = plan[i].kind;
    if (state.grow > 0.5) { // miniatur bisa disentuh selama tampak, juga ketika belum selesai tersusun
      const lot = lots[state.cur - FIRST]; aim(x, y);
      const near = (list) => list.reduce((a, d) => (d !== null && d < a ? d : a), Infinity), arm = near([shoot(deck.arm.matrixWorld, deck.grips[0]), shoot(deck.root.matrixWorld, deck.grips[1])]);
      if (arm < near([shoot(WORLD, [-6, T, -6, 6, lerp(lot.open, lot.height, state.build), 6])])) { V.set(0, 0.9, 4.4).applyMatrix4(deck.arm.matrixWorld).project(camera); return { kind: "arm", x: (V.x + 1) / 2 * W, y: (1 - V.y) / 2 * H }; }
      return shoot(WORLD, [-7, T, -7, 7, lerp(lot.open, lot.height, state.build) + 0.5, 7]) !== null || shoot(WORLD, [-DECK.r, T, -DECK.r, DECK.r + 1.8, T + 2.4, DECK.r]) !== null ? { kind: "lot" } : null;
    }
    if (kind === "skills" && f < 0.3) {
      aim(x, y); let best = null, d = 1e9;
      trays.spots.forEach(([X, Z], k) => { const b = [X - 2.75, -0.5, Z - 2.6, X + 2.75, 0.6, Z + 2.6]; for (const m of [trayAt[k], trayBase]) { const q = shoot(m, b); if (q !== null && q < d) { d = q; best = k; } } });
      return best === null ? null : { kind: "tray", n: best };
    }
    if (kind === "timeline" && f < 0.3) {
      aim(x, y); let best = null, d = 1e9; const M = rail.parts[0].m; if (!M) return null;
      rail.spots.forEach(([X, Z], n) => { const q = shoot(M, [X - 2.4, 0, Z - 1.8, X + 2.4, 4.6, Z + 4.4]); if (q !== null && q < d) { d = q; best = n; } });
      const b = rail.parts[0].box; return best !== null ? { kind: "station", n: best } : shoot(M, b) !== null ? { kind: "rail" } : null;
    }
    if (kind === "index" && f < 0.1) { const k = bySleeve(x, y); return k >= 0 ? { kind: "sleeve", id: lots[k].id, n: k } : crate.box.m && shoot(crate.box.m, crate.box.box) !== null ? { kind: "crate" } : null; }
    if (!((kind === "hero" && f < 0.1) || kind === "contact")) return null;
    aim(x, y); const turn = (tall ? CITY_TALL : CITY) + Math.sin(state.t * 0.21) * 0.025 + state.px * 0.05; root.makeRotationY(turn).setPosition(0, cityY, 0); local.copy(ray.ray).applyMatrix4(inv.copy(root).invert()); let best = null, d = 1e9;
    for (const l of lots) { const X = l.cell[0] * STEP, Z = l.cell[1] * STEP; box.min.set(X - 5.8, 0, Z - 5.8); box.max.set(X + 5.8, Math.max(1.5, l.height * 0.8), Z + 3); if (local.intersectBox(box, hit)) { const q = hit.distanceTo(local.origin); if (q < d) { d = q; best = l; } } }
    if (!best) { const [w, h] = town.size; return shoot(root, [-w / 2, -2, -h / 2, w / 2, 0.6, h / 2]) !== null ? { kind: "board" } : null; }
    V.set(best.cell[0] * STEP, best.height + 0.6, best.cell[1] * STEP).applyMatrix4(root).project(camera);
    return { kind: "city", id: best.id, x: (V.x + 1) / 2 * W, y: (1 - V.y) / 2 * H };
  }
  /** Untuk pemeriksaan: seberapa jauh benda yang tampak keluar dari layar, dalam piksel. */
  function overflow() {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const put = () => { V.project(camera); const X = (V.x + 1) / 2 * W, Y = (1 - V.y) / 2 * H; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); };
    for (const p of [...lots.flatMap((l) => l.parts), ...trays.parts, ...cars, tray, crate.box, ...crate.sleeves, ...(rail?.every ?? [])]) if (p.seen && p.m) for (let c = 0; c < 8; c++) { V.set(p.box[c & 1 ? 3 : 0], p.box[c & 2 ? 4 : 1], p.box[c & 4 ? 5 : 2]).applyMatrix4(p.m); put(); }
    if (deck.root.visible) { deck.root.updateMatrixWorld(true); for (const [x, y, z] of drum(DECK.r, T).concat([[DECK.r + 1.75, T + 2, -5.4]])) { V.set(x, y, z).applyMatrix4(deck.root.matrixWorld); put(); } if (deck.disc.visible) for (const [x, , z] of drum(DECK.vinyl, 0)) { V.set(x, 0, z).applyMatrix4(deck.disc.matrixWorld); put(); } }
    return { left: x0, right: W - x1, top: y0, bottom: H - y1, mid: (x0 + x1) / 2 - W / 2 };
  }

  /** Untuk pemeriksaan: sedalam apa sampul menembus papan peti (0 = tidak ada yang tembus). */
  function clash() {
    let worst = 0, who = -1; if (!crate.box.seen) return { worst, who };
    inv.copy(crate.box.m).invert(); const M = new THREE.Matrix4();
    crate.sleeves.forEach((p, k) => { if (!p.seen) return; M.copy(inv).multiply(p.m); const b = p.box;
      for (let u = 0; u <= 12; u++) for (let v = 0; v <= 45; v++) for (const z of [b[2], b[5]]) { V.set(lerp(b[0], b[3], u / 12), lerp(b[1], b[4], v / 45), z).applyMatrix4(M);
        for (const q of crate.solids) { const deep = Math.min(V.x - q[0], q[3] - V.x, V.y - q[1], q[4] - V.y, V.z - q[2], q[5] - V.z); if (deep > worst) { worst = deep; who = k; } } } });
    return { worst: +worst.toFixed(3), who };
  }

  /* ---- putaran gambar dengan penyesuaian mutu ---- */
  const clock = new THREE.Timer(); clock.connect(document); let slow = 0, frames = 0, running = false;
  const steps = [() => { ratio = 0.8; resize(); }, () => { post.lens = false; }, () => { ratio = 0.62; resize(); }, () => { post.ao = false; stage.sun.shadow.mapSize.setScalar(1024); stage.sun.shadow.map?.dispose(); stage.sun.shadow.map = null; }];
  function loop() { clock.update(); const raw = clock.getDelta(); state.goal = scrollY; update(Math.min(0.05, raw)); if (++frames > 40) { slow = lerp(slow, raw > 0.026 ? 1 : 0, 0.03); if (slow > 0.7 && steps.length) { steps.shift()(); slow = 0; frames = 0; } } }
  addEventListener("resize", () => { if (running) measure(); });
  addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { state.mx = (e.clientX / innerWidth) * 2 - 1; state.my = (e.clientY / innerHeight) * 2 - 1; } }, { passive: true });
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); renderer.setAnimationLoop(null); canvas.dispatchEvent(new CustomEvent("putus")); });

  await post.prepare(scene, camera);
  measure(); state.goal = state.s = scrollY; if (scrollY > 10) state.intro = 0.999;
  return {
    renderer, camera, state, town, post, stage, deck, measure, pick, overflow, clash, steps, quality: () => ratio,
    /** Lompatan jauh: berangkat dari dekat tujuan supaya tidak memutar semua project. */
    jump(y) { if (Math.abs(y - state.s) > H * 3) state.s = y - Math.sign(y - state.s) * H * 0.9; },
    /** Membongkar bila sedang terpasang, merakit bila sedang terurai, di posisi gulir mana pun. */
    toggle() { state.open = state.own !== null ? !state.open : state.build > 0.5; state.own ??= state.build; return state.open; }, tap() { state.vPress += 1.1; },
    /** Lengan pemutar: menghentikan atau memutar piringan. Pilihannya berlaku di semua project. */
    needle() { state.play = !state.play; return state.play; }, point(on) { state.point = on; },
    spin(d) { state.spinTo = clamp(state.spinTo + d, -2.6, 2.6); }, peek(n) { state.peek = n; }, lift(n) { state.lift = n; }, step(n) { state.step = n; },
    /** Mengangkat n lapisan teratas bangunan yang sedang tampil; 0 = terpasang semua. */
    peel(n) { state.peel = n; if (n && (state.own !== null || state.build < 0.5)) { state.own ??= state.build; state.open = false; } }, layers: (n) => lots[n].layers.length - 1,
    /** Gambar yang menyusul; perubahan dikirim ke kartu grafis lewat refresh() supaya tidak tersendat berkali-kali. */
    fill: (id, im) => atlas.fill(id, im), refresh() { atlas.texture.needsUpdate = true; },
    /** Warna pemutar untuk benda yang sedang tampil; null = kembali ke warna asli project. */
    paint(hex) { if (hex) state.paints.set(state.cur, hex); else state.paints.delete(state.cur); }, painted: () => state.paints.get(state.cur) ?? null, colors,
    start() { running = true; measure(); clock.reset(); renderer.setAnimationLoop(loop); }, stop() { running = false; renderer.setAnimationLoop(null); },
    /** Menyiapkan semua bahan, termasuk cahaya malam dan pemutar, supaya tidak tersendat saat pertama terlihat. */
    warm() { state.goal = state.s; update(0); deck.update(0, { size: 1, a: 0, b: 1, flip: 0, drop: 1, needle: 0, turn: 0 }); town.halo.visible = true; post.render(scene, camera, { bloom: 0.1, focus: 60, range: 20, night: 0.5, heart: V.set(0.5, 0.5, 0) }); update(0); },
  };
}
