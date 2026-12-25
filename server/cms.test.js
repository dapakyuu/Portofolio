import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, describe, test } from "node:test";
import { createCms } from "./app.js";
import { hashPassword } from "./password.js";
import { check, slugOf } from "./schema.js";

const seed = "public/content/site.json", site = () => JSON.parse(readFileSync(seed, "utf8")), SANDI = "sandi-khusus-uji";
const PNG = Buffer.concat([Buffer.from("89504e470d0a1a0a", "hex"), Buffer.alloc(40)]);

describe("skema", () => {
  const fails = (edit) => { const s = site(); edit(s); return check(s).errors.map((e) => e.at); };
  test("isi sekarang lolos tanpa berubah", () => {
    const r = check(site());
    assert.deepEqual(r.errors, []);
    assert.deepEqual(r.value, site());
  });
  test("kolom wajib, tautan, gambar, dan warna diperiksa", () => {
    assert.deepEqual(fails((s) => { s.projects[0].title = " "; }), ["projects.0.title"]);
    assert.deepEqual(fails((s) => { s.projects[1].demo = "javascript:alert(1)"; }), ["projects.1.demo"]);
    assert.deepEqual(fails((s) => { s.links[0].href = "data:text/html,x"; }), ["links.0.href"]);
    assert.deepEqual(fails((s) => { s.projects[0].image = "assets/../../rahasia.png"; }), ["projects.0.image"]);
    assert.deepEqual(fails((s) => { s.projects[0].image = "https://lain.example/a.png"; }), ["projects.0.image"]);
    assert.deepEqual(fails((s) => { s.projects[0].color = "merah"; }), ["projects.0.color"]);
    assert.deepEqual(fails((s) => { delete s.profile; }), ["profile"]);
    assert.deepEqual(fails((s) => { s.projects = "x"; }), ["projects"]);
  });
  test("id kembar dan id milik bagian halaman ditolak", () => {
    assert.deepEqual(fails((s) => { s.projects[1].id = s.projects[0].id; }), ["projects.1"]);
    assert.deepEqual(fails((s) => { s.projects[0].id = "kontak"; }), ["projects.0"]);
  });
  test("kota tidak boleh kosong, kolom asing dibuang", () => {
    assert.deepEqual(fails((s) => { s.projects.forEach((p) => { p.kota = false; }); }), ["projects"]);
    assert.deepEqual(fails((s) => { s.projects = []; }), ["projects"]);
    const s = site();
    s.projects[0].asing = 1;
    assert.equal("asing" in check(s).value.projects[0], false);
  });
  test("isi lama tanpa riwayat hidup tetap sah", () => {
    const s = site();
    delete s.timeline;
    delete s.sections.timeline;
    const r = check(s);
    assert.deepEqual(r.errors, []);
    assert.equal(r.value.sections.timeline.title, "Riwayat hidup");
  });
  test("tanggal dan jenis riwayat hidup diperiksa", () => {
    const at = (edit) => fails((s) => edit(s.timeline[2]));
    assert.deepEqual(at((e) => { e.start = "2025-13"; }), ["timeline.2.start"]);
    assert.deepEqual(at((e) => { delete e.start; }), ["timeline.2.start"]);
    assert.deepEqual(at((e) => { e.end = "2024-12"; }), ["timeline.2.end"]);
    assert.deepEqual(at((e) => { e.end = "2025"; }), []);
    assert.deepEqual(at((e) => { delete e.end; }), []);
    assert.deepEqual(at((e) => { e.kind = "toString"; }), ["timeline.2.kind"]);
    assert.deepEqual(at((e) => { e.kind = ["pencapaian"]; }), ["timeline.2.kind"]);
  });
  test("id dibuat dari judul", () => {
    assert.equal(slugOf("Kasir — Toko Bu Ani"), "kasir-toko-bu-ani");
    assert.equal(slugOf("Kasir", ["kasir", "kasir-2"]), "kasir-3");
    assert.equal(slugOf("Kontak"), "kontak-2");
    assert.equal(slugOf("日本"), "baru");
  });
});

describe("API", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "cms-"));
  let server, base, session = "", clock = Date.now();
  const call = async (method, url, body, o = {}) => {
    const raw = Buffer.isBuffer(body), res = await fetch(base + url, { method, body: body === undefined || raw ? body : JSON.stringify(body), headers: { "X-CMS": "1", "X-Real-IP": "1.1.1.1", Cookie: session, ...o } });
    return { status: res.status, cookie: res.headers.get("set-cookie"), data: await res.json().catch(() => null) };
  };
  before(async () => {
    const cms = createCms({ dir, seed, passwordHash: await hashPassword(SANDI), serveFiles: true, now: () => clock });
    server = createServer((q, s) => cms(q, s, () => s.writeHead(404).end("{}")));
    await new Promise((r) => server.listen(0, "127.0.0.1", r));
    base = `http://127.0.0.1:${server.address().port}`;
  });
  after(() => { server.close(); rmSync(dir, { recursive: true, force: true }); });

  test("tanpa sesi semuanya ditolak", async () => {
    for (const [m, u] of [["GET", "/api/konten"], ["PUT", "/api/konten"], ["POST", "/api/berkas"], ["GET", "/api/riwayat"], ["GET", "/api/versi?id=1"], ["GET", "/api/apa-saja"]]) assert.equal((await call(m, u, m === "GET" ? undefined : {})).status, 401, u);
    assert.deepEqual((await call("GET", "/api/sesi")).data, { masuk: false, siap: true });
    assert.equal((await call("GET", "/api/konten", undefined, { Cookie: `cms=${clock + 1e6}.palsu` })).status, 401);
  });
  test("percobaan sandi dibatasi per pengunjung, juga bila serentak", async () => {
    const all = await Promise.all(Array.from({ length: 9 }, () => call("POST", "/api/masuk", { sandi: "salah" }, { "X-Real-IP": "9.9.9.9" })));
    assert.ok(all.filter((r) => r.status === 401).length <= 5);
    assert.ok(all.every((r) => [401, 429].includes(r.status)));
    for (let i = 0; i < 5; i++) await call("POST", "/api/masuk", { sandi: "salah" }, { "X-Real-IP": "9.9.9.9" });
    assert.equal((await call("POST", "/api/masuk", { sandi: SANDI }, { "X-Real-IP": "9.9.9.9" })).status, 429);
  });
  test("kiriman besar sebelum masuk ditolak", async () => {
    assert.equal((await call("POST", "/api/masuk", { sandi: "x".repeat(9000) }, { "X-Real-IP": "8.8.8.8" })).status, 413);
  });
  test("masuk memberi cookie yang terlindung", async () => {
    assert.equal((await call("POST", "/api/masuk", { sandi: SANDI }, { "X-CMS": "" })).status, 403);
    const r = await call("POST", "/api/masuk", { sandi: SANDI });
    assert.equal(r.status, 200);
    for (const word of ["HttpOnly", "SameSite=Strict", "Secure"]) assert.match(r.cookie, new RegExp(word));
    session = r.cookie.split(";")[0];
    assert.equal((await call("GET", "/api/sesi")).data.masuk, true);
  });
  test("menerbitkan, menolak versi basi, dan menyimpan riwayat", async () => {
    const { rev, content } = (await call("GET", "/api/konten")).data, before = content.projects[0].title;
    content.projects[0].title = "Judul baru";
    const saved = await call("PUT", "/api/konten", { rev, content });
    assert.equal(saved.status, 200);
    assert.equal((await (await fetch(`${base}/content/site.json`)).json()).projects[0].title, "Judul baru");
    assert.equal((await call("PUT", "/api/konten", { rev, content })).status, 409);
    const past = (await call("GET", "/api/riwayat")).data;
    assert.equal(past.length, 1);
    assert.equal((await call("GET", `/api/versi?id=${past[0].id}`)).data.content.projects[0].title, before);
    assert.equal((await call("GET", "/api/versi?id=../kunci")).status, 404);
    content.projects[0].title = "";
    const wrong = await call("PUT", "/api/konten", { rev: saved.data.rev, content });
    assert.equal(wrong.status, 422);
    assert.equal(wrong.data.errors[0].at, "projects.0.title");
  });
  test("riwayat dibatasi 40 versi", async () => {
    let { rev, content } = (await call("GET", "/api/konten")).data;
    for (let i = 0; i < 45; i++) { content.projects[0].title = `Judul ${i}`; ({ rev } = (await call("PUT", "/api/konten", { rev, content })).data); }
    assert.equal(readdirSync(path.join(dir, "riwayat")).length, 40);
  });
  test("unggahan dikenali dari isinya", async () => {
    const ok = await call("POST", `/api/berkas?nama=${encodeURIComponent("../../Layar Utama.exe")}`, PNG);
    assert.match(ok.data.path, /^assets\/unggahan\/Layar-Utama-[0-9a-f]{8}\.png$/);
    const got = await fetch(`${base}/${ok.data.path}`);
    assert.equal(got.headers.get("content-type"), "image/png");
    assert.equal((await call("POST", "/api/berkas?nama=a.png", Buffer.from("<svg onload=alert(1)>"))).status, 415);
    assert.equal((await call("POST", "/api/berkas?nama=a.pdf", Buffer.from("%PDF-1.7 x"))).status, 415);
    assert.match((await call("POST", "/api/berkas?jenis=pdf&nama=CV.pdf", Buffer.from("%PDF-1.7 x"))).data.path, /\.pdf$/);
    assert.equal((await call("POST", "/api/berkas?nama=a.png", Buffer.concat([PNG, Buffer.alloc(9 * 2 ** 20)])).catch(() => ({ status: 413 }))).status, 413);
  });
  test("sesi berakhir setelah 12 jam dan berkas rahasia tidak tersaji", async () => {
    for (const u of ["/kunci", "/riwayat/", "/assets/unggahan/..%2f..%2f..%2fkunci"]) assert.equal((await fetch(base + u)).status, 404);
    clock += 13 * 3600e3;
    assert.equal((await call("GET", "/api/konten")).status, 401);
  });
});
