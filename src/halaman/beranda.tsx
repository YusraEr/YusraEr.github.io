import "@/gaya/beranda.css";
import type { ReactNode } from "react";
import { type Bahasa, semuaKarya } from "@/konten/karya";
import { KOMENTAR, NAMA, TEKS } from "@/konten/situs";
import { semuaFoto } from "@/konten/galeri";
import { semuaTulisan } from "@/konten/tulisan";
import { BukuTamu } from "./buku-tamu";
import { Lembar } from "./lembar";
import { Gerak } from "./gerak";
import { Navigasi, meta } from "./kerangka";
import { DaftarKontak } from "./kontak";
import { Pembuka } from "./pembuka";

export const metaBeranda = (b: Bahasa) => meta(b, "/", NAMA, TEKS[b].deskripsi);

const Gambar = ({ n, alt }: { n: number; alt: string }) => (
  <picture>
    <source media="(orientation: portrait)" srcSet={`/beranda/diam/tegak-${n}.avif`} />
    <img src={`/beranda/diam/datar-${n}.avif`} alt={alt} loading={n > 1 ? "lazy" : undefined} fetchPriority={n === 1 ? "high" : undefined} />
  </picture>
);
/** Teks yang muncul pada waktu tertentu di sebuah adegan (0 sampai 1). */
const Teks = ({ adegan, waktu: [masuk, keluar], kelas = "", children }: { adegan: string; waktu: [number, number]; kelas?: string; children: ReactNode }) => (
  <div className={`teks-adegan ${kelas}`} data-adegan={adegan} data-masuk={masuk} data-keluar={keluar}>{children}</div>
);

export function Beranda({ bahasa }: { bahasa: Bahasa }) {
  const t = TEKS[bahasa].beranda, a = bahasa === "id" ? "" : "/en", karya = semuaKarya(), tulisan = semuaTulisan();
  const banyak = (k: string) => karya.filter((x) => x.kategori === k).length;
  const besar = ([x, y]: string[]) => <p className="besar">{x}<br /> {y}</p>;
  return (
    <div className="beranda">
      <Pembuka memuat={t.memuat} />
      <div className="cerita">
        <div className="panggung">
          <Navigasi bahasa={bahasa} jalur="/" kelas="atas-gambar" />
          <main id="utama">
          <section className="lapis" id="meja">
            <Gambar n={1} alt={t.alt[0]} />
            <h1 className="sembunyi">{NAMA}</h1>
            <Teks adegan="meja" waktu={[0, 0.06]} kelas="t1"><p>{t.meja}</p></Teks>
            <ul className="kertas" lang="id">
              {([["Data", "#data", t.catatan.data], ["Desain grafis", "#desain", t.catatan.desain], ["Tulisan", "#tulisan", t.catatan.tulisan(tulisan.length)]]).map(([nama, ke, catatan]) => (
                <li key={ke}><a href={ke}>{nama}<em lang={bahasa}>{catatan}</em></a></li>
              ))}
            </ul>
          </section>
          <section className="lapis" id="temuan">
            <Gambar n={2} alt={t.alt[1]} />
            <Teks adegan="meja" waktu={[0.36, 0.47]} kelas="t2">{besar(t.temuan)}</Teks>
            <Teks adegan="meja" waktu={[0.66, 0.84]} kelas="t3">{besar(t.temuan2)}{t.terjemahan && <p className="terjemahan">{t.terjemahan}</p>}</Teks>
          </section>
          <section className="lapis bawah" id="data" aria-labelledby="j-data">
            <Gambar n={3} alt={t.alt[2]} />
            <Teks adegan="data" waktu={[0.24, 0.5]} kelas="kartu"><h2 id="j-data">{t.data[0]}</h2><p>{t.data[1]}</p><p><a href={`${a}/work/stroke-prediction/`}>{t.bacaData}</a><a href={`${a}/work/?kategori=data`}>{t.semuaData(banyak("data"))}</a></p></Teks>
            <Teks adegan="data" waktu={[0.62, 0.8]} kelas="kartu"><h3>{t.skripsi[0]}</h3><p>{t.skripsi[1]}</p><p><a href={`${a}/work/spinex-ysr/`}>{t.bacaSkripsi}</a></p></Teks>
          </section>
          <div className="lapis alih"><Teks adegan="alih" waktu={[0.22, 0.42]} kelas="t4">{besar(t.titik)}</Teks></div>
          <section className="lapis bawah" id="desain" aria-labelledby="j-desain">
            <Gambar n={4} alt={t.alt[3]} />
            <Teks adegan="desain" waktu={[0.31, 0.5]} kelas="kartu"><h2 id="j-desain">{t.desain[0]}</h2><p>{t.desain[1]}</p><p><a href={`${a}/work/?kategori=desain`}>{t.semuaDesain(banyak("desain"))}</a></p></Teks>
            <Teks adegan="desain" waktu={[0.62, 0.9]} kelas="kartu"><h3>{t.sirath[0]}</h3><p>{t.sirath[1]}</p><p><a href={`${a}/work/sirath/`}>{t.lihatSirath}</a></p></Teks>
          </section>
          <Lembar bahasa={bahasa} />
          <section className="lapis bawah" id="tulisan" aria-labelledby="j-tulisan">
            <Gambar n={5} alt={t.alt[4]} />
            <Teks adegan="ruang" waktu={[0.24, 0.48]} kelas="kartu">
              <h2 id="j-tulisan">{t.tulisan[0]}</h2><p>{t.tulisan[1]}</p>
              <ul lang="id">{tulisan.slice(0, 2).map((p) => <li key={p.slug}><a href={`/blog/${p.slug}/`}>{p.judul}</a></li>)}</ul>
              <p><a href="/blog/">{t.semuaTulisan(tulisan.length)}</a><a href={`${a}/about/`}>{t.tentang}</a></p>
            </Teks>
          </section>
          <section className="lapis" id="kontak" aria-labelledby="j-kontak">
            <Gambar n={6} alt={t.alt[5]} />
            <Teks adegan="ruang" waktu={[0.84, 9]} kelas="malam">
              <div className="isi-kontak">
              <h2 id="j-kontak">{t.kontak[0]}</h2><p>{t.kontak[1]}</p>
              <ul><DaftarKontak />{KOMENTAR.url && <li><a href="#buku-tamu">{t.buku.judul.slice(0, -1)}</a></li>}</ul>
              </div>
              <div className="isi-gelap">
                <h2>{t.gelap[0]}</h2><p>{t.gelap[1]}</p>
                <ul>{semuaFoto().map((f) => <li key={f.berkas}><button type="button" aria-pressed="false" aria-label={f[bahasa][1]} data-src={f.src} data-lebar={f.lebar} data-tinggi={f.tinggi}>{f[bahasa][0]}</button></li>)}<li><a href="/gallery/">{t.gelap[2]}</a></li></ul>
              </div>
              <button type="button" className="saklar" data-mati={t.lampu[0]} data-nyala={t.lampu[1]}>{t.lampu[0]}</button>
            </Teks>
          </section>
          </main>
        </div>
      </div>
      {KOMENTAR.url && <BukuTamu bahasa={bahasa} />}
      <Gerak />
    </div>
  );
}
