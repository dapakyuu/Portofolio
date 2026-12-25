import { C, LEFT, FACE } from "./kit.js";

const wave = (t, w, p = 0) => 0.5 + 0.5 * Math.sin(t * w + p);
const G = 0.1;

/** Bot banner gacha: mesin kapsul setinggi gedung. */
export function capsule(L, A) {
  L.ground("#e6e2d8", [[-4.7, -4.3, 1.8, 2.6]]);
  L.part({ drop: 5 }, (g) => g.slab(-0.6, G, -2.4, 6.2, 0.4, 5.6, 0.6, C.slate).slab(-0.6, 0.48, -2.4, 5.6, 0.2, 5, 0.5, C.orange));
  L.part({ drop: 6 }, (g) => { g.slab(-0.6, 0.66, -2.4, 5, 2.9, 4.4, 0.5, C.ink, { b: 0.08 }); g.slab(-0.6, 3.5, -2.4, 5.4, 0.32, 4.8, 0.55, C.orange, { b: 0.08 }); g.wins(-3.12, 1.35, -2.4, 3, 1, 1.15, 1, 0.8, 1.2, { ry: LEFT, frame: C.orange, seed: 4 }); });
  L.part({ drop: 5 }, (g) => g.panel(-1.7, 0.95, -0.12, 1.9, 1.5, 0.2, 0.2, C.slate).box(-1.7, 1.05, -0.02, 1.5, 1.2, 0.1, "#12161d").box(-1.7, 0.98, 0.25, 1.7, 0.14, 0.7, C.orange, { b: 0.05 }).ball(-1.45, 1.36, 0.3, 0.27, C.rose).box(-0.6, 2.75, -0.14, 4, 0.55, 0.14, C.orange, { b: 0.04 }).pic(-0.6, 3.02, -0.06, 3.7, 0.42, A.sign("HEADHUNTING", "#f2913a", "#27303d", 8.8, { size: 0.86 }), { night: 0.6 }));
  L.part({ at: [0.75, 1.75, -0.02], drop: 4, plan: false, live: (o, t) => { const k = (t * 0.3) % 1; o.rz -= Math.PI * 2 * Math.min(1, Math.max(0, (k - 0.4) / 0.35)); } }, (g) => g.cyl(0, 0, -0.14, 0.72, 0.18, C.light, { rx: Math.PI / 2, metal: 0.4, rough: 0.35 }).box(0, -0.17, 0.12, 1.25, 0.34, 0.24, C.orange, { b: 0.08 }).cyl(0, 0, 0.02, 0.24, 0.26, C.white, { rx: Math.PI / 2 }));
  const hues = [C.rose, C.sky, C.yellow, C.lime, C.white, C.coral, C.indigo, C.teal], spots = [];
  for (let l = 0; l < 4; l++) { const R = [1.55, 1.72, 1.45, 0.8][l], n = [9, 9, 7, 3][l]; for (let k = 0; k < n; k++) { const a = (k / n) * 6.283 + l * 0.5; spots.push([Math.cos(a) * R, 0.42 + l * 0.72, Math.sin(a) * R]); } spots.push([0.1 * l, 0.45 + l * 0.72, 0]); }
  for (let q = 0; q < 4; q++) L.part({ at: [-0.6, 3.82, -2.4], drop: 5 + q, plan: false, live: (o, t) => { const k = (t * 0.3) % 1; if (k > 0.42 && k < 0.8) { o.ry += Math.sin(k * 40) * 0.03; o.y += 0.05 * Math.abs(Math.sin(k * 34 + q)); } } }, (g) => spots.forEach(([x, y, z], k) => { if (k % 4 === q) { const a = k * 1.7; g.at(x, y, z, a, (b) => b.dome(0, 0, 0, 0.43, hues[(k * 5) % 8], { seg: 18 }).dome(0, 0, 0, 0.43, C.white, { seg: 18, rx: Math.PI }).cyl(0, -0.04, 0, 0.445, 0.08, C.light, { seg: 18, b: 0.02 }), 0.5 * Math.sin(a), 0.5 * Math.cos(a)); } }));
  L.part({ at: [-0.6, 3.78, -2.4], drop: 7, plan: false }, (g) => g.turn(0, 0, 0, [[2.2, 0], [2.42, 0.7], [2.42, 1.7], [2.05, 2.55], [1.4, 3.05], [0.9, 3.2]], "sssss", "#d8eefa", { glass: true, rough: 0.04, seg: 48 }).tor(0, 0.06, 0, 2.24, 0.14, C.orange, { rx: Math.PI / 2 }).cyl(0, 3.1, 0, 1.1, 0.3, C.orange).dome(0, 3.38, 0, 0.8, C.ink).ball(0, 4.3, 0, 0.24, C.orange, { night: 1.5 }).cyl(0, 4, 0, 0.07, 0.3, C.ink));
  L.trim([-5.2, 1.6], [[-4.9, -4.8, 1.2, 1], [-4.3, -3.6, 0.9, 1], [4.9, -5, 1.1]]);
  L.part({ drop: 4, live: (o, t) => { o.y += 0.05 * wave(t, 1.6); } }, (g) => { [[-4.3, 0.5, C.sky], [-3.5, 1.7, C.rose], [1.3, 1.6, C.yellow]].forEach(([x, z, c], k) => g.at(x, G + 0.42, z, k * 2, (b) => b.dome(0, 0, 0, 0.43, c, { seg: 18 }).dome(0, 0, 0, 0.43, C.white, { seg: 18, rx: Math.PI }).cyl(0, -0.04, 0, 0.445, 0.08, C.light, { seg: 18, b: 0.02 }), 0.4)); });
  L.part({ drop: 5 }, (g) => g.board(3.95, 1.1, 3.5, A.shot(L.id), { color: C.ink }).man(-2.2, 1.6, C.teal, { y: G, ry: 2.9 }).man(0.2, 1.2, C.orange, { y: G, ry: -2.7, hair: C.brown }));
}

/** Filter MangaDex: toko komik dengan ban berjalan yang memilah bacaan. */
export function manga(L, A) {
  const RED = "#ff6740";
  L.ground("#efe7da", [[-4.6, -4.3, 2, 2.4]]);
  const shelf = (g, w, rows, z, seed) => { for (let r = 0; r < rows; r++) { let x = -w / 2 + 0.1, k = 0; g.box(0, 0.55 + r * 0.95, z, w, 0.08, 0.6, C.oak, { b: 0.02 }); while (x < w / 2 - 0.2) { const t = 0.12 + ((k * 7 + r * 5 + seed) % 5) * 0.03, h = 0.55 + ((k * 3 + r + seed) % 4) * 0.06; g.box(x + t / 2, 0.63 + r * 0.95, z + 0.05, t - 0.012, h, 0.44, [RED, C.white, C.navy, C.yellow, C.sky, C.rose, C.teal, C.ink][(k * 3 + r * 2 + seed) % 8], { b: 0.012 }); x += t; k++; } } };
  L.part({ drop: 6 }, (g) => { g.box(0.8, G, -3.4, 7.2, 0.4, 4, C.ink).box(0.8, 0.48, -5.2, 7, 3.2, 0.24, C.cream).box(-2.62, 0.48, -3.5, 0.24, 3.2, 3.5, C.cream).box(4.2, 0.48, -3.5, 0.24, 3.2, 3.5, C.cream).wins(-2.75, 1.3, -3.5, 2, 1, 1.4, 1, 1, 1.3, { ry: LEFT, frame: RED, seed: 2 }); });
  L.part({ drop: 5 }, (g) => g.at(0.8, 0, -4.7, 0, (q) => shelf(q, 6.4, 3, 0, 1)).at(3.8, 0, -3.2, -Math.PI / 2, (q) => shelf(q, 2.6, 3, 0, 4)));
  L.part({ drop: 5 }, (g) => g.box(-0.8, 0.48, -2.5, 2, 0.9, 0.8, RED, { b: 0.06 }).box(-0.8, 1.36, -2.5, 2.2, 0.1, 1, C.white).man(-0.8, -3.2, C.navy, { y: 0.5, s: 1.25 }).box(-0.2, 1.45, -2.5, 0.5, 0.36, 0.36, C.ink));
  L.part({ drop: 7 }, (g) => g.box(0.8, 3.66, -3.4, 7.5, 0.26, 4.3, C.ink, { b: 0.06 }).awning(0.8, 3.5, -1.35, 7.4, 1.5, RED, C.white, { n: 16 }));
  L.part({ drop: 6 }, (g) => g.panel(2.3, 3.9, -1.55, 4.2, 1.72, 0.22, 0.1, C.ink).pic(2.3, 4.76, -1.43, 4, 1.6, A.shot(L.id, [0, 0, 1, 1], 520), { glow: 0.2, night: 0.7 }));
  // kucing penunggu atap
  L.part({ at: [-1.1, 3.9, -3.3], drop: 7, plan: false, live: (o, t) => { o.sy *= 1 + 0.025 * Math.sin(t * 1.8); } }, (g) => g.at(0, 0, 0, FACE, (q) => { q.ball(0, 0.78, 0, 1.2, C.white, { sy: 0.68, sz: 0.72 }).ball(0.45, 0.98, 0, 0.92, RED, { sy: 0.68, sz: 0.82 }).ball(-1.05, 1.2, 0.18, 0.62, C.white, { sy: 0.9 }); for (const s of [-1, 1]) q.cone(-1.05 + s * 0.32, 1.55, 0.14, 0.2, 0.42, s > 0 ? RED : C.white, { rz: -s * 0.25, seg: 12 }).ball(-1.05 + s * 0.2, 1.26, 0.77, 0.055, C.ink, { seg: 8, sy: 0.4 }); q.ball(-1.05, 1.12, 0.8, 0.05, C.pink, { seg: 8 }).tor(0.3, 0.22, 0.5, 0.95, 0.17, RED, { rx: Math.PI / 2, arc: 2.6, rz: 0 }); for (const s of [-0.75, -0.3]) q.ball(s, 0.16, 0.72, 0.2, C.white, { seg: 12, sy: 0.7 }); }));
  L.part({ drop: 4 }, (g) => { g.box(-1.6, G, 0.6, 7, 0.55, 0.9, C.slate, { b: 0.05 }).box(-1.6, 0.62, 0.6, 7.1, 0.08, 0.74, C.ink, { b: 0.03, rough: 0.9 }); for (let k = 0; k < 9; k++) g.cyl(-4.8 + k * 0.8, 0.38, 1.06, 0.13, 0.06, C.light, { rx: Math.PI / 2, seg: 12 }); });
  const bins = [["Dibaca", C.sky], ["Selesai", C.lime], ["Berhenti", C.grey]];
  L.part({ drop: 4 }, (g) => bins.forEach(([t, c], k) => g.at(-4.1 + k * 2, G, 1.75, 0, (q) => { q.box(0, 0, 0, 1.5, 0.12, 0.9, c).box(0, 0, 0.45, 1.5, 0.66, 0.1, c).box(0, 0, -0.45, 1.5, 0.66, 0.1, c).box(-0.7, 0, 0, 0.1, 0.66, 0.9, c).box(0.7, 0, 0, 0.1, 0.66, 0.9, c).pic(0, 0.34, 0.51, 1.3, 0.42, A.sign(t, c, "#27303d", 3.1)); for (let b = 0; b < 4; b++) q.box(-0.45 + b * 0.3, 0.1, 0, 0.2, 0.5 + (b % 2) * 0.08, 0.62, [RED, C.white, C.navy, C.yellow][(b + k) % 4], { b: 0.02, rz: 0.06 }); })));
  for (let b = 0; b < 5; b++) L.part({ at: [0, 0.7, 0.6], drop: 3, plan: false, live: (o, t, k) => {
    const goal = b % 3, stop = -4.1 + goal * 2, u = ((t * 0.16 + b / 5) % 1), run = Math.min(1, u / 0.72), fall = Math.max(0, (u - 0.72) / 0.2);
    o.x += k * (1.6 + (stop - 1.6) * run); o.z += k * 1.15 * Math.min(1, fall); o.y += k * (fall > 0 ? 0.5 * Math.sin(Math.min(1, fall) * Math.PI) - 0.1 * fall : 0); o.s *= (u > 0.94 ? 1 - (u - 0.94) / 0.06 : 1) * Math.min(1, u / 0.05);
  } }, (g) => g.box(0, 0, 0, 0.6, 0.16, 0.78, [RED, C.navy, C.yellow, C.rose, C.teal][b], { b: 0.03 }).box(0.03, 0.03, 0.02, 0.58, 0.1, 0.78, C.white, { b: 0.01 }));
  L.part({ drop: 5 }, (g) => g.box(2.1, G, 0.6, 1.1, 1.7, 1.3, RED, { b: 0.08 }).box(1.56, 0.7, 0.6, 0.1, 0.7, 1, C.ink).pic(2.1, 1.25, 1.26, 0.95, 0.5, A.sign("FILTER", "#ff6740", "#ffffff", 1.9, { size: 0.5 })).cyl(2.1, 1.78, 0.6, 0.7, 0.6, C.light, { r2: 0.95, metal: 0.3 }).cyl(2.1, 2.3, 0.6, 0.8, 0.1, C.ink));
  L.trim([-5.3, 4.8], [[-4.9, -4.9, 1.15], [-4.3, -3.8, 0.9, 3], [5.1, -5.1, 1.1, 1]]);
  L.part({ drop: 4 }, (g) => g.man(3.6, 0.6, C.yellow, { y: G, ry: -0.7 }).man(4.4, 1.3, C.rose, { y: G, ry: -1.4, hair: C.brown }).bush(4.8, -0.6, 1, C.leaf, G));
}

/** HoloBell: menara lonceng dan papan jadwal siaran. */
export function bell(L, A) {
  const dial = A.area(256, 256, (q, w) => { q.fillStyle = "#fffaf0"; q.fillRect(-4, -4, w + 8, w + 8); q.translate(128, 128); q.fillStyle = "#22365f"; for (let k = 0; k < 12; k++) { q.save(); q.rotate(k * Math.PI / 6); q.fillRect(k % 3 ? -4 : -7, -112, k % 3 ? 8 : 14, k % 3 ? 22 : 34); q.restore(); } });
  const BL = "#2e9fe0";
  L.ground("#e2edf3", [[-4.8, -4, 1.7, 3.2], [4.9, -4.9, 1.4, 1.4]]);
  L.part({ drop: 5 }, (g) => { g.box(1.7, G, -3.1, 6.2, 0.3, 4.4, C.slate).box(1.7, 0.38, -3.1, 6, 2.5, 4.2, C.white).box(1.7, 0.38, -0.97, 6.04, 0.5, 0.08, BL); g.wins(3.3, 1.1, -0.98, 2, 1, 1.25, 1, 0.9, 1.25, { frame: BL, seed: 1 }); });
  L.part({ drop: 6 }, (g) => { g.gable(1.7, 2.88, -3.1, 6.5, 1.7, 4.9, BL, { fill: C.white, inset: 0.6 }); for (let k = 0; k < 8; k++) g.box(-1.1 + k * 0.8, 3.68, -1.86, 0.07, 0.1, 2.9, "#5cb8ec", { rx: 0.607, b: 0.02 }); });
  const T = [-2.3, -2.6];
  L.part({ drop: 6 }, (g) => { g.box(T[0], G, T[1], 2.9, 0.5, 2.9, C.slate).box(T[0], 0.55, T[1], 2.5, 3, 2.5, "#e8785b").door(T[0], 0.55, T[1] + 1.24, 1, 1.6, BL); for (let r = 0; r < 6; r++) for (const s of [-1, 1]) g.box(T[0] + s * 1.13, 0.7 + r * 0.48, T[1] + 1.13, r % 2 ? 0.34 : 0.5, 0.3, 0.34, C.cream, { b: 0.03 }); g.win(T[0] - 1.24, 1.2, T[1], 0.7, 1.3, { ry: LEFT }); });
  L.part({ drop: 7 }, (g) => { g.box(T[0], 3.55, T[1], 2.8, 0.2, 2.8, C.cream).box(T[0], 3.72, T[1], 2.4, 2.1, 2.4, "#e8785b"); for (const [x, z, r] of [[0, 1.22, 0], [-1.22, 0, LEFT]]) g.at(T[0] + x, 4.76, T[1] + z, r, (q) => q.cyl(0, 0, -0.02, 0.98, 0.12, C.cream, { rx: Math.PI / 2, seg: 40 }).put(disc(0.86, dial), q.m.clone().makeTranslation(0, 0, 0.105), "#ffffff", { night: 0.8, glow: 0.05 })); });
  for (const [x, z, r] of [[0, 1.34, 0], [-1.34, 0, LEFT]]) for (const [len, w, sp] of [[0.6, 0.09, 0.5], [0.42, 0.12, 0.5 / 12]]) L.part({ at: [T[0] + x, 4.76, T[1] + z], face: r, drop: 7, plan: false, live: (o, t) => { o.rz -= t * sp; } }, (g) => g.box(0, -0.08, 0, w, len, 0.04, C.navy, { b: 0.01 }));
  L.part({ drop: 8 }, (g) => { g.box(T[0], 5.82, T[1], 2.8, 0.2, 2.8, C.cream); for (const a of [-1, 1]) for (const b of [-1, 1]) g.box(T[0] + a * 1.05, 6, T[1] + b * 1.05, 0.32, 1.6, 0.32, C.cream, { b: 0.05 }); g.box(T[0], 7.55, T[1], 2.8, 0.2, 2.8, C.cream); });
  L.part({ at: [T[0], 7.5, T[1]], drop: 7, plan: false, live: (o, t) => { const k = t % 7; o.rz += k < 4.5 ? Math.sin(k * 4.2) * 0.42 * (1 - k / 4.5) : 0; } }, (g) => g.cyl(0, -0.3, 0, 0.09, 0.3, C.slate, { seg: 10 }).turn(0, -1.32, 0, [[0, 0.1], [0.6, 0.1], [0.68, 0], [0.7, 0.08], [0.5, 0.34], [0.42, 0.72], [0.26, 0.98], [0, 1.04]], "fssssss", C.gold, { metal: 0.7, rough: 0.22 }).ball(0, -1.32, 0, 0.15, C.brown, { seg: 12 }));
  L.part({ drop: 8 }, (g) => g.turn(T[0], 7.72, T[1], [[0, 0], [2.02, 0], [2.02, 0.12], [0.06, 2.3], [0, 2.32]], "ffff", BL, { seg: 4, ry: Math.PI / 4 }).ball(T[0], 10.1, T[1], 0.17, C.gold, { metal: 0.7, rough: 0.25 }));
  L.part({ drop: 5 }, (g) => g.box(0.55, 0.38, -0.82, 2.9, 0.1, 0.2, C.slate).panel(0.55, 0.5, -0.8, 3.1, 1.76, 0.2, 0.08, C.ink).pic(0.55, 1.38, -0.69, 2.9, 1.58, A.shot(L.id, [0.05, 0, 0.9, 0.97]), { glow: 0.2, night: 0.7 }));
  L.part({ drop: 5 }, (g) => g.at(3.9, G, 1.3, FACE, (q) => { for (const s of [-1.5, 1.5]) q.cyl(s, 0, 0, 0.09, 2.2, C.navy); q.box(0, 2.1, 0, 3.4, 0.7, 0.2, C.navy, { b: 0.05 }).pic(0, 2.45, 0.11, 3.2, 0.56, A.sign("LIVE  19.00  21.00  23.30", "#22365f", "#ffd257", 5.7, { size: 0.72 }), { glow: 0.25, night: 1 }); q.box(0, 0.5, 0.1, 2.4, 0.12, 0.5, C.wood).box(0, 0.62, -0.12, 2.4, 0.5, 0.08, C.wood).box(-0.9, 0, 0.1, 0.1, 0.5, 0.4, C.slate).box(0.9, 0, 0.1, 0.1, 0.5, 0.4, C.slate); }).man(3.2, 1.15, C.rose, { y: 0.55, ry: FACE }).man(1.6, 1.4, C.sky, { y: G, ry: 2.8, hair: "#f6d77a" }).man(0.8, 1.6, C.pink, { y: G, ry: -2.7, hair: C.white }));
  L.trim([-5.3, 0.4], [[-4.9, -4.8, 1.15], [-4.7, -3.3, 0.95, 3], [5, -5, 1.1, 1]]);
}
function disc(r, reg, S = 40) {
  const p = [0, 0, 0], n = [0, 0, 1], u = [(reg.u0 + reg.u1) / 2, (reg.v0 + reg.v1) / 2], i = [];
  for (let k = 0; k <= S; k++) { const a = (k / S) * Math.PI * 2, x = Math.cos(a), y = Math.sin(a); p.push(x * r, y * r, 0); n.push(0, 0, 1); u.push(reg.u0 + (reg.u1 - reg.u0) * (0.5 + x / 2), reg.v0 + (reg.v1 - reg.v0) * (0.5 + y / 2)); if (k) i.push(0, k, k + 1); }
  return { p, n, u, i };
}
export { disc };

/** RPG Godot: kastel balok, hutan piksel, dan tumpukan struktur data. */
export function castle(L, A) {
  const S1 = "#c9ccc6", S2 = "#aab0ab", GR = "#86c65a";
  L.ground("#79bb52", [[-3.9, -1.2, 3, 2.6]], GR);
  L.part({ drop: 3 }, (g) => { for (let k = 0; k < 8; k++) g.box(5.1 - k * 0.72, 0.09, 1.4 - Math.round(Math.sin(k * 0.8)) * 0.5, 0.74, 0.05, 1.1, k % 2 ? "#5cb7e6" : "#6cc3ee", { b: 0.01, rough: 0.2 }); for (let k = 0; k < 4; k++) g.box(0.6, 0.12, -0.35 + k * 0.55, 1.5, 0.09, 0.5, k % 2 ? "#d9bd86" : "#cfb07a", { b: 0.03 }); });
  const wall = (g, x, y, z, w, h, d) => { const n = Math.round(w / 0.5), m = Math.round(h / 0.5); for (let a = 0; a < n; a++) for (let b = 0; b < m; b++) g.box(x - w / 2 + 0.25 + a * 0.5, y + b * 0.5, z, 0.5, 0.5, d, (a * 3 + b * 5 + a * b) % 4 ? S1 : S2, { b: 0.035 }); };
  L.part({ drop: 5 }, (g) => { g.box(0.6, G, -3, 5, 2.4, 3.4, S2, { b: 0.03 }); wall(g, 0.6, G, -1.28, 5, 2.5, 0.2); g.at(-1.92, 0, -3, LEFT, (q) => wall(q, 0, G, 0, 3.4, 2.5, 0.2)); g.box(0.6, G, -1.14, 1.4, 1.7, 0.16, C.brown, { b: 0.02 }); for (let k = 0; k < 3; k++) g.box(0.16 + k * 0.44, G, -1.04, 0.07, 1.66, 0.05, C.ink, { b: 0.01 }); g.box(0.6, 1.75, -1.12, 1.7, 0.25, 0.24, S2); });
  L.part({ drop: 5 }, (g) => { for (let k = 0; k < 5; k++) g.box(-1.4 + k * 1, 2.6, -1.3, 0.55, 0.5, 0.42, k % 2 ? S1 : S2, { b: 0.05 }); for (let k = 0; k < 4; k++) g.box(-1.8, 2.6, -1.9 - k * 0.85, 0.42, 0.5, 0.48, k % 2 ? S1 : S2, { b: 0.05 }); });
  const tower = (x, z, w, h, roof, dr) => L.part({ drop: dr }, (g) => { const m = Math.round(h / 0.5); for (let b = 0; b < m; b++) g.box(x, G + b * 0.5, z, w, 0.5, w, b % 2 ? S1 : S2, { b: 0.04 }); g.box(x, G + h, z, w + 0.36, 0.3, w + 0.36, S2); g.win(x, G + h - 1.3, z + w / 2, 0.36, 0.7, { frame: S2, bar: false, night: 1.2 }).win(x - w / 2, G + h - 1.3, z, 0.36, 0.7, { ry: LEFT, frame: S2, bar: false, night: 1.2 }); for (let k = 0; k < 5; k++) { const q = w + 0.5 - k * (w + 0.4) / 5; g.box(x, G + h + 0.3 + k * 0.36, z, q, 0.36, q, k % 2 ? roof : C.coral, { b: 0.03 }); } g.cyl(x, G + h + 2.0, z, 0.04, 0.9, C.brown, { seg: 8, b: 0.005 }); });
  tower(-1.8, -1.5, 1.4, 3.5, C.red, 6); tower(3, -1.5, 1.4, 3.5, C.red, 6.5); tower(1.6, -4.1, 1.8, 5, C.red, 7.5); tower(-1.2, -4.3, 1.3, 4, C.red, 7);
  L.part({ at: [1.6, 7.75, -4.1], drop: 6, plan: false, live: (o, t) => { o.ry += Math.sin(t * 2.2) * 0.22; } }, (g) => { for (let k = 0; k < 4; k++) g.box(0.2 + k * 0.24, 0.02 * (k % 2), 0, 0.24, 0.52, 0.06, k % 2 ? C.yellow : C.orange, { b: 0.01 }); });
  // stack dan queue
  ["3", "2", "1"].reverse().forEach((n, k) => L.part({ at: [-3.9, G + k * 0.92, -0.7], drop: 5 + k, plan: !k, turn: 0.6, live: (o, t) => { const q = (t * 0.35) % 1; if (k === 2) o.y += 0.9 * Math.max(0, Math.sin(q * Math.PI * 2)); } }, (g) => g.at(0, 0, 0, 0.12 * k - 0.35, (q) => { q.box(0, 0, 0, 1.1, 0.9, 1.1, [C.sky, C.yellow, C.coral][k], { b: 0.09 }); q.pic(0, 0.45, 0.556, 0.7, 0.7, A.sign(n, [C.sky, C.yellow, C.coral][k], "#27303d", 1, { size: 0.9 })); q.pic(-0.556, 0.45, 0, 0.7, 0.7, A.sign(n, [C.sky, C.yellow, C.coral][k], "#27303d", 1, { size: 0.9 }), { ry: LEFT }); })));
  L.part({ drop: 4 }, (g) => { for (const [x, z, s] of [[-4.9, -4.8, 1], [-3.6, -4.9, 0.8], [-5, -3.4, 0.85], [4.9, -4.6, 1.1], [4.6, -3.1, 0.8]]) g.at(x, G, z, 0, (q) => { q.box(0, 0, 0, 0.3, 0.8, 0.3, C.bark); for (const [a, b, c, w] of [[0, 0.7, 0, 1.3], [0, 1.2, 0, 1], [0, 1.65, 0, 0.6]]) q.box(a, b, c, w, 0.5, w, w > 1.1 ? C.pine : w > 0.8 ? C.leaf : C.lime, { b: 0.05 }); }, 0, 0, s); });
  for (let k = 0; k < 3; k++) L.part({ at: [-3 + k * 0.95, G, 1.5], drop: 3, live: (o, t) => { const q = Math.abs(Math.sin(t * 2.4 - k * 0.7)); o.y += q * 0.35; o.sy *= 0.86 + q * 0.2; } }, (g) => g.ball(0, 0.3, 0, 0.4, [C.sky, C.lime, C.rose][k], { sy: 0.8, rough: 0.25 }).ball(-0.36, 0.36, 0.1, 0.05, C.ink, { seg: 8 }).ball(-0.34, 0.36, -0.1, 0.05, C.ink, { seg: 8 }));
  L.part({ drop: 4 }, (g) => g.at(2.4, G, 0.5, -0.4, (q) => q.box(0, 0, 0, 1, 0.5, 0.66, C.brown, { b: 0.05 }).barrel(0, 0.5, 0, 1.02, 0.36, 0.68, C.oak, { solid: true }).box(0, 0.34, 0.33, 0.22, 0.28, 0.08, C.gold, { metal: 0.6, rough: 0.3 }).box(-0.4, 0, 0, 0.1, 0.52, 0.7, C.gold, { metal: 0.6, rough: 0.3 }).box(0.4, 0, 0, 0.1, 0.52, 0.7, C.gold, { metal: 0.6, rough: 0.3 })).man(0.6, 0.4, C.leaf, { y: 0.2, s: 1.2, hair: C.brown, ry: -0.4 }).box(0.94, 0.55, 0.62, 0.07, 0.95, 0.07, C.light, { rz: -0.4, metal: 0.6, rough: 0.25, b: 0.01 }));
  L.trim([-5.3, 1.6], []);
  L.part({ drop: 5 }, (g) => g.board(4, 1.2, 3.5, A.shot(L.id, [0, 0.05, 1, 0.95]), { color: C.oak, post: C.brown }));
}

/** GOR Kharisma (web): gedung olahraga dengan separuh atap terbuka. */
export function hall(L, A) {
  const court = A.area(640, 380, (q, w, h) => { q.fillStyle = "#3d9e77"; q.fillRect(-4, -4, w + 8, h + 8); q.strokeStyle = "#fff"; q.lineWidth = 7; q.strokeRect(34, 34, w - 68, h - 68); q.lineWidth = 5; q.strokeRect(34, 66, w - 68, h - 132); q.beginPath(); for (const x of [w / 2, w / 2 - 92, w / 2 + 92, 64, w - 64]) { q.moveTo(x, 34); q.lineTo(x, h - 34); } q.moveTo(34, h / 2); q.lineTo(w / 2 - 92, h / 2); q.moveTo(w / 2 + 92, h / 2); q.lineTo(w - 34, h / 2); q.stroke(); });
  const W = "#efe2c6", Y = "#f0bd3f";
  L.ground("#e7ddca", [[-5, -4.4, 1.2, 2.6]]);
  L.part({ drop: 4 }, (g) => g.box(0.4, G, -2.4, 9.4, 0.3, 6.2, C.slate).pic(0.4, 0.42, -2.3, 8.2, 4.87, court, { rx: -Math.PI / 2, rough: 0.35 }));
  L.part({ drop: 6 }, (g) => { g.box(0.4, 0.4, -5.3, 9.2, 3.3, 0.3, W).box(0.4, 0.4, -5.12, 9, 0.7, 0.08, Y); for (let k = 0; k < 7; k++) g.box(-3.3 + k * 1.25, 2.4, -5.14, 0.95, 0.8, 0.08, C.glass, { rough: 0.15, night: 0.9 }); });
  L.part({ drop: 6, side: [3, 0] }, (g) => { g.box(4.9, 0.4, -2.4, 0.3, 3.3, 5.9, W).box(4.72, 0.4, -2.4, 0.08, 0.7, 5.7, Y); for (let k = 0; k < 3; k++) g.box(4.55 - k * 0.42, 0.4, -2.4, 0.42, 1.1 - k * 0.34, 4.6, k % 2 ? C.sky : C.blue, { b: 0.04 }); });
  L.part({ drop: 6, side: [-3, 0] }, (g) => { g.box(-4.1, 0.4, -2.4, 0.3, 1.25, 5.9, W).box(-4.27, 0.4, -2.4, 0.06, 0.55, 5.9, Y); for (let k = 0; k < 5; k++) g.box(-4.1, 1.6, -5 + k * 1.3, 0.28, 2.1, 0.28, W); g.box(-4.1, 3.55, -2.4, 0.34, 0.24, 5.9, W); });
  L.part({ drop: 5 }, (g) => { for (const x of [-4.1, 0.4, 4.9]) g.box(x, 0.4, 0.5, 0.36, 3.3, 0.36, W); g.box(0.4, 3.5, 0.5, 9.4, 0.3, 0.42, W); });
  L.part({ drop: 7 }, (g) => { for (let k = 0; k < 5; k++) g.barrel(-4.1 + k * 2.25, 3.72, -2.4, 0.18, 1.9, 6.2, C.slate, { t: 0.16 }); for (let k = 1; k < 6; k++) { const a = Math.PI * k / 6; g.box(0.4, 3.7 + Math.sin(a) * 1.82, -2.4 - Math.cos(a) * 3.02, 9.2, 0.1, 0.1, C.slate, { b: 0.02 }); } });
  L.part({ at: [0.4, 3.72, -2.4], drop: 8, plan: false }, (g) => { const s = 9; for (let k = 0; k < s; k++) { const a = Math.PI * (0.02 + 0.6 * k / s), b = Math.PI * (0.02 + 0.6 * (k + 1) / s), m = (a + b) / 2, len = 0.72; g.box(0, 1.98 * Math.sin(m) - 0.05, -3.2 * Math.cos(m), 9.6, 0.1, len, k % 2 ? "#e06a4c" : C.red, { rx: Math.atan2(-Math.cos(m) * 1.98, Math.sin(m) * 3.2), b: 0.03 }); } });
  L.part({ drop: 4 }, (g) => { for (const z of [-4.5, -0.1]) g.cyl(0.4, 0.4, z, 0.06, 1.2, C.navy, { seg: 10 }); g.box(0.4, 0.98, -2.3, 0.03, 0.55, 4.4, C.white, { b: 0.005 }).box(0.4, 1.5, -2.3, 0.05, 0.08, 4.4, C.rose, { b: 0.01 }); });
  for (const s of [-1, 1]) L.part({ at: [0.4 + s * 2.1, 0.42, -2.2 + s * 0.5], drop: 5, plan: false, live: (o, t) => { const u = t * 1.55 + (s > 0 ? 0.5 : 0), k = u % 1; o.y += k < 0.3 ? 0.42 * Math.sin(k / 0.3 * Math.PI) : 0; o.x += 0.25 * Math.sin(t * 1.3 + s); o.z += 0.4 * Math.sin(t * 0.9 + s * 2); } }, (g) => { g.man(0, 0, s > 0 ? C.rose : C.blue, { s: 1.5, ry: -s * 1.57, hair: s > 0 ? C.brown : C.ink }); g.at(-s * 0.3, 0.72, 0.28, 0, (q) => q.cyl(0, 0, 0, 0.03, 0.5, C.ink, { rz: s * 0.7, seg: 8, b: 0.005 }).tor(-s * 0.46, 0.55, 0, 0.21, 0.035, C.yellow, { ry: 0.2, seg: 20 })); });
  L.part({ at: [0.4, 1.5, -2.2], drop: 5, plan: false, live: (o, t) => { const u = t * 1.55, k = u % 1, d = Math.floor(u) % 2 ? 1 : -1; o.x += d * (1.75 - 3.5 * k); o.y += 1.5 * 4 * k * (1 - k) * 0.62; o.z += 0.3 * Math.sin(t); } }, (g) => g.ball(0, 0, 0, 0.1, C.coral, { seg: 10 }).cone(0, 0.02, 0, 0.17, 0.24, C.white, { rx: Math.PI, seg: 12 }));
  L.part({ drop: 5 }, (g) => g.at(-2.7, G, 1.45, -0.22, (q) => { for (const s of [-1.5, 1.5]) q.box(s, 0, 0, 0.16, 1.1, 0.16, C.slate); q.box(0, 0.7, 0, 3.8, 1.3, 0.2, "#2c5fb8", { b: 0.05 }).pic(0, 1.35, 0.11, 3.6, 1.16, A.sign("GOR Kharisma\nBulutangkis  Tenis  Voli", "#2c5fb8", "#ffe08a", 3.1, { size: 0.78 }), { night: 0.8 }); }));
  L.trim([0.2, 5.4], [[-5, -5, 1.15, 1], [-5, -3.7, 0.95]]);
  L.part({ drop: 5 }, (g) => g.board(3.75, 1.75, 3.4, A.shot(L.id), { color: C.white }).man(-0.4, 1.5, C.teal, { y: G, ry: 2.9 }).man(0.4, 1.7, C.orange, { y: G, ry: -2.8, hair: C.brown }));
}

/** GOR Kharisma (desktop): loket berbentuk komputer meja. */
export function desktop(L, A) {
  L.ground("#eadfce", [[-4.7, -4.4, 1.8, 2.2], [4.8, -4.7, 1.6, 1.8]]);
  L.part({ drop: 4 }, (g) => g.slab(-0.2, G, -3.2, 5.6, 0.34, 3.2, 0.5, C.light, { b: 0.08 }).slab(-0.2, 0.42, -3.2, 4.8, 0.14, 2.6, 0.45, C.white));
  L.part({ drop: 5 }, (g) => g.box(-0.2, 0.5, -3.5, 2.6, 2, 1.5, C.light, { b: 0.1 }).door(-0.2, 0.52, -2.76, 0.95, 1.5, "#b9694a").win(-1.52, 0.95, -3.5, 0.8, 0.9, { ry: LEFT }));
  L.part({ drop: 7 }, (g) => { g.panel(-0.2, 2.3, -3.1, 8, 5, 0.9, 0.3, C.white, { b: 0.12 }).panel(-0.2, 2.62, -2.68, 7.5, 4.25, 0.16, 0.12, C.ink).box(-0.2, 3, -3.75, 5, 3.4, 0.6, C.light, { b: 0.15 }); });
  L.part({ drop: 6 }, (g) => g.pic(-0.2, 4.74, -2.585, 7.2, 4.05, A.shot(L.id, [0, 0, 1, 1], 820), { glow: 0.22, night: 0.62, rough: 0.3 }).cyl(3.4, 2.44, -2.6, 0.06, 0.05, "#8cc152", { rx: Math.PI / 2, glow: 1.6, seg: 10 }));
  L.part({ at: [1.6, 3.35, -2.4], drop: 5, side: [3, 0], plan: false }, (g) => { g.panel(0.6, 0, 0, 3, 1.7, 0.14, 0.08, C.white).box(0.6, 1.4, 0.06, 2.9, 0.26, 0.08, "#b9694a", { b: 0.02 }); for (let k = 0; k < 3; k++) g.ball(-0.66 + k * 0.17, 1.53, 0.12, 0.05, [C.red, C.yellow, C.lime][k], { seg: 8 }); g.pic(0.6, 0.72, 0.08, 2.6, 1.2, A.sign("Pesan lapangan\nBadminton, 19.00", "#fbf8f1", "#83553a", 2.17, { size: 0.5 }), { night: 0.5 }); });
  L.part({ drop: 4 }, (g) => g.at(-1.1, G, 0.2, 0, (q) => { q.slab(0, 0, 0, 5.8, 0.22, 2.1, 0.2, C.light, { b: 0.06 }); }));
  for (let r = 0; r < 4; r++) L.part({ drop: 3 + r, plan: false }, (g) => { const n = r === 3 ? 0 : 11; for (let k = 0; k < n; k++) g.box(-3.65 + r * 0.06 + k * 0.5, 0.3, -0.52 + r * 0.46, 0.43, 0.18, 0.4, k === 10 && r === 2 ? "#e08a5f" : C.white, { b: 0.06 }); if (r === 3) { for (let k = 0; k < 3; k++) { g.box(-3.6 + k * 0.52, 0.3, 0.86, 0.45, 0.18, 0.4, C.white, { b: 0.06 }); g.box(0.4 + k * 0.5, 0.3, 0.86, 0.43, 0.18, 0.4, C.white, { b: 0.06 }); } g.box(-0.95, 0.3, 0.86, 2.2, 0.18, 0.4, C.white, { b: 0.06 }); } });
  L.part({ at: [2.9, G, 0.3], drop: 4, side: [2, 0], live: (o, t) => { o.x += 0.35 * Math.sin(t * 0.8); o.z += 0.2 * Math.sin(t * 1.1); } }, (g) => g.ball(0, 0.02, 0, 0.72, C.white, { sy: 0.62, sz: 1.35 }).box(0, 0.36, -0.55, 0.08, 0.14, 0.4, "#e08a5f", { b: 0.03 }));
  L.part({ drop: 4 }, (g) => { [[-0.2, -1.55, C.rose], [0.5, -1.3, C.blue], [1.2, -1.45, C.yellow], [1.9, -1.2, C.teal]].forEach(([x, z, c], k) => g.man(x, z, c, { y: G, ry: Math.PI + 0.5 * Math.sin(k), hair: k % 2 ? C.brown : C.ink })); g.at(-4.2, G, -1.4, 0, (q) => q.cyl(0, 0, 0, 0.55, 1.2, "#b9694a", { r2: 0.62 }).cyl(0, 1.16, 0, 0.52, 0.05, C.brown).tor(-0.62, 0.62, 0, 0.32, 0.09, "#b9694a", { ry: 0 })); });
  L.trim([-5.3, 1.8], [[-4.8, -4.8, 1.2], [4.9, -4.9, 1.15, 1], [4.5, -3.8, 0.85]]);
  L.part({ drop: 4 }, (g) => g.at(3.9, G, 1.7, FACE, (q) => { q.ball(0, 0.42, 0, 0.42, "#f3e6cc").cone(0, 0.6, 0, 0.36, 0.1, C.white, { rx: 0 }); }).bush(4.7, 1.1, 1, C.leaf, G).bush(4.9, 0.2, 0.85, C.pine, G));
}
