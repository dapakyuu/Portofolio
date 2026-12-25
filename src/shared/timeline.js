/** Riwayat hidup: satu daftar berisi tiga jenis kejadian. Urutannya selalu dihitung dari tanggal, bukan dari urutan pengisian. */
export const KINDS = {
  pendidikan: { name: "Pendidikan", color: "#6fb4ee" },
  pekerjaan: { name: "Pekerjaan", color: "#f58a6c" },
  pencapaian: { name: "Pencapaian", color: "#f8c440" },
};
export const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

/** Tanggal berbentuk "2025" atau "2025-08". Tahun tanpa bulan dianggap awal tahun itu. */
export const byDate = (a, b) => (a.start ?? "9999").localeCompare(b.start ?? "9999") || (a.end ?? "9999").localeCompare(b.end ?? "9999");
export const inOrder = (list = []) => [...list].sort(byDate);

const say = (d, short) => { const [y, m] = d.split("-"); return m ? `${short ? MONTHS[m - 1].slice(0, 3) : MONTHS[m - 1]} ${y}` : y; };
/** Masa berlangsungnya, misalnya "Feb – Jun 2025" atau "2024 – sekarang". */
export function period({ kind, start, end }) {
  if (!start) return "";
  if (kind === "pencapaian") return say(start);
  if (!end) return `${say(start, true)} – sekarang`;
  if (start === end) return say(start);
  const [y0, m0] = start.split("-"), [y1, m1] = end.split("-");
  return m0 && m1 && y0 === y1 ? `${MONTHS[m0 - 1].slice(0, 3)} – ${say(end, true)}` : `${say(start, true)} – ${say(end, true)}`;
}
/** Tulisan papan stasiun. */
export const when = ({ start }) => (start ? say(start, true) : "");
