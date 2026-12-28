import { useId, useState } from "react";

const EMPTY = { name: "", email: "", phone: "", message: "", hp_x9: "" };

/** Disimpan di dashboard, lalu server meneruskannya ke email. */
const deliver = async (form) => {
  const res = await fetch("api/pesan", { method: "POST", headers: { "X-CMS": "1" }, body: JSON.stringify({ nama: form.name, email: form.email, telepon: form.phone, pesan: form.message, situs: form.hp_x9 }) });
  if (!res.ok || (await res.json()).terkirim !== true) throw new Error(`Pesan tidak masuk ke dashboard (HTTP ${res.status})`);
};

/** Formulir pesan. Dipakai tampilan 3D (di dalam dialog) dan tampilan ringan. */
export default function ContactForm({ whatsapp }) {
  const [form, setForm] = useState(EMPTY);
  const [state, setState] = useState("diam"); // diam | kirim | terkirim | gagal
  const id = useId();

  const onChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    if (state !== "kirim") setState("diam");
  };
  const onSubmit = async (e) => {
    e.preventDefault();
    if (state === "kirim") return;
    setState("kirim");
    try {
      await deliver(form);
      setForm(EMPTY);
      setState("terkirim");
    } catch (err) {
      console.warn(err);
      setState("gagal");
    }
  };
  const field = (name, label, props) => (
    <label className="field" htmlFor={`${id}-${name}`}>
      <span>{label}</span>
      <input id={`${id}-${name}`} name={name} value={form[name]} onChange={onChange} required {...props} />
    </label>
  );

  return (
    <form className="form" onSubmit={onSubmit}>
      <div className="form-row">
        {field("name", "Nama", { autoComplete: "name" })}
        {field("email", "Email", { type: "email", autoComplete: "email", placeholder: "nama@email.com" })}
      </div>
      {/* perangkap robot; namanya sengaja tidak dikenali pengisi otomatis */}
      <input className="trap" name="hp_x9" value={form.hp_x9} onChange={onChange} tabIndex={-1} autoComplete="off" data-1p-ignore data-lpignore="true" aria-hidden="true" />
      {field("phone", "No. Telepon", { type: "tel", autoComplete: "tel", inputMode: "tel", placeholder: "08xxxxxxxxxx" })}
      <label className="field" htmlFor={`${id}-message`}>
        <span>Pesan</span>
        <textarea id={`${id}-message`} name="message" rows={4} value={form.message} onChange={onChange} required />
      </label>
      <div className="form-end">
        <button type="submit" className="brick" disabled={state === "kirim"}>
          {state === "kirim" ? "Mengirim…" : "Kirim Pesan"}
        </button>
        <p role="status">
          {state === "terkirim" && "Pesan terkirim. Terima kasih!"}
          {state === "gagal" && (
            <>
              Pesan belum terkirim. Coba lagi{whatsapp && <>, atau <a href={whatsapp} target="_blank" rel="noopener noreferrer">kirim lewat WhatsApp</a></>}.
            </>
          )}
        </p>
      </div>
    </form>
  );
}
