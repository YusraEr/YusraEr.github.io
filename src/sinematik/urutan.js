// Pengaturan beranda: urutan adegan dari atas ke bawah. Menghapus satu baris mematikan adegan itu.
// panjang = tinggi layar yang digulir; jeda = waktu tambahan di akhirnya; rentang = bagian lintasan kamera yang dipakai.
// tempat = dunia 3D-nya ('meja' atau 'ruang'); perlu = berkas di adegan/ yang harus sudah ada; z = letak mejanya di dunia;
// fokus(t, lensa) = pusat yang tajam dan tepi yang buram dan meredup, lihat dunia/fokus.js; hapus untuk mematikannya di adegan itu.
//   pusat = titik di dunia; inti = jari-jari area tajam, pudar = jarak sampai paling buram (bagian tinggi layar), lebar = area tajam melebar berapa kali;
//   blur = kuatnya, 0 sampai 1; lup = 0 bila kaca pembesar boleh ikut buram; warna dan gelap = warna tepinya dan seberapa kuat; tegak = pengganti untuk layar potret.
// kedip = jeda antarkedipan [detik, detik]; kantuk = kedipnya melambat dan berat saat pengunjung diam.
// alam(t) = suara latarnya: 'burung', 'jangkrik', atau 'air', lihat suara.js.
// cahaya(t) = [susunan awal, susunan akhir, campuran, z]. Warna dan letak cahaya ada di lintasan.js.
import { JARAK, JEND, LOMPAT, RENTANG, SENJA_DESAIN, SORE_DATA, SORE_MEJA, SURAT, halus, keadaan, keadaanAlih, keadaanData, keadaanDesain, keadaanJatuh, keadaanRuang, letakBola } from './lintasan.js';

const diam = (a, z) => () => [a, a, 0, z];
const KEDIP = [5, 8];
const burung = () => 'burung', jangkrik = () => 'jangkrik';
const campur = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
/** Titik yang berpindah halus menurut waktunya: [[t, [x, y, z]], ...]. */
const pindah = (t, kunci) => { const i = Math.max(0, kunci.findLastIndex(([w]) => w <= t)), [a, p] = kunci[i], [b, q] = kunci[i + 1] ?? [a + 1, p]; return campur(p, q, halus(a, b, t)); };

// --- rasa fokus tiap adegan
const fokusMeja = (t, lensa) => ({ pusat: lensa, inti: 0.38, lebar: 1.5, pudar: 0.5, blur: 0.9, warna: 0x9a6a3c, gelap: 0.4, tegak: { inti: 0.24, lebar: 1 } }); // orang yang sedang meneliti
const fokusJatuh = (t, lensa) => { // mengejar titik merah; tepinya paling buram saat bolanya paling cepat
  const laju = halus(LOMPAT[0], 0.35, t) * (1 - halus(0.6, LOMPAT[1], t));
  return { pusat: campur(campur(lensa, letakBola(t), halus(0, LOMPAT[0], t)), lensa, halus(0.84, 1, t)), inti: 0.38 - 0.2 * laju, lebar: 1.4, pudar: 0.5 - 0.12 * laju, blur: 0.8 + 0.5 * laju, lup: 1 - laju, warna: 0x9a6a3c, gelap: 0.35 };
};
const fokusData = (t, lensa) => { // konsentrasi; sekelilingnya meredup saat lensa sampai di temuan
  const u = halus(0.5, 0.68, t);
  return { pusat: lensa, inti: 0.5 - 0.1 * u, lebar: 1.6, pudar: 0.5, blur: 0.5 + 0.2 * u, warna: 0x5a3a22, gelap: 0.2 + 0.4 * u, tegak: { lebar: 1, pudar: 0.6 } };
};
const fokusAlih = (t) => { // buram seperti gambar yang belum jadi, lalu menajam bersama titik-titik yang menjadi poster
  const kabur = halus(0.28, 0.5, t) * (1 - halus(0.66, 0.87, t));
  return { pusat: pindah(t, [[0.1, [-1.7, 0, 1.5 + JARAK]], [0.6, [2.05, 0, 1.35 + 2 * JARAK]]]), inti: 0.42 - 0.62 * kabur, lebar: 1.3, pudar: 0.5, blur: 0.7 + 0.5 * kabur, lup: 1 - halus(0.02, 0.2, t) + halus(0.88, 1, t), warna: 0x8a5a3a, gelap: 0.2 };
};
const fokusDesain = (t) => ({ // mata fotografer: cincin fokusnya berputar dari satu karya ke karya berikutnya; warnanya tidak disentuh
  pusat: pindah(t, [[0.32, [1.3, 0, -2.25 + 2 * JARAK]], [0.42, [4.15, 0, -1.6 + 2 * JARAK]], [0.46, [4.15, 0, -1.6 + 2 * JARAK]], [0.54, [4.75, 0, 2.35 + 2 * JARAK]], [0.58, [4.75, 0, 2.35 + 2 * JARAK]], [0.7, [2.05, 0, 1.35 + 2 * JARAK]]]),
  inti: 0.2 + 0.22 * halus(0.58, 0.7, t), lebar: 1, pudar: 0.36, blur: 1, warna: 0xffffff, gelap: 0, tegak: { inti: 0.14 + 0.16 * halus(0.58, 0.7, t), pudar: 0.3 },
});
const fokusRuang = (t) => { // melamun ke luar jendela, lalu sadar saat lampunya menyala
  const meja = halus(0.46, 0.6, t);
  return { pusat: pindah(t, [[0.4, [JEND.x, JEND.y + 2, -20]], [0.58, [1, 6, 0]], [0.84, SURAT.pos]]), inti: 0.34 - 0.08 * halus(0.7, 0.84, t), lebar: 1.1 + 0.2 * meja, pudar: 0.42, blur: 1, lup: halus(0.62, 0.8, t), warna: 0x2e1408, gelap: 0.15 + 0.3 * meja, tegak: { inti: 0.2, pudar: 0.34 } };
};
const fokusMalam = (t, lensa) => ({ // mata mengantuk; pusatnya surat, dan sedikit mengikuti kaca pembesar yang dipindah
  pusat: [SURAT.pos[0] + 0.3 * (lensa[0] - 5.8), 0, SURAT.pos[2] + 0.3 * (lensa[2] - 1.1)], inti: 0.26, lebar: 1.25, pudar: 0.4, blur: 1, warna: 0x2e1408, gelap: 0.6, tegak: { inti: 0.16, lebar: 1.2, pudar: 0.34 },
});
/** Kamar gelap, saat lampu dimatikan di Malam; pusat = tengah tali, atau foto yang sedang didekatkan. */
export const fokusGelap = (pusat, dekat) => ({ pusat, inti: dekat ? 0.42 : 0.2, lebar: dekat ? 1.3 : 2.6, pudar: 0.5, blur: 1, lup: 0, warna: 0x3a0502, gelap: 0.6, tegak: { inti: dekat ? 0.3 : 0.24, lebar: 1.1, pudar: 0.4 } });

export const ADEGAN = [
  { nama: 'meja', tempat: 'meja', perlu: ['nama'], panjang: 6.2, rentang: RENTANG.meja, keadaan, z: 0, cahaya: diam(SORE_MEJA, 0), fokus: fokusMeja, kedip: KEDIP, alam: burung },
  { nama: 'jatuh', tempat: 'meja', perlu: ['nama', 'data', 'sebar'], panjang: 4, rentang: [0, 1], keadaan: keadaanJatuh, z: 0, cahaya: (t) => { const u = halus(0.15, 0.8, t); return [SORE_MEJA, SORE_DATA, u, JARAK * u]; }, fokus: fokusJatuh, kedip: KEDIP, alam: burung },
  { nama: 'data', tempat: 'meja', perlu: ['data', 'sebar'], panjang: 4.6, rentang: RENTANG.data, keadaan: keadaanData, z: JARAK, cahaya: diam(SORE_DATA, JARAK), fokus: fokusData, kedip: KEDIP, alam: burung },
  { nama: 'alih', tempat: 'meja', perlu: ['data', 'desain', 'sebar'], panjang: 5, rentang: [0, 1], keadaan: keadaanAlih, z: JARAK, cahaya: (t) => { const u = halus(0.2, 0.85, t); return [SORE_DATA, SENJA_DESAIN, u, JARAK * (1 + u)]; }, fokus: fokusAlih, kedip: KEDIP, alam: burung },
  { nama: 'desain', tempat: 'meja', perlu: ['desain', 'sebar'], panjang: 3.2, rentang: RENTANG.desain, keadaan: keadaanDesain, z: 2 * JARAK, cahaya: diam(SENJA_DESAIN, 2 * JARAK), fokus: fokusDesain, kedip: KEDIP, alam: burung },
  { nama: 'lembar' }, // kertas permainan, pengalaman, dan sertifikat; panjangnya diukur dari isinya
  { nama: 'ruang', tempat: 'ruang', perlu: ['ruang'], panjang: 5.4, rentang: RENTANG.ruang, keadaan: keadaanRuang, z: 0, fokus: fokusRuang, kedip: KEDIP, alam: (t) => (t < 0.5 ? 'burung' : 'jangkrik') },
  { nama: 'malam', tempat: 'ruang', perlu: ['ruang'], panjang: 1, jeda: 0.6, rentang: RENTANG.malam, keadaan: keadaanRuang, z: 0, fokus: fokusMalam, kedip: KEDIP, kantuk: true, alam: jangkrik },
];
