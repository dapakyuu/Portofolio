/** Membingkai benda: mencari jarak kamera supaya semua titiknya muat di sebuah kotak layar, lalu menggesernya tepat ke tengah kotak itu. */
export function frame(points, target, pitch, fov, W, H, [x0, y0, x1, y1]) {
  const f = H / 2 / Math.tan(fov * Math.PI / 360), c = Math.cos(pitch), s = Math.sin(pitch);
  const spread = (d) => {
    const b = [1e9, 1e9, -1e9, -1e9];
    for (const [x, y, z] of points) { const X = x - target[0], Y = y - target[1], Z = z - target[2], k = f / Math.max(0.1, d - (Y * s + Z * c)), u = X * k, v = (Y * c - Z * s) * k; if (u < b[0]) b[0] = u; if (u > b[2]) b[2] = u; if (v < b[1]) b[1] = v; if (v > b[3]) b[3] = v; }
    return b;
  };
  let near = 5, far = 900;
  for (let i = 0; i < 40; i++) { const d = (near + far) / 2, b = spread(d); if ((b[2] - b[0]) > x1 - x0 || (b[3] - b[1]) > y1 - y0 || b[2] > 1e7) near = d; else far = d; }
  const b = spread(far);
  return { dist: far, sx: ((x0 + x1) / 2 - W / 2 - (b[0] + b[2]) / 2) / W, sy: (H / 2 - (y0 + y1) / 2 - (b[1] + b[3]) / 2) / H };
}
/** Titik-titik tepi sebuah tabung tegak. */
export const drum = (r, y0, y1 = y0, n = 20) => { const o = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; for (const y of y1 === y0 ? [y0] : [y0, y1]) o.push([Math.cos(a) * r, y, Math.sin(a) * r]); } return o; };
/** Titik sudut sebuah kotak yang diputar terhadap sumbu tegak. */
export const block = (w, d, y0, y1, turn = 0, cz = 0) => { const o = [], c = Math.cos(turn), s = Math.sin(turn); for (const i of [-1, 1]) for (const j of [-1, 1]) for (const y of [y0, y1]) { const x = i * w / 2, z = j * d / 2 + cz; o.push([x * c + z * s, y, z * c - x * s]); } return o; };
