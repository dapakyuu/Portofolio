import { useState } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { HiMail } from "react-icons/hi";

const day = new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeStyle: "short" });
/** Nomor Indonesia ditulis 08…, sedangkan WhatsApp memakai 628…. */
const phone = (v = "") => { const d = v.replace(/\D/g, "").replace(/^0/, "62").replace(/^8/, "628"); return d.length > 8 ? d : null; };

function Letter({ x, act }) {
  const [sure, setSure] = useState(false), wa = phone(x.telepon);
  return (
    <li className={`letter card${x.dibaca ? "" : " new-mail"}`}>
      <div><b>{x.nama}</b>{!x.dibaca && <em>Baru</em>}<time dateTime={new Date(x.waktu).toISOString()}>{day.format(x.waktu)}</time></div>
      <p className="letter-from">{x.email}{x.telepon && `, ${x.telepon}`}</p>
      <p className="letter-text">{x.pesan}</p>
      {x.surel && !x.surel.terkirim && <p className="f-error">{x.surel.lagi ? "Belum sampai ke email, akan dicoba lagi otomatis." : "Tidak berhasil dikirim ke email."}{x.surel.galat && ` (${x.surel.galat})`}</p>}
      <div className="acts">
        <a className="ghost" href={`mailto:${encodeURIComponent(x.email)}?subject=${encodeURIComponent("Balasan untuk pesan di portofolio")}`}><HiMail aria-hidden="true" />Balas lewat Email</a>
        {wa && <a className="ghost" href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer"><FaWhatsapp aria-hidden="true" />WhatsApp</a>}
        <button type="button" className="link" onClick={() => act("mark", x.id, !x.dibaca)}>{x.dibaca ? "Tandai Belum Dibaca" : "Tandai Sudah Dibaca"}</button>
        {sure ? <><button type="button" className="link danger" onClick={() => act("discard", x.id)}>Ya, Hapus Permanen</button><button type="button" className="link" onClick={() => setSure(false)}>Batal</button></>
          : <button type="button" className="link danger" onClick={() => setSure(true)}>Hapus</button>}
      </div>
    </li>
  );
}

/** Pesan dari formulir kontak. list null = masih dimuat. */
export default function Letters({ list, error, onRetry, act }) {
  const fresh = list?.filter((x) => !x.dibaca).length;
  return (
    <>
      <h1>Pesan</h1>
      <p className="lead">Kiriman dari formulir di bagian Kontak. Salinannya juga dikirim ke emailmu.{fresh > 0 && ` ${fresh} belum dibaca.`}</p>
      {error && <p className="f-error" role="alert">{error} <button type="button" className="link" onClick={onRetry}>Coba Lagi</button></p>}
      {!list && !error && <p>Memuat pesan…</p>}
      {list?.length === 0 && <p className="note">Belum ada pesan. Pesan baru muncul di sini begitu pengunjung mengirimnya.</p>}
      {list?.length > 0 && <ul className="letters">{list.map((x) => <Letter key={x.id} x={x} act={act} />)}</ul>}
    </>
  );
}
