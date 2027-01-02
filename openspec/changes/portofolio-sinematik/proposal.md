# Proposal

## Why

Portofolio di yusraer.github.io masih memakai templat Once UI, sehingga tidak memperlihatkan karakter pemiliknya, dan belum memuat semua karya: sebagian proyek belum masuk dan karya desain grafis belum punya tempat. Redesign sebelumnya dibatalkan karena visual 3D kurang nyata, konsep tidak cocok, gerakan kurang enak, serta tata letak dan tipografi kurang berkelas. Empat hal itu menjadi ukuran keberhasilan perubahan ini.

## What Changes

- **BREAKING** Beranda diganti menjadi pengalaman scroll sinematik berbasis GSAP, dengan satu objek realistis yang menemani pengunjung dari awal sampai akhir.
- Objek utamanya kaca pembesar (dipilih pengguna dari preview v2). Gagasan ceritanya "normal itu membosankan": lensa mengabaikan kurva yang rapi dan berhenti di titik yang menyimpang, baik pada data maupun pada detail desain.
- Adegan bersambung lewat transisi yang berasal dari objek itu sendiri (kamera masuk menembus lensa), dengan suasana yang bergerak dari cahaya sore hangat ke gelap.
- Cerita dan humor menggantikan daftar CV, dengan judul berukuran besar.
- Karya dibagi dua kategori setara: data/pengembangan dan desain grafis. Karya baru dapat ditambahkan tanpa mengubah kode adegan.
- Beranda dan halaman proyek tersedia dalam bahasa Indonesia dan Inggris. Tulisan blog tetap dalam bahasa aslinya.
- Halaman proyek, blog, about, dan galeri memakai gaya baru yang ringan dan nyaman dibaca. URL lama tetap hidup.
- Pengunjung dengan preferensi gerak minimal, perangkat lemah, atau tanpa JavaScript tetap mendapat seluruh isi.

Di luar cakupan: CMS, formulir kontak dengan backend, domain baru, dan penulisan ulang isi blog.

## Capabilities

### New Capabilities

- `cinematic-home`: alur adegan beranda, objek utama, transisi, tipografi, dan perilaku scroll.
- `work-showcase`: karya data/pengembangan dan desain grafis, termasuk daftar, halaman rinci, dan cara menambah karya.
- `reading-pages`: halaman blog, about, dan galeri, serta jaminan URL lama tetap hidup.
- `bilingual-content`: pilihan bahasa Indonesia dan Inggris.
- `motion-accessibility`: gerak minimal, keyboard, cadangan tanpa JavaScript, serta batas ukuran unduhan dan kelancaran.

### Modified Capabilities

Tidak ada. Proyek ini belum memiliki spec.

## Impact

- **Kode**: `src/app`, `src/components`, dan `src/resources/content.js`. Berkas MDX blog dan proyek dipertahankan.
- **Dependensi**: menambah `gsap` dan `@gsap/react`. Once UI dilepas setelah semua halaman berpindah.
- **Aset**: model dibuat dengan Sculta, lalu dirender dengan path tracer WebGPU di komputer lokal. Kedua alat tidak ikut terkirim ke pengunjung.
- **Penerbitan**: tetap ekspor statis ke GitHub Pages. Push ke `main` langsung menerbitkan situs, jadi hanya dilakukan setelah ada izin pengguna.
- **Persetujuan bertahap**: gambar disetujui lebih dulu, lalu prototipe yang bisa di-scroll, baru versi penuh.
- **Data yang perlu dibenahi**: tautan LinkedIn saat ini mengarah ke Once UI, dan sebagian foto galeri masih bawaan templat.
