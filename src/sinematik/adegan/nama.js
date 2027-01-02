// Benda di meja pertama: kertas nama, kertas grafik "normal itu membosankan", dan papan blueprint.
import * as THREE from 'three/webgpu';
import { ASET, HURUF, TANGAN, bahan, garis, kanvas, muatGambar, tulis, ubin } from '../dunia/alat.js';
import { BIDANG, GRAFIK, NAMA, TITIK } from '../lintasan.js';

const Y = 0.11;
const kertasNama = () => kanvas(...NAMA.piksel, (g, w, h) => {
  g.fillStyle = '#ece5d6'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#16191f';
  g.font = `800 575px ${HURUF}`; g.letterSpacing = '-26px';
  ['Yusra', 'Erlangga', 'Putra'].forEach((t, i) => g.fillText(t, 105, 550 + i * 520));
  g.letterSpacing = '0px';
  g.fillRect(120, 1745, w - 240, 5);
  g.font = `650 ${BIDANG.huruf}px ${HURUF}`;
  for (const [teks, x] of BIDANG.isi) g.fillText(teks, x, BIDANG.baris);
  g.font = `500 52px ${HURUF}`; g.fillText('Universitas Hasanuddin, Makassar', 120, 2040);
});

const kertasGrafik = () => kanvas(3000, 4200, (g) => {
  g.scale(2, 2);
  const w = 1500, h = 2100, tinta = '#1c2c48', merah = '#c8431b';
  g.fillStyle = '#e9e4d8'; g.fillRect(0, 0, w, h);
  for (let i = 0; i <= h; i += 30) {
    g.strokeStyle = i % 150 ? '#9db8c855' : '#7fa5bcaa'; g.lineWidth = i % 150 ? 1.6 : 2.6;
    if (i <= w) garis(g, [i, 0], [i, h]);
    garis(g, [0, i], [w, i]);
  }
  g.lineCap = g.lineJoin = 'round';
  g.strokeStyle = '#20242c'; g.lineWidth = 6; garis(g, [150, 1640], [1370, 1636]);
  g.strokeStyle = merah; g.lineWidth = 11;
  garis(g, ...Array.from({ length: 341 }, (_, i) => { const x = -3.4 + i * 0.02; return [700 + x * 165, 1636 - 820 * Math.exp(-x * x / 2) + 5 * Math.sin(x * 9)]; }));
  g.fillStyle = tinta;
  g.save(); g.translate(285, 300); g.rotate(-0.025); g.font = `112px ${TANGAN}`; tulis(g, 'normal itu', 0, 0, 5); tulis(g, 'membosankan', -6, 130, 5); g.restore();
  g.font = `60px ${TANGAN}`; g.fillText('\u03bc', 685, 1730); g.fillText('\u03c3', 860, 1730);
  let benih = 7;
  const acak = () => (benih = (benih * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 70; k++) {
    const x = (acak() + acak() + acak() + acak() - 2) * 1.9, y = acak() * 0.86 * Math.exp(-x * x / 2);
    g.beginPath(); g.arc(700 + x * 165, 1612 - y * 790, 7, 0, 7); g.fill();
  }
  const [a, b] = TITIK;
  g.strokeStyle = tinta; g.lineWidth = 5;
  g.beginPath(); g.moveTo(a - 52, b + 78); g.bezierCurveTo(a - 88, b + 50, a - 80, b + 4, a - 28, b + 1);
  g.moveTo(a - 48, b - 15); g.lineTo(a - 27, b + 1); g.lineTo(a - 45, b + 19); g.stroke();
  g.fillStyle = tinta; g.font = `42px ${TANGAN}`; tulis(g, 'nah, ini', a - 78, b + 114, 2.5); tulis(g, 'menarik', a - 74, b + 160, 2.5);
});

/** Papan blueprint berskala 1:1. 1 satuan adegan = 5 cm, jadi satu kotak kecil = 1 cm. */
async function blueprint(lebar, tinggi) {
  const P = 300, cm = P / 5, anyaman = await muatGambar(`${ASET}/linen.webp`);
  return kanvas(lebar * P, tinggi * P, (g, w, h) => {
    g.fillStyle = '#1b4f9e'; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.35;
    for (let x = 0; x < w; x += 960) for (let y = 0; y < h; y += 960) g.drawImage(anyaman, x, y, 960, 960);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    const tinta = (a) => `rgba(226,238,255,${a})`, tepi = 1.5 * cm, kolom = Math.round((w - 2 * tepi) / cm), baris = Math.floor((h - 2 * tepi) / cm);
    const kanan = tepi + kolom * cm, bawah = tepi + baris * cm;
    for (const [n, tegak] of [[kolom, true], [baris, false]]) for (let i = 0; i <= n; i++) {
      const p = tepi + i * cm, lima = i % 5 === 0;
      g.strokeStyle = tinta(lima ? 0.62 : 0.24); g.lineWidth = lima ? 4 : 2.2;
      tegak ? garis(g, [p, tepi], [p, bawah]) : garis(g, [tepi, p], [kanan, p]);
      // penggaris di keempat tepi
      g.strokeStyle = tinta(0.85); g.lineWidth = 3;
      for (const k of [0, 1, 2, 3, 4]) {
        const q = p + k * cm / 5, r = k ? 11 : lima ? 34 : 22;
        if (i === n && k) break;
        tegak ? (garis(g, [q, tepi], [q, tepi - r]), garis(g, [q, bawah], [q, bawah + r])) : (garis(g, [tepi, q], [tepi - r, q]), garis(g, [kanan, q], [kanan + r, q]));
      }
      if (!lima) continue;
      g.fillStyle = tinta(0.95); g.font = `600 36px ${HURUF}`; g.textAlign = 'center';
      if (tegak) { g.fillText(i, p, tepi - 42); g.fillText(i, p, bawah + 70); } else { g.fillText(i, tepi - 60, p + 13); g.fillText(i, kanan + 62, p + 13); }
    }
    g.strokeStyle = tinta(0.95); g.lineWidth = 6; g.strokeRect(tepi, tepi, kolom * cm, baris * cm);

    const ukur = (x1, x2, y, teks) => {
      g.strokeStyle = g.fillStyle = tinta(1); g.lineWidth = 4; g.font = `600 44px ${HURUF}`; g.textAlign = 'center';
      const s = g.measureText(teks).width / 2 + 22, m = (x1 + x2) / 2;
      garis(g, [x1, y], [m - s, y]); garis(g, [m + s, y], [x2, y]);
      for (const [x, d] of [[x1, 1], [x2, -1]]) { garis(g, [x, y - 30], [x, y + 46]); g.beginPath(); g.moveTo(x, y); g.lineTo(x + d * 26, y - 9); g.lineTo(x + d * 26, y + 9); g.fill(); }
      g.fillText(teks, m, y + 15);
    };
    ukur(tepi, tepi + 34 * cm, tepi + 2.5 * cm, '34 cm'); // dari nol sampai tepi kanan kertas nama
    // busur sudut di kanan, di samping kertas grafik
    const [x, y] = [kanan - 10 * cm, tepi + 15 * cm];
    g.strokeStyle = tinta(0.9); g.lineWidth = 4;
    for (const r of [5, 8]) { g.beginPath(); g.arc(x, y, r * cm, -Math.PI / 2, 0); g.stroke(); }
    g.font = `600 34px ${HURUF}`; g.fillStyle = tinta(1);
    for (const d of [0, 30, 45, 60, 90]) {
      const a = -d * Math.PI / 180, di = (r) => [x + Math.cos(a) * r * cm, y + Math.sin(a) * r * cm];
      garis(g, [x, y], di(8.3)); g.fillText(`${d}\u00b0`, di(9)[0], di(9)[1] + 12);
    }
    // kotak judul
    g.textAlign = 'left'; g.fillStyle = '#1b4f9e'; g.fillRect(kanan - 11 * cm, bawah - 6 * cm, 11 * cm, 6 * cm);
    g.strokeRect(kanan - 11 * cm, bawah - 6 * cm, 11 * cm, 6 * cm); garis(g, [kanan - 11 * cm, bawah - 3 * cm], [kanan, bawah - 3 * cm]);
    g.fillStyle = tinta(1); g.font = `700 76px ${HURUF}`; g.fillText('Meja kerja', kanan - 10.4 * cm, bawah - 4 * cm);
    g.font = `500 42px ${HURUF}`; g.fillText('Skala 1:1', kanan - 10.4 * cm, bawah - 1.2 * cm); g.fillText('Satuan cm', kanan - 5 * cm, bawah - 1.2 * cm);
  });
}

/** Titik merahnya benda tersendiri, lihat dunia/bola.js. */
export async function bangun({ taruh, lembar, cetak, benda, secangkir, kipas }) {
  {
    const w = 14, h = 6.9, R = 0.35, s = new THREE.Shape();
    s.absarc(w / 2 - R, -h / 2 + R, R, -Math.PI / 2, 0); s.absarc(w / 2 - R, h / 2 - R, R, 0, Math.PI / 2);
    s.absarc(-w / 2 + R, h / 2 - R, R, Math.PI / 2, Math.PI); s.absarc(-w / 2 + R, -h / 2 + R, R, Math.PI, Math.PI * 1.5);
    const G = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.02, bevelSegments: 3 }).rotateX(-Math.PI / 2);
    ubin(G, 1, (x, y, z) => [x / w + 0.5, 0.5 - z / h]);
    taruh(new THREE.Mesh(G, bahan({ map: await blueprint(w, h), roughness: 0.85 })), [3.6, 0.02, -0.85], 0.07);
  }

  lembar(GRAFIK.lebar, GRAFIK.tinggi, kertasGrafik(), 0.8, GRAFIK.pos, GRAFIK.putar, [0, 0.12]);
  lembar(NAMA.lebar, NAMA.tinggi, kertasNama(), 0.8, NAMA.pos, NAMA.putar, [0.14, 0.14]);
  await cetak('/3d/sampul-depresi.webp', 4.5, [10.2, Y, 0.3], -0.2, { lengkung: [0.14, 0.1], kilap: 0.55 });
  await benda('alat-tulis', 'stationery_supplies_pencil_old', [-5.3, 0, -1.2], [0, 1.15, 0]);
  await benda('alat-tulis', 'stationery_supplies_pencil_new_b', [1.6, 0, 3.55], [0, 0.12, 0]);
  await benda('alat-tulis', 'stationery_supplies_pen_fancy', [5.0, Y + 0.03, 0.75], [0, 0.35, 0]);
  await secangkir(1, [5.9, Y, 3.0], 0.7);
  await kipas([-5.9, 0.03, 4.6], 0.5);
}
