// Mengunduh aset CC0 dari Poly Haven ke aset/ph (tidak ikut git). Setelah itu kemas-aset.mjs mengecilkannya ke public/3d.
import { mkdir, writeFile, access } from 'node:fs/promises';
import { dirname } from 'node:path';

const api = async (id) => (await fetch(`https://api.polyhaven.com/files/${id}`, { headers: { 'User-Agent': 'render-script' } })).json();
const tugas = [];

for (const id of ['stationery_supplies', 'potted_plant_02', 'tea_set_01', 'desk_lamp_arm_01', 'book_encyclopedia_set_01', 'dining_chair_02', 'potted_plant_04']) {
  const g = (await api(id)).gltf['1k'].gltf;
  tugas.push([g.url, `${id}/m.gltf`], ...Object.entries(g.include).map(([k, v]) => [v.url, `${id}/${k}`]));
}
for (const id of ['american_walnut_veneer', 'rough_linen', 'dark_wood', 'painted_plaster_wall', 'wood_floor_deck']) {
  const f = await api(id);
  for (const [peta, n] of [['Diffuse', 'diff'], ['Rough', 'rough'], ['nor_gl', 'nor']]) tugas.push([f[peta]['2k'].jpg.url, `${id}_${n}.jpg`]);
}
for (const id of ['qwantani_dusk_2', 'qwantani_moonrise']) tugas.push([(await api(id)).tonemapped.url, `${id}.jpg`]);
tugas.push([(await api('lythwood_room')).hdri['1k'].hdr.url, 'lythwood_room.hdr']);

await Promise.all(tugas.map(async ([url, nama]) => {
  const tujuan = new URL(`aset/ph/${nama}`, import.meta.url).pathname;
  if (await access(tujuan).then(() => true, () => false)) return;
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  await mkdir(dirname(tujuan), { recursive: true });
  await writeFile(tujuan, Buffer.from(await r.arrayBuffer()));
}));
console.log(`${tugas.length} aset siap`);
