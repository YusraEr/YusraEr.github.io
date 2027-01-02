# Design

## Context

Motivasi ada di `proposal.md`. Batasan yang membentuk pendekatan:

- Situs adalah ekspor statis Next.js 15 (`output: 'export'`) ke GitHub Pages. Push ke `main` langsung menerbitkan.
- Ke-23 tulisan dan 4 proyek MDX memakai komponen Once UI (sekitar 250 `<Text>`, 83 `<Column>`, 40 `<Feedback>`, 31 `<AccordionGroup>`, 12 `<Table>`). Sebanyak 24 berkas di `src` mengimpor Once UI.
- Uji render sudah membuktikan alurnya: Sculta untuk model, `three-gpu-pathtracer` 0.0.31 (WebGPU) dengan denoiser OIDN untuk gambar. Frame 1600x900 memakan sekitar 25 detik di Mac M4. Ukurannya sekitar 48 KB (AVIF, mutu 50), atau 16 KB pada lebar 720.
- Preview yang disetujui ada di `preview/v3/`. Sumbernya ada di `preview/sumber/`.

## Goals / Non-Goals

**Goals:**
- Gambar setara foto, gerakan yang mengikuti tangan, dan tipografi yang percaya diri.
- Satu sumber adegan untuk desktop, ponsel, dan gambar diam.

**Non-Goals:**
- Musik dengan alat musik. Suara alam dan efek suara menyala secara bawaan (permintaan Yusra 2027-01-03) dan bisa dimatikan di pengaturan.

## Decisions

### 1. Adegan digambar langsung di GPU (mengganti frame hasil render, 2027-01-03)
Versi awal memutar rangkaian gambar hasil path tracer. Yusra menilai gerakannya kaku dan sambungannya terlihat: kamera hanya bisa berada di jalur yang sudah dirender, dan pergantian gambar ke benda hidup memunculkan dua bola. Sekarang semuanya satu dunia Three.js (WebGPU, otomatis WebGL 2 bila belum ada). Yusra menyetujuinya setelah melihat draf yang dibandingkan dengan hasil render.
- *Tetap memakai frame*: ditolak karena alasan di atas, dan unduhannya lebih besar (22 MB berkas dibanding sekitar 7 MB untuk seluruh dunia 3D).
- *Video yang digeser*: ditolak. Pencarian posisi video tersendat di Safari dan saat digulir mundur.

### 2. Gerakan
Scroll bawaan browser dengan `scrub` sekitar 0,6 detik, tanpa ScrollSmoother. Kamera dianimasikan dengan kurva halus dan berhenti sejenak di tiap adegan supaya teks sempat dibaca. Nilai akhirnya ditentukan lewat prototipe.
- *ScrollSmoother atau Lenis*: ditunda. Hanya ditambahkan bila prototipe terasa kasar, karena menambah risiko pada aksesibilitas.

### 3. Alur adegan

| Adegan | Isi | Cahaya |
|---|---|---|
| Meja | Nama di kertas, lensa memperbesar "gg", kertas grafik mengintip di kanan | Sore |
| Temuan | "normal itu membosankan", lensa berhenti di titik pencilan | Sore |
| Karya Data | Menembus lensa ke cetakan proyek data | Sore rendah |
| Karya Desain | Cetakan karya desain dan kipas contoh warna | Senja |
| Ruangan | Dinding berbingkai, buku, tanaman; tulisan dan tentang | Senja gelap |
| Malam | Lampu meja saja; kontak | Gelap |

Karya di adegan 3 dan 4 memakai gambar asli yang ditempel sebagai tekstur, jadi menggantinya cukup mengganti nama berkas di `src/sinematik/adegan/`.

### 4. Kamera ponsel tersendiri
Layar tegak memakai kamera sendiri, bukan potongan dari desktop, supaya lensa dan tulisan tetap terbaca.

### 5. Teks
Judul dan keterangan berupa HTML. Yang tercetak di gambar hanya nama, bidang, dan tulisan tangan, yaitu isi yang tidak cepat basi. Jumlah karya dan tulisan MUST dihitung dari konten, tidak ditanam di gambar.

Helvetica Neue di preview tidak berlisensi untuk web. Penggantinya Schibsted Grotesk (lisensi OFL), dipilih Yusra pada prototipe dari tiga calon, dan dipakai sama persis di gambar dan di HTML. Tulisan tangan memakai tulisan asli Yusra bila tersedia, atau huruf tulisan tangan berlisensi terbuka.

### 6. Warna
Kayu walnut, krem kertas `#ECE5D6`, biru linen tua `#1B2A4A`, dan merah bata `#C8431B` sebagai satu-satunya aksen, yaitu warna titik pencilan. Halaman baca memakai krem dan biru tua dengan aksen yang sama.

### 7. Melepas Once UI secara bertahap
Dibuat komponen pengganti dengan nama yang sama (`Text`, `Column`, `Row`, `Grid`, `Feedback`, `Table`, `CodeBlock`, `AccordionGroup`, `Card`, `Media`, `Icon`, `SmartLink`) untuk MDX, sehingga berkas tulisan tidak perlu disunting. Once UI dihapus setelah semua halaman lolos perbandingan isi.

### 8. Bahasa
Alamat utama berbahasa Indonesia dan `/en/` berbahasa Inggris, dihasilkan statis. Isi proyek yang sekarang berbahasa Inggris menjadi versi EN, lalu dibuat terjemahan Indonesianya untuk diperiksa Yusra.

### 9. Penyiapan aset terpisah dari situs
Skrip yang mengecilkan model dan tekstur berada di `render/` dengan `package.json` sendiri, sehingga tidak masuk ke paket situs. Hasilnya di `public/3d/`.

### 10. Transisi berupa kejadian, bukan tirai
Yusra menilai versi pertama kurang bercerita dibanding Oryzo dan shader.se. Benda kini ikut bergerak, dan titik merah menjadi benang merah dari awal sampai akhir.
- *Data ke Desain*: 5.110 titik terangkat dari kertas dan mendarat sebagai poster Sirath (`src/sinematik/adegan/sebar.js`). Ketiga meja berada di satu dunia, jadi kamera tidak pernah terputus.
- *Desain ke Ruangan*: lembar kertas grafik naik menutupi meja, berisi permainan mencari titik, pengalaman, dan sertifikat. Pergantian adegan terjadi di baliknya.
- *Malam ke buku tamu*: latar buku tamu meneruskan gambar terakhir ke bawah dengan kamera yang sama.

Isi lembar berupa HTML biasa, sehingga menambah pengalaman atau sertifikat cukup lewat teks.

### 11. Susunan dunia 3D
- Dua tempat: satu meja panjang untuk Meja, Data, dan Desain (jaraknya `JARAK`), dan satu ruangan untuk Ruangan dan Malam. Keduanya berganti di balik lembar kertas.
- `src/sinematik/urutan.js` berisi urutan, panjang, dan cahaya tiap adegan; `lintasan.js` berisi kamera; `adegan/` berisi benda; `dunia/` berisi mesinnya.
- Jendela dan daun tidak ikut peta bayangan, tetapi digambar kecil dari arah matahari lalu menyaring cahayanya. Hasilnya lembut, murah, dan berayun tiap frame, sementara bayangan benda tetap tajam.
- Isi kaca pembesar digambar kamera kedua dari dekat, sehingga tulisan di dalamnya setajam aslinya.
- Di ponsel, tekstur dan bayangan lebih kecil dan penggelapan celah dimatikan. Di perangkat mana pun, resolusi turun sendiri bila gerakannya tidak lancar.
- Shader semua benda disusun di balik layar pembuka, supaya adegan yang baru muncul tidak tersendat.
- Tanpa WebGL, pada gerak minimal atau hemat data, dan bila GPU gagal, halaman memakai gambar diam.

### 12. Layar pembuka
Yusra meminta layar ini baru terbuka setelah semua adegan siap. Karena itu gulir dikunci selama memuat, dengan batas 25 detik untuk jaringan yang sangat lambat; adegan yang belum ada menyusul. Pada kunjungan berikutnya berkasnya sudah tersimpan di browser, jadi layar ini singkat. Tanpa JavaScript ia tidak pernah tampil.

## Risks / Trade-offs

- [GPU ponsel kelas bawah tidak kuat] → Resolusi turun sendiri; diuji di ponsel asli sebelum terbit.
- [Browser belum mendukung WebGPU] → Three.js beralih ke WebGL 2; keduanya diuji.
- [Unduhan awal membesar] → Model dan tekstur dikecilkan dari 154 MB ke sekitar 2,5 MB; batas 8 MB dijaga uji otomatis.

## Migration Plan

1. Semua pekerjaan berlangsung di `gsap-redesign`. `main` tetap situs lama.
2. Pratinjau dijalankan lokal dan diperiksa Yusra di laptop dan ponsel.
3. Penggabungan ke `main` hanya setelah izin tertulis baru. Izin yang dulu sudah tidak berlaku.
4. Pengembalian: batalkan commit penggabungan di `main`; GitHub Actions menerbitkan ulang situs lama.

## Open Questions

- Karya mana yang menjadi unggulan di adegan 3 dan 4. Tidak menghambat prototipe karena dua adegan pertama tidak memuatnya.
- Alamat LinkedIn yang benar. Tautannya disembunyikan sampai tersedia.
