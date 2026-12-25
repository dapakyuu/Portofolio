// Membuat sandi admin: npm run cms:sandi
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createInterface } from "node:readline";
import { hashPassword } from "./password.js";

if (!process.stdin.isTTY) {
  console.error("Jalankan perintah ini langsung di terminal supaya sandi bisa diketik.");
  process.exit(1);
}
const rl = createInterface({ input: process.stdin, output: process.stdout });
let quiet = false;
const write = rl._writeToOutput.bind(rl);
rl._writeToOutput = (s) => (quiet ? undefined : write(s)); // ketikan tidak ditampilkan
const ask = (q) => new Promise((done) => {
  quiet = false;
  rl.question(q, (v) => { console.log(); done(v); });
  quiet = true;
});

const first = await ask("Sandi admin baru (minimal 8 huruf, ketikan tidak terlihat): ");
if (first.length < 8) {
  console.error("Terlalu pendek. Sandi paling sedikit 8 huruf.");
  process.exit(1);
}
if (first !== (await ask("Ketik sekali lagi: "))) {
  console.error("Keduanya tidak sama. Jalankan lagi.");
  process.exit(1);
}
rl.close();
const hash = await hashPassword(first), dir = process.env.CMS_DIR ?? path.resolve(".cms");
mkdirSync(dir, { recursive: true });
writeFileSync(path.join(dir, "sandi"), hash, { mode: 0o600 });
console.log(`Sandi untuk komputer ini sudah berlaku di http://localhost:5173/admin/

Untuk situs yang tayang, simpan baris berikut sebagai secret CMS_PASSWORD_HASH di GitHub:

${hash}
`);
