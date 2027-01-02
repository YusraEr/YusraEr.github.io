// npm run impor -- <slug> <berkas>[:hal,hal] ... -> public/images/karya/<slug>/NN.webp, kontak dan QR tersensor. Hanya macOS.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import sharp from 'sharp';

const [slug, ...masukan] = process.argv.slice(2);
if (!/^[a-z0-9-]+$/.test(slug ?? '') || !masukan.length) { console.error('Pakai: npm run impor -- <slug> <berkas.pdf:1,5 | gambar> ...'); process.exit(1); }
const alat = join(import.meta.dirname, '.alat'), jalan = join(alat, 'impor'), sumber = join(import.meta.dirname, 'impor.swift');
if (!existsSync(jalan) || statSync(jalan).mtimeMs < statSync(sumber).mtimeMs) { mkdirSync(alat, { recursive: true }); execFileSync('swiftc', ['-O', sumber, '-o', jalan], { stdio: 'inherit' }); }

const daftar = masukan.flatMap((m) => {
  const [, berkas, hal] = m.match(/^(.*?)(?::([\d,]+))?$/), penuh = resolve(process.env.INIT_CWD ?? '.', berkas);
  return hal || /\.pdf$/i.test(berkas) ? (hal ?? '1').split(',').map((h) => `${penuh}:${h}`) : [penuh];
});
const tujuan = join(import.meta.dirname, '../public/images/karya', slug), sementara = mkdtempSync(join(tmpdir(), 'impor-'));
mkdirSync(tujuan, { recursive: true });
let n = Math.max(0, ...readdirSync(tujuan).map((f) => +(f.match(/^(\d\d)\.webp$/)?.[1] ?? 0)));
try {
  const sensor = execFileSync(jalan, ['1440', sementara, ...daftar], { encoding: 'utf8' }).trim().split('\n');
  for (const [i, asal] of daftar.entries()) {
    const nama = `${String(++n).padStart(2, '0')}.webp`, { size } = await sharp(join(sementara, `${i}.png`)).webp({ quality: 82, effort: 6 }).toFile(join(tujuan, nama));
    console.log(`  - src: "/images/karya/${slug}/${nama}"  # ${asal.split('/').pop()}, ${Math.round(size / 1024)} KB, ${sensor[i]} disensor`);
  }
} finally { rmSync(sementara, { recursive: true }); }
