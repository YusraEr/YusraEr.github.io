// Efek suara dibuat di peramban dari nada dan derau pendek; suara alamnya rekaman di public/suara (render/suara-alam.py), diunduh saat pertama dibutuhkan.
// Bawaannya nyala; terdengar sejak klik, ketukan, atau tombol pertama.
const SIMPAN = 'suara';
let k = null, keluar, derau, nyala = false;

function siapkan() {
  if (k) return;
  k = new AudioContext(); keluar = new GainNode(k, { gain: 0.5 }); keluar.connect(k.destination);
  derau = k.createBuffer(1, k.sampleRate, k.sampleRate); const d = derau.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
/** Selubung: naik cepat ke kuat, lalu hilang dalam lama detik. */
function selubung(kuat, lama, naik = 0.003) {
  const g = new GainNode(k, { gain: 0 }), t = k.currentTime;
  g.gain.linearRampToValueAtTime(kuat, t + naik); g.gain.exponentialRampToValueAtTime(0.0001, t + naik + lama); g.connect(keluar);
  return g;
}
function nada(dari, ke, lama, kuat, jenis = 'sine') {
  const o = new OscillatorNode(k, { frequency: dari, type: jenis }), t = k.currentTime;
  o.frequency.exponentialRampToValueAtTime(ke, t + lama); o.connect(selubung(kuat, lama)); o.start(); o.stop(t + lama + 0.05);
}
function desis(dari, ke, lama, kuat, { jenis = 'bandpass', Q = 1, naik } = {}) {
  const s = new AudioBufferSourceNode(k, { buffer: derau, loop: true }), f = new BiquadFilterNode(k, { type: jenis, frequency: dari, Q }), t = k.currentTime;
  f.frequency.exponentialRampToValueAtTime(ke, t + lama); s.connect(f).connect(selubung(kuat, lama, naik)); s.start(0, Math.random() * 0.5); s.stop(t + lama + (naik ?? 0) + 0.05);
}
const BUNYI = {
  angkat(v) { nada(2350, 2300, 0.35, 0.05 * v); nada(3720, 3690, 0.22, 0.03 * v); desis(900, 1800, 0.09, 0.12 * v); },
  taruh(v) { nada(170, 90, 0.12, 0.5 * v); nada(2100, 2080, 0.28, 0.04 * v); desis(500, 260, 0.06, 0.3 * v, { jenis: 'lowpass' }); },
  pantul(v) { nada(620, 260, 0.1, 0.35 * v, 'triangle'); desis(1800, 700, 0.03, 0.2 * v); },
  saklar(v) { desis(2600, 2200, 0.018, 0.5 * v, { Q: 3 }); nada(240, 150, 0.04, 0.25 * v); setTimeout(() => desis(3800, 3200, 0.014, 0.32 * v, { Q: 4 }), 42); },
  film(v) { desis(3200, 2400, 0.016, 0.16 * v, { Q: 5 }); },
  kertas(v) { desis(1500, 4200, 0.28, 0.09 * v, { Q: 0.7, naik: 0.09 }); desis(5200, 2600, 0.16, 0.05 * v, { Q: 0.9, naik: 0.03 }); },
};
/** kuat 0 sampai 1. Diam bila suaranya mati. */
export function bunyi(nama, kuat = 1) { if (nyala && k?.state === 'running') BUNYI[nama](kuat); }

// lama satu putaran dalam detik, harus sama dengan render/suara-alam.py
const ALAM = { burung: 48, jangkrik: 17, air: 12 }, BANTAL = 0.25, lapis = {};
let latar = '';
async function muatAlam(nama) {
  const g = (lapis[nama] = new GainNode(k, { gain: 0 }));
  try {
    const buffer = await k.decodeAudioData(await (await fetch(`/suara/${nama}.mp3`)).arrayBuffer());
    const s = new AudioBufferSourceNode(k, { buffer, loop: true, loopStart: BANTAL, loopEnd: BANTAL + ALAM[nama] });
    s.connect(g).connect(keluar); s.start(0, BANTAL);
  } catch { /* tanpa suara alam, ceritanya tetap jalan */ }
}
/** Suara alam yang seharusnya terdengar sekarang, dipanggil tiap gambar; pergantiannya larut perlahan. kuat 0 = diam. */
export function alam(nama, kuat) {
  if (!nyala || k?.state !== 'running' || latar === nama + kuat) return;
  latar = nama + kuat;
  if (kuat && !lapis[nama]) muatAlam(nama);
  for (const n in lapis) lapis[n].gain.setTargetAtTime(n === nama ? kuat : 0, k.currentTime, 1.2);
}

/** Tombol nyala-mati; pilihannya diingat. Peramban baru mengizinkan suara setelah sentuhan pertama. */
export function siapkanSuara(tombol, { signal }) {
  const atur = (x) => {
    nyala = x; tombol.ariaPressed = String(x); if (!x) k?.suspend();
    try { localStorage[SIMPAN] = x ? '1' : '0'; } catch { /* penyimpanan diblokir: berlaku untuk kunjungan ini saja */ }
  };
  const bangun = () => { if (!nyala) return; siapkan(); if (k.state !== 'running') k.resume(); };
  let awal = true; try { awal = localStorage[SIMPAN] !== '0'; } catch { /* lihat di atas */ }
  atur(awal); tombol.hidden = false;
  tombol.addEventListener('click', async () => { atur(!nyala); if (!nyala) return; siapkan(); await k.resume(); bunyi('saklar'); }, { signal });
  tombol.form?.addEventListener('reset', () => atur(true), { signal });
  document.addEventListener('visibilitychange', () => { if (document.hidden) k?.suspend(); else if (k) bangun(); }, { signal });
  for (const n of ['pointerdown', 'pointerup', 'keydown']) /* layar sentuh baru mengizinkan suara saat jari diangkat */ addEventListener(n, bangun, { signal, passive: true });
}
