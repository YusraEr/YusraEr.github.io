# Tasks

## 1. Prototipe yang bisa digulir (gerbang persetujuan)

- [x] 1.1 Pindahkan sumber render ke `render/` dengan versi terkunci; verifikasi satu perintah (`render/semua.sh`) menghasilkan semua frame Meja dan Temuan, yang kini satu set pengganti `preview/v3`
- [x] 1.2 Buat lintasan kamera dan lensa untuk Meja ke Temuan dengan parameter waktu 0 sampai 1; verifikasi 5 frame kunci tersambung tanpa benda saling menembus
- [x] 1.3 Render 30 frame berurutan dan periksa kedipan; verifikasi lewat video pendek
- [x] 1.4 Pilih tiga calon huruf grotesk berlisensi terbuka dan tampilkan di adegan Meja; verifikasi Yusra memilih satu
- [x] 1.5 Render draf sekitar 90 frame berukuran kecil untuk dua adegan; verifikasi semua berkas ada dan total ukurannya tercatat (120 frame desktop 3,64 MB; 80 frame ponsel 2,09 MB)
- [x] 1.6 Buat pemutar frame dengan GSAP ScrollTrigger beserta teksnya di halaman terpisah `/prototipe/`; verifikasi maju, mundur, dan berhenti di desktop serta emulasi ponsel
- [x] 1.8 Ubah papan biru menjadi lembar blueprint berskala dan jadikan bidang di kertas nama tautan; verifikasi letak tautan cocok dengan gambar di desktop dan ponsel
- [x] 1.7 Ukur fps dan tunjukkan prototipe ke Yusra; verifikasi ada persetujuan tertulis atas gambar dan gerakan sebelum kelompok 3 dimulai

## 2. Konten dan bahasa

- [x] 2.1 Catat semua URL dari peta situs lama sebagai data uji; verifikasi jumlahnya cocok dengan hasil pembangunan `main`
- [x] 2.2 Tambahkan skema karya (kategori, tahun, peran, privat, dua bahasa) dengan pemeriksaan saat pembangunan; verifikasi uji untuk kolom kosong dan karya privat
- [ ] 2.3 Terjemahkan empat proyek ke bahasa Indonesia; verifikasi Yusra memeriksa teksnya
- [x] 2.4 Masukkan proyek dan karya desain susulan dari Yusra; verifikasi tiap karya muncul tanpa perubahan kode
- [x] 2.5 Buat rute `/en/` dan pengalih bahasa; verifikasi pindah bahasa membuka halaman yang sama

## 3. Adegan lengkap

- [ ] 3.1 Susun adegan Karya Data dan Karya Desain beserta transisi menembus lensa; verifikasi gambar diam disetujui Yusra
- [ ] 3.2 Susun adegan Ruangan dan Malam; verifikasi gambar diam disetujui Yusra
- [x] 3.3 Buat kamera potret untuk keenam adegan; verifikasi teks dan lensa terbaca pada lebar 360 piksel
- [x] 3.4 Render frame akhir desktop dan ponsel dengan kemampuan melanjutkan; verifikasi total paling banyak 12 MB dan 5 MB
- [x] 3.6 Isi kaca pembesar setajam aslinya: digambar kamera kedua dari dekat; verifikasi tepi huruf di dalam lensa tidak buram pada layar kepadatan ganda
- [ ] 3.7 Pindahkan semua adegan ke 3D langsung (disetujui Yusra 2027-01-03): satu meja bersambung, satu ruangan, bayangan daun, titik terbang, surat, lampu; verifikasi 60 fps di laptop, WebGPU dan WebGL, satu titik merah di sepanjang lompatan, dan persetujuan Yusra di laptop serta ponsel asli

## 4. Beranda

- [x] 4.1 Bangun beranda dengan HTML dan satu gambar per adegan tanpa JavaScript; verifikasi semua teks dan tautan berfungsi saat JavaScript mati
- [x] 4.2 Pasang pemutar frame dengan pemuatan bertahap dan batas memori; verifikasi frame terdekat tampil pada koneksi lambat
- [x] 4.3 Tambahkan mode gerak minimal dan hemat data; verifikasi rangkaian frame tidak diunduh
- [x] 4.4 Pasang navigasi, fokus, dan padanan teks; verifikasi penelusuran Tab dan pemeriksaan aksesibilitas otomatis tanpa galat serius
- [ ] 4.5 Tulis naskah dua bahasa; verifikasi Yusra menyetujui humornya

- [x] 4.6 Ganti langit lukisan dengan foto panorama senja dan malam; verifikasi bintang terlihat di jendela sebelum lampu menyala
- [ ] 4.7 Buat transisi titik dari Data ke Desain; verifikasi Yusra menyetujui drafnya
- [ ] 4.8 Tambahkan lembar kertas berisi permainan, pengalaman, dan sertifikat; verifikasi papan ketik, ponsel, dan persetujuan Yusra atas isinya
- [ ] 4.7a Pisahkan prediksi stroke (proyek tim, 2024) dari skripsi SpineX-YSR (2026) di adegan Data: kartu menyebut proyeknya masing-masing, bahan skripsi di atas map berlabel; verifikasi persetujuan Yusra setelah render terpasang
- [ ] 4.8a Poles bagian pengalaman dan sertifikat di lembar kertas: susunan, jarak, tipografi, dan reaksi saat disentuh kursor; verifikasi terbaca di 360 sampai 1920 px, dapat dipakai dengan papan ketik, dan persetujuan Yusra
- [x] 4.8b Tambahkan karya desain yang memuat foto orang dan sampul skripsi (izin dari Yusra, 2027-01-02); tanpa wanita yang tidak berhijab, nomor rekening, nomor telepon, dan kode QR disensor; verifikasi seluruh gambar karya, termasuk yang sudah lama terpasang
- [x] 4.8c Rombak halaman Tulisan dan isi artikelnya: sekarang rata kiri dengan ruang kosong lebar di kanan. Isi lebar layar dengan susunan yang punya alasan (catatan pinggir, daftar isi, gambar yang melebar), panjang baris tetap nyaman dibaca; verifikasi di 360, 834, 1280, dan 1920 px dan persetujuan Yusra atas pratinjaunya. Terpasang 2027-01-03: sebaran titik, rak per topik, daftar isi, catatan pinggir; disetujui Yusra 2027-01-03
- [x] 4.8d Hidupkan halaman Karya selain bagian desain, yang sudah disetujui dan tidak diubah; verifikasi persetujuan Yusra atas pratinjaunya. Terpasang 2027-01-03; disetujui Yusra 2027-01-03
- [x] 4.8e Hidupkan halaman Tentang supaya sejiwa dengan beranda, bukan daftar teks; verifikasi persetujuan Yusra atas pratinjaunya. Terpasang 2027-01-03: garis waktu yang mengikuti bacaan; disetujui Yusra 2027-01-03
- [x] 4.8f Satukan semuanya: cerita yang sama (meja, kaca pembesar, titik merah) berlanjut dari beranda ke Karya, Tulisan, dan Tentang, dan perpindahan antaradegan maupun antarhalaman mulus tanpa kedip atau lompatan; verifikasi maju, kembali, dan gerak minimal. Terpasang 2027-01-03: titik merah dan gambar karya terbang antarhalaman; disetujui Yusra 2027-01-03
- [ ] 4.8g Rombak permainan mencari titik: sekarang terlalu susah dan kurang mengena (pendapat Yusra 2027-01-03). Beri tanda saat lensa mendekat, usahakan ketemu dalam sekitar 10 detik, dan beri titiknya cerita; verifikasi diuji beberapa orang, papan ketik, dan persetujuan Yusra. Terpasang 2027-01-03: tanda hangat-dingin, titik melompat setelah 7 detik; menunggu dicoba beberapa orang
- [ ] 4.9 Lanjutkan benang titik merah ke transisi lain (Meja ke Data dalam satu gerakan kamera tanpa berhenti dan tanpa berganti ke video, kertas melayang di adegan Malam); verifikasi setelah 4.7 disetujui
- [x] 4.9a Buat surat jatuh seperti kertas sungguhan: melengkung oleh udara, menukik dan hampir berhenti di ujung ayunan, mendarat dengan tepi belakang lebih dulu (`src/sinematik/adegan/surat.js`); verifikasi tidak menembus meja, lampu, dan cangkir, serta persetujuan Yusra atas videonya
- [ ] 4.10 Buat pita klise melengkung berisi semua karya (tarik, lempar, tombol, kaca pembesar di kursor); verifikasi 60 fps, papan ketik, ponsel, dan persetujuan Yusra
- [x] 4.11 Simpan posisi baca di tiap entri riwayat; verifikasi kembali, maju, muat ulang, dan ganti bahasa mendarat di posisi semula
- [ ] 4.12 Pindahkan menu ke satu baris di atas, ringkas kartu menjadi label, dan longgarkan jarak tulisan; verifikasi tidak ada yang bertumpuk di 360, 390, 834, 1280, dan 1920 px

## 4b. Interaksi kecil

- [x] 4b.1 Animasi hover: garis bawah menu dan tautan digambar seperti goresan tangan, label terangkat seperti kertas, tombol menekan; verifikasi fokus papan ketik mendapat keadaan yang sama
- [x] 4b.2 Parallax kedalaman: render peta kedalaman tiap frame, lalu geser gambar menurut kedalamannya mengikuti kursor sehingga benda terasa 3D; verifikasi 60 fps, tautan di kertas nama tetap menempel, tambahan unduhan kecil, dan mati pada gerak minimal
- [x] 4b.2a Bayangan daun yang selalu berayun pelan di atas meja, juga saat halaman diam; verifikasi berhenti di luar layar dan pada gerak minimal
- [x] 4b.2b Parallax di lembar kertas: benda hiasan bergerak dengan kedalaman berbeda saat digulir
- [x] 4b.3 Objek interaktif: semua benda lepas bereaksi pada kursor, lampu meja bisa dinyalakan dan dimatikan, pasak merah dan titik merah bereaksi; verifikasi dapat dipakai dengan papan ketik dan tidak menghalangi gulir
- [x] 4b.3a Deteksi kursor menurut bentuk bendanya, bukan lingkaran kasar, supaya benda kecil dan panjang seperti pulpen, pensil, dan penghapus bereaksi tepat saat disentuh; verifikasi ujung pulpen bereaksi dan meja kosong di sampingnya tidak
- [x] 4b.3b Kursor khusus yang sejiwa dengan kaca pembesar dan titik merah, berubah di atas tautan, benda yang bisa dipegang, dan pita klise; verifikasi tidak ada di layar sentuh, tidak tertinggal di belakang gerakan tangan, fokus papan ketik tetap terlihat, dan mati pada gerak minimal
- [x] 4b.5 Objek 3D langsung (Three.js) untuk kaca pembesar dan titik merah: dapat dipegang, digeser, dan bereaksi pada kursor, dengan cahaya, bayangan, dan kamera yang sama dengan latar. Adegan Meja dulu; verifikasi 60 fps, sentuhan tidak mengganggu gulir, kembali ke frame biasa tanpa WebGL, dan persetujuan Yusra sebelum adegan lain
- [x] 4b.6 Layar pembuka versi sendiri: titik menumpuk menjadi kurva normal, lalu titik merah membuka adegan seperti lensa; verifikasi tidak tampil tanpa JavaScript atau pada gerak minimal
- [x] 4b.6a Layar pembuka baru terbuka setelah semua adegan selesai dimuat (permintaan Yusra 2027-01-03), batas 25 detik; verifikasi gulir terkunci sampai saat itu dan tidak ada adegan yang menyusul setelah terbuka
- [x] 4b.9 Halaman bereaksi pada kursor yang bergerak, juga di luar beranda: cahaya, bayangan, dan letak benda mengikuti kursor; verifikasi 60 fps, tidak mengganggu membaca, dan mati pada gerak minimal
- [x] 4b.10 Kedalaman pada gambar 2D: poster dan foto karya dipecah menjadi lapisan yang bergeser berbeda menurut kursor dan gulir; verifikasi karya tetap tampil apa adanya saat kursor diam, dan persetujuan Yusra atas satu contoh lebih dulu. Contoh disetujui Yusra 2027-01-03, lalu dipakai di 33 poster; poster dengan wajah orang yang jelas dan gambar datar (logo, palet, tulisan saja) dilewati
- [x] 4b.10a Poster desain tampil seperti cetakan foto yang sedikit terangkat (permintaan Yusra 2027-01-03), di galeri halaman Karya dan di halaman rincinya: bayangan di meja, kertas miring menurut kursor atau gulir, isinya tetap berlapis; verifikasi lensa tetap tepat, gerak minimal diam, dan gulir 60 fps
- [x] 4b.11 Teks terungkap saat dibaca (text reveal) untuk judul dan kalimat kunci; verifikasi isinya tetap terbaca pembaca layar, tanpa JavaScript, dan pada gerak minimal
- [x] 4b.7 Efek suara untuk interaksi (mengangkat dan menaruh lensa, bola memantul, pita film, lampu, kertas); verifikasi mati secara bawaan dengan tombol suara yang mudah ditemukan, pilihannya diingat, dan suaranya dibuat di peramban sehingga tidak ada berkas yang diunduh
- [x] 4b.8 Terapkan cahaya, kedalaman, dan objek hidup ke Data, Desain, Ruangan, dan Malam; verifikasi dikerjakan setelah 4b.5 disetujui
- [ ] 4b.4 Ukur ulang fps dan ukuran unduhan setelah semua interaksi terpasang; verifikasi batas pada spec terpenuhi. 2027-01-03: unduhan sampai terbuka 7,27 MB (batas 8), ponsel simulasi 60 fps; laptop perlu diukur ulang saat GPU tidak dipakai aplikasi lain
- [x] 4b.12 Beri animasi saat membuka sebuah karya menuju halamannya (permintaan Yusra 2027-01-03), dari galeri Karya, pita klise, dan kartu di beranda: kartu atau posternya sendiri yang terangkat dan membesar menjadi kepala halaman karya, dan kembali ke tempatnya saat ditutup; verifikasi di Chrome, Safari, dan Zen/Firefox, 60 fps, tombol kembali, gerak minimal langsung berpindah, dan tidak menunda perpindahan lebih dari 0,5 detik. Selesai 2027-01-03: View Transitions bawaan di Chrome dan Zen, cadangan buatan sendiri untuk peramban yang belum punya
- [x] 4b.12a Animasikan semua perpindahan antarhalaman, termasuk di Zen/Firefox yang belum punya View Transitions antardokumen (permintaan Yusra 2027-01-03); verifikasi beranda, Karya, rincian karya, Tulisan, Tentang, dan Galeri, maju dan mundur. Selesai 2027-01-03, dijaga uji otomatis
- [x] 4b.15 Ganti tautan media sosial menjadi logo (permintaan Yusra 2027-01-03); verifikasi namanya tetap terbaca pembaca layar dan sasaran sentuhnya cukup besar. Selesai 2027-01-03
- [ ] 4b.16 Tambah bagian galeri pribadi (permintaan Yusra 2027-01-03): foto pilihan Yusra, isinya cukup menaruh berkas di satu folder; verifikasi aturan foto tetap dipatuhi (tanpa wanita tidak berhijab, nomor dan QR disensor) dan Yusra memilih fotonya. Terpasang 2027-01-03 sebagai adegan tersembunyi (kamar gelap, terbuka saat lampu dimatikan di Malam) dan halaman /gallery/; menunggu foto pilihan Yusra, sekarang berisi tiga foto lama
- [x] 4b.17 Perbaiki cahaya lampu belajar (arah, berkas cahaya, debu), ubah buku menjadi kitab Arab, perbaiki isi cangkir kopi, bola dan bayangannya di kaca pembesar, kemunculan ngengat dan kaca pembesar, serta kaca pembesar yang menembus benda (permintaan Yusra 2027-01-03); dijaga uji otomatis
- [x] 4b.19 Cabut reaksi kursor (lensa, miring, terangkat) pada foto di halaman; gantinya foto yang diklik terangkat mendekat dan latarnya menggelap (permintaan Yusra 2027-01-03); dijaga uji otomatis
- [x] 4b.18 Ubah semua gambar menjadi WebP lewat skrip, dan tambah karya proposal Wahdah Inspirasi Zakat (permintaan Yusra 2027-01-03)
- [x] 4b.13 Layar pembuka baru terbuka setelah semuanya benar-benar siap: benda, shader, huruf, dan gambar di lembar kertas, lalu beberapa gambar pertama sudah lancar (permintaan Yusra 2027-01-03); verifikasi di jaringan lambat dan di Zen. Selesai 2027-01-03: menunggu benda, shader, huruf, gambar, antrean GPU, dan beberapa gambar yang sudah lancar
- [ ] 4b.14 Perbaiki kembali dari tautan luar di Zen/Firefox yang melompat ke adegan kedua, dan peringatan galat Next.js di sana; verifikasi dengan uji otomatis di Zen. 2027-01-03: lompatannya tidak pernah bisa dimunculkan di Zen berprofil kosong; penjagaan fokus, posisi, dan berkas lama yang hilang sudah dipasang; menunggu dicoba Yusra di Zen miliknya
- [x] 4b.20 Efek fokus di Malam dan Meja sebagai contoh (permintaan Yusra 2027-01-03): tepi buram halus dan meredup bertahap, tanpa kotak-kotak piksel, kedip rutin tiap beberapa detik di Malam; verifikasi di WebGPU dan WebGL 2, fps dengan dan tanpa efek, lalu tunggu persetujuan Yusra
- [ ] 4b.21 Setelah 4b.20 disetujui, teruskan ke adegan lain: lompatan bola, Data, titik menjadi poster, Desain, Ruangan, dan kamar gelap; verifikasi pergantiannya menyatu maju dan mundur, serta fps tiap adegan. Kedip kini di semua adegan dan menutup lebih dalam (permintaan Yusra 2027-01-03)
- [x] 4b.26 Kembalikan reaksi kertas (miring, terangkat) dan kedalaman yang mengikuti kursor pada foto di halaman; yang dicabut hanya kursor kaca pembesar (koreksi Yusra 2027-01-03)
- [x] 4b.27 Beri jarak antara papan karya desain dan tombol saringan; dijaga uji otomatis
- [x] 4b.28 Rincian karya memakai dua kolom di layar lebar (judul di kiri, bacaan di kanan) dan gambar selebar halaman, supaya sisi kanan tidak kosong (permintaan Yusra 2027-01-03); dijaga uji otomatis
- [x] 4b.29 Efek suara nyala secara bawaan (permintaan Yusra 2027-01-03, menggantikan bawaan mati di 4b.7 dan 4b.25); pilihan mematikannya diingat, dijaga uji otomatis
- [x] 4b.30 Suara alam sebagai musik latar, tanpa alat musik (permintaan Yusra 2027-01-03): burung di sore, jangkrik di malam, air di kamar gelap; rekaman domain publik National Park Service, diunduh setelah sentuhan pertama, kekuatannya di pengaturan
- [x] 4b.22 Yusra menyetujui hasil akhir efek fokus sebelum diterbitkan ke main
- [x] 4b.25 Ikon pengaturan di navigasi beranda: kekuatan blur, tepi meredup, kedip, ikuti kursor, kualitas gambar, suara; semuanya aktif bawaan kecuali suara (permintaan Yusra 2027-01-03)
- [x] 4b.24 Kamar gelap: tambah foto contoh dan tali yang bisa ditarik ke samping (permintaan Yusra 2027-01-03); verifikasi dengan tetikus dan sentuhan
- [x] 4b.23 Unduh berkas 3D dan gambar karya serentak, masing-masing sekali, supaya layar pembuka lebih cepat terbuka

## 5. Karya dan halaman baca

- [x] 5.1 Buat komponen pengganti Once UI untuk MDX; verifikasi ke-23 tulisan dan semua proyek terbangun dengan isi teks yang sama
- [x] 5.2 Bangun daftar dan rincian karya dengan saringan kategori; verifikasi saringan tercatat di URL
- [x] 5.3 Buat lensa pemeriksa untuk gambar desain; verifikasi penunjuk, sentuhan, dan papan ketik
- [x] 5.4 Bangun blog, tentang, dan galeri; verifikasi lebar 360 piksel tanpa geser samping dan tanpa foto templat
- [x] 5.5 Hapus Once UI dan kode yang tidak terpakai; verifikasi tidak ada impor tersisa dan pembangunan lolos
- [x] 5.6 Ganti `public/sw.js` dengan versi pencabut; verifikasi pengunjung lama menerima situs baru
- [x] 5.6a Rapikan struktur folder supaya modular dan mudah diubah: satu folder per adegan dan per bagian halaman, teks dan pengaturan (warna, urutan adegan, tautan) terpisah dari kode, sisa percobaan dibuang; verifikasi dengan menambah satu karya, mengganti satu teks, dan mematikan satu adegan, masing-masing cukup dari satu berkas, lalu catat caranya di README. Diperiksa 2027-01-03: karya WIZ ditambah, satu teks diganti, dan adegan Desain dimatikan, masing-masing dari satu berkas
- [x] 5.7 Perbarui README dengan cara menambah karya dan merender ulang; verifikasi langkahnya dapat diikuti dari awal. Selesai 2027-01-03

## 6. Pemeriksaan akhir

- [x] 6.1 Jalankan uji URL lama terhadap hasil pembangunan; verifikasi tidak ada yang 404
- [ ] 6.2 Ukur unduhan pertama, fps, dan kestabilan tata letak di Chrome, Safari, dan Firefox; verifikasi batas pada spec terpenuhi. Chrome dan WebKit sudah diperiksa; Firefox belum, karena peramban ujinya tidak bisa dijalankan di laptop ini
- [ ] 6.3 Tinjau bersama Yusra di laptop dan ponsel asli; verifikasi ada persetujuan tertulis
- [ ] 6.4 Pasang Google Analytics sebagai langkah terakhir (permintaan Yusra 2027-01-03); verifikasi kunjungan tercatat di laporan waktu nyata, tidak memperlambat layar pembuka, dan pengunjung diberi tahu. Menunggu Measurement ID dari Yusra

## Workflow follow-up

- Minta izin baru sebelum menggabungkan ke `main`, karena penggabungan langsung menerbitkan situs.
- Arsipkan perubahan setelah situs terbit dan diperiksa.
