// Menggerakkan beranda: satu garis waktu GSAP mengikuti scroll dan memberi tahu dunia 3D adegan serta waktunya. Urutan adegan ada di urutan.js.
import gsap from 'gsap';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { siapkanKlise } from './klise.js';
import { BIDANG, NAMA, matriksNama } from './lintasan.js';
import { siapkanPembuka } from './pembuka.js';
import { siapkanPengaturan } from './pengaturan.js';
import { alam, bunyi, siapkanSuara } from './suara.js';
import { unduhAwal } from './unduhan.js';
import { ADEGAN } from './urutan.js';

const MASUK = 0.32, KELUAR = 0.28;

/** Menempelkan tautan ke kertas nama dengan kamera yang sama seperti gambarnya. */
function siapkanKertas(kertas, tegak) {
  kertas.style.cssText = `width:${NAMA.piksel[0]}px;height:${NAMA.piksel[1]}px`;
  document.fonts.load(`650 ${BIDANG.huruf}px Grotesk`).then(() => kertas.querySelectorAll('a').forEach((a, i) => {
    if (a.querySelector('svg')) return;
    const x = BIDANG.isi[i][1];
    a.style.cssText = `--x:${x}px;left:${x}px;top:${BIDANG.baris}px;font-size:${BIDANG.huruf}px`;
    const w = a.offsetWidth, h = a.offsetHeight;
    // garis bawah dan lingkaran digambar selebar kata, sedikit meleset seperti tangan
    a.insertAdjacentHTML('beforeend', `<svg aria-hidden="true">
      <path class="garis" pathLength="1" d="M-6 ${h + 4}C${w * 0.3} ${h - 8} ${w * 0.6} ${h + 10} ${w + 8} ${h - 4}"/>
      <path class="lingkar" pathLength="1" d="M${w * 0.7} -22C${w * 0.3} -38 -52 -18 -46 ${h * 0.55}C-40 ${h + 44} ${w * 0.4} ${h + 34} ${w * 0.66} ${h + 28}C${w + 36} ${h + 20} ${w + 62} ${h * 0.6} ${w + 42} ${h * 0.3}C${w + 20} -20 ${w * 0.75} -30 ${w * 0.45} -26"/></svg>`);
  }));
  return (waktu, bingkai, geser) => {
    const { clientWidth: w, clientHeight: h } = kertas.parentElement, rasio = tegak.matches ? 9 / 16 : 16 / 9;
    const tinggi = Math.max(h, w / rasio), lebar = tinggi * rasio; // ukuran gambar setelah object-fit: cover
    kertas.style.transform = `translate(${(w - lebar) * bingkai.x}px, ${(h - tinggi) * bingkai.y}px) matrix3d(${matriksNama(waktu, lebar, tinggi, tegak.matches, geser)})`;
  };
}

const bisaWebGL = () => !!document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });

export function mulai() {
  gsap.registerPlugin(ScrollTrigger, Draggable, InertiaPlugin);
  const $ = (s) => document.querySelector(s), tegak = matchMedia('(orientation: portrait)');
  const kertas = $('.kertas'), panggung = $('.panggung'), cerita = $('.cerita'), lembar = $('.lembar');
  // bagian gambar yang dipertahankan saat layar tidak seukuran gambar (0 = kiri/atas, 1 = kanan/bawah)
  const bingkai = { x: 0, y: 0 };
  let waktu = 0, dunia = null;
  const tempelKertas = siapkanKertas(kertas, tegak), tempel = () => tempelKertas(waktu, bingkai, dunia?.geser);
  const pengamat = new ResizeObserver(tempel);
  pengamat.observe(kertas.parentElement);

  const usai = new AbortController(); siapkanSuara($('.suara'), usai); const aturan = siapkanPengaturan($('.pengaturan'), usai); $('.roda').hidden = false;

  const mm = gsap.matchMedia();
  mm.add({ tenang: '(prefers-reduced-motion: reduce)', gerak: '(prefers-reduced-motion: no-preference)' }, ({ conditions }) => siapkanKlise($('.klise'), conditions));
  // kartu pengalaman bisa dipindah dengan tetikus; di layar sentuh tidak, supaya jari tetap bisa menggulir
  mm.add('(pointer: fine) and (min-width: 821px)', () => { Draggable.create('.kartu-nama li:not(.coretan)', { inertia: !matchMedia('(prefers-reduced-motion: reduce)').matches, bounds: '.lembar', edgeResistance: 0.8, zIndexBoost: true, onDragStart: () => bunyi('kertas', 0.6) }); });
  // Gerak minimal, hemat data, dan perangkat tanpa GPU yang cukup: HTML menampilkan gambar diam, dunia 3D tidak diunduh.
  if (navigator.connection?.saveData || !bisaWebGL()) siapkanPembuka($('.pembuka')).selesai();
  else mm.add({ tegak: '(prefers-reduced-motion: no-preference) and (orientation: portrait)', datar: '(prefers-reduced-motion: no-preference) and (orientation: landscape)' }, (konteks) => {
    const { conditions } = konteks; let saat = 0;
    // lembar kertas naik menutupi panggung, digulir habis, lalu terangkat bersamaan dengan awal adegan ruang
    document.documentElement.classList.add('bergerak');
    const layar = panggung.clientHeight, tinggiLembar = lembar.offsetHeight / layar;
    const adegan = ADEGAN.map((a) => { const s = { panjang: tinggiLembar, jeda: 0, ...a, saat }; saat += s.panjang + s.jeda; return s; });
    const total = saat, cari = (nama) => adegan.find((a) => a.nama === nama), naik = cari('lembar').saat;

    cerita.style.height = `${(total + 1) * 100}svh`;
    const tautan = [...kertas.querySelectorAll('a')], batal = new AbortController(), o = { signal: batal.signal }, pembuka = siapkanPembuka($('.pembuka'));
    const kanvas = Object.assign(document.createElement('canvas'), { className: 'dunia', ariaHidden: 'true' });
    $('#utama').before(kanvas);
    /** Adegan dan waktunya pada saat t di garis waktu. Ruangan menggantikan meja di balik lembar kertas. */
    function adeganDi(t) {
      let i = adegan.findLastIndex((a) => a.saat <= t);
      if (adegan[i].nama === 'lembar') i += t < naik + 1.05 ? -1 : 1;
      const a = adegan[i], [p, q] = a.rentang;
      return [a.nama, p + (q - p) * gsap.utils.clamp(0, 1, (t - a.saat) / a.panjang)];
    }
    /** Menyembunyikan coretan tautan yang berada di balik lensa [x, y, jari-jari]. Per tautan, karena menopengi seluruh kertas membuat gulir tersendat. */
    function lubangi(lensa) {
      for (const a of tautan) {
        const x = lensa ? lensa[0] - a.offsetLeft : 0, y = lensa ? lensa[1] - a.offsetTop : 0, r = lensa?.[2] ?? 0;
        const kena = r && x > -r - 90 && x < a.offsetWidth + r + 90 && y > -r - 90 && y < a.offsetHeight + r + 90;
        const topeng = kena ? `radial-gradient(circle at ${Math.round(x)}px ${Math.round(y)}px, #0000 ${Math.round(r)}px, #000 ${Math.round(r) + 4}px) no-clip` : '';
        if (a.topeng !== topeng) { a.topeng = topeng; a.style.mask = topeng; }
      }
    }
    // pindah ke halaman lain: titik merah di meja diserahkan ke titik di judul halaman itu
    window.addEventListener('pageswap', (e) => {
      if (!e.viewTransition || !dunia?.bolaTampak) return;
      const [x, y] = dunia.layar(dunia.bola), k = panggung.getBoundingClientRect();
      if (x < 0 || x > 1 || y < 0 || y > 1) return;
      panggung.append(Object.assign(document.createElement('i'), { className: 'titik', style: `position:absolute;z-index:9;width:1rem;height:1rem;margin:-.5rem;left:${x * k.width}px;top:${y * k.height}px` }));
    }, o);
    window.addEventListener('pageshow', () => panggung.querySelector(':scope > .titik')?.remove(), o);
    let tampil = false, langkah = 0, lampu = true;
    const tombolFoto = [...document.querySelectorAll('.isi-gelap button')], foto = tombolFoto.map((b) => ({ src: b.dataset.src, lebar: +b.dataset.lebar, tinggi: +b.dataset.tinggi }));
    // gambar di lembar kertas dan pita klise ikut ditunggu layar pembuka, supaya tidak ada yang baru muncul saat digulir
    const gambarLembar = Promise.all([...lembar.querySelectorAll('img[src]')].map((im) => { im.loading = 'eager'; return im.decode().catch(() => {}); }).concat([...document.querySelectorAll('.klise li')].map((li) => Object.assign(new Image(), { src: li.dataset.src }).decode().catch(() => {}))));
    function muat() {
      unduhAwal();
      import('./dunia').then(({ buatDunia }) => buatDunia(kanvas, { foto, aturan, tegak: conditions.tegak, awal: adeganDi(tl.time())[0], saatMuat: (p) => (p < 1 ? pembuka.maju(p) : Promise.all([gambarLembar, document.fonts.ready]).then(() => pembuka.maju(1))), saatGagal: gagal, saatPantul: (kuat) => bunyi('pantul', kuat) })).then((x) => {
        if (batal.signal.aborted) return x.hancurkan();
        dunia = window.uji.dunia = x;
      }).catch(gagal);
    }
    function gambar(detik) {
      const t = tl.time(), [nama, u] = adeganDi(t), ada = !!dunia?.ke(nama, u); // selama bendanya belum ada, gambar terakhir ditahan
      if (ada && !tampil) { tampil = true; kanvas.classList.add('siap'); }
      if (!ada) return;
      alam(!lampu && nama === 'malam' ? 'air' : cari(nama).alam(u), aturan.alam);
      panggung.classList.toggle('gelap', !lampu && nama === 'malam');
      if (!lampu && scrollY > tl.scrollTrigger.end + 0.3 * layar) aturLampu(true); // buku tamu melanjutkan meja yang terang
      if ((t > naik + 1 && t < naik + tinggiLembar) || scrollY > tl.scrollTrigger.end + layar) return; // tertutup kertas, atau sudah di buku tamu
      if (++langkah % 2 && !dunia.sibuk() && !tl.scrollTrigger.getTween()?.isActive()) return; // ayunan daun cukup 30 gambar per detik
      bingkai.diam = gsap.utils.clamp(0, 1, (scrollY - tl.scrollTrigger.end) / (0.12 * layar)); // latar buku tamu menyambung gambar ini tanpa pergeseran kamera
      bingkai.sambung = gsap.utils.clamp(0, 1, (scrollY - tl.scrollTrigger.end) / (0.3 * layar) + 1.1); // efek fokusnya sudah hilang sebelum buku tamu terlihat
      dunia.gambar(detik, panggung.clientWidth, panggung.clientHeight, bingkai);
      if (nama !== 'meja') return;
      waktu = u;
      if (u > 0.25) return;
      tempel();
      const tutup = Math.min(1, dunia.fokus.nilai.kelopak * 1.8); kertas.style.filter = tutup > 0.01 ? `opacity(${1 - tutup})` : ''; // garis bawah tautannya ikut gelap saat mata berkedip
      lubangi(dunia.tutup);
    }
    gsap.ticker.add(gambar);
    // lampu meja: lewat lampunya sendiri, atau tombol di bagian kontak
    const tombolLampu = $('.saklar');
    function aturLampu(x) { lampu = x; dunia?.lampu(x); tombolLampu.textContent = tombolLampu.dataset[x ? 'mati' : 'nyala']; bunyi('saklar'); }
    /** Foto di kamar gelap: lewat namanya, atau fotonya langsung. Esc mengembalikannya ke tali. */
    function pilihFoto(i) { dunia?.pilihFoto(i); const n = dunia?.gelap.dipilih; bunyi('kertas', 0.5); tombolFoto.forEach((b, j) => { b.ariaPressed = String(j === n); }); }
    tombolFoto.forEach((b, i) => b.addEventListener('click', () => pilihFoto(i), o));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && dunia?.gelap.dipilih >= 0) pilihFoto(-1); }, o);
    tombolLampu.addEventListener('click', () => aturLampu(!lampu), o);
    {
      const letak = (e) => { const k = panggung.getBoundingClientRect(); return [(e.clientX - k.left) / k.width, (e.clientY - k.top) / k.height]; };
      const lain = (e) => e.target.closest?.('a, button, .lembar, .aktif');
      const rupa = (apa) => { panggung.dataset.kursor = apa ?? ''; };
      let dibawa = false, awal = null, tergeser = 0; // tergeser: sejauh mana penunjuk bergerak ke samping sejak ditekan
      panggung.addEventListener('pointerdown', (e) => {
        if (!tampil || e.button || lain(e)) return;
        awal = e.clientX; tergeser = 0;
        const apa = dunia.ambil(...letak(e), e.pointerType !== 'mouse'); if (!apa) return;
        if (apa === 'foto') return; // lihat click di bawah
        if (apa === 'lampu') return aturLampu(!lampu);
        if (apa === 'tali') bunyi('kertas', 0.35);
        dibawa = apa === 'lup'; if (dibawa) bunyi('angkat');
        // sentuhan tidak ditahan: gulir tegak tetap milik peramban, yang lalu mengirim pointercancel
        if (e.pointerType === 'mouse') { e.preventDefault(); panggung.setPointerCapture(e.pointerId); }
        rupa('pegang');
      }, o);
      panggung.addEventListener('click', (e) => { if (dunia?.gelap.masuk > 0.8 && !lain(e) && Math.abs(tergeser) < 8) pilihFoto(letak(e)); }, o);
      window.addEventListener('pointermove', (e) => { if (awal !== null && Math.abs(e.clientX - awal) > Math.abs(tergeser)) tergeser = e.clientX - awal; if (tampil && (e.pointerType === 'mouse' || e.isPrimary)) { const apa = dunia.tunjuk(...letak(e)); rupa(e.pointerType === 'mouse' && !(apa !== 'pegang' && lain(e)) ? apa : null); } }, { ...o, passive: true });
      for (const n of ['pointerup', 'pointercancel']) window.addEventListener(n, (e) => {
        const d = dunia?.gelap.dipilih, ke = d - Math.sign(tergeser); if (n === 'pointerup' && awal !== null && d >= 0 && Math.abs(tergeser) > 40 && foto[ke]) pilihFoto(ke); // foto yang sedang dekat digeser ke tetangganya
        awal = null; dunia?.lepas(e.pointerType !== 'mouse'); rupa(null); if (dibawa) { dibawa = false; bunyi('taruh'); } }, o);
      document.documentElement.addEventListener('pointerleave', () => dunia?.pergi(), o);
    }

    const teks = [...document.querySelectorAll('.teks-adegan')].filter((el) => cari(el.dataset.adegan)).map((el) => {
      const a = cari(el.dataset.adegan), [awal, akhir] = a.rentang, di = (t) => Math.min(total, a.saat + ((t - awal) / (akhir - awal)) * a.panjang);
      return { el, masuk: di(+el.dataset.masuk), keluar: +el.dataset.keluar > 1 ? total + 1 : di(+el.dataset.keluar) };
    });
    // teks di lembar terisi tinta saat naik dari bawah layar; lembarnya digeser transform, jadi letaknya diukur sendiri
    const ungkap = [...lembar.querySelectorAll('.ungkap')];
    const isiTinta = () => { for (const el of ungkap) { const k = el.getBoundingClientRect(); if (k.top < layar * 1.2 && k.bottom > -layar * 0.2) el.style.setProperty('--u', gsap.utils.clamp(0, 1, (layar * 0.98 - k.top) / (layar * 0.34 + k.height)).toFixed(3)); } };
    let lalu = 0;
    const suaraKertas = (t) => { for (const s of [naik + 0.05, naik + tinggiLembar + 0.1]) if ((lalu < s) !== (t < s)) bunyi('kertas'); lalu = t; };
    const sorot = (t) => teks.forEach(({ el, masuk, keluar }) => el.classList.toggle('aktif', t >= masuk && t < keluar + KELUAR / 2));

    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.cerita', start: 'top top', end: 'bottom bottom', scrub: 0.6 },
      onUpdate() { sorot(tl.time()); suaraKertas(tl.time()); if (tl.time() > naik - 0.3 && tl.time() < naik + tinggiLembar + 1.3) isiTinta(); panggung.classList.toggle('terang', tl.time() > naik + 0.9 && tl.time() < naik + tinggiLembar + 0.9); } });

    for (const { el, masuk, keluar } of teks) {
      if (masuk > 0) tl.fromTo(el, { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: MASUK, ease: 'power2.out' }, masuk);
      if (keluar < total) tl.to(el, { opacity: 0, y: -28, duration: KELUAR, ease: 'power2.in' }, keluar);
    }
    const P = ADEGAN[0].panjang;
    // ponsel: nama utuh dulu, lalu ikut ke kanan bersama lensa; akhirnya ke tengah, tempat titik merah
    if (conditions.tegak) tl.to(bingkai, { x: 1, duration: 0.3 * P, ease: 'sine.inOut' }, 0.06 * P);
    tl.to(bingkai, { x: 0.5, y: 0.5, duration: 0.15 * P, ease: 'sine.inOut' }, 0.84 * P);
    tl.to(kertas, { autoAlpha: 0, duration: 0.03 * P }, 0.2 * P); // baris bidang sudah keluar layar
    tl.fromTo(lembar, { y: 0 }, { y: -(tinggiLembar + 1.3) * layar, duration: tinggiLembar + 1.3 }, naik); // 0,3 layar lagi supaya bayangan bawahnya ikut pergi
    tl.fromTo(lembar, { '--bayang': 0 }, { '--bayang': 1, duration: 0.25 }, naik); // sebelum naik, kertasnya menunggu tepat di bawah layar
    const ukur = new ResizeObserver(() => { if (Math.abs(lembar.offsetHeight / panggung.clientHeight - tinggiLembar) > 0.02) { simpan(); gsap.matchMediaRefresh(); } });
    ukur.observe(lembar);
    // benda hias di lembar bergeser lebih cepat atau lebih lambat daripada kertasnya
    for (const el of lembar.querySelectorAll('.hiasan')) { const jauh = +el.dataset.jauh * layar; tl.fromTo(el, { y: jauh }, { y: -jauh, duration: tinggiLembar + 1 }, naik); }
    tl.set({}, {}, total);

    // Tautan # dan fokus papan ketik melompat ke saat bagian itu terbaca.
    const st = tl.scrollTrigger;
    const keWaktu = (t, lewat = 0) => {
      window.scrollTo({ top: st.start + (t / total) * (st.end - st.start) + lewat, behavior: 'instant' });
      ScrollTrigger.update();
      st.getTween()?.progress(1);
    };
    const lompat = ({ masuk, keluar }) => keWaktu(Math.min(total, masuk ? Math.min(masuk + MASUK + 0.25, keluar) : 0));

    // Peramban memulihkan posisi sebelum panggung punya tinggi, jadi meleset. Posisi baca dicatat sendiri di tiap
    // entri riwayat, relatif terhadap adegannya supaya tetap benar bila ukuran layar berubah.
    history.scrollRestoration = 'manual';
    let tunda;
    const simpan = () => {
      clearTimeout(tunda);
      const t = gsap.utils.clamp(0, total, ((scrollY - st.start) / (st.end - st.start)) * total), a = adegan.findLast((x) => x.saat <= t);
      history.replaceState({ ...history.state, baca: { nama: a.nama, u: (t - a.saat) / (a.panjang + a.jeda), lewat: Math.max(0, scrollY - st.end) } }, '');
    };
    const pulihkan = ({ nama, u, lewat }) => { const a = cari(nama); keWaktu(a.saat + u * (a.panjang + a.jeda), lewat); };
    // elemen di lembar: digulir sampai berada di seperlima atas layar
    const diLembar = (el) => ({ el, masuk: naik + 0.8 + (el.getBoundingClientRect().top - lembar.getBoundingClientRect().top) / layar - MASUK - 0.25, keluar: total });
    const cariBagian = (hash) => { const b = hash.length > 1 && document.getElementById(hash.slice(1)); return b && (lembar.contains(b) ? diLembar(b) : teks.find(({ el }) => b.contains(el))); };
    document.addEventListener('click', (e) => {
      if (e.target.closest?.('a')) simpan();
      const a = e.target.closest?.('a[href^="#"]'), x = a && cariBagian(a.hash);
      if (!x) return;
      e.preventDefault();
      if (a.hash !== location.hash) history.pushState(null, '', a.hash);
      lompat(x);
      (x.el.matches('a, button, [tabindex]') ? x.el : x.el.querySelector('a, button, [tabindex]'))?.focus({ preventScroll: true });
    }, o);
    // Kembali dari tab atau situs lain memfokuskan ulang tautan terakhir; itu bukan perpindahan oleh pengunjung.
    // Firefox kadang tidak mengirim blur, atau memulihkan fokus lebih dari sekali, jadi fokus sesaat setelah kembali juga diabaikan.
    let ditinggal = null, tiba = -Infinity, pergi = false;
    const catat = () => { if (pergi) return; pergi = true; ditinggal = document.activeElement; simpan(); };
    const kembali = () => { tiba = performance.now(); if (!pergi) return; pergi = false; if (history.state?.baca) pulihkan(history.state.baca); };
    window.addEventListener('blur', () => { ditinggal = document.activeElement; }, o);
    window.addEventListener('focus', () => { tiba = performance.now(); }, o);
    window.addEventListener('pagehide', catat, o);
    window.addEventListener('pageshow', (e) => { if (e.persisted) kembali(); }, o);
    document.addEventListener('visibilitychange', () => (document.hidden ? catat() : kembali()), o);
    panggung.addEventListener('focusin', (e) => {
      const ulang = e.target === ditinggal || performance.now() - tiba < 600;
      ditinggal = null;
      if (ulang) return;
      if (lembar.contains(e.target)) { const k = e.target.getBoundingClientRect(); if (k.top < 60 || k.bottom > layar) lompat(diLembar(e.target)); return; }
      const x = teks.find(({ el }) => el.contains(e.target)); if (x && !x.el.classList.contains('aktif')) lompat(x);
    }, o);
    window.addEventListener('popstate', () => { const x = cariBagian(location.hash || '#meja'); if (history.state?.baca) pulihkan(history.state.baca); else if (x) lompat(x); }, o);
    sorot(0);
    const tujuan = cariBagian(location.hash);
    st.refresh(); // GSAP baru mengukur halaman sesaat lagi
    if (history.state?.baca) pulihkan(history.state.baca);
    else if (tujuan) lompat(tujuan);
    else if (location.hash === '#buku-tamu') $('#buku-tamu')?.scrollIntoView({ behavior: 'instant' }); // letaknya bergeser setelah panggung diberi tinggi
    window.addEventListener('scroll', () => { clearTimeout(tunda); tunda = setTimeout(simpan, 200); }, o); // dijeda: Safari membatasi replaceState
    window.uji = { teks, adegan, keWaktu, adeganDi, saat: () => tl.time(), dunia: null };
    muat();

    function berhenti() {
      if (batal.signal.aborted) return;
      batal.abort(); clearTimeout(tunda); gsap.ticker.remove(gambar); dunia?.hancurkan(); dunia = null; lubangi(); kanvas.remove(); pembuka.selesai(); ukur.disconnect();
      history.scrollRestoration = 'auto';
      waktu = bingkai.x = bingkai.y = 0; tempel();
      cerita.style.height = ''; for (const el of ungkap) el.style.removeProperty('--u');
      document.documentElement.classList.remove('bergerak');
    }
    /** GPU-nya gagal di tengah jalan: halaman kembali ke versi bergambar diam. */
    function gagal() { if (!batal.signal.aborted) konteks.revert(); }
    return berhenti;
  });
  return () => { usai.abort(); pengamat.disconnect(); mm.revert(); delete window.uji; };
}
