# Portofolio — Daffa Al-Fathir Ismail

Website portofolio pribadi berupa miniatur kota di atas meja kayu, dibangun dengan **React + Vite + Three.js**.
Tiap project adalah satu piringan hitam dengan bangunan mini di atasnya, yang terbongkar dan terpasang saat halaman digulir.

Ada dua tampilan dengan isi yang sama:

- **Tampilan 3D** (bawaan).
- **Tampilan ringan**, tanpa WebGL. Dipakai bila pengunjung memilihnya, atau otomatis bila perangkatnya tidak mendukung 3D.

## Menjalankan

```bash
npm install      # sekali saja
npm run dev      # mode pengembangan → http://localhost:5173
npm run build    # build produksi ke folder dist/
npm run preview  # cek hasil build secara lokal
npm test         # uji server CMS
```

## Mengubah konten

Semua teks, keahlian, project, dan tautan diubah lewat halaman **`/admin/`**, lengkap dengan
pratinjau miniaturnya. Cara membuat sandi dan memakainya: **[docs/CMS.md](docs/CMS.md)**.

`public/content/site.json` adalah isi awal. Begitu ada yang diterbitkan lewat CMS, situs memakai
versi CMS. Satu project di dalamnya berbentuk seperti ini:

```json
{
  "id": "nama-project",
  "title": "Nama Project",
  "description": "Deskripsi singkat project.",
  "image": "assets/projects/nama-gambar.webp",
  "category": "Web",
  "tech": ["React", "Node.js"],
  "github": "https://github.com/dapakyuu/...",
  "demo": "https://...",
  "demoLabel": "Install Script",
  "highlight": "Magang",
  "color": "#2f6fd0",
  "mini": { "bentuk": "ruko", "hiasan": ["tabung", "awan"] },
  "kota": false
}
```

Wajib: `id` (unik), `title`, `description`, `image`, `category`. Sisanya opsional. `"kota": false`
menyembunyikan project dari kota 3D; project itu tetap ada di tampilan ringan dan daftar lompat.

### Miniatur project baru

Miniatur dibuat otomatis oleh `src/city/auto.js`, tidak perlu memodelkan apa pun:

| Bagian miniatur | Diambil dari | Bisa diatur lewat |
|---|---|---|
| Bentuk bangunan | `category` | `mini.bentuk`: ruko, menara, ponsel, monitor, robot, arkade, kubah, bata |
| Hiasan di halaman (maks. 3) | `tech` | `mini.hiasan`: tabung, wadah, otak, parabola, gembok, koin, awan, suara, bicara, peta |
| Layar dan sampul piringan | `image` | |
| Papan nama | `title` | |
| Warna bangunan dan pemutar | warna yang belum terpakai project lain | `color` |

Kota menambah kolom dan baris sendiri mengikuti jumlah project. Project lama memakai miniatur buatan
tangan yang dipilih lewat `fx` (daftarnya di `MODELS`, `src/city/town.js`). Di tampilan ringan, `fx`
juga menentukan animasi di atas gambar (`src/light/ProjectFx.jsx`).

## Berpindah bagian

| Cara | Fungsi |
|---|---|
| → dan ← | pindah satu tahap; tiap project juga satu tahap |
| ↓ dan ↑ | satu per satu di dalam tahap itu: kotak keahlian, stasiun riwayat, sampul di daftar project, lapisan bangunan project, kartu Tentang, tombol kontak. Setelah yang terakhir, lanjut ke tahap berikutnya |
| tombol ‹ ›, klik sisi kiri atau kanan halaman | layar sebelumnya atau berikutnya |
| `/` atau Ctrl+K | cari dan lompat ke bagian atau project mana pun |
| 1 sampai 5 | Keahlian, Riwayat, Project, Tentang, Kontak |
| Home, End | awal, akhir |
| B | bongkar atau rakit miniatur |

Di tampilan ringan, → dan ← juga pindah tahap, termasuk tiap project di mode Scroll, sedangkan ↓ dan ↑ menggulir seperti biasa.

Animasi tetap berjalan untuk pengunjung yang mematikan efek animasi di komputernya.

## Struktur

```
public/content/site.json   seluruh isi konten
public/assets/             gambar (ringan/ = gambar diam untuk tampilan ringan)
src/App.jsx                memilih tampilan 3D atau ringan
src/content/               pemuat konten
src/admin/                 halaman kelola (/admin/)
server/                    API CMS; schema.js menentukan isian dan pemeriksaannya
src/city/                  tampilan 3D: halaman, navigasi, dan mesin miniatur
src/light/                 tampilan ringan
src/shared/                dipakai keduanya: formulir, tombol CV, warna project
src/base.css               warna, huruf, dan tombol bersama
```

## Deploy

Live di **https://daffa.forensa.tech** (VPS Hostinger, Docker + Traefik).

Setiap push ke `master` otomatis di-build, diuji, dan di-deploy ke VPS oleh
GitHub Actions lewat Hostinger API / Docker Manager
(`.github/workflows/deploy.yml`), sama seperti Forensa.

Tutorial lengkap (membuat subdomain, setup VPS, dan GitHub Actions):
**[docs/DEPLOY.md](docs/DEPLOY.md)**

Menjalankan versi Docker di komputer sendiri:

```bash
docker build -t daffa-portofolio .
docker run --rm -p 8080:80 daffa-portofolio   # buka http://localhost:8080
```
