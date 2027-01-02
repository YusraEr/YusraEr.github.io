// node kemas-aset.mjs -> public/3d: benda, tekstur, dan langit yang dipakai beranda, dikecilkan dari aset/ph. Jalankan setelah ambil-aset.mjs.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, meshopt, prune, simplify, textureCompress, weld } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';

const akar = import.meta.dirname, mentah = join(akar, 'aset/ph'), tujuan = join(akar, '../public/3d');
mkdirSync(tujuan, { recursive: true });
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });

await Promise.all([MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const padat = meshopt({ encoder: MeshoptEncoder, level: 'high' });
// benda: [berkas asal, lebar tekstur, nama yang dipakai, bagian segitiga yang dipertahankan]
const BENDA = {
  'alat-tulis': ['stationery_supplies', 1024, /pencil_old|pencil_new_[ab]|pencil_used|pencilcup|eraser|pen_(red|fancy|blue)/],
  cangkir: ['tea_set_01', 1024, /saucer_circular_0[34]|cup_small_0[12]/],
  'tanaman-besar': ['potted_plant_02', 512, /./, 0.35], 'tanaman-kecil': ['potted_plant_04', 512, /./],
  lampu: ['desk_lamp_arm_01', 512, /./, 0.6], kursi: ['dining_chair_02', 512, /./, 0.5],
};
const TEKSTUR = { // nama: [berkas asal, lebar, mutu]
  'meja-warna': ['american_walnut_veneer_diff', 2048, 76], 'meja-kasar': ['american_walnut_veneer_rough', 1024, 90], 'meja-timbul': ['american_walnut_veneer_nor', 1024, 96],
  gagang: ['dark_wood_diff', 512, 76], linen: ['rough_linen_diff', 640, 70],
  'dinding-warna': ['painted_plaster_wall_diff', 1024, 70], 'dinding-kasar': ['painted_plaster_wall_rough', 512, 70], 'dinding-timbul': ['painted_plaster_wall_nor', 1024, 76],
  'lantai-warna': ['wood_floor_deck_diff', 1024, 72], 'lantai-kasar': ['wood_floor_deck_rough', 512, 70], 'lantai-timbul': ['wood_floor_deck_nor', 1024, 76],
};

const kemasBenda = Object.entries(BENDA).map(async ([nama, [asal, lebar, pakai, sisa]]) => {
  const d = await io.read(join(mentah, asal, 'm.gltf'));
  for (const n of d.getRoot().listNodes()) if (n.getMesh() && !pakai.test(n.getName()) && !pakai.test(n.getParentNode()?.getName() ?? '')) n.setMesh(null);
  await d.transform(prune(), dedup(), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [lebar, lebar], quality: 76, slots: /baseColor|emissive/ }), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [lebar / 2, lebar / 2], quality: 84, slots: /normal|metallic|occlusion/ }), ...(sisa ? [weld(), simplify({ simplifier: MeshoptSimplifier, ratio: sisa, error: 0.004 })] : []), padat);
  await io.write(join(tujuan, `${nama}.glb`), d);
});
const kemasModel = ['lup', 'kipas'].map(async (nama) => { const d = await io.read(join(akar, `aset/${nama}.glb`)); await d.transform(padat); await io.write(join(tujuan, `${nama}.glb`), d); });
const kemasTekstur = Object.entries(TEKSTUR).map(([nama, [asal, lebar, quality]]) => sharp(join(mentah, `${asal}.jpg`)).resize(lebar).webp({ quality, smartSubsample: true }).toFile(join(tujuan, `${nama}.webp`)));

// Dua foto panorama dari bukit yang sama: potongan 70 x 87 derajat dengan cakrawala di sepertiga bawah jendela, rumput di depannya dibuat siluet.
const langit = [['senja', 'qwantani_dusk_2', 3650, { brightness: 0.62, saturation: 1.3 }], ['malam', 'qwantani_moonrise', 6380, { brightness: 0.46, saturation: 0.8 }]].map(async ([nama, asal, left, warna]) => {
  const siluet = Buffer.from('<svg width="1024" height="1273"><linearGradient id="a" x2="0" y2="1"><stop offset=".655" stop-color="#0a070c" stop-opacity="0"/><stop offset=".72" stop-color="#0a070c" stop-opacity=".85"/></linearGradient><rect width="1024" height="1273" fill="url(#a)"/></svg>');
  const k = 1.27, foto = await sharp(join(mentah, `${asal}.jpg`), { limitInputPixels: false }).extract({ left, top: 745, width: 1593, height: 1980 }).resize(1024, 1273).modulate(warna).linear(k, -128 * (k - 1) * warna.brightness).toBuffer();
  await sharp(foto).composite([{ input: siluet }]).webp({ quality: 82 }).toFile(join(tujuan, `langit-${nama}.webp`));
});

// Cahaya ruangan: HDR 1024 x 512 dirata-rata ke 128 x 64, cukup karena hanya dipakai sebagai cahaya dan pantulan yang kabur
function kecilkanHDR() {
  const b = readFileSync(join(mentah, 'lythwood_room.hdr')); let p = b.indexOf('\n\n') + 2;
  const [, H, W] = b.subarray(p, (p = b.indexOf('\n', p) + 1)).toString().match(/-Y (\d+) \+X (\d+)/).map(Number), N = W / 128, baris = new Uint8Array(W * 4), jumlah = new Float64Array(128 * 64 * 3);
  for (let y = 0; y < H; y++) {
    p += 4;
    for (let c = 0; c < 4; c++) for (let x = 0; x < W;) { let n = b[p++]; if (n > 128) { const v = b[p++]; for (n -= 128; n--;) baris[x++ * 4 + c] = v; } else while (n--) baris[x++ * 4 + c] = b[p++]; }
    for (let x = 0; x < W; x++) { const s = 2 ** (baris[x * 4 + 3] - 136) / (N * N), o = (((y / N) | 0) * 128 + ((x / N) | 0)) * 3; for (let c = 0; c < 3; c++) jumlah[o + c] += baris[x * 4 + c] * s; }
  }
  const isi = Buffer.alloc(128 * 64 * 4);
  for (let i = 0; i < 128 * 64; i++) { const v = jumlah.subarray(i * 3, i * 3 + 3), m = Math.max(...v); if (m < 1e-32) continue; const e = Math.ceil(Math.log2(m) + 1e-9), s = 256 / 2 ** e; for (let c = 0; c < 3; c++) isi[i * 4 + c] = Math.min(255, v[c] * s); isi[i * 4 + 3] = e + 128; }
  // baris 128 piksel memakai susunan lama (rata), yang dibaca HDRLoader bila lebarnya di luar 8-32767 atau tanpa penanda RLE
  writeFileSync(join(tujuan, 'ruang.hdr'), Buffer.concat([Buffer.from('#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y 64 +X 128\n'), isi]));
}
kecilkanHDR();
await sharp(join(akar, '../public/images/projects/work-01/cover.webp')).resize(1280).webp({ quality: 80 }).toFile(join(tujuan, 'sampul-depresi.webp'));
await Promise.all([...kemasBenda, ...kemasModel, ...kemasTekstur, ...langit]);
