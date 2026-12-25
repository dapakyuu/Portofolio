# Mengelola isi situs lewat CMS

Halaman kelola ada di **`/admin/`**: `http://localhost:5173/admin/` saat `npm run dev`, dan
https://daffa.forensa.tech/admin/ setelah di-deploy.

## Membuat sandi

Jalankan di terminal, di folder project:

```bash
npm run cms:sandi
```

Ketik sandi minimal 8 huruf (ketikannya tidak terlihat). Sandi langsung berlaku di komputer ini.
Perintah itu juga mencetak satu baris berawalan `scrypt.`. Untuk situs yang tayang:

1. Buka https://github.com/dapakyuu/Portofolio/settings/secrets/actions.
2. Buat secret bernama `CMS_PASSWORD_HASH`, isinya baris `scrypt.` tadi.
3. Jalankan deploy (push ke `master`, atau **Actions → Run workflow**).

Yang disimpan hanya hash, bukan sandinya. Untuk mengganti sandi, ulangi langkah yang sama; semua
sesi lama langsung berakhir.

## Mengubah isi

1. Ubah isian. Drafnya tersimpan di browser, jadi aman bila halaman tertutup.
2. Klik **Terbitkan**. Situs langsung berubah, tanpa push dan tanpa build.

Gambar dikecilkan dan diubah ke WebP otomatis. Versi sebelumnya tersimpan di **Versi lama** (40 versi
terakhir) dan bisa dimuat kembali.

Miniatur project baru dibuat otomatis dari kategori dan teknologinya; bentuk, hiasan, dan warnanya bisa
dipilih sendiri di samping formulir.

**Riwayat hidup** berisi pendidikan, pekerjaan, dan pencapaian. Urutannya mengikuti tanggal mulai, jadi
boleh diisi dari mana saja. Bulan boleh dikosongkan; tanpa bulan, kejadian dianggap terjadi di awal
tahun. Tanggal selesai yang kosong ditulis "sekarang". Selama daftarnya kosong, bagian ini tidak tampil
di situs. Paling banyak 24 kejadian.

## Isi lokal dan isi yang tayang terpisah

| Tempat | Disimpan di |
|---|---|
| `npm run dev` | folder `.cms/` di komputer (tidak ikut ke Git) |
| Situs yang tayang | volume Docker `cms-data` di VPS |

Perubahan di komputer tidak ikut tayang. Untuk mengubah situs, pakai `/admin/` di situsnya.
`public/content/site.json` hanya dipakai selama belum ada yang diterbitkan lewat CMS.

## Cadangan

Semua isi ada di volume `cms-data`. Lewat terminal VPS (hPanel → VPS → Browser terminal):

```bash
docker run --rm -v portofolio_cms-data:/data -v "$PWD":/cadangan alpine tar czf /cadangan/cms.tar.gz -C /data .
```

Nama volume bisa dicek dengan `docker volume ls`.

## Bila bermasalah

- **"Sandi admin belum dibuat"** di situs yang tayang: secret `CMS_PASSWORD_HASH` kosong atau salah
  salin, atau belum di-deploy ulang.
- **"Terlalu banyak percobaan"**: lima kali salah sandi. Tunggu 15 menit.
- **"Server CMS tidak menjawab"**: lihat log container `cms` di Docker Manager. Situsnya sendiri tetap
  tayang walau container ini mati.
