# Spec Delta

## Purpose

Beranda sinematik yang memperkenalkan Yusra lewat satu cerita: kaca pembesar yang mencari hal menarik di luar yang normal.

## ADDED Requirements

### Requirement: Enam adegan berurutan
Beranda SHALL menyajikan enam adegan dalam satu alur scroll: Meja, Temuan, Karya Data, Karya Desain, Ruangan, dan Malam. Suasana SHALL bergerak dari cahaya sore hangat ke gelap.

#### Scenario: Menggulir dari awal sampai akhir
- **WHEN** pengunjung menggulir dari atas ke bawah
- **THEN** keenam adegan muncul sesuai urutan, dan adegan terakhir berisi kontak

#### Scenario: Menggulir balik
- **WHEN** pengunjung menggulir ke atas dari adegan mana pun
- **THEN** animasi berjalan mundur tanpa lompatan

### Requirement: Kaca pembesar sebagai benang merah
Kaca pembesar yang sama SHALL hadir di setiap adegan, dan isi di balik lensa SHALL tampak diperbesar.

#### Scenario: Lensa di atas nama
- **WHEN** adegan Meja tampil
- **THEN** sebagian nama Yusra terlihat membesar di balik lensa

### Requirement: Bidang di kertas nama dapat dipilih
Data, Desain grafis, dan Tulisan yang tercetak di kertas nama SHALL menjadi tautan ke bagian terkait. Tautan SHALL tetap menempel pada kertas saat kamera bergerak dan dapat dipakai dengan penunjuk, sentuhan, dan papan ketik.

#### Scenario: Menyorot bidang
- **WHEN** pengunjung menyorot atau memfokuskan salah satu bidang
- **THEN** bidang itu dilingkari coretan merah dan muncul catatan tulisan tangan di kertas

#### Scenario: Memilih bidang
- **WHEN** pengunjung memilih salah satu bidang
- **THEN** halaman membuka bagian yang sesuai tanpa harus menonton seluruh animasi

### Requirement: Temuan di kertas grafik
Adegan Temuan SHALL menampilkan kertas grafik bertuliskan "normal itu membosankan", dengan lensa berhenti di satu titik di luar kurva.

#### Scenario: Lensa menemukan pencilan
- **WHEN** adegan Temuan selesai
- **THEN** titik di luar kurva dan catatan "nah, ini menarik" terbaca di dalam lensa

### Requirement: Transisi dari objek
Perpindahan dari Temuan ke Karya Data dan antar kelompok karya SHALL terjadi dengan kamera masuk menembus lensa, bukan dengan potongan atau pudar polos.

#### Scenario: Masuk ke karya
- **WHEN** pengunjung melewati akhir adegan Temuan
- **THEN** isi lensa membesar sampai memenuhi layar dan menjadi adegan berikutnya

### Requirement: Adegan selalu lengkap
Setiap adegan SHALL memuat latar, benda pendukung, dan bayangan yang konsisten. Objek utama MUST NOT tampil sendirian di latar kosong.

#### Scenario: Pemeriksaan adegan
- **WHEN** satu frame diam diambil dari tengah adegan mana pun
- **THEN** terlihat permukaan atau ruangan nyata, sedikitnya tiga benda pendukung, dan arah cahaya yang sama dengan bayangannya

### Requirement: Adegan bereaksi dan terus hidup
Pada perangkat dengan WebGL, adegan SHALL bereaksi pada kursor dan bayangan daun SHALL terus berayun pelan, juga saat halaman diam. Kaca pembesar dan titik merah SHALL dapat dipegang dan digeser, dengan cahaya dan bayangan yang searah dengan latarnya.

#### Scenario: Kursor bergerak
- **WHEN** pengunjung menggerakkan kursor di atas adegan
- **THEN** benda yang lebih tinggi bergeser lebih jauh daripada meja, dan tautan di kertas nama tetap menempel

#### Scenario: Halaman dibiarkan diam
- **WHEN** pengunjung berhenti menggulir di Meja, Data, Desain, Ruangan, atau Malam
- **THEN** selalu ada yang bergerak: bayangan daun, bintang di jendela, atau ngengat di bawah lampu

#### Scenario: Titik merah melompat
- **WHEN** pengunjung menggulir dari Meja ke Data
- **THEN** selalu terlihat tepat satu titik merah, dari grafik sampai menjadi kepala pasak

#### Scenario: Memindahkan kaca pembesar
- **WHEN** pengunjung menarik kaca pembesar lalu melepasnya
- **THEN** isi di balik lensa ikut berubah, lensa tinggal di tempat baru, dan kembali ke jalurnya saat halaman digulir

#### Scenario: Usapan di layar sentuh
- **WHEN** pengunjung mengusap tegak di atas kaca pembesar
- **THEN** halaman tetap bergulir

### Requirement: Fokus mengikuti pusat perhatian
Adegan beranda yang memiliki pengaturan fokus SHALL menampilkan pusat perhatiannya tajam, dengan tepi yang makin buram dan meredup secara bertahap. Buramnya SHALL halus, tanpa kotak-kotak piksel. Pengaturannya SHALL berada bersama pengaturan adegan dan dapat dimatikan satu per satu. Teks, kartu, tombol, dan menu SHALL tidak ikut buram atau meredup. Pada gerak minimal efek ini SHALL tidak ada.

#### Scenario: Meneliti di meja
- **WHEN** kaca pembesar bergerak di adegan Meja
- **THEN** area tajam mengikuti kaca pembesar, dan isi kacanya selalu tajam

#### Scenario: Berkedip
- **WHEN** pengunjung berada di adegan mana pun
- **THEN** kelopaknya berkedip setiap beberapa detik tanpa pernah menutup penuh

#### Scenario: Mengantuk di malam hari
- **WHEN** pengunjung diam beberapa detik di adegan Malam
- **THEN** kedipnya melambat dan tepinya makin redup

#### Scenario: Terbangun
- **WHEN** pengunjung menggerakkan kursor, menyentuh, atau menggulir
- **THEN** area tajam melebar dan kedipnya kembali cepat

#### Scenario: Menyambung ke buku tamu
- **WHEN** pengunjung menggulir dari Malam ke buku tamu
- **THEN** efeknya sudah hilang sebelum sambungan gambar meja terlihat

### Requirement: Pengunjung mengatur efeknya
Navigasi beranda SHALL memiliki ikon pengaturan yang membuka panel berisi kekuatan blur, tepi meredup, mata berkedip, gerak mengikuti kursor, kualitas gambar, suara, dan kekuatan suara alam. Semua efek, termasuk efek suara, SHALL aktif secara bawaan; suara baru terdengar setelah klik, ketukan, atau tombol pertama, perubahan SHALL langsung berlaku dan diingat, dan SHALL dapat dikembalikan ke awal. Pada gerak minimal hanya efek suara yang ditawarkan.

#### Scenario: Suara alam mengikuti cerita
- **WHEN** pengunjung sudah mengetuk sekali dan menggulir cerita
- **THEN** terdengar rekaman burung di adegan sore, jangkrik sejak lampu menyala, dan air di kamar gelap, tanpa alat musik; pergantiannya larut perlahan dan diam saat tab disembunyikan

#### Scenario: Mematikan kedipan
- **WHEN** pengunjung mematikan "Mata berkedip"
- **THEN** kelopak tidak turun lagi, juga setelah halaman dimuat ulang

#### Scenario: Blur nol
- **WHEN** pengunjung menggeser blur ke 0%
- **THEN** seluruh adegan digambar di resolusi penuh tanpa blur

### Requirement: Tali foto di kamar gelap dapat ditarik
Foto yang dijemur di kamar gelap SHALL dapat digeser ke samping dengan tetikus maupun sentuhan, tanpa mengganggu gulir tegak dan tanpa menutupi teks. Foto contoh SHALL ditandai sebagai contoh dan tidak tampil di halaman galeri.

#### Scenario: Melihat foto lain
- **WHEN** pengunjung menarik tali ke samping
- **THEN** foto lain masuk ke layar, berayun sesuai kecepatannya, dan berhenti di ujung tali

### Requirement: Scroll tetap milik pengunjung
Gerakan SHALL mengikuti scroll bawaan browser. Halaman MUST NOT mengunci, mempercepat, atau membelokkan arah scroll.

#### Scenario: Berhenti di tengah adegan
- **WHEN** pengunjung berhenti menggulir
- **THEN** gerakan kamera mereda dalam satu detik dan posisi halaman tidak berpindah sendiri

### Requirement: Navigasi langsung
Beranda SHALL menyediakan navigasi ke Karya, Tulisan, Tentang, dan Kontak yang dapat dipakai sejak adegan pertama.

#### Scenario: Pengunjung terburu-buru
- **WHEN** pengunjung memilih Kontak pada adegan pertama
- **THEN** bagian kontak tampil tanpa harus menonton seluruh animasi
