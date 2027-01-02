// Buku tamu: GET dan POST /komentar untuk pengunjung, /periksa untuk pemilik.
const NAMA = 60, PESAN = 500, ANTREAN = 200;

const aman = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const sidik = (s) => crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
/** Sandi dibandingkan lewat sidiknya supaya lama pembandingan tidak membocorkan isinya. */
async function pemilik(req, env) {
  const [jenis, kode] = (req.headers.get('authorization') ?? '').split(' ');
  if (!env.SANDI || jenis !== 'Basic' || !kode) return false;
  let sandi;
  try { sandi = atob(kode).replace(/^[^:]*:/, ''); } catch { return false; }
  return crypto.subtle.timingSafeEqual(await sidik(sandi), await sidik(env.SANDI));
}

async function kabari(env, halaman) {
  const r = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_TOKEN}/sendMessage`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT, text: `Ada komentar baru di buku tamu.\n${halaman}` }),
  }).catch(() => null); // galatnya memuat alamat berisi token, jadi tidak dicatat
  if (!r?.ok) console.error('Pemberitahuan Telegram gagal', r?.status ?? 'tanpa jawaban');
}

async function terima(req, env, ctx) {
  const isi = await req.json().catch(() => null);
  const [nama, pesan] = [isi?.nama, isi?.pesan].map((x) => (typeof x === 'string' ? x.trim() : ''));
  if (!nama || !pesan || nama.length > NAMA || pesan.length > PESAN) return 400;
  const cek = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST', body: new URLSearchParams({ secret: env.TURNSTILE, response: String(isi.token ?? '') }),
  }).then((r) => r.json()).catch(() => null);
  if (!cek) return 503;
  if (!cek.success) return 403;
  const { meta } = await env.DB.prepare('INSERT INTO komentar (nama, pesan) SELECT ?, ? WHERE (SELECT COUNT(*) FROM komentar WHERE disetujui = 0) < ?').bind(nama, pesan, ANTREAN).run();
  if (!meta.changes) return 503;
  ctx.waitUntil(kabari(env, new URL('/periksa', req.url).href));
  return 201;
}

async function periksa(req, env) {
  if (!(await pemilik(req, env))) return new Response('Perlu kata sandi.', { status: 401, headers: { 'www-authenticate': 'Basic realm="Buku tamu", charset="UTF-8"' } });
  if (req.method === 'POST') {
    // peramban mengirim sandi secara otomatis, jadi formulir dari situs lain harus ditolak
    if (req.headers.get('origin') !== new URL(req.url).origin) return new Response('Ditolak.', { status: 403 });
    const f = await req.formData(), sql = { setuju: 'UPDATE komentar SET disetujui = 1 WHERE id = ?', hapus: 'DELETE FROM komentar WHERE id = ?' }[f.get('aksi')];
    if (!sql) return new Response('Aksi tidak dikenal.', { status: 400 });
    await env.DB.prepare(sql).bind(Number(f.get('id'))).run();
    return new Response(null, { status: 303, headers: { location: '/periksa' } });
  }
  const { results } = await env.DB.prepare('SELECT * FROM komentar ORDER BY id DESC').all();
  const daftar = (judul, isi) => `<h2>${judul} (${isi.length})</h2>${isi.map((k) => `<form method="post"><p>${aman(k.pesan)}</p><small>${aman(k.nama)}, ${k.waktu.slice(0, 10)}</small>
<input type="hidden" name="id" value="${k.id}">${k.disetujui ? '' : '<button name="aksi" value="setuju">Setujui</button>'}<button class="hapus" name="aksi" value="hapus">Hapus</button></form>`).join('') || '<p>Kosong.</p>'}`;
  return new Response(`<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>Periksa buku tamu</title><style>
body{max-width:40rem;margin:auto;padding:1.2rem;font:1.05rem/1.5 system-ui;color:#16191f;background:#f3eee3}form{margin:1rem 0;padding:1rem;background:#fffaf0;border:1px solid #16191f26}p{margin:0 0 .4rem;white-space:pre-wrap;overflow-wrap:anywhere}small{display:block;margin-bottom:.8rem;overflow-wrap:anywhere}
button{min-height:44px;margin-right:.6rem;padding:0 1.2rem;border:0;font:600 1rem system-ui;background:#16191f;color:#f3eee3}.hapus{background:none;color:#a5350f;border:1.5px solid}</style>
<h1>Buku tamu</h1>${daftar('Menunggu', results.filter((k) => !k.disetujui))}${daftar('Sudah tampil', results.filter((k) => k.disetujui))}</html>`, {
    headers: { 'content-type': 'text/html;charset=utf-8', 'cache-control': 'no-store', 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'" },
  });
}

export default {
  async fetch(req, env, ctx) {
    const { pathname } = new URL(req.url);
    if (pathname === '/periksa') return periksa(req, env);
    if (pathname !== '/komentar') return new Response(null, { status: 404 });
    const cors = { 'access-control-allow-origin': env.SITUS, 'access-control-allow-headers': 'content-type', vary: 'origin' };
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (req.method === 'POST') {
      if (req.headers.get('origin') !== env.SITUS) return new Response(null, { status: 403 });
      return new Response(null, { status: await terima(req, env, ctx), headers: cors });
    }
    // ponytail: hanya 50 terbaru; tambahkan halaman berikutnya kalau buku tamunya sampai sepanjang itu
    const { results } = await env.DB.prepare('SELECT nama, pesan, waktu FROM komentar WHERE disetujui = 1 ORDER BY id DESC LIMIT 50').all();
    return Response.json(results, { headers: { ...cors, 'cache-control': 'no-cache' } });
  },
};
