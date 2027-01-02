# Spec Delta

## Purpose

Memamerkan karya data/pengembangan dan karya desain grafis secara setara, serta memudahkan penambahan karya baru.

## ADDED Requirements

### Requirement: Dua kategori setara
Halaman Karya SHALL menampilkan kategori Data & Pengembangan serta Desain Grafis, dan pengunjung SHALL dapat menyaring menurut kategori.

#### Scenario: Menyaring karya desain
- **WHEN** pengunjung memilih Desain Grafis
- **THEN** hanya karya desain yang tampil dan pilihan itu tercatat di URL

#### Scenario: Kategori masih kosong
- **WHEN** sebuah kategori belum memiliki karya
- **THEN** kategori itu tidak ditampilkan

### Requirement: Halaman rinci karya
Setiap karya SHALL memiliki halaman berisi judul, tahun, peran, ringkasan, gambar, dan tautan bila ada.

#### Scenario: Karya tanpa tautan
- **WHEN** sebuah karya tidak memiliki tautan
- **THEN** tombol tautan tidak ditampilkan

### Requirement: Foto didekatkan dengan klik
Foto di halaman karya, tulisan, Tentang, dan Galeri SHALL tampil seperti kertas yang miring dan sedikit terangkat mengikuti kursor, tanpa kursor kaca pembesar dan tanpa gerak pada gerak minimal, dan SHALL terangkat mendekat ke tengah layar saat diklik, sementara halaman di belakangnya menggelap.

#### Scenario: Membuka dan menutup
- **WHEN** pengunjung mengklik foto, atau menekan Enter saat foto itu terfokus
- **THEN** foto mendekat dari tempatnya sampai seluruhnya terlihat, dan klik, Esc, atau tombol tutup mengembalikannya ke tempat semula beserta fokusnya

#### Scenario: Gerak minimal
- **WHEN** pengunjung meminta gerak minimal
- **THEN** foto langsung tampil besar tanpa animasi

### Requirement: Menambah karya tanpa mengubah kode
Pemilik SHALL dapat menambah karya dengan satu berkas konten dan gambarnya, tanpa menyunting kode halaman.

#### Scenario: Karya baru
- **WHEN** berkas karya baru yang lengkap ditambahkan lalu situs dibangun
- **THEN** karya muncul di daftar, memiliki halaman rinci, dan masuk peta situs

#### Scenario: Data wajib tidak lengkap
- **WHEN** judul, tahun, kategori, atau ringkasan tidak diisi
- **THEN** pembangunan gagal dengan pesan yang menyebut berkas dan kolomnya

### Requirement: Klaim jujur
Angka, klien, dan peran yang ditampilkan SHALL berasal dari pemilik. Karya klien yang belum boleh dipublikasikan MUST NOT ikut terbit.

#### Scenario: Karya ditandai privat
- **WHEN** sebuah karya ditandai privat
- **THEN** karya dan gambarnya tidak ada di hasil pembangunan
