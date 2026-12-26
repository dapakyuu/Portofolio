/** Model di kotak keahlian: pilihan dari CMS, atau ditebak dari judulnya. Urutannya penting: yang pertama cocok dipakai.
 *  Nama modelnya sama dengan KITS di server/schema.js. Yang tidak dikenal mendapat kotak perkakas. */
const GAME = /\bgames?\b|\bgim\b|godot|unity|unreal/i, NET = /jaringan|network|mikrotik|cisco|router/i;
const KITS = [
  ["kantor", /office|kantoran|\bword\b|excel|power ?point|spreadsheet|administrasi(?! (?:jaringan|server|sistem|basis data|database))/i],
  ["iot", /\biot\b|internet of things|mikrokontrol|microcontrol|arduino|\besp ?\d|raspberry|embedded|sensor|elektronika/i],
  ["keamanan", /keamanan|security|siber|cyber|kriptografi|enkripsi|pentest/i],
  ["gim", { test: (s) => GAME.test(s) && NET.test(s) }],
  ["web", /web|front|back|wordpress/i],
  ["ai", /machine|learning|\bai\b|deep|kecerdasan buatan|data scien/i],
  ["konsol", GAME],
  ["jaringan", NET],
  ["basisdata", /database|basis data|\w*sql\b|mongo/i],
  ["grafik", /\bdata\b|analisis|analytic|statisti|visualisasi|tableau|power ?bi/i],
  ["bot", /\bbot|robot|otomasi|automation/i],
  ["awan", /cloud|devops|docker|kubernetes|server|deploy|linux/i],
  ["desain", /desain|design|figma|\bui\b|\bux\b|ilustra/i],
  ["video", /video|foto|photo|multimedia|editing|animasi|film/i],
  ["seluler", /mobile|android|\bios\b|flutter|aplikasi/i],
];
export const NAMES = [...KITS.map(([k]) => k), "umum"];
export const guess = (title = "") => KITS.find(([, r]) => r.test(title))?.[0] ?? "umum";
export const kitOf = (skill) => (NAMES.includes(skill.kit) ? skill.kit : guess(skill.title));
/** Alamat gambar 2D kota dan sebuah model; __ART__ diisi vite.config.js. */
export const townArt = (name = "kota") => `assets/ringan/${name}.webp?v=${__ART__}`;
export const artOf = (kit) => `assets/ringan/keahlian-${kit}.webp?v=${__ART__}`;
