// Meja Karya Data: cetakan proyek, lembar 5.110 titik, dan papan pasak.
import * as THREE from 'three/webgpu';
import { ALAS_MERAH, LOMPAT, MERAH_KE, PASAK, halus } from '../lintasan.js';
import { HURUF, TANGAN, bahan, garis, kanvas, kuningan, tulis } from '../dunia/alat.js';

const Y = 0.05;
export const MERAH = '#c8431b', ABU = '#8d98a5';

// 5.110 pasien, 249 kasus stroke: angka dari dataset proyek prediksi stroke
export const SEBARAN = { lebar: 3.5, tinggi: 4.47, pos: [-1.55, Y, 2.15], putar: 0.09, lengkung: [0.06, 0.12], piksel: [1800, 2300] };
/** Titik di lembar sebaran, dalam piksel kertas: [x, y, jari-jari, merah?]. */
export const TITIK = (() => {
  let benih = 11;
  const acak = () => (benih = (benih * 16807) % 2147483647) / 2147483647;
  const nomor = Array.from({ length: 5110 }, (_, i) => i);
  for (let i = 0; i < 249; i++) { const j = i + Math.floor(acak() * (5110 - i)); [nomor[i], nomor[j]] = [nomor[j], nomor[i]]; }
  const stroke = new Set(nomor.slice(0, 249)), d = (SEBARAN.piksel[0] - 220) / 73;
  return Array.from({ length: 5110 }, (_, i) => [110 + d * ((i % 73) + 0.5), 320 + d * (Math.floor(i / 73) + 0.5), stroke.has(i) ? 8.5 : 6, stroke.has(i)]);
})();
const sebaran = () => kanvas(...SEBARAN.piksel, (g, w, h) => {
  g.fillStyle = '#ece5d6'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#16191f'; g.font = `750 58px ${HURUF}`; g.fillText('Prediksi stroke, 2024', 114, 84); g.font = `800 150px ${HURUF}`; g.letterSpacing = '-6px'; g.fillText('5.110 pasien', 110, 220); g.letterSpacing = '0px';
  g.fillStyle = '#1c2c48'; g.font = `92px ${TANGAN}`; tulis(g, 'yang merah: 249 kasus stroke', 130, 2010, 3);
  g.strokeStyle = MERAH; g.lineWidth = 7; garis(g, [300, 2050], [700, 2042], [1200, 2052]);
});

// 20 pasak, satu merah: 4,87% kasus stroke kira-kira satu dari dua puluh
const BADAN = [[0, 0], [0.13, 0], [0.1, 0.34], [0.1, 0.4], [0.165, 0.5], [0.18, 0.6], [0.15, 0.71], [0.08, 0.77], [0, 0.785]];
/** Bentuk pasak; berkepala = false menyisakan batangnya saja. */
const bentukPasak = (berkepala = true) => new THREE.LatheGeometry((berkepala ? BADAN : [...BADAN.slice(0, 4), [0, 0.4]]).map(([x, y]) => new THREE.Vector2(x, y)), 32);
/** Titik-titik di lembar sebaran adalah benda tersendiri, lihat sebar.js. */
export async function bangun({ taruh, lembar, cetak, benda, secangkir, kembar, rintang }) {
  const merah = bahan({ color: MERAH, roughness: 0.45, clearcoat: 0.4 });
  lembar(SEBARAN.lebar, SEBARAN.tinggi, sebaran(), 0.8, SEBARAN.pos, SEBARAN.putar, SEBARAN.lengkung);
  // Skripsi dan prediksi stroke adalah dua proyek terpisah: semua bahan skripsi berada di atas satu map yang berlabel.
  lembar(11.3, 6.6, kanvas(64, 64, (g, w, h) => { g.fillStyle = '#22365c'; g.fillRect(0, 0, w, h); }), 0.85, [1.25, 0.022, -2.1], -0.02, [0.02, 0.04]);
  await cetak('/images/karya/atlas/02.webp', 4.2, [-1.5, Y, -3.3], 0.1);
  await cetak('/images/karya/atlas/01.webp', 4.4, [-2.15, Y + 0.03, -1.6], -0.05);
  await cetak('/images/karya/spinex-ysr/03.webp', 2.5, [4.75, Y + 0.03, -3.55], 0.07, { tepi: 0 });
  await cetak('/images/karya/spinex-ysr/01.webp', 6.4, [3.15, Y + 0.07, -0.95], -0.06, { lengkung: [0.16, 0.1] });
  lembar(2.35, 0.62, kanvas(1000, 264, (g, w, h) => { g.fillStyle = '#ece5d6'; g.fillRect(0, 0, w, h); g.fillStyle = MERAH; g.fillRect(0, 0, w, 26); g.fillStyle = '#1c2c48'; g.font = `150px ${TANGAN}`; g.textAlign = 'center'; tulis(g, 'skripsi, 2026', w / 2, 192, 5); }), 0.8, [4.95, 0.235, 1.02], 0.05, [0.02, 0.02]);
  await cetak('/3d/sampul-depresi.webp', 3.9, [6.1, Y + 0.02, 2.5], -0.16);

  {
    const polos = bahan({ color: 0xd9b98a, roughness: 0.55, clearcoat: 0.3 });
    const papan = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.34, 1.3), bahan({ color: 0x5a3219, roughness: 0.5, clearcoat: 0.35 })); taruh(papan, [PASAK[0], 0.2, PASAK[1]], 0.05);
    rintang([PASAK[0], 0.6, PASAK[1]], [4.9, 1.2, 1.7]);
    const letak = Array.from({ length: 20 }, (_, i) => [[((i % 10) - 4.5) * 0.45, 0.35, i < 10 ? -0.3 : 0.3]]).filter((_, i) => i !== MERAH_KE);
    kembar(bentukPasak(), polos, letak, [PASAK[0], 0, PASAK[1]], 0.05);
  }
  await benda('alat-tulis', 'stationery_supplies_pencil_new_b', [-3.9, 0, 0.4], [0, 1.35, 0]);
  await benda('alat-tulis', 'stationery_supplies_pen_fancy', [4.9, 0.05, 3.95], [0, 0.1, 0]);
  await secangkir(2, [7.9, 0, -3.5], 2.2);
  { // penggaris kuningan di tepi atas
    const t = kanvas(3000, 180, (g, w, h) => { g.fillStyle = '#c9a25e'; g.fillRect(0, 0, w, h); g.strokeStyle = g.fillStyle = '#2b1c0c'; g.lineWidth = 4; g.font = `600 54px ${HURUF}`; g.textAlign = 'center';
      for (let i = 0; i <= 290; i++) { const x = 50 + i * 10; garis(g, [x, 0], [x, i % 10 ? (i % 5 ? 34 : 50) : 72]); if (i % 10 === 0) g.fillText(i / 10, x, 130); } });
    taruh(new THREE.Mesh(new THREE.BoxGeometry(6, 0.05, 0.36), [kuningan, kuningan, bahan({ map: t, metalness: 0.75, roughness: 0.34 }), kuningan, kuningan, kuningan]), [3.6, 0.2, 1.85], -0.03);
  }

  // Pasak ke-14 kehilangan kepalanya sampai titik merah mendarat di sana; merahnya lalu turun ke batang.
  const kayu = new THREE.Color(0xd9b98a), batang = taruh(new THREE.Mesh(bentukPasak(false), bahan({ roughness: 0.55, clearcoat: 0.3 })), ALAS_MERAH), utuh = taruh(new THREE.Mesh(bentukPasak(), merah), ALAS_MERAH, 0.05), TIBA = LOMPAT[1];
  return {
    atur({ di }) {
      const t = di('jatuh'), jadi = t > TIBA + 0.1;
      batang.visible = !jadi; utuh.visible = jadi;
      batang.material.color.lerpColors(kayu, merah.color, halus(TIBA, TIBA + 0.1, t));
    },
  };
}
