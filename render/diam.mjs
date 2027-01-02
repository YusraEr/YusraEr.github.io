// node diam.mjs [alamat situs] -> gambar diam beranda, latar buku tamu, dan gambar pratinjau tautan, diambil dari dunia 3D yang sama.
// Jalankan `npm run dev` di akar repo lebih dulu, lalu ulangi setiap kali isi adegan berubah.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import sharp from 'sharp';

const alamat = process.argv[2] ?? 'http://localhost:3000', publik = join(import.meta.dirname, '../public');
const DIAM = [['meja', 0], ['meja', 0.74], ['data', 0.38], ['desain', 0.38], ['ruang', 0.38], ['malam', 1]]; // urutannya sama dengan gambar di src/halaman/beranda.tsx
for (const d of ['beranda/diam', 'images/og']) mkdirSync(join(publik, d), { recursive: true });
const peramban = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-webgpu'] });
/** Halaman yang sudah siap, dengan canvas memenuhi layar; hasilnya fungsi yang memotret adegan pada waktu t. */
async function buka(width, height, b) {
  const hal = await peramban.newPage({ viewport: { width, height } });
  await hal.goto(alamat);
  await hal.waitForFunction(() => window.uji?.dunia && !document.documentElement.classList.contains('memuat'), null, { timeout: 60000 });
  await hal.evaluate(() => { const d = window.uji.dunia, k = document.querySelector('.dunia'); window.asli = { gambar: d.gambar, ke: d.ke }; d.gambar = () => {}; d.ke = () => true; document.body.append(k); k.style.cssText = 'position:fixed;inset:0;z-index:99;opacity:1;transition:none'; });
  return async (nama, t) => {
    await hal.evaluate(async ([nama, t, b]) => { for (let i = 0; i < 60; i++) { window.asli.ke(nama, t); window.asli.gambar(20 + i / 60, innerWidth, innerHeight, { x: 0, y: 0, diam: 1, ...b }); await new Promise(requestAnimationFrame); } }, [nama, t, b]);
    return hal.screenshot();
  };
}
// lanjut: tinggi latar buku tamu, yaitu gambar terakhir yang diteruskan ke bawah mulai 0,75 tingginya (lihat .buku di beranda.css)
await Promise.all([{ arah: 'datar', w: 1600, h: 900, lanjut: 1.75 }, { arah: 'tegak', w: 900, h: 1600, lanjut: 1.5 }].map(async ({ arah, w, h, lanjut }) => {
  const potret = await buka(w, h);
  for (const [i, [nama, t]] of DIAM.entries()) {
    const png = await potret(nama, t);
    await sharp(png).avif({ quality: 58 }).toFile(join(publik, `beranda/diam/${arah}-${i + 1}.avif`));
    if (!i && arah === 'datar') await sharp(png).resize(1200, 630, { position: 'top' }).jpeg({ quality: 84 }).toFile(join(publik, 'images/og/beranda.jpg'));
  }
  const bawah = await buka(w, lanjut * h, { tinggi: h, turun: 0.75 * h });
  await sharp(await bawah('malam', 1)).avif({ quality: 60 }).toFile(join(publik, `images/meja-${arah}.avif`));
}));
await peramban.close();
