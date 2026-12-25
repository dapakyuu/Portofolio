import { Geo, C } from "./kit.js";

/** Satu kapling 12 x 12. Setiap part() adalah satu keping yang nanti turun dan terpasang sesuai urutan. */
export const SIZE = 12;
export class Lot {
  constructor(id, atlas) { this.id = id; this.atlas = atlas; this.parts = []; }
  /** o: at [x, y, z] poros keping; drop tinggi jatuh; side geseran awal; face arah hadap; live(o, t, k) gerak setelah terpasang. */
  part(o, build) {
    const g = new Geo(this.atlas); build(g);
    this.parts.push({ at: o.at ?? [0, 0, 0], drop: o.drop ?? 6, side: o.side ?? [0, 0], turn: o.turn ?? 0, face: o.face ?? 0, live: o.live, plan: o.plan ?? true, geo: g });
    return this;
  }
  /** Trotoar dan jalan di sisi depan. */
  street() {
    return this.part({ drop: 0.6, side: [-9, 0], plan: false }, (g) => {
      g.box(0, 0, 4.7, SIZE, 0.06, 2.5, C.asphalt, { b: 0.01, rough: 0.9 }).box(0, 0, 3.0, SIZE, 0.14, 0.84, "#d8cfbd", { b: 0.03, rough: 0.85 });
      for (let k = 0; k < 6; k++) g.box(-5 + k * 2, 0.055, 4.7, 1, 0.015, 0.1, C.cream, { b: 0.004 });
    });
  }
  /** Alas kapling: warna dasar dan petak rumput [x, z, w, d]. */
  ground(color, lawns = [], grass = "#8fc26b") {
    return this.part({ drop: 3, plan: false }, (g) => {
      g.slab(0, 0, -1.55, 11.5, 0.1, 8.2, 0.35, color, { rough: 0.85 });
      for (const [x, z, w, d] of lawns) g.slab(x, 0.08, z, w, 0.09, d, 0.3, grass, { rough: 0.95, b: 0.03 });
    });
  }
  /** Perabot jalan: lampu dan pohon di trotoar. */
  trim(lamps = [-5, 1.2], trees = []) {
    return this.part({ drop: 4 }, (g) => { for (const x of lamps) g.lamp(x, 2.95, 0.12); for (const [x, z, s, kind] of trees) g.tree(x, z, s, kind, 0.12); });
  }
}
