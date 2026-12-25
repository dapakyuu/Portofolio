import { brief } from "../shared/text";
import { SECTIONS } from "../../server/schema.js";

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** Apa saja yang berbeda antara isi yang tayang dan draf, dalam bentuk yang bisa dibaca dan dibuka. */
export function changes(base, site) {
  const out = [], add = (page, act, name, href = `#/${page}`) => out.push({ page, act, name, href });
  const list = (key, page, what, nameOf, open) => {
    const old = base[key] ?? [], now = site[key] ?? [], before = new Map(old.map((x) => [x.id, x])), after = new Set(now.map((x) => x.id));
    for (const x of now) if (!before.has(x.id)) add(page, "Baru", nameOf(x), open?.(x)); else if (!same(before.get(x.id), x)) add(page, "Diubah", nameOf(x), open?.(x));
    for (const x of old) if (!after.has(x.id)) add(page, "Dihapus", nameOf(x));
    const kept = (l, has) => l.map((x) => x.id).filter((id) => has(id));
    if (!same(kept(old, (id) => after.has(id)), kept(now, (id) => before.has(id)))) add(page, "Diubah", `Urutan ${what}`);
  };
  list("projects", "project", "project", (p) => brief(p.title || "Project tanpa judul"), (p) => `#/project/${p.id}`);
  list("timeline", "riwayat", "riwayat", (e) => e.title || "Riwayat tanpa judul", (e) => `#/riwayat/${e.id}`);
  list("skills", "keahlian", "keahlian", (s) => s.title || "Keahlian tanpa nama");
  list("links", "tautan", "kontak", (l) => l.label || "Tautan tanpa nama");
  if (!same(base.music ?? [], site.music ?? [])) add("musik", "Diubah", `Daftar lagu, ${site.music?.length ?? 0} lagu`);
  if (!same(base.profile, site.profile)) add("profil", "Diubah", "Profil dan CV");
  for (const [k, s] of Object.entries(SECTIONS)) if (!same(base.sections[k], site.sections[k])) add("teks", "Diubah", `Teks bagian ${s.label}`);
  return out;
}

/** Isian yang boleh kosong tetapi membuat situs kurang lengkap. */
export function gaps(site) {
  const out = [];
  for (const p of site.projects) {
    const miss = [!p.image && "gambar", !p.tech?.length && "teknologi", !p.description && "deskripsi"].filter(Boolean);
    if (miss.length) out.push({ name: brief(p.title || "Project tanpa judul"), note: `Belum ada ${miss.join(" dan ")}`, href: `#/project/${p.id}` });
  }
  if (!site.timeline?.length) out.push({ name: "Riwayat Hidup", note: "Masih kosong, jadi bagiannya tidak tampil di situs", href: "#/riwayat" });
  if (!site.profile.cv?.length) out.push({ name: "CV", note: "Belum ada berkas PDF", href: "#/profil" });
  return out;
}
