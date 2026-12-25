import { kitOf } from "../shared/kits.js";
import { C, LEFT, FACE, poly, roundRect } from "./kit.js";

const G = 0.1;

/** Alun-alun: nama DAFFA dari balok, air mancur, dan derek yang masih bekerja. */
export function plaza(L, A, { word }) {
  L.ground("#eee3cd", [[-4.5, -4.3, 2.2, 2.4], [4.6, -4.3, 2, 2.4]]);
  L.part({ drop: 4 }, (g) => g.slab(0, G, -0.2, 10, 0.3, 2.2, 0.3, C.slate).slab(0, 0.38, -0.2, 9.5, 0.2, 1.8, 0.25, C.light));
  const hue = [C.red, C.yellow, C.blue, C.coral, C.teal], n = word.length, w = Math.min(1.75, 9 / n);
  [...word].forEach((t, k) => L.part({ at: [(k - (n - 1) / 2) * w, 0.58, -0.2], drop: 7 + k * 0.6, turn: 0.5, plan: false }, (g) => { const c = hue[k % 5]; g.box(0, 0, 0, w - 0.14, 2.1, 1.1, c, { b: 0.14 }).pic(0, 1.05, 0.556, w - 0.5, 1.7, A.sign(t, c, k % 5 === 1 ? "#27303d" : "#fffaf0", (w - 0.5) / 1.7, { size: 1.05 }), { night: 0.7 }); if (!k) g.pic(-w / 2 + 0.064, 1.05, 0, 0.7, 1.7, A.sign(" ", c, c, 0.4), { ry: LEFT }); }));
  L.part({ drop: 5 }, (g) => g.cyl(-2.2, G, -3.9, 1.5, 0.45, C.light, { seg: 40 }).cyl(-2.2, 0.5, -3.9, 1.3, 0.07, "#69bfe6", { seg: 40, rough: 0.12 }).cyl(-2.2, 0.5, -3.9, 0.2, 0.9, C.light).cyl(-2.2, 1.35, -3.9, 0.7, 0.14, C.light));
  for (let k = 0; k < 3; k++) L.part({ at: [-2.2, 1.45, -3.9], drop: 4, plan: false, live: (o, t) => { const q = (t * 0.7 + k / 3) % 1; o.s *= 0.5 + q * 0.7; o.y += 0.55 * Math.sin(q * Math.PI); } }, (g) => g.tor(0, 0, 0, 0.5, 0.09, "#a9def4", { rx: Math.PI / 2, rough: 0.1 }));
  L.part({ drop: 7 }, (g) => { const Y = C.orange; g.box(2.4, G, -3.8, 1.7, 0.4, 1.7, C.slate); for (let k = 0; k < 9; k++) { g.box(2.4, 0.5 + k * 0.85, -3.8, 0.62, 0.07, 0.62, Y, { b: 0.01 }); for (const s of [-1, 1]) g.box(2.4 + s * 0.27, 0.5 + k * 0.85, -3.8 + 0.27, 0.08, 0.86, 0.08, Y, { b: 0.01 }).box(2.4 + s * 0.27, 0.5 + k * 0.85, -3.8 - 0.27, 0.08, 0.86, 0.08, Y, { b: 0.01 }).box(2.4, 0.5 + k * 0.85, -3.8 + s * 0.27, 0.05, 0.96, 0.05, Y, { b: 0.01, rz: k % 2 ? 0.55 : -0.55, rx: 0 }); } });
  const swing = (t) => 0.9 + 0.75 * Math.sin(t * 0.32);
  L.part({ at: [2.4, 8.1, -3.8], drop: 7, plan: false, live: (o, t) => { o.ry += swing(t); } }, (g) => { const Y = C.orange; g.box(0, 0, 0, 0.9, 0.9, 0.9, Y, { b: 0.06 }).box(0.3, 0.2, 0.46, 0.5, 0.5, 0.1, C.glass, { rough: 0.15, night: 1.4 }).box(-3.4, 0.85, 0, 7, 0.12, 0.42, Y, { b: 0.02 }).box(1.5, 0.85, 0, 2.4, 0.12, 0.42, Y, { b: 0.02 }).box(2.2, 0.25, 0, 0.9, 0.7, 0.7, C.slate).box(0, 0.9, 0, 0.12, 1.3, 0.12, Y); for (let k = 0; k < 8; k++) g.box(-0.7 - k * 0.78, 0.95, 0, 0.05, 0.42, 0.05, Y, { b: 0.01, rz: k % 2 ? 0.6 : -0.6 }); g.box(-3.4, 1.28, 0, 6.6, 0.06, 0.06, Y, { b: 0.01 }).box(-4.9, 0.7, 0, 0.5, 0.16, 0.5, C.ink); });
  L.part({ at: [2.4, 8.1, -3.8], drop: 7, plan: false, live: (o, t) => { o.ry += swing(t); o.y -= 1.2 + 1.1 * Math.sin(t * 0.5); } }, (g) => g.box(-4.9, -1.9, 0, 0.035, 2.7, 0.035, C.ink, { b: 0.005 }).box(-4.9, -2.1, 0, 0.16, 0.24, 0.16, C.ink).box(-4.9, -2.75, 0, 1.3, 0.62, 1, C.coral, { b: 0.06 }).box(-4.9, -2.76, 0, 0.1, 0.66, 1.02, C.white, { b: 0.01 }));
  L.trim([-5.3, 5.3], [[-4.9, -4.8, 1.25], [-4, -3.8, 0.95, 3], [5, -4.9, 1.2, 1], [4.4, -4, 0.9]]);
  L.part({ drop: 4 }, (g) => g.man(-3.4, 1.7, C.orange, { y: G, ry: 0.4, hair: C.yellow }).man(-2.6, 1.9, C.navy, { y: G, ry: -0.7, hair: C.white }).man(2.6, 1.8, C.rose, { y: G, ry: -0.4 }).box(0.2, G, 1.75, 1, 0.5, 0.7, C.wood).box(0.9, G, 1.9, 0.5, 0.3, 0.5, C.oak));
}

/** Rumah Daffa: meja kerja terlihat dari sisi yang terbuka, topi wisuda di atap. */
export function home(L, A) {
  const photo = A.has("foto") ? A.shot("foto", undefined, 420) : null;
  L.ground("#a7cf7f", [], C.lime);
  L.part({ drop: 3 }, (g) => { for (let k = 0; k < 5; k++) g.slab(0.3, 0.09, 2.1 - k * 0.72, 1, 0.07, 0.56, 0.2, C.pave); for (let k = 0; k < 10; k++) g.box(-5.4, G, 1.9 - k * 0.78, 0.09, 0.75, 0.3, C.white, { b: 0.03 }); g.box(-5.4, 0.42, -1.6, 0.06, 0.1, 7.4, C.white, { b: 0.02 }); });
  L.part({ drop: 5 }, (g) => g.box(0.5, G, -3.2, 6.8, 0.3, 4.4, C.slate).box(0.5, 0.38, -3.2, 6.5, 0.08, 4.1, C.wood).box(0.5, 0.42, -5.15, 6.4, 2.9, 0.2, C.cream).box(3.62, 0.42, -3.2, 0.2, 2.9, 4, C.cream).box(-2.62, 0.42, -3.2, 0.2, 0.5, 4, C.coral));
  L.part({ drop: 5 }, (g) => { g.box(2.35, 0.42, -1.2, 2.6, 2.9, 0.2, C.coral).door(1.75, 0.42, -1.12, 0.95, 1.8, C.navy).win(2.95, 1.1, -1.12, 0.85, 1.05); for (const [x, z] of [[-2.6, -1.2], [-2.6, -5.1], [1.05, -1.2]]) g.box(x, 0.42, z, 0.26, 2.9, 0.26, C.white); });
  L.part({ drop: 4 }, (g) => { g.box(-1, 1.18, -4.4, 2.8, 0.12, 1.1, C.oak); for (const x of [-2.25, 0.25]) g.box(x, 0.45, -4.4, 0.12, 0.75, 0.9, C.brown); g.panel(-1.3, 1.45, -4.65, 1.4, 0.85, 0.08, 0.06, C.ink).box(-1.3, 1.92, -4.6, 1.26, 0.7, 0.02, "#8fe0ff", { glow: 0.7, night: 1.8, b: 0.005 }).box(-1.3, 1.52, -4.6, 1.26, 0.35, 0.02, "#ffd257", { glow: 0.5, night: 1.4, b: 0.005 }).panel(0, 1.45, -4.6, 0.8, 0.7, 0.08, 0.05, C.ink, { ry: -0.3 }).box(-1.3, 1.29, -4.15, 1, 0.05, 0.34, C.white); g.at(-1.1, 0.45, -3.3, Math.PI, (q) => q.box(0, 0.4, 0, 0.72, 0.14, 0.7, C.teal, { b: 0.05 }).box(0, 0.5, -0.34, 0.72, 0.9, 0.12, C.teal, { b: 0.05 }).cyl(0, 0, 0, 0.32, 0.07, C.slate).cyl(0, 0.05, 0, 0.06, 0.4, C.slate)).man(-1.1, -3.35, C.navy, { y: 0.98, ry: Math.PI, s: 1.05 }); for (let r = 0; r < 3; r++) { g.box(3.35, 0.95 + r * 0.72, -3.4, 0.4, 0.07, 2.2, C.oak); for (let k = 0; k < 9; k++) g.box(3.34, 1.02 + r * 0.72, -4.3 + k * 0.2, 0.3, 0.4 + ((k + r) % 3) * 0.07, 0.16, [C.red, C.sky, C.yellow, C.white, C.teal][(k * 2 + r) % 5], { b: 0.015 }); } });
  L.part({ at: [0.5, 3.35, -3.2], drop: 8, plan: false }, (g) => g.gable(0, 0, 0, 7.4, 2.1, 5.2, C.navy, { fill: C.cream, inset: 0.9, t: 0.22 }).box(1.9, 1.1, -0.9, 0.7, 1.7, 0.7, C.coral).box(1.9, 2.75, -0.9, 0.86, 0.16, 0.86, C.white));
  for (let k = 0; k < 3; k++) L.part({ at: [2.4, 6.3, -4.1], drop: 3, plan: false, live: (o, t) => { const q = (t * 0.22 + k / 3) % 1; o.y += q * 2.2; o.x += Math.sin(q * 5 + k) * 0.25 * q; o.s *= Math.sin(Math.min(1, q * 1.15) * Math.PI) * 0.9 + 0.02; } }, (g) => g.ball(0, 0, 0, 0.36, C.white, { seg: 14, rough: 1 }));
  L.part({ at: [-1.2, 5.2, -2.6], drop: 7, turn: 2, plan: false }, (g) => g.at(0, 0, 0, 0.5, (q) => q.cyl(0, 0, 0, 0.72, 0.5, C.ink, { r2: 0.8 }).box(0, 0.5, 0, 2.1, 0.12, 2.1, C.ink, { b: 0.04 }).ball(0, 0.64, 0, 0.09, C.gold, { metal: 0.5 }).box(0.5, 0.63, 0.5, 1.35, 0.04, 0.05, C.gold, { ry: -0.78, b: 0.01 }).cyl(1, 0.1, 1, 0.07, 0.55, C.gold, { seg: 10 }), 0.12, -0.12));
  if (photo) L.part({ drop: 5 }, (g) => g.board(3.5, 1.35, 2.7, photo, { color: C.yellow, y: 0.35 }));
  L.part({ drop: 4 }, (g) => g.cyl(-1.2, G, 1.9, 0.07, 1.1, C.oak, { seg: 10 }).box(-1.2, 1.15, 1.9, 0.75, 0.5, 0.5, C.red, { b: 0.08 }).box(-0.8, 1.35, 1.9, 0.05, 0.45, 0.14, C.yellow, { b: 0.01 }).tree(-4.4, -4.6, 1.5).tree(-4.2, -1, 1.15, 2).tree(4.9, -4.6, 1.3, 1).bush(-3.6, 1.2, 1).bush(-2.9, 1.7, 0.8, C.pine).bush(4.9, -0.8, 1, C.rose));
  L.trim([-5.3, 1.5], []);
}

/** Kantor pos: pintu masuk semua kontak. */
export function post(L, A) {
  L.ground("#e9e2d6", [[-4.7, -4.4, 1.8, 2.4], [4.8, -4.4, 1.7, 2.4]]);
  L.part({ drop: 5 }, (g) => { g.box(0.4, G, -3.1, 7, 0.4, 4.6, C.slate).box(0.4, 0.48, -3.2, 6.6, 3, 4.2, C.red, { b: 0.08 }).door(0.4, 0.5, -1.1, 1.3, 2, C.navy); g.wins(-1.8, 1.1, -1.12, 2, 1, 1.2, 1, 0.85, 1.4, { seed: 1 }).wins(2.6, 1.1, -1.12, 2, 1, 1.2, 1, 0.85, 1.4, { seed: 2 }).wins(-2.92, 1.1, -3.2, 3, 1, 1.25, 1, 0.85, 1.4, { ry: LEFT, seed: 4 }); });
  L.part({ drop: 6 }, (g) => g.box(0.4, 3.45, -3.2, 7, 0.24, 4.6, C.white).awning(0.4, 2.95, -1.15, 6.4, 1.1, C.white, C.yellow, { n: 14 }));
  L.part({ drop: 7 }, (g) => g.box(0.4, 3.68, -3.3, 4.8, 1.9, 3.4, C.red, { b: 0.08 }).box(0.4, 5.55, -3.3, 5.2, 0.24, 3.8, C.white).ext(roundRect(2.5, 1.5, 0.12), 0.4, 4.62, -1.52, 0.18, C.white, { b: 0.04 }).ext(poly([[-1.25, 0.72], [0, -0.22], [1.25, 0.72], [1.25, 0.6], [0, -0.38], [-1.25, 0.6]]), 0.4, 4.62, -1.41, 0.06, C.navy, { b: 0.01 }));
  L.part({ at: [2.2, 5.7, -4], drop: 7, plan: false, live: (o, t) => { o.ry += 0.12 * Math.sin(t * 2.4); } }, (g) => g.cyl(0, 0, 0, 0.05, 2.2, C.light, { seg: 10 }).box(0.7, 1.35, 0, 1.3, 0.4, 0.05, C.red, { b: 0.01 }).box(0.7, 0.95, 0, 1.3, 0.4, 0.05, C.white, { b: 0.01 }));
  L.part({ drop: 6, turn: 0.8 }, (g) => g.at(-3.7, G, 0.9, FACE, (q) => q.cyl(0, 0, 0, 0.85, 0.3, C.ink).cyl(0, 0.28, 0, 0.72, 2.3, C.red).cyl(0, 2.55, 0, 0.84, 0.2, C.red).dome(0, 2.72, 0, 0.74, C.red, { sy: 0.45 }).box(0, 1.9, 0.68, 0.9, 0.16, 0.12, C.ink, { b: 0.03 }).panel(0, 0.9, 0.7, 0.8, 0.7, 0.08, 0.05, C.white)));
  for (let k = 0; k < 4; k++) L.part({ at: [-3.7, 3.1, 0.9], drop: 3, plan: false, live: (o, t) => { const q = (t * 0.2 + k / 4) % 1, a = q * Math.PI; o.x += 5.4 * (1 - q); o.y += 2.9 * Math.sin(a) * (1 - q * 0.35) - q * 0.95; o.z += 0.45 * q - 2.5 * (1 - q); o.rz += (1 - q) * 0.9; o.s *= Math.min(1, q * 9, (1 - q) * 9); } }, (g) => g.box(0, 0, 0, 0.9, 0.58, 0.06, [C.white, C.cream, C.sky, C.pink][k], { b: 0.01 }).box(0, 0.24, 0.035, 0.18, 0.16, 0.02, C.red, { b: 0.004 }));
  L.trim([-1.4, 5.3], [[-4.9, -4.9, 1.2], [-4.3, -3.7, 0.95, 1], [4.9, -4.9, 1.2, 3], [5, -3.8, 0.9]]);
  L.part({ drop: 4 }, (g) => g.car(3.4, G, 1.3, C.yellow, { van: true, ry: 0.25 }).man(1.7, 0.6, C.orange, { y: G, ry: -0.4, hair: C.red }).man(-2.2, 1.6, C.teal, { y: G, ry: -1.2, hair: C.brown }));
}

/** Taman kecil pengisi kapling yang belum terpakai. */
export function park(L) {
  L.ground("#a9d182", [], C.lime);
  L.part({ drop: 4 }, (g) => { for (let k = 0; k < 6; k++) g.slab(-3.6 + k * 1.45, G, 1.2 - Math.sin(k * 0.8) * 1.6, 1.1, 0.07, 0.8, 0.25, C.pave, { ry: 0.3 * k }); g.cyl(1.6, G, -3.2, 2.1, 0.2, C.light, { seg: 40 }).cyl(1.6, 0.26, -3.2, 1.9, 0.06, "#69bfe6", { seg: 40, rough: 0.12 }); });
  L.part({ drop: 5 }, (g) => g.tree(-4.3, -4.2, 1.6).tree(-2.4, -4.6, 1.3, 3).tree(-4.4, -1.6, 1.2, 2).tree(4.7, -4.6, 1.5, 1).tree(4.8, -1.4, 1.2).bush(-1.2, -2.6, 1.1).bush(3.9, 0.6, 1, C.pine));
  L.part({ drop: 4 }, (g) => { g.box(-0.4, G, 0.4, 2, 0.12, 0.6, C.wood).box(-0.4, 0.5, 0.4, 2, 0.12, 0.6, C.wood).box(-0.4, 0.62, 0.14, 2, 0.6, 0.1, C.wood); for (const x of [-1.2, 0.4]) g.box(x, G, 0.4, 0.12, 0.45, 0.5, C.slate); g.man(-0.7, 0.45, C.coral, { y: 0.5 }).man(2.2, 1.6, C.teal, { y: G, ry: -0.6, hair: C.brown }); });
  L.trim([-5.2, 5.2], []);
}

/** Peti bahan: satu kotak kit untuk tiap bidang keahlian. Tiap keping diberi nomor kotaknya (tray) supaya kotak bisa diangkat utuh. */
export function trays(L, A, { skills }) {
  const n = skills.length, cols = Math.max(1, Math.ceil(n / 2)), kits = skills.map((s) => kitOf(s.title)), hue = [C.sky, C.coral, C.yellow, C.lime, C.mint, C.orange];
  const spots = skills.map((_, k) => [(Math.floor(k / 2) - (cols - 1) / 2) * 5.9, n === 1 ? 0 : k % 2 ? 2.4 : -3.3]), own = [];
  const mark = (k) => { while (own.length < L.parts.length) own.push(k); };
  spots.forEach(([x, z], k) => { L.part({ drop: 3 + k, turn: 0.3, plan: false }, (g) => g.at(x, -0.5, z, 0, (q) => { q.slab(0, 0, 0, 5.5, 0.24, 5.2, 0.3, hue[k % 6]); q.box(0, 0.1, 2.5, 5.4, 0.9, 0.2, hue[k % 6]).box(0, 0.1, -2.5, 5.4, 0.9, 0.2, hue[k % 6]).box(-2.65, 0.1, 0, 0.2, 0.9, 5, hue[k % 6]).box(2.65, 0.1, 0, 0.2, 0.9, 5, hue[k % 6]).box(0, 0.22, 0, 5.1, 0.06, 4.8, C.white); q.pic(0, 0.55, 2.606, 4.6, 0.72, A.sign(skills[k]?.title ?? "", hue[k % 6], "#27303d", 6.4, { size: 0.74 })); })); mark(k); });
  const inside = (k, x, y, z) => [spots[k][0] + x, -0.2 + y, spots[k][1] + z];
  const FILL = {
    // web: jendela peramban
    web(K) {
      [[-1, 0, C.blue, 0.2], [1.1, -0.5, C.white, -0.25], [0.2, 0.9, C.coral, 0.1]].forEach(([x, z, c, r], n) => L.part({ at: inside(K, x, 0, z), drop: 5 + n, turn: 1.4, plan: false }, (g) => g.at(0, 0, 0, FACE + r, (q) => { q.panel(0, 0, 0, 2.4, 1.75, 0.26, 0.14, c, { b: 0.05 }).panel(0, 0.1, 0.12, 2.2, 1.2, 0.08, 0.06, C.cream); for (let d = 0; d < 3; d++) q.ball(-0.95 + d * 0.2, 1.52, 0.14, 0.06, [C.red, C.yellow, C.lime][d], { seg: 8 }); q.box(-0.5, 0.3, 0.17, 0.8, 0.8, 0.05, [C.sky, C.yellow, C.teal][n], { b: 0.02 }); for (let d = 0; d < 3; d++) q.box(0.55, 0.92 - d * 0.28, 0.17, [0.8, 0.8, 0.5][d], 0.13, 0.05, C.slate, { b: 0.02 }); })));
      L.part({ at: inside(K, -1.6, 0, 1.6), drop: 6, plan: false }, (g) => { for (let k = 0; k < 3; k++) g.box(k * 0.75, 0, (k % 2) * 0.2, 0.66, 0.34, 0.42, [C.red, C.yellow, C.blue][k], { b: 0.05 }).cyl(k * 0.75 - 0.16, 0.33, (k % 2) * 0.2, 0.11, 0.08, [C.red, C.yellow, C.blue][k], { seg: 14 }).cyl(k * 0.75 + 0.16, 0.33, (k % 2) * 0.2, 0.11, 0.08, [C.red, C.yellow, C.blue][k], { seg: 14 }); });
    },
    // ML: jaringan saraf dari bola dan batang
    ai(K) {
      const cols = [[-1.5, 3], [-0.1, 4], [1.4, 2]], node = (c, r) => [cols[c][0], 0.55 + (r + (4 - cols[c][1]) / 2) * 0.72, 0];
      L.part({ at: inside(K, 0, 0, -0.1), drop: 6, turn: 0.8, plan: false }, (g) => g.at(0, 0, 0, FACE, (q) => { for (let c = 0; c < 2; c++) for (let a = 0; a < cols[c][1]; a++) for (let b = 0; b < cols[c + 1][1]; b++) { const p = node(c, a), s = node(c + 1, b), dx = s[0] - p[0], dy = s[1] - p[1], len = Math.hypot(dx, dy); q.cyl(p[0], p[1], 0, 0.035, len, C.oak, { rz: Math.atan2(-dx, dy), seg: 6, b: 0.005 }); } cols.forEach(([, n], c) => { for (let r = 0; r < n; r++) q.ball(...node(c, r), 0.27, [C.sky, C.rose, C.yellow][c], { rough: 0.3 }); }); q.box(0, 0, 0, 3.8, 0.16, 0.7, C.slate); for (const [x] of cols) q.cyl(x, 0.1, 0, 0.04, 0.5, C.oak, { seg: 6, b: 0.005 }); }));
    },
    // seluler: ponsel
    seluler(K) {
      [[-1.2, -0.2, C.ink, 0.15], [0.3, 0.5, C.rose, -0.05], [1.6, -0.3, C.white, -0.2]].forEach(([x, z, c, r], n) => L.part({ at: inside(K, x, 0, z), drop: 5 + n, turn: -1.2, plan: false }, (g) => g.at(0, 0, 0, FACE + r, (q) => { q.panel(0, 0, 0, 1.2, 2.3, 0.2, 0.2, c, { b: 0.05, rough: 0.3 }).panel(0, 0.12, 0.09, 1.04, 2.04, 0.06, 0.12, [C.sky, C.cream, C.navy][n]); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) q.box(-0.3 + a * 0.3, 1.5 - b * 0.34, 0.13, 0.2, 0.2, 0.04, [C.white, C.yellow, C.coral, C.lime][(a + b * 2 + n) % 4], { b: 0.03 }); })));
    },
    // gim & jaringan: stik dan router
    gim(K) {
      L.part({ at: inside(K, -1.1, 0.35, 0.5), drop: 6, turn: 1, plan: false }, (g) => g.at(0, 0.35, 0, FACE, (q) => { q.ext(roundRect(2.1, 0.95, 0.45), 0, 0.2, 0, 0.42, C.navy, { b: 0.12 }).ext(roundRect(0.72, 1.3, 0.34), -0.8, 0, 0, 0.42, C.navy, { b: 0.12, rz: -0.35 }).ext(roundRect(0.72, 1.3, 0.34), 0.8, 0, 0, 0.42, C.navy, { b: 0.12, rz: 0.35 }).box(-0.6, 0.18, 0.2, 0.44, 0.14, 0.1, C.white).box(-0.6, 0.03, 0.2, 0.14, 0.44, 0.1, C.white); for (let k = 0; k < 4; k++) q.cyl(0.6 + Math.cos(k * 1.571) * 0.16, 0.25 + Math.sin(k * 1.571) * 0.16, 0.2, 0.09, 0.1, [C.rose, C.lime, C.sky, C.yellow][k], { rx: Math.PI / 2, seg: 12 }); }));
      L.part({ at: inside(K, 1.1, 0, -0.5), drop: 6, turn: -1, plan: false }, (g) => g.at(0, 0, 0, FACE, (q) => { q.slab(0, 0, 0, 2.2, 0.5, 1.4, 0.16, C.white, { b: 0.07 }); for (let k = 0; k < 5; k++) q.box(-0.8 + k * 0.4, 0.12, 0.68, 0.26, 0.2, 0.06, k < 2 ? C.orange : C.ink, { b: 0.01 }); for (const s of [-0.9, 0, 0.9]) q.cyl(s, 0.4, -0.6, 0.06, 1.7, C.slate, { seg: 10, rz: -s * 0.12 }); }));
      for (let k = 0; k < 3; k++) L.part({ at: inside(K, 1.1, 1.1, -0.9), drop: 5, plan: false, live: (o, t) => { const q = (t * 0.6 + k / 3) % 1; o.y += 0.8 + q * 0.9; o.s *= (0.4 + q) * (q > 0.75 ? (1 - q) * 4 : 1) + 0.001; } }, (g) => g.at(0, 0, 0, FACE, (q) => q.tor(0, 0, 0, 0.6, 0.06, C.teal, { arc: 1.6, rz: 0.77 })));
    },
    // lainnya: palu, obeng, dan kubus kayu
    umum(K) {
      L.part({ at: inside(K, -0.9, 0.1, 0.2), drop: 6, turn: 0.8, plan: false }, (g) => g.at(0, 0, 0, FACE, (q) => q.box(0, 0, 0, 0.26, 2.2, 0.26, C.wood, { b: 0.08 }).box(0, 2, 0, 1.4, 0.55, 0.55, C.slate, { b: 0.08 })));
      L.part({ at: inside(K, 0.5, 0.1, -0.3), drop: 5, turn: -0.8, plan: false }, (g) => g.at(0, 0, 0, FACE, (q) => q.cyl(0, 0, 0, 0.26, 1.1, C.red, { seg: 18 }).cyl(0, 1.05, 0, 0.08, 1.1, C.light, { seg: 10 })));
      L.part({ at: inside(K, 1.4, 0, 0.9), drop: 5, turn: 1, plan: false }, (g) => g.box(0, 0, 0, 1, 1, 1, C.yellow, { b: 0.08, ry: 0.3 }).box(-0.1, 1, 0, 0.8, 0.8, 0.8, C.teal, { b: 0.08, ry: -0.2 }));
    },
  };
  kits.forEach((kit, k) => { FILL[kit](k); mark(k); });
  L.parts.forEach((p, i) => { p.tray = own[i]; p.lid = i < n; }); L.spots = spots; L.cols = cols;
}
