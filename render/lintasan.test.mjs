import test from 'node:test';
import assert from 'node:assert/strict';
import { PerspectiveCamera, Vector3 } from 'three';
import { BOHLAM, JATUH_TITIK, NAMA, SURAT, TITIK, UJUNG, diKertas, keadaan, keadaanRuang, kurva, letakTiba, matriksNama, sudutPandang, tandaTitik } from '../src/sinematik/lintasan.js';

/** Selisih laju terbesar antar-langkah bila lintasan dibagi n. */
function hentakan(f, n) {
  const p = Array.from({ length: n + 1 }, (_, i) => f(i / n));
  const v = p.slice(1).map((b, i) => b.map((x, j) => (x - p[i][j]) * n));
  return Math.max(...v.slice(1).map((b, i) => Math.hypot(...b.map((x, j) => x - v[i][j]))));
}
// Laju yang bersambung: selisihnya menyusut saat langkah diperhalus. Lompatan laju tidak menyusut.
const mulus = (f) => hentakan(f, 3200) < 0.65 * hentakan(f, 1600);

test('pemeriksa mengenali lompatan laju', () => {
  assert.ok(!mulus((t) => [Math.abs(t - 0.5)]));
  assert.ok(mulus((t) => kurva([[0, [0]], [0.4, [3]], [1, [1]]], t)));
});

for (const potret of [false, true]) {
  const nama = potret ? 'ponsel' : 'desktop';
  test(`${nama}: tautan HTML jatuh tepat di kertas nama`, () => {
    const [w, h] = potret ? [720, 1280] : [1280, 720];
    for (const t of [0, 0.1, 0.2]) {
      const k = keadaan(t, potret), m = matriksNama(t, w, h, potret), kam = new PerspectiveCamera(sudutPandang(potret), w / h);
      kam.position.set(...k.kamera); kam.lookAt(...k.lihat); kam.updateMatrixWorld();
      for (const [px, py] of [[0, 0], [3000, 0], [560, 1895]]) {
        const p = new Vector3((px / 3000 - 0.5) * NAMA.lebar, 0, (py / 2110 - 0.5) * NAMA.tinggi).applyAxisAngle(new Vector3(0, 1, 0), NAMA.putar).add(new Vector3(...NAMA.pos)).project(kam);
        const jauh = m[3] * px + m[7] * py + m[15];
        assert.ok(Math.abs((m[0] * px + m[4] * py + m[12]) / jauh - ((p.x + 1) / 2) * w) < 0.01);
        assert.ok(Math.abs((m[1] * px + m[5] * py + m[13]) / jauh - ((1 - p.y) / 2) * h) < 0.01);
      }
    }
  });
  test(`${nama}: kamera dan lensa bergerak tanpa hentakan`, () => {
    for (const b of ['kamera', 'lihat', 'lensa']) assert.ok(mulus((t) => keadaan(t, potret)[b]), b);
  });
  test(`${nama}: lensa tidak menembus benda di meja`, () => {
    for (let i = 0; i <= 400; i++) { const k = keadaan(i / 400, potret); assert.ok(k.lensa[1] > 0.9 && k.kamera[1] > k.lensa[1] + 0.5); }
  });
}

test('lensa diam di titik pencilan saat teks dibaca', () => {
  const a = keadaan(0.7), b = keadaan(0.8), [x, z] = diKertas(...TITIK);
  assert.ok(Math.hypot(a.fokus[0] - b.fokus[0], a.fokus[2] - b.fokus[2]) < 1e-6);
  assert.ok(Math.hypot(a.fokus[0] - x, a.fokus[2] - z) < 0.3);
});

test('bola yang datang ke surat, juga bayangannya, tidak pernah melintas di kaca pembesar', () => {
  const rumah = tandaTitik(UJUNG, SURAT.pos); rumah[1] += 0.11;
  for (const potret of [false, true]) for (let i = 0; i <= 200; i++) {
    const u = i / 200, { kamera, lensa } = keadaanRuang(JATUH_TITIK[0] + u * (JATUH_TITIK[1] - JATUH_TITIK[0]), potret), { p } = letakTiba(u, rumah);
    const f = BOHLAM[1] / (BOHLAM[1] - p[1]), bayang = BOHLAM.map((v, j) => v + (p[j] - v) * f);
    for (const q of [p, bayang]) { // dilihat dari kamera, di bidang lensa
      const s = (kamera[1] - lensa[1]) / (kamera[1] - q[1]), [x, z] = [0, 2].map((j) => kamera[j] + (q[j] - kamera[j]) * s);
      assert.ok(Math.hypot(x - lensa[0], z - lensa[2]) > 1.4, `u ${u} potret ${potret}`);
    }
  }
  assert.deepEqual(letakTiba(1, rumah).p.map((v) => +v.toFixed(9)), rumah.map((v) => +v.toFixed(9)));
});
