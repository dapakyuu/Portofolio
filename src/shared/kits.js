/** Model di kotak keahlian: pilihan dari CMS, atau ditebak dari judulnya. Yang tidak dikenal mendapat kotak perkakas. */
const KITS = [["web", /web|front|back/i], ["ai", /machine|learning|\bai\b|data|deep/i], ["seluler", /mobile|android|ios|flutter|aplikasi/i], ["gim", /game|gim|jaringan|network/i]];
export const guess = (title = "") => KITS.find(([, r]) => r.test(title))?.[0] ?? "umum";
export const kitOf = (skill) => (["web", "ai", "seluler", "gim", "umum"].includes(skill.kit) ? skill.kit : guess(skill.title));
