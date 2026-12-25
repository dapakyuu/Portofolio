import { readLink } from "./songs.js";

/**
 * Bentuk isi situs. Satu definisi untuk dua keperluan: server memeriksa kiriman dengan ini,
 * dan halaman admin menggambar formulirnya dari sini. Kolom yang tidak terdaftar akan dibuang.
 */
const field = (type, base) => (label, o) => ({ type, label, ...base, ...o });
const text = field("text", { max: 160 });
const long = field("long", { max: 1200 });
const url = field("url", { max: 500 });
const image = field("image", { max: 300 });
const tags = field("tags", { most: 30, max: 60 });
const lines = field("lines", { most: 12, max: 1500 });
const list = (label, one, fields, o) => ({ type: "list", label, one, fields, most: 100, ...o });
const need = { required: true };
/** Tanggal "2025" atau "2025-08": bulan boleh tidak diketahui. */
const month = field("month");

export const PROJECT = {
  title: text("Judul", { ...need, max: 120, hint: "Bagian sebelum tanda pisah “ — ” dipakai sebagai nama pendek." }),
  category: text("Kategori", { ...need, max: 40, hint: "Menentukan bentuk bangunan bila bentuknya otomatis." }),
  description: long("Deskripsi", need),
  image: image("Gambar", need),
  tech: tags("Teknologi", { hint: "Tekan Enter setelah tiap nama. Menjadi hiasan dan label lapisan miniatur." }),
  highlight: text("Keterangan", { max: 60, hint: "Misalnya Magang atau Publikasi Jurnal." }),
  demo: url("Tautan Web"),
  demoLabel: text("Tulisan Tombol Web", { max: 40, hint: "Kosongkan untuk “Buka Web”." }),
  github: url("Tautan GitHub"),
  color: { type: "color", label: "Warna" },
  kota: { type: "bool", label: "Tampil di Kota 3D" },
  mini: { type: "mini", label: "Miniatur" },
  fx: { type: "slug", label: "Efek Khusus" },
};

export const SECTIONS = {
  hero: { label: "Pembuka", fields: { intro: long("Kalimat Pembuka", { ...need, max: 400 }) } },
  skills: { label: "Keahlian", fields: { title: text("Judul", need), subtitle: long("Keterangan", { max: 300, hint: "Hanya tampil di tampilan ringan." }) } },
  timeline: { label: "Riwayat Hidup", fallback: { title: "Riwayat Hidup" }, fields: { title: text("Judul", need), subtitle: long("Keterangan", { max: 300 }) } },
  projects: { label: "Project", fields: { title: text("Judul", need), subtitle: long("Keterangan", { max: 300 }), categoryOrder: tags("Urutan Kategori", { hint: "Untuk saringan di tampilan ringan. Kategori lain menyusul di belakang." }) } },
  about: { label: "Tentang", fields: { title: text("Judul", need) } },
  contact: { label: "Kontak", fields: { title: text("Judul", need), subtitle: long("Keterangan", { max: 300 }) } },
};

export const PROFILE = {
  name: text("Nama", need),
  photo: image("Foto", need),
  title: text("Gelar Singkat"),
  roles: tags("Peran", { min: 1, hint: "Tekan Enter setelah tiap peran." }),
  degree: text("Jurusan", need),
  university: text("Kampus", need),
  gpa: text("IPK", { max: 10 }),
  languages: tags("Bahasa"),
  availability: text("Status"),
  summary: lines("Cerita Singkat", { min: 1, one: "paragraf" }),
  cv: list("CV", "CV", { label: text("Nama Tombol", { ...need, max: 40 }), href: { type: "pdf", label: "Berkas PDF", max: 300, required: true } }, { most: 6 }),
};

/** Isi kotak keahlian yang tersedia. Modelnya di src/city/lots-town.js dan skills.js, tebakannya di src/shared/kits.js,
 *  gambarnya di public/assets/ringan/keahlian-*.webp. */
export const KITS = {
  web: "Halaman Web", seluler: "Ponsel", ai: "Jaringan Saraf", grafik: "Grafik Data", basisdata: "Basis Data", iot: "Mikrokontroler dan Sensor",
  jaringan: "Router dan Server", konsol: "Stik dan Mesin Gim", gim: "Stik Gim dan Router", awan: "Awan dan Kontainer", keamanan: "Gembok dan Perisai", bot: "Robot",
  kantor: "Dokumen Kantor", desain: "Papan Desain", video: "Kamera dan Klaket", umum: "Kotak Perkakas",
};
export const SKILL = { title: text("Nama", { ...need, max: 60 }), kit: { type: "kit", label: "Model di Situs", options: KITS, hint: "Benda 3D yang tampil di kotak keahlian ini." }, description: long("Uraian", { ...need, max: 400 }), tools: tags("Alat", { hint: "Tekan Enter setelah tiap nama." }) };
/** Satu kejadian di riwayat hidup. Urutan tampilnya dihitung dari tanggal mulai. */
export const STEP = {
  kind: { type: "choice", label: "Jenis", options: { pendidikan: "Pendidikan", pekerjaan: "Pekerjaan", pencapaian: "Pencapaian" }, required: true },
  title: text("Judul", { ...need, max: 80 }),
  place: text("Tempat", { max: 100 }),
  start: month("Tanggal Mulai", need),
  end: month("Tanggal Selesai", { hint: "Kosongkan bila masih berlangsung." }),
  story: long("Cerita Singkat", { max: 300 }),
};
export const SONG = {
  title: text("Judul Lagu", need),
  artist: text("Artis", need),
  url: { type: "song", label: "Tautan Lagu", max: 500, required: true, hint: "Tautan satu lagu dari YouTube, YouTube Music, atau Spotify." },
};
export const LINK = { label: text("Nama", { ...need, max: 40 }), href: url("Alamat", need), note: text("Keterangan", { max: 80 }) };

const SITE = {
  profile: { type: "object", label: "Profil", fields: PROFILE },
  links: list("Tautan", "tautan", LINK, { ids: true, most: 12 }),
  sections: { type: "object", label: "Teks Halaman", fields: Object.fromEntries(Object.entries(SECTIONS).map(([k, s]) => [k, { type: "object", ...s }])) },
  skills: list("Keahlian", "keahlian", SKILL, { ids: true, min: 1, most: 12 }),
  timeline: list("Riwayat Hidup", "riwayat", STEP, { ids: true, most: 24, verify: (e) => (e.kind !== "pencapaian" && e.end && e.end.slice(0, e.start.length) < e.start.slice(0, e.end.length) ? ["end", "Tanggal selesai tidak boleh sebelum tanggal mulai."] : null) }),
  music: list("Musik", "lagu", SONG, { ids: true, most: 200 }),
  projects: list("Project", "project", PROJECT, { ids: true, min: 1, most: 120 }),
};

/** Id yang sudah dipakai bagian halaman dan bangunan bawaan kota, jadi tidak boleh menjadi id project. */
const RESERVED = /^(beranda|keahlian|project|riwayat|tentang|kontak|rumah|alun|pos|peti|foto|root|taman\d*|r-.*|jump-.*)$/;
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Membuat id dari judul, dan menambah angka bila sudah dipakai. */
export function slugOf(title, taken = []) {
  const base = title.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60).replace(/-$/, "") || "baru";
  let id = base;
  for (let n = 2; taken.includes(id) || RESERVED.test(id); n++) id = `${base}-${n}`;
  return id;
}

/** Alamat berkas milik situs sendiri: assets/… atau cv/…, tanpa ../ dan tanpa karakter aneh. */
const local = (v, ext) => new RegExp(`^(assets|cv)/[\\w./-]+\\.(${ext})$`, "i").test(v) && !v.includes("..") && !v.includes("//");
const web = (v) => {
  try {
    return ["https:", "http:"].includes(new URL(v).protocol);
  } catch {
    return false;
  }
};
const contact = (v) => web(v) || /^mailto:[^\s@]+@[^\s@]+$/i.test(v) || /^tel:\+?[\d-]{5,20}$/.test(v);

/** Memeriksa seluruh isi situs. Hasilnya { value, errors }; value hanya berisi kolom yang dikenal. */
export function check(site) {
  const errors = [];
  const bad = (at, message) => void errors.push({ at, message });

  const string = (f, v, at) => {
    if (v === undefined || v === null || v === "") return f.required ? bad(at, `${f.label} wajib diisi.`) : undefined;
    if (typeof v !== "string") return bad(at, `${f.label} harus berupa teks.`);
    const s = v.trim();
    if (!s) return f.required ? bad(at, `${f.label} wajib diisi.`) : undefined;
    if (s.length > f.max) return bad(at, `${f.label} terlalu panjang, maksimal ${f.max} huruf.`);
    return s;
  };
  const strings = (f, v, at) => {
    if (v === undefined) v = [];
    if (!Array.isArray(v)) return bad(at, `${f.label} harus berupa daftar.`);
    const out = [...new Set(v.map((x) => (typeof x === "string" ? x.trim() : "")).filter(Boolean))];
    if (out.length < (f.min ?? 0)) return bad(at, `${f.label} wajib diisi.`);
    if (out.length > f.most) return bad(at, `${f.label} terlalu banyak, maksimal ${f.most}.`);
    if (out.some((x) => x.length > f.max)) return bad(at, `Salah satu isi ${f.label} terlalu panjang, maksimal ${f.max} huruf.`);
    return out;
  };
  const TYPES = {
    text: string,
    long: string,
    tags: strings,
    lines: strings,
    url: (f, v, at) => { const s = string(f, v, at); return s && !contact(s) ? bad(at, `${f.label} harus alamat lengkap, misalnya https://…`) : s; },
    image: (f, v, at) => { const s = string(f, v, at); return s && !local(s, "webp|png|jpe?g|svg") ? bad(at, `${f.label} harus diunggah lewat halaman ini.`) : s; },
    pdf: (f, v, at) => { const s = string(f, v, at); return s && !local(s, "pdf") ? bad(at, `${f.label} harus diunggah lewat halaman ini.`) : s; },
    choice: (f, v, at) => (typeof v === "string" && Object.hasOwn(f.options, v) ? v : bad(at, `${f.label} belum dipilih.`)),
    kit: (f, v, at) => (v ? (typeof v === "string" && Object.hasOwn(f.options, v) ? v : bad(at, `${f.label} tidak dikenal.`)) : undefined),
    song: (f, v, at) => { const s = string(f, v, at); return s && readLink(s)?.kind !== "lagu" ? bad(at, "Tautan harus menuju satu lagu di YouTube, YouTube Music, atau Spotify.") : s; },
    month: (f, v, at) => { const s = string({ ...f, max: 7 }, v, at); return s && !/^(19|20)\d\d(-(0[1-9]|1[0-2]))?$/.test(s) ? bad(at, `${f.label} harus berisi tahun, misalnya 2025.`) : s; },
    color: (f, v, at) => (v ? (/^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : bad(at, "Warna harus seperti #2f6fd0.")) : undefined),
    slug: (f, v, at) => (v ? (typeof v === "string" && v.length <= 40 && SLUG.test(v) ? v : bad(at, `${f.label} tidak dikenal.`)) : undefined),
    bool: (f, v) => (v === false ? false : undefined), // hanya "tidak" yang disimpan; bawaannya "ya"
    mini: (f, v, at) => {
      if (v === undefined || v === null) return undefined;
      if (typeof v !== "object" || Array.isArray(v)) return bad(at, "Miniatur tidak dikenal.");
      const ok = (x) => typeof x === "string" && SLUG.test(x) && x.length <= 20, out = {};
      if (v.bentuk) { if (!ok(v.bentuk)) return bad(at, "Bentuk bangunan tidak dikenal."); out.bentuk = v.bentuk; }
      if (v.hiasan) { if (!Array.isArray(v.hiasan) || v.hiasan.length > 3 || !v.hiasan.every(ok)) return bad(at, "Hiasan maksimal tiga."); out.hiasan = [...new Set(v.hiasan)]; }
      return out;
    },
    object: (f, v, at) => {
      if (typeof v !== "object" || v === null || Array.isArray(v)) return bad(at, `${f.label} tidak ada.`);
      const out = {};
      for (const [k, g] of Object.entries(f.fields)) {
        const r = TYPES[g.type](g, v[k] ?? g.fallback, at ? `${at}.${k}` : k);
        if (r !== undefined) out[k] = r;
      }
      return out;
    },
    list: (f, v, at) => {
      if (v === undefined) v = [];
      if (!Array.isArray(v)) return bad(at, `${f.label} harus berupa daftar.`);
      if (v.length < (f.min ?? 0)) return bad(at, `Sisakan paling sedikit satu ${f.one}.`);
      if (v.length > f.most) return bad(at, `${f.label} terlalu banyak, maksimal ${f.most}.`);
      const seen = new Set();
      return v.map((x, n) => {
        const here = `${at}.${n}`, out = TYPES.object(f, x, here);
        if (!out || !f.ids) return out;
        const id = x.id;
        if (typeof id !== "string" || id.length > 80 || !SLUG.test(id) || (at === "projects" && RESERVED.test(id))) return bad(here, `Id ${f.one} tidak bisa dipakai.`);
        if (seen.has(id)) return bad(here, `Ada dua ${f.one} dengan id ${id}.`);
        seen.add(id);
        const wrong = out.start && f.verify?.(out); if (wrong) bad(`${here}.${wrong[0]}`, wrong[1]);
        return { id, ...out };
      });
    },
  };

  const value = TYPES.object({ label: "Isi Situs", fields: SITE }, site, "");
  if (!errors.length && value.projects.every((p) => p.kota === false)) bad("projects", "Paling sedikit satu project harus tampil di kota 3D.");
  return { value: errors.length ? null : value, errors };
}
