# Spec Delta

## Purpose

Menjamin isi situs dapat diakses semua orang dan animasinya tetap ringan serta lancar di perangkat umum.

## ADDED Requirements

### Requirement: Gerak minimal
Bila pengunjung meminta gerak minimal, beranda SHALL menampilkan satu gambar diam per adegan dengan seluruh teksnya, tanpa animasi yang mengikuti scroll.

#### Scenario: Preferensi gerak minimal aktif
- **WHEN** beranda dibuka dengan preferensi gerak minimal
- **THEN** keenam adegan terbaca sebagai halaman biasa dan rangkaian frame tidak diunduh

### Requirement: Isi tanpa JavaScript
Semua teks, tautan, dan satu gambar per adegan SHALL tersedia tanpa JavaScript.

#### Scenario: JavaScript mati
- **WHEN** beranda dibuka tanpa JavaScript
- **THEN** nama, karya, dan kontak terbaca serta tautannya berfungsi

### Requirement: Papan ketik dan pembaca layar
Semua tautan dan kendali SHALL dapat dipakai dengan papan ketik dan memiliki fokus yang terlihat. Isi penting di dalam gambar SHALL memiliki padanan teks.

#### Scenario: Menelusuri dengan Tab
- **WHEN** pengunjung menekan Tab dari awal halaman
- **THEN** fokus berurutan, selalu terlihat, dan elemen terfokus tidak tertutup adegan

### Requirement: Batas unduhan
Versi bergambar diam SHALL membutuhkan paling banyak 1,5 MB untuk tampilan pertama. Beranda lengkap beserta seluruh dunia 3D SHALL paling banyak 8 MB.

#### Scenario: Koneksi hemat data
- **WHEN** browser melaporkan mode hemat data
- **THEN** versi gambar diam dipakai

### Requirement: Layar pembuka sampai semua siap
Layar pembuka SHALL menunjukkan kemajuan dan baru terbuka setelah semua adegan siap digambar, dengan batas 25 detik. Halaman MUST NOT dapat digulir selama layar ini tampil. Layar ini MUST NOT tampil tanpa JavaScript, pada gerak minimal, atau pada hemat data.

#### Scenario: Semua adegan selesai dimuat
- **WHEN** benda terakhir selesai diunduh dan disiapkan
- **THEN** layar terbuka dan adegan mana pun tampil tanpa menunggu lagi

#### Scenario: Unduhan macet
- **WHEN** ada benda yang tidak selesai diunduh
- **THEN** halaman tetap terbuka paling lambat setelah 25 detik dan isinya dapat dipakai

### Requirement: Tanpa WebGL
Bila WebGL tidak tersedia, GPU berhenti di tengah jalan, atau benda 3D gagal diunduh, beranda SHALL menampilkan versi bergambar diam dengan isi yang sama.

#### Scenario: Konteks WebGL hilang
- **WHEN** browser mencabut konteks WebGL
- **THEN** halaman beralih ke gambar diam tanpa perlu memuat ulang

### Requirement: Kelancaran
Animasi beranda SHALL berjalan dengan median sedikitnya 55 fps di laptop dan 45 fps di ponsel kelas menengah.

#### Scenario: Uji scroll
- **WHEN** seluruh beranda digulir dengan kecepatan tetap
- **THEN** median fps memenuhi batas dan tidak ada tugas utama lebih lama dari 200 ms setelah halaman siap
