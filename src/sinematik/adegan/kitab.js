// Kitab bersampul kulit dengan tulisan emas. Gambarnya dari render/kitab.mjs, sebuah lembar 2048 x 1024: sepuluh punggung, tepi kertas, dua sampul.
import * as THREE from 'three/webgpu';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { bahan, tekstur, ubin } from '../dunia/alat.js';

const PAPAN = 0.07, HIJAU = [5, 6, 7, 8]; // tebal papan sampul; nomor kitab yang sampulnya hijau
let rupa;

/** nomor = urutan punggung di KITAB (render/kitab.mjs). Titik nolnya di tengah kitab, punggungnya menghadap +z. */
export async function buatKitab(nomor, tebal, tinggi, dalam) {
  const [map, kilap] = await Promise.all([tekstur('kitab-warna', true), tekstur('kitab-kilap')]);
  rupa ??= bahan({ map, roughnessMap: kilap, metalnessMap: kilap, roughness: 1, metalness: 1, envMapIntensity: 1.6 });
  const punggung = (u, v) => [(nomor + 0.02 + 0.96 * u) / 16, v], sampul = (u, v) => [(1408 + (HIJAU.includes(nomor) ? 320 : 0) + 4 + 312 * u) / 2048, v];
  const lengkung = new THREE.Shape(Array.from({ length: 13 }, (_, i) => { const x = i / 6 - 1; return new THREE.Vector2((x * tebal) / 2, 0.14 * tebal * (1 - x * x)); }));
  const bagian = [ubin(new THREE.ExtrudeGeometry(lengkung, { depth: tinggi, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, tinggi / 2, 0), 1, (x, y) => punggung(x / tebal + 0.5, y / tinggi + 0.5)).translate(0, 0, dalam / 2)];
  for (const sisi of [-1, 1]) {
    const g = new THREE.BoxGeometry(PAPAN, tinggi, dalam), N = g.attributes.normal;
    let i = 0; ubin(g, 1, (x, y, z) => (Math.abs(N.getX(i++)) > 0.5 ? sampul(0.5 - (sisi * z) / dalam, y / tinggi + 0.5) : sampul(0.02, 0.5)));
    bagian.push(g.toNonIndexed().translate((sisi * (tebal - PAPAN)) / 2, 0, 0));
  }
  const isi = [tebal - 2 * PAPAN, tinggi - 0.16, dalam - 0.1];
  bagian.push(ubin(new THREE.BoxGeometry(...isi), 1, (x, y, z) => [(1284 + 120 * (x / isi[0] + 0.5)) / 2048, y / tinggi + 0.5]).toNonIndexed().translate(0, 0, 0.05));
  return new THREE.Mesh(mergeGeometries(bagian), rupa);
}
