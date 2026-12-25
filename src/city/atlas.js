import * as THREE from "./three.js";

/** Satu tekstur besar untuk semua gambar di maket: layar, papan nama, denah kapling. */
export const FONT = '"Gabarito", "Trebuchet MS", sans-serif';
const KANJI = '"Gabarito", "Yu Gothic UI", "Hiragino Sans", "Noto Sans JP", sans-serif';

/** S = ukuran bidang gambar. Bidang yang lebih luas memuat lebih banyak project dengan gambar sedikit lebih kecil. */
export function createAtlas(size, shots, S = 4096) {
  const k = size / S, canvas = Object.assign(document.createElement("canvas"), { width: size, height: size }), c = canvas.getContext("2d");
  c.scale(k, k);
  const shelves = []; let top = 0;
  const seen = new Map();
  /** Memesan bidang w x h lalu menggambarnya. */
  function area(w, h, draw) {
    const W = w + 8, H = h + 8;
    let row = shelves.filter((r) => r.h >= H && r.h <= H * 1.7 && r.x + W <= S).sort((a, b) => a.h - b.h)[0];
    if (!row) { if (top + H > S) throw new RangeError("Atlas penuh"); shelves.push(row = { x: 0, y: top, h: H }); top += H; }
    const X = row.x + 4, Y = row.y + 4;
    row.x += W;
    c.save(); c.translate(X, Y); c.beginPath(); c.rect(-3, -3, w + 6, h + 6); c.clip(); draw(c, w, h); c.restore();
    return { u0: (X + 1) / S, u1: (X + w - 1) / S, v0: 1 - (Y + h - 1) / S, v1: 1 - (Y + 1) / S, ratio: w / h };
  }
  const once = (key, make) => { if (!seen.has(key)) seen.set(key, make()); return seen.get(key); };
  const white = area(24, 24, (q, w, h) => { q.fillStyle = "#fff"; q.fillRect(-4, -4, w + 8, h + 8); });
  const soft = area(128, 128, (q, w) => { q.fillStyle = "#000"; q.fillRect(-4, -4, w + 8, w + 8); const g = q.createRadialGradient(64, 64, 0, 64, 64, 62); for (const [k, a] of [[0, 1], [0.25, 0.62], [0.55, 0.2], [0.8, 0.05], [1, 0]]) g.addColorStop(k, `rgb(${a * 255} ${a * 255} ${a * 255})`); q.fillStyle = g; q.fillRect(0, 0, w, w); });
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 8;

  const fit = (q, text, w, px, weight, font = KANJI) => { let s = px; do q.font = `${weight} ${s}px ${font}`; while (q.measureText(text).width > w && (s -= 2) > 8); return s; };
  return {
    texture, area, soft, used: () => top / S,
    white: { u: (white.u0 + white.u1) / 2, v: (white.v0 + white.v1) / 2 },
    /** Papan nama satu baris (atau beberapa baris dipisah \n). */
    sign(text, bg, fg, ratio = 4, o = {}) {
      return once(text + bg + ratio, () => area(Math.round(100 * ratio), 100, (q, w, h) => {
        q.fillStyle = bg; q.fillRect(-4, -4, w + 8, h + 8); q.fillStyle = fg; q.textAlign = "center"; q.textBaseline = "middle";
        const lines = text.split("\n");
        lines.forEach((t, i) => { fit(q, t, w * 0.88, (h / lines.length) * (o.size ?? 0.66), o.weight ?? 800); q.fillText(t, w / 2, h * ((i + 0.5) / lines.length) + h * 0.03); });
      }));
    },
    /** Papan tegak berisi huruf bersusun. */
    tall(text, bg, fg, ratio = 0.24) {
      return once("|" + text + bg, () => area(Math.round(460 * ratio), 460, (q, w, h) => {
        q.fillStyle = bg; q.fillRect(-4, -4, w + 8, h + 8); q.fillStyle = fg; q.textAlign = "center"; q.textBaseline = "middle";
        const s = h / (text.length + 0.5); q.font = `800 ${Math.min(s * 0.92, w * 0.86)}px ${KANJI}`;
        [...text].forEach((t, i) => q.fillText(t, w / 2, s * (i + 0.8)));
      }));
    },
    /** Tampilan asli project; cut = [x, y, w, h] dalam pecahan gambar. */
    shot(id, cut = [0, 0, 1, 1], px = 600) {
      return once(id + cut, () => {
        const im = shots.get(id);
        if (!im) return this.sign("Tampilan belum ada", "#d9dee0", "#475264", 1.8, { size: 0.3 });
        const sw = im.naturalWidth * cut[2], sh = im.naturalHeight * cut[3], w = px, h = Math.round(px * sh / sw);
        return area(w, h, (q) => { q.imageSmoothingQuality = "high"; q.drawImage(im, im.naturalWidth * cut[0], im.naturalHeight * cut[1], sw, sh, -3, -3, w + 6, h + 6); });
      });
    },
    /** Potongan tengah tampilan project dengan perbandingan lebar : tinggi tertentu. */
    crop(id, ratio, px) {
      const im = shots.get(id); if (!im) return this.shot(id);
      const own = im.naturalWidth / im.naturalHeight, w = Math.min(1, ratio / own), h = Math.min(1, own / ratio);
      return this.shot(id, [(1 - w) / 2, 0, w, h], px);
    },
    has: (id) => shots.has(id),
  };
}
