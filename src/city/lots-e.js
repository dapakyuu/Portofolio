import { C, LEFT, FACE } from "./kit.js";

const G = 0.1;

/** Deteksi rambu dilarang parkir: kamera menyorot rambu, kotak biru menandai hasil deteksinya, papan menampilkan hasil latih. */
export function patrol(L, A) {
  const R = "#c9222f", B = "#2447ff", K = "#1d2430";
  // mAP50-95 tiap 4 putaran, dari results.csv hasil latih
  const score = [0.74, 0.58, 0.87, 0.87, 0.88, 0.93, 0.94, 0.92, 0.94, 0.95, 0.95, 0.97, 0.97, 0.97, 0.97, 0.98, 0.97];
  const letter = A.area(200, 220, (q, w, h) => { q.fillStyle = "#fbf8f1"; q.fillRect(-4, -4, w + 8, h + 8); q.fillStyle = K; q.textAlign = "center"; q.textBaseline = "middle"; q.font = '900 250px "Arial Black", Arial, sans-serif'; q.fillText("P", w / 2, h / 2 + 12); });
  const board = A.area(560, 600, (q, w, h) => {
    q.fillStyle = "#141b33"; q.fillRect(-4, -4, w + 8, h + 8); q.textBaseline = "middle"; q.fillStyle = "#ffffff"; q.font = '800 62px "Gabarito"'; q.fillText("YOLOv8", 34, 58);
    q.fillStyle = "#8fa4ff"; q.font = '700 36px "Gabarito"'; q.fillText("Hasil Latih 65 Putaran", 34, 112);
    const X = (k) => 40 + (k / (score.length - 1)) * (w - 80), Y = (v) => 330 - ((v - 0.5) / 0.5) * 170;
    q.strokeStyle = "#2c3763"; q.lineWidth = 3; for (const v of [0.5, 0.75, 1]) { q.beginPath(); q.moveTo(34, Y(v)); q.lineTo(w - 34, Y(v)); q.stroke(); }
    q.strokeStyle = "#6ee7a0"; q.lineWidth = 9; q.lineJoin = "round"; q.beginPath(); score.forEach((v, k) => q.lineTo(X(k), Y(v))); q.stroke();
    [["mAP50", "99,2%"], ["Foto Latih", "727"], ["Foto Uji", "210"]].forEach(([t, n], i) => { const y = 394 + i * 72; q.fillStyle = "#222c52"; q.beginPath(); q.roundRect(28, y - 30, w - 56, 60, 14); q.fill(); q.textAlign = "left"; q.fillStyle = "#d5dcff"; q.font = '700 36px "Gabarito"'; q.fillText(t, 50, y + 2); q.textAlign = "right"; q.fillStyle = "#ffffff"; q.font = '800 42px "Gabarito"'; q.fillText(n, w - 48, y + 2); });
  });
  const S = [-1.75, 4.85, -3.2], face = -0.2;
  L.ground("#d8d2c6", [[-4.6, -4.5, 2, 1.7], [4.9, -0.9, 1.3, 2.6]]);
  L.part({ drop: 3, plan: false }, (g) => { for (let k = 0; k < 9; k++) g.box(-4.6 + k * 1.15, G - 0.02, 2.25, 0.62, 0.05, 0.2, k % 2 ? C.white : C.yellow, { b: 0.01 }); });
  L.part({ drop: 5 }, (g) => g.box(-4.1, G, -3.7, 2.7, 0.25, 2.9, C.slate).box(-4.1, 0.33, -3.75, 2.4, 2.4, 2.6, C.mint).door(-4.65, 0.35, -2.42, 0.85, 1.7, C.navy).win(-3.55, 1.15, -2.42, 0.8, 0.95).wins(-5.32, 1.1, -3.75, 2, 1, 1.1, 1, 0.7, 0.95, { ry: LEFT }));
  L.part({ drop: 6, plan: false }, (g) => g.box(-4.1, 2.73, -3.75, 2.75, 0.2, 2.95, C.white).awning(-4.1, 2.45, -2.4, 2.4, 0.8, C.white, C.teal));
  L.part({ drop: 5 }, (g) => g.cyl(S[0], G, S[2] - 0.15, 0.55, 0.28, C.light).cyl(S[0], G, S[2] - 0.15, 0.17, 6.4, C.grey, { seg: 18, metal: 0.4, rough: 0.35 }));
  L.part({ at: S, drop: 8, plan: false }, (g) => g.at(0, 0, 0, face, (q) => { // rambu
    q.cyl(0, 0, -0.02, 1.95, 0.24, R, { rx: Math.PI / 2, seg: 48 }).cyl(0, 0, 0.16, 1.52, 0.1, C.white, { rx: Math.PI / 2, seg: 48, b: 0.01 }).pic(0, 0, 0.275, 1.75, 1.92, letter);
    q.at(0, 0, 0, 0, (w) => w.box(0, -1.62, 0.3, 0.42, 3.24, 0.08, R, { b: 0.02 }), 0, Math.PI / 4);
  }));
  L.part({ at: S, drop: 5, plan: false, live: (o, t, k) => { const c = (t * 0.28) % 1; o.s *= 1 + k * (c < 0.35 ? 0.16 * (1 - c / 0.35) ** 2 : 0); } }, (g) => g.at(0, 0, 0, face, (q) => { // kotak deteksi
    const o = { glow: 0.9, night: 1.8, b: 0.01 }; for (const s of [-1, 1]) q.box(s * 2.15, -2.15, 0.5, 0.12, 4.42, 0.1, B, o).box(0, s * 2.15, 0.5, 4.42, 0.12, 0.1, B, o);
    q.box(-0.75, 2.2, 0.5, 2.92, 0.62, 0.1, B, { b: 0.01 }).pic(-0.75, 2.51, 0.56, 2.86, 0.58, A.sign("noparking 1.0", B, "#ffffff", 4.93, { size: 0.72 }), { glow: 0.5, night: 1 });
  }));
  const from = [-5.2, 3.9, -0.7], d = [S[0] - from[0], S[1] - from[1], S[2] - from[2]], yaw = Math.atan2(d[0], d[2]), pitch = -Math.atan2(d[1], Math.hypot(d[0], d[2]));
  L.part({ drop: 6 }, (g) => g.cyl(from[0], G, from[2], 0.4, 0.2, C.slate).cyl(from[0], G, from[2], 0.1, 3.3, C.slate, { seg: 14 }));
  L.part({ at: from, drop: 7, plan: false, live: (o, t) => { o.ry += 0.05 * Math.sin(t * 0.9); } }, (g) => g.at(0, 0, 0, yaw, (q) => q.box(0, -0.32, -0.1, 0.68, 0.64, 1.35, C.white, { b: 0.08 }).box(0, 0.3, 0.05, 0.84, 0.1, 1.6, C.light, { b: 0.03 }).cyl(0, 0, 0.55, 0.25, 0.22, K, { rx: Math.PI / 2, seg: 22 }).cyl(0, 0, 0.76, 0.16, 0.05, "#7fb8ff", { rx: Math.PI / 2, seg: 20, glow: 0.8, night: 2 }).cyl(0, 0, 0.82, 0.16, 1.9, "#7fa6ff", { rx: Math.PI / 2, r2: 0.7, seg: 28, glass: true, b: 0.01, glow: 0.6 }), pitch));
  L.part({ drop: 7, turn: 0.3 }, (g) => g.at(3.6, G, -3.85, -0.24, (q) => { for (const x of [-1.5, 1.5]) q.box(x, 0, -0.12, 0.22, 1.5, 0.22, K, { b: 0.03 }); q.panel(0, 1.25, 0, 4.24, 4.52, 0.26, 0.18, C.yellow).panel(0, 1.37, 0.1, 4, 4.28, 0.2, 0.14, K).pic(0, 3.51, 0.235, 3.84, 4.11, board, { glow: 0.3, night: 0.9, rough: 0.35 }); }));
  L.part({ drop: 5, side: [5, 0] }, (g) => g.at(-0.9, G, 0.95, 0.12, (q) => q.car(0, 0, 0, C.orange), 0, 0, 1.5));
  for (const [x, z] of [[-2.7, 1.55], [0.95, 1.6]]) L.part({ drop: 5, plan: false }, (g) => g.box(x, G, z, 0.62, 0.08, 0.62, C.orange, { b: 0.02 }).cone(x, G + 0.06, z, 0.24, 0.85, C.orange, { tip: 0.05, seg: 18 }).cyl(x, G + 0.4, z, 0.17, 0.17, C.white, { r2: 0.125, seg: 18, b: 0.01 }));
  L.part({ drop: 5, turn: 0.6 }, (g) => g.at(3, G, 1.1, Math.atan2(S[0] - 3, S[2] - 1.1), (q) => { // ponsel perekam foto latih
    for (const a of [0, 2.1, 4.2]) q.at(0, 1.45, 0, a, (w) => w.cyl(0, -1.5, 0.02, 0.045, 1.52, C.slate, { seg: 8 }), -0.3); q.panel(0, 1.4, 0, 1.5, 0.86, 0.14, 0.12, K).box(0, 1.5, -0.085, 1.3, 0.66, 0.02, "#8fe0ff", { glow: 0.5, night: 1.4, b: 0.005 }).cyl(0.5, 2, 0.05, 0.1, 0.06, C.light, { rx: Math.PI / 2, seg: 14 });
  }));
  L.trim([-5.3, 5.4], [[4.95, -0.4, 1, 1]]);
  L.part({ drop: 4 }, (g) => g.man(3.75, 1.75, C.teal, { y: G, ry: 3.6, hair: C.brown }).man(1.25, 0.35, C.navy, { y: G, ry: -1.4 }));
}

/** Regresi linear nilai air bersih: tinggi air tiap tabung = nilai sebenarnya tahun itu, batang merah = garis regresinya. */
export function water(L, A) {
  const W = "#2f9fe0", K = "#12324a", R = C.red;
  // jumlah enam provinsi di Pulau Jawa, juta rupiah; data 2016 memang tidak ada
  const data = [[2013, 6554624], [2014, 7411343], [2015, 7702852], [2017, 8598616], [2018, 9452239], [2019, 10163315], [2020, 10251411], [2021, 10624741], [2022, 11324536]];
  const n = data.length, mx = data.reduce((s, [x]) => s + x, 0) / n, my = data.reduce((s, [, y]) => s + y, 0) / n;
  const slope = data.reduce((s, [x, y]) => s + (x - mx) * (y - my), 0) / data.reduce((s, [x]) => s + (x - mx) ** 2, 0), fit = (x) => my + slope * (x - mx);
  const rp = (v) => `Rp${(v / 1e6).toFixed(1).replace(".", ",")} T`;
  const board = A.area(760, 480, (q, w, h) => {
    q.fillStyle = "#f8fbfd"; q.fillRect(-4, -4, w + 8, h + 8); q.textBaseline = "middle"; q.fillStyle = K; q.font = '800 46px "Gabarito"'; q.fillText("Nilai Air Bersih di Pulau Jawa", 34, 46);
    const X = (y) => 60 + ((y - 2013) / 20) * 620, Y = (v) => 400 - ((v - 5e6) / 13e6) * 300;
    q.strokeStyle = "#d3e0ea"; q.lineWidth = 3; for (const v of [5e6, 9e6, 13e6, 17e6]) { q.beginPath(); q.moveTo(40, Y(v)); q.lineTo(w - 40, Y(v)); q.stroke(); }
    q.lineWidth = 9; q.lineCap = "round"; q.strokeStyle = R; q.beginPath(); q.moveTo(X(2013), Y(fit(2013))); q.lineTo(X(2022), Y(fit(2022))); q.stroke(); q.setLineDash([16, 18]); q.beginPath(); q.moveTo(X(2022), Y(fit(2022))); q.lineTo(X(2033), Y(fit(2033))); q.stroke(); q.setLineDash([]);
    q.fillStyle = W; for (const [x, y] of data) { q.beginPath(); q.arc(X(x), Y(y), 12, 0, 7); q.fill(); } q.fillStyle = R; q.beginPath(); q.arc(X(2033), Y(fit(2033)), 15, 0, 7); q.fill();
    q.fillStyle = K; q.font = '700 34px "Gabarito"'; q.textAlign = "center"; for (const y of [2013, 2022, 2033]) q.fillText(y, X(y), 442); q.font = '800 40px "Gabarito"'; q.fillText(rp(data.at(-1)[1]), X(2022), Y(11.3e6) + 62); q.textAlign = "right"; q.fillStyle = R; q.fillText(rp(fit(2033)), X(2033) - 34, Y(fit(2033)) - 8);
  });
  const x0 = -1.75, step = 0.7, X = (y) => x0 + (y - 2013) * step, H = (v) => (v / 11324536) * 3.1, base = G + 0.34, z = -0.75;
  L.ground("#dfe7ea", [[-3.7, 1.35, 3.6, 1.7], [4.7, 1.2, 1.7, 1.9]]);
  L.part({ drop: 5 }, (g) => { // menara air
    g.cyl(-3.85, G, -3.6, 1.75, 0.2, C.light, { seg: 40 }); for (const a of [0.785, 2.356, 3.927, 5.498]) { const c = Math.cos(a), s = Math.sin(a); g.cyl(-3.85 + c * 1.12, G, -3.6 + s * 1.12, 0.12, 3.3, C.slate, { seg: 12 }); }
    for (const y of [1.3, 2.4]) g.tor(-3.85, y, -3.6, 1.12, 0.05, C.slate, { rx: Math.PI / 2 }); g.cyl(-3.85, G, -3.6, 0.2, 3.3, W, { seg: 16 });
  });
  L.part({ drop: 7, plan: false }, (g) => g.cyl(-3.85, 3.3, -3.6, 1.75, 0.18, C.white, { seg: 40 }).cyl(-3.85, 3.46, -3.6, 1.55, 2.1, W, { seg: 40, b: 0.1 }).wrap(-3.85, 4.05, -3.6, 1.562, 0.92, A.sign("AIR BERSIH", W, "#ffffff", 5.3, { size: 0.72 }), { from: -2.15, arc: 3.1, night: 0.5 }));
  L.part({ drop: 8, plan: false }, (g) => g.cone(-3.85, 5.54, -3.6, 1.72, 1.05, C.navy, { seg: 40 }).ball(-3.85, 6.65, -3.6, 0.15, R, { seg: 12, night: 2 }));
  L.part({ drop: 4 }, (g) => { const o = { seg: 16, metal: 0.2, rough: 0.35 }; g.cyl(-3.85, 0.42, -3.6, 0.2, 2.85, W, { ...o, rx: Math.PI / 2 }).ball(-3.85, 0.42, z, 0.27, W, { seg: 16 }).cyl(-2.1, 0.42, z, 0.2, 1.75, W, { ...o, rz: Math.PI / 2 }).tor(-3.85, 0.95, -1.9, 0.3, 0.06, R, { rx: Math.PI / 2, seg: 24 }).cyl(-3.85, 0.55, -1.9, 0.06, 0.4, C.slate, { seg: 10 }); });
  L.part({ drop: 4 }, (g) => { g.box(1.4, G, z, 7.2, 0.34, 1.15, C.white, { b: 0.04 }); for (const [y] of data) g.pic(X(y), G + 0.17, z + 0.582, 0.6, 0.27, A.sign(`${y}`, "#fbf8f1", K, 2.2, { size: 0.84 })); });
  data.forEach(([y, v], k) => L.part({ at: [X(y), base, z], drop: 5 + k * 0.35, plan: false, live: (o, t, q) => { o.sy *= 1 + q * 0.012 * Math.sin(t * 1.8 + k * 0.8); } }, (g) => g.cyl(0, 0, 0, 0.27, H(v), k % 2 ? W : "#49b6ee", { seg: 24, rough: 0.12, glow: 0.12, night: 0.6 }).cyl(0, 0, 0, 0.31, 3.75, "#dff4ff", { seg: 24, glass: true, rough: 0.08 }).cyl(0, 3.72, 0, 0.33, 0.08, C.white, { seg: 24, b: 0.01 })));
  const a = Math.atan2(H(fit(2022)) - H(fit(2013)), 9 * step), rod = (p, len, y) => p.at(X(y), base + H(fit(y)), z + 0.4, 0, (q) => q.box(len / 2, -0.06, 0, len, 0.12, 0.12, R, { b: 0.03, glow: 0.35, night: 1.4 }), 0, a);
  L.part({ drop: 7, plan: false }, (g) => rod(g, (9 * step) / Math.cos(a), 2013)); // garis regresi, lalu putus-putus untuk prediksi
  L.part({ drop: 8, plan: false }, (g) => { for (let k = 0; k < 3; k++) rod(g, 0.2, 2022.25 + k * 0.45); });
  L.part({ drop: 8, plan: false }, (g) => { for (const [y, v] of data) g.ball(X(y), base + H(v), z + 0.4, 0.14, C.yellow, { seg: 16, glow: 0.3, night: 1.4 }); });
  L.part({ drop: 7, turn: 0.3 }, (g) => g.at(2, G, -4.7, -0.14, (q) => { for (const x of [-2.3, 2.3]) q.box(x, 0, -0.12, 0.24, 3.4, 0.24, C.slate, { b: 0.03 }); q.panel(0, 3.15, 0, 6.2, 4.02, 0.26, 0.18, C.navy).pic(0, 5.16, 0.145, 5.94, 3.75, board, { glow: 0.2, night: 0.7, rough: 0.35 }); }));
  L.part({ drop: 5 }, (g) => g.at(-4.35, G, 1.05, FACE * 0.5, (q) => { // keran umum
    const o = { seg: 18, metal: 0.55, rough: 0.28 }; q.box(0, 0, -0.35, 0.95, 0.2, 0.7, C.light).cyl(0, 0.15, -0.35, 0.17, 1.75, "#c9ced6", o).ball(0, 1.92, -0.35, 0.25, "#c9ced6", { metal: 0.55, rough: 0.28, seg: 18 }).cyl(0, 1.92, -0.35, 0.16, 0.95, "#c9ced6", { ...o, rx: Math.PI / 2 }).cyl(0, 1.5, 0.52, 0.17, 0.5, "#c9ced6", o).box(0, 2.28, -0.35, 0.85, 0.12, 0.17, R, { b: 0.03 }).cyl(0, 2.1, -0.35, 0.06, 0.2, C.slate, { seg: 10 });
    q.cyl(0, 0.02, 0.52, 0.42, 0.62, C.orange, { r2: 0.55, seg: 26 }).cyl(0, 0.63, 0.52, 0.48, 0.03, W, { seg: 26, rough: 0.12, b: 0.005 });
  }));
  L.part({ at: [-4.35 + 0.52 * Math.sin(FACE * 0.5), 1.5, 1.05 + 0.52 * Math.cos(FACE * 0.5)], drop: 3, plan: false, live: (o, t) => { const k = (t * 0.8) % 1; o.y -= 0.85 * k * k; o.s *= k < 0.12 ? k / 0.12 : 1; } }, (g) => g.ball(0, 0, 0, 0.11, W, { seg: 14, sy: 1.4, rough: 0.1, glow: 0.2 }));
  L.trim([-5.3, 5.4], [[4.95, 1, 1.05]]);
  L.part({ drop: 4 }, (g) => g.man(-2.85, 1.7, C.coral, { y: G, ry: -1.3, hair: C.brown }).man(2.6, 1.25, C.teal, { y: G, ry: 2.7 }).man(3.4, 1.45, C.gold, { y: G, ry: 3.6, hair: C.brown }).bush(4.4, 1.9, 0.8, C.pine));
}

/** AI Hub: gedung pusat memegang tugas dan konteks, empat robot AI mengerjakannya, lalu hasilnya digabung ke satu project. */
export function hub(L, A) {
  const T = "#256f68", D = "#17453f", P = "#f6c896", K = "#17302e", X = [-4.35, -2.45, -0.55, 1.35], ai = [["Claude", "#d98650"], ["Claude2", "#4fa59b"], ["Codex", "#97a552"], ["Copilot", "#c9706c"]], ABC = "ABCD";
  const peaks = (q, w, h) => { q.fillStyle = P; q.beginPath(); q.arc(w * 0.67, h * 0.33, w * 0.115, 0, 7); q.fill(); q.fillStyle = "#e6f2ee"; q.beginPath(); [[0.1, 0.79], [0.35, 0.44], [0.52, 0.66], [0.65, 0.49], [0.92, 0.79]].forEach(([x, y]) => q.lineTo(w * x, h * y)); q.fill(); };
  const mark = A.area(240, 240, (q, w, h) => { q.fillStyle = T; q.fillRect(-4, -4, w + 8, h + 8); peaks(q, w, h); });
  const screen = A.area(840, 500, (q, w, h) => {
    const sky = q.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, "#a5cbce"); sky.addColorStop(0.55, "#f2d6b2"); sky.addColorStop(0.75, "#a9c0b1"); q.fillStyle = sky; q.fillRect(-4, -4, w + 8, h + 8);
    [["#7ba497", 300], ["#4d8078", 372], ["#2f6b65", 440]].forEach(([c, y], k) => { q.fillStyle = c; q.beginPath(); q.moveTo(-4, h + 4); for (let x = -4; x <= w + 8; x += 12) q.lineTo(x, y + 24 * Math.sin(x * 0.011 + k * 2.1) + 9 * Math.sin(x * 0.03 + k)); q.lineTo(w + 8, h + 4); q.fill(); });
    q.fillStyle = "#edf6f3"; q.fillRect(-4, -4, w + 8, 54); q.save(); q.translate(14, 4); q.fillStyle = T; q.beginPath(); q.roundRect(0, 0, 42, 42, 10); q.fill(); peaks(q, 42, 42); q.restore(); q.textBaseline = "middle"; q.textAlign = "left"; q.fillStyle = K; q.font = '800 34px "Gabarito"'; q.fillText("AI Hub", 68, 27);
    const pane = (x, y, a, b, c) => { q.fillStyle = "#f7fbf9"; q.beginPath(); q.roundRect(x, y, a, b, 14); q.fill(); q.fillStyle = c; q.beginPath(); q.roundRect(x, y, a, 52, [14, 14, 0, 0]); q.fill(); };
    pane(16, 66, 236, 418, "#35545c"); q.fillStyle = "#ffffff"; q.font = '800 32px "Gabarito"'; q.fillText("Tugas", 34, 93);
    ai.forEach(([, c], k) => { const y = 136 + k * 86; q.fillStyle = "#e3eeea"; q.beginPath(); q.roundRect(28, y, 212, 72, 12); q.fill(); q.fillStyle = c; q.beginPath(); q.roundRect(38, y + 11, 50, 50, 11); q.fill(); q.fillStyle = "#ffffff"; q.textAlign = "center"; q.font = '800 36px "Gabarito"'; q.fillText(ABC[k], 63, y + 38); q.textAlign = "left"; q.fillStyle = "#b9cdc7"; q.fillRect(102, y + 20, 120, 11); q.fillRect(102, y + 42, 84, 11); });
    ai.forEach(([n, c], k) => { const x = 268 + (k % 2) * 286, y = 66 + (k >> 1) * 213; pane(x, y, 270, 205, c); q.fillStyle = "#ffffff"; q.font = '800 32px "Gabarito"'; q.fillText(n, x + 18, y + 27); q.fillStyle = "#cfe2dc"; q.beginPath(); q.roundRect(x + 130, y + 66, 124, 34, 10); q.fill(); q.fillStyle = "#b9cdc7"; [214, 176, 198].forEach((l, i) => q.fillRect(x + 18, y + 116 + i * 27, l * (1 - 0.06 * k), 11)); });
  });
  L.ground("#dbe5de", [[4.75, -4.75, 1.6, 1.5], [4.85, -1.95, 1.4, 1.3]]);
  L.part({ drop: 5 }, (g) => g.box(-0.6, G, -4.1, 8.9, 0.26, 2.7, D).box(-0.6, 0.34, -4.1, 8.6, 1.95, 2.4, C.white).box(-0.6, 0.34, -4.1, 8.68, 0.34, 2.48, T).wins(-0.6, 1.05, -2.88, 5, 1, 1.72, 1, 1.15, 0.85, { bar: false }).wins(-4.92, 1.05, -4.1, 2, 1, 1.05, 1, 0.7, 0.85, { ry: LEFT }));
  L.part({ drop: 6, plan: false }, (g) => g.slab(-0.6, 2.27, -4.1, 9, 0.24, 2.8, 0.3, T).box(-4.2, 2.49, -4.3, 1, 0.42, 0.8, C.light).box(-4.2, 2.9, -4.3, 0.86, 0.1, 0.66, C.slate));
  L.part({ drop: 8, plan: false }, (g) => { for (const x of [-1.35, 2.25]) g.box(x, 2.48, -4.45, 0.26, 0.7, 0.3, C.slate, { b: 0.03 }); g.panel(0.45, 2.9, -4.2, 6.75, 4.14, 0.3, 0.24, D).pic(0.45, 4.97, -4.03, 6.45, 3.84, screen, { glow: 0.32, night: 0.85, rough: 0.35 }); });
  L.part({ at: [-4.2, 2.95, -4.3], drop: 9, plan: false, live: (o, t) => { o.ry += 0.16 * Math.sin(t * 0.7); } }, (g) => g.cyl(0, 0, 0, 0.1, 0.75, C.slate, { seg: 12 }).panel(0, 0.6, 0, 1.95, 1.95, 0.3, 0.42, T, { b: 0.06 }).pic(0, 1.575, 0.158, 1.58, 1.58, mark, { glow: 0.2, night: 0.8 }));
  L.part({ drop: 3, plan: false }, (g) => X.forEach((x, k) => g.box(x, G - 0.02, -1.98, 0.3, 0.1, 1.95, ai[k][1], { b: 0.02, glow: 0.25, night: 1.2 }))); // jalur konteks dari pusat
  X.forEach((x, k) => {
    const c = ai[k][1];
    L.part({ at: [x, 0.23, -2.6], drop: 3, plan: false, live: (o, t) => { const q = (t * 0.45 + k * 0.27) % 1; o.z += 1.35 * q; o.s *= Math.min(1, 7 * q, 7 * (1 - q)) || 0.001; } }, (g) => g.ball(0, 0, 0, 0.15, C.white, { seg: 14, glow: 0.7, night: 2.4 }));
    L.part({ at: [x, G, -0.62], drop: 5, live: (o, t) => { o.y += 0.05 * Math.max(0, Math.sin(t * 3 + k * 1.6)); o.ry += 0.1 * Math.sin(t * 0.9 + k * 2); } }, (g) => { // robot
      g.cyl(0, 0, 0, 0.62, 0.16, C.slate, { seg: 28 }).cyl(0, 0.14, 0, 0.34, 0.3, C.light, { seg: 20 }).slab(0, 0.42, 0, 1.12, 0.92, 0.8, 0.24, c, { b: 0.08, rough: 0.4 }).cyl(0, 1.32, 0, 0.2, 0.16, C.slate, { seg: 16 });
      g.slab(0, 1.46, 0, 1.3, 0.92, 0.92, 0.28, C.white, { b: 0.1, rough: 0.35 }).panel(0, 1.6, 0.47, 1.02, 0.62, 0.08, 0.18, K, { b: 0.02 }); for (const s of [-1, 1]) g.ball(s * 0.24, 1.92, 0.51, 0.11, "#bff3e6", { seg: 14, sy: 1.25, glow: 0.9, night: 2.4 }).cyl(s * 0.65, 1.92, 0, 0.17, 0.12, c, { rz: Math.PI / 2, seg: 18 });
      g.cyl(0, 2.36, 0, 0.04, 0.32, C.slate, { seg: 8, b: 0.01 }).ball(0, 2.74, 0, 0.12, c, { seg: 14, glow: 0.5, night: 2 });
    });
    L.part({ at: [x, 1.18, -0.55], drop: 6, plan: false, live: (o, t, q) => { o.rx += q * (0.16 + 0.24 * Math.sin(t * 3 + k * 1.6)); } }, (g) => { for (const s of [-1, 1]) g.ball(s * 0.68, 0, 0, 0.17, C.light, { seg: 14 }).cyl(s * 0.68, 0, 0, 0.1, 0.78, c, { rx: Math.PI / 2 + 0.35, seg: 14 }).ball(s * 0.68, -0.29, 0.76, 0.17, C.slate, { seg: 14 }); });
  });
  const y0 = 0.72, z0 = 0.72, from = -5.1, len = 7.7;
  L.part({ drop: 4 }, (g) => { // ban berjalan
    for (const x of [-4.8, -2.9, -1, 0.9, 2.5]) g.box(x, G, z0, 0.24, 0.42, 0.8, C.slate, { b: 0.03 }); g.slab(-1.15, 0.46, z0, 8.3, 0.22, 1.12, 0.11, K).box(-1.15, 0.5, z0 + 0.55, 8, 0.12, 0.06, T, { b: 0.01 });
    X.forEach((x, k) => g.pic(x, 0.27, z0 + 0.59, 1.5, 0.34, A.sign(ai[k][0], ai[k][1], "#ffffff", 4.4, { size: 0.8 }), { night: 0.4 }).box(x, G, z0 + 0.53, 1.56, 0.35, 0.09, ai[k][1], { b: 0.02 }));
  });
  X.forEach((x, k) => L.part({ at: [x, y0, z0], drop: 5, plan: false, live: (o, t, q) => { const u = ((x - from) / len + t * 0.045) % 1; o.x += q * (from + u * len - x); o.s *= 1 - q + q * Math.min(1, 14 * u, 14 * (1 - u)) || 0.001; } }, (g) => // kartu tugas
    g.at(0, 0, 0, 0, (w) => w.panel(0, 0, 0, 0.82, 0.86, 0.2, 0.14, ai[k][1]).pic(0, 0.43, 0.106, 0.66, 0.7, A.sign(ABC[k], ai[k][1], "#ffffff", 0.95, { size: 0.86 }), { night: 0.4 }), -0.12)));
  L.part({ drop: 6 }, (g) => { // semua hasil bertemu di satu project
    g.box(3.95, G, 0.3, 2.5, 0.22, 2.3, D).box(3.95, 0.3, 0.3, 2.25, 1.75, 2.05, T).box(2.81, 0.62, z0, 0.12, 1.12, 1.15, K, { b: 0.02 }).panel(3.95, 0.72, 1.36, 1.95, 0.86, 0.1, 0.1, C.white).pic(3.95, 1.15, 1.42, 1.8, 0.72, A.sign("main", C.white, T, 2.5, { size: 0.86 }), { night: 0.5 });
  });
  L.part({ drop: 7, plan: false }, (g) => { // cabang git: empat garis menyatu
    g.slab(3.95, 2.03, 0.3, 2.45, 0.2, 2.25, 0.2, C.white); const o = { rx: Math.PI / 2, seg: 20, glow: 0.25, night: 1 }, bar = (x, y, l, a, c) => g.at(x, y, 0.3, 0, (q) => q.box(l / 2, -0.08, 0, l, 0.16, 0.16, c, { b: 0.04, glow: 0.25, night: 1 }), 0, a);
    bar(3.15, 2.5, 2, 0, T); g.box(3.95, 2.2, 0.3, 0.2, 0.3, 0.2, C.slate); [[3.15, 3.7, ai[0][1]], [3.15, 3.1, ai[2][1]]].forEach(([x, y, c]) => { bar(x, y, 0.75, 0, c); const a = Math.atan2(2.5 - y, 0.85); bar(x + 0.72, y, 0.88 / Math.cos(a), a, c); g.cyl(x, y, 0.15, 0.24, 0.3, c, o); });
    g.cyl(3.15, 2.5, 0.15, 0.24, 0.3, T, o).cyl(4.95, 2.5, 0.1, 0.36, 0.4, C.leaf, o).at(4.95, 2.47, 0.53, 0, (q) => q.box(-0.1, -0.04, 0, 0.2, 0.08, 0.05, C.white, { rz: -0.75, b: 0.01 }).box(0.07, 0.02, 0, 0.32, 0.08, 0.05, C.white, { rz: 0.85, b: 0.01 }));
  });
  L.trim([-5.3, 5.4], [[4.8, -4.7, 1.15, 1], [4.95, -1.95, 0.85]]);
  L.part({ drop: 4 }, (g) => g.man(2.8, 2.2, C.navy, { y: G, ry: -2.4, hair: C.brown }).bush(3.7, -2, 0.8, C.pine, G).bush(4.1, 2.05, 0.65, C.leaf, G)); // satu orang memimpin semuanya
}
