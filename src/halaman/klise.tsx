import { type Bahasa, semuaKarya } from "@/konten/karya";
import { TEKS } from "@/konten/situs";

/** Semua karya dalam satu pita film. Pitanya digambar sinematik/klise.js; tanpa JavaScript tampil sebagai daftar biasa. */
export function Klise({ bahasa }: { bahasa: Bahasa }) {
  const t = TEKS[bahasa].beranda.klise, a = bahasa === "id" ? "" : "/en", karya = semuaKarya().filter((k) => k.gambar.length);
  return (
    <section id="klise" aria-labelledby="j-klise">
      <h2 id="j-klise">{t.judul(karya.length)}</h2>
      <p>{t.isi} <a href={`${a}/work/`}>{t.semua}</a></p>
      <div className="klise" role="group" aria-labelledby="j-klise">
        <p className="klise-judul" aria-live="polite"><b /><a>{t.lihat}</a></p>
        <canvas aria-hidden="true" />
        <div className="lup" aria-hidden="true"><canvas /><img src="/images/lup.webp" alt="" loading="lazy" /></div>
        <div className="klise-tombol"><button type="button" aria-label={t.mundur}>←</button><i aria-hidden="true" /><button type="button" aria-label={t.maju}>→</button></div>
        <ul>{karya.map((k) => (
          <li key={k.slug} data-src={`/images/klise/${k.slug}.webp`}><a href={`${a}/work/${k.slug}/`}>{k.judul[bahasa].split(/[:,]/)[0]}</a></li>
        ))}</ul>
      </div>
    </section>
  );
}
