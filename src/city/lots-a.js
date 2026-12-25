import { C, LEFT, FACE, poly, roundRect } from "./kit.js";

const wave = (t, w, p = 0) => 0.5 + 0.5 * Math.sin(t * w + p);
const G = 0.1; // tebal alas

/** Forensa: laboratorium yang memindai dokumen raksasa. */
export function forensa(L, A) {
  const doc = A.area(360, 470, (q, w, h) => {
    q.fillStyle = "#fffdf6"; q.fillRect(-4, -4, w + 8, h + 8); q.strokeStyle = "#4a55d8"; q.lineWidth = 8; q.strokeRect(22, 22, w - 44, h - 44);
    q.fillStyle = "#27303d"; q.textAlign = "center"; q.font = '800 46px "Gabarito"'; q.fillText("IJAZAH", w / 2, 92);
    q.fillStyle = "#b9c3d6"; for (let i = 0; i < 7; i++) q.fillRect(60, 132 + i * 30, (w - 120) * [1, 0.86, 0.95, 0.6, 1, 0.9, 0.5][i], 11);
    q.fillStyle = "#df4a35"; q.beginPath(); q.arc(w - 104, h - 92, 40, 0, 7); q.fill(); q.fillStyle = "#4a55d8"; q.fillRect(60, h - 104, 120, 8); q.fillRect(60, h - 76, 84, 8);
  });
  L.ground("#e4e8f1", [[-4.1, -4.2, 2.8, 2.6], [4.6, -4.6, 1.9, 2]]);
  L.part({ drop: 6 }, (g) => g.box(1.3, G, -3.1, 6.2, 0.4, 4.3, C.indigo).box(1.3, G + 0.38, -3.1, 6, 2.6, 4.1, C.white).wins(0.4, 0.95, -1.05, 3, 1, 1.25, 1, 0.9, 1.2).wins(-1.72, 0.95, -3.1, 3, 1, 1.25, 1, 0.9, 1.2, { ry: LEFT, seed: 2 }));
  L.part({ drop: 7 }, (g) => g.box(1.3, 3.05, -3.1, 6.3, 0.2, 4.4, C.light).box(2.1, 3.2, -3.4, 4.2, 1.9, 3.2, C.indigo).box(2.1, 3.85, -1.82, 3.5, 0.62, 0.1, C.glass, { rough: 0.15, night: 0.9 }).box(-0.02, 3.85, -3.4, 0.1, 0.62, 2.5, C.glass, { rough: 0.15, night: 0.9 }));
  L.part({ drop: 7 }, (g) => g.box(2.1, 5.08, -3.4, 4.4, 0.18, 3.4, C.white).box(3.3, 5.24, -4, 1, 0.5, 0.9, C.light).cyl(3.3, 5.72, -4, 0.32, 0.06, C.slate).box(-0.9, 3.23, -4.3, 0.9, 0.5, 0.8, C.light));
  L.part({ drop: 4 }, (g) => g.box(3.2, G, -0.5, 2.1, 0.16, 1.1, C.light).door(3.2, G + 0.16, -1.04, 1.1, 1.75, C.indigo).box(3.2, 2.35, -0.55, 2.2, 0.14, 1.2, C.white).cyl(2.3, G + 0.1, -0.1, 0.06, 2.2, C.slate).cyl(4.1, G + 0.1, -0.1, 0.06, 2.2, C.slate));
  L.part({ drop: 5 }, (g) => g.box(1.5, 5.24, -1.95, 2.9, 0.86, 0.16, C.white).pic(1.5, 5.67, -1.86, 2.7, 0.7, A.sign("Forensa", "#fbf8f1", "#4a55d8", 3.86), { night: 0.7 }));
  L.part({ drop: 6, turn: 0.5 }, (g) => g.at(-3.3, G, -0.4, FACE, (q) => { q.slab(0, 0, 0, 4, 0.3, 1.5, 0.3, C.slate); q.panel(0, 0.3, -0.05, 2.9, 3.8, 0.14, 0.12, C.cream, { rx: 0 }); q.pic(0, 2.2, 0.05, 2.7, 3.55, doc, { night: 0.35 }); }));
  L.part({ drop: 6 }, (g) => g.at(-3.3, G, -0.4, FACE, (q) => { for (const x of [-1.72, 1.72]) q.box(x, 0.28, 0, 0.26, 4.2, 0.5, C.ink); q.box(0, 4.42, 0, 3.9, 0.34, 0.6, C.ink).ball(1.2, 4.6, 0.32, 0.09, C.lime, { glow: 1.2, seg: 10 }); }));
  L.part({ at: [-3.3, G, -0.4], drop: 5, plan: false, live: (o, t) => { o.y += 0.7 + 3.1 * wave(t, 1.1); } }, (g) => g.at(0, 0, 0, FACE, (q) => q.box(0, 0, 0.2, 3.3, 0.13, 0.34, C.slate).box(0, 0.03, 0.36, 2.9, 0.07, 0.05, "#7fe7ff", { glow: 2.4, night: 1.5 })));
  L.part({ at: [-0.2, 3.24, -2], drop: 6, turn: 1, plan: false }, (g) => g.at(0, 0, 0, FACE, (q) => { q.tor(0, 1.28, 0, 0.98, 0.13, C.gold, { metal: 0.5, rough: 0.3 }).cyl(0, 1.28, 0, 0.94, 0.05, "#cfe9f7", { glass: true, rx: Math.PI / 2, rough: 0.05 }).cyl(0.68, 0.5, 0, 0.12, 0.3, C.gold, { rz: 0.72, metal: 0.5, rough: 0.3 }).cyl(1.45, -0.4, 0, 0.17, 1.2, C.brown, { rz: 0.72 }); }));
  L.part({ at: [0.2, G, 1.2], drop: 3 }, (g) => g.box(0, 0, 0, 1.9, 0.06, 1.4, C.white, { ry: -0.2 }).pic(0, 0.07, 0, 1.6, 0.8, A.sign("ASLI", "#fbf8f1", "#df4a35", 2), { rx: -Math.PI / 2, rz: -0.2 }));
  L.part({ at: [0.2, G + 0.08, 1.2], drop: 5, live: (o, t) => { const k = (t * 0.45) % 1; o.y += k < 0.12 ? 1.1 * (1 - k / 0.12) : k < 0.3 ? 0 : 1.1 * Math.min(1, (k - 0.3) / 0.25); } }, (g) => g.box(0, 0, 0, 1.5, 0.3, 0.9, C.red, { ry: -0.2 }).turn(0, 0.3, 0, [[0, 0], [0.3, 0], [0.13, 0.3], [0.13, 0.6], [0.3, 0.86], [0.24, 1.12], [0, 1.2]], "fsssss", C.wood));
  L.trim([-5.2, 1.6], [[-5, -4.6, 1.1], [-3.7, -4.7, 1.25, 3], [5, -4.9, 1.1, 1]]);
  L.part({ drop: 5 }, (g) => g.board(4.0, 1.3, 3.6, A.shot(L.id)).man(-1, 1.7, C.rose, { ry: -0.6, y: G }).man(2.4, 0.3, C.navy, { ry: 2, y: G, hair: C.brown }));
}

/** Portal berita: gedung redaksi dengan bola dunia dan pita berita berputar. */
export function winnicode(L, A) {
  const tape = A.area(1500, 90, (q, w, h) => { q.fillStyle = "#e4587c"; q.fillRect(-4, -4, w + 8, h + 8); q.fillStyle = "#fff"; q.font = '800 62px "Gabarito"'; q.textBaseline = "middle"; q.textAlign = "center"; ["BERITA TERKINI", "CUACA BMKG", "KLASEMEN LIGA"].forEach((t, i) => q.fillText(t, w * (i + 0.5) / 3, h / 2 + 4)); });
  const globe = A.area(512, 256, (q, w, h) => {
    q.fillStyle = "#4aa8dd"; q.fillRect(-4, -4, w + 8, h + 8); q.fillStyle = "#8cc66a";
    for (const [x, y, a, b, r] of [[90, 80, 60, 34, 0.3], [130, 165, 26, 52, -0.2], [260, 78, 46, 26, 0], [272, 145, 34, 46, 0.2], [370, 80, 84, 40, 0.1], [430, 175, 32, 20, 0], [385, 135, 30, 13, 0.4]]) { q.beginPath(); q.ellipse(x, y, a, b, r, 0, 7); q.fill(); }
  });
  L.ground("#f3e2e4", [[-4.6, -3.6, 1.9, 3.8]]);
  L.part({ drop: 6 }, (g) => { g.box(0.6, G, -3, 7.6, 0.4, 4.6, C.rose).box(0.6, 0.45, -3, 7.4, 2.7, 4.4, C.white); g.wins(-2.92, 1, -3, 3, 1, 1.35, 1, 0.95, 1.5, { ry: LEFT, seed: 3 }); g.box(0.6, 0.62, -0.78, 6.8, 1.75, 0.08, C.glass, { rough: 0.12, night: 0.9 }); for (let k = 0; k < 8; k++) g.box(-2.8 + k * 0.97, 0.6, -0.74, 0.09, 1.8, 0.1, C.white, { b: 0.02 }); g.box(0.6, 2.95, -3, 7.7, 0.24, 4.7, C.pink); });
  L.part({ drop: 7 }, (g) => { g.box(1.4, 3.15, -3.3, 5.4, 3.7, 3.6, C.pink).wins(-1.27, 3.6, -3.3, 2, 2, 1.5, 1.6, 0.95, 1.1, { ry: LEFT, seed: 6 }); });
  L.part({ drop: 5 }, (g) => g.panel(1.4, 3.42, -1.46, 5, 3.05, 0.2, 0.1, C.ink).pic(1.4, 4.95, -1.34, 4.7, 4.7 / 1.68, A.shot(L.id), { glow: 0.2, night: 0.6 }));
  L.part({ drop: 6 }, (g) => g.box(1.4, 6.85, -3.3, 5.7, 0.22, 3.9, C.rose).cyl(1.4, 7.05, -3.3, 0.9, 0.3, C.light).cyl(1.4, 7.3, -3.3, 0.14, 0.4, C.slate));
  L.part({ at: [1.4, 8.72, -3.3], drop: 7, plan: false, live: (o, t) => { o.ry += t * 0.35; } }, (g) => {
    const p = [], n = [], u = [], i = [], R = 1.2, W = 28, H = 14;
    for (let a = 0; a <= H; a++) for (let b = 0; b <= W; b++) { const f = (a / H) * Math.PI, q = (b / W) * Math.PI * 2, x = Math.sin(f) * Math.sin(q), y = Math.cos(f), z = Math.sin(f) * Math.cos(q); p.push(x * R, y * R, z * R); n.push(x, y, z); u.push(globe.u0 + (globe.u1 - globe.u0) * b / W, globe.v1 + (globe.v0 - globe.v1) * a / H); if (a < H && b < W) { const o = a * (W + 1) + b; i.push(o, o + W + 1, o + 1, o + 1, o + W + 1, o + W + 2); } }
    g.at(0, 0, 0, 0, (q) => q.put({ p, n, u, i }, q.m.clone().identity(), "#ffffff", { rough: 0.4, night: 0.35 }));
  });
  L.part({ at: [1.4, 8.4, -3.3], drop: 7, plan: false, live: (o, t) => { o.ry -= t * 0.5; } }, (g) => g.wrap(0, 0, 0, 1.72, 0.62, tape, { times: 1, night: 0.9, glow: 0.1 }).at(0, 0, 0, 0, (q) => { for (const y of [0, 0.62]) q.tor(0, y, 0, 1.72, 0.05, C.white, { rx: Math.PI / 2 }); }));
  L.part({ drop: 4 }, (g) => g.at(-3.4, G, 1.1, -0.25, (q) => { q.box(0, 0, 0, 2.4, 0.95, 1.1, C.rose).box(0, 0.93, 0.05, 2.6, 0.1, 1.3, C.white).box(0, 1, -0.45, 2.4, 1.2, 0.14, C.white); for (const x of [-1.14, 1.14]) q.box(x, 1, 0.45, 0.1, 1.25, 0.1, C.white); for (let k = 0; k < 4; k++) q.box(-0.85 + k * 0.56, 1.03, 0.15, 0.44, 0.1 + (k % 2) * 0.12, 0.6, k % 2 ? C.light : C.cream, { b: 0.02 }); q.awning(0, 2.42, -0.45, 2.7, 1.35, C.rose, C.white); }));
  L.part({ drop: 4 }, (g) => g.at(-4.7, 6.2 - 6.03, -3.9, 0.3, (q) => { q.cyl(0, 0, 0, 0.09, 2.6, C.slate).cyl(0, 2.6, 0, 0.12, 0.2, C.slate).turn(0, 2.95, 0.1, [[0, 0], [0.5, 0.1], [0.92, 0.42], [0.86, 0.46], [0.46, 0.18], [0, 0.1]], "ssbss", C.white, { rx: 1.0 }).cyl(0, 2.95, 0.1, 0.03, 0.75, C.rose, { rx: 1.0, seg: 8, b: 0.005 }); }));
  L.trim([-1.2, 5.4], [[-4.7, -5, 1, 1]]);
  L.part({ drop: 4 }, (g) => g.man(-3.3, 0.25, C.navy, { y: G }).man(-2.4, 2.1, C.yellow, { ry: 2.6, y: G }).man(3.4, 1, C.teal, { ry: 0.6, y: G, hair: C.brown }).bush(4.8, 0.6, 1.1, C.leaf, G).bush(4.9, -0.4, 0.9, C.pine, G).box(1.2, G, 0.7, 2.2, 0.4, 0.7, C.wood).box(1.2, 0.5, 0.7, 2.3, 0.1, 0.8, C.cream));
}

/** Penilaian wawancara AI: studio terbuka, dua kursi, kamera, dan piala capstone. */
export function interview(L, A) {
  const face = A.area(300, 300, (q, w) => {
    q.fillStyle = "#13294f"; q.fillRect(-4, -4, w + 8, w + 8); q.strokeStyle = "#7fe0ff"; q.lineWidth = 3; q.fillStyle = "#7fe0ff";
    const P = []; for (let r = 0; r < 4; r++) for (let a = 0; a < 6 + r * 2; a++) { const g = (a / (6 + r * 2)) * 6.283; P.push([150 + Math.cos(g) * r * 32, 150 + Math.sin(g) * r * 41]); }
    P.forEach((a, i) => P.forEach((b, k) => { if (k > i && Math.hypot(a[0] - b[0], a[1] - b[1]) < 46) { q.globalAlpha = 0.55; q.beginPath(); q.moveTo(...a); q.lineTo(...b); q.stroke(); } })); q.globalAlpha = 1; P.forEach((a) => { q.beginPath(); q.arc(...a, 5, 0, 7); q.fill(); });
  });
  L.ground("#f1e6cd", [[-4.4, -4.4, 2.2, 2.2]]);
  L.part({ drop: 4 }, (g) => g.slab(0.6, G, -2, 8.4, 0.24, 6, 0.25, C.blue).slab(0.6, 0.32, -2, 8, 0.08, 5.6, 0.2, C.wood));
  L.part({ drop: 7 }, (g) => { g.box(0.6, 0.4, -4.75, 8.2, 4.1, 0.26, C.white).box(0.6, 0.4, -4.6, 8, 0.3, 0.08, C.blue); });
  L.part({ drop: 7, side: [3, 0] }, (g) => { g.box(4.62, 0.4, -2.1, 0.24, 4.1, 5.4, "#dfe9fb"); for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) g.box(4.46, 0.75 + r * 0.92, -4.3 + c * 0.82, 0.1, 0.8, 0.7, (r + c) % 2 ? C.blue : "#86b1ee", { b: 0.05 }); });
  L.part({ drop: 6 }, (g) => g.panel(-0.2, 1.35, -4.5, 4.4, 3.0, 0.18, 0.1, C.ink).pic(-0.2, 2.85, -4.39, 4.1, 4.1 / 1.502, A.shot(L.id), { glow: 0.22, night: 0.6 }).panel(3.1, 1.9, -4.5, 1.7, 1.7, 0.16, 0.1, C.ink).pic(3.1, 2.75, -4.4, 1.5, 1.5, face, { glow: 0.35, night: 0.8 }));
  const chair = (q, col) => q.box(0, 0.42, 0, 0.9, 0.18, 0.85, col, { b: 0.07 }).box(-0.42, 0.55, 0, 0.16, 0.95, 0.85, col, { b: 0.07 }).cyl(0, 0, 0, 0.36, 0.08, C.slate).cyl(0, 0.05, 0, 0.07, 0.4, C.slate);
  L.part({ drop: 4, turn: 1 }, (g) => g.at(-1.6, 0.4, -2, -0.15, (q) => chair(q, C.coral)).man(-1.55, -2, C.navy, { y: 0.96, ry: 1.4 }));
  L.part({ drop: 4, turn: -1 }, (g) => g.at(2.3, 0.4, -2, Math.PI + 0.15, (q) => chair(q, C.teal)));
  L.part({ at: [2.25, 0.98, -2], drop: 5, plan: false, live: (o, t) => { o.y += 0.03 * wave(t, 2.2); o.ry += Math.sin(t * 0.8) * 0.14; } }, (g) => g.box(0, 0, 0, 0.62, 0.72, 0.5, C.light, { b: 0.12 }).box(0, 0.8, 0, 0.72, 0.56, 0.58, C.white, { b: 0.16 }).box(-0.32, 0.9, 0, 0.1, 0.34, 0.46, C.ink, { b: 0.04 }).ball(-0.375, 1.08, -0.11, 0.05, "#7fe0ff", { glow: 2, seg: 10 }).ball(-0.375, 1.08, 0.11, 0.05, "#7fe0ff", { glow: 2, seg: 10 }).cyl(0, 1.34, 0, 0.03, 0.26, C.slate, { seg: 8, b: 0.005 }).ball(0, 1.64, 0, 0.08, C.coral, { seg: 10 }));
  L.part({ drop: 4 }, (g) => g.cyl(0.35, 0.4, -2, 0.62, 0.08, C.white).cyl(0.35, 0.4, -2, 0.08, 0.62, C.slate).cyl(0.35, 1.0, -2, 0.7, 0.09, C.white).cyl(0.35, 1.08, -2, 0.13, 0.06, C.ink).cyl(0.35, 1.1, -2, 0.03, 0.5, C.ink, { seg: 8, b: 0.005 }).ball(0.35, 1.72, -2, 0.16, C.red, { sy: 1.35, seg: 14 }));
  L.part({ drop: 6 }, (g) => { g.box(0.6, 4.5, -4.7, 8.4, 0.2, 0.34, C.slate).box(0.6, 4.5, -2.6, 8.4, 0.16, 0.2, C.slate).box(-3.5, 4.5, -3.6, 0.16, 0.16, 2.3, C.slate).box(4.7, 4.5, -2.4, 0.3, 0.2, 5, C.slate); for (const x of [-2.4, 0.4, 3]) g.at(x, 4.5, -2.6, 0, (q) => q.cyl(0, -0.62, 0.15, 0.3, 0.5, C.ink, { rx: 0.4, r2: 0.2 }).cyl(0, -0.66, 0.13, 0.25, 0.05, "#fff3cf", { rx: 0.4, glow: 1.1, night: 2.4 })); });
  L.part({ drop: 5 }, (g) => g.at(-2.9, 0.4, 0.1, 0.95, (q) => { for (const a of [0, 2.1, 4.2]) q.cyl(Math.cos(a) * 0.36, 0, Math.sin(a) * 0.36, 0.045, 1.5, C.ink, { seg: 8, rz: Math.cos(a) * 0.24, rx: -Math.sin(a) * 0.24 }); q.box(0, 1.42, 0, 0.6, 0.56, 0.95, C.ink, { b: 0.08 }).cyl(0, 1.7, -0.45, 0.22, 0.42, C.slate, { rx: -Math.PI / 2 }).cyl(0, 1.7, -0.85, 0.18, 0.04, C.glass, { rx: -Math.PI / 2, rough: 0.1 }).cyl(0.1, 2.0, 0.15, 0.26, 0.12, C.slate, { rz: Math.PI / 2 }).ball(0.2, 1.88, 0.42, 0.05, C.red, { glow: 2, seg: 8 }); }));
  L.part({ at: [-3.9, G, -1.6], drop: 6, turn: 2 }, (g) => { g.box(0, 0, 0, 1.5, 0.7, 1.5, C.navy).box(0, 0.7, 0, 1.1, 0.24, 1.1, C.blue); g.turn(0, 0.92, 0, [[0, 0], [0.42, 0], [0.42, 0.1], [0.12, 0.26], [0.1, 0.62], [0.36, 0.86], [0.62, 1.3], [0.68, 1.95], [0.6, 1.95], [0.5, 1.35], [0, 1.0]], "ffsssssfss", C.gold, { metal: 0.65, rough: 0.25 }); for (const s of [-1, 1]) g.tor(s * 0.72, 2.45, 0, 0.3, 0.07, C.gold, { metal: 0.65, rough: 0.25 }); });
  L.trim([-5.2, 2], [[-4.9, -4.8, 1.1], [-3.9, -5, 0.9, 1]]);
  L.part({ drop: 4 }, (g) => g.at(4.1, G, 1.55, FACE, (q) => q.box(0, 0, 0, 2.9, 0.9, 0.24, C.blue).pic(0, 0.45, 0.13, 2.7, 0.72, A.sign("Best Capstone", "#2c6fd6", "#ffffff", 3.75), { night: 0.6 })).man(-1.6, 1.6, C.yellow, { y: G, ry: -2.6 }).man(-0.9, 1.8, C.rose, { y: G, ry: 2.9, hair: C.brown }).bush(2, 1.7, 1, C.leaf, G));
}

/** Dokumentasi: perpustakaan dari tumpukan buku raksasa. */
export function docs(L, A) {
  L.ground("#dfe7e2", [[-4.4, -3.8, 2.4, 3.2], [4.4, -4.6, 2.2, 2]]);
  const book = (g, w, h, d, cover, page = "#fbf4e2") => { g.box(0, 0, 0, w, 0.16, d, cover, { b: 0.06 }).box(0, h - 0.16, 0, w, 0.16, d, cover, { b: 0.06 }).box(0, 0.14, 0.05, w - 0.36, h - 0.28, d - 0.3, page, { b: 0.02, rough: 0.9 }).box(0, 0, -d / 2 + 0.05, w, h, 0.2, cover, { b: 0.08 }); for (let k = 1; k < 5; k++) g.box(0, 0.14 + (h - 0.28) * k / 5, 0.05, w - 0.33, 0.025, d - 0.27, "#e4d9bd", { b: 0.005 }); };
  const vol = [[0.2, -2.4, 7.4, 1.75, 4.8, C.indigo, 0.05], [0.5, -2.5, 6.6, 1.35, 4.3, C.coral, -0.12], [0.1, -2.4, 6.2, 1.2, 4.1, C.teal, 0.16], [0.4, -2.5, 5.4, 1.0, 3.7, C.yellow, -0.08]];
  let y = G;
  vol.forEach(([x, z, w, h, d, col, r], k) => { const base = y; L.part({ at: [x, base, z], drop: 6 + k, turn: k % 2 ? 0.7 : -0.7, plan: !k }, (g) => g.at(0, 0, 0, r, (q) => { book(q, w, h, d, col); if (!k) { q.door(-1.1, 0.06, d / 2 - 0.1, 0.95, 1.4, C.navy); q.wins(1.7, 0.45, d / 2 - 0.12, 3, 1, 1.05, 1, 0.72, 0.8, { night: 1 }); } else q.wins(0, h * 0.28, d / 2 - 0.12, 4 - (k > 2 ? 1 : 0), 1, 1.2, 1, 0.7, h * 0.46, { seed: k, night: 1 }); q.wins(-w / 2 + 0.16, h * 0.28, 0.1, 3, 1, 1.1, 1, 0.66, h * 0.44, { ry: LEFT, seed: k + 4 }); })); y += h; });
  const top = y;
  L.part({ at: [0.4, top, -2.5], drop: 8, plan: false }, (g) => { for (const s of [-1, 1]) { const S = [[0, 0.12], [0.7, 0.52], [1.6, 0.62], [2.5, 0.4], [3.1, 0.14], [3.1, 0], [0, 0]].map(([a, b]) => [a * s, b]); g.ext(poly(s > 0 ? S : S.reverse()), 0, 0.12, 0, 3.3, C.white, { b: 0.02 }); g.box(s * 1.6, 0, 0, 3.3, 0.12, 3.6, C.indigo, { b: 0.04 }); for (let k = 0; k < 5; k++) g.box(s * 1.55, 0.755 - Math.abs(k - 2) * 0, -1.1 + k * 0.52, 1.5, 0.02, 0.12, "#b9c0cc", { b: 0.004, rz: -s * 0.02 }); } });
  L.part({ at: [0.4, top, -2.5], drop: 5, plan: false }, (g) => g.at(0, 0, 0, 0, (q) => q.box(0.25, 0.32, 1.72, 0.42, 0.03, 0.3, C.red, { b: 0.01, rx: 0.3 }).box(0.25, -1.35, 1.92, 0.42, 1.7, 0.05, C.red, { b: 0.01 })));
  L.part({ drop: 5, turn: 0.4 }, (g) => g.at(-3.55, G, 0.1, 0.5, (q) => { for (const x of [-0.32, 0.32]) q.box(x, 0, 0, 0.1, 4.6, 0.1, C.wood, { rx: -0.28, b: 0.02 }); for (let k = 1; k < 10; k++) q.box(0, k * 0.44, -k * 0.125, 0.6, 0.08, 0.08, C.oak, { b: 0.02 }); }));
  L.part({ drop: 4 }, (g) => g.at(-3.2, G, 1.4, -0.2, (q) => { q.box(0, 0, 0, 1.5, 0.3, 1, C.rose, { b: 0.05 }).box(0.04, 0.05, 0.06, 1.42, 0.2, 0.98, C.white, { b: 0.02 }).box(0.1, 0.3, 0, 1.3, 0.24, 0.9, C.sky, { ry: 0.3, b: 0.05 }).box(0.05, 0.54, 0, 1.2, 0.2, 0.84, C.lime, { ry: -0.15, b: 0.05 }); }).man(-3.2, 1.4, C.navy, { y: 0.84, ry: -0.3 }));
  L.trim([-5.3, 1.3], [[-4.9, -4.7, 1.2], [-3.9, -4.2, 0.95, 3], [4.8, -4.8, 1.2, 1], [3.9, -5, 0.9]]);
  L.part({ drop: 5 }, (g) => g.board(3.9, 1.35, 3.7, A.shot(L.id), { color: C.indigo }).man(-0.6, 1.4, C.yellow, { y: G, ry: 3 }).man(0.2, 1.7, C.rose, { y: G, ry: -2.5, hair: C.brown }).bush(1.6, 1.8, 0.9, C.leaf, G));
}

/** Bot musik Stellar: panggung konser dengan equalizer. */
export function stellar(L, A) {
  L.ground("#dfe6f2", [[-4.8, -4.6, 1.7, 2], [4.9, -4.8, 1.5, 1.7]]);
  L.part({ drop: 4 }, (g) => { g.box(0, G, -2.9, 9, 0.9, 5, C.navy, { b: 0.08 }).box(0, 0.98, -2.9, 8.8, 0.1, 4.8, C.oak, { b: 0.02 }); for (let k = 0; k < 12; k++) g.box(-4.1 + k * 0.745, 0.45, -0.38, 0.42, 0.2, 0.06, "#8fd3ff", { glow: 0.5, night: 1.6, b: 0.02 }); for (let k = 0; k < 3; k++) g.box(-3.4, G, 0.15 + k * 0.36, 1.5, 0.78 - k * 0.26, 0.38, C.slate, { b: 0.03 }); });
  L.part({ drop: 7 }, (g) => { for (const x of [-4.2, 4.2]) for (const z of [-4.9, -1.2]) { for (const [a, b] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) g.cyl(x + a, 1.05, z + b, 0.045, 5, C.light, { seg: 8, b: 0.005, metal: 0.4, rough: 0.35 }); for (let k = 0; k < 7; k++) g.box(x, 1.4 + k * 0.7, z, 0.44, 0.05, 0.44, C.light, { b: 0.01, metal: 0.4, rough: 0.35 }); } });
  L.part({ drop: 6 }, (g) => g.panel(0, 1.5, -4.9, 7.2, 4.1, 0.22, 0.1, C.ink).pic(0, 3.55, -4.77, 6.9, 3.8, A.shot(L.id, [0, 0, 1, 0.47], 700), { glow: 0.3, night: 0.75 }));
  L.part({ drop: 7 }, (g) => { g.barrel(0, 6, -3.05, 9.2, 1.5, 4.4, C.blue, { t: 0.2 }).box(0, 5.95, -1.2, 9, 0.2, 0.3, C.light).box(0, 5.95, -4.9, 9, 0.2, 0.3, C.light); for (let k = 0; k < 5; k++) g.at(-3.2 + k * 1.6, 5.95, -1.2, 0, (q) => q.cyl(0, -0.5, -0.05, 0.24, 0.45, C.ink, { r2: 0.16, rx: -0.35 }).cyl(0, -0.53, -0.04, 0.2, 0.05, ["#ffd86b", "#8fd3ff", "#ff9fb8"][k % 3], { rx: -0.35, glow: 1.4, night: 3 })); });
  L.part({ at: [0, 7.35, -1.05], drop: 7, turn: 2, plan: false, live: (o, t) => { o.ry += Math.sin(t * 0.7) * 0.5; } }, (g) => { const P = []; for (let k = 0; k < 10; k++) { const r = k % 2 ? 0.45 : 1.05, a = Math.PI / 2 + k * Math.PI / 5; P.push([Math.cos(a) * r, Math.sin(a) * r + 0.6]); } g.ext(poly(P), 0, 0, 0, 0.34, C.yellow, { b: 0.08, night: 0.6 }); });
  for (const s of [-1, 1]) L.part({ drop: 6 }, (g) => { for (let k = 0; k < 3; k++) { const y = 1.08 + k * 1.15; g.box(s * 3.05, y, -1.35, 1.35, 1.12, 1.05, C.ink, { b: 0.06 }).cyl(s * 3.05, y + 0.46, -0.83, 0.4, 0.06, C.slate, { rx: Math.PI / 2 }).cyl(s * 3.05, y + 0.46, -0.79, 0.16, 0.08, C.light, { rx: Math.PI / 2 }).cyl(s * 3.05 + 0.42, y + 0.92, -0.83, 0.12, 0.05, C.light, { rx: Math.PI / 2 }); } });
  const hue = [C.sky, C.blue, C.indigo, C.rose, C.coral, C.orange, C.yellow];
  hue.forEach((col, k) => L.part({ at: [-1.8 + k * 0.6, 1.08, -3.7], drop: 4, plan: false, live: (o, t, q) => { o.sy *= 1 + q * (0.9 * wave(t, 3.1 + k * 0.53, k * 1.7) + 0.35 * wave(t, 7.3, k)) - 0.35 * q; } }, (g) => g.box(0, 0, 0, 0.46, 1.5, 0.46, col, { glow: 0.12, night: 0.9 })));
  L.part({ drop: 4 }, (g) => g.man(-0.2, -2, C.sky, { y: 1.08, s: 1.35, hair: "#9ed6f3", ry: -0.3 }).cyl(0.25, 1.08, -1.6, 0.22, 0.05, C.ink).cyl(0.25, 1.1, -1.6, 0.03, 1, C.ink, { seg: 8, b: 0.005 }).ball(0.25, 2.14, -1.6, 0.11, C.light, { seg: 12 }));
  for (let r = 0; r < 2; r++) L.part({ drop: 4, live: (o, t) => { o.y += 0.12 * Math.abs(Math.sin(t * 3 + r * 1.4)); } }, (g) => { for (let k = 0; k < 7; k++) { const x = -2.2 + k * 0.85 + r * 0.4, z = 1.05 + r * 0.8; g.man(x, z, [C.rose, C.yellow, C.teal, C.coral, C.lime, C.sky, C.white][(k + r * 3) % 7], { y: G, ry: Math.PI, hair: [C.ink, C.brown, C.oak][k % 3] }).cyl(x + 0.22, G + 0.5, z, 0.035, 0.5, k % 2 ? "#8fd3ff" : "#ffd86b", { seg: 8, b: 0.005, glow: 1.2, night: 3 }); } });
  L.trim([-5.3, 5.3], [[-5, -5, 1.1, 1], [5, -5, 1.2, 1]]);
}

/** Ekstensi lirik: bioskop karaoke; keping puzzle menancap ke dinding. */
export function lyrics(L, A) {
  const romaji = A.area(560, 300, (q, w, h) => { q.fillStyle = "#14223f"; q.fillRect(-4, -4, w + 8, h + 8); q.textAlign = "center"; q.fillStyle = "#8fa5cf"; q.font = `600 34px ${"Yu Gothic UI, Hiragino Sans, sans-serif"}`; q.fillText("歌詞を表示", w / 2, 66); q.fillStyle = "#fff"; q.font = '800 58px "Gabarito"'; q.fillText("kashi o hyouji", w / 2, 146); q.fillStyle = "#ffd257"; q.fillRect(70, 186, 250, 16); q.fillStyle = "#38507f"; q.fillRect(320, 186, 170, 16); q.fillStyle = "#8fa5cf"; q.font = '600 30px "Gabarito"'; q.fillText("offset +0.3 dtk", w / 2, 254); });
  L.ground("#dde8ee", [[4.6, -4.4, 1.9, 2.4]]);
  L.part({ drop: 6 }, (g) => g.box(0.2, G, -3, 6.4, 0.3, 4.6, C.ink).box(0.2, 0.38, -3, 6.2, 2.7, 4.4, C.blue).box(0.2, 0.7, -0.77, 5.2, 1.7, 0.1, C.glass, { rough: 0.12, night: 1 }).box(0.2, 0.7, -0.72, 0.12, 1.7, 0.1, C.white).box(-1.6, 0.7, -0.72, 0.1, 1.7, 0.1, C.white).box(2, 0.7, -0.72, 0.1, 1.7, 0.1, C.white));
  L.part({ drop: 7 }, (g) => g.box(0.2, 3.05, -3, 6.5, 0.2, 4.7, C.white).box(0.5, 3.25, -3.2, 5.4, 2.4, 3.9, C.navy));
  L.part({ drop: 7 }, (g) => g.box(0.5, 5.62, -3.2, 5.6, 0.18, 4.1, C.white).box(0.8, 5.8, -3.4, 4.4, 1.7, 3.2, C.blue).box(0.8, 7.48, -3.4, 4.7, 0.2, 3.5, C.white).wins(0.8, 6.15, -1.82, 3, 1, 1.3, 1, 0.9, 0.95, { seed: 5 }).wins(-1.42, 6.15, -3.4, 2, 1, 1.3, 1, 0.9, 0.95, { ry: LEFT }));
  L.part({ drop: 5 }, (g) => g.panel(0.5, 3.3, -1.18, 5, 2.25, 0.2, 0.1, C.ink).pic(0.5, 4.42, -1.06, 4.75, 2.05, A.shot(L.id, [0, 0.06, 1, 0.86], 640), { glow: 0.25, night: 0.7 }));
  L.part({ drop: 5 }, (g) => { g.box(0.2, 2.5, -0.1, 6.7, 0.5, 1.5, C.yellow, { b: 0.08 }).pic(0.2, 2.75, 0.66, 5.4, 0.42, A.sign("LIRIK  +  ROMAJI", "#f8c440", "#27303d", 12.8, { size: 0.8 }), { night: 0.6 }); for (let k = 0; k < 13; k++) g.ball(-3 + k * 0.53, 2.47, 0.62, 0.075, "#fff3cf", { glow: 0.9, night: 3, seg: 10 }); });
  L.part({ drop: 7 }, (g) => g.box(-2.75, 3.6, -0.75, 0.24, 4.4, 1.15, C.ink, { b: 0.04 }).pic(-2.88, 5.8, -0.75, 1, 4.2, A.tall("カラオケ", "#df4a35", "#ffffff"), { ry: LEFT, glow: 0.25, night: 1.2 }).pic(-2.62, 5.8, -0.75, 1, 4.2, A.tall("カラオケ", "#df4a35", "#ffffff"), { ry: -LEFT, glow: 0.25, night: 1.2 }).pic(-2.75, 5.8, -0.165, 0.2, 4.2, A.sign(" ", "#df4a35", "#fff", 1), {}));
  // keping puzzle: ikon ekstensi
  const jig = (r) => { const s = roundRect(2, 2, 0.16); s.holes = []; const knob = (cx, cy) => { const h = roundRect(2 * r, 2 * r, r); return h.getPoints(10).map((p) => [p.x + cx, p.y + cy]); }; return [s, poly(knob(0, 1.18)), poly(knob(1.18, 0))]; };
  L.part({ at: [-3.6, 1.5, -2.9], drop: 1, side: [-6, 0], plan: false, live: (o, t) => { o.ry += Math.sin(t * 0.9) * 0.05; } }, (g) => g.at(0, 0, 0, LEFT, (q) => jig(0.36).forEach((s) => q.ext(s, 0, 0.6, 0, 0.62, C.lime, { b: 0.09 }))));
  L.part({ drop: 5 }, (g) => g.at(-3.7, G, 1.2, FACE, (q) => { q.box(0, 0, 0, 2.6, 0.2, 0.8, C.slate).panel(0, 0.2, 0, 2.7, 1.62, 0.22, 0.12, C.ink).pic(0, 1.01, 0.12, 2.5, 1.34, romaji, { glow: 0.35, night: 0.9 }); }));
  L.trim([-1, 5.2], [[4.8, -4.6, 1.15, 2], [-4.9, -4.9, 1.1, 2]]);
  L.part({ drop: 5 }, (g) => { g.man(-0.7, 0.9, C.rose, { y: G, ry: 2.8 }).man(0.1, 1.2, C.yellow, { y: G, ry: 3.4, hair: C.brown }).man(0.9, 1, C.white, { y: G, ry: 3 }); g.at(3.9, G, 0.9, -0.25, (q) => { q.box(0, 0, 0, 1.3, 2.3, 1, C.red, { b: 0.08 }).box(0, 1.15, 0.5, 1.04, 0.9, 0.06, "#dff1fb", { glow: 0.25, night: 1.2, b: 0.02 }); for (let k = 0; k < 6; k++) q.cyl(-0.34 + (k % 3) * 0.34, 1.22 + (k > 2 ? 0.42 : 0), 0.56, 0.1, 0.3, [C.sky, C.lime, C.orange, C.yellow, C.rose, C.white][k], { seg: 12 }); q.box(0, 0.3, 0.5, 0.9, 0.3, 0.06, C.ink); }); });
}
