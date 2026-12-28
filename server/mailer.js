import { createPublicKey } from "node:crypto";
import { resolveMx } from "node:dns/promises";
import nodemailer from "nodemailer";

const MINUTE = 60e3, WAIT = [1, 5, 30, 120, 360, 720].map((m) => m * MINUTE), SELECTOR = "porto";

/**
 * Meneruskan pesan pengunjung ke email pemilik situs, langsung dari VPS ke server email tujuan (port 25).
 * Tidak menerima sambungan dari luar, jadi tidak bisa ditumpangi untuk mengirim spam.
 * Antreannya ada di pesan.json: yang gagal dicoba lagi sampai enam kali, juga setelah server menyala ulang.
 */
export function createMailer({ store, from, to, helo, now = Date.now, mx = resolveMx, transport = nodemailer.createTransport }) {
  const domain = from.split("@")[1];
  let busy = false, reach = null;

  /** Menjalankan `job` pada server email tujuan yang pertama bisa dihubungi. */
  async function through(job) {
    const hosts = (await mx(to.split("@")[1])).sort((a, b) => a.priority - b.priority).slice(0, 3), privateKey = await store.dkim();
    let last = new Error("Server email tujuan tidak ditemukan.");
    for (const { exchange } of hosts) {
      const line = transport({ host: exchange, port: 25, name: helo, requireTLS: true, connectionTimeout: 15e3, greetingTimeout: 15e3, socketTimeout: 30e3, dkim: { domainName: domain, keySelector: SELECTOR, privateKey } });
      try {
        return await job(line);
      } catch (e) {
        last = e;
      } finally {
        line.close();
      }
    }
    throw last;
  }
  const send = (x) => through((line) => line.sendMail({
    from: { name: "Portofolio Daffa", address: from }, to, replyTo: { name: x.nama, address: x.email },
    messageId: `<${x.id}@${domain}>`, date: new Date(x.waktu),
    subject: `Pesan dari ${x.nama} lewat portofolio`,
    text: `${x.pesan}\n\n--\nNama: ${x.nama}\nEmail: ${x.email}\n${x.telepon ? `Telepon: ${x.telepon}\n` : ""}\nBalas email ini untuk langsung menjawab pengirimnya.\n`,
  }));

  async function run() {
    if (busy) return;
    busy = true;
    try {
      for (const x of await store.mail()) {
        if (!(x.surel?.lagi <= now())) continue;
        let surel;
        try {
          await send(x);
          surel = { terkirim: now() };
        } catch (e) {
          console.error("Email belum terkirim:", e.message);
          const coba = x.surel.coba + 1;
          surel = { coba, galat: e.message.slice(0, 200), lagi: WAIT[coba - 1] && now() + WAIT[coba - 1] };
        }
        await store.posted(x.id, surel);
      }
    } finally {
      busy = false;
    }
  }

  return {
    run,
    start() {
      const tick = () => run().catch((e) => console.error(e));
      through((line) => line.verify()).then(() => { reach = true; console.log("Server email tujuan bisa dihubungi"); }, (e) => { reach = false; console.error("Server email tujuan tidak bisa dihubungi:", e.message); });
      tick();
      setInterval(tick, MINUTE).unref();
    },
    /** Untuk memasang DNS dan memeriksa jalurnya. Alamat tujuan sengaja tidak ikut. */
    async status() {
      const key = createPublicKey(await store.dkim()).export({ type: "spki", format: "der" }).toString("base64");
      return { aktif: true, terhubung: reach, dkim: { nama: `${SELECTOR}._domainkey.${domain}`, isi: `v=DKIM1; k=rsa; p=${key}` } };
    },
  };
}
