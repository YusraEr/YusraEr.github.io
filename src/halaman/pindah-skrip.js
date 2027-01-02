// Perpindahan antarhalaman: halaman baru naik seperti lembar kertas, dan gambar karya yang dibuka ikut membesar ke tempatnya di halaman itu.
// Peramban baru memakai View Transitions bawaannya; untuk yang belum punya, geraknya dibuat di bawah. Dijalankan sebelum halaman tergambar.
(() => {
  const akar = document.documentElement, tenang = matchMedia('(prefers-reduced-motion: reduce)');
  const slug = (url) => url && new URL(url, location.href).pathname.match(/\/work\/([^/]+)\/$/)?.[1];
  /** Gambar yang mewakili sebuah karya di halaman ini: kepala halamannya, bingkai klise yang dipilih, atau kartunya. */
  const sampul = (s) => s && document.querySelector(slug(location.href) === s ? '.kedalaman, .rinci > .media, .pajangan li' : `[data-sampul="${s}"], a[href$="/work/${s}/"] :is(.cetakan, .alas)`);
  const terlihat = (el) => { const k = el.getBoundingClientRect(); return k.width > 8 && k.bottom > 0 && k.top < innerHeight; };

  if ('onpagereveal' in window) {
    // transisi yang dibatalkan peramban (tabnya disembunyikan, pindah lagi) menolak janjinya; itu bukan galat
    for (const n of ['pageswap', 'pagereveal']) addEventListener(n, ({ viewTransition: v }) => { for (const j of [v?.ready, v?.finished, v?.updateCallbackDone]) j?.catch(() => {}); });
    const namai = (e, s) => { const el = sampul(s); if (!el) return; el.style.viewTransitionName = 'karya'; const lepas = () => { el.style.viewTransitionName = ''; }; e.viewTransition.finished.then(lepas, lepas); };
    addEventListener('pageswap', (e) => { if (!e.viewTransition) return; const s = slug(e.activation?.entry.url), el = sampul(s ?? slug(location.href)); if (el && terlihat(el)) namai(e, s ?? slug(location.href)); });
    addEventListener('pagereveal', (e) => {
      const a = window.navigation?.activation; if (!e.viewTransition || !a?.from) return;
      if (a.navigationType === 'traverse' && a.entry.index < a.from.index) e.viewTransition.types?.add('mundur');
      namai(e, slug(location.href) ?? slug(a.from.url));
    });
    return;
  }

  let kabar; try { kabar = JSON.parse(sessionStorage.pindah ?? 'null'); delete sessionStorage.pindah; } catch { /* penyimpanan diblokir: pindah tanpa gambar terbang */ }
  const masuk = () => { akar.classList.remove('pergi'); if (tenang.matches) return; akar.classList.add('tiba'); setTimeout(() => akar.classList.remove('tiba'), 600); };
  /** Salinan gambar yang terbang di atas halaman, di letak k = [kiri, atas, lebar, tinggi]. */
  const terbang = (src, [x, y, w, h]) => { const im = Object.assign(new Image(), { src, alt: '', className: 'terbang' }); im.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; akar.append(im); return im; };
  if (kabar || performance.getEntriesByType('navigation')[0]?.type === 'back_forward') masuk();
  if (kabar?.src && !tenang.matches) {
    const im = terbang(kabar.src, kabar.letak);
    addEventListener('DOMContentLoaded', async () => {
      const el = sampul(slug(location.href)), g = el?.querySelector('img') ?? el;
      await g?.decode?.().catch(() => {});
      const k = g?.getBoundingClientRect(), [x, y, w, h] = kabar.letak;
      if (k?.height > 8) await im.animate([{}, { left: `${k.left}px`, top: `${k.top}px`, width: `${k.width}px`, height: `${k.height}px` }], { duration: 480, easing: 'cubic-bezier(.3, 0, .15, 1)', fill: 'forwards' }).finished;
      else im.style.transformOrigin = `${w / 2}px ${h / 2}px`;
      await im.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }).finished; im.remove();
    });
  }
  addEventListener('pageshow', (e) => { if (!e.persisted) return; document.querySelectorAll('.terbang').forEach((x) => x.remove()); masuk(); });
  addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download') || a.origin !== location.origin || tenang.matches) return;
    if (a.pathname === location.pathname && a.search === location.search) return; // hanya pindah bagian
    e.preventDefault();
    if (akar.classList.contains('pergi')) return;
    const s = slug(a.href), el = sampul(s), g = el?.querySelector('img') ?? el, isi = {};
    if (g?.currentSrc && terlihat(g)) { const k = g.getBoundingClientRect(); isi.src = g.currentSrc; isi.letak = [k.left, k.top, k.width, k.height]; terbang(isi.src, isi.letak); }
    try { sessionStorage.pindah = JSON.stringify(isi); } catch { /* lihat di atas */ }
    akar.classList.add('pergi');
    setTimeout(() => { location.href = a.href; }, 240);
  });
})();
