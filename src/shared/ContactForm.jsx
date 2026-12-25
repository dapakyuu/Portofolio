import { useId, useState } from "react";
import { emailConfig } from "../config/email";

const EMPTY = { name: "", email: "", phone: "", message: "" };

/** Formulir pesan lewat EmailJS. Dipakai tampilan 3D (di dalam dialog) dan tampilan ringan. */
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
      const { default: emailjs } = await import("@emailjs/browser");
      await emailjs.send(
        emailConfig.serviceId,
        emailConfig.templateId,
        { from_name: form.name, email: form.email, no_phone: form.phone, message: form.message },
        { publicKey: emailConfig.publicKey },
      );
      setForm(EMPTY);
      setState("terkirim");
    } catch (err) {
      console.error(err);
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
      {field("phone", "No. telepon", { type: "tel", autoComplete: "tel", inputMode: "tel", placeholder: "08xxxxxxxxxx" })}
      <label className="field" htmlFor={`${id}-message`}>
        <span>Pesan</span>
        <textarea id={`${id}-message`} name="message" rows={4} value={form.message} onChange={onChange} required />
      </label>
      <div className="form-end">
        <button type="submit" className="brick" disabled={state === "kirim"}>
          {state === "kirim" ? "Mengirim…" : "Kirim pesan"}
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
