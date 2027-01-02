// npm run uji:situs -> memeriksa hasil `npm run build` (folder out) di Chrome. Memakai playwright-core milik render/.
import { gzipSync } from 'node:zlib';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { UNDUHAN } from '../src/sinematik/unduhan.js';

const akar = join(import.meta.dirname, '..'), out = join(akar, 'out');
const { chromium } = createRequire(join(akar, 'render/'))('playwright-core');
const lama = readFileSync(join(import.meta.dirname, 'url-lama.txt'), 'utf8').trim().split('\n');
const berkas = (jalur) => { const f = join(out, jalur); return existsSync(f) && statSync(f).isDirectory() ? join(f, 'index.html') : f; };
const tipe = { html: 'text/html', js: 'text/javascript', css: 'text/css', avif: 'image/avif', webp: 'image/webp', woff2: 'font/woff2', png: 'image/png', jpg: 'image/jpeg', ico: 'image/x-icon' };
let server, peramban, asal;
before(async () => {
  server = createServer((q, r) => {
    const f = berkas(decodeURIComponent(new URL(q.url, 'http://x').pathname)), ada = existsSync(f);
    r.writeHead(ada ? 200 : 404, { 'content-type': tipe[(ada ? f : 'x.html').split('.').pop()] ?? 'text/plain', 'cache-control': 'max-age=600' }); // sama seperti GitHub Pages
    createReadStream(ada ? f : join(out, '404.html')).pipe(r);
  }).listen(0, '127.0.0.1');
  await new Promise((s) => server.once('listening', s));
  asal = `http://127.0.0.1:${server.address().port}`;
  peramban = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }); // dunia 3D memerlukan GPU
});
after(async () => { await peramban.close(); server.close(); });
const petaSitus = () => [...readFileSync(join(out, 'sitemap.xml'), 'utf8').matchAll(/<loc>https:\/\/yusraer\.github\.io([^<]*)/g)].map((m) => m[1]);

test(`${lama.length} URL lama masih ada`, () => {
  assert.deepEqual(lama.filter((u) => !existsSync(berkas(u))), []);
});

test('semua tautan dan gambar di dalam situs ada', () => {
  const rusak = new Set();
  for (const u of petaSitus()) for (const [, t] of readFileSync(berkas(u), 'utf8').matchAll(/(?:href|src|srcSet)="(\/[^"#?]*)/g)) if (!existsSync(berkas(decodeURIComponent(t)))) rusak.add(`${u} -> ${t}`);
  assert.deepEqual([...rusak], []);
});

test('tiap halaman di peta situs bersih di lebar 360 px', async () => {
  const masalah = [], antre = petaSitus();
  await Promise.all(Array.from({ length: 4 }, async () => {
    const h = await peramban.newPage({ viewport: { width: 360, height: 740 }, reducedMotion: 'reduce' });
    let u;
    h.on('pageerror', (e) => masalah.push(`${u}: ${e.message}`));
    h.on('console', (m) => m.type() === 'error' && masalah.push(`${u}: ${m.text()}`));
    while ((u = antre.shift())) {
      await h.goto(asal + u);
      const lebih = await h.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (lebih > 0) masalah.push(`${u}: bergeser ${lebih} px`);
      if ((await h.locator('h1').count()) !== 1) masalah.push(`${u}: h1 tidak satu`);
    }
  }));
  assert.deepEqual(masalah, []);
});

test('saringan karya tercatat di URL dan mengikuti tombol kembali', async () => {
  const h = await peramban.newPage();
  await h.goto(`${asal}/work/`);
  await h.getByRole('link', { name: 'Desain grafis' }).first().click();
  assert.match(h.url(), /\?kategori=desain$/);
  assert.deepEqual(await h.locator('[data-kategori]').evaluateAll((s) => s.map((x) => x.hidden)), [true, false]);
  await h.goBack();
  assert.deepEqual(await h.locator('[data-kategori]').evaluateAll((s) => s.map((x) => x.hidden)), [false, false]);
  await h.goto(`${asal}/work/?kategori=data`);
  await h.waitForFunction(() => document.querySelector('[data-kategori=desain]').hidden);
});

test('tulisan: setiap tautan daftar isi menuju judul yang ada, dan titik merahnya mengikuti bacaan', async () => {
  const h = await peramban.newPage(); await h.goto(`${asal}/blog/`);
  const semua = await h.locator('.rak h3 a').evaluateAll((a) => a.map((x) => x.pathname));
  assert.equal(await h.locator('.sebaran a').count(), semua.length);
  await Promise.all(semua.map(async (u) => {
    const d = await (await fetch(asal + u)).text(), nav = d.match(/daftar-isi"[\s\S]*?<\/nav>/)[0];
    for (const [, id] of nav.matchAll(/href="#([^"]+)"/g)) assert.ok(d.includes(`id="${id}"`), `${u}: #${id}`);
  }));
  await h.goto(`${asal}/blog/evaluasi-klasifikasi/`);
  const kini = () => h.locator('.daftar-isi [aria-current]').textContent(), awal = await kini();
  await h.evaluate(() => document.querySelector('.isi h3:last-of-type').scrollIntoView()); await h.waitForTimeout(200);
  assert.notEqual(await kini(), awal);
  await h.close();
});

test('pindah bahasa membuka karya yang sama', async () => {
  const h = await peramban.newPage();
  await h.goto(`${asal}/work/sirath/`);
  await h.getByRole('link', { name: 'English' }).click();
  await h.waitForURL('**/en/work/sirath/');
  assert.equal(await h.locator('html').getAttribute('lang'), 'en');
});

for (const [nama, pilihan] of Object.entries({ laptop: { viewport: { width: 1280, height: 800 } }, ponsel: { viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true }, 'gerak minimal': { viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' } })) test(`foto (${nama}): terangkat tanpa kaca pembesar saat disentuh kursor, mendekat saat diklik, dan kembali lewat Esc, klik, atau tombol tutup`, async () => {
  const k = await peramban.newContext(pilihan), h = await k.newPage(), galat = []; h.on('pageerror', (e) => galat.push(e.message));
  for (const [url, sel] of [['/work/sirath/', '.pajangan .angkat >> nth=2'], ['/work/sirath/', '.kedalaman .angkat'], ['/work/buangkit/', '.angkat.media >> nth=0'], ['/gallery/', '.angkat >> nth=1'], ['/about/', '.angkat']]) {
    await h.goto(asal + url); const g = h.locator(sel), besar = h.locator('dialog.diangkat'); await g.scrollIntoViewIfNeeded(); await g.locator('img').evaluate((e) => e.decode()); await h.waitForTimeout(150);
    const rupa = () => g.evaluate((e) => getComputedStyle(e).transform + getComputedStyle(e.closest('figure') ?? e).transform), semula = await rupa(), kertas = !sel.includes('.media');
    if (!pilihan.hasTouch && kertas) { await g.hover(); await h.waitForTimeout(500); assert.equal(await rupa() === semula, !!pilihan.reducedMotion, `${url} ${sel}: kertasnya terangkat, kecuali pada gerak minimal`); }
    assert.equal(await h.locator('.kaca').count(), 0);
    for (const tutup of ['Escape', 'klik', 'tombol']) {
      await g.click(); await besar.waitFor(); await besar.evaluate((e) => Promise.all(e.getAnimations({ subtree: true }).map((x) => x.finished)));
      const a = await g.boundingBox(), b = await besar.locator('.cetak').boundingBox(), { width: w, height: t } = pilihan.viewport;
      assert.ok(b.width >= a.width * 0.95 && b.x >= 0 && b.y >= 0 && b.x + b.width <= w + 1 && b.y + b.height <= t + 1, `${url} ${w}: ${JSON.stringify(b)}`);
      assert.match(await besar.evaluate((e) => getComputedStyle(e).backgroundColor), /0\.9/, 'latarnya menggelap');
      if (tutup === 'Escape') await h.keyboard.press('Escape'); else if (tutup === 'klik') await h.mouse.click(w / 2, t / 2); else await besar.locator('button').click();
      await besar.waitFor({ state: 'detached' }); assert.ok(await g.evaluate((e) => e === document.activeElement && getComputedStyle(e).opacity === '1'));
    }
  }
  assert.deepEqual(galat, []); await k.close();
});

test('tanpa JavaScript beranda tetap memuat nama, karya, dan kontak', async () => {
  const k = await peramban.newContext({ javaScriptEnabled: false }), h = await k.newPage();
  await h.goto(asal);
  for (const t of ['Yusra Erlangga Putra', 'SpineX-YSR', 'yusraerlangg@gmail.com']) assert.ok((await h.locator('body').innerText()).includes(t) || (await h.locator('h1').textContent()).includes(t), t);
  await k.close();
});

// --- beranda
const beranda = async ({ pembuka = false, webgl = true, ...pilihan } = {}) => {
  const k = await peramban.newContext({ viewport: { width: 1280, height: 720 }, ...pilihan }), h = await k.newPage(), unduhan = [];
  if (!pembuka) await h.addInitScript(() => { const asli = DOMTokenList.prototype.add; DOMTokenList.prototype.add = function (...x) { return asli.call(this, ...x.filter((n) => n !== 'memuat')); }; });
  if (!webgl) await h.addInitScript(() => { const asli = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (jenis, ...x) { return /webgl/.test(jenis) ? null : asli.call(this, jenis, ...x); }; });
  // GitHub Pages mengirim teks dalam gzip
  h.on('response', async (r) => { const isi = await r.body().catch(() => Buffer.alloc(0)), teks = /text|javascript|json/.test(r.headers()['content-type']); unduhan.push([new URL(r.url()).pathname, (teks ? gzipSync(isi) : isi).length]); });
  return { h, k, unduhan, dunia: () => unduhan.filter(([u]) => /^\/3d\//.test(u)) };
};
const siap = (h) => h.waitForFunction(() => window.uji?.dunia && document.querySelector('.dunia.siap'));

test('tanpa dunia 3D, tampilan pertama paling banyak 1,5 MB', async () => {
  const { h, k, unduhan, dunia } = await beranda({ webgl: false });
  await h.goto(asal, { waitUntil: 'networkidle' }); await h.waitForTimeout(1000);
  const total = unduhan.reduce((n, [, b]) => n + b, 0);
  assert.ok(total <= 1.5e6, `${(total / 1e6).toFixed(2)} MB`);
  assert.equal(dunia().length, 0);
  assert.equal(await h.evaluate(() => document.documentElement.className), ''); // halaman bergambar diam, layar pembukanya tidak tertinggal
  await k.close();
});

test('gerak minimal: keenam adegan terbaca dan dunia 3D tidak diunduh', async () => {
  const { h, k, dunia } = await beranda({ reducedMotion: 'reduce' });
  await h.goto(asal, { waitUntil: 'networkidle' });
  assert.equal(dunia().length, 0);
  assert.deepEqual(await h.locator('.lapis').evaluateAll((s) => s.map((x) => x.id).filter(Boolean)), ['meja', 'temuan', 'data', 'desain', 'tulisan', 'kontak']);
  await k.close();
});

test('navigasi Kontak langsung menampilkan kontak, dan tombol kembali kembali ke meja', async () => {
  const { h, k } = await beranda();
  await h.goto(asal); await siap(h);
  await h.getByRole('link', { name: 'Kontak' }).click();
  const terlihat = (s) => h.waitForFunction((s) => getComputedStyle(document.querySelector(s)).opacity > 0.95, s);
  await terlihat('#kontak .teks-adegan');
  await h.goBack();
  await terlihat('.t1');
  await h.goto(`${asal}/en/#data`); await terlihat('#data .teks-adegan');
  await k.close();
});

test('Tab: setiap tautan terfokus terlihat dan tidak tertutup', async () => {
  const { h, k } = await beranda();
  await h.goto(asal); await siap(h); await h.waitForTimeout(1500);
  const jumlah = await h.locator('.beranda :is(a, button, [tabindex="0"], input, textarea)').evaluateAll((e) => e.filter((x) => x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden').length), masalah = [];
  for (let i = 0; i < jumlah; i++) {
    await h.keyboard.press('Tab'); await h.waitForTimeout(120);
    const x = await h.evaluate(() => {
      const a = document.activeElement, r = a.getBoundingClientRect(), t = a.closest('.teks-adegan');
      const atas = document.elementFromPoint(r.x + r.width / 2, r.y + Math.min(r.height / 2, 20));
      return { nama: a.textContent, buram: t ? +getComputedStyle(t).opacity : 1, kena: a === atas || a.contains(atas) };
    });
    if (x.buram < 0.95 || !x.kena) masalah.push(x);
  }
  assert.deepEqual(masalah, []);
  await k.close();
});

test('maju lalu mundur menampilkan adegan dan teks yang sama', async () => {
  const { h, k } = await beranda();
  await h.goto(asal); await siap(h);
  const di = async (p) => {
    await h.evaluate((p) => scrollTo({ top: p * (document.documentElement.scrollHeight - innerHeight), behavior: 'instant' }), p);
    // tunggu gerakan halus (scrub) benar-benar berhenti, bukan sekian milidetik
    await h.evaluate(() => new Promise((selesai) => {
      let lama, tenang = 0;
      const cek = () => {
        const kini = [window.uji.saat(), ...[...document.querySelectorAll('.teks-adegan')].map((e) => getComputedStyle(e).opacity)].join();
        tenang = kini === lama ? tenang + 1 : 0; lama = kini;
        tenang > 20 ? selesai() : requestAnimationFrame(cek);
      };
      setTimeout(cek, 200);
    }));
    return h.evaluate(() => [window.uji.adeganDi(window.uji.saat()).map((x) => (x.toFixed ? +x.toFixed(2) : x)), [...document.querySelectorAll('.teks-adegan')].map((e) => (+getComputedStyle(e).opacity).toFixed(2))]);
  };
  const p = [0.1, 0.3, 0.45, 0.62, 0.8, 1], maju = [], mundur = [];
  for (const x of p) maju.push(await di(x));
  for (const x of [...p].reverse()) mundur.unshift(await di(x));
  assert.deepEqual(mundur, maju);
  await k.close();
});

// --- adegan yang hidup
const lup = (h) => h.evaluate(() => window.uji.dunia.lup);

test('layar pembuka baru terbuka setelah semua adegan siap, dan gulirnya terkunci sampai saat itu', async () => {
  const { h, k, unduhan, dunia } = await beranda({ pembuka: true });
  let lepas; const tahan = new Promise((r) => { lepas = r; });
  await h.route('**/3d/kursi.glb', async (r) => { await tahan; await r.continue(); }); // benda terakhir, milik Ruangan
  await h.goto(asal); await siap(h); await h.waitForTimeout(800);
  await h.mouse.move(600, 300); await h.mouse.wheel(0, 400); await h.waitForTimeout(400);
  assert.deepEqual(await h.evaluate(() => [scrollY, !!document.querySelector('.pembuka.buka'), window.uji.dunia.ada('ruang')]), [0, false, false]);
  lepas();
  await h.locator('.pembuka').waitFor({ state: 'hidden', timeout: 15000 });
  assert.ok(await h.evaluate(() => window.uji.adegan.every((a) => !a.perlu || window.uji.dunia.ada(a.nama))));
  const jumlah = (x) => x.reduce((n, [, b]) => n + b, 0) / 1e6, semua = jumlah(unduhan);
  console.log(`# sampai terbuka: ${semua.toFixed(2)} MB, benda 3D ${jumlah(dunia()).toFixed(2)} MB, kode ${jumlah(unduhan.filter(([u]) => /\.js$/.test(u))).toFixed(2)} MB`);
  assert.ok(semua <= 8, `${semua} MB`);
  const dipakai = new Set(unduhan.map(([u]) => new URL(u, asal).pathname).filter((u) => /^\/(3d|images\/karya)\//.test(u)));
  assert.deepEqual([...dipakai].filter((u) => !UNDUHAN.includes(u)), [], 'daftar di src/sinematik/unduhan.js kurang');
  for (const u of UNDUHAN) assert.ok(existsSync(join(out, u)), `${u} tidak ada`);
  await k.close();
});

test('kaca pembesar bisa dipindah, tinggal di tempatnya, dan kembali ke jalurnya saat digulir', async () => {
  const { h, k } = await beranda();
  await h.goto(asal); await siap(h); await h.waitForTimeout(800);
  const semula = await lup(h);
  await h.mouse.move(640, 300, { steps: 4 }); await h.mouse.down(); await h.mouse.move(420, 420, { steps: 10 }); await h.mouse.up(); await h.waitForTimeout(700);
  const pindah = await lup(h);
  assert.ok(semula[0] - pindah[0] > 1.2, `${semula} -> ${pindah}`);
  await h.evaluate(() => window.uji.keWaktu(4)); await h.waitForTimeout(900); await h.evaluate(() => window.uji.keWaktu(0)); await h.waitForTimeout(1200);
  assert.ok(Math.abs((await lup(h))[0] - semula[0]) < 0.3);
  await k.close();
});

test('tautan di kertas nama tetap menempel saat kamera mengikuti kursor, dan bisa diklik', async () => {
  const { h, k } = await beranda();
  await h.goto(asal); await siap(h);
  const a = h.locator('.kertas a').nth(2), letak = async (x) => { await h.mouse.move(x, 690, { steps: 4 }); await h.waitForTimeout(1300); return (await a.boundingBox()).x; };
  const kiri = await letak(20), kanan = await letak(1260);
  assert.ok(Math.abs(kiri - kanan) > 2, `tautan tidak ikut bergeser: ${kiri}, ${kanan}`);
  await a.click(); await h.waitForFunction(() => location.hash === '#tulisan');
  await k.close();
});

test('sentuhan: usapan tegak di atas lensa menggulir, usapan datar memindahkan lensa', async () => {
  const { h, k } = await beranda({ viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  await h.goto(asal); await siap(h); await h.waitForTimeout(800);
  const c = await k.newCDPSession(h), semula = await lup(h), di = { x: 200, y: 350 };
  const usap = async (dx, dy) => {
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [di] });
    for (let i = 1; i <= 12; i++) { await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: di.x + (dx * i) / 12, y: di.y + (dy * i) / 12 }] }); await h.waitForTimeout(16); }
    const saat = await lup(h); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await h.waitForTimeout(500);
    return saat;
  };
  const saat = await usap(-110, 0);
  assert.ok(semula[0] - saat[0] > 0.8, `lensa tidak ikut: ${semula} -> ${saat}`);
  assert.equal(await h.evaluate(() => scrollY), 0);
  await usap(0, -200);
  assert.ok((await h.evaluate(() => scrollY)) > 100, 'gulir tertahan');
  await k.close();
});

const ke = (h, nama, u) => h.evaluate(([nama, u]) => { const a = window.uji.adegan.find((x) => x.nama === nama); window.uji.keWaktu(a.saat + u * a.panjang + (u === 1 ? a.jeda : 0)); }, [nama, u]);

test('Data, Desain, Ruangan, dan Malam digambar langsung dan terus bergerak saat halaman diam', async () => {
  const { h, k } = await beranda();
  await h.goto(asal); await siap(h);
  for (const [nama, u] of [['data', 0.45], ['desain', 0.2], ['ruang', 0.7], ['malam', 1]]) {
    await ke(h, nama, u);
    await h.waitForFunction((nama) => window.uji.dunia.ada(nama), nama); await h.waitForTimeout(700);
    const a = await h.screenshot(); await h.waitForTimeout(900);
    assert.notDeepEqual(a, await h.screenshot(), `${nama} diam`);
  }
  await k.close();
});

test('titik merah mendarat sebagai tanda titik di surat, dan lensa di sana bisa dipindah', async () => {
  const { h, k } = await beranda();
  await h.goto(asal); await siap(h);
  const bola = () => h.evaluate(() => window.uji.dunia.bola);
  await ke(h, 'malam', 0.4); await h.waitForFunction(() => window.uji.dunia.ada('malam')); await h.waitForTimeout(700);
  const datang = await bola();
  await ke(h, 'malam', 1); await h.waitForTimeout(2500);
  const tiba = await bola();
  assert.ok(tiba[1] < 0.2, 'titik tidak mendarat'); assert.ok(datang[2] - tiba[2] > 2, `titik tidak datang dari depan meja: ${datang} -> ${tiba}`);
  const semula = await lup(h); // lensanya ada di kanan tengah layar 1280 x 720
  await h.mouse.move(1030, 330, { steps: 4 }); await h.mouse.down(); await h.mouse.move(880, 360, { steps: 10 }); await h.mouse.up(); await h.waitForTimeout(600);
  assert.ok(semula[0] - (await lup(h))[0] > 0.8, `${semula} -> ${await lup(h)}`);
  await k.close();
});

test('kaca pembesar tidak menembus benda apa pun di sepanjang halaman', async () => {
  const { h, k } = await beranda();
  await h.goto(asal); await siap(h); await h.waitForFunction(() => window.uji.dunia.ada('malam'));
  // melewati cangkir, papan pasak, lalu meja di Ruangan: tempat-tempat yang bendanya lebih tinggi dari lensa
  for (const [nama, u] of [['meja', 0.3], ['meja', 0.45], ['jatuh', 0.1], ['jatuh', 0.3], ['jatuh', 0.88], ['alih', 0.2], ['malam', 0], ['malam', 1]]) {
    await ke(h, nama, u); await h.waitForTimeout(450);
    assert.deepEqual(await h.evaluate(() => window.uji.dunia.tembus), [], `${nama} ${u}`);
  }
  await k.close();
});

test('pensil dan pulpen bereaksi tepat saat disentuh, meja kosong di sampingnya tidak', async () => {
  const { h, k } = await beranda();
  await h.goto(asal); await siap(h); await h.waitForTimeout(600);
  const angkat = () => h.evaluate(() => Math.max(...window.uji.dunia.usik.map((b) => b.angkat)));
  const arah = async (x, y) => { await h.mouse.move(20, 400); await h.waitForTimeout(900); await h.mouse.move(x, y, { steps: 3 }); await h.waitForTimeout(350); return angkat(); };
  await h.mouse.move(20, 400); await h.waitForTimeout(900);
  const pensil = await arah(778, 685), kosong = await arah(778, 712); // pensil biru di bawah kertas nama pada layar 1280 x 720
  assert.ok(pensil > 0.05, `pensil diam: ${pensil}`); assert.ok(kosong < 0.02, `meja kosong bereaksi: ${kosong}`);
  await k.close();
});

test('lompatan: satu titik merah dari grafik sampai pasak, selalu terlihat', async () => {
  const { h, k } = await beranda();
  await h.goto(asal); await siap(h); await h.waitForFunction(() => window.uji.dunia.ada('data'));
  let lalu = null;
  for (let u = 0; u <= 0.8; u += 0.05) {
    await ke(h, 'jatuh', u); await h.waitForTimeout(150);
    const [x, y, tampak] = await h.evaluate(() => [...window.uji.dunia.layar(window.uji.dunia.bola), window.uji.dunia.bolaTampak]);
    assert.ok(tampak, `u=${u.toFixed(2)}: bola hilang`);
    assert.ok(x > 0.05 && x < 0.95 && y > 0.1 && y < 0.95, `u=${u.toFixed(2)}: bola di ${x.toFixed(2)}, ${y.toFixed(2)}`);
    if (lalu) assert.ok(Math.hypot(x - lalu[0], y - lalu[1]) < 0.3, `u=${u.toFixed(2)}: melompat`);
    lalu = [x, y];
  }
  await k.close();
});

test('benda 3D gagal diunduh atau GPU mati di tengah jalan: halaman kembali ke gambar diam', async () => {
  const a = await beranda({ pembuka: true });
  await a.h.route('**/3d/cangkir.glb', (r) => r.abort());
  await a.h.goto(asal); await a.h.waitForFunction(() => document.documentElement.className === '');
  assert.ok(await a.h.locator('#meja img').isVisible()); assert.equal(await a.h.locator('.dunia').count(), 0);
  await a.k.close();
  const b = await beranda();
  await b.h.addInitScript(() => Object.defineProperty(navigator, 'gpu', { value: undefined }));
  await b.h.goto(asal); await siap(b.h);
  await b.h.evaluate(() => document.querySelector('.dunia').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
  await b.h.waitForFunction(() => !document.querySelector('.dunia') && document.documentElement.className === '');
  assert.ok(await b.h.locator('#meja img').isVisible());
  await b.k.close();
});

// --- lembar kertas: permainan, pengalaman, sertifikat
test('permainan: lensa yang ditahan di atas titik aneh langsung menemukannya, dan bisa menyerah', async () => {
  const { h, k } = await beranda({ reducedMotion: 'reduce' });
  await h.goto(asal);
  const kertas = h.getByRole('application'), hasil = h.locator('.hasil p'), isi = () => hasil.textContent();
  await kertas.focus();
  for (let i = 0; i < 60; i++) await h.keyboard.press('ArrowLeft');
  for (let i = 0; i < 40; i++) await h.keyboard.press('ArrowUp');
  // disapu seperti mesin jahit sampai tandanya menyebut titiknya ada di bawah lensa, lalu diam
  let kena = false;
  for (let b = 0; b < 24 && !kena; b++) {
    for (let i = 0; i < 60 && !kena; i++) { await h.keyboard.press(b % 2 ? 'ArrowLeft' : 'ArrowRight'); kena = /Itu dia|Ketemu/.test(await isi()); }
    if (!kena) { await h.keyboard.press('ArrowDown'); await h.keyboard.press('ArrowDown'); }
  }
  assert.ok(kena); await h.waitForTimeout(900);
  assert.match(await isi(), /Ketemu dalam \d+ detik/);
  await h.getByRole('button', { name: 'Cari lagi' }).click();
  assert.equal(await isi(), '');
  await h.getByRole('button', { name: 'Tunjukkan saja' }).click();
  assert.match(await isi(), /Tidak apa-apa/);
  await k.close();
});

test('lampu: padam dan menyala lewat tombol maupun lampunya sendiri', async () => {
  const { h, k } = await beranda();
  await h.goto(`${asal}/#kontak`); await siap(h);
  const tombol = h.locator('.saklar');
  await tombol.click(); assert.equal(await tombol.textContent(), 'Nyalakan lagi');
  await tombol.focus(); await h.keyboard.press('Enter'); assert.equal(await tombol.textContent(), 'Matikan lampunya');
  await h.evaluate(() => { const a = window.uji.adegan.find((x) => x.nama === 'ruang'); window.uji.keWaktu(a.saat + 0.72 * a.panjang); }); await h.waitForTimeout(700);
  let kena = false;
  for (let y = 300; y < 620 && !kena; y += 20) for (let x = 300; x < 900 && !kena; x += 20) { await h.mouse.move(x, y); kena = await h.evaluate(() => document.querySelector('.panggung').dataset.kursor === 'lampu'); if (kena) { await h.mouse.down(); await h.mouse.up(); } }
  assert.ok(kena, 'lampunya tidak ketemu'); assert.equal(await tombol.textContent(), 'Nyalakan lagi');
  await k.close();
});

test('kamar gelap: lampu padam di Malam membuka foto pribadi, yang baru diunduh saat itu, dan lampu menyala menutupnya', async () => {
  const { h, k, unduhan } = await beranda();
  await h.goto(`${asal}/#kontak`); await siap(h); await h.waitForTimeout(500);
  const gelap = () => h.evaluate(() => window.uji.dunia.gelap), foto = () => unduhan.filter(([u]) => u.includes('/images/gallery/')).length, tombol = h.locator('.saklar'), nama = h.locator('.isi-gelap button');
  assert.equal((await gelap()).masuk, 0); assert.equal(foto(), 0); assert.equal(await nama.first().isVisible(), false);
  await tombol.click(); await nama.first().waitFor({ state: 'visible' });
  await h.waitForFunction((n) => window.uji.dunia.gelap.jadi === n + 1, await nama.count(), { timeout: 20000 });
  assert.equal(foto(), await nama.count()); assert.equal(await h.locator('.isi-kontak').isVisible(), false);
  // talinya ditarik ke samping: fotonya bergeser, berhenti di ujungnya, dan tarikan itu tidak terhitung sebagai klik
  const { width: L, height: T } = h.viewportSize();
  for (let i = 0; i < 4; i++) { await h.mouse.move(L * 0.9, T * 0.3); await h.mouse.down(); await h.mouse.move(L * 0.4, T * 0.3, { steps: 8 }); await h.mouse.up(); await h.waitForTimeout(250); }
  await h.waitForTimeout(1500); const { tali: [tali], dipilih } = await gelap();
  assert.ok(tali.batas < -5 && Math.abs(tali.geser - tali.batas) < 0.3, `talinya berhenti di ${tali.geser}, ujungnya ${tali.batas}`); assert.equal(dipilih, -1);
  await nama.nth(1).focus(); await h.keyboard.press('Enter'); assert.equal((await gelap()).dipilih, 1); assert.equal(await nama.nth(1).getAttribute('aria-pressed'), 'true');
  await h.keyboard.press('Escape'); assert.equal((await gelap()).dipilih, -1);
  await tombol.click(); await h.waitForFunction(() => window.uji.dunia.gelap.masuk === 0, null, { timeout: 8000 }); assert.ok(await h.locator('.isi-kontak').isVisible());
  await k.close();
});

test('mata berkedip berkala di tiap adegan tanpa menutup penuh, dan berhenti sebelum buku tamu', async () => {
  const { h, k } = await beranda();
  await h.goto(`${asal}/#kontak`); await siap(h);
  const amati = (detik) => h.evaluate((d) => new Promise((r) => { const n = []; const t = setInterval(() => n.push(window.uji.dunia.fokus.nilai.kelopak), 40); setTimeout(() => { clearInterval(t); r({ puncak: Math.max(...n), kali: n.filter((v, i) => v > 0.15 && n[i - 1] <= 0.15).length }); }, d * 1000); }), detik);
  const malam = await amati(13);
  assert.ok(malam.kali >= 1 && malam.puncak > 0.45 && malam.puncak < 0.7, JSON.stringify(malam));
  await h.evaluate(() => scrollTo(0, 0)); await h.waitForTimeout(1500); const meja = await amati(11); assert.ok(meja.kali >= 1 && meja.puncak < 0.7, JSON.stringify(meja));
  await h.evaluate(() => scrollTo(0, document.querySelector('#buku-tamu').offsetTop)); await h.waitForTimeout(1500); assert.ok((await amati(1)).puncak < 0.01);
  await k.close();
});

test('tepi yang buram tetap tergambar di tiap adegan, bukan hitam', async () => {
  const sharp = createRequire(join(akar, 'package.json'))('sharp');
  const { h, k } = await beranda();
  await h.addInitScript(() => { localStorage.pengaturan = JSON.stringify({ blur: 1, kedip: false, redup: false, kualitas: 'hemat' }); });
  await h.goto(asal); await siap(h);
  const terang = async () => (await sharp(await h.screenshot()).greyscale().stats()).channels[0].mean;
  for (const [nama, u] of [['meja', 0.5], ['jatuh', 0.45], ['alih', 0.5], ['desain', 0.4], ['ruang', 0.45], ['malam', 1]]) {
    await h.evaluate(([n, u]) => { const a = window.uji.adegan.find((x) => x.nama === n); window.uji.keWaktu(a.saat + u * a.panjang); }, [nama, u]); await h.waitForTimeout(1500);
    const dengan = await terang(); await h.evaluate(() => { window.uji.dunia.fokus.nyala = false; }); await h.waitForTimeout(250);
    const tanpa = await terang(); await h.evaluate(() => { window.uji.dunia.fokus.nyala = true; });
    assert.ok(dengan / tanpa > 0.8 && dengan / tanpa < 1.25, `${nama}: ${dengan.toFixed(1)} dengan blur, ${tanpa.toFixed(1)} tanpa`);
  }
  await k.close();
});

test('pengaturan: bawaannya terpakai, perubahannya langsung berlaku, diingat, dan bisa dikembalikan', async () => {
  const { h, k } = await beranda();
  await h.goto(`${asal}/#kontak`); await siap(h); await h.waitForTimeout(1200);
  const blur = () => h.evaluate(() => window.uji.dunia.fokus.nilai.terpakai), roda = h.getByRole('button', { name: 'Pengaturan' }), geser = h.locator('.pengaturan [name=blur]'), kedip = h.locator('.pengaturan [name=kedip]');
  assert.ok(await blur() > 0.1, 'blur tepi aktif sejak awal'); assert.equal(await kedip.isVisible(), false);
  await roda.click(); assert.equal(await geser.inputValue(), '25'); assert.equal(await kedip.isChecked(), true);
  await geser.fill('0'); await kedip.uncheck(); await h.locator('.pengaturan select').selectOption('tajam'); await h.waitForTimeout(400);
  assert.equal(await blur(), 0);
  const puncak = await h.evaluate(() => new Promise((r) => { let m = 0; const t = setInterval(() => { m = Math.max(m, window.uji.dunia.fokus.nilai.kelopak); }, 40); setTimeout(() => { clearInterval(t); r(m); }, 9000); }));
  assert.ok(puncak < 0.01, `kelopak masih turun ${puncak}`);
  await h.keyboard.press('Escape'); await geser.waitFor({ state: 'hidden', timeout: 2000 });
  await h.reload(); await siap(h); await roda.click(); assert.equal(await geser.inputValue(), '0'); assert.equal(await kedip.isChecked(), false);
  await h.locator('.pengaturan [type=reset]').click(); await h.waitForTimeout(1200); assert.ok(await blur() > 0.1); assert.equal(await h.evaluate(() => localStorage.pengaturan), undefined);
  await k.close();
});

test('pindah halaman selalu beranimasi, gambar karya ikut terbang, dan gerak minimal langsung pindah', async () => {
  for (const reducedMotion of ['no-preference', 'reduce']) {
    const h = await peramban.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion }), galat = []; h.on('pageerror', (e) => galat.push(e.message));
    await h.addInitScript(() => addEventListener('pagereveal', (e) => { window.alih = e.viewTransition ? e.viewTransition.ready.then(() => document.getAnimations().map((a) => a.effect.pseudoElement).filter((x) => x?.startsWith('::view')), (x) => [x.message]) : Promise.resolve([]); }));
    await h.goto(`${asal}/work/`);
    for (const tautan of ['.desain.daftar a', '.lanjut a', 'nav a[href="/about/"]', 'nav a[href="/blog/"]', '.isi a[href^="/blog/"], main a[href^="/blog/"]', 'footer a[href="/gallery/"]', 'kembali']) {
      const lalu = h.url();
      if (tautan === 'kembali') await h.goBack(); else await h.locator(tautan).first().click();
      await h.waitForURL((u) => u.href !== lalu);
      const lapis = await h.evaluate(() => window.alih);
      if (reducedMotion === 'reduce') assert.deepEqual(lapis, [], tautan); else assert.ok(lapis.includes('::view-transition-new(root)'), `${tautan}: ${lapis}`);
      if (tautan === '.desain.daftar a' && lapis.length) assert.ok(lapis.includes('::view-transition-group(karya)'), `${lapis}`);
      await h.waitForTimeout(700);
    }
    assert.deepEqual(galat, []); await h.close();
  }
});

test('suara: nyala sejak awal, tidak mengunduh apa pun, dan pilihan mematikannya diingat', async () => {
  const { h, k } = await beranda({ reducedMotion: 'reduce' });
  await h.addInitScript(() => { window.konteks = 0; window.AudioContext = class extends AudioContext { constructor() { super(); window.konteks++; } }; });
  const unduh = []; h.on('request', (r) => { if (/\.(mp3|ogg|wav|m4a|webm)/.test(r.url())) unduh.push(r.url()); });
  await h.goto(asal);
  const tombol = h.locator('.suara'), nyala = () => tombol.getAttribute('aria-pressed');
  assert.equal(await nyala(), 'true'); assert.equal(await h.evaluate(() => window.konteks), 0, 'belum ada suara sebelum sentuhan pertama');
  await h.mouse.click(300, 300); assert.equal(await h.evaluate(() => window.konteks), 1);
  const buka = () => h.getByRole('button', { name: 'Pengaturan' }).click(); await buka();
  await tombol.click(); assert.equal(await nyala(), 'false');
  await h.reload(); await buka(); assert.equal(await nyala(), 'false'); await h.mouse.click(300, 300); assert.equal(await h.evaluate(() => window.konteks), 0, 'tetap diam setelah dimatikan');
  await buka(); await h.locator('.pengaturan').evaluate((f) => f.reset()); assert.equal(await nyala(), 'true', 'kembali ke bawaan'); assert.deepEqual(unduh, []);
  await k.close();
});

test('suara alam: baru diunduh setelah sentuhan pertama, berganti menurut adegan, dan bisa dimatikan', async () => {
  const { h, k } = await beranda();
  await h.addInitScript(() => { const asli = AudioBufferSourceNode.prototype.start; window.putaran = []; AudioBufferSourceNode.prototype.start = function (...a) { if (this.loopEnd) window.putaran.push([this.loopEnd, this.buffer.duration]); return asli.apply(this, a); }; });
  const unduh = []; h.on('request', (r) => { const m = /suara\/(\w+)\.mp3/.exec(r.url()); if (m) unduh.push(m[1]); });
  await h.goto(asal); await h.waitForSelector('canvas.siap', { state: 'attached' }); await h.waitForTimeout(600); assert.deepEqual(unduh, []);
  const sampai = async (n) => { for (let i = 0; i < 60 && !unduh.includes(n); i++) await h.waitForTimeout(100); assert.ok(unduh.includes(n), `${n}: ${unduh}`); };
  await h.keyboard.press('Shift'); await sampai('burung');
  await h.evaluate(() => scrollTo({ top: document.querySelector('.cerita').offsetHeight - innerHeight, behavior: 'instant' })); await sampai('jangkrik');
  await h.waitForTimeout(1500); await h.locator('.saklar').click(); await sampai('air'); await h.waitForTimeout(800);
  assert.deepEqual(unduh, ['burung', 'jangkrik', 'air']);
  for (const [akhir, panjang] of await h.evaluate(() => window.putaran)) assert.ok(akhir < panjang, `putaran ${akhir} melewati ujung berkas ${panjang}`);
  assert.equal(await h.evaluate(() => window.putaran.length), 3);
  await h.evaluate(() => { const g = document.querySelector('.pengaturan [name=alam]'); g.value = 0; g.dispatchEvent(new Event('input', { bubbles: true })); }); await h.waitForTimeout(300);
  await h.reload(); await h.waitForSelector('canvas.siap', { state: 'attached' }); unduh.length = 0; await h.keyboard.press('Shift'); await h.waitForTimeout(1000); assert.deepEqual(unduh, [], 'nol persen: tidak mengunduh apa pun');
  await k.close();
});

test('kedalaman: poster mengikuti kursor, juga saat didekatkan, mengikuti gulir di layar sentuh, dan diam pada gerak minimal', async () => {
  const h = await peramban.newPage({ viewport: { width: 1280, height: 800 } });
  await h.goto(`${asal}/work/sirath/`); await h.waitForSelector('canvas[data-siap]', { state: 'attached' });
  const isi = (sel) => h.locator(sel).first().evaluate((c) => c.toDataURL()), tenang = async (sel) => { let a = await isi(sel); for (;;) { await h.waitForTimeout(250); const b = await isi(sel); if (a === b) return b; a = b; } };
  const awal = await tenang('.kedalaman canvas'); await h.mouse.move(5, 5); assert.notEqual(await tenang('.kedalaman canvas'), awal, 'mengikuti kursor');
  const s = await peramban.newPage({ viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true }); await s.goto(`${asal}/work/sirath/`); await s.waitForSelector('.kedalaman canvas[data-siap]', { state: 'attached' });
  const isiS = () => s.locator('.kedalaman canvas').first().evaluate((c) => c.toDataURL()); await s.waitForTimeout(1200); const awalS = await isiS(); await s.evaluate(() => scrollBy({ top: 200, behavior: 'instant' })); await s.waitForTimeout(1000); assert.notEqual(await isiS(), awalS, 'mengikuti gulir di layar sentuh'); await s.close();
  await h.locator('.kedalaman .angkat').click(); await h.waitForSelector('.diangkat canvas[data-siap]', { state: 'attached' });
  const dekat = await tenang('.diangkat canvas'); await h.mouse.move(1270, 790); assert.notEqual(await tenang('.diangkat canvas'), dekat, 'mengikuti kursor saat didekatkan'); await h.close();
  const t = await peramban.newPage({ reducedMotion: 'reduce' }); await t.goto(`${asal}/work/sirath/`); await t.waitForTimeout(500);
  assert.equal(await t.locator('canvas[data-siap]').count(), 0); await t.close();
});

test('kursor khusus hanya untuk tetikus dan mati pada gerak minimal', async () => {
  const rupa = async (pilihan) => { const k = await peramban.newContext(pilihan), h = await k.newPage(); await h.goto(`${asal}/about/`); const c = await h.evaluate(() => [document.documentElement, document.querySelector('a.nama')].map((e) => getComputedStyle(e).cursor)); await k.close(); return c; };
  const [biasa, tautan] = await rupa({});
  assert.match(biasa, /kursor-titik/); assert.match(tautan, /kursor-lihat/);
  for (const c of [await rupa({ reducedMotion: 'reduce' }), await rupa({ hasTouch: true, isMobile: true })]) assert.ok(c.every((x) => !x.includes('kursor')));
});

test('lembar: tautan langsung sampai, kartu bisa digeser, dan kertas terangkat membuka ruangan', async () => {
  const { h, k } = await beranda();
  await h.goto(`${asal}/#pengalaman`);
  await siap(h);
  const kartu = h.locator('.kartu-nama li').first();
  await h.waitForFunction(() => { const y = document.querySelector('#pengalaman h2').getBoundingClientRect().top; return y > 0 && y < innerHeight / 2; });
  const a = await kartu.boundingBox();
  await h.mouse.move(a.x + 60, a.y + 90); await h.mouse.down(); await h.mouse.move(a.x + 260, a.y + 150, { steps: 8 }); await h.mouse.up();
  assert.ok((await kartu.boundingBox()).x > a.x + 100);
  await h.getByRole('link', { name: 'Kontak' }).click();
  await h.waitForFunction(() => document.querySelector('.lembar').getBoundingClientRect().bottom <= 0 && !document.querySelector('.terang'));
  await k.close();
});

test('posisi baca kembali sama: dari halaman karya, muat ulang, dan muat ulang di awal dengan # lama', async () => {
  const { h, k } = await beranda();
  const y = () => h.evaluate(() => Math.round(scrollY)), diam = () => h.waitForTimeout(700);
  await h.goto(asal); await siap(h);
  await h.evaluate(() => scrollTo({ top: innerHeight * 9.5, behavior: 'instant' })); await diam();
  const semula = await y();
  await h.getByRole('link', { name: 'Karya', exact: true }).click(); await h.waitForURL('**/work/');
  await h.goBack(); await siap(h); await diam();
  assert.ok(Math.abs((await y()) - semula) < 5, `kembali: ${await y()} bukan ${semula}`);
  await h.reload(); await siap(h); await diam();
  assert.ok(Math.abs((await y()) - semula) < 5, `muat ulang: ${await y()} bukan ${semula}`);
  await h.getByRole('link', { name: 'Kontak' }).click(); await diam();
  await h.getByRole('link', { name: 'Yusra', exact: true }).click(); await diam();
  assert.equal(await y(), 0);
  await h.reload(); await siap(h); await diam();
  assert.equal(await y(), 0);
  await k.close();
});

test('jendela yang mendapat fokus lagi tidak memindahkan posisi baca', async () => {
  const { h, k } = await beranda();
  await h.goto(asal); await siap(h);
  await h.getByRole('link', { name: 'Kontak' }).click(); await h.waitForTimeout(500);
  await h.evaluate(() => scrollTo({ top: innerHeight * 9.5, behavior: 'instant' })); await h.waitForTimeout(700);
  const semula = await h.evaluate(() => scrollY);
  await h.evaluate(() => { dispatchEvent(new Event('blur')); document.activeElement.dispatchEvent(new FocusEvent('focusin', { bubbles: true })); });
  await h.waitForTimeout(500);
  assert.equal(await h.evaluate(() => scrollY), semula);
  await k.close();
});

test('pita klise: tombol mengganti karya, tarikan tidak membuka halaman, tautannya benar', async () => {
  const { h, k } = await beranda();
  await h.goto(`${asal}/#klise`); await siap(h);
  await h.getByRole('button', { name: 'Karya berikutnya' }).scrollIntoViewIfNeeded(); await h.waitForTimeout(1200); // film ikut bergulir bersama halaman, jadi tunggu sampai berhenti
  const judul = h.locator('.klise-judul b'), pertama = await judul.textContent();
  await h.getByRole('button', { name: 'Karya berikutnya' }).click();
  await h.waitForFunction((p) => document.querySelector('.klise-judul b').textContent !== p, pertama);
  assert.match(await h.getByRole('link', { name: 'Lihat karyanya' }).getAttribute('href'), /\/work\/.+\/$/);
  await h.getByRole('button', { name: 'Karya sebelumnya' }).click();
  await h.waitForFunction((p) => document.querySelector('.klise-judul b').textContent === p, pertama);
  const b = await h.locator('.klise > canvas').boundingBox(), t = Math.min(b.y + b.height * 0.5, 680);
  await h.mouse.move(900, t); await h.mouse.down(); await h.mouse.move(300, t, { steps: 8 }); await h.mouse.up();
  await h.waitForFunction((p) => document.querySelector('.klise-judul b').textContent !== p, pertama);
  assert.equal(new URL(h.url()).pathname, '/');
  await k.close();
});

// --- buku tamu; layanannya ditiru, yang asli diuji di komentar/
const bukuAda = readFileSync(berkas('/'), 'utf8').includes('id="buku-tamu"') ? {} : { skip: 'alamat layanan belum diisi' };
const buku = async (jawab = { status: 201 }, pilihan) => {
  const { h, k } = await beranda(pilihan), diminta = [], terkirim = [], silang = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
  await k.route('https://challenges.cloudflare.com/**', (r) => { diminta.push('turnstile'); r.fulfill({ contentType: 'text/javascript', body: 'window.turnstile = { render: (e, o) => { setTimeout(() => o.callback("token-uji")); return "1"; }, remove() {} }' }); });
  await k.route('**/komentar', (r) => {
    if (r.request().method() === 'GET') { diminta.push('daftar'); return r.fulfill({ headers: silang, json: [{ nama: '<b>Tamu</b>', pesan: 'Baris satu\n<img src=x onerror=alert(1)>', waktu: '2027-01-02T10:00:00Z' }] }); }
    if (r.request().method() === 'POST') terkirim.push(r.request().postDataJSON());
    return r.fulfill({ headers: silang, ...(r.request().method() === 'POST' ? jawab : { status: 204 }) });
  });
  await h.goto(asal);
  if (pilihan?.javaScriptEnabled !== false) await siap(h);
  return { h, k, diminta, terkirim };
};

test('buku tamu: dimuat saat didekati, isi tampil sebagai teks, dan kiriman berhasil', bukuAda, async () => {
  const { h, k, diminta, terkirim } = await buku();
  await h.waitForTimeout(500);
  assert.deepEqual(diminta, []);
  await h.getByRole('link', { name: 'Kontak' }).click();
  await h.getByRole('link', { name: 'Tinggalkan komentar' }).click();
  await h.getByText('<b>Tamu</b>').waitFor();
  assert.equal(await h.locator('.buku li img, .buku li b b').count(), 0);
  assert.deepEqual(diminta, ['daftar']);
  await h.getByLabel('Nama').fill('Budi');
  await h.getByLabel('Pesan').fill('   ');
  await h.getByRole('button', { name: 'Kirim komentar' }).click();
  assert.equal(await h.getByLabel('Pesan').evaluate((e) => e.validationMessage), 'Bagian ini belum diisi.');
  await h.getByLabel('Pesan').fill('Bagus');
  await h.getByRole('button', { name: 'Kirim komentar' }).click();
  await h.locator('.buku').getByRole('status').getByText('sudah saya terima').waitFor();
  assert.deepEqual(terkirim, [{ nama: 'Budi', pesan: 'Bagus', token: 'token-uji' }]);
  assert.equal(await h.getByLabel('Pesan').inputValue(), '');
  await k.close();
});

test('buku tamu: kiriman gagal tidak menghapus tulisan dan menawarkan email', bukuAda, async () => {
  const { h, k } = await buku({ status: 503 });
  await h.getByLabel('Nama').fill('Budi');
  await h.getByLabel('Pesan').fill('Jangan hilang');
  await h.getByRole('button', { name: 'Kirim komentar' }).click();
  await h.locator('.buku').getByRole('status').getByRole('link', { name: /@/ }).waitFor();
  assert.equal(await h.getByLabel('Pesan').inputValue(), 'Jangan hilang');
  await k.close();
});

test('buku tamu tanpa JavaScript mengarahkan ke email', bukuAda, async () => {
  const { h, k } = await buku(undefined, { javaScriptEnabled: false });
  assert.equal(await h.locator('.buku form').count(), 0);
  assert.equal(await h.locator('.buku a[href^="mailto:"]').count(), 1);
  await k.close();
});

test('kedalaman: pajangan hanya menghidupkan poster yang terlihat, lalu melepas teksturnya', async () => {
  const h = await peramban.newPage({ viewport: { width: 1280, height: 800 } });
  await h.goto(`${asal}/work/richisam-chicken/`);
  const berpeta = h.locator('.pajangan .cetak:has(canvas)'), satu = berpeta.first();
  await satu.scrollIntoViewIfNeeded(); await satu.locator('canvas[data-siap]').waitFor({ state: 'attached' });
  const jumlah = await berpeta.count(); assert.ok(jumlah >= 6, `${jumlah} poster berpeta`); assert.ok(await h.locator('.pajangan canvas[data-siap]').count() < jumlah, 'poster di luar layar tidak ikut digambar');
  await h.evaluate(() => scrollTo(0, document.body.scrollHeight)); await h.waitForFunction(() => { const c = document.querySelector('.pajangan .cetak canvas'); return c.dataset.siap === undefined && c.width === 0; });
  await h.close();
});

test('foto terangkat: miring menurut kursor, atau gulir di layar sentuh, dan diam pada gerak minimal', async () => {
  for (const pilihan of [{ viewport: { width: 1280, height: 800 } }, { viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true }, { viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' }]) {
    const k = await peramban.newContext(pilihan), h = await k.newPage(); await h.goto(`${asal}/work/richisam-chicken/`); const f = h.locator('.pajangan .terangkat .cetak').first(); await f.scrollIntoViewIfNeeded(); await h.waitForTimeout(200);
    const miring = () => f.evaluate((e) => { const m = new DOMMatrix(getComputedStyle(e).transform); return Math.hypot(m.m13, m.m23); }), awal = await miring();
    if (pilihan.hasTouch) await h.evaluate(() => scrollBy({ top: 300, behavior: 'instant' })); else await h.mouse.move(pilihan.viewport.width - 5, 10);
    await h.waitForTimeout(700);
    if (pilihan.reducedMotion) assert.ok(await miring() < 0.005); else assert.notEqual(await miring(), awal, pilihan.hasTouch ? 'miring menurut gulir' : 'miring menurut kursor');
    assert.ok(await h.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'tidak melebar'); await k.close();
  }
});

test('rincian karya data memakai sisi kanan layar: judul di kiri, bacaan dan gambar sampai ke tepi kanan', async () => {
  const h = await peramban.newPage();
  for (const width of [1440, 840]) for (const s of ['spinex-ysr', 'kas-masjid-tpq', 'ticket', 'stroke-prediction']) {
    await h.setViewportSize({ width, height: 900 }); await h.goto(`${asal}/work/${s}/`);
    const [tengah, judul, isi, kanan, lebar] = await h.evaluate(() => { const k = (q) => document.querySelector(q).getBoundingClientRect(); return [innerWidth / 2, k('.isi > h2').right, k('.isi > h2 + *').left, Math.max(...[...document.querySelectorAll('.rinci > .media, .isi > *, .deret figure')].map((e) => e.getBoundingClientRect().right)), innerWidth]; });
    assert.ok(judul < isi && isi < tengah && kanan > lebar - 60 && kanan <= lebar, `${width} ${s}: ${[judul, isi, kanan]}`);
  }
  await h.close();
});

test('tulisan: daftar isi di kiri, tidak bertumpuk dengan kepala maupun teksnya', async () => {
  for (const width of [1440, 1080, 390]) {
    const h = await peramban.newPage({ viewport: { width, height: 900 } });
    for (const s of ['overfitting-underfitting', 'selenium', 'ml-irl']) {
      await h.goto(`${asal}/blog/${s}/`);
      const [kepala, daftar, isi] = await h.evaluate(() => ['.artikel > header', '.artikel .daftar-isi', '.artikel .isi'].map((q) => { const k = document.querySelector(q).getBoundingClientRect(); return { kiri: k.left, kanan: k.right, atas: k.top, bawah: k.bottom }; }));
      assert.ok(kepala.bawah <= daftar.atas && kepala.bawah <= isi.atas, `${width} ${s}: kepala menimpa isi`);
      assert.ok(width >= 1080 ? daftar.kanan <= isi.kiri && isi.kanan > width - 60 : daftar.bawah <= isi.atas, `${width} ${s}: ${JSON.stringify([daftar, isi])}`);
    }
    await h.close();
  }
});

test('papan desain berjarak dari tombol saringan di tiap pilihan', async () => {
  for (const width of [1440, 390]) {
    const h = await peramban.newPage({ viewport: { width, height: 900 } });
    for (const k of ['', '?kategori=data', '?kategori=desain']) {
      await h.goto(`${asal}/work/${k}`); await h.waitForTimeout(300);
      const jarak = await h.evaluate(() => [...document.querySelectorAll('.daftar')].find((e) => e.offsetHeight).getBoundingClientRect().top - document.querySelector('.saringan').getBoundingClientRect().bottom);
      assert.ok(jarak >= 40, `${width} ${k}: ${jarak} piksel`);
    }
    await h.close();
  }
});

test('sampul galeri desain tampil utuh, dan judul sebaris tetap sejajar', async () => {
  const h = await peramban.newPage({ viewport: { width: 1440, height: 900 } }); await h.goto(`${asal}/work/?kategori=desain`);
  for (const k of await h.locator('.desain.daftar li').all()) {
    const g = k.locator('.cetak > img'); await g.scrollIntoViewIfNeeded();
    const [tampil, asli, pas] = await g.evaluate(async (e) => { await e.decode(); return [e.clientWidth / e.clientHeight, e.naturalWidth / e.naturalHeight, getComputedStyle(e).objectFit]; });
    assert.ok(Math.abs(tampil - asli) < 0.02 && pas === 'fill', `${await g.getAttribute('src')} terpotong: ${tampil.toFixed(2)} dari ${asli.toFixed(2)}`);
  }
  const baris = await h.locator('.desain.daftar li').evaluateAll((a) => a.slice(0, 4).map((e) => Math.round(e.querySelector('h3').getBoundingClientRect().top)));
  assert.equal(new Set(baris).size, 1, `judul tidak sejajar: ${baris}`); await h.close();
});
