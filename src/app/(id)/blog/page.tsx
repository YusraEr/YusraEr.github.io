import type { CSSProperties } from "react";
import { Halaman, JudulBertitik, meta } from "@/halaman/kerangka";
import { Ungkap } from "@/halaman/ungkap";
import { NAMA, TEKS } from "@/konten/situs";
import { KELOMPOK, tanggal, semuaTulisan } from "@/konten/tulisan";

const t = TEKS.id;
export const metadata = meta("id", "/blog/", `${t.tulisanJudul} – ${NAMA}`, t.beranda.tulisan[1], { dwibahasa: false });

const HARI = 864e5, bulan = (d: Date) => d.toLocaleDateString("id-ID", { month: "short", timeZone: "UTC" });

/** Tiap tulisan satu titik: mendatar tanggalnya, tegak topiknya, besarnya lama membacanya. Yang terbaru merah. */
function Sebaran({ tulisan, kelompok }: { tulisan: ReturnType<typeof semuaTulisan>; kelompok: string[] }) {
  const waktu = tulisan.map((p) => +new Date(p.tanggal)), awal = Math.min(...waktu) - 20 * HARI, akhir = Math.max(...waktu) + 25 * HARI, di = (w: number) => ((w - awal) / (akhir - awal)) * 100;
  const sumbu: Date[] = [];
  for (const d = new Date(awal); +d < akhir; d.setUTCMonth(d.getUTCMonth() + 1, 1)) if (d.getUTCDate() === 1) sumbu.push(new Date(d));
  return (
    <figure className="sebaran">
      <div aria-hidden="true">
        {kelompok.map((k) => {
          let lalu = -99, susun = 0;
          return <div key={k}><b>{k}</b><p>{tulisan.filter((p) => p.kelompok === k).reverse().map((p) => {
            const x = di(+new Date(p.tanggal));
            // tanggal yang berdekatan ditumpuk ke atas supaya semuanya tetap terlihat
            susun = x - lalu < 1.6 ? susun + 1 : 0; lalu = x;
            const gaya = { left: `${x}%`, "--b": `${0.55 + p.menit * 0.09}rem`, "--n": [0, 1, -1, 2, -2, 3][susun % 6] } as CSSProperties;
            return <a key={p.slug} href={`/blog/${p.slug}/`} tabIndex={-1} style={gaya} className={`${p === tulisan[0] ? "aneh" : ""} ${x > 62 ? "kiri" : ""}`}><span>{p.judul}<small>{p.menit} menit</small></span></a>;
          })}</p></div>;
        })}
        <div className="sumbu"><b /><p>{sumbu.map((d) => <i key={+d} style={{ left: `${di(+d)}%` }}>{bulan(d)}{(d.getUTCMonth() === 0 || d === sumbu[0]) && <b>{d.getUTCFullYear()}</b>}</i>)}</p></div>
      </div>
      <figcaption>Satu titik, satu tulisan. Makin besar, makin lama dibaca. Yang merah paling baru.</figcaption>
    </figure>
  );
}

export default function DaftarTulisan() {
  const tulisan = semuaTulisan(), kelompok = [...Object.keys(KELOMPOK), "Lainnya"].filter((k) => tulisan.some((p) => p.kelompok === k));
  return (
    <Halaman bahasa="id" jalur="/blog/" dwibahasa={false}>
      <div className="kepala-hal"><JudulBertitik>{t.tulisanJudul}</JudulBertitik><p className="pembuka">{t.beranda.tulisan[1]}</p></div>
      <Sebaran tulisan={tulisan} kelompok={kelompok} />
      {kelompok.map((k) => {
        const isi = tulisan.filter((p) => p.kelompok === k);
        return (
          <section key={k} className="rak">
            <h2><Ungkap>{k}</Ungkap> <small>{isi.length}</small></h2>
            <ul>{isi.map((p) => (
              <li key={p.slug}><p className="kecil"><time dateTime={p.tanggal}>{tanggal(p.tanggal, "id")}</time>, {p.menit} menit</p><h3><a href={`/blog/${p.slug}/`}>{p.judul}</a></h3><p>{p.ringkasan}</p></li>
            ))}</ul>
          </section>
        );
      })}
    </Halaman>
  );
}
