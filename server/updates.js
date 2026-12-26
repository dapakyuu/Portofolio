import { check } from "./schema.js";

/**
 * Isi yang disimpan lewat CMS tidak ikut berubah saat deploy. Project yang ditambahkan dari kode dimasukkan lewat sini:
 * tiap butir hanya diterapkan sekali, jadi yang kemudian diubah atau dihapus lewat CMS tidak kembali lagi.
 *   add   id project yang disalin dari isi awal (site.json), diletakkan sesudah project yang mendahuluinya di sana
 *   fill  kolom project yang diisi bila masih kosong
 */
export const UPDATES = [
  {
    id: "2026-12-project-baru",
    add: ["okamoto-job-monitoring-system", "extension-stargazer", "catatan-keuangan", "iot-embedded-system"],
    fill: {
      "bot-discord-stellar": { github: "https://github.com/dapakyuu/bot_stellar" },
      "extension-stellar-youtube-lyrics-finder-romaji": { github: "https://github.com/dapakyuu/Extension_Stellar" },
      "bot-discord-arknights-banner": { github: "https://github.com/dapakyuu/Bot_ArknightsBanner" },
    },
  },
];

function apply({ add = [], fill = {} }, site, seed) {
  for (const id of add) {
    const from = seed.projects.findIndex((p) => p.id === id);
    if (from < 0 || site.projects.some((p) => p.id === id)) continue;
    const before = seed.projects.slice(0, from).map((p) => p.id), at = site.projects.findLastIndex((p) => p.id === before.at(-1));
    site.projects.splice(at < 0 ? site.projects.length : at + 1, 0, seed.projects[from]);
  }
  for (const p of site.projects) for (const [k, v] of Object.entries(fill[p.id] ?? {})) p[k] ||= v;
}

/** Dijalankan saat server menyala. Versi sebelumnya masuk riwayat, jadi bisa dikembalikan lewat CMS. */
export async function applyUpdates(store, updates = UPDATES) {
  const done = await store.applied(), todo = updates.filter((u) => !done.includes(u.id));
  if (!todo.length) return [];
  if (store.published()) { // selama belum ada yang diterbitkan, situs memakai isi awal yang sudah lengkap
    const { rev, content } = await store.read(), seed = await store.seed();
    for (const u of todo) apply(u, content, seed);
    const { value, errors } = check(content);
    if (errors.length) throw new Error(errors.map((e) => `${e.at}: ${e.message}`).join("; "));
    if (!(await store.save(rev, value))) throw new Error("isi berubah saat sedang diperbarui");
  }
  await store.applied([...done, ...todo.map((u) => u.id)]);
  return todo.map((u) => u.id);
}
