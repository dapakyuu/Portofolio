import { createHmac, timingSafeEqual } from "node:crypto";
import { createReadStream, existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { isHash, verifyPassword } from "./password.js";
import { check } from "./schema.js";
import { songsFrom } from "./songs.js";
import { createStore } from "./store.js";

const COOKIE = "cms", HOURS = 12, TRIES = 5, WINDOW = 15 * 60e3, LETTERS = 5, HOUR = 3600e3;
const LIMIT = { login: 4096, letter: 32 * 1024, json: 2 * 2 ** 20, image: 8 * 2 ** 20, pdf: 10 * 2 ** 20 };
const MIME = { ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".pdf": "application/pdf" };

class Refuse extends Error {
  constructor(status, message, extra) {
    super(message);
    Object.assign(this, { status, extra });
  }
}

/**
 * API untuk halaman /admin. Bentuknya middleware (req, res, next), jadi dipakai server produksi (index.js) dan `npm run dev`.
 * mailer: penerus pesan ke email (mailer.js); tanpa ini pesan hanya masuk dashboard.
 * serveFiles: ikut menyajikan isi situs dan unggahan. Di produksi tugas itu milik Nginx.
 */
export function createCms({ dir, seed, passwordHash, secure = true, serveFiles = false, now = Date.now, ask = fetch, store = createStore(dir, seed), mailer = null }) {
  const failures = new Map(), senders = new Map();
  let checking = 0;
  /** Dibaca tiap kali supaya sandi yang baru dibuat di komputer lokal langsung berlaku. */
  const hash = () => {
    if (passwordHash) return isHash(passwordHash) ? passwordHash : null;
    const file = path.join(dir, "sandi"), v = existsSync(file) ? readFileSync(file, "utf8").trim() : "";
    return isHash(v) ? v : null;
  };
  /** Tanda tangan ikut memakai hash sandi: mengganti sandi langsung mengakhiri semua sesi lama. */
  const sign = async (until) => createHmac("sha256", await store.key()).update(`${until}.${hash()}`).digest("base64url");
  async function signedIn(req) {
    const [until, mark] = (req.headers.cookie ?? "").split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1).split(".") ?? [];
    if (!hash() || !mark || !/^\d+$/.test(until) || Number(until) < now()) return false;
    const a = Buffer.from(mark), b = Buffer.from(await sign(until));
    return a.length === b.length && timingSafeEqual(a, b);
  }
  const cookie = (value, age) => `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}${secure ? "; Secure" : ""}`;

  const tooBig = (limit) => (limit < 2 ** 20 ? "Kiriman terlalu besar." : `Berkas terlalu besar, maksimal ${limit / 2 ** 20} MB.`);
  async function body(req, limit) {
    if (Number(req.headers["content-length"] ?? 0) > limit) throw new Refuse(413, tooBig(limit));
    const parts = [];
    let size = 0;
    for await (const part of req) {
      size += part.length;
      if (size > limit) throw new Refuse(413, tooBig(limit));
      parts.push(part);
    }
    return Buffer.concat(parts);
  }
  async function json(req, limit = LIMIT.json) {
    try {
      return JSON.parse((await body(req, limit)).toString("utf8")) ?? {};
    } catch (e) {
      throw e instanceof Refuse ? e : new Refuse(400, "Kiriman tidak bisa dibaca.");
    }
  }

  async function signIn(req, res) {
    const known = hash();
    if (!known) throw new Refuse(503, "Sandi admin belum dibuat.");
    const who = req.headers["x-real-ip"] ?? req.socket.remoteAddress, t = now();
    const guard = () => {
      for (const [k, v] of failures) if (v.until < t) failures.delete(k);
      const seen = failures.get(who);
      if (seen?.count >= TRIES) throw new Refuse(429, `Terlalu banyak percobaan. Coba lagi ${Math.ceil((seen.until - t) / 60e3)} menit lagi.`);
    };
    guard();
    const { sandi } = await json(req, LIMIT.login);
    guard(); // diperiksa lagi: permintaan lain bisa mendahului selagi kiriman ini dibaca
    if (checking >= 4) throw new Refuse(429, "Server sedang sibuk. Coba lagi sebentar.");
    // dihitung sebagai gagal lebih dulu, supaya percobaan serentak tidak lolos dari batas
    failures.set(who, { count: (failures.get(who)?.count ?? 0) + 1, until: t + WINDOW });
    checking++;
    try {
      if (typeof sandi !== "string" || sandi.length > 200 || !(await verifyPassword(sandi, known))) throw new Refuse(401, "Sandi salah.");
    } finally {
      checking--;
    }
    failures.delete(who);
    const until = t + HOURS * 3600e3;
    res.setHeader("Set-Cookie", cookie(`${until}.${await sign(until)}`, HOURS * 3600));
    return { masuk: true };
  }

  /** Pesan dari formulir kontak. Satu-satunya kiriman yang diterima tanpa masuk, jadi jumlahnya dibatasi per pengunjung. */
  async function receive(req) {
    const who = req.headers["x-real-ip"] ?? req.socket.remoteAddress, t = now();
    for (const [k, v] of senders) if (v.until < t) senders.delete(k);
    const seen = senders.get(who) ?? { count: 0, until: t + HOUR };
    if (seen.count >= LETTERS) throw new Refuse(429, "Terlalu banyak pesan dikirim. Coba lagi satu jam lagi.");
    senders.set(who, seen); seen.count++;
    const data = await json(req, LIMIT.letter), clean = (v, most) => (typeof v === "string" ? v.trim().slice(0, most) : "");
    if (clean(data.situs, 200)) return { terkirim: true }; // kolom tersembunyi terisi: robot
    const letter = { nama: clean(data.nama, 120), email: clean(data.email, 160), telepon: clean(data.telepon, 40), pesan: clean(data.pesan, 5000) };
    if (!letter.nama || !letter.pesan || !/^[^\s@]+@[^\s@]+$/.test(letter.email)) { seen.count--; throw new Refuse(422, "Nama, email, dan pesan wajib diisi dengan benar."); }
    if (mailer) letter.surel = { coba: 0, lagi: t };
    if (!(await store.receive(letter))) throw new Refuse(503, "Kotak pesan sedang penuh.");
    mailer?.run().catch((e) => console.error(e)); // tidak ditunggu: pesannya sudah aman tersimpan
    return { terkirim: true };
  }

  const ROUTES = {
    "GET /api/pesan": () => store.mail(),
    "PUT /api/pesan": async (req) => { const { id, dibaca } = await json(req, LIMIT.login); return store.mark(id, dibaca === true); },
    "DELETE /api/pesan": (req, res, url) => store.discard(url.searchParams.get("id")),
    "GET /api/lagu": async (req, res, url) => {
      try {
        return { songs: await songsFrom(url.searchParams.get("url") ?? "", ask) };
      } catch (e) {
        throw e.known ? new Refuse(422, e.message) : e;
      }
    },
    "GET /api/konten": () => store.read(),
    "PUT /api/konten": async (req) => {
      const { rev, content } = await json(req), { value, errors } = check(content);
      if (errors.length) throw new Refuse(422, "Ada isian yang perlu diperbaiki.", { errors });
      const next = await store.save(rev, value);
      if (!next) throw new Refuse(409, "Isi situs sudah diubah dari jendela lain.");
      return { rev: next, content: value };
    },
    "POST /api/berkas": async (req, res, url) => {
      const pdf = url.searchParams.get("jenis") === "pdf", data = await body(req, pdf ? LIMIT.pdf : LIMIT.image);
      const saved = await store.upload(data, url.searchParams.get("nama") ?? "", pdf ? ["pdf"] : ["webp", "png", "jpg"]);
      if (!saved) throw new Refuse(415, pdf ? "Berkas ini bukan PDF." : "Gambar harus WebP, PNG, atau JPG.");
      return { path: saved };
    },
    "GET /api/riwayat": () => store.history(),
    "GET /api/versi": async (req, res, url) => {
      const content = await store.version(url.searchParams.get("id") ?? "");
      if (!content) throw new Refuse(404, "Versi itu sudah tidak ada.");
      return { content };
    },
    "POST /api/keluar": (req, res) => {
      res.setHeader("Set-Cookie", cookie("", 0));
      return { masuk: false };
    },
  };

  async function api(req, res, url) {
    const route = `${req.method} ${url.pathname}`;
    if (route === "GET /api/sehat") return { ok: true };
    if (route === "GET /api/surel") return mailer ? mailer.status() : { aktif: false };
    // Formulir di situs lain tidak bisa memasang header ini, jadi tidak bisa menitip perintah memakai sesi admin.
    if (req.method !== "GET" && req.headers["x-cms"] !== "1") throw new Refuse(403, "Permintaan ditolak.");
    if (route === "GET /api/sesi") return { masuk: await signedIn(req), siap: !!hash() };
    if (route === "POST /api/masuk") return signIn(req, res);
    if (route === "POST /api/pesan") return receive(req);
    if (!(await signedIn(req))) throw new Refuse(401, "Sesi sudah berakhir. Masuk lagi untuk melanjutkan.");
    if (!Object.hasOwn(ROUTES, route)) throw new Refuse(404, "Alamat tidak ditemukan.");
    return ROUTES[route](req, res, url);
  }

  /** Tugas Nginx saat pengembangan: isi situs dan unggahan diambil dari folder CMS bila sudah ada. */
  function file(url, res) {
    const name = url.pathname === "/content/site.json" ? store.live : /^\/assets\/unggahan\/[\w-]+\.\w+$/.test(url.pathname) ? path.join(store.uploads, path.basename(url.pathname)) : null;
    if (!name || !existsSync(name)) return false;
    res.writeHead(200, { "Content-Type": MIME[path.extname(name)] ?? "application/json", "Cache-Control": "no-cache", "X-Content-Type-Options": "nosniff" });
    createReadStream(name).pipe(res);
    return true;
  }

  return async function cms(req, res, next) {
    let url;
    try {
      url = new URL(req.url, "http://cms");
    } catch {
      res.writeHead(400).end();
      return;
    }
    if (serveFiles && req.method === "GET" && file(url, res)) return;
    if (!url.pathname.startsWith("/api/")) return next();
    let status = 200, data;
    try {
      data = await api(req, res, url);
    } catch (e) {
      if (!(e instanceof Refuse)) console.error(e);
      status = e instanceof Refuse ? e.status : 500;
      data = { message: e instanceof Refuse ? e.message : "Server CMS mengalami masalah. Coba lagi sebentar.", ...e.extra };
    }
    if (status === 413) res.setHeader("Connection", "close");
    res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" });
    res.end(JSON.stringify(data));
  };
}
