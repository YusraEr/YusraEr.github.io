# Spec Delta

## Purpose

Memungkinkan pengunjung membaca beranda, karya, dan halaman tentang dalam bahasa Indonesia atau Inggris.

## ADDED Requirements

### Requirement: Dua bahasa dengan alamat sendiri
Beranda, Karya, dan Tentang SHALL tersedia dalam bahasa Indonesia di alamat utama dan bahasa Inggris di bawah /en/.

#### Scenario: Mengganti bahasa
- **WHEN** pengunjung memilih EN di halaman sebuah karya
- **THEN** versi Inggris karya yang sama terbuka

### Requirement: Tidak ada pengalihan paksa
Situs MUST NOT mengalihkan bahasa secara otomatis berdasarkan lokasi atau browser.

#### Scenario: Browser berbahasa Inggris
- **WHEN** pengunjung dengan browser berbahasa Inggris membuka alamat utama
- **THEN** versi Indonesia tampil dengan pilihan EN yang mudah terlihat

### Requirement: Tulisan tangan diterjemahkan lewat keterangan
Tulisan tangan di dalam adegan SHALL tetap berbahasa Indonesia, dan versi Inggris SHALL menampilkan terjemahannya sebagai teks halaman.

#### Scenario: Adegan Temuan versi Inggris
- **WHEN** adegan Temuan tampil di /en/
- **THEN** terjemahan "normal itu membosankan" terbaca sebagai teks

### Requirement: Terjemahan lengkap
Pembangunan SHALL gagal bila teks antarmuka atau karya hanya tersedia dalam satu bahasa. Tulisan blog dikecualikan dan SHALL diberi penanda bahasa aslinya.

#### Scenario: Terjemahan tertinggal
- **WHEN** sebuah karya hanya memiliki ringkasan bahasa Indonesia
- **THEN** pembangunan gagal dan menyebut karya itu
