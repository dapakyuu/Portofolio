import { check } from "./schema.js";

/**
 * Isi yang disimpan lewat CMS tidak ikut berubah saat deploy. Project yang ditambahkan dari kode dimasukkan lewat sini:
 * tiap butir hanya diterapkan sekali, jadi yang kemudian diubah atau dihapus lewat CMS tidak kembali lagi.
 *   add   id project yang disalin dari isi awal (site.json), diletakkan sesudah project terdekat yang mendahuluinya di sana
 *   fill  kolom project yang diisi bila masih kosong
 *   renew kolom project beserta isi lamanya: diganti dengan isi awal yang baru hanya bila isinya masih yang lama
 *   split id keahlian lama dan id penggantinya di isi awal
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
  {
    id: "2026-12-enam-keahlian",
    add: ["deteksi-rambu-dilarang-parkir", "prediksi-nilai-air-bersih"],
    renew: {
      "iot-embedded-system": {
        description: "Kumpulan 22 program ESP32: bel pintu berkamera yang kuncinya dibuka lewat Telegram, deteksi suhu, lampu otomatis dari sensor cahaya, pemantauan sensor lewat MQTT, sampai multitask dengan FreeRTOS.",
        image: "assets/projects/iot.webp",
        tech: ["C++", "PlatformIO", "FreeRTOS", "MQTT"],
      },
    },
    split: { "game-jaringan": ["game-development", "jaringan-komputer", "iot-dan-embedded"] },
  },
  { id: "2026-12-ai-hub", add: ["ai-hub"] },
];

function apply({ add = [], fill = {}, renew = {}, split = {} }, site, seed) {
  for (const id of add) {
    const from = seed.projects.findIndex((p) => p.id === id);
    if (from < 0 || site.projects.some((p) => p.id === id)) continue;
    const before = seed.projects.slice(0, from).map((p) => p.id), last = before.findLast((b) => site.projects.some((p) => p.id === b));
    site.projects.splice(last ? site.projects.findIndex((p) => p.id === last) + 1 : 0, 0, seed.projects[from]);
  }
  for (const p of site.projects) for (const [k, v] of Object.entries(fill[p.id] ?? {})) p[k] ||= v;
  for (const p of site.projects) for (const [k, old] of Object.entries(renew[p.id] ?? {})) {
    const now = seed.projects.find((q) => q.id === p.id)?.[k];
    if (now && JSON.stringify(p[k]) === JSON.stringify(old)) p[k] = now;
  }
  for (const [old, ids] of Object.entries(split)) {
    const at = site.skills.findIndex((s) => s.id === old);
    if (at >= 0) site.skills.splice(at, 1, ...seed.skills.filter((s) => ids.includes(s.id) && !site.skills.some((q) => q.id === s.id)));
  }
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
