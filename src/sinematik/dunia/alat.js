// Alat untuk menyusun adegan: tekstur, kertas, cetakan, dan benda. Satuan: 1 = 5 cm.
import * as THREE from 'three/webgpu';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { ambil } from '../unduhan.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

export const HURUF = 'Grotesk', TANGAN = 'Tangan', ASET = '/3d', LAPIS_LUP = 1; // lapisan kaca pembesar: tidak terlihat oleh kamera isi kacanya, tetapi tetap berbayang
export const bahan = (o) => new THREE.MeshPhysicalMaterial(o);
const GL = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), TL = new THREE.TextureLoader();
export const muatModel = async (nama) => (await GL.loadAsync(await ambil(`${ASET}/${nama}.glb`))).scene;
export const muatGambar = async (url) => { const i = new Image(); i.src = await ambil(url); await i.decode(); return i; };

// Kertas dilukis di canvas. Di ponsel canvasnya diperkecil supaya memorinya cukup; koordinat lukisannya tetap.
let mutu = 1;
export const aturMutu = (m) => { mutu = m; };
export function kanvas(w, h, lukis) {
  const c = Object.assign(document.createElement('canvas'), { width: Math.round(w * mutu), height: Math.round(h * mutu) }), g = c.getContext('2d');
  g.scale(mutu, mutu); lukis(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
/** Tulisan tangan: isi ditambah garis tepi supaya setebal goresan pulpen. */
export const tulis = (g, t, x, y, tebal) => { g.strokeStyle = g.fillStyle; g.lineWidth = tebal; g.strokeText(t, x, y); g.fillText(t, x, y); };
export const garis = (g, ...p) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };

const tersimpan = {};
/** Tekstur berulang dari public/3d; yang sama hanya dimuat sekali. */
export const tekstur = (nama, warna) => (tersimpan[nama] ??= muatTekstur(nama, warna));
async function muatTekstur(nama, warna) {
  const t = await TL.loadAsync(await ambil(`${ASET}/${nama}.webp`));
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  if (warna) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export async function permukaan(nama) {
  const [map, roughnessMap, normalMap] = await Promise.all([tekstur(`${nama}-warna`, true), tekstur(`${nama}-kasar`), tekstur(`${nama}-timbul`)]);
  return { map, roughnessMap, normalMap };
}
/** Koordinat tekstur dari bentuknya, supaya ubin bersambung antarbenda. */
export const ubin = (G, s, f = (x, y, z) => [x, z + y]) => {
  const uv = G.attributes.uv, p = G.attributes.position;
  for (let i = 0; i < uv.count; i++) { const [u, v] = f(p.getX(i), p.getY(i), p.getZ(i)); uv.setXY(i, u / s, v / s); }
  return G;
};
export const kuningan = bahan({ color: 0xb9823c, metalness: 1, roughness: 0.2 });

/** Tinggi permukaan kertas di u, v (-1 sampai 1); lengkung = [sudut kanan bawah, sudut kiri atas]. */
export const tinggiKertas = (u, v, [a, b]) => a * 1.6 * Math.max(0, u * 0.7 + v * 0.5 - 0.62) ** 2 + b * Math.max(0, -u * 0.6 - v * 0.6 - 0.7) ** 2 + 0.006 * Math.sin(u * 3 + v * 2);

let kopi;
const termuat = {}; /** Berkas benda yang sama hanya dibaca sekali. */
export const bagianDari = (berkas) => (termuat[berkas] ??= muatModel(berkas));
/** Alat yang menaruh benda ke dalam `induk`. Benda lepas didaftarkan ke `usik` supaya bereaksi terhadap kursor. */
export function buatAlat(induk, usik) {
  const taruh = (m, p, ry = 0) => { m.position.set(...p); m.rotation.y = ry; m.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); induk.add(m); return m; };
  const lepas = (m, jari, ringan = 1) => { usik.push({ m, jari, ringan }); return m; };

  function lembar(w, h, map, kasar, p, ry, lengkung) {
    const G = new THREE.PlaneGeometry(w, h, 32, 32).rotateX(-Math.PI / 2), P = G.attributes.position;
    for (let i = 0; i < P.count; i++) P.setY(i, tinggiKertas(P.getX(i) / w * 2, P.getZ(i) / h * 2, lengkung));
    G.computeVertexNormals();
    return taruh(new THREE.Mesh(G, bahan({ map, roughness: kasar, side: THREE.DoubleSide })), p, ry);
  }
  const alat = {
    taruh, lembar, lepas,
    /** Benda tetap yang menonjol dari meja: tidak bereaksi pada kursor, tetapi dilewati kaca pembesar dari atas. */
    rintang(p, ukuran) { const m = new THREE.Mesh(new THREE.BoxGeometry(...ukuran)); m.position.set(...p); m.visible = false; induk.add(m); lepas(m, 1, 0); },
    /** Banyak benda kembar sekaligus: satu bentuk yang digambar GPU berkali-kali. letak = [[posisi, ukuran], ...]. */
    kembar(bentuk, rupa, letak, p = [0, 0, 0], ry = 0) {
      const m = new THREE.InstancedMesh(bentuk, rupa, letak.length), M = new THREE.Matrix4();
      letak.forEach(([pos, ukuran = [1, 1, 1]], i) => m.setMatrixAt(i, M.makeScale(...ukuran).setPosition(...pos)));
      return taruh(m, p, ry);
    },
    /** Gambar dicetak di kertas foto dengan tepi putih; lebar dalam satuan adegan. */
    async cetak(url, lebar, p, ry, { tepi = 0.04, lengkung = [0.1, 0.08], kilap = 0.42 } = {}) {
      const im = await muatGambar(url), b = Math.round(im.width * tepi);
      const t = kanvas(im.width + 2 * b, im.height + 2 * b, (g, w, h) => { g.fillStyle = '#f4f0e8'; g.fillRect(0, 0, w, h); g.drawImage(im, b, b); });
      return lepas(lembar(lebar, (lebar * (im.height + 2 * b)) / (im.width + 2 * b), t, kilap, p, ry, lengkung), lebar / 2, 0.16); // kertas bertumpuk, jadi geraknya kecil supaya tidak saling menembus
    },
    /** Satu bagian bernama dari berkas benda (meter), dipusatkan di alasnya lalu diskalakan ke satuan adegan. */
    async benda(berkas, nama, p, r = [0, 0, 0], skala = 1, alas = true) {
      const sumber = await bagianDari(berkas), g = new THREE.Group();
      sumber.updateMatrixWorld(true);
      sumber.traverse((o) => { if (!o.isMesh || (o.name !== nama && o.parent?.name !== nama)) return; const c = new THREE.Mesh(o.geometry, o.material); c.applyMatrix4(o.matrixWorld); g.add(c); });
      if (!g.children.length) throw new Error(`${nama} tidak ada di ${berkas}`);
      const kotak = new THREE.Box3().setFromObject(g), c = kotak.getCenter(new THREE.Vector3()), u = kotak.getSize(new THREE.Vector3());
      for (const m of g.children) m.position.sub(new THREE.Vector3(c.x, alas ? kotak.min.y : c.y, c.z));
      const luar = new THREE.Group(); luar.add(g); luar.scale.setScalar(20 * skala); taruh(luar, p); luar.rotation.set(...r);
      return lepas(luar, Math.max(u.x, u.z) * 10 * skala);
    },
    /** Cangkir berisi kopi di atas tatakannya; cangkir 1 atau 2. */
    async secangkir(nomor, p, ry) {
      await alat.benda('cangkir', `tea_set_01_saucer_circular_0${nomor + 2}`, p);
      const cangkir = await alat.benda('cangkir', `tea_set_01_cup_small_0${nomor}`, [p[0], p[1] + 0.12, p[2]], [0, ry, 0]);
      kopi ??= bahan({ roughness: 0.05, ior: 1.33, map: kanvas(256, 256, (g, w) => { const c = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); for (const [s, x] of [[0, '#2a1106'], [0.8, '#32150a'], [0.92, '#6b3a1a'], [1, '#8a5428']]) c.addColorStop(s, x); g.fillStyle = c; g.fillRect(0, 0, w, w); }) });
      // pusat mangkuknya tidak di tengah benda karena ada gagangnya; jari-jarinya berakhir di dalam tebal dindingnya
      const isi = new THREE.Mesh(new THREE.CircleGeometry(0.88 / 20, 64).rotateX(-Math.PI / 2), kopi); isi.position.set(0, 0.95 / 20, 0.26 / 20); isi.receiveShadow = true; cangkir.add(isi);
    },
    async kipas(p, ry, skala = 1) {
      const g = await muatModel('kipas');
      g.traverse((o) => { if (o.isMesh) o.material = o.material.name === 'brass' ? kuningan : bahan({ color: o.material.color, roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.3 }); });
      g.scale.setScalar(skala);
      return lepas(taruh(g, p, ry), 1.6);
    },
  };
  return alat;
}
