# Design

## Context

Situs diekspor statis ke GitHub Pages, jadi tidak bisa menyimpan data. Beranda memakai panggung lengket yang dikendalikan scroll; bagian baru harus berada di luarnya supaya formulir tidak ikut dikendalikan GSAP.

## Goals / Non-Goals

**Goals:** mengirim komentar dengan mudah, pemilik memegang kendali penuh atas yang tampil, dan beranda tetap ringan serta tetap utuh bila layanan komentar mati.

**Non-Goals:** akun pengunjung, balasan berantai, dan komentar per tulisan.

## Decisions

- **Satu Worker dengan D1, bukan Giscus.** Giscus mewajibkan akun GitHub, sedangkan sebagian pengunjung adalah klien desain dan pengurus masjid.
- **Bagian biasa setelah panggung**, bukan kartu di dalam adegan malam. Papan ketik ponsel mengubah tinggi layar dan akan mengganggu adegan yang lengket.
- **Komentar diambil saat bagiannya hampir terlihat**, dan Turnstile dimuat saat formulir mulai diisi. Unduhan tampilan pertama tidak bertambah.
- **Halaman pemeriksaan ada di Worker, memakai HTTP Basic Auth** dengan kata sandi acak yang disimpan sebagai secret Cloudflare. Pemakainya hanya satu orang, jadi sistem login tidak diperlukan. Tindakan setuju dan hapus hanya diterima dari halaman itu sendiri (periksa `Origin`).
- **Isi komentar selalu diperlakukan sebagai teks**, tidak pernah sebagai HTML, baik di situs maupun di halaman pemeriksaan.
- **Pemberitahuan lewat bot Telegram**, satu permintaan HTTP dari Worker. Email dari Cloudflare memerlukan domain sendiri, dan WhatsApp memerlukan akun bisnis.
- **Pemberitahuan hanya berisi kabar dan tautan pemeriksaan**, tanpa nama dan isi pesan, supaya komentar yang belum disetujui tidak tersebar ke layanan lain. Token bot disimpan sebagai secret Cloudflare.
- **Pemberitahuan dikirim setelah komentar tersimpan** dan di luar jawaban ke pengunjung, sehingga gangguan Telegram tidak menggagalkan kiriman.
- **Alamat IP tidak disimpan.** Yang disimpan hanya nama, pesan, waktu, dan status.

## Risks / Trade-offs

- [Spam lolos Turnstile] → Tetap tertahan di antrean. Antrean dibatasi 200 supaya penyimpanan tidak bisa dibanjiri.
- [Pemberitahuan gagal terkirim] → Komentar tetap ada di halaman pemeriksaan, dan kegagalannya tercatat di log Worker.
- [Worker mati atau kuota habis] → Bagian komentar menampilkan pesan singkat dan tautan email; bagian lain tidak terpengaruh.

## Migration Plan

Worker dan basis data dipasang lebih dulu, lalu situs diterbitkan. Untuk membatalkan, lepas bagian buku tamu dari beranda; komentar tetap tersimpan.
