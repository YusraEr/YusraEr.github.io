import { notFound } from "next/navigation";
import { Halaman, meta } from "@/halaman/kerangka";
import { Isi, daftarIsi } from "@/halaman/mdx";
import { NAMA } from "@/konten/situs";
import { semuaTulisan, tanggal } from "@/konten/tulisan";

type P = { params: Promise<{ slug: string }> };
const cari = async ({ params }: P) => { const { slug } = await params; return semuaTulisan().find((t) => t.slug === slug) ?? notFound(); };
export const dynamicParams = false;
export const generateStaticParams = () => semuaTulisan().map(({ slug }) => ({ slug }));
export async function generateMetadata(p: P) {
  const t = await cari(p);
  return meta("id", `/blog/${t.slug}/`, `${t.judul} – ${NAMA}`, t.ringkasan, { dwibahasa: false });
}
export default async function Baca(p: P) {
  const t = await cari(p), daftar = daftarIsi(t.isi), sekelompok = semuaTulisan().filter((x) => x.kelompok === t.kelompok), lain = sekelompok[(sekelompok.findIndex((x) => x.slug === t.slug) + 1) % sekelompok.length];
  return (
    <Halaman bahasa="id" jalur={`/blog/${t.slug}/`} dwibahasa={false}>
      <article className="rinci artikel">
        <header><p className="kecil"><time dateTime={t.tanggal}>{tanggal(t.tanggal, "id")}</time>, {t.topik}, {t.menit} menit</p><h1>{t.judul}</h1><p className="pembuka">{t.ringkasan}</p></header>
        <nav className="daftar-isi" aria-label="Daftar isi" data-ikuti><i className="titik" aria-hidden="true" /><ol>{daftar.map((d) => <li key={d.id} className={d.dalam ? "dalam" : undefined}><a href={`#${d.id}`}>{d.nama}</a></li>)}</ol></nav>
        <Isi sumber={t.isi} />
      </article>
      {lain.slug !== t.slug && <p className="lanjut"><span className="kecil">Masih soal {t.kelompok.toLowerCase()}</span><a href={`/blog/${lain.slug}/`}>{lain.judul}</a></p>}
    </Halaman>
  );
}
