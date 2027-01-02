// Data -> Desain: 5.110 titik terangkat dari kertas, menyeberangi meja, dan mendarat sebagai poster Sirath. Geraknya dihitung di GPU.
import * as THREE from 'three/webgpu';
import { Fn, PI2, float, instancedBufferAttribute, mix, positionLocal, select, sin, smoothstep, texture, uniform, vec3 } from 'three/tsl';
import { kanvas, muatGambar, tinggiKertas } from '../dunia/alat.js';
import { halus } from '../lintasan.js';
import { ABU, MERAH, SEBARAN, TITIK } from './data.js';
import { POSTER } from './desain.js';

const KOLOM = 62, BARIS = 82;
/** Titik di lembar (u, v dari -1 sampai 1), tepat di atas kertasnya, dengan mejanya di z. */
function diLembar({ lebar, tinggi, pos, putar, lengkung }, u, v, z) {
  const x = (u * lebar) / 2, d = (v * tinggi) / 2, c = Math.cos(putar), s = Math.sin(putar);
  return [pos[0] + x * c + d * s, pos[1] + tinggiKertas(u, v, lengkung) + 0.003, pos[2] - x * s + d * c + z];
}

export async function bangun({ taruh, lembar }, { z: [zData, zDesain] }) {
  const foto = await muatGambar('/images/karya/sirath/01.webp'), tepi = Math.round(foto.width * 0.04), W = foto.width + 2 * tepi, H = foto.height + 2 * tepi;
  const poster = { ...POSTER, tinggi: (POSTER.lebar * H) / W }, SEL = (poster.lebar * foto.width) / W / KOLOM;
  const cetakan = kanvas(W, H, (g) => { g.fillStyle = '#f4f0e8'; g.fillRect(0, 0, W, H); g.drawImage(foto, tepi, tepi); }), tercetak = uniform(0);
  const kertas = lembar(poster.lebar, poster.tinggi, null, 0.42, [poster.pos[0], poster.pos[1], poster.pos[2] + zDesain], poster.putar, poster.lengkung);
  kertas.material = new THREE.MeshPhysicalNodeMaterial({ roughness: 0.42, side: THREE.DoubleSide });
  kertas.material.colorNode = mix(vec3(0.905, 0.871, 0.807), texture(cetakan).rgb, tercetak);

  const warna = (() => {
    const c = Object.assign(document.createElement('canvas'), { width: KOLOM, height: BARIS }), g = c.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingQuality = 'high'; g.drawImage(foto, 0, 0, KOLOM, BARIS);
    const d = g.getImageData(0, 0, KOLOM, BARIS).data;
    return (i) => new THREE.Color().setRGB(d[4 * i] / 255, d[4 * i + 1] / 255, d[4 * i + 2] / 255, THREE.SRGBColorSpace).toArray();
  })();

  // yang merah berangkat duluan dan mendarat terakhir
  let benih = 23;
  const acak = () => (benih = (benih * 16807) % 2147483647) / 2147483647, abu = new THREE.Color(ABU).toArray(), merahnya = new THREE.Color(MERAH).toArray(), N = TITIK.length;
  const data = { dari: [], ke: [], asal: [], jadi: [], jalan: [], rupa: [] };
  TITIK.forEach(([px, py, r, merah], i) => {
    const sel = Math.round((i / (N - 1)) * (KOLOM * BARIS - 1)), kolom = sel % KOLOM, baris = Math.floor(sel / KOLOM);
    const u = ((tepi + ((kolom + 0.5) / KOLOM) * foto.width) / W) * 2 - 1, v = ((tepi + ((baris + 0.5) / BARIS) * foto.height) / H) * 2 - 1;
    const ombak = 1 - Math.floor(i / 73) / 70; // baris terbawah, yang terdekat dengan meja tujuan, berangkat dulu
    data.dari.push(...diLembar(SEBARAN, (px / SEBARAN.piksel[0]) * 2 - 1, (py / SEBARAN.piksel[1]) * 2 - 1, zData)); data.ke.push(...diLembar(poster, u, v, zDesain));
    data.asal.push(...(merah ? merahnya : abu)); data.jadi.push(...warna(sel));
    data.jalan.push(merah ? 0.09 + 0.07 * acak() : 0.16 + 0.24 * ombak + 0.05 * acak(), merah ? 0.6 + 0.06 * acak() : 0.33 + 0.05 * acak(), (merah ? 2.3 : 1.3) + 1.1 * acak(), px / 420 + py / 900);
    data.rupa.push(0.5 * (acak() - 0.5), 0.9 * (acak() - 0.5), (r / SEBARAN.piksel[0]) * SEBARAN.lebar, merah ? 0.05 : 0.034);
  });
  const isi = (nama, n) => instancedBufferAttribute(new THREE.InstancedBufferAttribute(new Float32Array(data[nama]), n)), waktu = uniform(0), surut = uniform(1);
  const jalan = isi('jalan', 4), rupa = isi('rupa', 4), u = waktu.sub(jalan.x).div(jalan.y).clamp(0, 1);
  const bahan = new THREE.MeshStandardNodeMaterial({ roughness: 0.5 });
  bahan.positionNode = Fn(() => {
    const busur = sin(u.mul(Math.PI)), pipih = float(1).sub(u.min(u.oneMinus()).mul(6).min(1)), p = mix(isi('dari', 3), isi('ke', 3), smoothstep(0, 1, u)).toVar();
    p.addAssign(vec3(sin(u.mul(PI2).mul(1.2).add(jalan.w)).mul(1.1).add(rupa.x), jalan.z, rupa.y).mul(busur));
    const r = mix(rupa.w, select(u.lessThan(0.5), rupa.z, SEL * 0.74), pipih).mul(select(u.greaterThanEqual(1), surut, 1));
    return p.add(positionLocal.mul(vec3(r, r.mul(mix(1, 0.08, pipih)), r)));
  })();
  bahan.colorNode = mix(isi('asal', 3), isi('jadi', 3), smoothstep(0.55, 0.95, u));
  // selama rebah di kertas cukup cakram; bola hanya saat terbang
  const [rebah, terbang] = [new THREE.CircleGeometry(1, 10).rotateX(-Math.PI / 2), new THREE.SphereGeometry(1, 8, 5)].map((b) => { const m = taruh(new THREE.Mesh(b, bahan), [0, 0, 0]); m.count = N; m.frustumCulled = false; return m; });
  rebah.castShadow = false;
  return {
    atur({ di, nama }) {
      const t = di('alih');
      waktu.value = t; surut.value = 1 - halus(0.84, 0.93, t); tercetak.value = halus(0.76, 0.87, t); // titik mengecil dan membuka cetakan yang tajam
      rebah.visible = nama !== 'meja' && t === 0; terbang.visible = t > 0 && t < 0.94; kertas.visible = di('jatuh') === 1;
    },
  };
}
