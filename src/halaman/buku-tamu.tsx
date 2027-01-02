"use client";
import { type FormEvent, useEffect, useRef, useState } from "react";
import type { Bahasa } from "@/konten/karya";
import { KOMENTAR, KONTAK, TEKS } from "@/konten/situs";

type Komentar = { nama: string; pesan: string; waktu: string };
type Turnstile = { render(el: HTMLElement, o: Record<string, unknown>): string; remove(id: string): void };
declare global { interface Window { turnstile?: Turnstile } }

let skrip: Promise<void> | undefined;
/** Pemeriksa spam diambil saat formulir mulai diisi, bukan saat halaman dibuka. */
const muatTurnstile = () => (skrip ??= new Promise<void>((beres, gagal) => {
  const s = document.createElement("script");
  s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
  s.onload = () => beres();
  s.onerror = () => { skrip = undefined; s.remove(); gagal(new Error("Turnstile tidak termuat")); };
  document.head.append(s);
}));
async function ambilToken(wadah: HTMLElement) {
  await muatTurnstile();
  let id = "";
  const token = new Promise<string>((beres, gagal) => {
    id = window.turnstile!.render(wadah, { sitekey: KOMENTAR.kunci, appearance: "interaction-only", callback: beres, "error-callback": () => gagal(new Error("Turnstile gagal")) });
  });
  return token.finally(() => window.turnstile!.remove(id));
}

export function BukuTamu({ bahasa }: { bahasa: Bahasa }) {
  const t = TEKS[bahasa].beranda.buku, surel = <a href={KONTAK[0][1]}>{KONTAK[0][2]}</a>;
  const bagian = useRef<HTMLElement>(null), wadah = useRef<HTMLDivElement>(null);
  const [siap, aturSiap] = useState(false), [dekat, aturDekat] = useState(false);
  const [daftar, aturDaftar] = useState<Komentar[] | "gagal">();
  const [kirim, aturKirim] = useState<"" | "jalan" | "berhasil" | "gagal">("");

  useEffect(() => {
    aturSiap(true);
    const o = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      o.disconnect();
      aturDekat(true);
      fetch(`${KOMENTAR.url}/komentar`).then((r) => (r.ok ? r.json() : Promise.reject(r.status))).then(aturDaftar).catch(() => aturDaftar("gagal"));
    }, { rootMargin: "100%" });
    o.observe(bagian.current!);
    return () => o.disconnect();
  }, []);

  async function saatKirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, isi = Object.fromEntries(new FormData(form)) as Record<"nama" | "pesan", string>;
    for (const n of ["nama", "pesan"] as const) if (!isi[n].trim()) {
      const el = form.elements.namedItem(n) as HTMLInputElement;
      el.setCustomValidity(t.kosong);
      el.reportValidity();
      return;
    }
    if (kirim === "jalan") return;
    aturKirim("jalan");
    try {
      const token = await ambilToken(wadah.current!);
      const r = await fetch(`${KOMENTAR.url}/komentar`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...isi, token }) });
      if (!r.ok) throw new Error(String(r.status));
      form.reset();
      aturKirim("berhasil");
    } catch { aturKirim("gagal"); }
  }

  return (
    <section className={`buku ${dekat ? "dekat" : ""}`} id="buku-tamu" aria-labelledby="j-buku" ref={bagian}>
      <div>
        <h2 id="j-buku">{t.judul}</h2><p>{t.pembuka}</p>
        {siap ? (
          <form onSubmit={saatKirim} onFocus={() => { muatTurnstile().catch(() => {}); }} onInput={(e) => (e.target as HTMLInputElement).setCustomValidity("")}>
            <label htmlFor="b-nama">{t.nama}</label><input id="b-nama" name="nama" required maxLength={60} autoComplete="name" />
            <label htmlFor="b-pesan">{t.pesan}</label><textarea id="b-pesan" name="pesan" required maxLength={500} />
            <div ref={wadah} />
            <button aria-disabled={kirim === "jalan"}>{kirim === "jalan" ? t.mengirim : t.kirim}</button>
            <p role="status">{kirim === "berhasil" ? t.berhasil : kirim === "gagal" ? <>{t.gagal} {surel}</> : null}</p>
            <small>{t.catatan}</small>
          </form>
        ) : <p>{t.tanpaJs} {surel}</p>}
      </div>
      {daftar === "gagal" || daftar?.length === 0 ? <p>{daftar.length ? t.gagalMuat : t.belumAda}</p> : (
        <ol>{(daftar as Komentar[] | undefined)?.map((k) => (
          <li key={k.waktu + k.nama}><p>{k.pesan}</p><small><b>{k.nama}</b>, {new Date(k.waktu).toLocaleDateString(bahasa === "id" ? "id-ID" : "en-GB", { dateStyle: "long" })}</small></li>
        ))}</ol>
      )}
    </section>
  );
}
