// npm run ringankan -> semua PNG/JPG di public/images jadi WebP (rujukannya ikut diganti), dan WebP yang terlalu berat dikompres ulang.
import { readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import sharp from 'sharp';

const akar = join(import.meta.dirname, '..'), publik = join(akar, 'public'), LEBAR = 1600, BERAT = 350 * 1024;
// kursor CSS dan gambar pratinjau tautan belum aman memakai WebP di semua peramban dan aplikasi
const TETAP = /\/(kursor-[^/]+\.png|og\/[^/]+)$/;
const isi = (d) => readdirSync(d, { recursive: true, withFileTypes: true }).filter((f) => f.isFile() && !f.name.startsWith('.')).map((f) => join(f.parentPath, f.name));
const ringkas = (f) => sharp(f).resize({ width: LEBAR, withoutEnlargement: true }).webp({ quality: 80, effort: 6, smartSubsample: true }).toBuffer();

let awal = 0, akhir = 0; const ganti = [], gambar = isi(join(publik, 'images')).filter((f) => !TETAP.test(f));
for (const f of gambar) {
  const lama = statSync(f).size;
  if (/\.(png|jpe?g)$/i.test(f)) {
    const baru = f.replace(/\.\w+$/, '.webp'); if (gambar.includes(baru)) { console.log(`! ${relative(publik, baru)} sudah ada, dilewati`); continue; }
    const b = await ringkas(f); writeFileSync(baru, b); rmSync(f);
    ganti.push([`/${relative(publik, f)}`, `/${relative(publik, baru)}`]); awal += lama; akhir += b.length;
  } else if (f.endsWith('.webp') && lama > BERAT) {
    const b = await ringkas(f); if (b.length > lama * 0.8) continue; // hematnya tidak sepadan dengan kompres ulang
    writeFileSync(`${f}.baru`, b); renameSync(`${f}.baru`, f); awal += lama; akhir += b.length; console.log(`~ ${relative(publik, f)} ${lama >> 10} -> ${b.length >> 10} KB`);
  }
}
if (ganti.length) for (const f of [...isi(join(akar, 'konten')), ...isi(join(akar, 'src'))].filter((x) => /\.(mdx|tsx?|js|css)$/.test(x))) {
  const t = readFileSync(f, 'utf8'), u = ganti.reduce((s, [x, y]) => s.replaceAll(x, y), t); if (u !== t) writeFileSync(f, u);
}
console.log(`${ganti.length} gambar jadi WebP; ${awal >> 10} KB -> ${akhir >> 10} KB`);
