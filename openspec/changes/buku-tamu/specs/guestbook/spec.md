# Spec Delta

## Purpose

Buku tamu tempat pengunjung meninggalkan komentar yang tampil setelah disetujui pemilik.

## ADDED Requirements

### Requirement: Mengirim komentar tanpa akun
Pengunjung SHALL dapat mengirim nama (paling banyak 60 karakter) dan pesan (paling banyak 500 karakter) tanpa akun dan tanpa email.

#### Scenario: Kiriman berhasil
- **WHEN** pengunjung mengisi nama dan pesan lalu mengirim
- **THEN** pesan terima kasih menjelaskan bahwa komentar tampil setelah dibaca pemilik

#### Scenario: Isian kosong atau terlalu panjang
- **WHEN** nama atau pesan kosong atau melebihi batas
- **THEN** kiriman ditolak, penyebabnya disebut di dekat isian, dan tulisan pengunjung tidak hilang

#### Scenario: Layanan tidak tersedia
- **WHEN** pengiriman gagal
- **THEN** pengunjung diberi tahu, tulisannya tidak hilang, dan tautan email ditawarkan

### Requirement: Hanya komentar yang disetujui yang tampil
Situs SHALL hanya menampilkan komentar yang sudah disetujui pemilik, terbaru lebih dulu. Layanan MUST NOT mengirim komentar yang belum disetujui kepada pengunjung.

#### Scenario: Komentar menunggu
- **WHEN** komentar baru dikirim dan belum diperiksa
- **THEN** komentar itu tidak ada di situs maupun di data yang diterima pengunjung

### Requirement: Pemeriksaan oleh pemilik
Pemilik SHALL dapat menyetujui dan menghapus komentar di halaman yang dilindungi kata sandi dan bisa dipakai dari ponsel.

#### Scenario: Akses tanpa kata sandi
- **WHEN** orang lain membuka halaman pemeriksaan atau mengirim perintah setuju tanpa kata sandi
- **THEN** permintaan ditolak dan tidak ada data yang berubah

### Requirement: Pemberitahuan komentar baru
Layanan SHALL memberi tahu pemilik di Telegram setiap ada komentar baru, dengan tautan ke halaman pemeriksaan. Pemberitahuan MUST NOT memuat nama atau isi pesan.

#### Scenario: Komentar baru masuk
- **WHEN** sebuah komentar tersimpan
- **THEN** pemilik menerima satu pemberitahuan berisi tautan ke halaman pemeriksaan

#### Scenario: Telegram bermasalah
- **WHEN** pemberitahuan gagal dikirim
- **THEN** komentar tetap tersimpan, pengunjung tetap melihat pesan berhasil, dan kegagalannya tercatat

#### Scenario: Kiriman ditolak
- **WHEN** kiriman gagal melewati pemeriksaan isian atau Turnstile
- **THEN** tidak ada pemberitahuan yang dikirim

### Requirement: Aman dari spam dan kode sisipan
Setiap kiriman SHALL lolos pemeriksaan Turnstile di sisi server. Isi komentar MUST ditampilkan sebagai teks biasa.

#### Scenario: Pesan berisi HTML
- **WHEN** komentar berisi tag HTML atau skrip disetujui
- **THEN** tag itu terlihat sebagai tulisan dan tidak dijalankan

### Requirement: Data seperlunya
Layanan SHALL hanya menyimpan nama, pesan, waktu, dan status, serta MUST NOT menyimpan alamat IP.

#### Scenario: Memeriksa penyimpanan
- **WHEN** sebuah komentar tersimpan
- **THEN** barisnya hanya memuat keempat hal itu dan nomor urut

### Requirement: Beranda tetap ringan dan utuh
Buku tamu MUST NOT menambah unduhan sebelum bagiannya hampir terlihat, dan beranda SHALL tetap berfungsi bila layanannya mati.

#### Scenario: Tanpa JavaScript
- **WHEN** beranda dibuka tanpa JavaScript
- **THEN** bagian buku tamu mengarahkan pengunjung ke email, tanpa formulir yang tidak berfungsi
