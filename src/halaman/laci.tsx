import type { Bahasa } from "@/konten/karya";
import { SERTIFIKAT, TEKS } from "@/konten/situs";

// satu map per penerbit, yang terbanyak dulu
const PENERBIT = [...new Set(SERTIFIKAT.map((x) => x.penerbit))].map((nama) => ({ nama, isi: SERTIFIKAT.filter((x) => x.penerbit === nama) })).sort((a, b) => b.isi.length - a.isi.length);

/** Sertifikat dalam map bertab. rinci = nomor untuk diketik di halaman pemeriksa ikut ditulis. */
export function Laci({ bahasa, rinci = false }: { bahasa: Bahasa; rinci?: boolean }) {
  const { periksa } = TEKS[bahasa].beranda.sertifikat, { nomor } = TEKS[bahasa].tentang;
  return (
    <div className="laci">{PENERBIT.map((m) => (
      <div key={m.nama}>
        <h3>{m.nama} <small>{m.isi.length}</small></h3>
        <ul>{m.isi.map((x) => {
          const kartu = <><b>{x.nama}{rinci && x.nomor && <small>{nomor} {x.nomor}</small>}</b><span>{x.terbit.slice(0, 4)}</span></>;
          return <li key={x.nama}>{x.url ? <a href={x.url}>{kartu}<em>{periksa}</em></a> : <div>{kartu}</div>}</li>;
        })}</ul>
      </div>
    ))}</div>
  );
}
