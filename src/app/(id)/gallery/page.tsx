import { Foto } from "@/halaman/foto";
import { Halaman, JudulBertitik, meta } from "@/halaman/kerangka";
import { semuaFoto } from "@/konten/galeri";
import { NAMA, TEKS } from "@/konten/situs";

export const metadata = meta("id", "/gallery/", `${TEKS.id.galeriJudul} – ${NAMA}`, "Foto kegiatan Yusra di kelas dan di kampus.", { dwibahasa: false });

export default function Galeri() {
  return (
    <Halaman bahasa="id" jalur="/gallery/" dwibahasa={false}>
      <div className="kepala-hal"><JudulBertitik>{TEKS.id.galeriJudul}</JudulBertitik><p className="pembuka">{TEKS.id.galeriPembuka}</p></div>
      <ul className="jemuran">{semuaFoto().filter((f) => !f.contoh).map((f) => <li key={f.berkas}><figure data-miring><Foto src={f.src} alt={f.id[1]} width={f.lebar} height={f.tinggi} loading="lazy" /><figcaption>{f.id[0]}</figcaption></figure></li>)}</ul>
    </Halaman>
  );
}
