import * as THREE from "./three.js";
import { C, poly, roundRect } from "./kit.js";

/** Isi kotak keahlian. Nama modelnya sama dengan KITS di server/schema.js.
 *  Tiap model punya satu benda utama yang besar di tengah belakang dan pelengkap di depannya, semuanya sejajar dengan kotak
 *  dan berdiri di alasnya. Ruang dalam satu kotak sekitar 5 x 4,8 dengan tinggi paling banyak 3. */
const UP = Math.PI / 2;
export function fillings(L, inside) {
  const put = (K, [x, y, z], n, build, o = {}) => L.part({ at: inside(K, x, y, z), drop: 5 + n, turn: n % 2 ? -0.9 : 0.9, plan: false, ...o }, (g) => g.at(0, 0, 0, o.ry ?? 0, build));

  const pad = (K, at, s = 1) => put(K, at, 1, (w) => w.at(0, 0.35 * s, 0, 0, (q) => {
    q.ext(roundRect(2.1, 0.95, 0.45), 0, 0.2, 0, 0.42, C.navy, { b: 0.12 });
    for (const k of [-1, 1]) q.ext(roundRect(0.72, 1.3, 0.34), k * 0.8, 0, 0, 0.42, C.navy, { b: 0.12, rz: k * 0.35 });
    q.box(-0.6, 0.18, 0.2, 0.44, 0.14, 0.1, C.white).box(-0.6, 0.03, 0.2, 0.14, 0.44, 0.1, C.white);
    for (let k = 0; k < 4; k++) q.cyl(0.6 + Math.cos(k * UP) * 0.16, 0.25 + Math.sin(k * UP) * 0.16, 0.2, 0.09, 0.1, [C.rose, C.lime, C.sky, C.yellow][k], { rx: UP, seg: 12 });
  }, 0, 0, s));
  const router = (K, [x, y, z], s = 1) => {
    put(K, [x, y, z], 1, (w) => w.at(0, 0, 0, 0, (q) => {
      q.slab(0, 0, 0, 2.2, 0.5, 1.4, 0.16, C.white, { b: 0.07 });
      for (let k = 0; k < 5; k++) q.box(-0.8 + k * 0.4, 0.12, 0.68, 0.26, 0.2, 0.06, k < 2 ? C.orange : C.ink, { b: 0.01 });
      for (const a of [-0.9, 0, 0.9]) q.cyl(a, 0.4, -0.6, 0.06, 1.7, C.slate, { seg: 10, rz: -a * 0.12 });
    }, 0, 0, s));
    for (let k = 0; k < 3; k++) put(K, [x, y + 0.2 + 0.9 * s, z - 0.4 * s], 0, (q) => q.tor(0, 0, 0, 0.6, 0.06, C.teal, { arc: 1.6, rz: 0.77 }), { turn: 0, live: (o, t) => { const q = (t * 0.6 + k / 3) % 1; o.y += 0.8 + q * 0.9; o.s *= (0.4 + q) * (q > 0.75 ? (1 - q) * 4 : 1) + 0.001; } });
  };
  /** Rak server; n = jumlah unit. */
  const rack = (K, at, n, w = 1.5) => put(K, at, 2, (q) => {
    q.box(0, 0, 0, w, n * 0.5 + 0.26, 1.2, C.ink, { b: 0.06 });
    for (let k = 0; k < n; k++) { q.box(0, 0.16 + k * 0.5, 0.58, w - 0.22, 0.4, 0.1, C.light, { b: 0.03 }).box(-w * 0.16, 0.3 + k * 0.5, 0.64, w * 0.4, 0.1, 0.04, C.slate, { b: 0.01 }); for (let d = 0; d < 2; d++) q.ball(w * 0.2 + d * 0.18, 0.36 + k * 0.5, 0.64, 0.06, [C.lime, C.yellow, C.sky][(k + d) % 3], { seg: 8, glow: 0.3, night: 1.6 }); }
  });

  /** Bidang tegak berkaki: dasar layar dan papan yang jadi benda utama. */
  const board = (q, w, h, color) => q.slab(0, 0, 0, w * 0.62, 0.16, 1.1, 0.2, C.slate).panel(0, 0.12, 0, w, h, 0.3, 0.2, color, { b: 0.06 });

  return {
    // web: satu halaman web lengkap, kursor, dan tanda kode di depannya
    web(K) {
      put(K, [0, 0, -0.7], 1, (q) => {
        board(q, 4.1, 2.8, C.blue).panel(0, 0.24, 0.16, 3.84, 2.2, 0.08, 0.08, C.white, { b: 0.02 });
        for (let d = 0; d < 3; d++) q.cyl(-1.74 + d * 0.26, 2.68, 0.13, 0.085, 0.06, [C.red, C.yellow, C.lime][d], { rx: UP, seg: 16, b: 0.01 });
        q.panel(0.42, 2.57, 0.17, 2.7, 0.22, 0.06, 0.1, C.white, { b: 0.01 });
        q.panel(-0.92, 1.12, 0.22, 1.68, 1.14, 0.06, 0.06, C.sky, { b: 0.015 }).ext(poly([[-0.76, 0], [-0.3, 0.62], [0, 0.26], [0.26, 0.5], [0.76, 0]]), -0.92, 1.17, 0.27, 0.05, C.teal, { b: 0.01 }).cyl(-0.42, 2, 0.24, 0.13, 0.06, C.yellow, { rx: UP, seg: 18, b: 0.01 });
        q.box(0.98, 2, 0.21, 1.5, 0.2, 0.06, C.ink, { b: 0.02 }).box(0.98, 1.76, 0.21, 1.5, 0.1, 0.05, C.grey, { b: 0.01 }).box(0.78, 1.57, 0.21, 1.1, 0.1, 0.05, C.grey, { b: 0.01 }).panel(0.63, 1.12, 0.23, 0.8, 0.3, 0.08, 0.08, C.coral, { b: 0.02 });
        [C.yellow, C.mint, C.sky].forEach((c, k) => q.panel(-1.2 + k * 1.2, 0.38, 0.22, 1.06, 0.58, 0.06, 0.06, c, { b: 0.015 }).box(-1.32 + k * 1.2, 0.5, 0.27, 0.6, 0.09, 0.03, C.white, { b: 0.01 }));
        const arrow = (s) => poly([[0, 0], [0, -1], [0.24, -0.8], [0.4, -1.14], [0.58, -1.06], [0.43, -0.73], [0.74, -0.7]].map(([x, y]) => [x * s, y * s]));
        q.ext(arrow(1), 1.05, 1.42, 0.38, 0.16, C.ink, { b: 0.05 }).ext(arrow(0.74), 1.12, 1.27, 0.48, 0.06, C.white, { b: 0.01 });
      });
      const chevron = poly([[0, 0.5], [0.58, 1], [0.76, 0.78], [0.42, 0.5], [0.76, 0.22], [0.58, 0]]);
      put(K, [-1.35, 0, 1.35], 2, (q) => q.ext(chevron, -0.38, 0.06, 0, 0.42, C.coral, { b: 0.06 }));
      put(K, [0, 0, 1.35], 3, (q) => q.ext(poly([[-0.36, 0], [-0.08, 0], [0.36, 1.1], [0.08, 1.1]]), 0, 0.06, 0, 0.42, C.yellow, { b: 0.06 }));
      put(K, [1.35, 0, 1.35], 4, (q) => q.at(0, 0, 0, Math.PI, (g) => g.ext(chevron, -0.38, 0.06, 0, 0.42, C.teal, { b: 0.06 })));
    },
    // AI: papan jaringan saraf dan sebuah cip
    ai(K) {
      const rows = [2, 3, 2], node = (c, r) => [(c - 1) * 1.36, 1.52 + (r - (rows[c] - 1) / 2) * 0.86];
      put(K, [0, 0, -0.7], 1, (q) => {
        board(q, 4.1, 2.8, C.navy).panel(0, 0.24, 0.15, 3.84, 2.56, 0.04, 0.12, "#2f4a7e", { b: 0.01 });
        for (let c = 0; c < 2; c++) for (let a = 0; a < rows[c]; a++) for (let b = 0; b < rows[c + 1]; b++) { const [x, y] = node(c, a), [u, v] = node(c + 1, b); q.cyl(x, y, 0.27, 0.045, Math.hypot(u - x, v - y), C.cream, { rz: Math.atan2(x - u, v - y), seg: 8, b: 0.005 }); }
        rows.forEach((n, c) => { for (let r = 0; r < n; r++) q.ball(...node(c, r), 0.3, 0.31, [C.sky, C.yellow, C.coral][c], { rough: 0.3 }); });
      });
      put(K, [0, 0, 1.3], 2, (q) => {
        for (let k = 0; k < 4; k++) for (const s of [-1, 1]) q.box(-0.51 + k * 0.34, 0.04, s * 0.82, 0.16, 0.12, 0.34, C.gold, { b: 0.02, metal: 0.5, rough: 0.35 }).box(s * 0.82, 0.04, -0.51 + k * 0.34, 0.34, 0.12, 0.16, C.gold, { b: 0.02, metal: 0.5, rough: 0.35 });
        q.slab(0, 0.02, 0, 1.56, 0.34, 1.56, 0.14, C.ink).slab(0, 0.33, 0, 1.16, 0.08, 1.16, 0.1, C.teal, { b: 0.02 });
        q.at(0, 0.42, 0, 0, (g) => g.box(-0.36, -0.32, 0, 0.13, 0.7, 0.08, C.white, { b: 0.02, rz: -0.28 }).box(0.02, -0.32, 0, 0.13, 0.7, 0.08, C.white, { b: 0.02, rz: 0.28 }).box(-0.17, -0.18, 0, 0.3, 0.12, 0.08, C.white, { b: 0.02 }).box(0.36, -0.32, 0, 0.14, 0.68, 0.08, C.white, { b: 0.02 }), -UP);
      });
    },
    // seluler: satu ponsel besar diapit ikon aplikasi
    seluler(K) {
      put(K, [0, 0, -0.35], 1, (q) => {
        q.slab(0, 0, 0, 1.5, 0.16, 1.1, 0.2, C.slate).panel(0, 0.1, 0, 1.86, 2.9, 0.32, 0.3, C.ink, { b: 0.07, rough: 0.35 }).panel(0, 0.24, 0.17, 1.62, 2.62, 0.05, 0.2, C.white, { b: 0.01 }).panel(0, 2.68, 0.2, 0.5, 0.1, 0.04, 0.05, C.ink, { b: 0.01 });
        q.panel(0, 1.82, 0.22, 1.42, 0.74, 0.06, 0.1, C.blue, { b: 0.015 }).cyl(-0.42, 2.19, 0.22, 0.2, 0.07, C.yellow, { rx: UP, seg: 20, b: 0.01 }).box(0.24, 2.24, 0.26, 0.64, 0.12, 0.04, C.white, { b: 0.01 }).box(0.14, 2.04, 0.26, 0.44, 0.09, 0.04, C.white, { b: 0.01 });
        for (let k = 0; k < 6; k++) q.panel((k % 3 - 1) * 0.49, 1.32 - Math.floor(k / 3) * 0.48, 0.23, 0.38, 0.38, 0.08, 0.09, [C.coral, C.yellow, C.teal, C.lime, C.rose, C.sky][k], { b: 0.02 });
        q.panel(0, 0.36, 0.22, 1.42, 0.34, 0.06, 0.12, C.light, { b: 0.015 }).cyl(0, 0.53, 0.24, 0.11, 0.06, C.ink, { rx: UP, seg: 18, b: 0.01 });
      });
      const tile = (x, y, n, color, draw) => put(K, [x, y, 0.35], n, (q) => { q.panel(0, 0, 0, 1.06, 1.06, 0.5, 0.24, color, { b: 0.08 }); draw(q); });
      const heart = new THREE.Shape(); heart.moveTo(0, -0.3); heart.bezierCurveTo(-0.62, 0.08, -0.32, 0.46, 0, 0.17); heart.bezierCurveTo(0.32, 0.46, 0.62, 0.08, 0, -0.3);
      tile(-1.7, 0, 2, C.sky, (q) => q.panel(0, 0.36, 0.28, 0.62, 0.42, 0.08, 0.14, C.white, { b: 0.02 }).ext(poly([[-0.18, 0.12], [0.06, 0.12], [-0.2, -0.1]]), 0, 0.3, 0.28, 0.08, C.white, { b: 0.02 }));
      tile(1.7, 0, 3, C.lime, (q) => q.ext(poly([[-0.3, 0.02], [-0.18, 0.14], [-0.07, 0.03], [0.19, 0.3], [0.31, 0.18], [-0.07, -0.22]]), 0, 0.5, 0.28, 0.08, C.white, { b: 0.02 }));
      tile(-1.7, 1.08, 4, C.yellow, (q) => q.ext(poly([[-0.18, -0.28], [-0.18, 0.28], [0.3, 0]]), 0, 0.53, 0.28, 0.08, C.white, { b: 0.02 }));
      tile(1.7, 1.08, 5, C.rose, (q) => q.ext(heart, 0, 0.51, 0.28, 0.08, C.white, { b: 0.02 }));
    },
    // gim & jaringan: stik dan router
    gim(K) { router(K, [0.45, 0, -0.95], 1.2); pad(K, [-0.35, 0, 1.05], 1.3); },
    // lainnya: kotak perkakas terbuka berisi palu, obeng, dan penggaris
    umum(K) {
      put(K, [0, 0, 0], 1, (q) => {
        q.box(0, 0, 0, 3.9, 0.2, 1.7, C.brown).box(0, 0.1, 0.8, 3.9, 1.05, 0.16, C.red).box(0, 0.1, -0.8, 3.9, 1.05, 0.16, C.red).box(0, 0.45, 0.89, 1.1, 0.4, 0.06, C.yellow, { b: 0.02 });
        for (const s of [-1, 1]) q.at(s * 1.95, 0, 0, UP, (g) => g.ext(poly([[-0.88, 0.1], [0.88, 0.1], [0.88, 1.15], [0.28, 2.25], [-0.28, 2.25], [-0.88, 1.15]]), 0, 0, 0, 0.18, C.wood));
        q.cyl(1.95, 1.98, 0, 0.12, 3.9, C.wood, { rz: UP, seg: 16 });
      });
      put(K, [-1.15, 0.2, -0.38], 2, (q) => q.box(0, 0, 0, 0.24, 2.2, 0.24, C.oak, { b: 0.07 }).box(0, 2.05, 0, 1.05, 0.46, 0.44, C.slate, { b: 0.08, metal: 0.3, rough: 0.4 }));
      put(K, [0.1, 0.2, -0.38], 3, (q) => q.cyl(0, 0, 0, 0.08, 1.5, C.light, { seg: 12, metal: 0.4 }).cyl(0, 1.4, 0, 0.23, 1.15, C.blue, { seg: 18, b: 0.08 }));
      put(K, [1.15, 0.2, -0.38], 4, (q) => { q.box(0, 0, 0, 0.5, 2.5, 0.12, C.yellow, { b: 0.03 }); for (let k = 0; k < 6; k++) q.box(-0.14, 1.15 + k * 0.22, 0.07, k % 2 ? 0.14 : 0.22, 0.04, 0.03, C.ink, { b: 0.005 }); });
    },
    // gim: stik dan mesin arkade
    konsol(K) {
      pad(K, [-1.15, 0.05, 0.75], 1.05);
      put(K, [1.2, 0, -0.5], 2, (q) => {
        q.box(0, 0, 0, 1.5, 1.05, 1.3, C.rose, { b: 0.07 }).box(0, 1, -0.28, 1.5, 1.4, 0.74, C.rose, { b: 0.07 }).box(0, 2.3, -0.14, 1.6, 0.42, 1, C.yellow, { b: 0.07 });
        q.box(0, 1.03, 0.36, 1.38, 0.12, 0.58, C.ink, { b: 0.03 }).cyl(-0.38, 1.13, 0.36, 0.05, 0.26, C.light, { seg: 10 }).ball(-0.38, 1.45, 0.36, 0.13, C.red, { seg: 14, rough: 0.3 });
        for (let k = 0; k < 3; k++) q.cyl(0.1 + k * 0.22, 1.13, 0.36 + (k % 2) * 0.1, 0.09, 0.07, [C.lime, C.sky, C.yellow][k], { seg: 12 });
        q.panel(0, 1.28, 0.13, 1.24, 0.94, 0.1, 0.08, C.navy, { rough: 0.25 });
        ["01010", "11111", "10101", "01010"].forEach((r, y) => [...r].forEach((v, x) => v === "1" && q.box(-0.3 + x * 0.15, 1.88 - y * 0.13, 0.19, 0.14, 0.12, 0.04, C.lime, { b: 0.01, glow: 0.2, night: 1 })));
        q.box(0, 0.4, 0.66, 0.5, 0.34, 0.04, C.ink, { b: 0.02 }).box(0, 0.5, 0.69, 0.05, 0.16, 0.03, C.yellow, { b: 0.01 });
      });
      put(K, [-1.5, 0, -1.1], 0, (q) => { for (let k = 0; k < 4; k++) q.cyl((k % 2) * 0.06, k * 0.15, 0, 0.4, 0.14, C.gold, { seg: 22, metal: 0.4, rough: 0.35 }); });
    },
    // jaringan: router dan rak server yang tersambung kabel
    jaringan(K) {
      router(K, [1.05, 0, 0.35]); rack(K, [-1.25, 0, -0.5], 4);
      put(K, [-0.1, 0, 0.9], 0, (q) => { q.tor(-0.05, 0.06, 0, 0.6, 0.06, C.orange, { rx: UP, arc: Math.PI }).box(-0.65, 0, -0.06, 0.2, 0.16, 0.3, C.sky, { b: 0.03 }).box(0.55, 0, -0.06, 0.2, 0.16, 0.3, C.sky, { b: 0.03 }); });
    },
    // IoT: papan mikrokontroler, sensor jarak, dan kabel jumper
    iot(K) {
      put(K, [-0.55, 0.25, 0.55], 1, (w) => w.at(0, 0, 0, 0, (q) => {
        q.slab(0, 0, 0, 3.1, 0.16, 2.1, 0.16, C.teal, { b: 0.04 });
        q.box(0.35, 0.15, 0.32, 1.2, 0.2, 0.46, C.ink, { b: 0.03 }).box(-0.62, 0.15, -0.12, 0.55, 0.16, 0.55, C.ink, { b: 0.03 }).box(-1.4, 0.14, -0.5, 0.75, 0.4, 0.6, C.light, { metal: 0.5, rough: 0.35 }).box(-1.35, 0.14, 0.62, 0.7, 0.36, 0.42, C.ink, { b: 0.04 });
        for (let k = 0; k < 6; k++) for (const s of [-1, 1]) q.box(-0.14 + k * 0.2, 0.15, 0.32 + s * 0.27, 0.07, 0.1, 0.1, C.gold, { b: 0.01, metal: 0.5 });
        q.box(0.35, 0.15, -0.86, 2.1, 0.24, 0.2, C.ink, { b: 0.02 }).box(0.55, 0.15, 0.88, 1.7, 0.24, 0.2, C.ink, { b: 0.02 });
        for (let k = 0; k < 9; k++) q.box(-0.55 + k * 0.225, 0.37, -0.86, 0.09, 0.03, 0.09, C.gold, { b: 0.005 });
        q.cyl(1.2, 0.15, -0.3, 0.17, 0.3, C.sky, { seg: 16 }).cyl(0.78, 0.15, -0.3, 0.17, 0.3, C.sky, { seg: 16 });
      }, 0.3));
      put(K, [1.5, 0, -0.85], 2, (q) => {
        q.box(0, 0, 0, 1.7, 0.14, 0.7, C.slate, { b: 0.03 }).panel(0, 0.1, 0, 1.6, 0.95, 0.12, 0.08, C.blue);
        for (const s of [-0.42, 0.42]) q.cyl(s, 0.57, 0.05, 0.33, 0.4, C.light, { rx: UP, seg: 24, metal: 0.45, rough: 0.35 }).cyl(s, 0.57, 0.43, 0.24, 0.04, C.ink, { rx: UP, seg: 20 });
      });
      put(K, [0.35, 0.5, -0.85], 0, (q) => [C.red, C.yellow, C.lime].forEach((c, k) => q.tor(0, 0, -k * 0.16, 0.62 + k * 0.1, 0.05, c, { arc: Math.PI })));
      put(K, [0.4, 0.72, 0.85], 0, (q) => q.cyl(0, -0.32, 0, 0.12, 0.2, C.light, { seg: 12 }).ball(0, 0, 0, 0.16, C.red, { seg: 14, glow: 0.7, night: 2.4, rough: 0.25 }), { live: (o, t) => { o.s *= t % 1.2 < 0.6 ? 1 : 0.72; } });
    },
    // perkantoran: dokumen, lembar hitung, dan salindia
    kantor(K) {
      const sheet = (at, n, ry, color, draw) => put(K, at, n, (q) => { q.panel(0, 0, 0, 1.62, 2.1, 0.22, 0.12, color, { b: 0.05 }).panel(0, 0.12, 0.1, 1.42, 1.5, 0.08, 0.05, C.white, { b: 0.02 }).box(-0.4, 1.74, 0.12, 0.5, 0.2, 0.05, C.white, { b: 0.02 }); draw(q); }, { ry });
      sheet([-1.68, 0, -0.3], 0, 0, C.blue, (q) => { for (let k = 0; k < 5; k++) q.box(k === 4 ? -0.24 : 0, 1.32 - k * 0.25, 0.15, k === 4 ? 0.64 : 1.12, 0.1, 0.04, k ? C.grey : C.blue, { b: 0.01 }); });
      sheet([0, 0, -0.3], 1, 0, "#2f9e62", (q) => { for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) q.box(-0.42 + x * 0.42, 1.3 - y * 0.26, 0.15, 0.37, 0.2, 0.04, y ? ((x * 2 + y) % 4 ? "#dcefe2" : C.lime) : "#2f9e62", { b: 0.01 }); });
      sheet([1.68, 0, -0.3], 2, 0, C.orange, (q) => { q.box(-0.18, 1.3, 0.15, 0.8, 0.13, 0.04, C.orange, { b: 0.01 }); for (let k = 0; k < 4; k++) q.box(-0.45 + k * 0.3, 0.26, 0.15, 0.22, [0.35, 0.6, 0.48, 0.85][k], 0.05, [C.sky, C.yellow, C.coral, C.orange][k], { b: 0.01 }); });
      put(K, [0.65, 0, 1.3], 0, (q) => q.cyl(0, 0.12, 0, 0.1, 1.5, C.yellow, { rz: UP, seg: 12 }).cone(-1.5, 0.12, 0, 0.1, 0.3, C.wood, { rz: UP, seg: 12 }).cyl(0.16, 0.12, 0, 0.1, 0.18, C.rose, { rz: UP, seg: 12 }));
    },
    // basis data: dua tumpukan silinder
    basisdata(K) {
      const pile = (at, n, r, h, tones) => put(K, at, n, (q) => tones.forEach((c, k) => { q.cyl(0, k * (h + 0.1), 0, r, h, c, { seg: 40, b: 0.07 }).cyl(0, k * (h + 0.1) - 0.1, 0, r - 0.12, 0.14, C.ink, { seg: 32 }); for (let d = 0; d < 3; d++) { const a = 0.35 - d * 0.24; q.ball(Math.sin(a) * r, k * (h + 0.1) + h / 2, Math.cos(a) * r, 0.075, [C.lime, C.yellow, C.white][d], { seg: 10, glow: 0.25, night: 1.6 }); } }));
      pile([-0.85, 0.1, -0.35], 1, 1.12, 0.66, [C.blue, C.sky, C.blue]); pile([1.4, 0.1, 0.65], 2, 0.72, 0.46, [C.orange, C.yellow, C.orange]);
    },
    // data: diagram batang dan lingkaran
    grafik(K) {
      put(K, [-0.85, 0, -0.25], 1, (q) => { q.box(0, 0, 0, 2.9, 0.16, 0.9, C.slate); [0.8, 1.35, 1.1, 2].forEach((h, k) => q.box(-1.02 + k * 0.68, 0.14, 0, 0.5, h, 0.5, [C.sky, C.yellow, C.coral, C.teal][k], { b: 0.06 })); });
      put(K, [-0.85, 0.2, 0.2], 0, (q) => { const at = [[-1.02, 1.1], [-0.34, 1.65], [0.34, 1.4], [1.02, 2.3]]; at.forEach(([x, y], k) => { q.ball(x, y, 0.1, 0.13, C.ink, { seg: 12 }); if (k) { const [a, b] = at[k - 1], len = Math.hypot(x - a, y - b); q.cyl(a, b, 0.1, 0.045, len, C.ink, { rz: Math.atan2(a - x, y - b), seg: 8, b: 0.005 }); } }); });
      put(K, [1.45, 0, 0.7], 2, (q) => {
        const wedge = (from, to, c, out = 0) => { const pts = [[0, 0]]; for (let k = 0; k <= 16; k++) { const a = from + (to - from) * (k / 16); pts.push([Math.cos(a) * 0.86, Math.sin(a) * 0.86]); } const m = (from + to) / 2; q.ext(poly(pts), Math.cos(m) * out, 1.02 + Math.sin(m) * out, 0, 0.36, c, { b: 0.03 }); };
        wedge(UP, UP + 3.6, C.blue); wedge(UP + 3.6, UP + 5, C.lime); wedge(UP + 5, UP + Math.PI * 2, C.rose, 0.16); q.box(0, 0, 0, 1, 0.16, 0.7, C.slate);
      });
    },
    // awan: awan di atas tumpukan kontainer
    awan(K) {
      const crate = (q, x, y, z, c) => { q.box(x, y, z, 1.35, 0.72, 0.85, c, { b: 0.04 }); for (let k = 0; k < 5; k++) q.box(x - 0.48 + k * 0.24, y + 0.1, z + 0.42, 0.08, 0.52, 0.05, C.white, { b: 0.01 }); };
      put(K, [-0.3, 0, 0.5], 1, (q) => { crate(q, -0.72, 0, 0, C.blue); crate(q, 0.72, 0, 0, C.coral); crate(q, -0.1, 0.74, 0, C.yellow); });
      put(K, [-0.1, 1.95, -0.5], 2, (q) => { q.ball(0, 0.25, 0, 0.74, C.white, { sy: 0.92 }).ball(-0.8, 0.08, 0.05, 0.52, C.white).ball(0.82, 0.1, 0.05, 0.56, C.white).ball(0.35, 0.3, 0.2, 0.5, C.white).slab(0, -0.42, 0.05, 2.5, 0.5, 0.95, 0.44, C.white, { b: 0.16 }); }, { live: (o, t) => { o.y += Math.sin(t * 1.3) * 0.07; } });
      put(K, [1.75, 0, 0.2], 0, (q) => q.ext(poly([[-0.17, 0], [0.17, 0], [0.17, 0.7], [0.42, 0.7], [0, 1.25], [-0.42, 0.7], [-0.17, 0.7]]), 0, 0.1, 0, 0.24, C.teal, { b: 0.05 }), { live: (o, t) => { o.y += (Math.sin(t * 2.2) + 1) * 0.08; } });
    },
    // keamanan: gembok dan perisai
    keamanan(K) {
      put(K, [-1.05, 0, 0.6], 1, (q) => { q.tor(0, 1.32, 0, 0.5, 0.13, C.slate, { arc: Math.PI, metal: 0.5, rough: 0.35 }).panel(0, 0, 0, 1.7, 1.35, 0.7, 0.24, C.gold, { b: 0.1, rough: 0.35 }).cyl(0, 0.76, 0.33, 0.17, 0.06, C.ink, { rx: UP, seg: 18 }).box(0, 0.34, 0.36, 0.14, 0.42, 0.06, C.ink, { b: 0.02 }); for (const s of [-0.5, 0.5]) q.cyl(s, 1.1, 0, 0.13, 0.26, C.slate, { seg: 14, metal: 0.5, rough: 0.35 }); });
      put(K, [1.15, 0.1, -0.5], 2, (q) => {
        const shield = (s) => { const f = new THREE.Shape(); f.moveTo(0, 1.25 * s); f.quadraticCurveTo(0.5 * s, 0.98 * s, 1.02 * s, 0.96 * s); f.quadraticCurveTo(1.1 * s, -0.62 * s, 0, -1.25 * s); f.quadraticCurveTo(-1.1 * s, -0.62 * s, -1.02 * s, 0.96 * s); f.quadraticCurveTo(-0.5 * s, 0.98 * s, 0, 1.25 * s); return f; };
        q.ext(shield(1), 0, 1.25, 0, 0.36, C.white, { b: 0.07 }).ext(shield(0.8), 0, 1.25, 0.17, 0.12, C.teal, { b: 0.03 }).box(-0.28, 0.98, 0.27, 0.17, 0.52, 0.1, C.white, { b: 0.03, rz: 0.75 }).box(-0.24, 0.96, 0.27, 0.17, 0.98, 0.1, C.white, { b: 0.03, rz: -0.62 });
      });
    },
    // desain: bidang gambar, pensil, dan contoh warna
    desain(K) {
      put(K, [-0.55, 0, -0.55], 1, (q) => { q.panel(0, 0, 0, 2.7, 2.15, 0.22, 0.12, C.ink, { b: 0.05 }).panel(0, 0.14, 0.1, 2.46, 1.87, 0.08, 0.05, C.white, { b: 0.02 }).cyl(-0.62, 1.38, 0.13, 0.4, 0.08, C.coral, { rx: UP, seg: 30 }).box(0.55, 1, 0.16, 0.78, 0.78, 0.08, C.teal, { b: 0.03 }).ext(poly([[-0.48, 0], [0.48, 0], [0, 0.72]]), -0.55, 0.28, 0.17, 0.08, C.yellow, { b: 0.02 }).box(0.55, 0.62, 0.15, 0.8, 0.12, 0.05, C.grey, { b: 0.01 }).box(0.42, 0.38, 0.15, 0.54, 0.12, 0.05, C.grey, { b: 0.01 }); });
      put(K, [1.55, 0.1, 0.1], 2, (w) => w.at(0, 0, 0, 0, (q) => q.cone(0, 0.42, 0, 0.2, 0.42, C.wood, { rx: Math.PI, seg: 6, b: 0.01 }).cone(0, 0.14, 0, 0.07, 0.15, C.ink, { rx: Math.PI, seg: 8 }).cyl(0, 0.42, 0, 0.2, 1.5, C.yellow, { seg: 6 }).cyl(0, 1.9, 0, 0.21, 0.14, C.light, { seg: 16, metal: 0.4 }).cyl(0, 2.02, 0, 0.2, 0.26, C.rose, { seg: 16 }), 0, -0.24));
      put(K, [0.35, 0, 1.35], 0, (q) => [C.rose, C.orange, C.yellow, C.lime, C.sky].forEach((c, k) => q.slab(-1.2 + k * 0.5, 0.03 + k * 0.05, 0.1 * Math.abs(k - 2), 0.62, 0.08, 0.95, 0.09, c, { b: 0.02, ry: 0.3 - k * 0.15 })));
    },
    // video: kamera dan klaket
    video(K) {
      put(K, [-0.95, 0, 0.45], 1, (q) => { q.panel(0, 0, 0, 2.1, 1.35, 0.8, 0.18, C.slate, { b: 0.08 }).panel(0, 1.28, 0, 0.8, 0.34, 0.6, 0.1, C.slate, { b: 0.05 }).box(0, 0.98, 0.39, 2.06, 0.2, 0.06, C.coral, { b: 0.02 }).cyl(0, 0.62, 0.36, 0.55, 0.36, C.ink, { rx: UP, seg: 32 }).cyl(0, 0.62, 0.7, 0.43, 0.1, C.light, { rx: UP, seg: 32, metal: 0.4 }).cyl(0, 0.62, 0.78, 0.35, 0.05, C.blue, { rx: UP, seg: 28, rough: 0.15 }).ball(-0.12, 0.76, 0.82, 0.08, C.white, { seg: 10, sz: 0.4 }).cyl(0.76, 1.33, 0, 0.16, 0.12, C.red, { seg: 16 }); });
      put(K, [1.3, 0, -0.6], 2, (q) => {
        const bar = (g) => { g.box(0, 0, 0, 2, 0.32, 0.2, C.ink, { b: 0.03 }); for (let k = 0; k < 4; k++) g.ext(poly([[0, 0], [0.24, 0], [0.38, 0.32], [0.14, 0.32]]), -0.94 + k * 0.48, 0, 0.09, 0.05, C.white, { b: 0.01 }); };
        q.panel(0, 0, 0, 2, 1.45, 0.2, 0.08, C.ink, { b: 0.04 }); for (let k = 0; k < 3; k++) q.box(k === 2 ? -0.3 : 0, 1.05 - k * 0.36, 0.1, k === 2 ? 1 : 1.6, 0.1, 0.04, C.grey, { b: 0.01 });
        q.at(0, 1.46, 0, 0, bar).at(-0.95, 1.86, 0, 0, (g) => g.at(0.95, 0, 0, 0, bar), 0, 0.3);
      });
    },
    // bot dan otomasi: robot kecil dan roda gigi
    bot(K) {
      put(K, [-0.45, 0, 0], 1, (q) => {
        for (const s of [-0.4, 0.4]) q.box(s, 0, 0.05, 0.46, 0.4, 0.66, C.slate, { b: 0.08 });
        q.panel(0, 0.36, 0, 1.5, 1.05, 0.95, 0.24, C.sky, { b: 0.1 }).panel(0, 0.62, 0.48, 0.8, 0.46, 0.08, 0.08, C.white).cyl(0, 1.36, 0, 0.22, 0.2, C.slate, { seg: 18 });
        for (let k = 0; k < 3; k++) q.cyl(-0.22 + k * 0.22, 0.85, 0.5, 0.075, 0.06, [C.red, C.yellow, C.lime][k], { rx: UP, seg: 12 });
        for (const s of [-1, 1]) q.ball(s * 0.88, 1.12, 0, 0.2, C.slate, { seg: 14 }).cyl(s * 0.9, 0.5, 0.04, 0.13, 0.6, C.light, { seg: 14 }).ball(s * 0.9, 0.44, 0.06, 0.2, C.coral, { seg: 14 });
      });
      put(K, [-0.45, 1.5, 0], 2, (q) => { q.panel(0, 0, 0, 1.7, 1.02, 1, 0.3, C.sky, { b: 0.1 }).panel(0, 0.17, 0.5, 1.34, 0.66, 0.1, 0.22, C.navy, { rough: 0.25 }); for (const s of [-0.32, 0.32]) q.ball(s, 0.54, 0.55, 0.13, C.mint, { seg: 14, sz: 0.4, glow: 0.6, night: 2 }); q.tor(0, 0.42, 0.56, 0.16, 0.03, C.mint, { arc: Math.PI, rz: Math.PI, glow: 0.6, night: 2 }).cyl(0, 1, 0, 0.05, 0.3, C.slate, { seg: 8 }).ball(0, 1.36, 0, 0.13, C.red, { seg: 14, glow: 0.3, night: 2 }); }, { live: (o, t) => { o.ry = (o.ry ?? 0) + Math.sin(t * 0.9) * 0.22; } });
      put(K, [1.6, 0, 0.75], 0, (q) => { q.cyl(0, 0.72, -0.14, 0.56, 0.3, C.yellow, { rx: UP, seg: 28 }).cyl(0, 0.72, 0.13, 0.2, 0.08, C.ink, { rx: UP, seg: 18 }); for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; q.box(-Math.sin(a) * 0.5, 0.72 + Math.cos(a) * 0.5, 0, 0.26, 0.24, 0.28, C.yellow, { rz: a, b: 0.04 }); } });
    },
  };
}
