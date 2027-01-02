# Spec Delta

## Purpose

Halaman blog, tentang, dan galeri yang nyaman dibaca dengan gaya sama seperti beranda, tanpa memutus tautan lama.

## ADDED Requirements

### Requirement: URL lama tetap hidup
Semua URL publik yang ada sebelum perubahan SHALL tetap membuka isi yang sama.

#### Scenario: Membuka tautan lama
- **WHEN** pengunjung membuka alamat tulisan, proyek, about, atau galeri dari peta situs lama
- **THEN** halaman dengan isi yang sama tampil, bukan halaman 404

### Requirement: Isi tulisan utuh
Ke-23 tulisan SHALL tampil lengkap, termasuk tabel, blok kode, catatan, dan akordeon.

#### Scenario: Tulisan dengan komponen khusus
- **WHEN** tulisan yang memuat tabel, kode, dan akordeon dibuka
- **THEN** semua bagian terbaca dan berfungsi tanpa galat di konsol

### Requirement: Nyaman dibaca
Halaman baca SHALL memakai latar terang, lebar baris paling banyak 75 karakter, dan kontras teks sedikitnya 4,5:1. Halaman ini MUST NOT memuat rangkaian frame beranda.

#### Scenario: Membaca di ponsel
- **WHEN** tulisan dibuka pada layar selebar 360 piksel
- **THEN** halaman tidak bergeser ke samping, sedangkan tabel dan kode dapat digulir sendiri

### Requirement: Galeri hanya foto asli
Galeri SHALL hanya memuat foto milik pemilik.

#### Scenario: Foto bawaan templat
- **WHEN** situs baru diterbitkan
- **THEN** tidak ada foto bawaan templat yang tersisa
