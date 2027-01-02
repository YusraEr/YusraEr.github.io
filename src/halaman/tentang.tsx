import { Foto } from "./foto";
import type { CSSProperties } from "react";
import type { Bahasa } from "@/konten/karya";
import { KEAHLIAN, NAMA, PENDIDIKAN, PENGALAMAN, TEKS } from "@/konten/situs";
import { Halaman, JudulBertitik, meta } from "./kerangka";
import { Laci } from "./laci";
import { Ungkap } from "./ungkap";

export const metaTentang = (b: Bahasa) => meta(b, "/about/", `${TEKS[b].tentangJudul} – ${NAMA}`, TEKS[b].tentang.pembuka);

const HARI_INI = new Date(), INI = HARI_INI.getUTCFullYear() + 1, KINI = INI - 1 + (HARI_INI.getUTCMonth() + 1) / 12; // INI = batas kanan garis waktu
/** "2023 – sekarang" menjadi [2023, KINI, true]; "2024" menjadi [2024, 2025, false]. */
function rentang(waktu: string): [number, number, boolean] | null {
  const [a, b] = (waktu.match(/\d{4}/g) ?? []).map(Number), jalan = waktu.endsWith("sekarang");
  return a ? [a, jalan ? KINI : (b ?? a) + 1, jalan] : null;
}

export function Tentang({ bahasa: b }: { bahasa: Bahasa }) {
  const t = TEKS[b].tentang;
  const studi = PENDIDIKAN.map((p, i) => ({ id: `studi-${i + 1}`, judul: p.tempat[b], tempat: "", waktu: p.waktu, isi: [p.isi[b]], studi: true }));
  const kerja = PENGALAMAN.map((p, i) => ({ id: `pengalaman-${i + 1}`, judul: p.peran[b], tempat: p.tempat[b], waktu: p.waktu, isi: p.isi.map((x) => x[b]), studi: false }));
  const semua = [...kerja, ...studi], awal = Math.min(...semua.flatMap((x) => rentang(x.waktu.id)?.[0] ?? [])), di = (th: number) => ((th - awal) / (INI - awal)) * 100;
  const entri = (x: (typeof semua)[number]) => <article key={x.id} id={x.id}><p className="kecil">{x.waktu[b]}</p><h3>{x.judul}</h3>{x.tempat && <p>{x.tempat}</p>}{x.isi.length > 1 ? <ul>{x.isi.map((i) => <li key={i}>{i}</li>)}</ul> : <p>{x.isi[0]}</p>}</article>;
  return (
    <Halaman bahasa={b} jalur="/about/">
      <div className="tentang">
        <div><JudulBertitik>{NAMA}</JudulBertitik><p className="pembuka">{t.pembuka}</p></div>
        <figure data-miring><Foto src="/images/avatar.webp" alt={t.foto} width={517} height={501} /><figcaption>{t.keterangan}</figcaption></figure>
      </div>
      <div className="riwayat">
        <nav className="garis-waktu" aria-label={t.garisWaktu} data-ikuti style={{ "--tahun": INI - awal } as CSSProperties}>
          <p aria-hidden="true">{Array.from({ length: INI - awal }, (_, i) => <i key={i}>{awal + i}</i>)}</p>
          <ol>{semua.flatMap((x) => {
            const r = rentang(x.waktu.id);
            return r ? [<li key={x.id}><a href={`#${x.id}`} className={`${x.studi ? "studi" : ""} ${r[2] ? "jalan" : ""}`} style={{ "--a": `${di(r[0])}%`, "--b": `${di(r[1])}%` } as CSSProperties}><span>{semua.some((y) => y !== x && y.judul === x.judul && y.studi === x.studi) ? `${x.judul}, ${x.tempat}` : x.judul}</span></a></li>] : [];
          })}</ol>
        </nav>
        <div>
          <section><h2><Ungkap>{t.pengalamanJudul}</Ungkap></h2>{kerja.map(entri)}</section>
          <section><h2><Ungkap>{t.studiJudul}</Ungkap></h2>{studi.map(entri)}</section>
        </div>
      </div>
      <section className="keahlian"><h2><Ungkap>{t.keahlianJudul}</Ungkap></h2><ul>{KEAHLIAN.map(([nama, isi]) => <li key={nama.id}><h3>{nama[b]}</h3><p>{isi[b]}</p></li>)}</ul></section>
      <section id="sertifikat"><h2><Ungkap>{t.sertifikatJudul}</Ungkap></h2><Laci bahasa={b} rinci /></section>
    </Halaman>
  );
}
