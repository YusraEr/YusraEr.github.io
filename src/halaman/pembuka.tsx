// Layar pembuka: titik-titik menumpuk menjadi kurva normal selama semua adegan disiapkan, lalu satu titik merah jatuh di luarnya.
// Hanya tampil bila skrip di bawah menyalakannya: tanpa JavaScript, gerak minimal, dan hemat data langsung melihat isinya.
const LAJUR = [1, 1, 2, 4, 6, 8, 9, 9, 8, 6, 4, 2, 1, 1], JARAK = 13;
const TITIK = LAJUR.flatMap((n, i) => Array.from({ length: n }, (_, j) => [(i - (LAJUR.length - 1) / 2) * JARAK, -j * JARAK - 8]))
  // urutan jatuh diacak dengan langkah tetap, tetapi tiap lajur tetap terisi dari bawah
  .map((t, i) => ({ t, u: -t[1] + ((i * 37) % 61) })).sort((a, b) => a.u - b.u).map(({ t }) => t);
const NYALAKAN = `try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!(navigator.connection||{}).saveData)document.documentElement.classList.add('memuat')}catch(e){}`;

export const Pembuka = ({ memuat }: { memuat: string }) => (
  <>
    <script dangerouslySetInnerHTML={{ __html: NYALAKAN }} />
    <div className="pembuka" role="status">
      <svg viewBox="-150 -140 300 160" aria-hidden="true">
        <path d="M-130 0H130" />
        {TITIK.map(([x, y]) => <circle key={`${x},${y}`} cx={x} cy={y} r="4.2" />)}
        <circle className="aneh" cx="118" cy="-8" r="4.8" />
      </svg>
      <p>{memuat} <span aria-hidden="true">0%</span></p>
    </div>
  </>
);
