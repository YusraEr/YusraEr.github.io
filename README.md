# yusraer.github.io

Portofolio Yusra Erlangga Putra: karya data, desain grafis, dan tulisan. Beranda berupa dunia 3D (Three.js, WebGPU atau WebGL 2) yang digerakkan GSAP mengikuti gulir; halaman lain berupa HTML biasa. Situs statis Next.js, terbit di GitHub Pages setiap ada push ke `main`.

## Menjalankan

```sh
npm install
npm run dev        # http://localhost:3000
npm run build      # hasilnya di out/
npm run uji        # uji isi karya (Node.js 22.18 atau lebih baru)
npm run uji:situs  # uji folder out/ di Google Chrome; jalankan `npm install` di render/ dulu
```

## Menambah karya

1. Buat gambarnya dengan `npm run impor` di `render/` (lihat Gambar), atau simpan sendiri di `public/images/karya/<slug>/` (WebP, lebar paling banyak 1440 piksel).
2. Salin salah satu berkas di `konten/karya/` menjadi `konten/karya/<slug>.mdx`, lalu ubah isinya. Nama berkas menjadi alamatnya: `/work/<slug>/`.

Kolom wajib: `kategori` (`data` atau `desain`) dan `tahun` (dalam tanda kutip), serta `judul`, `ringkasan`, dan `peran` dalam `id` dan `en`. Isi bahasa Inggris ditulis setelah baris `{/* en */}`. Build berhenti dan menyebut berkas serta kolomnya bila ada yang kurang.

`urutan` mengatur posisi. `privat: true` membuat karya tidak terbit; gambarnya tidak boleh ditaruh di `public/`, karena repo ini terbuka.

Kolom yang boleh kosong: `catatan` (coretan tangan di halaman Karya) dan `utama: true` pada sebuah gambar (tampil besar di kepala halaman; gambar itu harus punya peta kedalaman).

Supaya sebuah poster bergerak menurut kedalamannya, taruh peta kedalaman di sebelah gambarnya dengan nama `<nama>-dalam.webp` (misalnya `03.webp` dan `03-dalam.webp`): gambar abu-abu, putih berarti dekat. Petanya dibuat otomatis (macOS, perlu Python 3 dan Xcode Command Line Tools):

```sh
cd render
npm run kedalaman -- richisam-chicken/12                        # satu poster
npm run kedalaman -- richisam-chicken --lihat ~/Desktop/cek.jpg # semua yang belum punya peta, plus lembar pemeriksa
```

Poster yang berisi orang dilewati karena wajahnya bisa berubah bentuk. Kalau wajahnya tidak terlihat (tangan, dari belakang) atau ternyata bukan orang, tambahkan `--orang`. Logo, palet warna, dan poster yang hanya tulisan lebih baik tidak diberi peta. Hapus berkas petanya untuk mematikan efeknya atau membuatnya ulang, kecuali `kkn-benteng-palioi/03`, `richisam-chicken/01`, `sirath/03`, dan `sirath/06`: keempatnya disetel tangan.

## Gambar

Semua gambar di situs berformat WebP (latar beranda AVIF). Dua skrip di `render/` mengerjakannya; keterangan lengkapnya ada di baris awal tiap berkas:

```sh
cd render
npm run impor       # PDF atau foto menjadi gambar karya; nomor telepon, rekening, dan QR disensor (macOS). Tetap periksa hasilnya sebelum terbit
npm run ringankan   # mengubah gambar lama di public/ menjadi WebP dan memperbarui rujukannya
```

## Galeri pribadi

Taruh fotonya di `public/images/gallery/` (WebP), lalu tambahkan satu baris di `konten/galeri.json`: nama berkas, sebutan pendek, dan keterangan lengkap dalam dua bahasa. Foto itu langsung tampil di `/gallery/` dan di kamar gelap, adegan tersembunyi yang terbuka saat lampu meja dimatikan di akhir beranda (lima foto pertama). Baris dengan `"contoh": true` adalah pengisi sementara yang hanya tampil di kamar gelap; hapus baris dan berkasnya setelah foto aslinya ada.

## Menambah tulisan

Tambahkan berkas `.mdx` di `konten/tulisan/` dengan `title`, `publishedAt`, `summary`, dan `tag`. Baris topik di halaman Tulisan diatur di `KELOMPOK` (`src/konten/tulisan.ts`); tag yang belum terdaftar masuk baris "Lainnya".

Teks beranda, profil, dan kontak ada di `src/konten/situs.ts`.

## Mengubah beranda

Semuanya ada di `src/sinematik/`:

| Yang diubah | Berkas |
| --- | --- |
| Urutan dan panjang adegan, atau mematikan satu adegan (hapus barisnya; `meja`, `lembar`, dan satu adegan sesudahnya harus tetap ada) | `urutan.js` |
| Fokus, blur, dan kedip tiap adegan (`fokus`; hapus untuk mematikannya di adegan itu) | `urutan.js` |
| Pilihan di panel pengaturan dan nilai bawaannya | `../halaman/pengaturan.tsx`, dibaca `pengaturan.js` |
| Jalur kamera dan kaca pembesar, warna dan arah cahaya | `lintasan.js` |
| Benda dan karya di atas meja | `adegan/nama.js`, `data.js`, `desain.js`, `ruang.js` |
| Titik yang terbang menjadi poster, surat yang jatuh, ngengat | `adegan/sebar.js`, `surat.js`, `ngengat.js` |
| Berkas cahaya lampu, kitab di meja, kamar gelap | `adegan/berkas.js`, `kitab.js`, `gelap.js` |
| Mesin: matahari dan daun, kaca pembesar, titik merah, reaksi benda terhadap kursor | `dunia/` |

Teks dan tautannya ada di `src/konten/situs.ts`. Setelah isi adegan berubah, perbarui gambar diam (dipakai bila 3D tidak tersedia), latar buku tamu, dan gambar pratinjau tautan. Butuh Google Chrome:

```sh
npm run dev                                # di satu terminal
cd render && npm install && npm run diam   # di terminal lain
```

Model dan tekstur di `public/3d/` hanya perlu dibuat ulang bila bendanya bertambah: `npm run aset` mengunduh sumbernya dari Poly Haven lalu mengecilkannya menurut daftar di `render/kemas-aset.mjs`. `npm run model` membuat ulang kaca pembesar dan kipas warna dengan Sculta. `node kitab.mjs` melukis ulang sampul kitab. Setelah menambah karya, `npm run klise` memperbarui pita film.

Animasi perpindahan antarhalaman ada di `src/halaman/pindah-skrip.js`, gayanya di `src/gaya/umum.css`.

## Lisensi pihak ketiga

Huruf Schibsted Grotesk, Architects Daughter, dan Amiri: SIL Open Font License. Model dan tekstur 3D: Poly Haven, CC0. Suara alam di `public/suara/`: National Park Service, domain publik, dibuat ulang dengan `python3 render/suara-alam.py`. Kaca pembesar dan kipas warna dibuat dengan Sculta.

## Buku tamu

Layanannya ada di folder `komentar/`, beserta cara memasangnya.
