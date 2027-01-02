// Pengaturan beranda: urutan adegan dari atas ke bawah. Menghapus satu baris mematikan adegan itu.
// panjang = tinggi layar yang digulir; jeda = waktu tambahan di akhirnya; rentang = bagian lintasan kamera yang dipakai.
// tempat = dunia 3D-nya ('meja' atau 'ruang'); perlu = berkas di adegan/ yang harus sudah ada; z = letak mejanya di dunia;
// cahaya(t) = [susunan awal, susunan akhir, campuran, z]. Warna dan letak cahaya ada di lintasan.js.
import { JARAK, RENTANG, SENJA_DESAIN, SORE_DATA, SORE_MEJA, halus, keadaan, keadaanAlih, keadaanData, keadaanDesain, keadaanJatuh, keadaanRuang } from './lintasan.js';

const diam = (a, z) => () => [a, a, 0, z];
export const ADEGAN = [
  { nama: 'meja', tempat: 'meja', perlu: ['nama'], panjang: 6.2, rentang: RENTANG.meja, keadaan, z: 0, cahaya: diam(SORE_MEJA, 0) },
  { nama: 'jatuh', tempat: 'meja', perlu: ['nama', 'data', 'sebar'], panjang: 4, rentang: [0, 1], keadaan: keadaanJatuh, z: 0, cahaya: (t) => { const u = halus(0.15, 0.8, t); return [SORE_MEJA, SORE_DATA, u, JARAK * u]; } },
  { nama: 'data', tempat: 'meja', perlu: ['data', 'sebar'], panjang: 4.6, rentang: RENTANG.data, keadaan: keadaanData, z: JARAK, cahaya: diam(SORE_DATA, JARAK) },
  { nama: 'alih', tempat: 'meja', perlu: ['data', 'desain', 'sebar'], panjang: 5, rentang: [0, 1], keadaan: keadaanAlih, z: JARAK, cahaya: (t) => { const u = halus(0.2, 0.85, t); return [SORE_DATA, SENJA_DESAIN, u, JARAK * (1 + u)]; } },
  { nama: 'desain', tempat: 'meja', perlu: ['desain', 'sebar'], panjang: 3.2, rentang: RENTANG.desain, keadaan: keadaanDesain, z: 2 * JARAK, cahaya: diam(SENJA_DESAIN, 2 * JARAK) },
  { nama: 'lembar' }, // kertas permainan, pengalaman, dan sertifikat; panjangnya diukur dari isinya
  { nama: 'ruang', tempat: 'ruang', perlu: ['ruang'], panjang: 5.4, rentang: RENTANG.ruang, keadaan: keadaanRuang, z: 0 },
  { nama: 'malam', tempat: 'ruang', perlu: ['ruang'], panjang: 1, jeda: 0.6, rentang: RENTANG.malam, keadaan: keadaanRuang, z: 0 },
];
