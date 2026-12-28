/** Nomor Indonesia ditulis 08…, sedangkan WhatsApp memakai 628…. */
export const phone = (v = "") => { const d = v.replace(/\D/g, "").replace(/^0/, "62").replace(/^8/, "628"); return d.length > 8 ? d : null; };

const safe = (v) => String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const time = new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Jakarta" });
const FONT = "font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif", INK = "#1b2636", QUIET = "#5b6470", BRICK = "#c93f29", PETROL = "#1c6168";

const button = (href, label, look) => `<a href="${safe(href)}" style="display:inline-block;margin:0 8px 10px 0;padding:12px 22px;border-radius:9px;${look};${FONT};font-size:16px;line-height:20px;font-weight:700;text-decoration:none">${label}</a>`;
const row = (name, value) => `<tr><td style="padding:5px 18px 5px 0;${FONT};font-size:15px;line-height:22px;color:${QUIET};white-space:nowrap;vertical-align:top">${name}</td><td style="padding:5px 0;${FONT};font-size:15px;line-height:22px;color:${INK};font-weight:600;word-break:break-word">${value}</td></tr>`;

/**
 * Isi email untuk satu pesan pengunjung: teks polos dan HTML. site = alamat situs tanpa garis miring di akhir.
 * Aplikasi email hanya mengerti HTML lama, jadi susunannya tabel dan gayanya ditulis di tiap elemen.
 */
export function letterMail(x, site) {
  const subject = `Pesan dari ${x.nama} lewat portofolio`, wa = phone(x.telepon), at = `${time.format(x.waktu)} WIB`;
  const reply = `mailto:${encodeURIComponent(x.email)}?subject=${encodeURIComponent("Balasan untuk pesan di portofolio")}`;
  return {
    subject,
    text: `${x.pesan}\n\n--\nNama: ${x.nama}\nEmail: ${x.email}\n${x.telepon ? `Telepon: ${x.telepon}\n` : ""}Waktu: ${at}\n\nBalas email ini untuk langsung menjawab pengirimnya.\n`,
    html: `<!DOCTYPE html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light"><title>${safe(subject)}</title></head>
<body style="margin:0;padding:0;background:#dce8e4">
<div style="display:none;max-height:0;overflow:hidden">${safe(x.pesan.slice(0, 140))}${"&#847;&zwnj;&nbsp;".repeat(60)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#dce8e4"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:580px">
<tr><td bgcolor="${PETROL}" style="border-radius:16px 16px 0 0;font-size:0;line-height:0"><img src="${site}/assets/surat.jpg" width="580" alt="" style="display:block;width:100%;height:auto;border:0;border-radius:16px 16px 0 0"></td></tr>
<tr><td bgcolor="#fffaf0" style="padding:30px 30px 20px;border-radius:0 0 16px 16px">
<h1 style="margin:0;${FONT};font-size:27px;line-height:34px;font-weight:800;color:${INK};word-break:break-word">Pesan dari ${safe(x.nama)}</h1>
<p style="margin:4px 0 22px;${FONT};font-size:15px;line-height:22px;color:${QUIET}">${at}</p>
<p style="margin:0 0 26px;${FONT};font-size:18px;line-height:29px;color:${INK};word-break:break-word">${safe(x.pesan).replace(/\r?\n/g, "<br>")}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid #e2d8c0"><tr><td style="padding:14px 0 22px"><table role="presentation" cellpadding="0" cellspacing="0" border="0">
${row("Email", `<a href="${safe(reply)}" style="color:${PETROL}">${safe(x.email)}</a>`)}${x.telepon ? row("Telepon", safe(x.telepon)) : ""}
</table></td></tr></table>
${button(reply, "Balas lewat Email", `background:${BRICK};border:2px solid ${BRICK};color:#fdf6e6`)}${wa ? button(`https://wa.me/${wa}`, "Balas lewat WhatsApp", `border:2px solid ${PETROL};color:${PETROL}`) : ""}
</td></tr>
<tr><td align="center" style="padding:18px 20px 4px;${FONT};font-size:14px;line-height:21px;color:${QUIET}">Dikirim dari formulir kontak di <a href="${site}" style="color:${PETROL}">${safe(site.replace("https://", ""))}</a>.<br>Semua pesan ada di <a href="${site}/admin/#/pesan" style="color:${PETROL}">dashboard</a>.</td></tr>
</table></td></tr></table>
</body></html>`,
  };
}
