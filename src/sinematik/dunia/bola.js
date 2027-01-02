// Titik merah, tokoh utamanya: pencilan di grafik, lalu kepala pasak, lalu tanda titik di ujung surat. Di Meja dan Malam ia bisa dipegang.
import * as THREE from 'three/webgpu';
import { GELAP, GRAFIK, JATUH_TITIK, SURAT, TITIK, UJUNG, LOMPAT, diKertas, halus, jariBola, letakBola, letakTiba, tandaTitik } from '../lintasan.js';
import { bahan } from './alat.js';
import { V, jepit, pegas } from './pegas.js';

const [gx, gz] = diKertas(...TITIK), [sx, sy, sz] = tandaTitik(UJUNG, SURAT.pos), [, TIBA] = LOMPAT;
const RUMAH = { meja: { p: V(gx, GRAFIK.pos[1] + 0.066, gz), jari: 0.06 }, malam: { p: V(sx, sy + 0.11, sz), jari: 0.12 } };

/** saatPantul(kuat 0..1) dipanggil tiap kali bola menyentuh meja. */
export function buatBola(saatPantul, tegak) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), bahan({ color: '#c8431b', roughness: 0.45, clearcoat: 0.4, emissive: '#ff1a08', emissiveIntensity: 0 }));
  mesh.castShadow = mesh.receiveShadow = true;
  const AMAN = V(...GELAP[tegak ? 'tegak' : 'datar'].lampu);
  const p = RUMAH.meja.p.clone(), v = V(), datar = V(), laju = V();
  let diam = 9, melayang = false, rumah = RUMAH.meja, lalu = 0, loncat = 0;
  return {
    mesh, p, v,
    get bergerak() { return v.lengthSq() > 1e-3; },
    /** Hanya bisa dipegang saat menjadi mainan di Meja atau Malam. */
    bisa: (nama) => nama in RUMAH,
    kena: (titik, jauh, longgar) => titik.distanceTo(p) < Math.max(rumah.jari * 1.6, jauh * (0.016 + longgar * 0.02)),
    senggol(dx, dy, jauh) { if (diam < 0.25) return; const n = Math.hypot(dx, dy) || 1, kuat = jepit(n * 60, 0.5, 1.4) * Math.min(1, jauh / 7); v.set((dx / n) * 2.4 * kuat, 1.5 * kuat, (dy / n) * 2.4 * kuat); diam = 0; },
    langkah({ nama, t, di, pegang, pindah, jauh, gelap }, dt) {
      if (nama === 'jatuh') { // lompatannya; sisa pindahan dari permainan pengunjung menyusut di awal
        const r = jariBola(t), pental = t > TIBA ? 0.16 * Math.exp(-(t - TIBA) * 42) * Math.cos((t - TIBA) * 90) : 0;
        datar.copy(p).sub(RUMAH.meja.p).multiplyScalar(1 - halus(0, 0.25, t)); mesh.position.set(...letakBola(t)).add(datar); v.set(0, 0, 0);
        mesh.scale.set(r * (1 + pental / 2), r * (1 - pental), r * (1 + pental / 2)); mesh.visible = t <= TIBA + 0.1;
        if (lalu < TIBA && t >= TIBA) saatPantul?.(1); lalu = t;
        return;
      }
      const baru = RUMAH[nama];
      mesh.visible = !!baru;
      if (!baru) { p.copy(RUMAH.meja.p); return; }
      if (rumah !== baru) { rumah = baru; p.copy(rumah.p); v.set(0, 0, 0); diam = 9; }
      diam += dt + pindah * 30;
      if (pegang) { diam = 0; pegas(p, v, di(rumah.p.y + 0.25 * Math.min(1, jauh / 6)), 320, 24, dt); }
      else if (nama === 'malam' && t < JATUH_TITIK[1]) { // datang melompat mengikuti gulir
        const u = jepit((t - JATUH_TITIK[0]) / (JATUH_TITIK[1] - JATUH_TITIK[0]), 0, 1);
        const tiba = letakTiba(u, rumah.p.toArray()); p.set(...tiba.p); v.set(0, 0, 0); melayang = true; mesh.visible = u > 0;
        if (tiba.ke > loncat) saatPantul?.(0.7 / tiba.ke); loncat = tiba.ke;
      } else {
        if (melayang) { melayang = false; loncat = 0; p.copy(rumah.p); v.y = -1.6; } // memantul sekali saat mendarat
        v.y -= 14 * dt; p.addScaledVector(v, dt);
        if (p.y < rumah.p.y) { if (v.y < -0.7) saatPantul?.(Math.min(1, -v.y / 5)); p.y = rumah.p.y; v.y = Math.abs(v.y) > 0.5 ? -0.45 * v.y : 0; }
        const gesek = Math.exp(-1.7 * dt); v.x *= gesek; v.z *= gesek;
        if (diam > 1.6) { datar.set(p.x, 0, p.z); laju.set(v.x, 0, v.z); pegas(datar, laju, V(rumah.p.x, 0, rumah.p.z), 16, 6, dt); p.x = datar.x; p.z = datar.z; v.x = laju.x; v.z = laju.z; }
      }
      mesh.position.copy(p); mesh.scale.setScalar(rumah.jari);
      const naik = halus(0.1, 0.55, gelap); // di kamar gelap ia melompat ke fiting dan menyala
      if (gelap) { mesh.visible = true; mesh.position.lerp(AMAN, naik); mesh.position.y += 5 * naik * (1 - naik); mesh.scale.setScalar(rumah.jari + (0.34 - rumah.jari) * naik); }
      mesh.material.emissiveIntensity = 0.9 * halus(0.45, 0.85, gelap);
    },
  };
}
