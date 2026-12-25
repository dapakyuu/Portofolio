import * as THREE from "./three.js";

/** Satu tekstur besar untuk semua gambar di maket: layar, papan nama, denah kapling. */
export const FONT = '"Gabarito", "Trebuchet MS", sans-serif';
const KANJI = '"Gabarito", "Yu Gothic UI", "Hiragino Sans", "Noto Sans JP", sans-serif';

/** S = ukuran bidang gambar. Bidang yang lebih luas memuat lebih banyak project dengan gambar sedikit lebih kecil.
 *  late = id gambar yang masih diunduh: tempatnya dipesan dulu, lalu digambar lewat fill() begitu tiba. */
export function createAtlas(size, shots, S = 4096, late = new Set()) {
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
  const waiting = [];
  /** Memesan tempat untuk gambar yang belum tiba. full = seluruh gambar harus terlihat. */
  const hold = (id, w, h, cut, full) => area(w, h, (q) => { q.fillStyle = "#33454a"; q.fillRect(-4, -4, w + 8, h + 8); const m = q.getTransform(); waiting.push({ id, w, h, cut, full, m }); });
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
        if (!im && late.has(id)) return hold(id, px, Math.round((px * cut[3]) / cut[2] / (id === "foto" ? 1 : 1.8)), cut, cut[2] === 1 && cut[3] === 1);
        if (!im) return this.sign("Tampilan belum ada", "#d9dee0", "#475264", 1.8, { size: 0.3 });
        const sw = im.naturalWidth * cut[2], sh = im.naturalHeight * cut[3], w = px, h = Math.round(px * sh / sw);
        return area(w, h, (q) => { q.imageSmoothingQuality = "high"; q.drawImage(im, im.naturalWidth * cut[0], im.naturalHeight * cut[1], sw, sh, -3, -3, w + 6, h + 6); });
      });
    },
    /** Potongan tengah tampilan project dengan perbandingan lebar : tinggi tertentu. */
    crop(id, ratio, px) {
      const im = shots.get(id); if (!im && late.has(id)) return once(id + ratio, () => hold(id, px, Math.round(px / ratio), null, false)); if (!im) return this.shot(id);
      const own = im.naturalWidth / im.naturalHeight, w = Math.min(1, ratio / own), h = Math.min(1, own / ratio);
      return this.shot(id, [(1 - w) / 2, 0, w, h], px);
    },
    has: (id) => shots.has(id) || late.has(id),
    /** Menggambar gambar yang baru tiba di semua tempat yang sudah dipesan untuknya. im = null berarti gagal diunduh. */
    fill(id, im) {
      for (const { id: own, w, h, cut, full, m } of waiting) {
        if (own !== id) continue;
        c.save(); c.setTransform(m); c.beginPath(); c.rect(-3, -3, w + 6, h + 6); c.clip();
        if (im) {
          const [x, y, a, b] = cut ?? [0, 0, 1, 1], sw = im.naturalWidth * a, sh = im.naturalHeight * b, k = full ? Math.min(w / sw, h / sh) : Math.max(w / sw, h / sh);
          c.imageSmoothingQuality = "high"; c.fillStyle = "#f4ecd9"; c.fillRect(-4, -4, w + 8, h + 8); c.beginPath(); c.rect(0, 0, w, h); c.clip();
          c.drawImage(im, im.naturalWidth * x, im.naturalHeight * y, sw, sh, (w - sw * k) / 2, full ? (h - sh * k) / 2 : 0, sw * k, sh * k);
        } else { c.fillStyle = "#d9dee0"; c.fillRect(-4, -4, w + 8, h + 8); c.fillStyle = "#475264"; c.textAlign = "center"; c.textBaseline = "middle"; fit(c, "Tampilan belum ada", w * 0.8, h * 0.2, 800); c.fillText("Tampilan belum ada", w / 2, h / 2); }
        c.restore();
      }
    },
  };
}
