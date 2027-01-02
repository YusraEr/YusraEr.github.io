import type { Bahasa } from "@/konten/karya";
import { PENGALAMAN, SERTIFIKAT, TEKS } from "@/konten/situs";
import { Giliran } from "./giliran";
import { Klise } from "./klise";
import { Laci } from "./laci";
import { Ungkap } from "./ungkap";

// yang masih berjalan didahulukan
const berjalan = (x: (typeof PENGALAMAN)[number]) => x.waktu.id.endsWith("sekarang");
const KARTU = [...PENGALAMAN].sort((a, b) => +berjalan(b) - +berjalan(a));

/** Benda di atas kertas dan seberapa jauh ia bergeser saat digulir (tinggi layar). */
const HIASAN: [string, number][] = [["pensil", 0.22], ["penghapus", 0.34], ["pulpen", -0.16]];

/** Kertas grafik yang naik menutupi meja: permainan, rol karya, pengalaman, dan sertifikat. */
export function Lembar({ bahasa }: { bahasa: Bahasa }) {
  const { pengalaman: p, sertifikat: s } = TEKS[bahasa].beranda;
  return (
    <div className="lembar">
      {HIASAN.map(([nama, jauh]) => <img key={nama} className={`hiasan ${nama}`} data-jauh={jauh} src={`/images/hiasan-${nama}.webp`} alt="" loading="lazy" />)}
      <Giliran bahasa={bahasa} />
      <Klise bahasa={bahasa} />
      <section id="pengalaman" aria-labelledby="j-pengalaman">
        <h2 id="j-pengalaman"><Ungkap>{p.judul}</Ungkap></h2>
        <p><Ungkap>{p.isi}</Ungkap> <a href={`${bahasa === "id" ? "" : "/en"}/about/`}>{p.tautan}</a></p>
        <ul className="kartu-nama" tabIndex={0} aria-labelledby="j-pengalaman">{KARTU.map((x) => (
          <li key={x.tempat.id} className={berjalan(x) ? "berjalan" : undefined}><b>{x.peran[bahasa]}</b><span>{x.tempat[bahasa]}</span><small>{x.waktu[bahasa]}</small></li>
        ))}<li className="coretan" aria-hidden="true">{p.catatan}</li></ul>
      </section>
      <section id="sertifikat" aria-labelledby="j-sertifikat">
        <h2 id="j-sertifikat"><Ungkap>{s.judul}</Ungkap></h2>
        <p><Ungkap>{s.isi(SERTIFIKAT.length)}</Ungkap></p>
        <Laci bahasa={bahasa} />
      </section>
    </div>
  );
}
