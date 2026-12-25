/** Menyambung potongan selama masih muat dalam satu kartu. */
const pack = (list, most) => list.reduce((out, s) => {
  if (out.length && out.at(-1).length + s.length < most) out[out.length - 1] += ` ${s}`; else out.push(s);
  return out;
}, []);
/** Memecah paragraf menjadi kartu-kartu pendek di batas kalimat; kalimat yang terlalu panjang dipecah di batas kata. */
export const bits = (text, most = 240) => pack(text.replace(/([.!?])\s+(?=[A-Z"“])/g, "$1\n").split("\n").flatMap((s) => (s.length > most * 1.3 ? pack(s.split(/\s+/), most) : s)).filter((s) => s.trim()), most);
/** Nama pendek project: bagian judul sebelum tanda pisah. */
export const brief = (title) => title.split(" — ")[0];
