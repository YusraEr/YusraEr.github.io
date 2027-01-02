import type { Metadata } from "next";
import type { ReactNode } from "react";
import type { Bahasa } from "@/konten/karya";
import { Peka } from "./peka";
import { DaftarKontak } from "./kontak";
import { ALAMAT, NAMA, TEKS } from "@/konten/situs";

const awal = { id: "", en: "/en" };

/** Metadata satu halaman; jalur ditulis tanpa /en. Halaman satu bahasa memakai dwibahasa = false. */
export function meta(bahasa: Bahasa, jalur: string, judul: string, deskripsi: string, { dwibahasa = true, gambar = "/images/og/beranda.jpg" } = {}): Metadata {
  return {
    metadataBase: new URL(ALAMAT),
    title: judul,
    description: deskripsi,
    alternates: { canonical: awal[bahasa] + jalur, ...(dwibahasa && { languages: { id: jalur, en: `/en${jalur}`, "x-default": jalur } }) },
    openGraph: { title: judul, description: deskripsi, url: awal[bahasa] + jalur, siteName: NAMA, locale: bahasa === "id" ? "id_ID" : "en_US", type: "website", images: [gambar] },
    twitter: { card: "summary_large_image" },
  };
}

export function Navigasi({ bahasa, jalur, dwibahasa = true, kelas = "" }: { bahasa: Bahasa; jalur: string; dwibahasa?: boolean; kelas?: string }) {
  const t = TEKS[bahasa], lain = bahasa === "id" ? "en" : "id", a = awal[bahasa], beranda = jalur === "/";
  const tautan = [[`${a}/work/`, t.nav.karya], ["/blog/", t.nav.tulisan], [`${a}/about/`, t.nav.tentang], [beranda ? "#kontak" : `${a}/#kontak`, t.nav.kontak]];
  return (
    <header className={`kepala ${kelas}`}>
      <a className="lompat" href="#utama">{t.lompat}</a>
      <a className="nama" href={beranda ? "#meja" : `${a}/`}>Yusra</a>
      <nav aria-label={bahasa === "id" ? "Utama" : "Main"}>
        {tautan.map(([ke, nama]) => <a key={ke} href={ke} aria-current={ke === a + jalur ? "page" : undefined}>{nama}</a>)}
        <a href={dwibahasa ? awal[lain] + jalur : `${awal[lain]}/`} hrefLang={lain} lang={lain} aria-label={`${lain.toUpperCase()}, ${t.bahasaLain}`}>{lain.toUpperCase()}</a>
        {beranda && <button type="button" className="suara" aria-pressed="false" aria-label={t.beranda.suara} title={t.beranda.suara} hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.6L12 18.5v-13L7.6 9.5z" /><path className="bunyi" d="M15 9.2c1.6 1.6 1.6 4 0 5.6M17.6 6.6c3 3 3 7.8 0 10.8" /><path className="bisu" d="m15.5 9.5 5 5m0-5-5 5" /></svg></button>}
      </nav>
    </header>
  );
}

/** Judul halaman yang titiknya adalah titik merah dari meja; saat pindah halaman titik itu ikut terbang. */
export const JudulBertitik = ({ children }: { children: string }) => <h1>{children}<i className="titik" aria-hidden="true" /></h1>;

export function Halaman({ bahasa, jalur, dwibahasa, children }: { bahasa: Bahasa; jalur: string; dwibahasa?: boolean; children: ReactNode }) {
  const t = TEKS[bahasa];
  return (
    <div className="baca-hal">
      <div className="sinar" aria-hidden="true" />
      <Navigasi bahasa={bahasa} jalur={jalur} dwibahasa={dwibahasa} />
      <main id="utama">{children}</main>
      <footer>
        <p>{NAMA}<br />Makassar</p>
        <ul><DaftarKontak /><li><a href="/gallery/">{t.nav.galeri}</a></li></ul>
      </footer>
      <Peka />
    </div>
  );
}
