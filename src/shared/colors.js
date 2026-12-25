/** Warna khas tiap project: dipakai sampul, label piringan, badan pemutar, dan titik navigasi. */
const CHOICES = [
  "#2f6fd0", "#c8442f", "#e3a02b", "#4553b5", "#9b4a7c", "#e27a9c", "#3c434c", "#ee7a34", "#4fb0dd", "#3f8a4d", "#1b8f88", "#70859a",
  "#85902f", "#21375f", "#a5663a", "#f3c83f", "#86cfb4", "#f0a58c", "#6d2f35", "#b9d468", "#cbbfa6", "#127099", "#d96459", "#5f7d6b",
];
export const HOUSE = "#f3e6cd";
/** Pilihan warna lain untuk pemutar yang sedang tampil. */
export const PAINTS = [["Krem", "#f3e6cd"], ["Hijau daun", "#2c7d5d"], ["Koral", "#ef7657"], ["Arang", "#363b43"]];

const linear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const parts = (hex) => [1, 3, 5].map((i) => linear(parseInt(hex.slice(i, i + 2), 16) / 255));
const lab = (hex) => {
  const [r, g, b] = parts(hex), l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0515 * b), m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b), s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b);
  return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.026 * l + 0.7828 * m - 0.8087 * s];
};
export const distance = (a, b) => Math.hypot(...lab(a).map((v, i) => v - lab(b)[i]));
const light = (hex) => { const [r, g, b] = parts(hex); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
/** Warna tulisan yang terbaca di atas sebuah warna. */
export const inkOn = (hex) => (light(hex) > 0.2 ? "#1b2636" : "#fffaf0");

/** Project tanpa `color` mendapat warna yang paling jauh dari warna yang sudah terpakai. Setelah pilihan habis, yang dihindari hanya tetangganya. */
export function projectColors(projects) {
  const valid = (c) => /^#[0-9a-f]{6}$/i.test(c ?? ""), out = projects.map((p) => (valid(p.color) ? p.color.toLowerCase() : null));
  projects.forEach((p, n) => {
    if (out[n]) return;
    const all = out.filter(Boolean), near = [out[n - 1], out[n + 1], out[n - 2], out[n + 2]].filter(Boolean), free = CHOICES.filter((c) => !all.includes(c));
    const far = (c, list) => Math.min(9, ...list.map((o) => distance(c, o)));
    out[n] = (free.length ? free : CHOICES).reduce((a, c) => (far(c, free.length ? all : near) > far(a, free.length ? all : near) ? c : a));
  });
  return out;
}
