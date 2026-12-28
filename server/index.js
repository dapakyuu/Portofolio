import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import { createCms } from "./app.js";
import { createMailer } from "./mailer.js";
import { isHash } from "./password.js";
import { createStore } from "./store.js";
import { applyUpdates } from "./updates.js";

const passwordHash = process.env.CMS_PASSWORD_HASH?.trim();
if (!isHash(passwordHash)) console.warn("CMS_PASSWORD_HASH belum diisi atau salah salin, jadi belum ada yang bisa masuk ke /admin. Lihat docs/CMS.md.");

const dir = process.env.CMS_DIR ?? "/data", seed = process.env.CMS_SEED ?? fileURLToPath(new URL("../public/content/site.json", import.meta.url));
const store = createStore(dir, seed);
// gagal di sini tidak boleh mematikan CMS: situs tetap memakai isi yang lama
await applyUpdates(store).then((ids) => ids.length && console.log("Isi situs diperbarui:", ids.join(", ")), (e) => console.error("Isi situs gagal diperbarui:", e.message));

const { SUREL_DARI: from, SUREL_KE: to, SUREL_HELO: helo } = process.env;
const mailer = from && to?.trim() ? createMailer({ store, from, to: to.trim(), helo }) : null;
if (mailer) mailer.start();
else console.warn("SUREL_KE belum diisi, jadi pesan pengunjung hanya masuk ke dashboard. Lihat docs/CMS.md.");

const cms = createCms({
  dir,
  seed,
  store,
  mailer,
  passwordHash: passwordHash || "belum-diisi",
});
const server = createServer((req, res) => cms(req, res, () => res.writeHead(404).end()));
server.requestTimeout = 60_000;
server.listen(Number(process.env.PORT ?? 3000), () => console.log("CMS siap"));
for (const s of ["SIGTERM", "SIGINT"]) process.on(s, () => server.close(() => process.exit(0)));
