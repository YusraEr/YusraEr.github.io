// Pita klise: silinder film yang digambar irisan demi irisan ke canvas 2D. Negatif di mana-mana,
// positif di tengah dan di bawah kaca pembesar. Ditarik, dilempar, atau digeser dengan tombol.
import gsap from 'gsap';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import { bunyi } from './suara.js';

const LEBAR = 800, TINGGI = 500, SELA = 26, TEPI = 62; // piksel satu bingkai film
const IRIS = 36, JAUH = 1.7, TUNDUK = 0.25, MIRING = -0.13, BESAR = 1.5;

/** Satu potong film: lubang, tulisan tepi, dan gambarnya (negatif atau positif). */
function potongan(gambar, nama, nomor, negatif, skala) {
  const k = Object.assign(document.createElement('canvas'), { width: Math.round((LEBAR + SELA) * skala), height: Math.round((TINGGI + 2 * TEPI) * skala) }), g = k.getContext('2d');
  g.scale(k.width / (LEBAR + SELA), k.height / (TINGGI + 2 * TEPI));
  if (gambar) {
    g.drawImage(gambar, SELA / 2, TEPI, LEBAR, TINGGI);
    if (negatif) { // Safari belum punya ctx.filter; "difference" dengan putih = dibalik
      g.globalCompositeOperation = 'difference'; g.fillStyle = '#fff'; g.fillRect(SELA / 2, TEPI, LEBAR, TINGGI);
      g.globalCompositeOperation = 'multiply'; g.fillStyle = '#e58a50'; g.fillRect(SELA / 2, TEPI, LEBAR, TINGGI);
    }
  }
  g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#1c0c06'; g.fillRect(0, 0, LEBAR + SELA, TINGGI + 2 * TEPI);
  g.globalCompositeOperation = 'destination-out';
  const jarak = (LEBAR + SELA) / 20;
  for (let i = 0; i < 20; i++) for (const y of [10, TINGGI + TEPI + 28]) { g.beginPath(); g.roundRect(i * jarak + 10, y, 21, 24, 5); g.fill(); }
  g.globalCompositeOperation = 'source-over'; g.fillStyle = '#ffae57'; g.font = '600 17px Grotesk, sans-serif';
  g.fillText(`${nomor}A   ${nama.toUpperCase()}`, SELA / 2 + 4, TEPI - 8); g.fillText(`▸ ${nomor}A`, SELA / 2 + 4, TINGGI + TEPI + 20);
  return k;
}

export function siapkanKlise(akar, { tenang }) {
  const $ = (s) => akar.querySelector(s), kanvas = $(':scope > canvas'), g = kanvas.getContext('2d'), lup = $('.lup'), kaca = lup.firstElementChild, kg = kaca.getContext('2d');
  const daftar = [...akar.querySelectorAll('li')].map((li) => ({ src: li.dataset.src, nama: li.textContent, url: li.firstElementChild.href }));
  const n = daftar.length, judul = $('.klise-judul b'), tautan = $('.klise-judul a'), hitung = $('.klise-tombol i');
  const batal = new AbortController(), o = { signal: batal.signal }, s = { p: 0 }, bungkus = (i) => ((i % n) + n) % n;
  let film = [], w = 0, h = 0, t = 0, dpr = 1, ayun = 0, aktif = -1, tunjuk = null, kena = [], diminta = 0, hidup = true;
  akar.classList.add('hidup');

  /** Menggambar pita ke konteks c; lapis(i) memilih negatif atau positif. */
  function pita(c, catat) {
    const sudut = (2 * Math.PI) / n, R = (n * t * (LEBAR + SELA)) / (TINGGI + 2 * TEPI) / (2 * Math.PI), D = JAUH * R, f = D - R, batas = Math.acos(1 / JAUH), p = s.p + ayun;
    for (const depan of [false, true]) {
      const iris = depan ? IRIS : 10;
      for (let i = Math.floor(p - n / 2); i < p + n / 2; i++) {
        const potong = film[bungkus(i)];
        if (!potong) continue;
        const dekat = 1 - Math.min(1, Math.max(0, (Math.abs(i - p) - 0.25) / 0.35)); // 1 tepat di tengah
        for (let k = 0; k < iris; k++) {
          const a = (i - p - 0.5 + k / iris) * sudut, b = a + sudut / iris, m = (a + b) / 2;
          if (Math.abs(m) < batas !== depan || Math.abs(m) > Math.PI) continue;
          const skala = f / (D - R * Math.cos(m)), x = (v) => (R * Math.sin(v) * f) / (D - R * Math.cos(v));
          const x0 = x(a), x1 = x(b), tinggi = t * skala, y = -(R - R * Math.cos(m)) * TUNDUK * skala - tinggi / 2;
          const gambar = (lembar, buram) => { c.globalAlpha = buram; const lw = lembar.width / iris, lx = Math.abs(x1 - x0), tindih = Math.min(1.5 / lx, 1); c.drawImage(lembar, k * lw, 0, Math.min(lw * (1 + tindih), lembar.width - k * lw), lembar.height, Math.min(x0, x1), y, lx * (k === iris - 1 ? 1 : 1 + tindih), tinggi); }; // irisan saling menindih supaya sambungannya tidak tampak
          if (catat) { if (!depan || dekat < 1) gambar(potong.negatif, 1); if (depan && dekat > 0) gambar(potong.positif, dekat); } else gambar(potong.positif, 1);
          if (catat && depan) { const e = (kena[bungkus(i)] ??= [Infinity, -Infinity]); e[0] = Math.min(e[0], x0); e[1] = Math.max(e[1], x1); }
        }
      }
      c.globalAlpha = 1;
      if (catat && !depan) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#160803b8'; c.fillRect(-w, -h, 2 * w, 2 * h); c.globalCompositeOperation = 'source-over'; }
    }
  }
  function gambar() {
    diminta = 0;
    if (!w) return;
    kena = [];
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, kanvas.width, kanvas.height);
    const letak = (c) => { c.translate(w / 2, h * 0.56); c.rotate(MIRING + ayun * 0.35); };
    g.scale(dpr, dpr); letak(g); pita(g, true);
    const X = t * 1.9, gelap = g.createLinearGradient(-X, 0, X, 0); // tepi pita membelakangi cahaya
    gelap.addColorStop(0, '#120602e0'); gelap.addColorStop(0.3, '#12060200'); gelap.addColorStop(0.7, '#12060200'); gelap.addColorStop(1, '#120602e0');
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = gelap; g.fillRect(-w, -h, 2 * w, 2 * h); g.globalCompositeOperation = 'source-over';
    if (tunjuk) {
      const j = kaca.clientWidth / 2;
      kg.setTransform(dpr, 0, 0, dpr, 0, 0); kg.fillStyle = '#3a1608'; kg.fillRect(0, 0, 2 * j, 2 * j);
      kg.translate(j, j); kg.scale(BESAR, BESAR); kg.translate(-tunjuk.x, -tunjuk.y); letak(kg); pita(kg, false);
      lup.style.transform = `translate(${tunjuk.x}px, ${tunjuk.y}px)`;
    }
    const i = bungkus(Math.round(s.p));
    if (i !== aktif) { if (aktif >= 0) bunyi('film'); aktif = i; judul.textContent = daftar[i].nama; tautan.href = daftar[i].url; hitung.textContent = `${i + 1}A / ${n}`; }
  }
  const minta = () => { diminta ||= requestAnimationFrame(gambar); };

  const ukur = new ResizeObserver(() => {
    w = akar.clientWidth; h = kanvas.clientHeight; dpr = Math.min(2, devicePixelRatio);
    kanvas.width = w * dpr; kanvas.height = h * dpr; kaca.width = kaca.height = kaca.clientWidth * dpr;
    t = Math.min(h * 0.6, Math.max(w * 0.265, 210)); // tinggi pita di titik terdekat
    minta();
  });
  ukur.observe(kanvas);

  // gambarnya baru diambil saat bagian ini didekati
  const lihat = new IntersectionObserver(async ([e]) => {
    if (!e.isIntersecting) return;
    lihat.disconnect();
    await document.fonts.load('600 17px Grotesk');
    daftar.forEach(async (d, i) => {
      const im = Object.assign(new Image(), { src: d.src });
      await im.decode().catch(() => {});
      if (!hidup) return;
      const skala = Math.min(1, (t * dpr) / (TINGGI + 2 * TEPI)), ada = im.naturalWidth ? im : null;
      film[i] = { negatif: potongan(ada, d.nama, i + 1, true, skala), positif: potongan(ada, d.nama, i + 1, false, skala) };
      minta();
    });
  }, { rootMargin: '120% 0px' });
  lihat.observe(akar);

  /** Bingkai yang sedang di tengah menjadi gambar biasa, supaya bisa terbang ke halaman karyanya (src/halaman/pindah-skrip.js). */
  tautan.addEventListener('click', () => {
    akar.querySelector('[data-sampul]')?.remove(); const k = kena[aktif]; if (!k) return;
    const im = Object.assign(new Image(), { src: daftar[aktif].src, alt: '', className: 'bingkai-terpilih' }); im.dataset.sampul = daftar[aktif].url.match(/([^/]+)\/$/)[1];
    im.style.cssText = `left:${w / 2 + k[0]}px;width:${k[1] - k[0]}px;top:${h * 0.56 - (k[1] - k[0]) * 0.31}px;rotate:${MIRING}rad`; akar.append(im);
  }, o);
  window.addEventListener('pageshow', () => akar.querySelector('[data-sampul]')?.remove(), o);
  const ke = (p) => { gsap.killTweensOf(s); if (tenang) { s.p = p; minta(); } else gsap.to(s, { p, duration: 0.8, ease: 'power3.out', onUpdate: minta }); };
  const [mundur, maju] = akar.querySelectorAll('button');
  mundur.addEventListener('click', () => ke(Math.round(s.p) - 1), o);
  maju.addEventListener('click', () => ke(Math.round(s.p) + 1), o);
  // Selama terlihat, pita ikut berputar dengan gulir; setelah gulir berhenti ia menepi ke bingkai terdekat dan terus berayun.
  let atas = null, diam = 0;
  function hidupkan(detik, selang, langkah) {
    const r = akar.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) { atas = null; return; }
    const geser = atas === null ? 0 : gsap.utils.clamp(-1, 1, (atas - r.top) / innerHeight);
    atas = r.top;
    if (Math.abs(geser) > 0.0005) { if (!tarik) { gsap.killTweensOf(s); s.p += geser * 2.6; } diam = 0; } else diam += selang;
    if (diam > 260 && !tarik && Math.abs(s.p - Math.round(s.p)) > 0.001 && !gsap.isTweening(s)) ke(Math.round(s.p));
    ayun = 0.07 * Math.sin(detik * 0.8) + 0.03 * Math.sin(detik * 1.9);
    if (geser || langkah % 2) minta(); // ayunan cukup 30 gambar per detik
  }

  const [laju] = InertiaPlugin.track(s, 'p');
  let tarik = null, jauh = 0;
  if (!tenang) gsap.ticker.add(hidupkan);
  const dari = (e) => { const r = kanvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  kanvas.addEventListener('pointerdown', (e) => { if (e.button) return; gsap.killTweensOf(s); tarik = { x: e.clientX, p: s.p, id: e.pointerId }; jauh = 0; kanvas.setPointerCapture(e.pointerId); }, o);
  kanvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') { tunjuk = dari(e); akar.classList.add('diintip'); minta(); }
    if (tarik?.id !== e.pointerId) return;
    jauh = Math.max(jauh, Math.abs(e.clientX - tarik.x));
    s.p = tarik.p - (e.clientX - tarik.x) / (t * 1.32); minta();
  }, o);
  const lepas = (e) => {
    if (tarik?.id !== e.pointerId) return;
    tarik = null;
    if (jauh > 5 || e.type === 'pointercancel') {
      if (tenang) ke(Math.round(s.p)); else gsap.to(s, { inertia: { p: { velocity: laju.get('p'), end: Math.round } }, onUpdate: minta });
      return;
    }
    const x = dari(e).x - w / 2, i = kena.findIndex((k) => k && x >= k[0] && x <= k[1]);
    if (i < 0) return;
    if (i === aktif) tautan.click();
    else { let d = i - bungkus(Math.round(s.p)); if (d > n / 2) d -= n; if (d < -n / 2) d += n; ke(Math.round(s.p) + d); }
  };
  kanvas.addEventListener('pointerup', lepas, o);
  kanvas.addEventListener('pointercancel', lepas, o);
  kanvas.addEventListener('pointerleave', () => { tunjuk = null; akar.classList.remove('diintip'); }, o);

  return () => {
    hidup = false; batal.abort(); ukur.disconnect(); lihat.disconnect(); cancelAnimationFrame(diminta);
    gsap.ticker.remove(hidupkan); gsap.killTweensOf(s); InertiaPlugin.untrack(s); akar.classList.remove('hidup', 'diintip');
  };
}
