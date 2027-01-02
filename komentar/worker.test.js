// npm run uji -> menjalankan Worker dan D1 sungguhan di laptop; Turnstile dan Telegram ditiru.
import { readFileSync } from 'node:fs';
import test, { after, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { Miniflare, Response, convertV4MiniflareOptions } from 'miniflare';

const SITUS = 'https://yusraer.github.io', A = 'https://buku.contoh', SANDI = 'sandi-uji';
let mf, db, lolos, telegram, kabar;
before(async () => {
  mf = new Miniflare(convertV4MiniflareOptions({
    modules: true, scriptPath: `${import.meta.dirname}/worker.js`, compatibilityDate: '2026-12-01', d1Databases: ['DB'],
    bindings: { SITUS, SANDI, TURNSTILE: 'rahasia', TELEGRAM_TOKEN: 'token', TELEGRAM_CHAT: '1' },
    async outboundService(r) {
      if (r.url.includes('siteverify')) return Response.json({ success: lolos });
      kabar.push(await r.json());
      return new Response(null, { status: telegram });
    },
  }));
  db = await mf.getD1Database('DB');
  await db.exec(readFileSync(`${import.meta.dirname}/skema.sql`, 'utf8').replace(/\n/g, ' '));
});
after(() => mf.dispose());
beforeEach(async () => { lolos = true; telegram = 200; kabar = []; await db.exec('DELETE FROM komentar'); });

async function kirim(isi = {}, origin = SITUS) {
  const sebelum = kabar.length, r = await mf.dispatchFetch(`${A}/komentar`, { method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: JSON.stringify({ nama: 'Tamu', pesan: 'Halo', token: 't', ...isi }) });
  // pemberitahuan dikirim setelah jawaban, jadi ditunggu supaya tidak bocor ke uji berikutnya
  for (let i = 0; r.status === 201 && kabar.length === sebelum && i < 100; i++) await new Promise((s) => setTimeout(s, 10));
  return r;
}
const tampil = async () => (await mf.dispatchFetch(`${A}/komentar`)).json();
const semua = async () => (await db.prepare('SELECT * FROM komentar ORDER BY id').all()).results;
const masuk = (sandi) => ({ authorization: `Basic ${btoa(`yusra:${sandi}`)}` });
const putuskan = (aksi, id, { sandi = SANDI, origin = A } = {}) => mf.dispatchFetch(`${A}/periksa`, { method: 'POST', redirect: 'manual', headers: { ...masuk(sandi), origin }, body: new URLSearchParams({ aksi, id }) });

test('komentar baru menunggu, lalu tampil setelah disetujui, lalu bisa dihapus', async () => {
  assert.equal((await kirim({ pesan: '  Halo  ' })).status, 201);
  assert.deepEqual(await tampil(), []);
  const [k] = await semua();
  assert.deepEqual(Object.keys(k).sort(), ['disetujui', 'id', 'nama', 'pesan', 'waktu']);
  assert.equal((await putuskan('setuju', k.id)).status, 303);
  assert.deepEqual(await tampil(), [{ nama: 'Tamu', pesan: 'Halo', waktu: k.waktu }]);
  await putuskan('hapus', k.id);
  assert.deepEqual(await semua(), []);
});

test('isian yang salah ditolak tanpa tersimpan dan tanpa pemberitahuan', async () => {
  for (const isi of [{ nama: ' ' }, { pesan: '' }, { nama: 'a'.repeat(61) }, { pesan: 'a'.repeat(501) }, { pesan: ['x'] }]) assert.equal((await kirim(isi)).status, 400);
  assert.equal((await mf.dispatchFetch(`${A}/komentar`, { method: 'POST', headers: { origin: SITUS }, body: 'bukan json' })).status, 400);
  lolos = false;
  assert.equal((await kirim()).status, 403);
  assert.equal((await kirim({}, 'https://situs.lain')).status, 403);
  assert.deepEqual([await semua(), kabar], [[], []]);
});

test('halaman pemeriksaan menolak sandi salah dan formulir dari situs lain', async () => {
  await kirim();
  const [{ id }] = await semua();
  for (const headers of [{}, masuk('salah'), { authorization: 'Basic ???' }]) {
    const r = await mf.dispatchFetch(`${A}/periksa`, { headers });
    assert.equal(r.status, 401);
    assert.doesNotMatch(await r.text(), /Halo/);
  }
  assert.equal((await putuskan('setuju', id, { sandi: 'salah' })).status, 401);
  assert.equal((await putuskan('setuju', id, { origin: 'https://situs.lain' })).status, 403);
  assert.deepEqual(await tampil(), []);
});

test('HTML di komentar menjadi tulisan biasa di halaman pemeriksaan', async () => {
  await kirim({ nama: '"><b>', pesan: '<script>alert(1)</script>' });
  const html = await (await mf.dispatchFetch(`${A}/periksa`, { headers: masuk(SANDI) })).text();
  assert.doesNotMatch(html, /<script|<b>/);
  assert.match(html, /&#60;script&#62;/);
});

test('pemberitahuan tidak memuat nama dan pesan, dan kegagalannya tidak menggagalkan kiriman', async () => {
  telegram = 500;
  assert.equal((await kirim({ nama: 'RahasiaNama', pesan: 'RahasiaPesan' })).status, 201);
  assert.equal(kabar.length, 1);
  assert.match(kabar[0].text, /https:\/\/buku\.contoh\/periksa$/);
  assert.doesNotMatch(JSON.stringify(kabar), /Rahasia/);
  assert.equal((await semua()).length, 1);
});

test('antrean berhenti di 200 komentar yang menunggu', async () => {
  await db.exec("WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 199) INSERT INTO komentar (nama, pesan) SELECT 'a', 'b' FROM n");
  assert.equal((await kirim()).status, 201);
  assert.equal((await kirim()).status, 503);
  assert.equal((await semua()).length, 200);
});
