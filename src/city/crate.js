import { Geo, C } from "./kit.js";
import { brief } from "../shared/text.js";
import { inkOn } from "../shared/colors.js";

/** Peti piringan: satu sampul untuk tiap project, bisa dibolak-balik seperti di toko.
 *  Kedalaman peti dihitung dari kemiringan sampul, jadi sampul bersandar di papan dan tidak pernah menembusnya. */
const S = 9, WALL = 0.22, RISE = 3.9, FRONT = 0.34, BACK = 0.11, GAP = 0.16;
export function createCrate(atlas, projects, colors, T) {
  const part = (g) => ({ at: [0, 0, 0], drop: 0, side: [0, 0], turn: 0, face: 0, geo: g }), box = new Geo(atlas), N = projects.length, W = 10.4, y0 = T + 0.05;
  const step = N <= 24 ? 0.4 : Math.max(0.22, 9.6 / N), fore = RISE * Math.tan(FRONT) + GAP + 0.1, aft = RISE * Math.tan(BACK) + GAP + 0.1, D = Math.max(7.6, (N - 1) * step + fore + aft + WALL), first = D / 2 - WALL / 2 - fore;
  const solids = [], plank = (x, y, z, w, h, d, c, o) => { box.box(x, y, z, w, h, d, c, o); solids.push([x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2]); };
  plank(0, y0, 0, W, 0.24, D, C.oak);
  for (let i = 0; i < 3; i++) { const y = y0 + 0.4 + i * 1.32, c = i % 2 ? "#c08a50" : "#cc9760"; for (const s of [-1, 1]) { plank(0, y, s * (D / 2), W, 1.08, WALL, c, { b: 0.05 }); plank(s * (W / 2), y, 0, WALL, 1.08, D, c, { b: 0.05 }); } }
  for (const x of [-1, 1]) for (const z of [-1, 1]) plank(x * (W / 2 - 0.31), y0, z * (D / 2 - 0.3), 0.4, 4.1, 0.36, C.oak);
  const covers = projects.map((p, n) => ({ region: atlas.shot(p.id), color: colors[n], ink: inkOn(colors[n]) }));
  const sleeves = projects.map((p, n) => {
    const g = new Geo(atlas), { region: q, color, ink } = covers[n], h = Math.min(6.3, 8.1 / q.ratio), w = h * q.ratio;
    g.box(0, 0, 0, S, S, 0.16, color, { b: 0.03, rough: 0.6 }).pic(0, S - 0.95, 0.086, 8.1, 0.95, atlas.sign(brief(p.title), color, ink, 8.5, { size: 0.74 }), { rough: 0.6 }).pic(0, 0.55 + 3.3, 0.086, w, h, q, { rough: 0.5 });
    return part(g);
  });
  /** k = urutan dari depan; b = 0 condong ke depan, 1 bersandar ke belakang. */
  return { box: part(box), sleeves, covers, solids, depth: D, width: W, floor: y0 + 0.25, S, z: (k) => first - k * step, lean: (b) => FRONT - (FRONT + BACK) * b };
}
