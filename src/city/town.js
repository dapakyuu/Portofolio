import * as THREE from "./three.js";
import { Geo, C, toBuffer } from "./kit.js";
import { Lot, SIZE } from "./lot.js";
import * as a from "./lots-a.js";
import * as b from "./lots-b.js";
import * as c from "./lots-c.js";
import * as d from "./lots-d.js";
import * as e from "./lots-e.js";
import * as t from "./lots-town.js";
import { createCrate } from "./crate.js";
import { autoMini } from "./auto.js";
import { createRail } from "./rail.js";

/** Miniatur buatan tangan (kunci = "fx" di konten). Project lain dibuatkan otomatis oleh auto.js. */
export const MODELS = {
  scan: a.forensa, ticker: a.winnicode, interview: a.interview, docs: a.docs, equalizer: a.stellar, romaji: a.lyrics,
  gacha: b.capsule, manga: b.manga, live: b.bell, pixel: b.castle, bounce: b.hall, window: b.desktop,
  compass: c.mosque, cipher: c.vault, rating: c.raccoon, notify: c.handset, chat: c.radio,
  cargo: d.cargo, observatory: d.observatory, ledger: d.ledger, circuit: d.circuit,
  patrol: e.patrol, water: e.water, hub: e.hub,
};
export const STEP = SIZE + 0.16;

/** Batas satu keping, termasuk letaknya di kapling. */
function boxOf(p) {
  const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
  for (const key of ["solid", "clear"]) { const s = p.geo[key].p; for (let i = 0; i < s.length; i++) { const a = i % 3; if (s[i] < b[a]) b[a] = s[i]; if (s[i] > b[a + 3]) b[a + 3] = s[i]; } }
  return b;
}
/** Membagi keping menjadi lapisan mendatar dan menghitung setinggi apa tiap lapisan terangkat saat dibongkar.
 *  Lapisan 0 alas, 1 tanah dan jalan, lalu bangunan dari bawah ke atas. Jumlahnya mengikuti banyaknya teknologi project. */
function layer(lot, tech) {
  const rest = lot.parts.slice(3).map((p) => { const b = boxOf(p); return { p, lo: b[1] + p.at[1], hi: b[4] + p.at[1] }; }), G = Math.max(2, Math.min(4, tech - 1));
  const low = rest.filter((q) => q.lo < 0.7).sort((a, b) => a.hi - b.hi), high = rest.filter((q) => q.lo >= 0.7).sort((a, b) => a.lo - b.lo || a.hi - b.hi);
  const h = high.length ? Math.max(1, Math.min(G - 1, Math.round(G * high.length / rest.length))) : 0, sets = [];
  const cut = (list, n) => { for (let i = 0; i < n; i++) { const s = list.slice(Math.round(i * list.length / n), Math.round((i + 1) * list.length / n)); if (s.length) sets.push(s); } };
  cut(low, G - h); cut(high, h);
  lot.parts.slice(0, 3).forEach((p, i) => { p.layer = i ? 1 : 0; p.lift = i ? 1.15 : 0; p.order = i / 3; });
  lot.layers = [{ y: -0.25, lift: 0 }, { y: 0.1, lift: 1.15 }]; let up = 1.15, top = 0.2;
  sets.forEach((s, i) => {
    const lo = Math.min(...s.map((q) => q.lo)), hi = Math.max(...s.map((q) => q.hi)); up += Math.max(1.3, Math.min(2.5, top - lo) + 0.8); top = hi;
    s.forEach((q, j) => { q.p.layer = i + 2; q.p.lift = up; q.p.order = j / s.length; }); lot.layers.push({ y: (lo + Math.min(hi, lo + 2.4)) / 2, lift: up });
  });
  for (const q of rest) q.p.top = q.hi; for (const p of lot.parts.slice(0, 3)) p.top = 0.3;
  lot.open = Math.max(...rest.map((q) => q.hi + q.p.lift));
}

/** Kota ikut membesar bersama jumlah project: banyaknya kolom dipilih supaya tiap kapling tampil sebesar mungkin
 *  di ruang yang tersedia (ratio = lebar : tinggi), dengan sesedikit mungkin kapling sisa. */
export function columns(n, ratio) {
  let best = 3, top = 0;
  for (let c = 3; c <= 16; c++) { const r = Math.ceil(n / c), w = c * STEP + 3.8, h = (r * STEP + 3.8) * 0.62 + 9, k = Math.min(ratio / w, 1 / h) * (1 - (0.15 * (c * r - n)) / n); if (k > top) { top = k; best = c; } }
  return best;
}

/** Menyusun semua kapling lalu memasukkannya ke dua BatchedMesh (padat dan kaca) supaya cukup 2 panggilan gambar. */
export function createTown(site, atlas, uniforms, { ratio, ratioRail = ratio, T, colors, board = [C.oak, C.brown] }) {
  const word = site.profile.name.split(" ")[0].toUpperCase().slice(0, 8);
  const build = (id, make, extra) => { const lot = new Lot(id, atlas); lot.street(); make(lot, atlas, { word, skills: site.skills, ...extra }); return lot; };
  const lots = site.projects.map((p, n) => build(p.id, (!p.mini && MODELS[p.fx]) || autoMini(p, colors[n])));
  lots.push(build("rumah", t.home), build("alun", t.plaza), build("pos", t.post)); const cols = columns(lots.length, ratio);
  for (let k = 0; lots.length % cols; k++) lots.push(build(`taman${k}`, t.park));
  const trays = new Lot("peti", atlas); t.trays(trays, atlas, { skills: site.skills });
  const crate = createCrate(atlas, site.projects, colors, T), rail = site.timeline?.length ? createRail(atlas, site.timeline, ratioRail, board) : null;

  const box = new THREE.Box3(), V = new THREE.Vector3();
  const paper = ["#f4ecd9", "#eef0e6", "#f1e9e0"];
  lots.forEach((lot, k) => {
    // denah tercetak di alas: kotak putus-putus tempat tiap keping akan mendarat
    const plan = atlas.area(256, 256, (q, w) => {
      q.fillStyle = paper[k % 3]; q.fillRect(-4, -4, w + 8, w + 8); q.strokeStyle = "#7f94a8"; q.lineWidth = 2.4; q.setLineDash([9, 6]);
      let n = 1;
      for (const p of lot.parts) {
        if (!p.plan) continue;
        box.makeEmpty(); const s = p.geo.solid.p; for (let i = 0; i < s.length; i += 3) if (s[i + 1] + p.at[1] < 1) box.expandByPoint(V.set(s[i] + p.at[0], 0, s[i + 2] + p.at[2]));
        if (box.isEmpty()) continue;
        const X = (box.min.x / SIZE + 0.5) * w, Y = (box.min.z / SIZE + 0.5) * w, W = (box.max.x - box.min.x) / SIZE * w, H = (box.max.z - box.min.z) / SIZE * w;
        if (W * H > w * w * 0.7) continue;
        q.strokeRect(X, Y, W, H); if (Math.min(W, H) < 26) continue; q.fillStyle = "#7f94a8"; q.font = '700 15px "Gabarito"'; q.fillText(n++, X + 6, Y + 19);
      }
    });
    const slab = new Geo(atlas);
    slab.slab(0, -0.5, 0, SIZE, 0.5, SIZE, 0.35, "#e9dcc2", { b: 0.07 }).pic(0, 0.006, 0, SIZE - 0.5, SIZE - 0.5, plan, { rx: -Math.PI / 2, rough: 0.9 });
    lot.parts.unshift({ at: [0, 0, 0], drop: 1.2, side: [-7, 0], turn: 0, face: 0, geo: slab });
    box.makeEmpty(); for (const p of lot.parts) { const s = p.geo.solid.p; for (let i = 0; i < s.length; i += 3) box.expandByPoint(V.set(s[i] + p.at[0], s[i + 1] + p.at[1], s[i + 2] + p.at[2])); }
    lot.height = box.max.y;
    layer(lot, site.projects[k]?.tech?.length ?? 4);
  });

  const cars = [C.red, C.yellow, C.sky, C.white, C.teal, C.orange, C.navy, C.lime].map((col, k) => { const geo = new Geo(atlas); geo.car(0, 0.06, 0, col, { van: k % 3 === 1 }); return { geo }; });
  const tray = { geo: new Geo(atlas), at: [0, 0, 0], drop: 0, side: [0, 0], turn: 0, face: 0 };
  const rows = lots.length / cols, W = cols * STEP + 2.4, D = rows * STEP + 2.4;
  tray.geo.slab(0, -1.5, 0, W, 0.98, D, 1.2, board[0], { b: 0.12, rough: 0.5 }).slab(0, -1.9, 0, W + 1.4, 0.5, D + 1.4, 1.6, board[1], { b: 0.12 });
  tray.geo.box(0, -1.32, D / 2 + 0.02, 9, 0.62, 0.1, C.gold, { metal: 0.6, rough: 0.3 }).pic(0, -1.01, D / 2 + 0.08, 8.6, 0.52, atlas.sign(`Kota ${site.profile.name.split(" ")[0]}`, "#e9ad2d", "#27303d", 16, { size: 0.8 }), { metal: 0.3, night: 0.4 });

  const every = [...lots.flatMap((l) => l.parts), ...trays.parts, ...cars, tray, crate.box, ...crate.sleeves, ...(rail?.every ?? [])];
  for (const p of every) p.box = boxOf(p);
  const count = (key) => every.reduce((s, p) => { const g = p.geo[key]; if (g.i.length) { s.n++; s.v += g.p.length / 3; s.i += g.i.length; } return s; }, { n: 0, v: 0, i: 0 });
  const paint = (glass) => {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, map: atlas.texture, ...(glass ? { transparent: true, opacity: 0.26, depthWrite: false } : {}) });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uniforms);
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 aMat; varying vec4 vMat;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvMat = aMat;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec4 vMat; uniform float uNight;")
        .replace("#include <roughnessmap_fragment>", "float roughnessFactor = vMat.x;").replace("#include <metalnessmap_fragment>", "float metalnessFactor = vMat.y;")
        .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += diffuseColor.rgb * vMat.z + (vMat.x < 0.2 ? vec3(1.9, 1.05, 0.42) : diffuseColor.rgb * 1.15) * vMat.w * uNight;");
    };
    return m;
  };
  const mesh = (key) => {
    const s = count(key), m = new THREE.BatchedMesh(Math.max(1, s.n), Math.max(3, s.v), Math.max(3, s.i), paint(key === "clear")); // tidak boleh nol: tekstur posisinya jadi berukuran 0
    m.frustumCulled = false; m.castShadow = key === "solid"; m.receiveShadow = true; m.sortObjects = key === "clear";
    for (const p of every) { const g = p.geo[key]; if (!g.i.length) continue; const buf = toBuffer(g); (p.on ??= []).push([m, m.addInstance(m.addGeometry(buf))]); buf.dispose(); }
    return m;
  };
  const solid = mesh("solid"), clear = mesh("clear"), halo = mesh("halo");
  halo.castShadow = halo.receiveShadow = false; halo.material.dispose(); halo.renderOrder = 2;
  halo.material = new THREE.MeshBasicMaterial({ map: atlas.texture, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  for (const p of every) p.geo = null;

  // tata letak kota: bangunan tertinggi di belakang, alun-alun di tengah depan, taman tersebar di pinggir baris yang berbeda
  const front = lots.find((l) => l.id === "alun"), parks = lots.filter((l) => /^taman\d+$/.test(l.id)), rest = lots.filter((l) => l !== front && !parks.includes(l)).sort((x, y) => y.height - x.height), cells = [];
  for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) cells.push([q, r]);
  const mid = (cols - 1) / 2, middle = cells.findIndex(([q, r]) => q === Math.floor(mid) && r === rows - 1);
  cells.splice(middle, 1); front.cell = [Math.floor(mid) - mid, (rows - 1) / 2];
  parks.forEach((l, k) => {
    const r = rows - 1 - (k % Math.max(1, rows - 1)), side = Math.floor(k / 2) % cols, q = k % 2 ? side : cols - 1 - side, i = cells.findIndex((c) => c[0] === q && c[1] === r);
    const [cell] = cells.splice(i < 0 ? cells.length - 1 : i, 1); l.cell = [cell[0] - mid, cell[1] - (rows - 1) / 2];
  });
  rest.forEach((l, k) => { l.cell = [cells[k][0] - mid, cells[k][1] - (rows - 1) / 2]; });
  return { lots, trays, cars, tray, crate, rail, solid, clear, halo, rows, cols, size: [W + 1.4, D + 1.4] };
}
