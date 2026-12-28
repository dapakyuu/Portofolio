import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, describe, test } from "node:test";
import { createCms } from "./app.js";
import { letterMail } from "./letter.js";
import { createMailer } from "./mailer.js";
import { hashPassword } from "./password.js";
import { check, KITS, slugOf } from "./schema.js";
import { readLink, songsFrom, tidy } from "./songs.js";
import { createStore } from "./store.js";
import { applyUpdates, UPDATES } from "./updates.js";
import { guess, NAMES } from "../src/shared/kits.js";

const seed = "public/content/site.json", site = () => JSON.parse(readFileSync(seed, "utf8")), SANDI = "sandi-khusus-uji";
const PNG = Buffer.concat([Buffer.from("89504e470d0a1a0a", "hex"), Buffer.alloc(40)]);

describe("skema", () => {
  test("tiap model keahlian punya nama, tebakan, dan gambar", () => {
    const names = Object.keys(KITS).sort(), art = readdirSync("public/assets/ringan").flatMap((f) => f.match(/^keahlian-(.+)\.webp$/)?.[1] ?? []).sort();
    assert.deepEqual([...NAMES].sort(), names);
    assert.deepEqual(art, names);
    const want = { "Web Development": "web", "Machine Learning & AI": "ai", "Mobile App Development": "seluler", "Game & Jaringan": "gim", "Game Development": "konsol", "Jaringan Komputer": "jaringan", "IoT & Mikrokontroler": "iot", "Microsoft Office": "kantor", "UI/UX Design": "desain", Memasak: "umum" };
    for (const [title, kit] of Object.entries(want)) assert.equal(guess(title), kit, title);
  });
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
    assert.equal(r.value.sections.timeline.title, "Riwayat Hidup");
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
  test("lagu dan model keahlian diperiksa, isi lama tanpa keduanya tetap sah", () => {
    const lagu = { id: "a", title: "Judul", artist: "Artis", url: "https://youtu.be/dQw4w9WgXcQ" }, s = site();
    delete s.music;
    assert.deepEqual(check(s).value.music, []);
    assert.deepEqual(fails((x) => { x.music = [lagu]; }), []);
    for (const url of ["https://youtube.com.palsu.example/watch?v=dQw4w9WgXcQ", "javascript:alert(1)", "https://www.youtube.com/playlist?list=PLFgquLnL59alCl_2TQvOiD5Vgm1hCaGSI"]) assert.deepEqual(fails((x) => { x.music = [{ ...lagu, url }]; }), ["music.0.url"], url);
    assert.deepEqual(fails((x) => { x.music = [{ ...lagu, artist: "" }]; }), ["music.0.artist"]);
    assert.deepEqual(fails((x) => { x.skills[0].kit = "ai"; }), []);
    assert.deepEqual(fails((x) => { x.skills[0].kit = "toString"; }), ["skills.0.kit"]);
  });
  test("id dibuat dari judul", () => {
    assert.equal(slugOf("Kasir — Toko Bu Ani"), "kasir-toko-bu-ani");
    assert.equal(slugOf("Kasir", ["kasir", "kasir-2"]), "kasir-3");
    assert.equal(slugOf("Kontak"), "kontak-2");
    assert.equal(slugOf("日本"), "baru");
  });
});

describe("lagu", () => {
  test("tautan dikenali dari semua bentuknya", () => {
    const yt = (u) => readLink(u)?.id;
    for (const u of ["https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=RDx", "https://music.youtube.com/watch?v=dQw4w9WgXcQ&si=a", "https://youtu.be/dQw4w9WgXcQ?t=3", "https://m.youtube.com/shorts/dQw4w9WgXcQ"]) assert.equal(yt(u), "dQw4w9WgXcQ", u);
    assert.equal(readLink("https://open.spotify.com/intl-id/track/4cOdK2wGLETKBW3PvgPWqT?si=1").kind, "lagu");
    assert.equal(readLink("https://open.spotify.com/album/4cOdK2wGLETKBW3PvgPWqT").kind, "daftar");
    for (const u of ["", "bukan tautan", "https://169.254.169.254/watch?v=dQw4w9WgXcQ", "https://open.spotify.com/artist/4cOdK2wGLETKBW3PvgPWqT", "https://youtu.be/../../x"]) assert.equal(readLink(u), null, u);
  });
  test("judul video dirapikan", () => {
    assert.deepEqual(tidy("Rick Astley - Never Gonna Give You Up (Official Video) (4K Remaster)", "Rick Astley"), { title: "Never Gonna Give You Up", artist: "Rick Astley" });
    assert.deepEqual(tidy("Anti-Hero", "Taylor Swift - Topic"), { title: "Anti-Hero", artist: "Taylor Swift" });
    assert.deepEqual(tidy("(Official Video)", "X"), { title: "(Official Video)", artist: "X" });
  });
  test("playlist memakai umpan resmi bila halamannya tidak terbaca, dan kegagalan dijelaskan", async () => {
    const reply = (map) => async (u) => { const hit = Object.entries(map).find(([k]) => u.includes(k)); return new Response(hit?.[1][1] ?? "", { status: hit?.[1][0] ?? 404 }); };
    const feed = "<feed><entry><yt:videoId>dQw4w9WgXcQ</yt:videoId><title>A &amp; B - C</title><author><name>A</name></author></entry></feed>";
    assert.deepEqual(await songsFrom("https://www.youtube.com/playlist?list=PLFgquLnL59alCl_2TQvOiD5Vgm1hCaGSI", reply({ "/playlist": [200, "<html>"], "/feeds/": [200, feed] })), [{ url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", title: "C", artist: "A & B" }]);
    await assert.rejects(songsFrom("https://youtu.be/dQw4w9WgXcQ", reply({ oembed: [401, ""] })), /tidak mengizinkannya/);
    await assert.rejects(songsFrom("https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT", async () => { throw new Error("putus"); }), /tidak bisa dihubungi/);
  });
});

describe("pembaruan dari kode", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "cms-")), baru = UPDATES.flatMap((u) => u.add), isi = UPDATES[0].fill;
  after(() => rmSync(dir, { recursive: true, force: true }));
  test("project baru masuk sekali di tempatnya, isi lain tetap, dan versi lama tersimpan", async () => {
    const store = createStore(dir, seed), lama = site();
    lama.projects = lama.projects.filter((p) => !baru.includes(p.id));
    for (const [id, kolom] of Object.entries(isi)) for (const k of Object.keys(kolom)) delete lama.projects.find((p) => p.id === id)[k];
    lama.projects[0].title = "Judul dari CMS";
    assert.ok(await store.save((await store.read()).rev, lama));
    assert.deepEqual(await applyUpdates(store), UPDATES.map((u) => u.id));
    const { rev, content } = await store.read(), want = site();
    want.projects[0].title = "Judul dari CMS";
    assert.deepEqual(content, want);
    assert.equal(readdirSync(path.join(dir, "riwayat")).length, 2); // isi awal dan isi sebelum pembaruan
    content.projects = content.projects.filter((p) => p.id !== baru[0]); // dihapus lewat CMS: tidak boleh muncul lagi
    await store.save(rev, content);
    assert.deepEqual(await applyUpdates(store), []);
    assert.deepEqual((await store.read()).content, content);
  });
  test("keahlian dipecah di tempatnya, dan kolom yang sudah diubah lewat CMS tidak ditimpa", async () => {
    const store = createStore(path.join(dir, "pecah"), seed), { renew, split } = UPDATES[1], id = "iot-embedded-system", lama = site(), want = site();
    lama.skills = [...lama.skills.filter((s) => !split["game-jaringan"].includes(s.id)), { id: "game-jaringan", title: "Game & Jaringan", description: "Lama", tools: [] }];
    Object.assign(lama.projects.find((p) => p.id === id), renew[id], { description: "Uraian dari CMS" });
    want.projects.find((p) => p.id === id).description = "Uraian dari CMS";
    assert.ok(await store.save((await store.read()).rev, lama));
    await applyUpdates(store);
    assert.deepEqual((await store.read()).content, want);
  });
  test("situs yang belum pernah menerbitkan tetap memakai isi awal", async () => {
    const kosong = path.join(dir, "kosong"), store = createStore(kosong, seed);
    await applyUpdates(store);
    assert.equal(store.published(), false);
    assert.deepEqual((await store.read()).content, site());
    assert.deepEqual(await applyUpdates(store), []);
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
    for (const [m, u] of [["GET", "/api/konten"], ["PUT", "/api/konten"], ["POST", "/api/berkas"], ["GET", "/api/riwayat"], ["GET", "/api/versi?id=1"], ["GET", "/api/apa-saja"], ["GET", "/api/pesan"], ["PUT", "/api/pesan"], ["DELETE", "/api/pesan?id=x"], ["GET", "/api/lagu?url=x"]]) assert.equal((await call(m, u, m === "GET" ? undefined : {})).status, 401, u);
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
  test("pesan pengunjung masuk ke dashboard dan dibatasi", async () => {
    const isi = { nama: " Rani ", email: "rani@example.com", telepon: "0812", pesan: "Halo <b>" }, kirim = (body, ip = "7.7.7.7", o = {}) => call("POST", "/api/pesan", body, { Cookie: "", "X-Real-IP": ip, ...o });
    assert.equal((await kirim(isi, "7.7.7.7", { "X-CMS": "" })).status, 403);
    assert.equal((await kirim({ ...isi, email: "bukan" })).status, 422);
    assert.equal((await kirim({ ...isi, pesan: "x".repeat(40000) }, "6.6.6.6")).status, 413);
    assert.deepEqual((await kirim({ ...isi, situs: "http://spam" }, "5.5.5.5")).data, { terkirim: true });
    const all = await Promise.all(Array.from({ length: 8 }, () => kirim(isi)));
    assert.equal(all.filter((r) => r.status === 200).length, 5);
    const list = (await call("GET", "/api/pesan")).data;
    assert.equal(list.length, 5);
    assert.deepEqual([list[0].nama, list[0].pesan, list[0].dibaca], ["Rani", "Halo <b>", false]);
    assert.equal((await call("PUT", "/api/pesan", { id: list[0].id, dibaca: true })).data[0].dibaca, true);
    assert.equal((await call("DELETE", `/api/pesan?id=${list[0].id}`)).data.length, 4);
    assert.equal((await fetch(`${base}/pesan.json`)).status, 404);
  });
  test("sesi berakhir setelah 12 jam dan berkas rahasia tidak tersaji", async () => {
    for (const u of ["/kunci", "/riwayat/", "/assets/unggahan/..%2f..%2f..%2fkunci"]) assert.equal((await fetch(base + u)).status, 404);
    clock += 13 * 3600e3;
    assert.equal((await call("GET", "/api/konten")).status, 401);
  });
});

test("isi email aman dari HTML titipan", () => {
  const m = letterMail({ nama: "<img src=x onerror=1>", email: 'a"b@x.test', telepon: "0812 3456 789", pesan: "Baris 1\n<script>x</script>", waktu: 0 }, "https://situs.test");
  assert.ok(!/<img src=x|<script|a"b@/.test(m.html));
  assert.match(m.html, /Baris 1<br>&#60;script/);
  assert.match(m.html, /wa\.me\/628123456789"/);
  assert.match(m.html, /1 Januari 1970/);
  assert.match(m.text, /<script>x<\/script>/);
  assert.ok(!letterMail({ nama: "A", email: "a@x.test", telepon: "", pesan: "x", waktu: 0 }, "https://situs.test").html.includes("wa.me"));
});

test("pesan diteruskan ke email, dan yang gagal dicoba lagi", async () => {
  const dir = mkdtempSync(path.join(tmpdir(), "surel-")), store = createStore(dir, seed), sent = [], used = [];
  let t = Date.now(), down = true;
  const transport = (o) => { used.push(o); return { close() {}, sendMail: async (m) => { if (down) throw new Error("mati"); sent.push(m); } }; };
  const mailer = createMailer({ store, from: "pesan@situs.test", to: "pemilik@tujuan.test", helo: "vps.test", now: () => t, transport, mx: async () => [{ exchange: "b", priority: 20 }, { exchange: "a", priority: 5 }] });
  try {
    await store.receive({ nama: "Lama", email: "l@x.test", pesan: "sebelum ada email" });
    await store.receive({ nama: "Rani", email: "rani@x.test", pesan: "Halo", surel: { coba: 0, lagi: t } });
    await mailer.run();
    let x = (await store.mail())[0].surel;
    assert.deepEqual([used.map((o) => o.host), x.coba, x.galat, x.lagi], [["a", "b"], 1, "mati", t + 60e3]);
    down = false;
    await mailer.run(); // belum waktunya
    assert.equal(sent.length, 0);
    t += 61e3;
    await mailer.run();
    await mailer.run(); // yang sudah terkirim tidak dikirim lagi
    assert.deepEqual(sent.map((m) => [m.to, m.from.address, m.replyTo.address]), [["pemilik@tujuan.test", "pesan@situs.test", "rani@x.test"]]);
    assert.ok((await store.mail())[0].surel.terkirim);
    down = true;
    await store.receive({ nama: "Budi", email: "b@x.test", pesan: "Hai", surel: { coba: 0, lagi: t } });
    for (let i = 0; i < 9; i++) { await mailer.run(); t += 24 * 3600e3; }
    x = (await store.mail())[0].surel;
    assert.deepEqual([x.coba, x.lagi], [7, undefined]);
    const s = await mailer.status();
    assert.match(s.dkim.isi, /^v=DKIM1; k=rsa; p=MII/);
    assert.equal(s.dkim.nama, "porto._domainkey.situs.test");
    assert.ok(!JSON.stringify(s).includes("pemilik"));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
