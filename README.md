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
```

## Mengubah konten

Semua teks, keahlian, project, dan tautan ada di **`public/content/site.json`**, bukan di kode.
Untuk menambah project, simpan screenshot di `public/assets/projects/` (WebP, lebar maksimal
1200px), lalu tambahkan objek baru di array `projects`:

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
  "mini": { "bentuk": "ruko", "hiasan": ["tabung", "awan"] }
}
```

Wajib: `id` (unik), `title`, `description`, `image`, `category`. Sisanya opsional.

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

### Menyambungkan CMS

Situs membaca konten dari satu alamat. Set `VITE_CONTENT_URL` saat build ke alamat API yang
mengembalikan JSON berbentuk sama dengan `site.json`; komponen tidak perlu diubah. Bila gambarnya
disimpan di domain lain, domain itu harus mengizinkan CORS supaya bisa dipakai sebagai tekstur 3D.

## Berpindah bagian

| Cara | Fungsi |
|---|---|
| → atau ↓, tombol ›, klik sisi kanan halaman | bagian berikutnya |
| ← atau ↑, tombol ‹, klik sisi kiri halaman | bagian sebelumnya |
| `/` atau Ctrl+K | cari dan lompat ke bagian atau project mana pun |
| 1, 2, 3, 4 | Keahlian, Project, Tentang, Kontak |
| Home, End | awal, akhir |
| B | bongkar atau rakit miniatur |

Animasi tetap berjalan untuk pengunjung yang mematikan efek animasi di komputernya.

## Struktur

```
public/content/site.json   seluruh isi konten
public/assets/             gambar (ringan/ = gambar diam untuk tampilan ringan)
src/App.jsx                memilih tampilan 3D atau ringan
src/content/               pemuat konten (titik sambung CMS)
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
