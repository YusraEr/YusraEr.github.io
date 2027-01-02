// node klise.mjs -> gambar 800 x 500 tiap karya untuk pita klise di beranda. Jalankan setelah menambah karya.
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const akar = join(import.meta.dirname, '..'), tujuan = join(akar, 'public/images/klise');
mkdirSync(tujuan, { recursive: true });
for (const f of readdirSync(join(akar, 'konten/karya'))) {
  const isi = readFileSync(join(akar, 'konten/karya', f), 'utf8'), src = [...isi.matchAll(/src: "([^"]+)"/g)].map((m) => join(akar, 'public', m[1]));
  if (!src.length || /^privat: true/m.test(isi)) continue;
  const poster = /^kategori: desain/m.test(isi), pakai = src.slice(0, poster ? 2 : 1), lebar = poster ? 400 : 800; // dua poster 4:5 pas mengisi satu bingkai
  const isian = await Promise.all(pakai.map((s) => sharp(s).resize(lebar, 500, { position: 'top' }).toBuffer()));
  const kiri = (800 - lebar * isian.length) / 2;
  await sharp({ create: { width: 800, height: 500, channels: 3, background: '#0d0705' } }).composite(isian.map((input, i) => ({ input, left: kiri + i * lebar, top: 0 }))).webp({ quality: 66 }).toFile(join(tujuan, f.replace('.mdx', '.webp')));
}
