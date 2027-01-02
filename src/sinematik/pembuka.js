// Menggerakkan layar pembuka. Layar terbuka setelah semuanya siap. Bila tidak ada kemajuan sama sekali selama MACET detik (jaringannya putus), ia terbuka dengan yang sudah ada.
import gsap from 'gsap';

const MACET = 40, PALING_CEPAT = 1.1;

export function siapkanPembuka(el) {
  const akar = document.documentElement;
  if (!akar.classList.contains('memuat')) return { maju() {}, selesai() {} };
  const titik = [...el.querySelectorAll('circle:not(.aneh)')], aneh = el.querySelector('.aneh'), angka = el.querySelector('span');
  const s = { p: 0 }; let pernah = false;
  try { pernah = !!sessionStorage.dibuka; } catch { /* penyimpanan diblokir: dianggap kunjungan pertama */ }
  let usai = false; el.style.animation = 'none'; // penutup darurat di CSS hanya untuk saat skrip ini tidak pernah jalan
  const lukis = () => { const n = Math.round(s.p * titik.length); titik.forEach((t, i) => t.classList.toggle('jatuh', i < n)); angka.textContent = `${Math.round(s.p * 100)}%`; };
  const ke = (p, duration) => gsap.to(s, { p, duration, ease: 'power1.out', overwrite: true, onUpdate: lukis });
  const mulai = gsap.ticker.time;
  ke(0.12, 1.5);

  // kunjungan berikutnya mengambil berkas dari simpanan peramban, jadi pembukanya dibuat singkat
  function buka(cepat = pernah) {
    if (usai) return;
    usai = true; batas.kill();
    try { sessionStorage.dibuka = '1'; } catch { /* lihat di atas */ }
    const tl = gsap.timeline({ delay: cepat ? 0 : Math.max(0, PALING_CEPAT - 0.5 - (gsap.ticker.time - mulai)), onComplete: () => { akar.classList.remove('memuat'); } });
    if (!cepat) tl.add(ke(1, 0.5)).fromTo(aneh, { opacity: 1, y: -130 }, { y: 0, duration: 0.6, ease: 'bounce.out' });
    // layar terbuka dari titik merah itu, seperti dilihat lewat lensa yang mendekat
    tl.add(() => { const k = aneh.getBoundingClientRect(); el.style.setProperty('--x', `${k.left + k.width / 2}px`); el.style.setProperty('--y', `${k.top + k.height / 2}px`); el.classList.add('buka'); });
    tl.fromTo(el, { '--r': '0px' }, { '--r': `${Math.hypot(innerWidth, innerHeight) * 1.1}px`, duration: cepat ? 0.6 : 1.1, ease: 'power3.in' });
  }
  const batas = gsap.delayedCall(MACET, () => buka());
  return { maju(p) { if (usai) return; batas.restart(true); if (p >= 1) buka(); else if (p > s.p) ke(Math.max(0.12, p * 0.98), 0.4); }, selesai() { buka(true); } };
}
