// Benda di bawah kursor terangkat sedikit, condong ke arahnya, lalu kembali dengan berat masing-masing.
// Yang bereaksi hanya satu: benda teratas yang alasnya benar-benar tersentuh, jadi pulpen setipis apa pun tepat sasaran.
import * as THREE from 'three/webgpu';
import { V, jepit } from './pegas.js';
import { halus } from '../lintasan.js';

const LENSA = Array.from({ length: 7 }, (_, i) => (i ? [1.3 + i * 0.62, 0.3, 0.5] : [0, 1.42, 0.22])); // kaca lalu gagangnya: [jarak dari pusat, jari-jari, jarak aman di bawahnya]
const LONGGAR = 0.12; // kelonggaran di luar tepi benda (6 mm)

export function buatUsik(daftar) {
  const Q = new THREE.Quaternion(), E = new THREE.Euler(), L = V();
  let bergerak = false;
  function siap(b) {
    const { m } = b; m.updateWorldMatrix(true, true);
    const balik = m.matrixWorld.clone().invert(), kotak = new THREE.Box3();
    m.traverse((o) => { if (o.isMesh) { o.geometry.computeBoundingBox(); kotak.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld.clone().premultiply(balik))); } });
    const dunia = new THREE.Box3().setFromObject(m);
    Object.assign(b, { asal: m.position.clone(), arah: m.quaternion.clone(), kini: V(), laju: V(), pusat: m.getWorldPosition(V()), balik, kotak, dunia, skala: m.scale.x, atas: dunia.max.y, bawah: dunia.min.y });
  }
  /** Seberapa tersentuh alas benda oleh kursor: 1 di dalam, 0 di luar kelonggaran. */
  function sentuh(b, di) {
    L.copy(di((b.atas + b.bawah) / 2)).applyMatrix4(b.balik);
    const dx = Math.max(b.kotak.min.x - L.x, 0, L.x - b.kotak.max.x), dz = Math.max(b.kotak.min.z - L.z, 0, L.z - b.kotak.max.z);
    return jepit(1 - (Math.hypot(dx, dz) * b.skala) / LONGGAR, 0, 1);
  }
  return {
    get bergerak() { return bergerak; },
    /** Ketinggian yang dibutuhkan kaca pembesar di p dengan gagang ke sudut arah, supaya lewat di atas semua benda; naiknya dimulai sebelum sampai. */
    tinggiLensa(p, arah) {
      let y = p.y;
      for (const b of daftar) {
        if (!b.asal) siap(b);
        const { min, max } = b.dunia;
        if (min.y < -1 || max.y > 6) continue; // kursi, tanaman di lantai, dan lampu tidak menghalangi jalannya
        for (const [jauh, jari, aman] of LENSA) {
          if (max.y + aman <= y) continue;
          const x = p.x + jauh * Math.sin(arah), z = p.z + jauh * Math.cos(arah), jarak = Math.hypot(Math.max(min.x - x, 0, x - max.x), Math.max(min.z - z, 0, z - max.z)) - jari;
          y = Math.max(y, p.y + (max.y + aman - p.y) * (1 - halus(0.2, 1, jarak)));
        }
      }
      return y;
    },
    /** di(y) = letak kursor pada ketinggian y, atau null. x/z pegas = condongnya, y = angkatnya. */
    langkah(di, dt) {
      bergerak = false;
      let kena = null, kuat = 0;
      for (const b of daftar) {
        if (!b.asal) siap(b);
        if (!di || !b.m.visible) continue;
        const s = sentuh(b, di); if (s > 0 && (!kena || b.atas > kena.atas)) { kena = b; kuat = s; }
      }
      const titik = kena && di(kena.atas);
      for (const b of daftar) {
        const { kini, laju } = b, k = b === kena ? kuat : 0;
        if (!k && kini.lengthSq() < 1e-8 && laju.lengthSq() < 1e-8) continue;
        bergerak = true;
        const berat = b.ringan / (1 + b.jari * 0.55), redam = Math.exp(-7 * dt), ke = (v) => jepit(v / (b.jari + 0.2), -1, 1) * 0.2 * k * berat;
        laju.x = (laju.x + ((k ? ke(titik.z - b.pusat.z) : 0) - kini.x) * 70 * dt) * redam;
        laju.z = (laju.z + ((k ? ke(b.pusat.x - titik.x) : 0) - kini.z) * 70 * dt) * redam;
        laju.y = (laju.y + (0.24 * k * berat - kini.y) * 70 * dt) * redam;
        kini.addScaledVector(laju, dt);
        // diangkat secukupnya supaya tepinya yang turun tidak menembus meja
        b.m.position.copy(b.asal); b.m.position.y += Math.max(0, kini.y) + (Math.abs(kini.x) + Math.abs(kini.z)) * b.jari * 0.8;
        b.m.quaternion.copy(b.arah).premultiply(Q.setFromEuler(E.set(kini.x, 0, kini.z)));
      }
    },
  };
}
