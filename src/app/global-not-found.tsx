import { Pindah } from "@/halaman/pindah";
import "@/gaya/umum.css";
import { Halaman } from "@/halaman/kerangka";
import { NAMA, TEKS } from "@/konten/situs";

const t = TEKS.id, e = TEKS.en;
export const metadata = { title: `404 – ${NAMA}`, robots: { index: false } };

export default function TidakAda() {
  return (
    <html lang="id"><Pindah /><body>
      <Halaman bahasa="id" jalur="/404/" dwibahasa={false}>
        <h1>{t.hilangJudul}</h1><p className="pembuka">{t.hilangIsi} <a href="/">{t.pulang}</a>.</p>
        <p lang="en" className="pembuka">{e.hilangIsi} <a href="/en/">{e.pulang}</a>.</p>
      </Halaman>
    </body></html>
  );
}
