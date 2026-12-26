import { C, LEFT, FACE, poly, roundRect } from "./kit.js";

const G = 0.1;

/** Okamoto: dermaga, truk, dan gudang; pekerjaannya dipantau di papan sampai debit note terbit. */
export function cargo(L, A) {
  const B = "#0a5cb0", W = C.white;
  /** Logo digambar ulang: segitiga siku biru dengan nama perusahaan di sepanjang sisi miringnya. */
  const mark = A.area(360, 360, (q, w, h) => {
    q.fillStyle = "#ffffff"; q.fillRect(-4, -4, w + 8, h + 8); q.translate(w * 0.07, h * 0.07); q.scale(0.86, 0.86);
    q.fillStyle = B; q.beginPath(); q.moveTo(w * 0.2, h); q.lineTo(w, h); q.lineTo(w, h * 0.2); q.fill();
    q.translate(w * 0.125, h); q.rotate(-Math.PI / 4); q.font = '900 72px "Arial Black", Arial, sans-serif'; q.textBaseline = "alphabetic"; const m = q.measureText("OKAMOTO"); q.scale(w * 1.23 / m.width, 0.19 * h / m.actualBoundingBoxAscent); q.fillText("OKAMOTO", 0, 0);
  });
  const screen = A.area(660, 430, (q, w, h) => {
    q.fillStyle = "#10233f"; q.fillRect(-4, -4, w + 8, h + 8); q.fillStyle = "#ffffff"; q.textBaseline = "middle"; q.font = '800 44px "Gabarito"'; q.fillText("Job Monitoring", 32, 48);
    [["Export", 5, "#df4a35"], ["Import", 3, "#f8c440"], ["Trucking", 4, "#6dbdea"], ["Warehouse", 2, "#8cc152"]].forEach(([t, n, c], i) => {
      const y = 128 + i * 76; q.fillStyle = "#1c3862"; q.beginPath(); q.roundRect(24, y - 32, w - 48, 64, 14); q.fill(); q.fillStyle = "#ffffff"; q.font = '700 34px "Gabarito"'; q.fillText(t, 44, y + 2);
      for (let k = 0; k < 5; k++) { const x = 270 + k * 80; if (k) { q.fillStyle = k < n ? c : "#3a5681"; q.fillRect(x - 80, y - 4, 80, 8); } } for (let k = 0; k < 5; k++) { q.fillStyle = k < n ? c : "#3a5681"; q.beginPath(); q.arc(270 + k * 80, y, k === 4 ? 21 : 14, 0, 7); q.fill(); }
      if (n === 5) { q.strokeStyle = "#ffffff"; q.lineWidth = 6; q.beginPath(); q.moveTo(580, y); q.lineTo(588, y + 9); q.lineTo(601, y - 9); q.stroke(); }
    });
  });
  const note = A.area(300, 400, (q, w, h) => {
    q.fillStyle = "#fffdf6"; q.fillRect(-4, -4, w + 8, h + 8); q.fillStyle = B; q.fillRect(0, 0, w, 84); q.fillStyle = "#ffffff"; q.textAlign = "center"; q.textBaseline = "middle"; q.font = '800 45px "Gabarito"'; q.fillText("DEBIT NOTE", w / 2, 45);
    q.fillStyle = "#c3cbd6"; for (let i = 0; i < 5; i++) { q.fillRect(28, 118 + i * 33, [130, 104, 142, 92, 120][i], 13); q.fillRect(w - 88, 118 + i * 33, 60, 13); } q.fillStyle = "#27303d"; q.fillRect(28, 290, w - 56, 5);
    q.translate(w * 0.62, 344); q.rotate(-0.13); q.strokeStyle = q.fillStyle = "#df4a35"; q.lineWidth = 6; q.strokeRect(-82, -28, 164, 56); q.font = '800 40px "Gabarito"'; q.fillText("TERBIT", 0, 3);
  });
  /** Peti kemas menghadap depan, bertulisan. */
  const box = (g, x, y, z, w, c, text, h = 0.95, d = 0.9) => { g.box(x, y, z, w, h, d, c, { b: 0.03 }); for (let k = 0; k < Math.round(w / 0.24); k++) g.box(x - w / 2 + 0.14 + k * 0.24, y + 0.08, z, 0.09, h - 0.16, d + 0.06, c, { b: 0.01 }); if (text) g.pic(x, y + h / 2, z + d / 2 + 0.036, w - 0.3, h * 0.56, A.sign(text, c, c === C.yellow ? C.ink : "#ffffff", (w - 0.3) / (h * 0.56), { size: 0.84 }), { night: 0.4 }); };
  L.ground("#dfe2e2", [[5, -5, 1, 1]]);
  L.part({ drop: 3, plan: false }, (g) => { g.slab(-3.95, G - 0.02, -2.75, 3.3, 0.1, 5.4, 0.2, "#4aa8dd", { rough: 0.2 }).box(-2.22, G, -2.75, 0.22, 0.2, 5.4, C.gold, { b: 0.03 }); for (let k = 0; k < 4; k++) g.cyl(-2.22, 0.28, -4.8 + k * 1.35, 0.1, 0.24, C.ink, { seg: 12 }); });
  L.part({ at: [-4.05, 0.16, -2.75], drop: 5, side: [-3, 0], live: (o, t) => { o.y += 0.05 * Math.sin(t * 1.3); } }, (g) => {
    g.slab(0, 0, 0, 1.95, 0.34, 4.7, 0.95, C.red, { b: 0.06 }).slab(0, 0.32, 0, 2.05, 0.62, 4.8, 1, C.navy, { b: 0.06 }).slab(0, 0.92, 0, 1.75, 0.08, 4.4, 0.85, C.light, { b: 0.02 });
    [[C.teal, C.coral], [C.orange, C.sky], [C.lime, C.red]].forEach(([a, b], k) => { box(g, 0, 1, 1.2 - k * 0.86, 1.5, a, "", 0.56, 0.74); if (k) box(g, 0, 1.56, 1.2 - k * 0.86, 1.5, b, "", 0.56, 0.74); });
    g.box(0, 1, -1.65, 1.4, 1.5, 0.7, W).box(0, 2.05, -1.28, 1.2, 0.26, 0.06, C.glass, { b: 0.01, rough: 0.15, night: 1 }).box(0, 2.5, -1.65, 1.6, 0.12, 0.84, B).cyl(0.35, 2.6, -1.75, 0.16, 0.6, B, { seg: 14 }).cyl(0.35, 2.95, -1.75, 0.17, 0.12, W, { seg: 14 });
  });
  L.part({ drop: 6 }, (g) => { g.box(2, G, -3.2, 7, 0.34, 4.5, C.slate).box(2, 0.42, -3.2, 6.7, 2.9, 4.2, W).box(2, 0.42, -3.2, 6.76, 0.42, 4.26, B); for (const x of [0.15, 2.55]) { g.box(x, 0.44, -1.08, 2, 2.05, 0.1, C.slate); for (let k = 0; k < 7; k++) g.box(x, 0.5 + k * 0.27, -1.02, 1.76, 0.23, 0.07, C.light, { b: 0.02 }); g.box(x, 2.56, -0.72, 2.2, 0.12, 0.8, B); } g.door(4.5, 0.42, -1.06, 0.8, 1.55, B); });
  L.part({ drop: 7 }, (g) => { g.gable(2, 3.32, -3.2, 7.1, 1.25, 4.8, B, { fill: W, inset: 0.3 }); for (const x of [0, 2, 4]) g.cyl(x, 4.4, -3.2, 0.24, 0.34, C.light, { seg: 16 }); });
  L.part({ drop: 6 }, (g) => g.panel(1.35, 2.68, -0.98, 4.3, 0.62, 0.14, 0.1, B).pic(1.35, 2.99, -0.9, 4.1, 0.5, A.sign("WAREHOUSE", B, "#ffffff", 8.2, { size: 0.86 }), { night: 0.7 }));
  L.part({ drop: 9, plan: false }, (g) => { for (const x of [1.1, 3.1]) g.box(x, 3.6, -1.35, 0.16, 1, 0.16, C.slate, { b: 0.02 }); g.panel(2.1, 3.95, -1.2, 3.5, 3.5, 0.24, 0.14, B).panel(2.1, 4.06, -1.06, 3.28, 3.28, 0.08, 0.08, W, { b: 0.02 }).pic(2.1, 5.7, -1, 3.1, 3.1, mark, { glow: 0.1, night: 0.6, rough: 0.35 }); });
  L.part({ drop: 7 }, (g) => { for (const x of [-5.5, -1.75]) { for (const z of [-1.5, 0.1]) g.box(x, G, z, 0.26, 4.9, 0.26, C.orange, { b: 0.03 }); g.box(x, 1.7, -0.7, 0.16, 0.18, 1.5, C.orange, { b: 0.02 }); g.box(x, 4.8, -0.7, 0.3, 0.3, 2, C.orange, { b: 0.03 }); } });
  L.part({ drop: 8, plan: false }, (g) => g.box(-3.62, 5.05, -0.7, 4.5, 0.4, 0.5, C.orange, { b: 0.04 }).box(-1.75, 5.4, -0.7, 0.9, 0.7, 0.9, W, { b: 0.05 }).box(-1.75, 5.55, -0.24, 0.7, 0.36, 0.05, C.glass, { b: 0.01, rough: 0.15, night: 1.2 }));
  L.part({ at: [-3.7, 2.75, -0.5], drop: 6, plan: false, live: (o, t) => { o.y += 0.55 * Math.sin(t * 0.8); } }, (g) => { for (const x of [-0.8, 0.8]) g.cyl(x, 0.95, 0, 0.03, 0.72, C.ink, { seg: 6, b: 0.004 }); g.box(0, 0.98, 0, 1.9, 0.12, 0.3, C.ink, { b: 0.02 }); box(g, 0, 0, 0, 2.5, C.yellow, "IMPORT"); });
  L.part({ at: [-3.9, G, 1.85], drop: 4, live: (o, t) => { o.x += 0.9 * (0.5 + 0.5 * Math.sin(t * 0.55)); } }, (g) => {
    g.box(0.45, 0.34, 0, 3.1, 0.14, 0.9, C.ink, { b: 0.02 }).box(0.5, 0.48, 0, 3, 1.3, 1, W, { b: 0.04 }).pic(0.95, 1.13, 0.512, 1.95, 0.62, A.sign("TRUCKING", "#fbf8f1", B, 3.15, { size: 0.8 }), { night: 0.3 }).pic(-0.55, 1.13, 0.512, 0.9, 0.9, mark, { night: 0.3 });
    g.box(-1.5, 0.3, 0, 0.86, 1.2, 0.98, B, { b: 0.1, rough: 0.35 }).box(-1.88, 0.86, 0, 0.14, 0.46, 0.8, C.glass, { b: 0.02, rough: 0.12 }).box(-1.55, 0.9, 0.47, 0.42, 0.4, 0.06, C.glass, { b: 0.01, rough: 0.12 });
    for (const x of [-1.5, 0.95, 1.55]) for (const z of [-0.42, 0.36]) g.cyl(x, 0.26, z, 0.26, 0.16, C.ink, { rx: Math.PI / 2, seg: 18 }).cyl(x, 0.26, z + (z > 0 ? 0.13 : -0.02), 0.11, 0.05, C.light, { rx: Math.PI / 2, seg: 10 }); for (const z of [-0.32, 0.32]) g.ball(-1.94, 0.55, z, 0.08, "#fff3cf", { seg: 10, glow: 0.2, night: 3 });
  });
  L.part({ drop: 5 }, (g) => { box(g, 0.1, G, 0.1, 2.3, C.teal, ""); box(g, 0, G + 0.95, 0.1, 2.3, C.red, "EXPORT"); });
  L.part({ drop: 5, turn: 0.6 }, (g) => g.at(3.75, G, 1.15, FACE, (q) => { for (const x of [-1.2, 1.2]) q.box(x, 0, -0.1, 0.18, 0.9, 0.18, C.slate, { b: 0.03 }); q.panel(0, 0.75, 0, 3.5, 2.36, 0.2, 0.14, C.ink).pic(0, 1.93, 0.11, 3.25, 2.12, screen, { glow: 0.35, night: 0.9, rough: 0.3 }); }));
  L.part({ at: [1.72, G, 1.35], drop: 7, turn: 1.5, live: (o, t) => { o.y += 0.1 + 0.1 * Math.sin(t * 1.5); } }, (g) => g.at(0, 0, 0, FACE + 0.2, (q) => q.panel(0, 0, 0, 1.36, 1.8, 0.08, 0.06, W, { b: 0.02 }).pic(0, 0.9, 0.045, 1.28, 1.71, note, { night: 0.4 })));
  L.trim([-0.9, 5.4], [[5.15, -5, 0.9, 1]]);
  L.part({ drop: 4 }, (g) => g.man(0.7, 2.2, B, { y: G, ry: 2.4 }).man(5.2, -0.4, C.orange, { y: G, ry: -2.7, hair: C.yellow }).bush(5.1, 2.1, 0.8, C.leaf, G));
}

/** Stargazer: observatorium yang meneropong halaman manga; balon katanya berbalik dari bahasa Jepang ke Indonesia. */
export function observatory(L, A) {
  const N = "#25336b", K = "#f3ecdc", S = "#e8a93a", JP = '"Yu Gothic UI", "Hiragino Sans", "Noto Sans JP", sans-serif';
  const page = A.area(420, 560, (q, w, h) => {
    q.fillStyle = "#fffdf8"; q.fillRect(-4, -4, w + 8, h + 8); const cell = (x, y, a, b, fn) => { q.save(); q.beginPath(); q.rect(x, y, a, b); q.clip(); fn(x, y, a, b); q.restore(); q.strokeStyle = "#1b2030"; q.lineWidth = 7; q.strokeRect(x, y, a, b); };
    cell(18, 18, w - 36, 286, (x, y, a, b) => { q.fillStyle = "#1b2030"; q.fillRect(x, y, a, b); q.fillStyle = "#fffdf8"; for (let k = 0; k < 46; k++) { q.beginPath(); q.arc(x + (k * 97) % a, y + (k * 61) % 200, 1.4 + (k % 4), 0, 7); q.fill(); } q.fillStyle = "#59617a"; q.beginPath(); q.moveTo(x, y + b); q.lineTo(x, y + 220); q.lineTo(x + 120, y + 170); q.lineTo(x + 230, y + 236); q.lineTo(x + 320, y + 190); q.lineTo(x + a, y + 240); q.lineTo(x + a, y + b); q.fill(); q.fillStyle = "#fffdf8"; q.beginPath(); q.arc(x + 290, y + 214, 17, 0, 7); q.fill(); q.fillRect(x + 276, y + 230, 28, 60); });
    cell(18, 322, 176, h - 340, (x, y, a, b) => { q.strokeStyle = "#a9adba"; q.lineWidth = 3; for (let k = 0; k < 30; k++) { const g = k * 0.21; q.beginPath(); q.moveTo(x + a / 2 + Math.cos(g) * 74, y + b / 2 + Math.sin(g) * 74); q.lineTo(x + a / 2 + Math.cos(g) * 190, y + b / 2 + Math.sin(g) * 190); q.stroke(); } q.fillStyle = "#1b2030"; q.beginPath(); q.ellipse(x + a / 2, y + b / 2, 44, 56, 0, 0, 7); q.fill(); q.fillStyle = "#ffffff"; q.beginPath(); q.arc(x + a / 2 - 12, y + b / 2 - 18, 13, 0, 7); q.fill(); });
    cell(212, 322, w - 230, h - 340, (x, y, a, b) => { q.fillStyle = "#d5d8e2"; q.fillRect(x, y, a, b); q.fillStyle = "#aab0c2"; for (let r = 0; r < 12; r++) for (let c = 0; c < 11; c++) { q.beginPath(); q.arc(x + c * 19 + (r % 2) * 9, y + r * 19, 4, 0, 7); q.fill(); } });
  });
  const say = (text, font) => A.area(300, 190, (q, w, h) => { q.fillStyle = "#ffffff"; q.fillRect(-4, -4, w + 8, h + 8); q.fillStyle = "#1b2030"; q.textAlign = "center"; q.textBaseline = "middle"; q.font = font; text.forEach((t, i) => q.fillText(t, w / 2, h / 2 + (i - (text.length - 1) / 2) * 54 + 3)); });
  L.ground("#dde1ea", [[4.9, -4.5, 1.5, 2.2], [-4.9, -5, 1.3, 1]]);
  L.part({ drop: 5 }, (g) => { g.cyl(1.1, G, -2.8, 3.05, 0.36, C.slate, { seg: 48 }).cyl(1.1, 0.44, -2.8, 2.75, 1.5, K, { seg: 48 }).door(1.1, 0.44, -0.08, 1.1, 1.35, N); for (const a of [-1.45, -0.95, 0.95, 1.45]) g.at(1.1, 0.8, -2.8, a, (q) => q.win(0, 0, 2.73, 0.7, 0.85)); });
  L.part({ drop: 6 }, (g) => { g.cyl(1.1, 1.92, -2.8, 2.95, 0.2, S, { seg: 48, metal: 0.4, rough: 0.35 }).cyl(1.1, 2.1, -2.8, 2.6, 1.25, N, { seg: 48 }); for (let k = 0; k < 7; k++) g.at(1.1, 2.45 + (k % 2) * 0.35, -2.8, -1.5 + k * 0.5, (q) => q.ball(0, 0, 2.6, 0.075, "#fff3cf", { seg: 8, glow: 0.7, night: 3 })); });
  L.part({ drop: 5 }, (g) => g.panel(1.1, 2.3, -0.02, 3.6, 0.82, 0.2, 0.12, K).pic(1.1, 2.71, 0.09, 3.35, 0.64, A.sign("Stargazer", K, N, 5.2, { size: 0.86 }), { night: 0.7 }));
  L.part({ at: [1.1, 3.34, -2.8], drop: 8, plan: false, live: (o, t) => { o.ry += 0.3 * Math.sin(t * 0.4); } }, (g) => g.at(0, 0, 0, -0.5, (q) => {
    q.cyl(0, 0, 0, 2.75, 0.22, S, { seg: 48, metal: 0.4, rough: 0.35 }).dome(0, 0.2, 0, 2.6, K, { seg: 48, rough: 0.35 }).box(0, 0.24, 1.36, 1.05, 1.9, 2.1, N, { rx: -0.42, b: 0.05 });
    q.at(0, 1.35, 1.2, 0, (t) => t.cyl(0, 0, 0, 0.42, 2.1, C.light, { seg: 28, r2: 0.5 }).cyl(0, 2.05, 0, 0.58, 0.34, S, { seg: 28, metal: 0.4, rough: 0.3 }).cyl(0, 2.38, 0, 0.47, 0.04, "#9fd8f5", { seg: 28, rough: 0.05, glow: 0.3, night: 1.4 }), 0.92);
  }));
  const star = []; for (let k = 0; k < 8; k++) { const r = k % 2 ? 0.34 : 1.15, a = Math.PI / 2 + k * Math.PI / 4; star.push([Math.cos(a) * r, Math.sin(a) * r]); }
  L.part({ at: [1.5, 7.5, -3.4], drop: 7, turn: 2, plan: false, live: (o, t) => { o.ry += Math.sin(t * 0.8) * 0.6; o.y += 0.14 * Math.sin(t * 1.4); } }, (g) => g.ext(poly(star), 0, 0, 0, 0.36, S, { b: 0.08, glow: 0.15, night: 1.2 }));
  L.part({ drop: 7, turn: 0.4 }, (g) => g.at(-3.4, G, -0.5, FACE + 0.12, (q) => q.slab(0, 0, 0, 3.6, 0.26, 1.3, 0.25, C.slate).panel(0, 0.24, 0, 3.4, 4.5, 0.26, 0.1, C.ink).pic(0, 2.49, 0.14, 3.2, 4.27, page, { night: 0.4 })));
  /** Balon kata: sisi depan bahasa Jepang, sisi belakang terjemahannya. */
  const balloon = (x, y, w, from, to, late) => L.part({ at: [x, y, 0.3], face: FACE + 0.12, drop: 5, plan: false, live: (o, t) => { const k = ((t + late) % 7) / 7, f = (a) => { const s = Math.max(0, Math.min(1, (k - a) / 0.1)); return s * s * (3 - 2 * s); }; o.ry += Math.PI * (f(0.3) + f(0.9)); } }, (g) => { const h = w * 0.633; g.ext(roundRect(w + 0.2, h + 0.2, h * 0.46), 0, 0, 0, 0.16, C.ink, { b: 0.03 }).ext(roundRect(w + 0.08, h + 0.08, h * 0.44), 0, 0, 0, 0.2, C.white, { b: 0.02 }).pic(0, 0, 0.102, w * 0.84, h * 0.84, from, { glow: 0.1, night: 0.6 }).pic(0, 0, -0.102, w * 0.84, h * 0.84, to, { ry: Math.PI, glow: 0.1, night: 0.6 }); });
  balloon(-3.75, 3.95, 2.1, say(["星だ！"], `800 78px ${JP}`), say(["Itu", "bintang!"], '800 56px "Gabarito"'), 0);
  balloon(-2.75, 1.45, 1.75, say(["きれい…"], `800 66px ${JP}`), say(["Indahnya…"], '800 58px "Gabarito"'), 0.7);
  L.part({ drop: 4 }, (g) => [["日本語", C.red, 0], ["한국어", C.blue, 0.5], ["中文", S, 1]].forEach(([t, c, y], k) => g.at(-0.9, G + y, 1.5, -0.2 + k * 0.16, (q) => q.box(0, 0, 0, 1.75, 0.48, 1.15, c, { b: 0.05 }).box(0.06, 0.06, 0.05, 1.7, 0.36, 1.14, C.white, { b: 0.02 }).box(0, 0, 0.52, 1.75, 0.48, 0.14, c, { b: 0.03 }).pic(0, 0.24, 0.595, 1.2, 0.36, A.sign(t, c, "#ffffff", 3.33, { size: 0.86 }), { night: 0.3 }))));
  L.trim([-5.3, 1.7], [[-5, -5, 1.1, 1], [5, -5, 1.15, 1], [4.8, -3.7, 0.9]]);
  L.part({ drop: 5 }, (g) => g.board(3.9, 1.3, 3.5, A.shot(L.id), { color: N }).man(0.8, 1.6, C.rose, { y: G, ry: 2.8 }).man(1.5, 1.2, C.yellow, { y: G, ry: -2.6, hair: C.brown }));
}

/** Catatan Keuangan: bank kecil dengan pemindai e-statement; hasil bacaannya menjadi grafik dari tumpukan koin. */
export function ledger(L, A) {
  const V = "#7a4fc4", P = "#d6509c", K = "#f4ecfa";
  const paper = A.area(280, 380, (q, w, h) => {
    q.fillStyle = "#fffdf8"; q.fillRect(-4, -4, w + 8, h + 8); q.fillStyle = V; q.fillRect(0, 0, w, 66); q.fillStyle = "#ffffff"; q.textAlign = "center"; q.textBaseline = "middle"; q.font = '800 36px "Gabarito"'; q.fillText("E-STATEMENT", w / 2, 36);
    for (let i = 0; i < 8; i++) { q.fillStyle = "#cbc6d6"; q.fillRect(22, 92 + i * 34, [120, 96, 132, 84, 110, 126, 90, 104][i], 13); q.fillStyle = i % 3 ? P : "#4ba46a"; q.fillRect(w - 88, 92 + i * 34, 66, 13); }
  });
  L.ground("#e9e4ee", [[-4.8, -4.6, 1.6, 2], [4.9, -4.8, 1.5, 1.6]]);
  L.part({ drop: 4 }, (g) => { for (let k = 0; k < 3; k++) g.box(0.5, G + k * 0.2, -2.9 - k * 0.12, 7 - k * 0.4, 0.22, 4.9 - k * 0.4, k % 2 ? C.white : K); });
  L.part({ drop: 6 }, (g) => { g.box(0.5, 0.7, -3.5, 5.5, 2.9, 2.9, V).door(0.5, 0.7, -2, 1.2, 2, C.gold).wins(0.5, 1.2, -2.03, 2, 1, 3.4, 1, 0.9, 1.5).wins(-2.27, 1.2, -3.5, 2, 1, 1.3, 1, 0.8, 1.5, { ry: LEFT }); });
  L.part({ drop: 6 }, (g) => { for (let k = 0; k < 5; k++) { const x = -1.9 + k * 1.2; g.box(x, 0.7, -1.3, 0.62, 0.18, 0.62, K).cyl(x, 0.86, -1.3, 0.24, 2.5, C.white, { seg: 20, r2: 0.2 }).box(x, 3.34, -1.3, 0.6, 0.2, 0.6, K); } });
  L.part({ drop: 7 }, (g) => { g.box(0.5, 3.54, -2.95, 6.3, 0.62, 4.2, C.white).pic(0.5, 3.85, -0.84, 5.6, 0.46, A.sign("CATATAN KEUANGAN", "#fbf8f1", V, 12.2, { size: 0.9 }), { night: 0.6 }); });
  L.part({ drop: 8, plan: false }, (g) => g.gable(0.5, 4.16, -2.95, 6.5, 1.5, 4.4, V, { axis: "z", fill: K, inset: 0.3 }));
  L.part({ at: [0.5, 7.1, -2.2], drop: 8, turn: 2, plan: false, live: (o, t) => { o.ry += t * 0.7; o.y += 0.1 * Math.sin(t * 1.5); } }, (g) => { g.cyl(0, 0, -0.14, 1.25, 0.28, C.gold, { rx: Math.PI / 2, seg: 48, metal: 0.45, rough: 0.3 }); for (const s of [0, Math.PI]) g.at(0, 0, 0, s, (q) => q.tor(0, 0, 0.15, 1.08, 0.07, "#f7cf62", { metal: 0.45, rough: 0.3 }).pic(0, 0, 0.155, 1.25, 1.1, A.sign("Rp", C.gold, "#6b4310", 1.136, { size: 0.86 }), { night: 0.5, metal: 0.3 })); });
  L.part({ drop: 5, turn: 0.5 }, (g) => g.at(-3.6, G, 0.75, FACE, (q) => { q.slab(0, 0, 0, 2.9, 0.7, 1.7, 0.3, C.slate).slab(0, 0.68, -0.42, 2.6, 0.5, 0.7, 0.2, C.light).slab(0, 0.68, 0.5, 2.6, 0.4, 0.5, 0.2, C.light).box(0, 0.24, 0.84, 1.5, 0.3, 0.06, P, { b: 0.02 }).pic(0, 0.39, 0.875, 1.3, 0.25, A.sign("PEMINDAI", P, "#ffffff", 5.2, { size: 0.86 }), { night: 0.7 }).ball(1.1, 1.12, 0.55, 0.09, C.lime, { seg: 10, glow: 0.6, night: 3 }); }));
  L.part({ at: [-3.6, 0.72, 0.75], drop: 6, plan: false, live: (o, t) => { const k = (t * 0.22) % 1; o.y += 0.95 * (k < 0.7 ? 1 - k / 0.7 : (k - 0.7) / 0.3); } }, (g) => g.at(0, 0, 0, FACE, (q) => q.box(0, 0, 0.08, 1.95, 2.65, 0.05, C.white, { b: 0.01 }).pic(0, 1.33, 0.11, 1.9, 2.58, paper, { night: 0.35 })));
  L.part({ at: [-3.6, 1.24, 0.75], drop: 5, plan: false }, (g) => g.at(0, 0, 0, FACE, (q) => q.box(0, 0, 0.2, 2.3, 0.07, 0.08, "#7fe7ff", { glow: 2, night: 1.5, b: 0.01 })));
  L.part({ drop: 3 }, (g) => g.slab(2.75, G, 1, 5, 0.18, 1.7, 0.25, C.white));
  [[3, C.gold], [5, C.gold], [4, "#f7cf62"], [7, C.gold]].forEach(([n, c], k) => L.part({ at: [0.95 + k * 1.18, G + 0.18, 1], drop: 5 + k, plan: false, live: (o, t, q) => { o.sy *= 1 + q * 0.1 * Math.sin(t * 1.6 - k * 0.9); } }, (g) => { for (let i = 0; i < n; i++) g.cyl((i % 2) * 0.05, i * 0.27, (i % 3) * 0.03, 0.46, 0.25, i % 2 ? "#f7cf62" : c, { seg: 26, metal: 0.4, rough: 0.32 }); }));
  L.trim([-1.2, 5.4], [[-4.9, -4.9, 1.2, 1], [5, -5, 1.15], [-4.6, -3.7, 0.9, 3]]);
  L.part({ drop: 4 }, (g) => g.man(-1.3, 1.3, P, { y: G, ry: -1.9 }).man(-0.4, 0.2, C.teal, { y: G, ry: 2.9, hair: C.brown }).bush(4.9, -1.6, 1, C.leaf, G));
}

/** IoT & Embedded System: papan sirkuit raksasa; tiap perangkat di atasnya adalah satu program ESP32 atau Arduino, daftarnya di papan belakang. */
export function circuit(L, A) {
  const P = "#12805a", AU = "#e6b84c", K = "#1d2430", MID = "#2aabee";
  const list = A.area(700, 640, (q, w, h) => {
    q.fillStyle = "#0f2b25"; q.fillRect(-4, -4, w + 8, h + 8); q.fillStyle = "#ffffff"; q.textBaseline = "middle"; q.font = '800 54px "Gabarito"'; q.fillText("IoT & Embedded", 34, 54); q.fillStyle = "#1d4a3f"; q.fillRect(34, 96, w - 68, 4);
    [["Bel Pintu Telegram", C.red], ["Deteksi Suhu DHT11", C.blue], ["Lampu Otomatis", C.yellow], ["Suhu Lewat MQTT", C.lime], ["Multitask FreeRTOS", C.rose], ["Kecepatan Motor PID", C.orange], ["Posisi Motor DC", MID], ["Detektor Logam", C.teal]].forEach(([t, c], i) => { const y = 138 + i * 55; q.fillStyle = c; q.beginPath(); q.arc(54, y, 16, 0, 7); q.fill(); q.fillStyle = "#ffffff"; q.font = '700 43px "Gabarito"'; q.fillText(t, 92, y + 2); });
    q.fillStyle = "#8fd8bd"; q.font = '700 38px "Gabarito"'; q.fillText("+17 program lainnya", 34, 598);
  });
  const chat = A.area(240, 440, (q, w, h) => {
    q.fillStyle = "#d7e8f3"; q.fillRect(-4, -4, w + 8, h + 8); q.fillStyle = MID; q.fillRect(0, 0, w, 62); q.textBaseline = "middle"; q.fillStyle = "#ffffff"; q.font = '800 32px "Gabarito"'; q.fillText("Bot Rumah", 18, 33);
    const say = (y, k, t, me) => { q.fillStyle = me ? "#dcf8c6" : "#ffffff"; q.beginPath(); q.roundRect(me ? w - 150 : 14, y, me ? 136 : 190, k, 16); q.fill(); q.fillStyle = "#1b2636"; q.font = '700 28px "Gabarito"'; if (t) q.fillText(t, me ? w - 134 : 30, y + k / 2 + 2); };
    say(80, 130, "", false); q.fillStyle = "#7f94a8"; q.beginPath(); q.roundRect(26, 92, 166, 106, 10); q.fill(); q.fillStyle = "#f0c8a0"; q.beginPath(); q.arc(109, 134, 24, 0, 7); q.fill(); q.fillStyle = C.red; q.beginPath(); q.ellipse(109, 198, 46, 36, 0, Math.PI, 0); q.fill();
    say(226, 54, "/unlock", true); say(296, 54, "Terbuka", false); say(366, 54, "27°C", false);
  });
  const rpm = A.area(320, 120, (q, w, h) => { q.fillStyle = "#1f49c4"; q.fillRect(-4, -4, w + 8, h + 8); q.fillStyle = "#e8f0ff"; q.textBaseline = "middle"; q.font = '700 50px Consolas, "Courier New", monospace'; q.fillText("RPM=120", 20, 36); q.fillText("PID= 87", 20, 88); });
  const temp = A.area(260, 130, (q, w, h) => { q.fillStyle = "#0c1a2e"; q.fillRect(-4, -4, w + 8, h + 8); q.fillStyle = "#7fe7ff"; q.textAlign = "center"; q.textBaseline = "middle"; q.font = '800 92px "Gabarito"'; q.fillText("27°C", w / 2, h / 2 + 5); });
  L.ground(P);
  L.part({ drop: 3, plan: false }, (g) => { // jalur tembaga dan lubang baut
    for (const [x, z, w, d] of [[-2.6, -0.3, 0.13, 2.2], [-3.4, -1.35, 1.7, 0.13], [-0.6, -0.9, 0.13, 1.6], [1.2, -1.65, 3.7, 0.13], [0.75, 1.1, 0.6, 0.13], [-2.9, 1.5, 1.6, 0.13], [3.25, 0.3, 0.13, 1.7]]) g.box(x, G - 0.02, z, w, 0.05, d, AU, { b: 0.01, metal: 0.5, rough: 0.35 });
    for (const [x, z] of [[-5.35, -5.2], [5.35, -5.2], [-5.35, 2.1], [5.35, 2.1]]) g.cyl(x, G - 0.02, z, 0.28, 0.07, AU, { seg: 20, metal: 0.5, rough: 0.35 }).cyl(x, G + 0.03, z, 0.14, 0.04, K, { seg: 16 });
  });
  L.part({ drop: 5 }, (g) => { g.box(-3.5, G, -3.6, 3.3, 0.22, 3.2, C.light).box(-3.5, 0.3, -3.7, 2.9, 2.5, 2.7, C.cream).win(-4.35, 1.2, -2.33, 0.75, 0.95).door(-3.05, 0.3, -2.33, 0.95, 1.75, C.brown).wins(-4.97, 1.2, -3.7, 2, 1, 1.2, 1, 0.7, 0.95, { ry: LEFT }); });
  L.part({ drop: 7, plan: false }, (g) => g.gable(-3.5, 2.8, -3.7, 3.4, 1.35, 3.2, C.red, { fill: C.cream, inset: 0.25 }));
  L.part({ drop: 6, plan: false }, (g) => g.panel(-2.2, 1.05, -2.2, 0.5, 0.95, 0.16, 0.1, K).cyl(-2.2, 1.72, -2.12, 0.14, 0.1, "#7fb8ff", { rx: Math.PI / 2, seg: 18, rough: 0.1, glow: 0.3, night: 1 }).cyl(-2.2, 1.27, -2.12, 0.12, 0.09, C.red, { rx: Math.PI / 2, seg: 18, glow: 0.3, night: 2 })); // bel berkamera
  L.part({ at: [-3.4, 4.75, -2.5], drop: 7, plan: false, live: (o, t) => { o.ry += 0.22 * Math.sin(t * 9) * Math.max(0, Math.sin(t * 1.1)); } }, (g) => g.dome(0, 0, 0, 0.5, C.gold, { metal: 0.4, rough: 0.3 }).cyl(0, -0.08, 0, 0.62, 0.12, C.gold, { seg: 28, metal: 0.4, rough: 0.3 }).ball(0, 0.55, 0, 0.12, C.gold, { seg: 12 }).ball(0, -0.13, 0, 0.14, K, { seg: 12 }));
  L.part({ drop: 7, turn: 0.3 }, (g) => g.at(2.35, G, -3.7, -0.24, (q) => { for (const x of [-2.1, 2.1]) q.box(x, 0, -0.12, 0.24, 1.9, 0.24, K, { b: 0.03 }); q.panel(0, 1.65, 0, 5.7, 5.25, 0.26, 0.18, AU).panel(0, 1.77, 0.1, 5.44, 5.01, 0.2, 0.14, K).pic(0, 4.275, 0.235, 5.25, 4.8, list, { glow: 0.3, night: 0.9, rough: 0.35 }); }));
  L.part({ drop: 5 }, (g) => g.at(-0.75, G, 0.75, 0, (q) => { // modul ESP32
    q.box(0, 0.12, 0, 2.5, 0.16, 3, K, { b: 0.03 }).box(0, 0.26, 0.3, 1.9, 0.26, 1.8, "#c9ced6", { b: 0.05, metal: 0.6, rough: 0.3 }).pic(0, 0.525, 0.3, 1.7, 0.75, A.sign("ESP32", "#c9ced6", "#1d2430", 2.27, { size: 0.8 }), { rx: -Math.PI / 2, metal: 0.4, rough: 0.35 });
    for (let k = 0; k < 5; k++) q.box(-0.8 + k * 0.4, 0.28, -1.02, 0.1, 0.03, 0.5, AU, { b: 0.005 }); q.box(0, 0.28, -1.28, 1.7, 0.03, 0.1, AU, { b: 0.005 });
    for (const x of [-1.32, 1.32]) for (let k = 0; k < 8; k++) q.box(x, 0, -1.2 + k * 0.34, 0.3, 0.2, 0.14, AU, { b: 0.01, metal: 0.5, rough: 0.35 });
  }));
  L.part({ drop: 5, turn: 0.4 }, (g) => g.at(-4.65, G, 0, FACE * 0.5, (q) => { // sensor suhu DHT11
    q.box(0, 0, 0, 1.75, 0.2, 1, K).panel(0, 0.3, 0.1, 1.55, 2.1, 0.7, 0.12, "#3aa3e3"); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) q.box(-0.51 + c * 0.34, 1.05 + r * 0.31, 0.46, 0.22, 0.19, 0.04, "#1c6aa3", { b: 0.01 });
    q.pic(0, 0.67, 0.485, 1.3, 0.55, temp, { glow: 0.4, night: 1 }); for (let k = 0; k < 3; k++) q.cyl(-0.4 + k * 0.4, 0.15, -0.25, 0.05, 0.3, AU, { seg: 8 });
  }));
  L.part({ at: [0.95, G, -1.75], drop: 5, live: (o, t) => { const s = 1 + 0.05 * Math.sin(t * 2); o.sy *= s; } }, (g) => g.cyl(0, 0, 0, 0.62, 0.22, K, { seg: 28 }).cyl(0, 0.2, 0, 0.32, 0.6, "#c9ced6", { seg: 20, metal: 0.5, rough: 0.3 }).ball(0, 1.42, 0, 0.72, "#ffe9a0", { seg: 28, glow: 0.7, night: 3, rough: 0.2 })); // lampu otomatis
  L.part({ drop: 5 }, (g) => g.at(2.2, G, 1.2, 0, (q) => { // Arduino Uno dengan layar LCD
    q.slab(0, 0.1, 0, 2.7, 0.14, 1.9, 0.14, "#0a7f96", { b: 0.03 }).box(-1.15, 0.22, -0.45, 0.75, 0.38, 0.56, "#c9ced6", { metal: 0.55, rough: 0.3 }).box(-1.15, 0.22, 0.5, 0.65, 0.34, 0.4, K, { b: 0.04 }).box(0.5, 0.22, 0.78, 1.5, 0.1, 0.17, K, { b: 0.02 });
    q.pic(0.35, 0.246, 0.2, 1.75, 0.5, A.sign("ARDUINO", "#0a7f96", "#ffffff", 3.5, { size: 0.8 }), { rx: -Math.PI / 2 }).box(0.35, 0.2, -0.5, 1.75, 0.2, 0.3, K, { b: 0.02 }).panel(0.35, 0.36, -0.5, 1.95, 0.92, 0.16, 0.06, P).pic(0.35, 0.82, -0.41, 1.7, 0.64, rpm, { glow: 0.5, night: 1.1 });
  }));
  L.part({ drop: 6 }, (g) => g.at(3.65, G, -1.15, FACE * 0.6, (q) => q.box(0, 0, 0, 1.5, 0.14, 0.9, C.light, { b: 0.03 }).box(0, 0.1, -0.05, 0.3, 0.55, 0.5, C.slate, { b: 0.03 }).box(-0.15, 0.6, -0.05, 1.5, 0.66, 0.56, C.yellow, { b: 0.08 }).cyl(-0.88, 0.93, -0.05, 0.27, 0.5, "#c9ced6", { rz: Math.PI / 2, seg: 18, metal: 0.5, rough: 0.3 }))); // motor DC
  L.part({ at: [3.65 + 0.4 * Math.cos(FACE * 0.6) + 0.3 * Math.sin(FACE * 0.6), G + 0.93, -1.15 - 0.4 * Math.sin(FACE * 0.6) + 0.3 * Math.cos(FACE * 0.6)], drop: 6, plan: false, turn: 0, live: (o, t) => { o.rz -= t * 1.6; } }, (g) => { g.cyl(0, 0, 0, 0.6, 0.14, K, { rx: Math.PI / 2, seg: 30 }); for (let k = 0; k < 6; k++) g.at(0, 0, 0.15, 0, (q) => q.box(0, 0.16, 0, 0.12, 0.34, 0.03, C.white, { b: 0.005 }), 0, k * Math.PI / 3); g.cyl(0, 0, 0.13, 0.1, 0.08, C.gold, { rx: Math.PI / 2, seg: 14 }); });
  L.part({ at: [-2.6, G + 0.55, 1.1], drop: 5, plan: false, live: (o, t) => { o.ry += 0.32 * Math.sin(t * 1.3); } }, (g) => g.at(0, 0, 0, 0, (q) => q.cyl(0, 0, 0, 0.045, 1.05, C.slate, { seg: 10 }).box(0, 0.05, 0, 0.16, 0.2, 0.22, C.orange, { b: 0.03 }), 2.02).tor(0, -0.44, 1.1, 0.36, 0.07, C.orange, { rx: Math.PI / 2, seg: 28 }).tor(0, -0.44, 1.1, 0.16, 0.04, C.orange, { rx: Math.PI / 2, seg: 20 })); // detektor logam
  L.part({ drop: 4, plan: false }, (g) => g.cyl(-2.5, G - 0.02, 2.3, 0.2, 0.08, C.gold, { seg: 20, metal: 0.6, rough: 0.25 }));
  L.part({ at: [4.45, G + 0.1, 0.9], drop: 7, turn: 0.8, live: (o, t) => { o.y += 0.08 + 0.08 * Math.sin(t * 1.6); } }, (g) => g.at(0, 0, 0, FACE * 0.6, (q) => q.panel(0, 0, 0, 1.6, 2.75, 0.18, 0.2, K).pic(0, 1.375, 0.12, 1.4, 2.56, chat, { glow: 0.25, night: 0.8, rough: 0.25 })));
  L.trim([-5.3, 5.4], []);
  L.part({ drop: 4 }, (g) => g.man(-2.6, 0.95, C.teal, { y: G }).man(3.6, 2.2, C.rose, { y: G, ry: -2.4, hair: C.brown }));
}
