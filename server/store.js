import { createHash, generateKeyPairSync, randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const KEEP = 40, ID = /^\d{13}$/;
/** Kotak masuk dibatasi supaya kiriman iseng tidak memenuhi server. */
const MAIL = 500;
/** Jenis berkas dikenali dari isinya, bukan dari nama atau pengakuan pengirim. */
const KINDS = [
  ["webp", (b) => b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP"],
  ["png", (b) => b.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))],
  ["jpg", (b) => b.subarray(0, 3).equals(Buffer.from("ffd8ff", "hex"))],
  ["pdf", (b) => b.toString("latin1", 0, 5) === "%PDF-"],
];

/**
 * Penyimpanan berupa berkas biasa, jadi mudah dicadangkan:
 *   publik/content/site.json      isi situs yang sedang tayang
 *   publik/assets/unggahan/       gambar dan PDF yang diunggah
 *   riwayat/<waktu>.json          versi-versi sebelumnya
 *   pesan.json                    pesan dari formulir kontak
 *   pembaruan.json                pembaruan dari kode yang sudah diterapkan (updates.js)
 *   kunci                         kunci penanda sesi
 *   dkim                          kunci tanda tangan email
 * Hanya folder publik/ yang boleh dibaca pengunjung.
 */
export function createStore(dir, seedFile) {
  const live = path.join(dir, "publik/content/site.json"), uploads = path.join(dir, "publik/assets/unggahan"), past = path.join(dir, "riwayat"), mail = path.join(dir, "pesan.json"), updates = path.join(dir, "pembaruan.json");
  const revOf = (raw) => createHash("sha256").update(raw).digest("hex").slice(0, 16);
  /** Ditulis ke berkas sementara dulu, supaya pengunjung tidak pernah menerima isi setengah jadi. */
  async function put(file, data, mode = 0o644) {
    await mkdir(path.dirname(file), { recursive: true });
    const temp = `${file}.${randomBytes(4).toString("hex")}.tmp`;
    try {
      await writeFile(temp, data, { mode });
      await rename(temp, file);
    } catch (e) {
      await rm(temp, { force: true });
      throw e;
    }
  }
  let queue = Promise.resolve();
  const inTurn = (job) => (queue = queue.then(job, job));

  const letters = async () => (existsSync(mail) ? JSON.parse(await readFile(mail, "utf8")) : []);
  const saveLetters = (list) => put(mail, JSON.stringify(list), 0o600);

  return {
    uploads, live,
    /** Pesan pengunjung, yang terbaru di depan. */
    mail: () => inTurn(letters),
    /** Bila kotak penuh, pesan tertua yang sudah dibaca diganti. Mengembalikan false bila semuanya belum dibaca. */
    receive: (letter) => inTurn(async () => {
      const list = await letters();
      if (list.length >= MAIL) { const n = list.findLastIndex((x) => x.dibaca); if (n < 0) return false; list.splice(n, 1); }
      await saveLetters([{ id: randomBytes(9).toString("base64url"), waktu: Date.now(), dibaca: false, ...letter }, ...list]);
      return true;
    }),
    mark: (id, read) => inTurn(async () => { const list = await letters(), x = list.find((m) => m.id === id); if (x) { x.dibaca = read; await saveLetters(list); } return list; }),
    /** Mencatat hasil pengiriman pesan ke email (mailer.js). */
    posted: (id, surel) => inTurn(async () => { const list = await letters(), x = list.find((m) => m.id === id); if (x) { x.surel = surel; await saveLetters(list); } }),
    discard: (id) => inTurn(async () => { const list = (await letters()).filter((m) => m.id !== id); await saveLetters(list); return list; }),
    published: () => existsSync(live),
    seed: async () => JSON.parse(await readFile(seedFile, "utf8")),
    /** Daftar pembaruan yang sudah diterapkan; diisi bila `ids` diberikan. */
    applied: (ids) => (ids ? put(updates, JSON.stringify(ids)) : readFile(updates, "utf8").then(JSON.parse, () => [])),
    async read() {
      const raw = await readFile(existsSync(live) ? live : seedFile, "utf8");
      return { rev: revOf(raw), content: JSON.parse(raw) };
    },
    /** Menerbitkan isi baru. Mengembalikan null bila isi sudah diubah dari tempat lain sejak `rev`. */
    save: (rev, content) => inTurn(async () => {
      const old = await readFile(existsSync(live) ? live : seedFile, "utf8");
      if (revOf(old) !== rev) return null;
      const raw = `${JSON.stringify(content, null, 2)}\n`;
      if (raw === old) return rev;
      const names = (await readdir(past).catch(() => [])).sort(), last = Number.parseInt(names.at(-1) ?? "0", 10);
      await put(path.join(past, `${Math.max(Date.now(), last + 1)}.json`), old);
      await put(live, raw);
      for (const name of names.slice(0, Math.max(0, names.length + 1 - KEEP))) await rm(path.join(past, name), { force: true });
      return revOf(raw);
    }),
    async history() {
      const names = (await readdir(past).catch(() => [])).filter((n) => n.endsWith(".json")).sort().reverse();
      return Promise.all(names.map(async (n) => {
        const c = JSON.parse(await readFile(path.join(past, n), "utf8"));
        return { id: n.slice(0, -5), until: Number(n.slice(0, -5)), projects: c.projects.length, last: c.projects.at(-1)?.title ?? "" };
      }));
    },
    async version(id) {
      if (!ID.test(id)) return null;
      return JSON.parse(await readFile(path.join(past, `${id}.json`), "utf8").catch(() => "null"));
    },
    async upload(data, name, allowed) {
      const kind = KINDS.find(([, is]) => is(data))?.[0];
      if (!kind || !allowed.includes(kind)) return null;
      const base = name.replace(/\.[^.]*$/, "").normalize("NFKD").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "berkas";
      const file = `${base}-${createHash("sha256").update(data).digest("hex").slice(0, 8)}.${kind}`;
      await put(path.join(uploads, file), data);
      return `assets/unggahan/${file}`;
    },
    async key() {
      const file = path.join(dir, "kunci");
      const old = await readFile(file).catch(() => null);
      if (old?.length === 32) return old;
      const made = randomBytes(32);
      await put(file, made, 0o600);
      return made;
    },
    dkim: () => inTurn(async () => {
      const file = path.join(dir, "dkim"), old = await readFile(file, "utf8").catch(() => null);
      if (old) return old;
      const made = generateKeyPairSync("rsa", { modulusLength: 2048 }).privateKey.export({ type: "pkcs8", format: "pem" });
      await put(file, made, 0o600);
      return made;
    }),
  };
}
