import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { SURAT, bentukSurat, letakSurat } from '../src/sinematik/adegan/surat.js';

const titik = (u) => { const { p, arah } = letakSurat(u), b = bentukSurat(u), semua = []; for (let i = -8; i <= 8; i++) for (let j = -6; j <= 6; j++) semua.push(new Vector3(...b((i / 16) * SURAT.lebar, (j / 12) * SURAT.tinggi)).applyQuaternion(arah).add(p)); return semua; };
const saat = Array.from({ length: 201 }, (_, i) => i / 200);

test('surat berakhir rata di tempatnya', () => {
  const { p, arah } = letakSurat(1);
  assert.ok(p.distanceTo(new Vector3(...SURAT.pos)) < 1e-6);
  assert.ok(Math.abs(2 * Math.asin(arah.y) - SURAT.putar) < 1e-6 && Math.abs(arah.x) + Math.abs(arah.z) < 1e-6);
});
test('surat tidak menembus meja, kepala lampu, atau cangkir', () => {
  for (const u of saat) for (const v of titik(u)) {
    assert.ok(v.y > SURAT.pos[1] - 0.06, `meja di ${u}: ${v.y}`);
    assert.ok(v.distanceTo(new Vector3(-0.6, 12.9, -1.2)) > 2.1, `lampu di ${u}`);
    assert.ok(Math.hypot(v.x - 9.4, v.z - 0.2) > 1.5 || v.y > 1.9, `cangkir di ${u}`);
  }
});
test('geraknya mulus: tidak ada lompatan antar-frame', () => {
  for (let i = 1; i < saat.length; i++) { const a = letakSurat(saat[i - 1]), b = letakSurat(saat[i]); assert.ok(a.p.distanceTo(b.p) < 0.6 && a.arah.angleTo(b.arah) < 0.09, `u = ${saat[i]}: ${a.p.distanceTo(b.p)}, ${a.arah.angleTo(b.arah)}`); }
});
