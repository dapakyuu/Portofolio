import { Geo, C, poly } from "./kit.js";
import { KINDS, when } from "../shared/timeline.js";

/** Riwayat hidup sebagai rel kereta mainan: satu stasiun untuk tiap kejadian, dari yang paling lama di belakang kiri.
 *  Relnya berkelok seperti papan permainan, jadi sebanyak apa pun isinya papannya selalu utuh di layar. */
const CW = 6.8, CD = 9, LINE = 2.5, R = CD / 2, GAP = 0.32, SLIP = 1.7;

/** Banyaknya stasiun per baris dipilih supaya papan tampil sebesar mungkin di ruang yang tersedia (ratio = lebar : tinggi). */
function columns(n, ratio) {
  let best = 1, top = 0;
  for (let c = 1; c <= Math.min(n, 9); c++) { const r = Math.ceil(n / c), w = (c - 1) * CW + (r > 1 ? 19 : 11), h = (r * CD + 1.5) * 0.62 + 5, k = Math.min(ratio / w, 1 / h) * (1 - 0.07 * (r - 1)); if (k > top) { top = k; best = c; } }
  return best;
}

const MODEL = {
  /** Gedung kampus bertiang dengan topi wisuda di atapnya. */
  pendidikan: [
    (g) => { g.slab(0, 0.24, 0, 4.2, 0.2, 3, 0.15, C.light).slab(0, 0.42, 0, 3.8, 0.16, 2.7, 0.12, C.white).box(0, 0.56, -0.35, 3.3, 1.8, 1.7, C.cream).door(0, 0.56, 0.52, 0.7, 1.2, C.navy).wins(0, 0.95, 0.52, 2, 1, 2, 1, 0.55, 0.85, { seed: 2 }).wins(-1.66, 0.95, -0.35, 2, 1, 0.8, 1, 0.5, 0.85, { ry: -Math.PI / 2, seed: 5 }); },
    (g) => { for (const x of [-1.5, -0.62, 0.62, 1.5]) g.cyl(x, 0.56, 1.02, 0.15, 1.75, C.white, { seg: 16 }); g.box(0, 2.3, 0.02, 3.8, 0.2, 2.6, C.white); },
    (g) => g.gable(0, 2.5, 0.02, 4, 1.05, 2.8, C.blue, { fill: C.cream, axis: "z", inset: 0.5, t: 0.16 }),
    (g) => g.at(0, 3.5, 0.1, 0.45, (q) => q.cyl(0, 0, 0, 0.5, 0.36, C.ink, { r2: 0.56 }).box(0, 0.36, 0, 1.5, 0.1, 1.5, C.ink, { b: 0.03 }).ball(0, 0.47, 0, 0.07, C.gold, { metal: 0.5, seg: 12 }).box(0.36, 0.46, 0.36, 0.98, 0.03, 0.05, C.gold, { ry: -0.78, b: 0.01 }).cyl(0.71, 0.02, 0.71, 0.06, 0.45, C.gold, { seg: 10 }), 0.1, -0.1),
  ],
  /** Kantor bertingkat dengan tas kerja di atapnya. */
  pekerjaan: [
    (g) => g.slab(0, 0.24, 0, 4.2, 0.2, 3, 0.15, C.light).box(0.95, 0.42, -0.1, 1.9, 1.5, 2, C.white).wins(0.95, 0.8, 0.91, 2, 1, 0.8, 1, 0.55, 0.8, { seed: 1 }).box(0.95, 1.9, -0.1, 2.05, 0.14, 2.15, C.coral).box(-0.75, 0.42, -0.2, 1.9, 1.3, 2, C.coral, { b: 0.06 }).door(-0.75, 0.42, 0.82, 0.75, 1, C.navy),
    (g) => g.box(-0.75, 1.72, -0.2, 1.9, 2.2, 2, C.coral, { b: 0.06 }).wins(-0.75, 1.9, 0.81, 2, 2, 0.84, 1, 0.55, 0.7, { seed: 3 }).wins(-1.71, 1.9, -0.2, 2, 2, 0.9, 1, 0.55, 0.7, { ry: -Math.PI / 2, seed: 6 }).awning(-0.75, 1.6, 0.8, 1.7, 0.6, C.white, C.navy, { n: 6 }),
    (g) => g.box(-0.75, 3.92, -0.2, 2.1, 0.16, 2.2, C.white).box(0.5, 2.04, -0.5, 0.5, 0.4, 0.5, C.grey).cyl(1.4, 2.04, -0.5, 0.05, 1.1, C.slate, { seg: 8 }).ball(1.4, 3.15, -0.5, 0.09, C.red, { seg: 10, night: 2 }),
    (g) => g.at(-0.75, 4.08, -0.1, -0.35, (q) => q.panel(0, 0, 0, 1.5, 1, 0.5, 0.14, C.brown, { b: 0.05 }).box(0, 0.5, 0, 1.54, 0.09, 0.54, C.bark, { b: 0.02 }).box(0, 0.42, 0.27, 0.24, 0.26, 0.07, C.gold, { metal: 0.5, b: 0.02 }).tor(0, 0.98, 0, 0.26, 0.06, C.bark, { arc: Math.PI, seg: 16 })),
  ],
  /** Piala di atas panggung juara. */
  pencapaian: [
    (g) => g.cyl(0, 0.24, 0, 1.9, 0.26, C.light, { seg: 40 }).cyl(0, 0.48, 0, 1.5, 0.3, C.white, { seg: 40 }).tree(-1.9, -0.9, 0.7, 1, 0.2).tree(1.95, -0.8, 0.62, 3, 0.2),
    (g) => g.box(0, 0.76, 0, 1.6, 1, 1.6, C.navy, { b: 0.08 }).box(0, 1.74, 0, 1.8, 0.16, 1.8, C.slate, { b: 0.04 }).box(0, 1.05, 0.82, 1, 0.42, 0.06, C.gold, { metal: 0.5, rough: 0.3 }),
    (g) => { g.turn(0, 1.9, 0, [[0, 0], [0.55, 0], [0.6, 0.12], [0.2, 0.26], [0.13, 0.55], [0.2, 0.72], [0.62, 1.05], [0.82, 1.6], [0.84, 1.95], [0.74, 1.95], [0.55, 1.3], [0, 1.1]], "fbssssssbss", C.gold, { metal: 0.55, rough: 0.26, seg: 36 }); for (const s of [-1, 1]) g.tor(s * 0.86, 3.38, 0, 0.32, 0.07, C.gold, { metal: 0.55, rough: 0.26, seg: 24 }); },
  ],
};
const star = poly(Array.from({ length: 10 }, (_, k) => { const a = Math.PI / 2 + (k * Math.PI) / 5, r = k % 2 ? 0.24 : 0.56; return [Math.cos(a) * r, Math.sin(a) * r]; }));

export function createRail(atlas, list, ratio, board) {
  const N = list.length, cols = columns(N, ratio), rows = Math.ceil(N / cols), X = (c) => (c - (cols - 1) / 2) * CW, Z = (r) => (r - (rows - 1) / 2) * CD - 0.6, slip = (r) => (rows > 1 ? (r % 2 ? SLIP : -SLIP) : 0), side = X(cols - 1) + slip(1) + 1.3; // baris digeser selang-seling supaya papan tanggal di belakang tidak tertutup
  const parts = [], part = (o, build) => { const g = new Geo(atlas); build(g); const p = { at: [0, 0, 0], turn: 0, face: 0, step: 0, part: 0, ...o, geo: g }; parts.push(p); return p; };

  /* jalur: garis lurus tiap baris, disambung setengah lingkaran di ujungnya */
  const path = [], stops = []; let far = 0;
  const push = (x, z) => { const l = path.at(-1); if (l) far += Math.hypot(x - l[0], z - l[1]); path.push([x, z, far]); };
  const line = (x0, x1, z) => { const n = Math.max(1, Math.round(Math.abs(x1 - x0) / GAP)); for (let k = path.length ? 1 : 0; k <= n; k++) push(x0 + ((x1 - x0) * k) / n, z); };
  const spots = list.map((_, n) => { const r = Math.floor(n / cols), c = n % cols; return [X(r % 2 ? cols - 1 - c : c) + slip(r), Z(r)]; });
  line(spots[0][0] - 4, spots[0][0], Z(0) + LINE);
  spots.forEach(([x, z], n) => {
    if (n) {
      const [px, pz] = spots[n - 1], zt = pz + LINE;
      if (pz !== z) {
        const s = Math.floor((n - 1) / cols) % 2 ? -1 : 1; line(px, s * side, zt);
        for (let k = 1; k <= 40; k++) { const a = -Math.PI / 2 + (k / 40) * Math.PI; push(s * (side + Math.cos(a) * R), zt + R + Math.sin(a) * R); }
        line(s * side, x, z + LINE);
      } else line(px, x, zt);
    }
    stops.push(far);
  });
  const dir = Math.floor((N - 1) / cols) % 2 ? -1 : 1, [ex, ez] = spots[N - 1]; line(ex, ex + dir * 2.6, ez + LINE);
  const at = (u, out) => {
    const v = Math.max(0, Math.min(far - 0.001, u)); let a = 0, b = path.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (path[m][2] <= v) a = m; else b = m; }
    const p = path[a], q = path[b], k = (v - p[2]) / (q[2] - p[2] || 1); out.x = p[0] + (q[0] - p[0]) * k; out.z = p[1] + (q[1] - p[1]) * k; out.ry = Math.atan2(p[1] - q[1], q[0] - p[0]); return out;
  };

  /* papan */
  const bend = rows > 1 ? side + R + 0.6 : 0, half = Math.max(bend, X(cols - 1) + 5), W = half * 2 + 1, back = Z(0) - 2.7, front = Z(rows - 1) + LINE + 2.3, D = front - back, mid = (front + back) / 2;
  part({ step: -1 }, (g) => {
    g.slab(0, -0.66, mid, W + 1.2, 0.4, D + 1.2, 1.5, board[1], { b: 0.1 }).slab(0, -0.4, mid, W, 0.4, D, 1.2, board[0], { b: 0.1, rough: 0.6 }).slab(0, -0.02, mid, W - 0.9, 0.06, D - 0.9, 0.9, "#a9d182", { rough: 0.95, b: 0.02 });
    const free = []; for (let k = N; k < rows * cols; k++) { const c = k % cols, r = rows - 1; free.push([X(r % 2 ? cols - 1 - c : c) + slip(r), Z(r)]); }
    free.forEach(([x, z], k) => { if (Math.abs(x - (ex + dir * 2.6)) < 2.4 && cols > 1) x += dir * 0.6; g.cyl(x, 0.02, z + 1.4, 1.7, 0.1, C.light, { seg: 40 }).cyl(x, 0.1, z + 1.4, 1.5, 0.06, "#69bfe6", { seg: 40, rough: 0.12 }).tree(x - 1.8, z - 0.9, 1.1, k % 4).tree(x + 0.2, z - 1.2, 1.25, 1).tree(x + 1.9, z - 0.6, 0.95, 2); });
    if (rows > 1) for (let r = 0; r < rows; r++) for (const s of [-1, 1]) if (!((r > 0 && (r - 1) % 2 === (s > 0 ? 0 : 1)))) g.bush(s * (half - 1.5), Z(r) - 0.6, 0.9, r % 2 ? C.pine : C.leaf);
    g.box(ex + dir * 2.75, 0, ez + LINE, 0.22, 0.75, 1.5, C.red, { b: 0.04 }).box(ex + dir * 2.62, 0.4, ez + LINE, 0.1, 0.2, 1.52, C.white, { b: 0.01 });
  });
  /* rel per ruas, dipasang bersama stasiunnya */
  list.forEach((e, n) => {
    const [x, z] = spots[n], from = n ? stops[n - 1] : 0, to = n === N - 1 ? far : stops[n], color = KINDS[e.kind]?.color ?? C.teal;
    part({ at: [x, 0.03, z + LINE], step: n, part: 0 }, (g) => {
      let last = -1;
      for (let k = 0; k < path.length - 1; k++) {
        const [ax, az, au] = path[k], [bx, bz, bu] = path[k + 1]; if (au < from - 0.01 || au >= to - 0.01) continue;
        const l = Math.hypot(bx - ax, bz - az), ry = Math.atan2(az - bz, bx - ax), mx = (ax + bx) / 2 - x, mz = (az + bz) / 2 - z - LINE;
        if (Math.floor(au / 0.62) !== last) { last = Math.floor(au / 0.62); g.box(mx, 0, mz, 0.26, 0.09, 1.34, C.brown, { ry, b: 0.02, rough: 0.8 }); }
        g.at(mx, 0.09, mz, ry, (q) => q.box(0, 0, 0.42, l + 0.06, 0.1, 0.1, C.slate, { b: 0.01, metal: 0.4, rough: 0.35 }).box(0, 0, -0.42, l + 0.06, 0.1, 0.1, C.slate, { b: 0.01, metal: 0.4, rough: 0.35 }));
      }
    });
    part({ at: [x, 0, z], step: n, part: 1 }, (g) => g.slab(0, 0.02, 0, 4.9, 0.24, 3.6, 0.5, color, { b: 0.05 }).lamp(-2.15, 1.35, 0.2).at(0, 0.05, LINE + 1.35, 0, (q) => q.panel(0, 0, 0, 3.7, 0.98, 0.2, 0.1, C.ink, { b: 0.03 }).pic(0, 0.49, 0.11, 3.5, 0.82, atlas.sign(when(e), "#27303d", "#fff6df", 3.5 / 0.82, { size: 0.82 }), { night: 0.7, rough: 0.5 }), -0.62));
    (MODEL[e.kind] ?? MODEL.pencapaian).forEach((make, k) => part({ at: [x, 0, z], step: n, part: 2 + k, turn: k % 2 ? 1 : -1 }, make));
    if (e.kind === "pencapaian") part({ at: [x, 4.55, z], step: n, part: 5, live: (o, t) => { o.ry += t * 1.1; o.y += Math.sin(t * 1.8) * 0.1; } }, (g) => g.ext(star, 0, 0, 0, 0.2, "#ffd95e", { b: 0.04, metal: 0.2, rough: 0.3, glow: 0.12, night: 1.4 }));
  });

  /* kereta: badan menghadap +x */
  const wheels = (g, xs) => { for (const x of xs) for (const z of [-0.42, 0.42]) g.cyl(x, 0.24, z - 0.07, 0.22, 0.14, C.ink, { rx: Math.PI / 2, seg: 18 }).cyl(x, 0.24, z + (z > 0 ? 0.05 : -0.09), 0.09, 0.05, C.gold, { rx: Math.PI / 2, seg: 10 }); };
  const train = [
    [0, (g) => { wheels(g, [-0.6, 0.05, 0.65]); g.box(0, 0.32, 0, 2, 0.2, 0.86, C.ink, { b: 0.04 }).cyl(-0.2, 0.92, 0, 0.42, 1.15, C.red, { rz: -Math.PI / 2, seg: 28, b: 0.06 }).cyl(0.93, 0.92, 0, 0.34, 0.07, C.gold, { rz: -Math.PI / 2, seg: 24, metal: 0.5 }).box(-0.62, 0.5, 0, 0.8, 1.15, 0.92, C.red, { b: 0.05 }).box(-0.62, 1.62, 0, 1, 0.13, 1.1, C.navy, { b: 0.04 }).box(-0.62, 1.1, 0.47, 0.46, 0.36, 0.03, C.glass, { b: 0.01, rough: 0.15, night: 1 }).box(-0.62, 1.1, -0.47, 0.46, 0.36, 0.03, C.glass, { b: 0.01, rough: 0.15 }).cyl(0.6, 1.26, 0, 0.13, 0.42, C.ink, { r2: 0.2, seg: 18 }).dome(0.1, 1.3, 0, 0.16, C.gold, { metal: 0.5, seg: 16 }).ball(1.02, 0.6, 0, 0.09, "#fff3cf", { seg: 12, glow: 0.2, night: 3 }).ext(poly([[0, 0], [0.42, 0], [0, 0.32]]), 0.98, 0.1, 0, 0.8, C.gold, { b: 0.02 }); }],
    [-2.1, (g) => { wheels(g, [-0.45, 0.45]); g.box(0, 0.32, 0, 1.5, 0.16, 0.86, C.ink, { b: 0.03 }).box(0, 0.46, 0, 1.45, 0.42, 0.9, C.teal, { b: 0.05 }).box(1.05, 0.34, 0, 0.6, 0.08, 0.12, C.ink, { b: 0.01 }); [C.red, C.yellow, C.white].forEach((c, k) => g.box(-0.42 + k * 0.4, 0.86, 0, 0.32, 0.36 + (k % 2) * 0.14, 0.62, c, { b: 0.03, ry: 0.06 * k })); }],
    [-3.9, (g) => { wheels(g, [-0.45, 0.45]); g.box(0, 0.32, 0, 1.5, 0.16, 0.86, C.ink, { b: 0.03 }).box(0, 0.46, 0, 1.45, 0.42, 0.9, C.orange, { b: 0.05 }).box(0.92, 0.34, 0, 0.4, 0.08, 0.12, C.ink, { b: 0.01 }); for (const [x, z] of [[-0.35, 0.1], [0.1, -0.15], [0.42, 0.14], [0.02, 0.2]]) g.ball(x, 0.98, z, 0.24, C.gold, { seg: 14, metal: 0.3, rough: 0.35 }); }],
  ].map(([gap, make]) => { const geo = new Geo(atlas); make(geo); return { geo, gap, at: [0, 0, 0] }; });
  const smoke = [0, 1, 2].map(() => { const geo = new Geo(atlas); geo.ball(0, 0, 0, 0.3, C.white, { seg: 12, rough: 1 }); return { geo, at: [0, 0, 0] }; });
  return { parts, train, smoke, spots, stops, at, size: [W + 1.2, D + 1.2], mid, every: [...parts, ...train, ...smoke], tops: Math.max(...list.map((e) => (e.kind === "pencapaian" ? 5.2 : 5.1))) };
}
