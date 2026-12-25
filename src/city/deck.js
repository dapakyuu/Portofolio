import * as THREE from "./three.js";
import { HOUSE } from "../shared/colors.js";

/** Pemutar piringan bundar yang menjadi meja putar maket. Ukurannya mengikuti kapling 12 x 12. */
const TAU = Math.PI * 2;
const canvas = (S, draw) => { const c = Object.assign(document.createElement("canvas"), { width: S, height: S }); draw(c.getContext("2d")); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; };
const flow = () => canvas(512, (q) => { const S = 512, im = q.createImageData(S, S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const a = Math.atan2(S / 2 - y, x - S / 2), i = (y * S + x) * 4; im.data[i] = (-Math.sin(a) * 0.5 + 0.5) * 255; im.data[i + 1] = (Math.cos(a) * 0.5 + 0.5) * 255; im.data[i + 2] = 255; im.data[i + 3] = 255; } q.putImageData(im, 0, 0); });
const rings = () => canvas(1024, (q) => { q.fillStyle = "#999"; q.fillRect(0, 0, 1024, 1024); for (let r = 176; r < 506; r += 2.2) { const gap = [250, 318, 386, 450].some((g) => Math.abs(g - r) < 3); q.strokeStyle = gap ? "#f2f2f2" : `hsl(0 0% ${46 + ((r * 7.3) % 1) * 26}%)`; q.lineWidth = gap ? 3 : 1.4; q.beginPath(); q.arc(512, 512, r, 0, TAU); q.stroke(); }
  // kilap yang tidak rata di sekeliling piringan, supaya putarannya terlihat
  const sheen = q.createConicGradient(0.4, 512, 512); for (const [at, a] of [[0, 0], [0.06, 0.5], [0.13, 0], [0.38, 0], [0.46, 0.34], [0.55, 0], [0.74, 0], [0.8, 0.42], [0.88, 0], [1, 0]]) sheen.addColorStop(at, `rgb(20 20 20 / ${a})`); q.fillStyle = sheen; q.fillRect(0, 0, 1024, 1024); });
export const DECK = { r: 10.5, vinyl: 9.4, top: -0.58 };
/** Jarum menapak di alur terluar: sudut kapling yang berputar mencapai jari-jari 8,5, jadi keduanya tidak pernah bertemu. */
const GROOVE = 8.95, TIP = [-1.52, -0.64, 9.2];

export function createDeck(atlas, covers, T) {
  const root = new THREE.Group(), std = (o) => new THREE.MeshStandardMaterial(o), body = std({ color: HOUSE, roughness: 0.34 }), steel = std({ color: "#d6d9db", metalness: 1, roughness: 0.24 }), dark = std({ color: "#1f2124", roughness: 0.55 }), hot = std({ color: "#ef6a3d", roughness: 0.38 }), oak = std({ color: "#a86a3a", roughness: 0.55 });
  const mesh = (g, m, p = [0, 0, 0], up = root, r) => { const o = new THREE.Mesh(g, m); o.position.set(...p); if (r) o.rotation.set(...r); o.castShadow = o.receiveShadow = true; up.add(o); return o; };
  const round = (r, h, b) => { const p = [new THREE.Vector2(0, 0), new THREE.Vector2(r - b, 0)]; for (let i = 0; i <= 6; i++) { const a = -Math.PI / 2 + i / 6 * Math.PI / 2; p.push(new THREE.Vector2(r - b + Math.cos(a) * b, b + Math.sin(a) * b)); } for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; p.push(new THREE.Vector2(r - b + Math.cos(a) * b, h - b + Math.sin(a) * b)); } p.push(new THREE.Vector2(0, h)); return new THREE.LatheGeometry(p, 96); };
  const { r: R, vinyl: V } = DECK, pod = [R - 0.3, 0, -5.4];
  mesh(round(R - 0.25, 0.55, 0.12), oak, [0, T + 0.3, 0]); mesh(round(R, 1.15, 0.26), body, [0, T + 0.82, 0]);
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.78; mesh(new THREE.CylinderGeometry(0.8, 0.95, 0.34, 28), dark, [Math.cos(a) * (R - 2), T + 0.17, Math.sin(a) * (R - 2)]); }
  mesh(round(2.05, 1.6, 0.24), body, [pod[0], T + 0.55, pod[2]]); mesh(new THREE.CylinderGeometry(1.35, 1.4, 0.24, 48), steel, [pod[0], T + 2.26, pod[2]]); mesh(new THREE.CylinderGeometry(0.42, 0.5, 1.2, 32), dark, [pod[0], T + 2.9, pod[2]]);
  mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.34, 32), hot, [-R + 1.5, T + 2.06, 3.7]).visible = false;

  const plate = new THREE.Group(); root.add(plate); plate.position.y = T + 2.02;
  mesh(new THREE.CylinderGeometry(V + 0.42, V + 0.5, 0.5, 120), steel, [0, 0.22, 0], plate); mesh(new THREE.CylinderGeometry(V - 0.1, V - 0.1, 0.1, 80), dark, [0, 0.5, 0], plate);
  const dots = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 0.22, 0.16), dark, 100), M = new THREE.Matrix4(), Y = new THREE.Vector3(0, 1, 0); for (let i = 0; i < 100; i++) { const a = i / 100 * TAU; dots.setMatrixAt(i, M.compose(new THREE.Vector3(Math.cos(a) * (V + 0.45), 0.22, Math.sin(a) * (V + 0.45)), new THREE.Quaternion().setFromAxisAngle(Y, -a), new THREE.Vector3(1, 1, 1))); } plate.add(dots);

  /* piringan: dua muka, muka bawah memakai label project berikutnya */
  const disc = new THREE.Group(); root.add(disc); const face = new THREE.MeshPhysicalMaterial({ color: "#101013", roughness: 0.6, roughnessMap: rings(), metalness: 0.35, anisotropy: 0.95, anisotropyMap: flow(), clearcoat: 0.3, clearcoatRoughness: 0.25 }), side = std({ color: "#0c0c0e", roughness: 0.35 });
  mesh(new THREE.CylinderGeometry(V, V, 0.16, 120), side, [0, 0, 0], disc); const ring = new THREE.RingGeometry(3.05, V - 0.03, 120); { const p = ring.attributes.position, uv = ring.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / V / 2 + 0.5, p.getY(i) / V / 2 + 0.5); }
  const sides = [0, 1].map((k) => { const g = new THREE.Group(); g.rotation.x = k ? Math.PI : 0; disc.add(g); mesh(ring, face, [0, 0.086, 0], g, [-Math.PI / 2, 0, 0]).castShadow = false; const l = mesh(new THREE.BufferGeometry(), std({ map: atlas.texture, vertexColors: true, roughness: 0.7 }), [0, 0.088, 0], g); l.castShadow = false; return l; });
  /** Label: potongan bundar dari tampilan project, dibingkai warna sampulnya. */
  const labels = covers.map(({ region: q, color }) => {
    const p = [], uv = [], col = [], idx = [], c = new THREE.Color(color), N = 64, w = atlas.white, ur = q.u1 - q.u0, vr = q.v1 - q.v0, cut = q.ratio > 1 ? [1 / q.ratio, 1] : [1, q.ratio];
    const add = (r0, r1, pic, y) => { const b = p.length / 3; for (let i = 0; i <= N; i++) for (const r of [r0, r1]) { const a = i / N * TAU, x = Math.cos(a) * r, z = Math.sin(a) * r; p.push(x, y, z); if (pic) { uv.push(q.u0 + ur * (0.5 + x / r1 / 2 * cut[0]), q.v0 + vr * (0.5 - z / r1 / 2 * cut[1])); col.push(1, 1, 1); } else { uv.push(w.u, w.v); col.push(c.r, c.g, c.b); } } for (let i = 0; i < N; i++) { const o = b + i * 2; idx.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); } };
    add(0.12, 2.5, true, 0); add(2.5, 3.06, false, 0); const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  });

  const arm = new THREE.Group(); arm.position.set(pod[0], T + 3.5, pod[2]); arm.rotation.order = "YXZ"; root.add(arm);
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, -1.3], [0, 0, 1], [0.05, 0, 4], [-0.35, -0.02, 6.6], [-1.15, -0.1, 8.4]].map((p) => new THREE.Vector3(...p))), 60, 0.13, 12), steel, [0, 0, 0], arm); mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.1, 36), steel, [0, 0, -1.7], arm, [Math.PI / 2, 0, 0]);
  mesh(new THREE.BoxGeometry(0.62, 0.2, 1.3), dark, [-1.36, -0.16, 8.85], arm, [0, -0.42, 0]); mesh(new THREE.BoxGeometry(0.42, 0.34, 0.55), hot, [-1.52, -0.36, 9.2], arm, [0, -0.42, 0]);
  mesh(new THREE.CylinderGeometry(0.09, 0.025, 0.12, 12), steel, [TIP[0], TIP[1] + 0.06, TIP[2]], arm);
  /* sudut lengan saat jarum menyentuh piringan, dihitung dari letak porosnya */
  const reach = Math.hypot(TIP[0], TIP[2]), far = Math.hypot(pod[0], pod[2]), PLAY = Math.atan2(-pod[0], -pod[2]) + Math.acos((far * far + reach * reach - GROOVE * GROOVE) / (2 * far * reach)) - Math.atan2(TIP[0], TIP[2]);
  const DOWN = Math.asin((T + 3.5 + TIP[1] - (DECK.top - 0.1 + 0.086)) / TIP[2]);
  const want = new THREE.Color(HOUSE), ease = (k) => k * k * (3 - 2 * k), top = [null, null];
  const set = (k, n) => { if (top[k] !== n && labels[n]) { top[k] = n; sides[k].geometry = labels[n]; } };
  const tipAt = new THREE.Vector3(); let lap = 0, glow = 0;
  hot.emissive.set("#ff7a3c");
  return {
    root, disc, arm,
    /** Kotak untuk mengeklik lengan (di ruang arm) dan dudukannya (di ruang root): [x0, y0, z0, x1, y1, z1]. */
    grips: [[-2.1, -0.8, -2.4, 0.8, 0.7, 9.9], [pod[0] - 2, T + 0.5, pod[2] - 2, pod[0] + 2, T + 4, pod[2] + 2]],
    /** Untuk pemeriksaan: jarak ujung jarum ke permukaan piringan, dan jari-jari tempatnya menapak. */
    contact() { root.updateMatrixWorld(true); arm.localToWorld(tipAt.set(...TIP)); return { gap: +(tipAt.y - disc.position.y - 0.086).toFixed(3), r: +Math.hypot(tipAt.x, tipAt.z).toFixed(3) }; },
    /** Warna badan pemutar; berganti perlahan, atau langsung bila now = true. */
    color(hex, now) { want.set(hex); if (now) body.color.copy(want); },
    get paint() { return body.color; },
    /** size 0..1 = pemutar membesar; flip 0..1 = piringan dibalik dari label a ke b; drop = piringan turun pertama kali; needle 0..1; turn = putaran. */
    update(dt, { size, a, b, flip, drop, needle, turn, lit = false }) {
      root.visible = size > 0.002; if (!root.visible) return; root.scale.setScalar(Math.max(0.001, size)); root.position.y = T * (1 - size);
      hot.emissiveIntensity = glow += ((lit ? 0.75 : 0) - glow) * (1 - Math.exp(-dt * 12));
      body.color.lerp(want, 1 - Math.exp(-dt * 6)); set(0, a); set(1, b); const q = ease(flip);
      disc.visible = drop > 0.002; disc.position.y = DECK.top - 0.1 + Math.sin(q * Math.PI) * 9.7 + (1 - ease(drop)) * 5; disc.scale.setScalar(0.25 + 0.75 * ease(Math.min(1, drop * 1.6))); if (q <= 0 || q >= 1) lap = TAU * Math.round(turn / TAU); const a0 = turn - lap; // putaran penuh hanya dibuang saat rebah, supaya tidak meloncat di tengah balikan
      disc.rotation.set(q * Math.PI, a0 * (1 - 2 * q), 0); plate.rotation.y = a0;
      const swing = ease(Math.min(1, needle * 1.6)), dip = ease(Math.max(0, needle * 2.4 - 1.4)); // mengayun masuk dulu, lalu turun
      arm.rotation.y = PLAY + 0.27 * (1 - swing); arm.rotation.x = DOWN - 0.1 * (1 - dip);
    },
  };
}
