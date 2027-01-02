// Meja Karya Desain: alas potong, poster, dan kipas contoh warna.
import * as THREE from 'three/webgpu';
import { KIPAS } from '../lintasan.js';
import { HURUF, bahan, garis, kanvas, ubin } from '../dunia/alat.js';

const Y = 0.08;
export const POSTER = { lebar: 2.9, pos: [2.05, Y + 0.07, 1.35], putar: -0.05, lengkung: [0.18, 0.1] };

/** Poster Sirath disusun dari titik-titik, lihat sebar.js. */
export async function bangun({ taruh, lepas, cetak, benda, kipas }) {
  { // alas potong 60 x 40 cm, 1 kotak = 1 cm
    const w = 19, h = 12, P = 160, cm = P / 5;
    const t = kanvas(w * P, h * P, (g, W, H) => {
      g.fillStyle = '#1d2b2a'; g.fillRect(0, 0, W, H);
      const tepi = 1.5 * cm, kol = Math.floor((W - 2 * tepi) / cm), bar = Math.floor((H - 2 * tepi) / cm), kn = tepi + kol * cm, bw = tepi + bar * cm;
      for (const [n, tegak] of [[kol, true], [bar, false]]) for (let i = 0; i <= n; i++) {
        const p = tepi + i * cm, lima = i % 5 === 0;
        g.strokeStyle = `rgba(214,222,190,${lima ? 0.5 : 0.17})`; g.lineWidth = lima ? 2.4 : 1.4;
        tegak ? garis(g, [p, tepi], [p, bw]) : garis(g, [tepi, p], [kn, p]);
        if (lima) { g.fillStyle = 'rgba(214,222,190,.8)'; g.font = `600 20px ${HURUF}`; g.textAlign = 'center'; tegak ? g.fillText(i, p, bw + 28) : g.fillText(i, tepi - 24, p + 7); }
      }
      g.strokeStyle = 'rgba(214,222,190,.45)'; g.lineWidth = 2.4; garis(g, [tepi, bw], [tepi + bar * cm, tepi]); garis(g, [kn, bw], [kn - bar * cm, tepi]);
    });
    const G = ubin(new THREE.BoxGeometry(w, 0.06, h), 1, (x, y, z) => [x / w + 0.5, 0.5 - z / h]);
    taruh(new THREE.Mesh(G, bahan({ map: t, roughness: 0.72 })), [1.4, 0.03, 0.1], 0.03);
  }
  await cetak('/images/karya/ldk-mpm-unhas/02.webp', 2.6, [7.35, Y, 1.55], -0.13);
  await cetak('/images/karya/khutbah-jumat/01.webp', 2.4, [-0.15, Y, 2.65], 0.1);
  await cetak('/images/karya/kse-unhas/02.webp', 2.75, [6.9, Y + 0.02, -1.95], 0.07);
  await cetak('/images/karya/sirath/04.webp', 2.7, [1.3, Y + 0.02, -2.25], -0.07);
  await cetak('/images/karya/richisam-chicken/05.webp', 2.5, [4.75, Y + 0.03, 2.35], 0.06);
  await cetak('/images/karya/masjid-al-mubarak/01.webp', 2.6, [4.15, Y + 0.05, -1.6], -0.03);
  await cetak('/images/karya/sirath/03.webp', 2.3, [-1.35, Y + 0.01, -2.5], 0.13);

  await kipas(KIPAS, 0.45, 1.05);
  await benda('alat-tulis', 'stationery_supplies_pencil_old', [-3.1, 0.06, -0.6], [0, 1.25, 0]);
  await benda('alat-tulis', 'stationery_supplies_eraser', [0.4, 0.06, 0.2], [0, 0.5, 0]);
  await benda('alat-tulis', 'stationery_supplies_pen_red', [6.3, 0.08, 0.25], [0, 0.18, 0]);
  { // gulungan selotip kertas
    const g = new THREE.Group(), krem = bahan({ color: 0xd8bd86, roughness: 0.75 }), karton = bahan({ color: 0xa98256, roughness: 0.9 });
    const cincin = (r, d, m) => { const s = new THREE.Shape().absarc(0, 0, r, 0, 7); s.holes.push(new THREE.Path().absarc(0, 0, d, 0, 7)); return new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.46, bevelEnabled: false, curveSegments: 64 }).rotateX(-Math.PI / 2), m); };
    g.add(cincin(1.0, 0.72, krem), cincin(0.72, 0.64, karton)); lepas(taruh(g, [8.6, 0.06, 3.9]), 1);
  }
}
