// Ngengat yang mengitari terang lampu di atas surat dan menghindari kursor.
import * as THREE from 'three/webgpu';
import { Fn, mix, positionLocal, sin, smoothstep, vec3 } from 'three/tsl';
import { V, jepit, pegas } from '../dunia/pegas.js';
import { halus } from '../lintasan.js';

export function buatNgengat() {
  const serbuk = new THREE.MeshStandardNodeMaterial({ roughness: 0.9, side: THREE.DoubleSide });
  serbuk.colorNode = Fn(() => {
    const r = positionLocal.xz.length(), pita = smoothstep(0.35, 0.65, sin(r.mul(52).add(sin(positionLocal.z.mul(24)).mul(2))).mul(0.5).add(0.5));
    return mix(vec3(0.42, 0.29, 0.16), vec3(0.16, 0.09, 0.045), pita.mul(0.55).add(smoothstep(0.27, 0.36, r).mul(0.5))).mul(mix(0.55, 1, smoothstep(0.02, 0.05, positionLocal.x.abs())));
  })();
  const sayap = new THREE.ShapeGeometry(new THREE.Shape().moveTo(0, -0.07).bezierCurveTo(0.14, -0.2, 0.34, -0.19, 0.35, -0.12).bezierCurveTo(0.34, 0, 0.24, 0.05, 0.19, 0.06).bezierCurveTo(0.2, 0.15, 0.1, 0.2, 0, 0.1), 10).rotateX(Math.PI / 2);
  const badan = new THREE.LatheGeometry([[0, -0.13], [0.022, -0.09], [0.03, 0], [0.024, 0.1], [0, 0.18]].map(([x, y]) => new THREE.Vector2(x, y)), 12).rotateX(Math.PI / 2);
  const cermin = sayap.clone().scale(-1, 1, 1), urut = cermin.index.array; // sisi depannya ikut terbalik, jadi urutan titiknya dibalik lagi
  for (let i = 0; i < urut.length; i += 3) [urut[i], urut[i + 1]] = [urut[i + 1], urut[i]];
  const g = new THREE.Group();
  for (const m of [new THREE.Mesh(sayap, serbuk), new THREE.Mesh(cermin, serbuk), new THREE.Mesh(badan, serbuk)]) { m.castShadow = true; g.add(m); }

  const LUAR = V(-30, 9, 4); // di luar gambar, dalam gelap
  let masuk = 0;
  const p = V(), hindar = V(), laju = V(), lalu = V(), arah = V();
  return {
    benda: g,
    /** terang: lampunya menyala. Ngengat terbang masuk dari gelap, dan pergi lagi saat lampunya mati. */
    langkah({ di, detik: d }, dt, terang) {
      masuk = jepit(masuk + (terang ? dt : -dt) / 2.8, 0, 1); g.visible = masuk > 0;
      if (!g.visible) return;
      lalu.copy(g.position);
      p.set(1.6 + 2.9 * Math.sin(d * 0.53) + 0.7 * Math.sin(d * 1.31), 2.1 + 0.55 * Math.sin(d * 0.83) + 0.09 * Math.sin(d * 9), 1.3 + 2.0 * Math.sin(d * 0.71 + 1.2) + 0.6 * Math.cos(d * 1.63)).lerp(LUAR, 1 - halus(0, 1, masuk));
      if (di) arah.copy(p).add(hindar).sub(di(p.y)).setY(0); else arah.set(9, 0, 0);
      const dekat = Math.max(0, 1 - arah.length() / 1.8);
      pegas(hindar, laju, arah.normalize().multiplyScalar(2.6 * dekat).setY(1.2 * dekat), 30, 5, dt);
      g.position.copy(p).add(hindar);
      const dx = g.position.x - lalu.x, dz = g.position.z - lalu.z, kepak = 0.25 + 0.75 * Math.sin(d * (15 + 9 * dekat));
      if (dx * dx + dz * dz > 1e-9) { const b = Math.atan2(dx, dz) - g.rotation.y; g.rotation.y += Math.atan2(Math.sin(b), Math.cos(b)) * Math.min(1, 6 * dt); }
      g.children[0].rotation.z = kepak; g.children[1].rotation.z = -kepak;
    },
  };
}
