// node kitab.mjs -> public/3d/kitab-{warna,kilap}.webp: punggung, sampul, dan tepi kertas kitab di Ruangan. Judul dan pengarangnya di KITAB.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import sharp from 'sharp';

// [judul dua baris, pengarang, jilid, warna sampul 0 merah tua atau 1 hijau]; urutannya sama dengan di adegan/ruang.js
const KITAB = [...['١', '٢', '٣', '٤', '٥'].map((n) => [['فتح', 'الباري'], 'ابن حجر', n, 0]), ...['١', '٢', '٣'].map((n) => [['تفسير', 'القرآن'], 'ابن كثير', n, 1]), [['رياض', 'الصالحين'], 'النووي', '', 1], [['بلوغ', 'المرام'], 'ابن حجر', '', 0]];
const SAMPUL = [['فتح الباري', 'بشرح صحيح البخاري'], ['رياض', 'الصالحين']];

const lukis = ({ KITAB, SAMPUL, kilap }) => {
  const c = Object.assign(document.createElement('canvas'), { width: 2048, height: 1024 }), g = c.getContext('2d');
  // peta kilap: G = kasar, B = logam
  const KULIT = kilap ? ['rgb(0,150,0)', 'rgb(0,150,0)'] : ['#551312', '#0e3526'], GELAP = kilap ? 'rgb(0,120,0)' : '#14090a', EMAS = kilap ? 'rgb(0,80,215)' : '#d2a24a';
  let benih = 7; const acak = () => ((benih = (benih * 16807) % 2147483647) / 2147483647);
  const kulit = (x, w, warna) => {
    g.fillStyle = KULIT[warna]; g.fillRect(x, 0, w, 1024);
    for (let i = 0; i < w * 26; i++) { g.fillStyle = acak() < 0.5 ? '#00000024' : '#ffffff0b'; if (!kilap) g.fillRect(x + acak() * w, acak() * 1024, 1 + acak() * 3, 1 + acak() * 2); }
  };
  const bintang = (x, y, r, isi) => { g.beginPath(); for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8, q = i % 2 ? r * 0.74 : r; g.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); } g.closePath(); isi ? g.fill() : g.stroke(); };
  const pita = (x, y, w, h) => { // pita emas berisi rantai belah ketupat
    g.fillStyle = EMAS; g.fillRect(x, y, w, 3); g.fillRect(x, y + h - 3, w, 3);
    for (let i = 0, n = Math.round(w / (h * 0.9)); i < n; i++) { const a = x + ((i + 0.5) * w) / n, b = y + h / 2, r = h * 0.3; g.beginPath(); g.moveTo(a - r, b); g.lineTo(a, b - r); g.lineTo(a + r, b); g.lineTo(a, b + r); g.fill(); }
  };
  const teks = (t, x, y, lebar, besar) => { g.font = `700 ${besar}px Amiri`; const k = Math.min(1, lebar / g.measureText(t).width); g.font = `700 ${besar * k}px Amiri`; g.fillText(t, x, y); };
  g.textAlign = 'center'; g.direction = 'rtl';
  KITAB.forEach(([judul, penulis, jilid, warna], i) => {
    const x = i * 128, m = x + 64; kulit(x, 128, warna);
    pita(x, 14, 128, 26); pita(x, 984, 128, 26);
    g.fillStyle = EMAS; for (const y of [150, 400, 580, 800]) { g.fillRect(x, y - 11, 128, 3); g.fillRect(x, y + 8, 128, 3); }
    g.fillStyle = GELAP; g.fillRect(x + 7, 172, 114, 206); g.strokeStyle = EMAS; g.lineWidth = 3; g.strokeRect(x + 12, 178, 104, 194);
    g.fillStyle = EMAS; teks(judul[0], m, 262, 94, 74); teks(judul[1], m, 342, 94, 74);
    teks(penulis, m, 505, 104, 50);
    g.lineWidth = 3; bintang(m, 690, 48); if (jilid) teks(jilid, m, 712, 50, 66); else bintang(m, 690, 22, true);
    bintang(m, 94, 26); bintang(m, 94, 11, true); bintang(m, 892, 40); bintang(m, 892, 18, true);
  });
  g.fillStyle = kilap ? 'rgb(0,240,0)' : '#d9c79c'; g.fillRect(1280, 0, 128, 1024);
  if (!kilap) for (let i = 0; i < 128; i += 2) { g.fillStyle = `rgba(90,60,20,${0.1 + 0.25 * acak()})`; g.fillRect(1280 + i, 0, 1, 1024); }
  SAMPUL.forEach((t, i) => {
    const x = 0, L = 736, m = L / 2; g.save(); g.translate(1408 + i * 320, 0); g.scale(320 / L, 1); kulit(x, L, i); g.strokeStyle = g.fillStyle = EMAS;
    g.lineWidth = 5; g.strokeRect(20, 20, L - 40, 984); g.lineWidth = 3; g.strokeRect(34, 34, L - 68, 956); g.strokeRect(84, 84, L - 168, 856);
    for (let y = 59; y < 980; y += 45.3) for (const a of [59, L - 59]) bintang(a, y, 15, true);
    for (let a = 59; a < L - 50; a += 47.5) for (const y of [59, 965]) bintang(a, y, 15, true);
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) for (const r of [170, 140, 80]) { const a0 = sx < 0 ? (sy < 0 ? 0 : -Math.PI / 2) : sy < 0 ? Math.PI / 2 : Math.PI; g.beginPath(); g.arc(m + sx * (m - 84), 512 + sy * 428, r, a0, a0 + Math.PI / 2); g.stroke(); }
    for (const k of [1, 0.91]) { // medali lonjong berujung runcing
      const w = 205 * k, t = 300 * k; g.lineWidth = k === 1 ? 5 : 3; g.beginPath(); g.moveTo(m, 512 - t);
      g.bezierCurveTo(m + 0.34 * w, 512 - 0.73 * t, m + w, 512 - 0.5 * t, m + w, 512); g.bezierCurveTo(m + w, 512 + 0.5 * t, m + 0.34 * w, 512 + 0.73 * t, m, 512 + t);
      g.bezierCurveTo(m - 0.34 * w, 512 + 0.73 * t, m - w, 512 + 0.5 * t, m - w, 512); g.bezierCurveTo(m - w, 512 - 0.5 * t, m - 0.34 * w, 512 - 0.73 * t, m, 512 - t); g.stroke();
    }
    teks(t[0], m, 500, 300, 130); teks(t[1], m, 610, 300, 110); for (const y of [340, 700]) { bintang(m, y, 34); bintang(m, y, 15, true); } g.restore();
  });
  return c.toDataURL('image/png').split(',')[1];
};

const peramban = await chromium.launch({ channel: 'chrome' }), h = await peramban.newPage();
await h.setContent(`<style>@font-face { font-family: Amiri; font-weight: 700; src: url(data:font/ttf;base64,${readFileSync(join(import.meta.dirname, 'huruf/Amiri-Bold.ttf')).toString('base64')}) }</style>`);
await h.evaluate(() => document.fonts.load('700 40px Amiri', 'فتح'));
for (const [nama, kilap, quality] of [['warna', false, 82], ['kilap', true, 80]]) {
  const png = Buffer.from(await h.evaluate(lukis, { KITAB, SAMPUL, kilap }), 'base64'), { size } = await sharp(png).resize(kilap ? 1024 : 2048).webp({ quality, smartSubsample: true }).toFile(join(import.meta.dirname, `../public/3d/kitab-${nama}.webp`));
  console.log(`kitab-${nama}.webp ${size >> 10} KB`);
}
await peramban.close();
