import * as THREE from "./three.js";

/** Perkakas pembuat maket: bentuk-bentuk dasar bersudut tumpul, digabung menjadi satu geometri per bagian. */
const tmp = new THREE.Vector3(), nor = new THREE.Vector3(), nm = new THREE.Matrix3(), full = new THREE.Matrix4(), col = new THREE.Color();
const euler = new THREE.Euler(), quat = new THREE.Quaternion();
const compose = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), quat.setFromEuler(euler.set(rx, ry, rz, "YXZ")).clone(), new THREE.Vector3(sx, sy, sz));

export const C = {
  white: "#fbf8f1", cream: "#f3e6cc", sand: "#e2cfa8", wood: "#d6a468", oak: "#b98149", brown: "#83553a", bark: "#7a5a43",
  red: "#df4a35", coral: "#f27c60", orange: "#f2913a", yellow: "#f8c440", gold: "#e9ad2d",
  leaf: "#58a55c", lime: "#8cc152", pine: "#2f7d5b", teal: "#249a98", mint: "#9ddcc6",
  sky: "#6dbdea", blue: "#2c6fd6", navy: "#22365f", indigo: "#4a55d8", pink: "#f49db4", rose: "#e4587c",
  ink: "#27303d", slate: "#475264", grey: "#a9b2ba", light: "#d9dee0", asphalt: "#606a76", pave: "#e9e1d1", glass: "#7fb0cc",
};

/* ---- bentuk mentah: {p, n, i} dengan alas di y = 0 ---- */
function bevelBox(w, h, d, b) {
  b = Math.min(b, w * 0.45, h * 0.45, d * 0.45);
  const p = [], n = [], i = [], X = w / 2, Z = d / 2;
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
    const y0 = sy > 0 ? h : 0;
    p.push(sx * X, y0 - sy * b, sz * (Z - b), sx * (X - b), y0, sz * (Z - b), sx * (X - b), y0 - sy * b, sz * Z);
    n.push(sx, 0, 0, 0, sy, 0, 0, 0, sz);
  }
  const at = (sx, sy, sz, a) => ((sx > 0 ? 4 : 0) + (sy > 0 ? 2 : 0) + (sz > 0 ? 1 : 0)) * 3 + a;
  const A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3(), mid = new THREE.Vector3(0, h / 2, 0);
  const tri = (a, c, e) => {
    A.fromArray(p, a * 3); B.fromArray(p, c * 3); D.fromArray(p, e * 3);
    const g = B.clone().sub(A).cross(D.clone().sub(A));
    if (g.dot(A.clone().add(B).add(D).multiplyScalar(1 / 3).sub(mid)) < 0) i.push(a, e, c); else i.push(a, c, e);
  };
  const quad = (a, c, e, f) => { tri(a, c, e); tri(a, e, f); };
  for (const s of [-1, 1]) {
    quad(at(s, -1, -1, 0), at(s, 1, -1, 0), at(s, 1, 1, 0), at(s, -1, 1, 0));
    quad(at(-1, s, -1, 1), at(1, s, -1, 1), at(1, s, 1, 1), at(-1, s, 1, 1));
    quad(at(-1, -1, s, 2), at(1, -1, s, 2), at(1, 1, s, 2), at(-1, 1, s, 2));
    for (const q of [-1, 1]) {
      quad(at(-1, s, q, 1), at(1, s, q, 1), at(1, s, q, 2), at(-1, s, q, 2));
      quad(at(s, -1, q, 0), at(s, 1, q, 0), at(s, 1, q, 2), at(s, -1, q, 2));
      quad(at(s, q, -1, 0), at(s, q, 1, 0), at(s, q, 1, 1), at(s, q, -1, 1));
      for (const r of [-1, 1]) tri(at(s, q, r, 0), at(s, q, r, 1), at(s, q, r, 2));
    }
  }
  return { p, n, i };
}

/** Bentuk putar. pts = [r, y][]; mode per ruas: "f" datar, "b" sudut tumpul, "s" lengkung halus. */
function lathe(pts, mode, seg, arc = Math.PI * 2, from = 0) {
  const p = [], n = [], i = [], N = pts.length - 1, own = [];
  for (let k = 0; k < N; k++) { const dr = pts[k + 1][0] - pts[k][0], dy = pts[k + 1][1] - pts[k][1], l = Math.hypot(dr, dy) || 1; own.push([dy / l, -dr / l]); }
  const end = (k, side) => {
    const q = k + side, near = own[q];
    if (mode[k] === "b" && near) return near;
    if (mode[k] === "s" && near && mode[q] === "s") { const a = own[k][0] + near[0], b = own[k][1] + near[1], l = Math.hypot(a, b) || 1; return [a / l, b / l]; }
    return own[k];
  };
  for (let k = 0; k < N; k++) {
    const base = p.length / 3, n0 = end(k, -1), n1 = end(k, 1);
    for (let s = 0; s <= seg; s++) {
      const a = from + (s / seg) * arc, c = Math.cos(a), z = Math.sin(a);
      p.push(pts[k][0] * c, pts[k][1], pts[k][0] * z, pts[k + 1][0] * c, pts[k + 1][1], pts[k + 1][0] * z);
      n.push(n0[0] * c, n0[1], n0[0] * z, n1[0] * c, n1[1], n1[0] * z);
      if (s < seg) { const o = base + s * 2; if (pts[k][0] > 1e-5) i.push(o, o + 1, o + 2); if (pts[k + 1][0] > 1e-5) i.push(o + 1, o + 3, o + 2); }
    }
  }
  return { p, n, i };
}
const drum = (r, h, seg, b, r2 = r) => { b = Math.min(b, r * 0.4, h * 0.4); return lathe([[0, 0], [r - b, 0], [r, b], [r2, h - b], [r2 - b, h], [0, h]], "fbfbf", seg); };
function orb(r, sy, seg, from = -1) {
  const pts = [], k = from < 0 ? 12 : 7;
  if (from >= 0) pts.push([0, 0]);
  for (let s = 0; s <= k; s++) { const a = from < 0 ? -Math.PI / 2 + (s / k) * Math.PI : (s / k) * Math.PI / 2; pts.push([Math.max(0, Math.cos(a) * r), Math.sin(a) * r * sy]); }
  return lathe(pts, (from >= 0 ? "f" : "") + "s".repeat(k), seg);
}
function ring(R, r, seg, side, arc) {
  const p = [], n = [], i = [];
  for (let s = 0; s <= seg; s++) for (let q = 0; q <= side; q++) {
    const a = (s / seg) * arc, b = (q / side) * Math.PI * 2, c = Math.cos(a), z = Math.sin(a);
    p.push((R + r * Math.cos(b)) * c, (R + r * Math.cos(b)) * z, r * Math.sin(b)); n.push(Math.cos(b) * c, Math.cos(b) * z, Math.sin(b));
    if (s < seg && q < side) { const o = s * (side + 1) + q, t = o + side + 1; i.push(o, t, o + 1, t, t + 1, o + 1); }
  }
  return { p, n, i };
}
function fromBuffer(g, crease = 0.55) {
  const f = THREE.toCreasedNormals(g, crease), p = Array.from(f.attributes.position.array), n = Array.from(f.attributes.normal.array);
  g.dispose(); f.dispose();
  return { p, n, i: Array.from({ length: p.length / 3 }, (_, k) => k) };
}
export function roundRect(w, h, r) {
  const s = new THREE.Shape(), x = w / 2, y = h / 2; r = Math.min(r, x, y);
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2);
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}
export const poly = (pts) => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
const solidOf = (shape, depth, b, curve) => fromBuffer(new THREE.ExtrudeGeometry(shape, { depth: Math.max(0.001, depth - b * 2), bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 2, curveSegments: curve }).translate(0, 0, b));

/** Penampung geometri. Semua ukuran dalam satuan maket; x dan z di tengah, y di alas. */
export class Geo {
  constructor(atlas) { this.atlas = atlas; this.solid = { p: [], n: [], c: [], u: [], m: [], i: [] }; this.clear = { p: [], n: [], c: [], u: [], m: [], i: [] }; this.halo = { p: [], n: [], c: [], u: [], m: [], i: [] }; this.m = new THREE.Matrix4(); }
  /** Sekelompok bentuk pada posisi/arah lain. */
  at(x, y, z, ry, fn, rx = 0, rz = 0, s = 1) { const keep = this.m.clone(); this.m.multiply(compose(x, y, z, rx, ry, rz, s)); fn(this); this.m.copy(keep); return this; }
  put(raw, local, color, o = {}) {
    const t = o.halo ? this.halo : o.glass ? this.clear : this.solid, base = t.p.length / 3, w = this.atlas.white;
    full.multiplyMatrices(this.m, local); nm.getNormalMatrix(full); col.set(color);
    for (let k = 0; k < raw.p.length; k += 3) {
      tmp.fromArray(raw.p, k).applyMatrix4(full); nor.fromArray(raw.n, k).applyMatrix3(nm).normalize();
      t.p.push(tmp.x, tmp.y, tmp.z); t.n.push(nor.x, nor.y, nor.z); t.c.push(col.r, col.g, col.b);
      t.u.push(raw.u ? raw.u[(k / 3) * 2] : w.u, raw.u ? raw.u[(k / 3) * 2 + 1] : w.v);
      t.m.push(o.rough ?? 0.55, o.metal ?? 0, o.glow ?? 0, o.night ?? 0);
    }
    const flip = full.determinant() < 0;
    for (let k = 0; k < raw.i.length; k += 3) t.i.push(base + raw.i[k], base + raw.i[k + (flip ? 2 : 1)], base + raw.i[k + (flip ? 1 : 2)]);
    return this;
  }
  box(x, y, z, w, h, d, color, o = {}) { return this.put(bevelBox(w, h, d, o.b ?? 0.05), compose(x, y, z, o.rx, o.ry, o.rz), color, o); }
  cyl(x, y, z, r, h, color, o = {}) { return this.put(drum(r, h, o.seg ?? 28, o.b ?? 0.04, o.r2), compose(x, y, z, o.rx, o.ry, o.rz), color, o); }
  cone(x, y, z, r, h, color, o = {}) { return this.put(lathe([[0, 0], [r - 0.04, 0], [r, 0.05], [o.tip ?? 0.03, h], [0, h + (o.tip ?? 0.03) * 0.6]], "fbfs", o.seg ?? 28), compose(x, y, z, o.rx, o.ry, o.rz), color, o); }
  ball(x, y, z, r, color, o = {}) { return this.put(orb(r, o.sy ?? 1, o.seg ?? 24), compose(x, y, z, o.rx, o.ry, o.rz, 1, 1, o.sz ?? 1), color, o); }
  dome(x, y, z, r, color, o = {}) { return this.put(orb(r, o.sy ?? 1, o.seg ?? 32, 0), compose(x, y, z, o.rx, o.ry, o.rz), color, o); }
  turn(x, y, z, pts, mode, color, o = {}) { return this.put(lathe(pts, mode, o.seg ?? 28), compose(x, y, z, o.rx, o.ry, o.rz), color, o); }
  /** Cincin tegak menghadap +z; rx = PI/2 untuk rebah. */
  tor(x, y, z, R, r, color, o = {}) { return this.put(ring(R, r, o.seg ?? 40, 10, o.arc ?? Math.PI * 2), compose(x, y, z, o.rx, o.ry, o.rz), color, o); }
  /** Keping bersudut bulat: rebah (slab) dan tegak menghadap +z (panel). */
  slab(x, y, z, w, h, d, r, color, o = {}) { return this.put(solidOf(roundRect(w, d, r), h, o.b ?? 0.05, 8), compose(x, y, z, 0, o.ry ?? 0, 0).multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2)), color, o); }
  panel(x, y, z, w, h, d, r, color, o = {}) { return this.put(solidOf(roundRect(w, h, r), d, o.b ?? 0.04, 8), compose(x, y + h / 2, z - d / 2, o.rx, o.ry, o.rz), color, o); }
  /** Bentuk bebas pada bidang xy yang ditebalkan ke arah z. */
  ext(shape, x, y, z, depth, color, o = {}) { return this.put(solidOf(shape, depth, o.b ?? 0.04, o.curve ?? 12), compose(x, y, z, o.rx, o.ry, o.rz).multiply(new THREE.Matrix4().makeTranslation(0, 0, -depth / 2)), color, o); }
  /** Atap pelana; bubungan sejajar x (atau z bila axis = "z"). */
  gable(x, y, z, w, h, d, color, o = {}) {
    const side = o.axis === "z", a = side ? w : d, len = side ? d : w, t = o.t ?? 0.16;
    const s = poly([[-a / 2, 0], [0, h], [a / 2, 0], [a / 2, -t], [0, h - t * 1.3], [-a / 2, -t]]);
    this.ext(s, x, y + t, z, len, color, { ...o, ry: side ? 0 : Math.PI / 2 });
    if (o.fill) this.ext(poly([[-a / 2 + 0.2, 0], [0, h - 0.18], [a / 2 - 0.2, 0]]), x, y, z, len - (o.inset ?? 0.4), o.fill, { ry: side ? 0 : Math.PI / 2 });
    return this;
  }
  /** Atap lengkung (setengah tabung); sumbu sejajar x (atau z). */
  barrel(x, y, z, w, h, d, color, o = {}) {
    const side = o.axis === "z", a = (side ? w : d) / 2, len = side ? d : w, t = o.t ?? 0.18, s = new THREE.Shape(), K = 20;
    for (let k = 0; k <= K; k++) { const q = Math.PI * (1 - k / K), px = Math.cos(q) * a, py = Math.sin(q) * h; if (k) s.lineTo(px, py); else s.moveTo(px, py); }
    if (o.solid) s.lineTo(-a, 0); else for (let k = K; k >= 0; k--) { const q = Math.PI * (1 - k / K); s.lineTo(Math.cos(q) * (a - t), Math.sin(q) * (h - t)); }
    return this.ext(s, x, y, z, len, color, { ...o, ry: side ? 0 : Math.PI / 2, b: 0.03 });
  }
  /** Gambar dari atlas pada bidang datar menghadap +z, titik jangkar di tengah. */
  pic(x, y, z, w, h, region, o = {}) {
    const { u0, v0, u1, v1 } = region;
    return this.put({ p: [-w / 2, -h / 2, 0, w / 2, -h / 2, 0, w / 2, h / 2, 0, -w / 2, h / 2, 0], n: [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], u: [u0, v0, u1, v0, u1, v1, u0, v1], i: [0, 1, 2, 0, 2, 3] }, compose(x, y, z, o.rx, o.ry, o.rz), o.tint ?? "#ffffff", { rough: 0.6, ...o });
  }
  /** Gambar yang melingkari tabung. */
  wrap(x, y, z, r, h, region, o = {}) {
    const p = [], n = [], u = [], i = [], S = 48, arc = o.arc ?? Math.PI * 2;
    for (let s = 0; s <= S; s++) {
      const a = (o.from ?? 0) + (s / S) * arc, c = Math.sin(a), q = Math.cos(a), k = region.u0 + (region.u1 - region.u0) * (((s / S) * (o.times ?? 1)) % 1.0001);
      p.push(c * r, 0, q * r, c * r, h, q * r); n.push(c, 0, q, c, 0, q); u.push(k, region.v0, k, region.v1);
      if (s < S) { const b = s * 2; i.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); }
    }
    return this.put({ p, n, u, i }, compose(x, y, z, o.rx, o.ry, o.rz), "#ffffff", { rough: 0.6, ...o });
  }

  /* ---- benda siap pakai ---- */
  /** Jendela pada dinding yang menghadap +z (ry = 0) atau -x (ry = LEFT). */
  win(x, y, z, w, h, o = {}) {
    return this.at(x, y, z, o.ry ?? 0, (g) => {
      g.box(0, 0, 0, w, h, 0.1, o.frame ?? C.white, { b: 0.025 });
      g.box(0, 0.09, 0.03, w - 0.18, h - 0.18, 0.08, o.glass ?? C.glass, { b: 0.01, rough: 0.16, night: o.night ?? 0.8 });
      if (o.bar !== false && w > 0.55) g.box(0, 0.09, 0.075, 0.06, h - 0.18, 0.04, o.frame ?? C.white, { b: 0.01 });
      if (o.sill) g.box(0, -0.08, 0.08, w + 0.14, 0.1, 0.2, o.sill, { b: 0.025 });
    });
  }
  /** Deretan jendela: cols x rows, titik tengah di x. */
  wins(x, y, z, cols, rows, dx, dy, w, h, o = {}) {
    const ry = o.ry ?? 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const k = (c - (cols - 1) / 2) * dx, lit = ((c * 7 + r * 13 + (o.seed ?? 0) * 5) % 10) / 10;
      this.win(x + Math.cos(ry) * k, y + r * dy, z - Math.sin(ry) * k, w, h, { ...o, night: lit > 0.28 ? 0.45 + lit * 0.6 : 0.04 });
    }
    return this;
  }
  door(x, y, z, w, h, color, o = {}) {
    return this.at(x, y, z, o.ry ?? 0, (g) => {
      g.pool(0, 1.2, w * 3, 3.2, "#ff9d48", 0.16);
      g.box(0, 0, 0, w + 0.2, h + 0.12, 0.14, o.frame ?? C.white, { b: 0.03 });
      g.box(0, 0, 0.05, w, h, 0.12, color, { b: 0.02 });
      g.ball(w * 0.32, h * 0.46, 0.14, 0.05, C.gold, { metal: 0.6, rough: 0.3, seg: 10 });
    });
  }
  awning(x, y, z, w, d, a, b, o = {}) {
    return this.at(x, y, z, o.ry ?? 0, (g) => {
      const n = o.n ?? Math.round(w / 0.42), s = w / n;
      for (let k = 0; k < n; k++) g.box((k + 0.5) * s - w / 2, 0, d / 2, s, 0.09, d, k % 2 ? a : b, { b: 0.015, rx: 0.42 });
      for (let k = 0; k < n; k++) g.cyl((k + 0.5) * s - w / 2, -d * 0.21 - 0.12, d * 0.93, s / 2, 0.08, k % 2 ? a : b, { rx: Math.PI / 2, seg: 14, b: 0.01 });
    });
  }
  tree(x, z, s = 1, kind = 0, y = 0) {
    return this.at(x, y, z, x * 3 + z, (g) => {
      g.cyl(0, 0, 0, 0.11 * s, 0.75 * s, C.bark, { r2: 0.08 * s, seg: 10 });
      if (kind === 1) { g.cone(0, 0.5 * s, 0, 0.72 * s, 0.95 * s, C.pine, { tip: 0.22 }); g.cone(0, 1.1 * s, 0, 0.56 * s, 0.85 * s, C.pine, { tip: 0.14 }); g.cone(0, 1.62 * s, 0, 0.38 * s, 0.78 * s, C.leaf, { tip: 0.05 }); }
      else if (kind === 2) { g.ball(0, 1.45 * s, 0, 0.72 * s, C.pink, { sy: 0.86 }); g.ball(0.42 * s, 1.18 * s, 0.2 * s, 0.42 * s, "#f8b8c8"); g.ball(-0.4 * s, 1.24 * s, -0.12 * s, 0.4 * s, "#f8b8c8"); }
      else if (kind === 3) g.ball(0, 1.5 * s, 0, 0.55 * s, C.lime, { sy: 1.5 });
      else { g.ball(0, 1.4 * s, 0, 0.74 * s, C.leaf, { sy: 0.9 }); g.ball(0.38 * s, 1.1 * s, 0.26 * s, 0.42 * s, C.lime); }
    });
  }
  bush(x, z, s = 1, color = C.leaf, y = 0) { return this.ball(x, y + 0.2 * s, z, 0.42 * s, color, { sy: 0.8, seg: 16 }).ball(x + 0.36 * s, y + 0.12 * s, z + 0.1, 0.28 * s, C.lime, { sy: 0.85, seg: 14 }); }
  /** Kolam cahaya di tanah, hanya terlihat saat malam. */
  pool(x, z, w, d, color = "#ffb45e", y = 0.24) { return this.pic(x, y, z, w, d, this.atlas.soft, { rx: -Math.PI / 2, halo: true, tint: color }); }
  lamp(x, z, y = 0) {
    return this.pool(x, z, 7, 6).cyl(x, y, z, 0.13, 0.12, C.ink, { seg: 12 }).cyl(x, y, z, 0.045, 1.9, C.ink, { seg: 10, b: 0.01 }).ball(x, y + 2.0, z, 0.17, "#fff1c9", { seg: 14, glow: 0.12, night: 2.6, rough: 0.3 });
  }
  /** Orang-orangan pasak. */
  man(x, z, color, o = {}) {
    const s = o.s ?? 1;
    return this.at(x, o.y ?? 0, z, o.ry ?? 0, (g) => {
      g.turn(0, 0, 0, [[0, 0], [0.17, 0], [0.19, 0.04], [0.15, 0.42], [0.09, 0.56], [0, 0.58]], "fbssf", color, { seg: 16 });
      g.ball(0, 0.72, 0, 0.17, o.skin ?? "#f1c8a0", { seg: 16 });
      if (o.hair !== null) g.dome(0, 0.74, -0.015, 0.182, o.hair ?? C.ink, { seg: 16, rx: -0.28 });
    }, 0, 0, s);
  }
  car(x, y, z, color, o = {}) {
    return this.at(x, y, z, o.ry ?? 0, (g) => {
      g.slab(0, 0.16, 0, 1.55, 0.4, 0.82, 0.2, color, { b: 0.07, rough: 0.35 });
      if (o.van) { g.slab(0.06, 0.5, 0, 1.36, 0.52, 0.78, 0.16, color, { b: 0.07, rough: 0.35 }); g.box(-0.6, 0.62, 0, 0.12, 0.26, 0.6, C.glass, { rough: 0.15 }); }
      else { g.slab(0.06, 0.5, 0, 0.86, 0.34, 0.7, 0.16, C.glass, { b: 0.05, rough: 0.15 }); g.slab(0.06, 0.78, 0, 0.8, 0.08, 0.66, 0.16, color, { b: 0.02, rough: 0.35 }); }
      for (const a of [-0.48, 0.48]) for (const b of [-0.4, 0.4]) { g.cyl(a, 0.18, b - 0.07, 0.18, 0.14, C.ink, { rx: Math.PI / 2, seg: 16 }); g.cyl(a, 0.18, b + (b > 0 ? 0.05 : -0.09), 0.08, 0.04, C.light, { rx: Math.PI / 2, seg: 10 }); }
      for (const b of [-0.26, 0.26]) { g.ball(-0.77, 0.38, b, 0.07, "#fff3cf", { seg: 10, glow: 0.2, night: 3 }); g.box(0.77, 0.34, b, 0.04, 0.1, 0.14, C.red, { b: 0.01, night: 1.4 }); }
    });
  }
  /** Papan reklame berisi tampilan asli project. */
  board(x, z, w, region, o = {}) {
    const h = w / (region.ratio ?? 1.8), y = o.y ?? 0.95, f = o.color ?? C.white;
    return this.at(x, o.base ?? 0, z, o.ry ?? FACE, (g) => {
      for (const k of [-w * 0.34, w * 0.34]) g.box(k, 0, -0.1, 0.16, y + 0.3, 0.16, o.post ?? C.slate, { b: 0.03 });
      g.panel(0, y, 0, w + 0.24, h + 0.24, 0.16, 0.1, f);
      g.pic(0, y + h / 2 + 0.12, 0.09, w, h, region, { glow: 0.12, night: 0.55, rough: 0.35 });
    });
  }
  get empty() { return !this.solid.i.length && !this.clear.i.length; }
}
export const LEFT = -Math.PI / 2, FACE = -0.52;

export function toBuffer(t) {
  const g = new THREE.BufferGeometry(), f = (a, k) => new THREE.BufferAttribute(new Float32Array(a), k);
  g.setAttribute("position", f(t.p, 3)); g.setAttribute("normal", f(t.n, 3)); g.setAttribute("color", f(t.c, 3)); g.setAttribute("uv", f(t.u, 2)); g.setAttribute("aMat", f(t.m, 4));
  g.setIndex(new THREE.BufferAttribute(new Uint32Array(t.i), 1));
  return g;
}
