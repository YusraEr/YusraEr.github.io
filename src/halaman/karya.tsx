import type { CSSProperties } from "react";
import { notFound } from "next/navigation";
import { ukuranGambar } from "@/konten/galeri";
import { type Bahasa, type Karya, type Kategori, semuaKarya } from "@/konten/karya";
import { NAMA, TEKS } from "@/konten/situs";
import { Foto } from "./foto";
import { Halaman, JudulBertitik, meta } from "./kerangka";
import { Isi } from "./mdx";
import { Poster } from "./poster";
import { Saringan } from "./saringan";
import { Ungkap } from "./ungkap";

const awal = { id: "/work/", en: "/en/work/" };
export const slugKarya = () => semuaKarya().map(({ slug }) => ({ slug }));
const cari = (slug: string) => semuaKarya().find((k) => k.slug === slug) ?? notFound();

export const metaDaftar = (b: Bahasa) => meta(b, "/work/", `${TEKS[b].karyaJudul} – ${NAMA}`, TEKS[b].karyaPembuka);
export function metaRinci(b: Bahasa, slug: string) {
  const k = cari(slug);
  return meta(b, `/work/${slug}/`, `${k.judul[b]} – ${NAMA}`, k.ringkasan[b], { gambar: k.gambar[0]?.src });
}

function Kartu({ k, bahasa }: { k: Karya; bahasa: Bahasa }) {
  const g = k.gambar[0];
  return (
    <li>
      <a href={`${awal[bahasa]}${k.slug}/`}>
        {k.kategori === "data" ? <span className="cetakan" data-miring>{g ? <img src={g.src} alt="" loading="lazy" /> : <span className="karcis" aria-hidden="true">{k.judul[bahasa].split(":")[0]}</span>}</span> : <div className="alas"><Poster src={g.src} dalam={g.dalam} alt="" malas /></div>}
        <h3>{k.judul[bahasa]}</h3>
      </a>
      <p>{k.ringkasan[bahasa]}</p>
      <p className="kecil">{k.tahun}</p>
      {k.catatan && <p className="coret">{k.catatan[bahasa]}</p>}
    </li>
  );
}

export function DaftarKarya({ bahasa }: { bahasa: Bahasa }) {
  const t = TEKS[bahasa], semua = semuaKarya();
  const ada = (["data", "desain"] as Kategori[]).filter((kat) => semua.some((k) => k.kategori === kat));
  return (
    <Halaman bahasa={bahasa} jalur="/work/">
      <div className="kepala-hal"><JudulBertitik>{t.karyaJudul}</JudulBertitik><p className="pembuka">{t.karyaPembuka}</p></div>
      <Saringan label={t.saring} pilihan={[["", t.semua], ...ada.map((kat) => [kat, t.kategori[kat]] as [string, string])]} />
      {ada.map((kat) => (
        <section key={kat} className={`daftar ${kat}`} data-kategori={kat} aria-labelledby={kat}>
          <h2 id={kat}><Ungkap>{t.kategori[kat]}</Ungkap></h2>
          <ul>{semua.filter((k) => k.kategori === kat).map((k) => <Kartu key={k.slug} k={k} bahasa={bahasa} />)}</ul>
        </section>
      ))}
    </Halaman>
  );
}

export function RinciKarya({ bahasa, slug }: { bahasa: Bahasa; slug: string }) {
  const k = cari(slug), t = TEKS[bahasa], sekategori = semuaKarya().filter((x) => x.kategori === k.kategori);
  const lanjut = sekategori[(sekategori.findIndex((x) => x.slug === slug) + 1) % sekategori.length];
  const utama = k.gambar.find((g) => g.utama);
  return (
    <Halaman bahasa={bahasa} jalur={`/work/${slug}/`}>
      <article className={`rinci ${k.kategori} ${utama ? "berkedalaman" : ""}`}>
        {utama?.dalam && <Poster src={utama.src} dalam={utama.dalam} alt={utama[bahasa]} rupa="kedalaman" klik />}
        <a className="kecil" href={`${awal[bahasa]}?kategori=${k.kategori}`}>{t.kategori[k.kategori]}</a>
        <h1>{k.judul[bahasa]}</h1>
        <p className="pembuka">{k.ringkasan[bahasa]}</p>
        <dl>
          <div><dt>{t.tahun}</dt><dd>{k.tahun}</dd></div>
          <div><dt>{t.peran}</dt><dd>{k.peran[bahasa]}</dd></div>
          {k.tim.length > 0 && <div><dt>{t.tim}</dt><dd>{k.tim.join(", ")}</dd></div>}
        </dl>
        {k.tautan.length > 0 && <p className="tombol">{k.tautan.map((a) => <a key={a.url} href={a.url} target="_blank" rel="noopener noreferrer">{a[bahasa]}</a>)}</p>}
        {k.kategori === "data" && k.gambar[0] && <Foto kelas="media" src={k.gambar[0].src} alt={k.gambar[0][bahasa]} />}
        <Isi sumber={k.isi[bahasa]} />
        {k.kategori === "desain" ? (
          <section className="pajangan" aria-label={t.kategori.desain}>
            <p className="kecil">{t.perbesar}</p>
            <ul>{k.gambar.map((g) => <li key={g.src}><Poster src={g.src} alt={g[bahasa]} dalam={g.dalam} malas klik /></li>)}</ul>
          </section>
        ) : (
          k.gambar.length > 1 && <div className="deret">{k.gambar.slice(1).map((g) => { const [lebar, tinggi] = ukuranGambar(g.src); return <figure key={g.src} style={{ "--r": lebar / tinggi } as CSSProperties}><Foto kelas="media" src={g.src} alt={g[bahasa]} width={lebar} height={tinggi} loading="lazy" /><figcaption className="kecil">{g[bahasa]}</figcaption></figure>; })}</div>
        )}
      </article>
      <p className="lanjut"><span className="kecil">{t.karyaLain}</span><a href={`${awal[bahasa]}${lanjut.slug}/`}>{lanjut.judul[bahasa]}</a></p>
    </Halaman>
  );
}
