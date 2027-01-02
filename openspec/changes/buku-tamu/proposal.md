# Proposal

## Why

Pengunjung portofolio hanya bisa menghubungi pemilik secara pribadi. Pemilik ingin mereka juga bisa meninggalkan komentar yang terlihat oleh pengunjung lain.

## What Changes

- Satu buku tamu di beranda, tepat setelah adegan Kontak, dalam bahasa Indonesia dan Inggris.
- Pengunjung mengisi nama dan pesan, tanpa akun dan tanpa email.
- Komentar baru tampil setelah disetujui pemilik lewat halaman pemeriksaan pribadi.
- Pemilik mendapat pemberitahuan otomatis di Telegram setiap ada komentar baru.
- Komentar disimpan di Cloudflare. Situsnya sendiri tetap di GitHub Pages dengan alamat yang sama.

Di luar cakupan: komentar di bawah tulisan, balasan berantai, tanda suka, dan unggah gambar.

## Capabilities

### New Capabilities

- `guestbook`: mengirim, memeriksa, dan menampilkan komentar pengunjung, serta memberi tahu pemilik.

### Modified Capabilities

Tidak ada. Beranda hanya mendapat satu bagian tambahan di luar panggung sinematik.

## Impact

- **Kode**: satu bagian baru di beranda dan satu Worker kecil di folder `komentar/`.
- **Layanan**: Cloudflare Workers, D1, dan Turnstile di akun pemilik, serta satu bot Telegram milik pemilik. Pemasangannya memerlukan izin pemilik.
- **Urutan**: dikerjakan setelah beranda `portofolio-sinematik` selesai dan disetujui.
