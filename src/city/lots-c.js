import { C, LEFT, FACE, poly, roundRect } from "./kit.js";
import { disc } from "./lots-b.js";

const wave = (t, w, p = 0) => 0.5 + 0.5 * Math.sin(t * w + p);
const G = 0.1;

/** Graha Bhakti Nusa: musala dan pelataran kompas kiblat. */
export function mosque(L, A) {
  const rose = A.area(420, 420, (q, w) => {
    q.fillStyle = "#f7f3e6"; q.fillRect(-4, -4, w + 8, w + 8); q.translate(210, 210); q.strokeStyle = "#1f86b8"; q.lineWidth = 9; for (const r of [198, 150]) { q.beginPath(); q.arc(0, 0, r, 0, 7); q.stroke(); }
    q.fillStyle = "#1f86b8"; for (let k = 0; k < 36; k++) { q.save(); q.rotate(k * Math.PI / 18); q.fillRect(-3, -192, 6, k % 3 ? 14 : 28); q.restore(); }
    for (let k = 0; k < 8; k++) { q.save(); q.rotate(k * Math.PI / 4); q.fillStyle = k % 2 ? "#8ccbe6" : "#1f86b8"; q.beginPath(); q.moveTo(0, k % 2 ? -92 : -140); q.lineTo(22, -24); q.lineTo(-22, -24); q.fill(); q.restore(); }
  });
  const B = "#2f9fce", W = C.white;
  L.ground("#e3eeee", [[-4.7, -4.2, 1.9, 2.8], [4.9, -4.8, 1.5, 1.6]]);
  L.part({ drop: 5 }, (g) => { g.box(0.9, G, -3.1, 6.6, 0.35, 4.5, "#cfe3ea").box(0.9, 0.42, -3.3, 5.8, 2.6, 3.8, W); for (let k = 0; k < 4; k++) arch(g, -1.05 + k * 1.3 + 0, 0.5, -1.36, 0.72, 1.7, B, 0); for (let k = 0; k < 2; k++) arch(g, -2.02, 0.5, -4 + k * 1.5, 0.72, 1.7, B, LEFT); });
  L.part({ drop: 5 }, (g) => { for (let k = 0; k < 5; k++) g.cyl(-1.75 + k * 1.33, 0.44, -1.0, 0.11, 2.2, W, { seg: 14 }).box(-1.75 + k * 1.33, 2.6, -1.0, 0.34, 0.18, 0.34, B); g.box(0.9, 2.76, -1.1, 6, 0.24, 0.9, W); });
  L.part({ drop: 6 }, (g) => { g.box(0.9, 3, -3.2, 6.2, 0.24, 4.3, B); for (let k = 0; k < 11; k++) g.box(-1.95 + k * 0.57, 3.2, -1.16, 0.26, 0.28, 0.16, W, { b: 0.04 }); for (let k = 0; k < 7; k++) g.box(-2.08, 3.2, -1.6 - k * 0.57, 0.16, 0.28, 0.26, W, { b: 0.04 }); });
  L.part({ drop: 6 }, (g) => { g.cyl(0.9, 3.2, -3.4, 1.62, 0.8, W, { seg: 40 }); for (let k = 0; k < 10; k++) { const a = (k / 10) * 6.283; g.box(0.9 + Math.cos(a) * 1.6, 3.4, -3.4 + Math.sin(a) * 1.6, 0.3, 0.42, 0.08, C.glass, { ry: Math.PI / 2 - a, rough: 0.15, night: 1 }); } });
  L.part({ drop: 8 }, (g) => g.turn(0.9, 3.98, -3.4, [[1.66, 0], [1.86, 0.5], [1.74, 1.1], [1.3, 1.72], [0.66, 2.2], [0.2, 2.5], [0.06, 2.9]], "ssssss", B, { seg: 44, rough: 0.3 }).cyl(0.9, 6.8, -3.4, 0.04, 0.5, C.gold, { seg: 8, b: 0.005 }).ball(0.9, 7, -3.4, 0.14, C.gold, { metal: 0.7, rough: 0.25 }).tor(0.9, 7.5, -3.4, 0.22, 0.05, C.gold, { arc: 4.6, rz: 2.4, metal: 0.7, rough: 0.25 }));
  L.part({ drop: 7 }, (g) => g.box(-3.3, G, -2, 1.3, 1, 1.3, W).cyl(-3.3, 1.05, -2, 0.48, 3.7, W, { seg: 24, r2: 0.42 }).cyl(-3.3, 2.7, -2, 0.52, 0.16, B).cyl(-3.3, 4.7, -2, 0.74, 0.18, B));
  L.part({ drop: 9 }, (g) => { g.cyl(-3.3, 4.86, -2, 0.36, 1.1, W, { seg: 20 }); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.cyl(-3.3 + Math.cos(a) * 0.62, 4.86, -2 + Math.sin(a) * 0.62, 0.03, 0.4, W, { seg: 6, b: 0.004 }); } g.tor(-3.3, 5.26, -2, 0.62, 0.035, W, { rx: Math.PI / 2 }).cyl(-3.3, 5.94, -2, 0.52, 0.12, B).turn(-3.3, 6.04, -2, [[0.42, 0], [0.5, 0.2], [0.36, 0.56], [0.05, 0.98]], "sss", B, { rough: 0.3 }).ball(-3.3, 7.08, -2, 0.09, C.gold, { metal: 0.7, rough: 0.25 }); });
  L.part({ drop: 4 }, (g) => g.cyl(-1.5, G, 1.1, 1.62, 0.16, C.gold, { seg: 48, metal: 0.5, rough: 0.3 }).at(-1.5, G + 0.172, 1.1, 0, (q) => q.put(disc(1.5, rose), q.m.clone().identity(), "#ffffff", { rough: 0.4 }), -Math.PI / 2));
  L.part({ at: [-1.5, G + 0.3, 1.1], drop: 5, turn: 3, plan: false, live: (o, t) => { const k = t % 8; o.ry += 0.9 + 1.5 * Math.exp(-k * 0.75) * Math.cos(k * 3.4); } }, (g) => g.cyl(0, -0.1, 0, 0.14, 0.24, C.gold, { metal: 0.6, rough: 0.25 }).ext(poly([[-0.17, 0], [0.17, 0], [0, 1.22]]), 0, 0.02, 0, 0.07, C.red, { rx: -Math.PI / 2, b: 0.015 }).ext(poly([[-0.17, 0], [0, -1.22], [0.17, 0]]), 0, 0.02, 0, 0.07, C.navy, { rx: -Math.PI / 2, b: 0.015 }));
  L.trim([-5.3, 1.4], [[-4.9, -4.8, 1.2, 3], [-4.2, -4, 0.95, 3], [4.9, -4.9, 1.2, 3], [5.1, -3.8, 0.9, 3]]);
  L.part({ drop: 5 }, (g) => phone(g, 3.5, 1.0, 2.05, A.shot(L.id, [0.004, 0.02, 0.152, 0.475], 300), C.navy));
  L.part({ drop: 4 }, (g) => g.man(1.1, 0.6, C.teal, { y: G, ry: 2.8, hair: C.white }).man(1.7, 1.2, C.sand, { y: G, ry: -2.6, hair: C.white }).man(-3.6, 1.6, C.sky, { y: G, ry: 1.2 }).bush(4.9, -0.3, 0.9, C.leaf, G));
}
/** Jendela lengkung. */
function arch(g, x, y, z, w, h, col, ry) { const s = roundRect(w, h, w / 2 - 0.01); g.at(x, y, z, ry, (q) => q.ext(s, 0, h / 2, 0, 0.1, col, { b: 0.02 }).ext(roundRect(w - 0.2, h - 0.2, w / 2 - 0.12), 0, h / 2, 0.05, 0.08, C.glass, { b: 0.01, rough: 0.15, night: 1 })); }
/** Ponsel berdiri menghadap pengunjung. */
function phone(g, x, z, w, reg, col, o = {}) {
  const h = w / reg.ratio;
  g.at(x, o.y ?? G, z, o.ry ?? FACE, (q) => q.slab(0, 0, 0, w + 0.9, 0.26, 1.1, 0.25, C.slate).panel(0, 0.24, 0, w + 0.24, h + 0.34, 0.3, 0.3, col, { b: 0.06, rough: 0.3 }).pic(0, 0.41 + h / 2, 0.155, w, h, reg, { glow: 0.25, night: 0.7, rough: 0.25 }));
}

/** Kriptografi & steganografi: brankas dengan roda sandi Caesar dan lukisan berisi pesan. */
export function vault(L, A) {
  const abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const wheel = (r0, r1, bg, fg, shift) => A.area(420, 420, (q, w) => { q.fillStyle = bg; q.fillRect(-4, -4, w + 8, w + 8); q.translate(210, 210); q.fillStyle = fg; q.textAlign = "center"; q.textBaseline = "middle"; q.font = `800 ${r0}px "Gabarito"`; [...abc].forEach((t, k) => { q.save(); q.rotate((k + shift) * Math.PI * 2 / 26); q.fillText(t, 0, -r1); q.restore(); }); });
  const outer = wheel(40, 180, "#e9ad2d", "#27303d", 0), inner = wheel(38, 176, "#fbf8f1", "#27303d", 0);
  const art = A.area(440, 330, (q, w, h) => { const n = 22, s = w / n; for (let a = 0; a < n; a++) for (let b = 0; b < h / s; b++) { const x = a / n, y = b * s / h, hill = 0.62 + 0.12 * Math.sin(x * 7) - 0.08 * Math.cos(x * 13), sun = Math.hypot(x - 0.72, (y - 0.3) * 0.75) < 0.13, j = ((a * 31 + b * 17) % 7) / 7; q.fillStyle = sun ? "#ffd257" : y > hill ? `hsl(${140 + j * 20} 38% ${34 + j * 12}%)` : `hsl(${200 + j * 10} 70% ${62 + j * 14 + y * 12}%)`; q.fillRect(a * s, b * s, s + 1, s + 1); } q.fillStyle = "#e4587c"; for (const [a, b] of [[4, 11], [5, 11], [6, 11], [7, 11], [7, 12], [5, 12], [3, 10], [3, 12], [2, 11], [4, 10], [4, 12]]) q.fillRect(a * s, b * s, s + 1, s + 1); });
  L.ground("#dcdfe4", [[-4.7, -4.6, 1.9, 1.8]]);
  L.part({ drop: 5 }, (g) => { g.box(0.8, G, -3, 7.2, 0.4, 5, C.slate).box(0.8, 0.45, -3.1, 6.8, 4.5, 4.4, "#39465a", { b: 0.1 }); for (const [a, b] of [[-2.35, 0.9], [-2.35, 4.4], [3.95, 0.9], [3.95, 4.4], [-2.35, 2.65], [3.95, 2.65]]) g.ball(a, b, -0.9, 0.14, C.light, { metal: 0.6, rough: 0.3, seg: 12 }); for (let k = 0; k < 3; k++) g.box(-2.66, 1.4, -4.4 + k * 1.3, 0.1, 2.4, 0.7, "#516079", { b: 0.03 }).box(-2.72, 1.9, -4.4 + k * 1.3, 0.05, 1.4, 0.4, C.glass, { b: 0.02, rough: 0.15, night: 1 }); });
  L.part({ drop: 6 }, (g) => { g.box(0.8, 4.92, -3.1, 7.3, 0.4, 4.9, C.gold, { b: 0.08, metal: 0.35, rough: 0.35 }).box(0.8, 5.3, -3.2, 5.4, 1, 3.4, "#39465a", { b: 0.08 }); });
  L.part({ at: [0.8, 6.25, -3.2], drop: 7, plan: false }, (g) => g.box(0, 0, 0, 2.1, 1.6, 0.9, C.gold, { b: 0.14, metal: 0.45, rough: 0.3 }).tor(0, 1.6, 0, 0.66, 0.17, C.light, { arc: Math.PI, metal: 0.6, rough: 0.25 }).cyl(0, 0.86, 0.42, 0.22, 0.08, C.ink, { rx: Math.PI / 2 }).box(0, 0.36, 0.46, 0.16, 0.5, 0.06, C.ink, { b: 0.02 }));
  L.part({ drop: 6 }, (g) => g.cyl(0.8, 2.7, -0.95, 2.05, 0.3, C.light, { rx: Math.PI / 2, seg: 56, metal: 0.5, rough: 0.3 }));
  L.part({ at: [0.8, 2.7, -0.62], drop: 6, turn: 0, plan: false }, (g) => g.cyl(0, 0, -0.06, 1.9, 0.16, C.gold, { rx: Math.PI / 2, seg: 56, metal: 0.4, rough: 0.35 }).at(0, 0, 0.105, 0, (q) => q.put(disc(1.84, outer), q.m.clone().identity(), "#ffffff", { night: 0.3 })));
  L.part({ at: [0.8, 2.7, -0.45], drop: 6, plan: false, live: (o, t) => { const k = t / 1.6, n = Math.floor(k), f = Math.min(1, (k - n) * 3.2); o.rz -= (n + f * f * (3 - 2 * f)) * Math.PI * 2 / 26 * 3; } }, (g) => { g.cyl(0, 0, -0.04, 1.42, 0.14, C.white, { rx: Math.PI / 2, seg: 56 }).at(0, 0, 0.105, 0, (q) => q.put(disc(1.38, inner), q.m.clone().identity(), "#ffffff", { night: 0.3 })).cyl(0, 0, 0.1, 0.86, 0.16, "#39465a", { rx: Math.PI / 2, seg: 40 }); for (let k = 0; k < 3; k++) g.at(0, 0, 0.32, 0, (q) => q.box(0, -0.06, 0, 1.5, 0.12, 0.12, C.light, { b: 0.03, metal: 0.6, rough: 0.25 }), 0, k * Math.PI / 3); g.cyl(0, 0, 0.24, 0.22, 0.24, C.gold, { rx: Math.PI / 2, metal: 0.5, rough: 0.3 }); });
  L.part({ drop: 5, turn: 0.6 }, (g) => g.at(-3.75, G, 0.3, -0.35, (q) => { q.cyl(-0.9, 0, -0.2, 0.06, 3, C.oak, { rz: -0.1, seg: 10 }).cyl(0.9, 0, -0.2, 0.06, 3, C.oak, { rz: 0.1, seg: 10 }).cyl(0, 0, -0.9, 0.06, 3, C.oak, { rx: 0.24, seg: 10 }).box(0, 0.75, 0.02, 2.7, 0.1, 0.36, C.oak).box(0, 0.84, 0, 3, 2.3, 0.16, C.gold, { b: 0.05, metal: 0.35, rough: 0.35 }).pic(0, 1.99, 0.09, 2.66, 2.0, art, { night: 0.5 }); }));
  L.part({ at: [-3.75, 2.3, 0.3], drop: 4, plan: false, live: (o, t) => { const a = t * 0.8; o.x += Math.cos(a) * 0.55; o.y += Math.sin(a * 1.3) * 0.35; } }, (g) => g.at(0, 0, 0, -0.35, (q) => q.tor(0, 0, 0.42, 0.46, 0.07, C.ink).cyl(0, 0, 0.4, 0.43, 0.03, "#dff3ff", { rx: Math.PI / 2, glass: true, rough: 0.04 }).cyl(0.34, -0.36, 0.42, 0.07, 0.75, C.red, { rz: Math.PI + 0.78, seg: 12 })));
  for (let k = 0; k < 3; k++) L.part({ at: [-1.7 + k * 1.05, G, 1.35], drop: 4, turn: 0.5, live: (o, t) => { o.y += 0.25 * Math.max(0, Math.sin(t * 2.2 - k * 1.1)); } }, (g) => { const from = "UPI"[k], to = abc[(abc.indexOf(from) + 3) % 26]; g.box(0, 0, 0, 0.85, 0.85, 0.85, [C.coral, C.sky, C.lime][k], { b: 0.09 }).pic(0, 0.43, 0.431, 0.6, 0.6, A.sign(to, [C.coral, C.sky, C.lime][k], "#27303d", 1, { size: 0.92 })).pic(-0.431, 0.43, 0, 0.6, 0.6, A.sign(from, [C.coral, C.sky, C.lime][k], "#fbf8f1", 1, { size: 0.92 }), { ry: LEFT }); });
  L.trim([-5.3, 1.8], [[-4.9, -4.9, 1.2, 1], [-4.1, -4.4, 0.95], [5.1, -4.9, 1.1]]);
  L.part({ drop: 5 }, (g) => g.board(3.9, 1.25, 3.5, A.shot(L.id), { color: C.light }).man(-2.4, 2, C.yellow, { y: G, ry: -2.2 }).man(1.7, 1, C.rose, { y: G, ry: 2.9, hair: C.brown }));
}

/** Rakun Games (web): pusat gim berwajah rakun. */
export function raccoon(L, A) {
  const F = "#8a5a3c", D = "#4a3328", K = "#f3dcb8", O = "#f0913c";
  L.ground("#efe0c8", [[4.7, -4.6, 1.8, 2.2]]);
  L.part({ drop: 5 }, (g) => g.slab(-0.2, G, -2.8, 7.2, 0.4, 5, 0.6, D).slab(-0.2, 0.46, -2.8, 6.6, 2.2, 4.4, 0.9, F, { b: 0.16 }).box(-0.2, 0.46, -0.56, 1.9, 1.6, 0.16, D, { b: 0.05 }).box(-0.65, 0.5, -0.46, 0.8, 1.45, 0.08, C.glass, { rough: 0.12, night: 1.2 }).box(0.25, 0.5, -0.46, 0.8, 1.45, 0.08, C.glass, { rough: 0.12, night: 1.2 }).win(-2.35, 1, -0.6, 1.2, 1, { frame: K }).win(1.95, 1, -0.6, 1.2, 1, { frame: K }));
  L.part({ drop: 7 }, (g) => g.slab(-0.2, 2.6, -2.8, 7, 3.4, 4.7, 1.3, F, { b: 0.3 }));
  L.part({ drop: 6 }, (g) => { g.ext(roundRect(3, 1.7, 0.8), -1.75, 4.35, -0.42, 0.24, D, { rz: 0.24, b: 0.08 }).ext(roundRect(3, 1.7, 0.8), 1.35, 4.35, -0.42, 0.24, D, { rz: -0.24, b: 0.08 }); g.ext(roundRect(2.6, 1.6, 0.75), -0.2, 3.4, -0.36, 0.5, K, { b: 0.16 }); g.ball(-0.2, 3.85, 0.02, 0.36, C.ink, { sy: 0.72, rough: 0.2 }); g.ext(poly([[-0.9, 0], [0, 1.25], [0.9, 0]]), -0.2, 4.75, -0.46, 0.2, K, { b: 0.05 }); });
  for (const s of [-1, 1]) L.part({ at: [-0.2 + s * 1.5, 4.35, -0.26], drop: 6, plan: false, live: (o, t) => { const k = (t + 1) % 4.2; o.sy *= k < 0.16 ? Math.abs(1 - k / 0.08) * 0.94 + 0.06 : 1; } }, (g) => g.cyl(0, 0, 0, 0.56, 0.12, C.white, { rx: Math.PI / 2 }).cyl(0, 0, 0.1, 0.36, 0.07, C.ink, { rx: Math.PI / 2, rough: 0.2, night: 0 }).cyl(0.12, 0.14, 0.17, 0.11, 0.03, C.white, { rx: Math.PI / 2, glow: 0.6, seg: 14 }));
  for (const s of [-1, 1]) L.part({ at: [-0.2 + s * 2.4, 5.7, -2.2], drop: 7, plan: false, live: (o, t) => { const k = (t * 0.6 + (s > 0 ? 0.3 : 0)) % 3; o.rz += k < 0.5 ? s * 0.16 * Math.sin(k * Math.PI * 4) : 0; } }, (g) => g.cone(0, 0, 0, 1.05, 1.7, F, { tip: 0.3, rz: -s * 0.22 }).cone(0, 0.12, 0.28, 0.72, 1.25, K, { tip: 0.2, rz: -s * 0.22 }));
  L.part({ at: [3.3, 0.4, -3.6], drop: 6, plan: false, live: (o, t) => { o.rz -= 0.12 + 0.1 * Math.sin(t * 2.2); } }, (g) => { for (let k = 0; k < 6; k++) g.ball(0.3 + 0.95 * Math.sin(k * 0.42), 0.5 + k * 0.78, 0, 0.78 - Math.abs(k - 2) * 0.09, k % 2 ? D : k === 5 ? K : F, { sy: 0.8 }); });
  L.part({ drop: 5 }, (g) => g.box(-0.2, 2.35, -0.28, 4.9, 0.5, 0.3, O, { b: 0.08 }).pic(-0.2, 2.6, -0.12, 4.4, 0.4, A.sign("RAKUN GAMES", "#f0913c", "#4a3328", 11, { size: 0.9 }), { night: 0.7 }));
  L.part({ at: [-3.8, G, 1.0], drop: 6, turn: 0.8, live: (o, t) => { o.rz += 0.04 * Math.sin(t * 1.7); } }, (g) => g.at(0, 0, 0, FACE + 0.25, (q) => { q.slab(0, 0, 0, 1.8, 0.3, 1.1, 0.2, D).cyl(0, 0.25, 0, 0.12, 0.5, D); const p = "#5b52c9"; q.ext(roundRect(2.7, 1.25, 0.6), 0, 1.5, 0, 0.55, p, { b: 0.16 }).ext(roundRect(0.95, 1.7, 0.45), -1.05, 1.2, 0, 0.55, p, { b: 0.16, rz: 0.32 * -1 }).ext(roundRect(0.95, 1.7, 0.45), 1.05, 1.2, 0, 0.55, p, { b: 0.16, rz: 0.32 }); q.box(-0.78, 1.44, 0.28, 0.6, 0.19, 0.14, C.white).box(-0.78, 1.235, 0.28, 0.19, 0.6, 0.14, C.white); [[0.55, 1.55, C.rose], [0.98, 1.55, C.yellow], [0.765, 1.76, C.lime], [0.765, 1.34, C.sky]].forEach(([a, b, c]) => q.cyl(a, b, 0.26, 0.13, 0.12, c, { rx: Math.PI / 2, seg: 16 })); for (const s of [-0.32, 0.32]) q.cyl(s, 1.1, 0.26, 0.2, 0.2, C.ink, { rx: Math.PI / 2 }); }));
  for (let k = 0; k < 5; k++) L.part({ at: [-2.2 + k * 1.0, 6.5 + 0.45 * Math.sin((k + 0.5) / 5 * Math.PI), -1.4], drop: 5 + k, turn: 3, plan: false, live: (o, t) => { o.y += 0.12 * wave(t, 2.4, -k * 0.8); o.ry += 0.35 * Math.sin(t * 1.2 - k * 0.6); } }, (g) => { const P = []; for (let n = 0; n < 10; n++) { const r = n % 2 ? 0.21 : 0.46, a = Math.PI / 2 + n * Math.PI / 5; P.push([Math.cos(a) * r, Math.sin(a) * r]); } g.ext(poly(P), 0, 0, 0, 0.2, C.yellow, { b: 0.05, night: 0.8 }); });
  L.trim([-1.2, 5.3], [[-4.9, -4.8, 1.2], [-4.6, -3.4, 0.95, 3], [5.1, -5, 1.1, 1]]);
  L.part({ drop: 5 }, (g) => g.board(3.9, 1.3, 3.6, A.shot(L.id), { color: O, post: D }).man(-1.4, 1.2, C.rose, { y: G, ry: 2.7 }).man(-0.6, 1.5, C.teal, { y: G, ry: -2.8, hair: C.brown }).man(0.9, 0.9, C.yellow, { y: G, ry: 3 }));
}

/** Rakun Games (mobile): menara ponsel dengan gelembung notifikasi dan kurir. */
export function handset(L, A) {
  const F = "#8a5a3c", D = "#4a3328", K = "#f3dcb8", O = "#f0913c";
  L.ground("#f2e4d2", [[-4.6, -4.2, 2, 2.8], [4.7, -4.5, 1.8, 2.2]]);
  L.part({ drop: 4 }, (g) => g.slab(-0.4, G, -2.7, 6.4, 0.5, 3.8, 0.7, D).slab(-0.4, 0.58, -2.7, 5.6, 0.36, 3.2, 0.6, O));
  L.part({ drop: 7 }, (g) => g.panel(-0.4, 0.9, -2.7, 4.7, 8.3, 0.95, 0.62, C.ink, { b: 0.12, rough: 0.3 }).box(2.0, 5.4, -2.7, 0.12, 1.1, 0.34, C.slate).box(-2.8, 6, -2.7, 0.12, 0.6, 0.34, C.slate));
  const im = [0.338, 0.0, 0.327, 1], reg = A.shot(L.id, im, 460);
  L.part({ drop: 6 }, (g) => { const w = 4.3, h = Math.min(7.7, w / reg.ratio); g.panel(-0.4, 1.15, -2.24, 4.36, 7.8, 0.1, 0.4, K).pic(-0.4, 5.05, -2.17, w, h, reg, { glow: 0.25, night: 0.7, rough: 0.3 }).panel(-0.4, 8.5, -2.16, 1.3, 0.3, 0.06, 0.14, C.ink); });
  const say = [["Pesanan selesai", C.lime, -3.1, 7.2, 0], ["Bayar Midtrans", C.sky, 2.5, 6.2, 1], ["Ulasan positif", C.yellow, -3.2, 4.4, 2]];
  say.forEach(([t, c, x, y, k]) => L.part({ at: [x, y, -1.9], drop: 4 + k, turn: 1, plan: false, live: (o, s) => { const q = (s * 0.3 + k / 3) % 1; o.y += 0.12 * Math.sin(s * 1.4 + k * 2); o.s *= 1 + 0.12 * Math.exp(-q * 14) * Math.sin(q * 60); } }, (g) => g.ext(roundRect(2.7, 0.86, 0.3), 0, 0, 0, 0.3, c, { b: 0.07 }).ext(poly([[-0.2, 0], [0.24, 0], [0.02, -0.4]]), x < 0 ? 0.7 : -0.7, -0.38, 0, 0.24, c, { b: 0.03 }).pic(0, 0, 0.158, 2.3, 0.46, A.sign(t, c, "#27303d", 5, { size: 0.8 }), { night: 0.6 })));
  L.part({ at: [-0.4, 9.2, -2.7], drop: 6, plan: false, live: (o, t) => { o.rz += 0.05 * Math.sin(t * 1.5); } }, (g) => { g.ball(0, 0.62, 0, 0.8, F, { sy: 0.85 }).ball(-0.34, 0.68, 0.52, 0.32, D, { sy: 0.8 }).ball(0.34, 0.68, 0.52, 0.32, D, { sy: 0.8 }).ball(-0.32, 0.74, 0.8, 0.12, C.white, { seg: 12 }).ball(0.32, 0.74, 0.8, 0.12, C.white, { seg: 12 }).ball(-0.32, 0.74, 0.9, 0.06, C.ink, { seg: 8 }).ball(0.32, 0.74, 0.9, 0.06, C.ink, { seg: 8 }).ball(0, 0.42, 0.68, 0.3, K, { sy: 0.7 }).ball(0, 0.52, 0.96, 0.1, C.ink, { seg: 10 }); for (const s of [-1, 1]) g.cone(s * 0.5, 1.02, 0, 0.3, 0.52, F, { rz: -s * 0.3, tip: 0.1 }).cone(s * 0.5, 1.06, 0.1, 0.19, 0.38, K, { rz: -s * 0.3, tip: 0.07 }); });
  L.part({ at: [-1.5, G, 1.2], drop: 4, side: [-3, 0], live: (o, t) => { o.x += 1.4 * Math.sin(t * 0.7); o.y += 0.03 * Math.abs(Math.sin(t * 9)); o.sx *= Math.cos(t * 0.7) > 0 ? -1 : 1; } }, (g) => { g.cyl(-0.62, 0.26, -0.06, 0.26, 0.12, C.ink, { rx: Math.PI / 2 }).cyl(0.62, 0.26, -0.06, 0.26, 0.12, C.ink, { rx: Math.PI / 2 }).box(0.05, 0.3, 0, 1, 0.16, 0.36, O, { b: 0.06 }).box(0.5, 0.42, 0, 0.66, 0.34, 0.4, O, { b: 0.1 }).cyl(-0.55, 0.42, 0, 0.05, 0.72, C.slate, { rz: -0.2, seg: 8 }).box(-0.43, 1.08, 0, 0.08, 0.08, 0.6, C.ink, { b: 0.02 }).box(0.72, 0.78, 0, 0.62, 0.62, 0.62, K, { b: 0.05 }).box(0.72, 1.0, 0, 0.64, 0.12, 0.64, D, { b: 0.01 }); g.man(0.1, 0, F, { y: 0.72, ry: -1.57, hair: O }); });
  L.part({ drop: 4 }, (g) => { [[2.4, 0.4, 0.9], [3.2, 0.6, 0.75], [2.75, 0.45, 0.7]].forEach(([x, z, s], k) => g.at(x, k === 2 ? G + 0.88 : G, z, 0.2 * k, (q) => q.box(0, 0, 0, s, s, s, k % 2 ? "#d9ab74" : "#c8955a", { b: 0.03 }).box(0, 0.001, 0, 0.16, s + 0.01, s + 0.012, K, { b: 0.004 }))); g.man(3.9, 1.5, C.teal, { y: G, ry: -1.2 }).man(4.4, 0.8, C.rose, { y: G, ry: -1.8, hair: C.brown }); });
  L.trim([-5.3, 1.8], [[-4.9, -4.8, 1.2], [-4.2, -3.5, 0.95, 3], [4.9, -4.8, 1.15, 1], [4.6, -3.6, 0.9]]);
}

/** HoloSong: stasiun radio berbentuk radio raksasa. */
export function radio(L, A) {
  const P = "#e86f8f", S = "#fbe3e4";
  L.ground("#efe3e2", [[-4.8, -4.4, 1.7, 2.4]]);
  L.part({ drop: 4 }, (g) => { g.slab(0.1, G, -2.7, 8.4, 0.3, 4.2, 0.5, C.slate); for (const x of [-3, 3.2]) g.box(x, 0.38, -2.7, 0.9, 0.5, 2.6, C.brown, { b: 0.08 }); });
  L.part({ drop: 7 }, (g) => g.panel(0.1, 0.8, -2.7, 8.2, 5, 2.8, 0.8, P, { b: 0.22 }).panel(0.1, 1.05, -1.3, 7.6, 4.5, 0.16, 0.6, S, { b: 0.06 }));
  L.part({ drop: 6 }, (g) => { g.cyl(-2.05, 3.0, -1.24, 1.5, 0.16, C.brown, { rx: Math.PI / 2, seg: 48 }); for (let r = 0; r < 5; r++) g.tor(-2.05, 3.0, -1.06, 0.28 + r * 0.27, 0.055, r % 2 ? C.gold : S, { metal: r % 2 ? 0.5 : 0, rough: 0.35 }); });
  L.part({ at: [-2.05, 3.0, -1.06], drop: 6, plan: false, live: (o, t) => { o.s *= 1 + 0.1 * Math.max(0, Math.sin(t * 6.2)) * wave(t, 0.9); } }, (g) => g.ball(0, 0, 0, 0.3, C.gold, { sz: 0.6, metal: 0.5, rough: 0.3 }));
  L.part({ drop: 5 }, (g) => g.panel(1.85, 2.65, -1.12, 3.7, 2.35, 0.18, 0.14, C.ink).pic(1.85, 3.825, -1.02, 3.5, 3.5 / 1.717, A.shot(L.id), { glow: 0.22, night: 0.7 }));
  for (let k = 0; k < 3; k++) L.part({ at: [0.75 + k * 1.1, 1.85, -1.06], drop: 5 + k, plan: false, live: (o, t) => { o.rz += (k === 1 ? 1 : 0.4) * Math.sin(t * (0.6 + k * 0.25) + k); } }, (g) => g.cyl(0, 0, -0.1, 0.42, 0.34, [C.brown, C.gold, C.brown][k], { rx: Math.PI / 2, r2: 0.36, metal: k === 1 ? 0.5 : 0, rough: 0.35 }).box(0, 0.08, 0.26, 0.07, 0.26, 0.04, C.white, { b: 0.01 }));
  L.part({ drop: 6 }, (g) => g.tor(0.1, 5.75, -2.7, 1.9, 0.17, C.brown, { arc: Math.PI }).cyl(-1.8, 5.6, -2.7, 0.28, 0.3, C.gold, { metal: 0.5, rough: 0.3 }).cyl(2, 5.6, -2.7, 0.28, 0.3, C.gold, { metal: 0.5, rough: 0.3 }));
  L.part({ at: [3.3, 5.7, -3.3], drop: 7, plan: false, live: (o, t) => { o.rz += 0.03 * Math.sin(t * 2.3); } }, (g) => g.cyl(0, 0, 0, 0.2, 0.3, C.slate).cyl(0, 0.2, 0, 0.055, 3.6, C.light, { rz: -0.32, seg: 10, metal: 0.6, rough: 0.25 }).ball(1.18, 3.68, 0, 0.17, C.rose, { glow: 0.3, night: 3, seg: 14 }));
  const note = (g, c) => g.ball(-0.24, 0, 0, 0.27, c, { sy: 0.78, rz: 0.3 }).box(-0.02, 0.05, 0, 0.09, 1.05, 0.1, c, { b: 0.03 }).box(0.24, 0.88, 0, 0.6, 0.22, 0.1, c, { rz: -0.35, b: 0.04 });
  [[-3.6, 6.4, C.sky], [-1.2, 8.2, C.yellow], [1.2, 7.9, C.lime]].forEach(([x, y, c], k) => L.part({ at: [x, y, -1.8], drop: 4 + k, turn: 2, plan: false, live: (o, t) => { o.y += 0.28 * Math.sin(t * 1.3 + k * 2); o.rz += 0.2 * Math.sin(t * 1.1 + k); } }, (g) => g.at(0, 0, 0, FACE, (q) => note(q, c), 0, 0, 1.15)));
  L.part({ at: [-3.6, G, 1.0], drop: 5 }, (g) => g.at(0, 0, 0, FACE, (q) => { q.box(0, 0, -0.05, 0.16, 1.2, 0.16, C.slate).ext(roundRect(3, 1.25, 0.34), 0, 1.7, 0, 0.3, C.indigo, { b: 0.08 }).ext(poly([[-0.3, 0], [0.35, 0], [-0.1, -0.5]]), -0.8, 1.12, 0, 0.26, C.indigo, { b: 0.03 }).pic(0, 1.7, 0.158, 2.6, 0.87, A.sign("Lagu baru\nsudah rilis", "#4a55d8", "#ffffff", 3, { size: 0.78 }), { night: 0.8 }); }));
  L.trim([-1, 5.3], [[-4.9, -4.9, 1.2, 2], [-4.3, -3.6, 0.95, 2], [5.1, -4.9, 1.15, 2]]);
  L.part({ drop: 4 }, (g) => { [[-0.9, 0.6, C.white, "#9ed6f3"], [0, 1.1, C.navy, "#f6d77a"], [1.1, 0.7, C.sky, C.pink]].forEach(([x, z, c, h], k) => g.man(x, z, c, { y: G, ry: Math.PI + (k - 1) * 0.3, hair: h })); g.box(3.6, G, 0.9, 1.9, 0.44, 0.6, C.wood).box(3.6, 0.52, 0.9, 2, 0.1, 0.72, C.cream).bush(4.9, 1.5, 0.9, C.leaf, G); });
}
