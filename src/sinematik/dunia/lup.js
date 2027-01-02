// Kaca pembesar. Isi kacanya digambar ulang dari dekat oleh kamera kedua, jadi tulisan di dalamnya tetap tajam.
import * as THREE from 'three/webgpu';
import { Fn, float, mix, output, screenUV, smoothstep, texture, uniform, vec2, vec3, vec4 } from 'three/tsl';
import { LAPIS_LUP, bahan, kuningan, muatModel, tekstur } from './alat.js';
import { V, jepit, pegas } from './pegas.js';

export const SKALA = 1.28;
const PEMBESARAN = 1.42, CADANGAN = 1.22, JARI = 1.0 * SKALA;

export async function buatLup(ukuran) {
  const benda = await muatModel('lup'), kayu = await tekstur('gagang', true), lup = new THREE.Group();
  const isi = new THREE.RenderTarget(ukuran, ukuran, { type: THREE.HalfFloatType, samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const pusat = uniform(new THREE.Vector2()), jari = uniform(new THREE.Vector2(1, 1)), kam = new THREE.PerspectiveCamera();
  const kaca = new THREE.MeshPhysicalNodeMaterial({ color: 0, roughness: 0.05 });
  kaca.emissiveNode = Fn(() => {
    const q = screenUV.sub(pusat).div(jari), r = q.length().min(1.05), tepi = smoothstep(0.72, 1, r);
    // makin ke tepi makin terbias, dan warnanya sedikit terurai
    const ambil = (k) => texture(isi.texture, vec2(0.5).add(q.mul(mix(float(1), k, tepi)).mul(0.5 / CADANGAN)));
    return vec3(ambil(1.1).r, ambil(1.125).g, ambil(1.15).b).mul(vec3(0.965, 0.985, 0.975)).mul(mix(1, 0.72, smoothstep(0.9, 1.02, r)));
  })();
  kaca.outputNode = vec4(output.rgb, 0); // alfa 0: celah gelap tidak dihitung di atas kaca, lihat index.js
  benda.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = o.receiveShadow = true; o.layers.set(LAPIS_LUP);
    const n = o.material.name;
    if (n === 'glass') { o.material = kaca; o.castShadow = false; }
    else if (n !== 'wood') o.material = kuningan;
    else {
      const p = o.geometry.attributes.position, uv = new Float32Array(p.count * 2), v = V(); o.updateWorldMatrix(true, false);
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); uv[2 * i] = v.z * 0.16; uv[2 * i + 1] = Math.abs(Math.atan2(v.y, v.x)) * 0.07; }
      o.geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      o.material = bahan({ map: kayu, roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.16 });
    }
  });
  lup.add(benda); lup.scale.setScalar(SKALA);

  // gerak: dipegang, disorot, atau kembali ke jalurnya begitu halaman digulir
  const g = { titip: V(), geser: V(), laju: V(), miring: V(), lajuMiring: V() }, alur = V(), tuju = V(), condong = V(), P = V(), E = new THREE.Euler(), Q = new THREE.Quaternion(), balik = new THREE.Matrix4();
  return {
    lup, isi, kam, gerak: g,
    get bergerak() { return g.laju.lengthSq() > 1e-3; },
    diam() { for (const k in g) g[k].set(0, 0, 0); },
    /** k = keadaan kamera dan lensa; di(y) = titik di bawah kursor pada ketinggian y; beda = selisih pegangan dari pusat lensa. */
    langkah(k, { di, pegang, disorot, pindah, jauh, detik, mata, tinggiLensa }, dt) {
      const kecil = Math.min(1, jauh / 6);
      alur.set(...k.lensa);
      if (!pegang) g.titip.multiplyScalar(Math.exp(-pindah * 45));
      const titik = di?.(alur.y);
      if (pegang && titik) g.titip.copy(titik).sub(alur).add(pegang.beda).setY(0);
      tuju.copy(g.titip).setY((pegang ? 0.42 : disorot ? 0.16 : 0) * kecil);
      pegas(g.geser, g.laju, tuju, pegang ? 260 : 90, pegang ? 22 : 9, dt);
      lup.position.copy(alur).add(g.geser); lup.position.y += 0.02 * kecil * Math.sin(detik * 0.9);
      // naik lewati benda yang tinggi di sepanjang garis pandang, jadi letaknya di layar tetap
      const naik = tinggiLensa(lup.position, k.putar[1]); lup.position.lerp(mata, Math.min(0.6, (naik - lup.position.y) / (mata.y - lup.position.y)));
      condong.set(-g.laju.z * 0.035, 0, g.laju.x * 0.035); // tertinggal seperti benda yang berat di gagangnya
      if (disorot && titik) { P.copy(titik).sub(lup.position); condong.x += jepit(P.z, -1.6, 1.6) * 0.07; condong.z -= jepit(P.x, -1.6, 1.6) * 0.07; }
      condong.set(jepit(condong.x, -0.4, 0.4), 0, jepit(condong.z, -0.4, 0.4));
      pegas(g.miring, g.lajuMiring, condong, 120, 8, dt);
      lup.quaternion.setFromEuler(E.set(k.putar[0] + 0.008 * Math.sin(detik * 0.7), k.putar[1], k.putar[2] + 0.008 * Math.sin(detik * 0.53))).premultiply(Q.setFromEuler(E.set(g.miring.x, 0, g.miring.z)));
      lup.updateMatrixWorld();
    },
    /** Apakah titik di bidang lensa mengenai kaca atau gagangnya. */
    kena(titik, longgar) { P.copy(titik).applyMatrix4(balik.copy(lup.matrixWorld).invert()); return Math.hypot(P.x, P.z) < 1.1 + longgar || (P.z > 1 && P.z < 3.95 && Math.abs(P.x) < 0.26 + longgar); },
    /** Menggambar isi kaca. kamera memakai setViewOffset dengan ukuran gambar penuh lebar x tinggi dan jendela di x, y seluas w x h. */
    gambarIsi(perender, adegan, kamera, { lebar, tinggi, x, y, w, h }) {
      P.copy(lup.position).project(kamera);
      const cx = ((P.x + 1) / 2) * w, cy = ((1 - P.y) / 2) * h, jauh = -V().copy(lup.position).applyMatrix4(kamera.matrixWorldInverse).z, r = (JARI * tinggi) / (2 * Math.tan((kamera.fov * Math.PI) / 360) * jauh);
      if (jauh < 0.1 || cx < -r * 4 || cy < -r * 4 || cx > w + r * 4 || cy > h + r * 4) return;
      pusat.value.set(cx / w, cy / h); jari.value.set(r / w, r / h);
      const s = (r * CADANGAN) / PEMBESARAN;
      kam.fov = kamera.fov; kam.near = kamera.near; kam.far = kamera.far; kam.aspect = lebar / tinggi; kam.position.copy(kamera.position); kam.quaternion.copy(kamera.quaternion);
      kam.setViewOffset(lebar, tinggi, x + cx - s, y + cy - s, 2 * s, 2 * s); kam.updateMatrixWorld();
      perender.setRenderTarget(isi); perender.render(adegan, kam); perender.setRenderTarget(null);
    },
  };
}
