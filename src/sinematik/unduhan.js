// Berkas yang dipakai adegan 3D. Adegan disusun satu per satu supaya gerakan tidak tersendat, tetapi berkasnya diminta
// bersamaan sejak awal; kalau menunggu giliran, layar pembuka jadi beberapa kali lebih lama. uji/situs.mjs memeriksa daftarnya lengkap.
const BENDA = ['ruang.hdr', ...['alat-tulis', 'cangkir', 'kipas', 'kursi', 'lampu', 'lup', 'tanaman-besar', 'tanaman-kecil'].map((n) => `${n}.glb`),
  ...['dinding', 'lantai', 'meja'].flatMap((n) => [`${n}-warna.webp`, `${n}-kasar.webp`, `${n}-timbul.webp`]), ...['gagang', 'kitab-warna', 'kitab-kilap', 'langit-malam', 'langit-senja', 'linen', 'sampul-depresi'].map((n) => `${n}.webp`)];
const KARYA = ['atlas/01', 'atlas/02', 'kaos-tauhid/01', 'khutbah-jumat/01', 'kse-unhas/01', 'kse-unhas/02', 'ldk-mpm-unhas/02', 'masjid-al-mubarak/01', 'richisam-chicken/05', 'sirath/01', 'sirath/03', 'sirath/04', 'sirath/08', 'spinex-ysr/01', 'spinex-ysr/03'];
export const UNDUHAN = [...BENDA.map((n) => `/3d/${n}`), ...KARYA.map((n) => `/images/karya/${n}.webp`)];
const diambil = {};
/** Mengunduh satu berkas, sekali saja, dan memberi alamat blob untuk pemuat Three.js. */
export const ambil = (u) => (diambil[u] ??= fetch(u).then((r) => { if (!r.ok) throw new Error(`${u}: ${r.status}`); return r.blob(); }).then((b) => URL.createObjectURL(b)));
/** Galatnya ditangani pemuat yang memerlukan berkas itu. */
export const unduhAwal = () => { for (const u of UNDUHAN) ambil(u).catch(() => {}); };
