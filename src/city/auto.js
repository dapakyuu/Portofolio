import * as THREE from "./three.js";
import { C, LEFT, FACE, poly, roundRect } from "./kit.js";
import { brief } from "../shared/text.js";
import { inkOn } from "../shared/colors.js";

/**
 * Miniatur untuk project yang belum punya model buatan tangan, misalnya yang baru ditambahkan lewat CMS.
 * Bentuk bangunan mengikuti kategori, hiasannya mengikuti teknologi, warnanya warna project, dan layarnya gambar project.
 * Di CMS keduanya bisa dipilih sendiri: mini: { bentuk: "menara", hiasan: ["wadah", "gembok"] }.
 */
const G = 0.1, Z = -3;
const mix = (hex, to, k) => `#${new THREE.Color(hex).lerp(new THREE.Color(to), k).getHexString()}`;
const seed = (text) => { let h = 7; for (const ch of text) h = (h * 31 + ch.codePointAt(0)) >>> 0; return h; };
/** Layar berisi gambar project, menempel di dinding yang menghadap depan. */
const screen = (g, A, id, x, y, z, w, h, o = {}) => { const s = A.shot(id), k = Math.min(w / s.ratio, h), v = k * s.ratio; return g.panel(x, y, z, v + 0.24, k + 0.24, 0.16, 0.1, o.frame ?? C.ink).pic(x, y + 0.12 + k / 2, z + 0.09, v, k, s, { glow: 0.2, night: 0.7, rough: 0.35 }); };
const name = (A, o, ratio) => A.sign(o.title, o.dark, inkOn(o.dark), ratio, { size: 0.7 });

export const SHAPES = {
  ruko: ["Ruko", (L, A, o) => {
    L.part({ drop: 5 }, (g) => g.box(0, G, Z, 6.8, 0.35, 4.6, C.slate).box(0, 0.42, Z, 6.5, 2.6, 4.3, C.white).door(-2, 0.45, -0.84, 1, 1.8, o.color).box(1, 0.8, -0.86, 3.6, 1.6, 0.1, C.glass, { rough: 0.15, night: 1 }).wins(-3.27, 1, Z, 3, 1, 1.3, 1, 0.9, 1.3, { ry: LEFT }));
    L.part({ drop: 6 }, (g) => g.box(0, 3, Z, 6.9, 0.22, 4.7, o.dark).awning(0, 2.55, -0.85, 6.5, 1.1, o.color, C.white));
    L.part({ drop: 7 }, (g) => { g.box(0, 3.2, Z - 0.1, 6, 3.6, 3.8, o.color, { b: 0.08 }).wins(-3.02, 3.8, Z - 0.1, 2, 2, 1.5, 1.5, 0.95, 1.05, { ry: LEFT, seed: o.seed % 9 }); screen(g, A, L.id, 0, 3.4, -1.1, 5.2, 2.9); });
    L.part({ drop: 8 }, (g) => g.box(0, 6.8, Z - 0.1, 6.3, 0.24, 4.1, C.white).panel(0, 7.02, -1.35, 5.4, 0.86, 0.2, 0.12, o.dark).pic(0, 7.45, -1.24, 5.1, 0.68, name(A, o, 7.5), { night: 0.6 }).box(1.7, 7, -4, 1.2, 0.7, 1, C.light));
  }],
  menara: ["Menara", (L, A, o) => {
    L.part({ drop: 5 }, (g) => g.box(0, G, Z, 6.8, 0.35, 4.7, C.slate).box(0, 0.42, Z, 6.4, 1.9, 4.3, o.light).door(-1.9, 0.45, -0.84, 1.1, 1.6, o.dark).box(1, 0.7, -0.86, 3.4, 1.2, 0.1, C.glass, { rough: 0.15, night: 1 }).wins(-3.22, 0.8, Z, 3, 1, 1.3, 1, 0.9, 1.1, { ry: LEFT }));
    L.part({ drop: 6 }, (g) => g.box(0, 2.32, Z, 6, 0.2, 4, C.white).box(0, 2.52, Z, 5.4, 2.5, 3.6, o.color, { b: 0.08 }).wins(-2.72, 2.95, Z, 3, 1, 1.1, 1, 0.8, 1.6, { ry: LEFT, seed: 2 }).wins(1.95, 2.95, -1.19, 1, 1, 1, 1, 0.9, 1.6, { seed: 4 }));
    L.part({ drop: 7 }, (g) => g.box(0, 5.02, Z, 5.8, 0.2, 3.9, C.white).box(0, 5.22, Z, 5, 2.5, 3.3, o.color, { b: 0.08 }).wins(-2.52, 5.65, Z, 3, 1, 1, 1, 0.74, 1.6, { ry: LEFT, seed: 5 }));
    L.part({ drop: 7, plan: false }, (g) => screen(g, A, L.id, 0.1, 4.2, -1.02, 4.6, 2.9));
    L.part({ drop: 9 }, (g) => g.box(0, 7.72, Z, 5.4, 0.2, 3.6, C.white).panel(0, 7.92, -1.5, 4.7, 0.86, 0.2, 0.12, o.dark).pic(0, 8.35, -1.39, 4.4, 0.68, name(A, o, 6.5), { night: 0.6 }).cyl(1.6, 7.9, -4, 0.06, 1.9, C.light, { seg: 8 }).ball(1.6, 9.8, -4, 0.14, C.red, { night: 3, seg: 10 }).box(-1.4, 7.9, -3.8, 1.4, 0.6, 1.1, C.light));
  }],
  ponsel: ["Ponsel raksasa", (L, A, o) => {
    L.part({ drop: 5 }, (g) => g.box(0, G, Z, 6.8, 0.35, 4.6, C.slate).box(0, 0.42, Z, 6.4, 1.3, 4.2, o.light).door(-2.2, 0.45, -0.88, 0.9, 1.1, o.dark).box(0.9, 0.6, -0.9, 3.8, 0.9, 0.1, C.glass, { rough: 0.15, night: 1 }).box(0, 1.7, Z, 6.7, 0.2, 4.5, C.white));
    L.part({ at: [0, 1.9, Z + 0.3], drop: 7 }, (g) => g.panel(0, 0, 0, 3.9, 7, 0.75, 0.55, o.dark, { b: 0.12, rough: 0.3, ry: -0.3 }));
    L.part({ at: [0, 1.9, Z + 0.3], drop: 7, plan: false }, (g) => g.at(0, 0, 0, -0.3, (q) => q.panel(0, 0.3, 0.42, 3.5, 6.4, 0.1, 0.4, C.ink).pic(0, 3.5, 0.5, 3.2, 5.9, A.crop(L.id, 0.542, 340), { glow: 0.25, night: 0.8, rough: 0.25 }).box(0, 6.35, 0.5, 0.9, 0.16, 0.06, C.ink)));
    L.part({ at: [0, 1.9, Z + 0.3], drop: 8, plan: false, live: (p, t) => { p.y += 0.12 * Math.sin(t * 1.4); } }, (g) => g.at(0, 0, 0, -0.3, (q) => { [[-2.7, 4.7, C.red], [-2.8, 3.1, C.yellow], [2.75, 5.3, C.lime]].forEach(([x, y, c]) => q.panel(x, y, 0.5, 1.05, 1.05, 0.3, 0.26, c, { b: 0.06, rough: 0.35 })); }));
    L.part({ drop: 5 }, (g) => g.panel(1.2, 1.92, -0.95, 3.8, 0.7, 0.16, 0.12, o.dark).pic(1.2, 2.27, -0.86, 3.5, 0.52, name(A, o, 6.7), { night: 0.6 }));
  }],
  monitor: ["Monitor raksasa", (L, A, o) => {
    L.part({ drop: 5 }, (g) => g.box(0, G, Z - 0.2, 7.2, 0.35, 4.2, C.slate).box(0, 0.42, Z - 0.2, 6.8, 0.9, 3.8, o.light).box(0, 1.3, Z - 0.2, 7, 0.16, 4, C.white));
    L.part({ drop: 6 }, (g) => g.slab(0, 1.46, Z - 0.3, 3, 0.2, 2, 0.3, C.light).box(0, 1.6, Z - 0.6, 0.9, 1.4, 0.5, C.light));
    L.part({ drop: 7 }, (g) => g.panel(0, 2.6, Z + 0.2, 7.4, 4.9, 0.5, 0.25, o.dark, { b: 0.08 }).box(0, 2.72, Z + 0.46, 7, 0.4, 0.06, o.color, { b: 0.02 }).ball(3.2, 2.92, Z + 0.5, 0.09, C.lime, { seg: 8, night: 3 }));
    L.part({ drop: 7, plan: false }, (g) => g.panel(0, 3.2, Z + 0.5, 6.9, 4.1, 0.08, 0.1, C.ink).pic(0, 5.25, Z + 0.56, 6.6, 3.8, A.crop(L.id, 1.737, 560), { glow: 0.22, night: 0.75, rough: 0.3 }));
    L.part({ drop: 5 }, (g) => { g.slab(-0.7, G, 0.6, 5, 0.3, 1.7, 0.2, o.color, { b: 0.06 }); for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) g.box(-2.85 + k * 0.53, 0.38, 0.05 + r * 0.52, 0.44, 0.14, 0.42, (k + r) % 5 ? C.white : o.light, { b: 0.04 }); g.ball(3, G + 0.1, 0.7, 0.62, o.color, { sy: 0.55, sz: 1.35 }).box(3, 0.42, 0.25, 0.1, 0.14, 0.34, C.white); });
    L.part({ drop: 8, plan: false }, (g) => g.panel(0, 7.5, Z + 0.2, 4.6, 0.8, 0.2, 0.12, o.color).pic(0, 7.9, Z + 0.31, 4.3, 0.62, A.sign(o.title, o.color, inkOn(o.color), 6.9, { size: 0.7 }), { night: 0.6 }));
  }],
  robot: ["Robot", (L, A, o) => {
    L.part({ drop: 5 }, (g) => { g.box(0, G, Z, 6.4, 0.45, 4.2, C.slate); for (const s of [-1, 1]) g.box(s * 1.15, 0.5, Z + 0.1, 1.3, 1.1, 1.8, o.dark, { b: 0.14 }); });
    L.part({ drop: 6 }, (g) => { g.box(0, 1.55, Z, 5, 3.3, 3, o.color, { b: 0.24, rough: 0.4 }); screen(g, A, L.id, 0, 1.95, -1.42, 3.9, 2.2); });
    for (const s of [-1, 1]) L.part({ at: [s * 2.85, 4.3, Z], drop: 6, plan: false, live: (p, t) => { p.rz += s * (0.1 + 0.09 * Math.sin(t * 1.3)); } }, (g) => g.ball(0, 0, 0, 0.55, o.dark, { seg: 18 }).box(s * 0.2, -2.1, 0, 0.8, 2, 0.95, o.color, { b: 0.16, rough: 0.4 }).ball(s * 0.2, -2.3, 0, 0.5, C.light, { seg: 18 }));
    L.part({ at: [0, 4.95, Z], drop: 8, plan: false, live: (p, t) => { p.ry += 0.22 * Math.sin(t * 0.7); } }, (g) => { g.cyl(0, -0.15, 0, 0.7, 0.4, C.slate).box(0, 0.2, 0, 3.7, 2.3, 2.6, o.light, { b: 0.26, rough: 0.4 }).panel(0, 0.62, 1.31, 3, 1.4, 0.1, 0.35, C.ink, { rough: 0.2 }); for (const s of [-0.75, 0.75]) g.ball(s, 1.35, 1.36, 0.3, "#9ff1ff", { sz: 0.4, glow: 0.8, night: 2.4 }); for (const s of [-1, 1]) g.cyl(s * 1.86, 1.3, 0, 0.42, 0.3, o.dark, { rz: s * -1.571, seg: 20 }); });
    L.part({ at: [0, 7.45, Z], drop: 9, plan: false, live: (p, t) => { p.y += 0.07 * Math.sin(t * 2.2); } }, (g) => g.cyl(0, -0.05, 0, 0.07, 0.95, C.light, { seg: 10 }).ball(0, 1.05, 0, 0.27, C.red, { night: 3, glow: 0.2 }));
    L.part({ drop: 5 }, (g) => g.panel(0, G, 0.35, 4.6, 0.78, 0.2, 0.1, o.dark).pic(0, G + 0.39, 0.46, 4.3, 0.6, name(A, o, 7.2), { night: 0.6 }));
  }],
  arkade: ["Mesin gim", (L, A, o) => {
    const side = poly([[-1.9, 0], [1.9, 0], [1.9, 2.3], [2.3, 2.8], [2.3, 3.2], [1.3, 3.7], [0.9, 6], [1.8, 6.6], [1.8, 7.9], [-1.9, 7.9]]);
    L.part({ drop: 5 }, (g) => g.box(0, G, Z, 6.6, 0.4, 4.7, C.slate).box(0, 0.5, Z - 0.2, 4.6, 2.2, 3.2, o.dark).box(-0.8, 0.9, -1.55, 1, 1.2, 0.12, C.ink).box(0.8, 0.9, -1.55, 1, 1.2, 0.12, C.ink).box(-0.8, 1.6, -1.47, 0.5, 0.1, 0.06, C.gold, { night: 1 }).box(0.8, 1.6, -1.47, 0.5, 0.1, 0.06, C.gold, { night: 1 }));
    for (const s of [-1, 1]) L.part({ drop: 7, plan: false }, (g) => g.ext(side, s * 2.5, 0.5, Z - 0.2, 0.36, o.color, { ry: -Math.PI / 2, b: 0.06 }));
    L.part({ drop: 7, plan: false }, (g) => { g.box(0, 2.6, Z + 0.3, 4.6, 0.36, 3.4, C.light, { rx: 0.14 }); g.cyl(-1.3, 3.1, -1.6, 0.08, 0.7, C.ink, { seg: 10 }).ball(-1.3, 3.9, -1.6, 0.26, C.red); [[0.2, C.yellow], [0.8, C.lime], [1.4, C.sky]].forEach(([x, c], k) => g.cyl(x, 3.02 + (k % 2) * 0.03, -1.55 - (k % 2) * 0.4, 0.2, 0.16, c, { seg: 18, night: 1 })); });
    L.part({ drop: 8, plan: false }, (g) => g.box(0, 3.4, Z - 0.8, 4.6, 4.9, 1.9, o.dark).at(0, 3.75, Z + 0.35, 0, (q) => screen(q, A, L.id, 0, 0, 0, 4.2, 2.6), -0.12));
    L.part({ drop: 9, plan: false }, (g) => g.box(0, 7, Z + 0.35, 4.6, 1.3, 2.3, o.light, { night: 0.2 }).pic(0, 7.65, Z + 1.51, 4.4, 1.05, A.sign(o.title, o.light, "#1b2636", 4.2, { size: 0.56 }), { glow: 0.2, night: 1.1 }));
  }],
  kubah: ["Kubah laboratorium", (L, A, o) => {
    L.part({ drop: 5 }, (g) => { g.cyl(0, G, Z, 3.4, 0.4, C.slate, { seg: 48 }).cyl(0, 0.5, Z, 3.15, 1.8, o.color, { seg: 48 }).door(0, 0.5, 0.1, 1.2, 1.4, o.dark); for (const a of [-1.15, -0.75, 0.75, 1.15, -1.55]) g.at(0, 0.95, Z, a, (q) => q.win(0, 0, 3.12, 0.8, 0.9)); });
    L.part({ drop: 6 }, (g) => g.cyl(0, 2.3, Z, 3.45, 0.24, C.white, { seg: 48 }).tor(0, 2.62, Z, 3.1, 0.12, o.dark, { rx: Math.PI / 2 }));
    const nodes = [[0, 1.9, 0], [1.1, 1.1, 0.6], [-1.2, 1.2, 0.3], [0.2, 0.7, 1.1], [0.5, 1.5, -1], [-0.6, 0.7, -0.9]];
    L.part({ at: [0, 2.6, Z], drop: 7, plan: false, live: (p, t) => { p.ry += t * 0.35; } }, (g) => { nodes.forEach((a, i) => { g.ball(...a, 0.3, [C.yellow, C.sky, C.rose][i % 3], { rough: 0.3, glow: 0.15, night: 1.4 }); nodes.slice(i + 1).forEach((b) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d); if (l < 1.9) g.at(...a, Math.atan2(d[0], d[2]), (q) => q.cyl(0, 0, 0, 0.04, l, C.white, { seg: 6, b: 0.005, rx: Math.acos(d[1] / l) })); }); }); g.cyl(0, 0, 0, 0.9, 0.16, C.light); });
    L.part({ drop: 9, plan: false }, (g) => g.dome(0, 2.6, Z, 3, "#d4f3f4", { glass: true, rough: 0.1 }).tor(0, 2.7, Z, 3, 0.07, C.white, { arc: Math.PI }).tor(0, 2.7, Z, 3, 0.07, C.white, { arc: Math.PI, ry: Math.PI / 2 }).cyl(0, 5.6, Z, 0.4, 0.24, o.dark).cyl(0, 5.8, Z, 0.05, 0.9, C.light, { seg: 8 }));
    L.part({ drop: 5 }, (g) => g.board(3.7, 0.6, 3.3, A.shot(L.id), { color: o.dark, y: 0.5 }));
    L.part({ drop: 5 }, (g) => g.panel(-3.3, G, 1.4, 3.6, 0.72, 0.2, 0.1, o.dark, { ry: -0.2 }).at(-3.3, G + 0.36, 1.4, -0.2, (q) => q.pic(0, 0, 0.12, 3.3, 0.54, name(A, o, 6.1), { night: 0.6 })));
  }],
  bata: ["Bata susun", (L, A, o) => {
    const brick = (g, x, y, z, w, d, c) => { g.box(x, y, z, w, 1.15, d, c, { b: 0.05, rough: 0.32 }); for (let i = 0; i < w - 0.5; i++) for (let k = 0; k < d - 0.5; k++) g.cyl(x - w / 2 + 0.5 + i, y + 1.14, z - d / 2 + 0.5 + k, 0.29, 0.2, c, { seg: 16, b: 0.03, rough: 0.32 }); };
    L.part({ drop: 5 }, (g) => { g.box(0, G, Z, 7.2, 0.24, 4.7, C.slate); brick(g, -1.5, 0.34, Z, 4, 4, o.color); brick(g, 2, 0.34, Z, 3, 4, o.light); });
    L.part({ drop: 6 }, (g) => { brick(g, -2, 1.49, Z, 3, 4, C.yellow); brick(g, 1.5, 1.49, Z, 4, 4, o.dark); });
    L.part({ drop: 7 }, (g) => { brick(g, -1.5, 2.64, Z, 4, 4, o.color); brick(g, 2, 2.64, Z, 3, 4, C.white); });
    L.part({ drop: 7 }, (g) => { brick(g, -1, 3.79, Z - 0.5, 4, 3, o.dark); brick(g, 2, 3.79, Z - 0.5, 2, 3, o.light); });
    L.part({ at: [0, 4.95, Z - 0.5], drop: 8, plan: false, live: (p, t) => { p.y += 0.55 + 0.5 * Math.sin(t * 1.1); p.ry += 0.1 * Math.sin(t * 0.8); } }, (g) => brick(g, 0.5, 0, 0, 3, 3, C.red));
    L.part({ drop: 6, plan: false }, (g) => screen(g, A, L.id, 0.2, 0.75, -0.86, 4.4, 2.6));
    L.part({ drop: 5 }, (g) => g.panel(0, G, 0.75, 4.8, 0.74, 0.2, 0.1, o.dark).pic(0, G + 0.37, 0.86, 4.5, 0.56, name(A, o, 8), { night: 0.6 }));
  }],
};

/** Hiasan: [nama, pola teknologi, pembuat di titik x z]. */
export const DECOR = {
  tabung: ["Tangki data", /sql|mongo|supabase|firebase|database|redis|prisma|oracle|maria|elastic|kafka/i, (L, x, z) => L.part({ drop: 5 }, (g) => { for (let k = 0; k < 3; k++) g.cyl(x, G + k * 0.72, z, 0.85, 0.6, [C.blue, C.sky, C.blue][k], { seg: 30, rough: 0.35 }).cyl(x, G + 0.58 + k * 0.72, z, 0.89, 0.14, C.white, { seg: 30 }); })],
  wadah: ["Peti kemas", /docker|kubernetes|podman|container|devops|terraform|ci\/cd/i, (L, x, z) => L.part({ drop: 5 }, (g) => { [[0, 0, C.sky], [0, 0.78, C.red], [0.35, 1.56, C.yellow]].forEach(([dx, y, c]) => { g.box(x + dx * 0.4, G + y, z, 1.9, 0.74, 0.86, c, { b: 0.03 }); for (let k = 0; k < 6; k++) g.box(x + dx * 0.4 - 0.75 + k * 0.3, G + y + 0.08, z + 0.44, 0.06, 0.58, 0.03, C.white, { b: 0.01 }); }); })],
  otak: ["Bola saraf", /tensor|torch|keras|llm|gpt|gemini|claude|openai|\bai\b|machine|learning|whisper|mediapipe|scikit|opencv|sentiment|sentimen|model/i, (L, x, z) => { L.part({ drop: 5 }, (g) => g.cyl(x, G, z, 0.75, 0.3, C.slate).cyl(x, 0.35, z, 0.1, 1.3, C.light, { seg: 10 })); L.part({ at: [x, 2.3, z], drop: 5, plan: false, live: (o, t) => { o.ry += t * 0.6; } }, (g) => { g.ball(0, 0, 0, 0.42, C.yellow, { glow: 0.2, night: 2 }); for (let k = 0; k < 7; k++) { const a = k * 2.4, y = 1 - (k / 6) * 2, r = Math.sqrt(1 - y * y * 0.96); g.at(0, 0, 0, a, (q) => q.cyl(0, 0, 0, 0.035, 0.9, C.white, { seg: 6, b: 0.005, rx: Math.acos(y * 0.98) })); g.ball(Math.sin(a) * r * 0.9, y * 0.9, Math.cos(a) * r * 0.9, 0.17, [C.sky, C.rose, C.lime][k % 3], { seg: 14 }); } }); }],
  parabola: ["Antena API", /api|graphql|websocket|webhook|express|fastapi|laravel|node|spring|django|flask|nest|\bgo\b|rust|php/i, (L, x, z) => { L.part({ drop: 5 }, (g) => g.cyl(x, G, z, 0.6, 0.3, C.slate).cyl(x, 0.35, z, 0.12, 1.3, C.light, { seg: 12 })); L.part({ at: [x, 1.75, z], drop: 5, plan: false, live: (o, t) => { o.ry += 0.5 * Math.sin(t * 0.5); } }, (g) => g.at(0, 0, 0, FACE, (q) => q.turn(0, 0, 0, [[0, 0], [0.5, 0.08], [0.9, 0.34], [1.1, 0.66], [1.04, 0.7], [0.84, 0.44], [0.46, 0.2], [0, 0.13]], "sssfsss", C.white, { rx: 1.05, seg: 32 }).cyl(0, 0, 0, 0.04, 1.05, C.slate, { rx: 1.05, seg: 8 }).ball(0, 0.52, 0.92, 0.13, C.red, { night: 2, seg: 12 }))); }],
  gembok: ["Gembok", /auth|jwt|oauth|crypt|kripto|cipher|stegano|security|keamanan|hash/i, (L, x, z) => L.part({ drop: 5, turn: 0.6 }, (g) => g.at(x, G, z, FACE, (q) => q.tor(0, 1.35, 0, 0.5, 0.13, C.light, { arc: Math.PI, metal: 0.5, rough: 0.3 }).box(-0.5, 1, 0, 0.26, 0.4, 0.26, C.light, { metal: 0.5, rough: 0.3 }).box(0.5, 1, 0, 0.26, 0.4, 0.26, C.light, { metal: 0.5, rough: 0.3 }).panel(0, 0, 0, 1.65, 1.2, 0.7, 0.2, C.gold, { b: 0.08, rough: 0.35 }).cyl(0, 0.62, 0.35, 0.17, 0.06, C.ink, { rx: Math.PI / 2, seg: 16 }).box(0, 0.28, 0.37, 0.12, 0.34, 0.05, C.ink)))],
  koin: ["Tumpukan koin", /midtrans|stripe|xendit|payment|pembayaran|paypal|kasir|toko|shop|commerce/i, (L, x, z) => L.part({ drop: 5 }, (g) => { [[0, 0, 5], [0.95, 0.35, 3], [0.2, 0.95, 2]].forEach(([dx, dz, n]) => { for (let k = 0; k < n; k++) g.cyl(x + dx - 0.4 + (k % 2) * 0.05, G + k * 0.24, z + dz - 0.4, 0.46, 0.22, k % 2 ? C.gold : C.yellow, { seg: 26, metal: 0.35, rough: 0.35, b: 0.05 }); }); })],
  awan: ["Awan", /cloud|aws|azure|gcp|vercel|netlify|firebase hosting|heroku|hosting|railway/i, (L, x, z) => { L.part({ drop: 5 }, (g) => g.cyl(x, G, z, 0.55, 0.26, C.slate).cyl(x, 0.3, z, 0.06, 1.7, C.light, { seg: 8 })); L.part({ at: [x, 2.35, z], drop: 5, plan: false, live: (o, t) => { o.y += 0.12 * Math.sin(t * 1.2); } }, (g) => g.ball(0, 0, 0, 0.62, C.white, { rough: 0.9 }).ball(-0.62, -0.14, 0.05, 0.42, C.white, { rough: 0.9 }).ball(0.62, -0.1, 0.05, 0.48, C.white, { rough: 0.9 }).ball(0.12, -0.22, 0.32, 0.4, C.light, { rough: 0.9 })); }],
  suara: ["Pengeras suara", /audio|music|musik|yt-dlp|spotify|lyric|lirik|speech|ffmpeg|sound/i, (L, x, z) => L.part({ drop: 5 }, (g) => g.at(x, G, z, FACE, (q) => { q.box(0, 0, 0, 1.4, 2.4, 1.1, C.ink, { b: 0.1 }); for (const [y, r] of [[0.75, 0.5], [1.8, 0.3]]) q.cyl(0, y, 0.52, r, 0.08, C.light, { rx: Math.PI / 2, seg: 28 }).cyl(0, y, 0.58, r * 0.8, 0.06, C.slate, { rx: Math.PI / 2, seg: 28 }).ball(0, y, 0.62, r * 0.32, C.orange, { seg: 14 }); }))],
  bicara: ["Balon percakapan", /discord|telegram|slack|chat|whatsapp|bot|socket/i, (L, x, z) => L.part({ at: [x, 1.1, z], drop: 5, live: (o, t) => { o.y += 0.1 * Math.sin(t * 1.6); } }, (g) => g.at(0, 0, 0, FACE, (q) => { q.panel(0, 0, 0, 2, 1.3, 0.34, 0.35, C.white, { b: 0.07 }).ext(poly([[-0.55, 0.1], [-0.1, 0.1], [-0.6, -0.5]]), 0, 0, 0, 0.3, C.white, { b: 0.03 }); for (let k = 0; k < 3; k++) q.ball(-0.5 + k * 0.5, 0.65, 0.2, 0.15, [C.sky, C.coral, C.lime][k], { sz: 0.5, seg: 14 }); q.cyl(0, -1, 0, 0.05, 1, C.slate, { seg: 8 }); }))],
  peta: ["Penanda lokasi", /map|gps|leaflet|geo|lokasi|kompas|google maps/i, (L, x, z) => { L.part({ drop: 4 }, (g) => g.slab(x, G, z, 2, 0.14, 1.7, 0.2, C.mint).box(x + 0.2, 0.22, z, 0.2, 0.04, 1.6, C.white, { ry: 0.5 })); L.part({ at: [x, 0.3, z], drop: 5, plan: false, live: (o, t) => { o.y += 0.16 * Math.abs(Math.sin(t * 1.7)); } }, (g) => g.cone(0, 1.05, 0, 0.42, 1.05, C.red, { rx: Math.PI, tip: 0.04 }).ball(0, 1.35, 0, 0.56, C.red).ball(0, 1.35, 0.4, 0.24, C.white, { seg: 14 })); }],
};
const BY_CATEGORY = [[/mobile|android|ios|flutter/i, ["ponsel"]], [/desktop/i, ["monitor"]], [/bot|chat/i, ["robot"]], [/game|gim/i, ["arkade"]], [/ext|plugin|library|script/i, ["bata"]], [/ai|ml|machine|data|riset|research/i, ["kubah"]], [/web/i, ["ruko", "menara"]]];

/** Resep miniatur: pilihan dari CMS bila ada, selebihnya ditebak dari kategori dan teknologi. Hasilnya selalu sama untuk project yang sama. */
export function recipe(p) {
  const s = seed(p.id), list = BY_CATEGORY.find(([r]) => r.test(p.category ?? ""))?.[1] ?? Object.keys(SHAPES), words = p.tech ?? [];
  const guess = Object.entries(DECOR).map(([k, [, r]]) => [k, words.findIndex((w) => r.test(w))]).filter(([, i]) => i >= 0).sort((a, b) => a[1] - b[1]).map(([k]) => k);
  return { bentuk: SHAPES[p.mini?.bentuk] ? p.mini.bentuk : list[s % list.length], hiasan: (p.mini?.hiasan ?? guess).filter((k) => DECOR[k]).slice(0, 3), seed: s };
}
export function autoMini(p, color) {
  const r = recipe(p), o = { color, dark: mix(color, "#101820", 0.42), light: mix(color, "#ffffff", 0.55), title: brief(p.title), seed: r.seed };
  return (L, A) => {
    L.ground(["#e7e2d6", "#e2e6dd", "#eae0d2"][r.seed % 3], [[-4.7, -4.3, 1.8, 2.6], [4.8, -4.3, 1.7, 2.6]]);
    SHAPES[r.bentuk][1](L, A, o);
    const front = r.bentuk === "kubah" || r.bentuk === "monitor" ? [[4.7, -4.2], [-4.7, -4.3], [-4.7, -0.9]] : [[4.35, 1.05], [-4.35, 1.15], [4.75, -3.9]];
    r.hiasan.forEach((k, i) => DECOR[k][2](L, ...front[i]));
    L.trim([-5.3, 1.9], r.hiasan.length > 2 ? [[-4.9, -4.8, 1.2]] : r.hiasan.length ? [[-4.9, -4.7, 1.2], [4.9, -5, 1.1, 1]] : [[-4.9, -4.7, 1.2], [4.9, -4.8, 1.2, 1], [4.8, 0.6, 1, 2]]);
    L.part({ drop: 4 }, (g) => g.man(-1.4, 2, C.rose, { y: G, ry: 2.8 }).man(2.2, 1.9, C.navy, { y: G, ry: -2.7 }).bush(-5.1, -1.6, 0.9, C.leaf, G));
  };
}
