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

Kartu isian bisa diciutkan satu per satu atau sekaligus. Kartu yang isiannya salah selalu terbuka.

Gambar dikecilkan dan diubah ke WebP otomatis. Versi sebelumnya tersimpan di **Versi Lama** (40 versi
terakhir) dan bisa dimuat kembali.

Miniatur project baru dibuat otomatis dari kategori dan teknologinya; bentuk, hiasan, dan warnanya bisa
dipilih sendiri di samping formulir.

**Model keahlian.** Ada 16 model untuk isi kotak keahlian. Selama belum dipilih, modelnya ditebak dari nama
keahlian, misalnya "IoT" menjadi mikrokontroler dan "Microsoft Office" menjadi dokumen kantor. Untuk
menentukannya sendiri, klik **Ganti Model** di "Model di Situs".

**Riwayat Hidup** berisi pendidikan, pekerjaan, dan pencapaian. Urutannya mengikuti tanggal mulai, jadi
boleh diisi dari mana saja. Bulan boleh dikosongkan; tanpa bulan, kejadian dianggap terjadi di awal
tahun. Tanggal selesai yang kosong ditulis "sekarang". Selama daftarnya kosong, bagian ini tidak tampil
di situs. Paling banyak 24 kejadian.

## Pesan pengunjung

Pesan dari formulir kontak disimpan di halaman **Pesan**, lalu server CMS meneruskannya ke email langsung
dari VPS (`server/mailer.js`), dengan pengirim `pesan@daffa.forensa.tech`. Tombol balas di email langsung
menuju pengunjungnya.

- Alamat tujuan disimpan sebagai secret `CMS_EMAIL` di GitHub. Setelah diganti, deploy ulang. Tanpa secret
  ini, pesan hanya masuk ke dashboard.
- Yang gagal terkirim dicoba lagi otomatis sampai enam kali dalam sekitar 21 jam. Penyebabnya tertulis di pesannya.
- DNS `forensa.tech` di hPanel memerlukan dua record TXT supaya email tidak dianggap spam: `daffa` (SPF) berisi
  `v=spf1 ip4:187.52.122.64 -all`, dan `porto._domainkey.daffa` (DKIM) yang isinya ada di
  https://daffa.forensa.tech/api/surel. Alamat itu juga menunjukkan apakah server email tujuan bisa dihubungi.
- Pesan disimpan di `pesan.json` di tempat yang sama dengan isi situs, tidak bisa dibuka publik, dan tidak
  ikut Versi Lama. Paling banyak 500; setelah penuh, pesan tertua yang sudah dibaca diganti.
- Tiap pengunjung dibatasi 5 pesan per jam.

## Musik

Tempel tautan di halaman **Musik**, lalu **Impor Lagu**. Judul dan artisnya terisi otomatis dan bisa diubah.

| Tautan | Hasil |
|---|---|
| Lagu YouTube atau YouTube Music | satu lagu |
| Playlist YouTube atau YouTube Music | sampai 100 lagu |
| Lagu, album, atau playlist Spotify | sampai sekitar 50 lagu |

Playlist harus bisa dilihat publik. Lagu Spotify hanya terdengar sebagai cuplikan sekitar 30 detik bagi
pengunjung yang belum masuk ke Spotify. Pemutar tidak tampil selama daftarnya kosong, dan YouTube atau Spotify
baru dihubungi setelah pengunjung menekan putar.

Volume awalnya 25% (`QUIET` di `src/music/Music.jsx`) dan pilihan pengunjung diingat di browsernya. Ini hanya
berlaku untuk YouTube: pemutar Spotify tidak menyediakan pengatur volume, dan di iPhone atau iPad volume hanya
bisa diatur lewat tombol perangkat.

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

## Project yang ditambahkan dari kode

Deploy tidak menimpa isi yang sudah kamu terbitkan. Project baru yang ditambahkan dari kode dimasukkan
sekali saja saat server menyala (`server/updates.js`). Versi sebelumnya masuk riwayat, dan project yang
kamu hapus lewat CMS tidak muncul lagi.

## Bila bermasalah

- **"Sandi admin belum dibuat"** di situs yang tayang: secret `CMS_PASSWORD_HASH` kosong atau salah
  salin, atau belum di-deploy ulang.
- **"Terlalu banyak percobaan"**: lima kali salah sandi. Tunggu 15 menit.
- **"Server CMS tidak menjawab"**: lihat log container `cms` di Docker Manager. Situsnya sendiri tetap
  tayang walau container ini mati.
