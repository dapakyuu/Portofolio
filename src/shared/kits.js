/** Isi kotak ditebak dari judul keahlian; yang tidak dikenal mendapat kotak perkakas. */
const KITS = [["web", /web|front|back/i], ["ai", /machine|learning|\bai\b|data|deep/i], ["seluler", /mobile|android|ios|flutter|aplikasi/i], ["gim", /game|gim|jaringan|network/i]];
export const kitOf = (title) => KITS.find(([, r]) => r.test(title))?.[0] ?? "umum";
