import type { ReactNode } from "react";
import { type Bahasa } from "@/konten/karya";
import { TEKS } from "@/konten/situs";

const Baris = ({ nama, tigaD = true, children }: { nama: ReactNode; tigaD?: boolean; children: ReactNode }) => <label className={tigaD ? "tiga-d" : undefined}><span>{nama}</span>{children}</label>;

/** Pengaturan tampilan beranda; yang menjalankannya sinematik/pengaturan.js. Nilai di sini adalah bawaannya. */
export function Pengaturan({ bahasa }: { bahasa: Bahasa }) {
  const t = TEKS[bahasa].beranda.pengaturan;
  return (
    <>
      <button type="button" className="roda" popoverTarget="pengaturan" aria-label={t.judul} title={t.judul} hidden>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9" /><circle cx="16" cy="7" r="2.6" /><circle cx="8" cy="17" r="2.6" /></svg>
      </button>
      <form id="pengaturan" className="pengaturan" popover="auto" aria-label={t.judul}>
        <Baris nama={<>{t.blur} <output /></>}><input type="range" name="blur" min="0" max="100" step="5" defaultValue="25" /></Baris>
        <Baris nama={t.redup}><input type="checkbox" role="switch" name="redup" defaultChecked /></Baris>
        <Baris nama={t.kedip}><input type="checkbox" role="switch" name="kedip" defaultChecked /></Baris>
        <Baris nama={t.kursor}><input type="checkbox" role="switch" name="kursor" defaultChecked /></Baris>
        <Baris nama={t.kualitas[0]}><select name="kualitas" defaultValue="otomatis"><option value="otomatis">{t.kualitas[1]}</option><option value="tajam">{t.kualitas[2]}</option><option value="hemat">{t.kualitas[3]}</option></select></Baris>
        <Baris nama={t.suara} tigaD={false}><button type="button" className="suara" aria-pressed="true" aria-label={t.suara} /></Baris>
        <Baris nama={t.alam}><input type="range" name="alam" min="0" max="100" step="5" defaultValue="50" /></Baris>
        <button type="reset" className="tiga-d">{t.reset}</button>
      </form>
    </>
  );
}
