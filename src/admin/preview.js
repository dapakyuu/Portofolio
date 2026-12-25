import * as THREE from "../city/three.js";
import { createAtlas } from "../city/atlas.js";
import { createDeck, DECK } from "../city/deck.js";
import { drum, frame } from "../city/frame.js";
import { createStage } from "../city/stage.js";
import { createTown } from "../city/town.js";

const FOV = 27, UP = new THREE.Vector3(0, 1, 0), ease = (k) => k * k * (3 - 2 * k);
const picture = async (src) => {
  try {
    const im = new Image();
    im.src = src;
    await im.decode();
    return im;
  } catch {
    return null;
  }
};

/** Satu miniatur di atas pemutarnya, dibuat dengan mesin yang sama seperti di situs. Hanya menggambar saat ada yang berubah. */
export function createPreview(host) {
  const canvas = document.createElement("canvas"); // dibuat sendiri: canvas yang konteksnya sudah dilepas tidak bisa dipakai lagi
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  host.prepend(canvas);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(FOV, 1, 4, 400), stage = createStage(renderer, scene, true);
  renderer.toneMapping = stage.tone;
  stage.update({ t: 0, night: 0, late: 0, wallZ: -21 });

  let town = null, deck = null, atlas = null, lot = null, turn = 0, open = 0, goal = 0, raf = 0, last = 0, order = 0, gone = false, shown = [];
  const m = new THREE.Matrix4(), root = new THREE.Matrix4(), pos = new THREE.Vector3(), quat = new THREE.Quaternion(), size = new THREE.Vector3(1, 1, 1);
  const pictures = new Map();

  function clear() {
    for (const o of [town?.solid, town?.clear, town?.halo]) if (o) { scene.remove(o); o.material.dispose(); o.dispose(); }
    if (deck) { scene.remove(deck.root); deck.root.traverse((o) => { if (o.isInstancedMesh) o.dispose(); o.geometry?.dispose(); for (const k of ["map", "roughnessMap", "anisotropyMap"]) o.material?.[k]?.dispose(); o.material?.dispose(); }); }
    atlas?.texture.dispose();
    town = deck = atlas = lot = null;
  }
  function draw() {
    if (!lot) return;
    const W = canvas.clientWidth, H = canvas.clientHeight, q = Math.min(devicePixelRatio, 2), k = ease(open), theta = 0.7 + turn;
    if (!W || !H) return;
    if (canvas.width !== Math.round(W * q) || canvas.height !== Math.round(H * q)) { renderer.setPixelRatio(q); renderer.setSize(W, H, false); }
    root.makeRotationY(theta);
    for (const p of lot.parts) {
      m.compose(pos.set(p.at[0], p.at[1] + p.lift * k, p.at[2]), quat.setFromAxisAngle(UP, p.face + p.turn * k * 0.22), size).premultiply(root);
      for (const [b, i] of p.on) b.setMatrixAt(i, m);
    }
    deck.update(1, { size: 1, a: 0, b: 0, flip: 0, drop: 1, needle: 1 - k, turn: theta });
    const T = stage.T, base = drum(DECK.r + 0.2, T).concat(drum(DECK.r + 0.2, T + 2), [[DECK.r + 1.8, T + 2.4, -5.4], [DECK.r + 1.8, T, -5.4]]);
    const view = (top, at, pitch) => ({ at, pitch, ...frame(base.concat(drum(5.7, top)), [0, at, 0], pitch, FOV, W, H, [W * 0.04, H * 0.05, W * 0.96, H - 68]) });
    const a = view(lot.height, lot.height * 0.34, 0.36), b = view(lot.open + 0.4, lot.open * 0.36, 0.29), mix = (n) => a[n] + (b[n] - a[n]) * k;
    camera.aspect = W / H; camera.position.set(0, mix("at") + Math.sin(mix("pitch")) * mix("dist"), Math.cos(mix("pitch")) * mix("dist")); camera.lookAt(0, mix("at"), 0);
    camera.near = Math.max(1, mix("dist") * 0.3); camera.far = mix("dist") * 5 + 120; camera.setViewOffset(W, H, -mix("sx") * W, mix("sy") * H, W, H);
    renderer.render(scene, camera);
  }
  function tick(t) {
    raf = 0;
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t; open += Math.max(-dt / 0.9, Math.min(dt / 0.9, goal - open));
    draw();
    if (open !== goal) raf = requestAnimationFrame(tick);
  }
  const redraw = () => { if (!raf && !gone) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const watch = new ResizeObserver(redraw);
  watch.observe(canvas);

  return {
    /** Membangun ulang miniatur dari data project. Panggilan yang sudah disusul panggilan lain diabaikan. */
    async show(site, project, color, src) {
      const mine = ++order;
      await Promise.race([document.fonts.load('800 40px "Gabarito"'), new Promise((r) => setTimeout(r, 1500))]);
      if (src && !pictures.has(src)) pictures.set(src, await picture(src));
      if (mine !== order || gone) return;
      const shots = new Map(pictures.get(src) ? [[project.id, pictures.get(src)]] : []);
      clear();
      atlas = createAtlas(2048, shots, 2560);
      town = createTown({ ...site, projects: [project], timeline: [] }, atlas, { uNight: { value: 0 } }, { ratio: 1.5, T: stage.T, colors: [color], board: stage.board });
      deck = createDeck(atlas, town.crate.covers, stage.T);
      deck.color(color, true); atlas.texture.needsUpdate = true; town.halo.visible = false;
      lot = town.lots[0]; shown = new Set(lot.parts);
      for (const p of [...town.lots.flatMap((l) => l.parts), ...town.trays.parts, ...town.cars, town.tray, town.crate.box, ...town.crate.sleeves]) if (!shown.has(p)) for (const [b, i] of p.on) b.setVisibleAt(i, false);
      scene.add(town.solid, town.clear, town.halo, deck.root);
      redraw();
    },
    toggle() { goal = goal ? 0 : 1; redraw(); return goal === 1; },
    spin(d) { turn += d; redraw(); },
    stop() { gone = true; cancelAnimationFrame(raf); watch.disconnect(); clear(); renderer.dispose(); renderer.forceContextLoss(); canvas.remove(); },
  };
}
