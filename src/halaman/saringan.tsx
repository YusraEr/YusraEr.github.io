"use client";
import { type MouseEvent, useEffect, useState } from "react";

/** Saringan kategori yang tercatat di URL (?kategori=). Tanpa JavaScript semua karya tetap tampil. */
export function Saringan({ label, pilihan }: { label: string; pilihan: [string, string][] }) {
  const [aktif, setAktif] = useState("");
  useEffect(() => {
    const baca = () => {
      const k = new URLSearchParams(location.search).get("kategori") ?? "";
      setAktif(pilihan.some(([nilai]) => nilai === k) ? k : "");
    };
    baca();
    addEventListener("popstate", baca);
    return () => removeEventListener("popstate", baca);
  }, [pilihan]);
  useEffect(() => {
    for (const s of document.querySelectorAll<HTMLElement>("[data-kategori]")) s.hidden = aktif !== "" && s.dataset.kategori !== aktif;
  }, [aktif]);

  const pilih = (e: MouseEvent, nilai: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    history.pushState(null, "", nilai ? `?kategori=${nilai}` : location.pathname);
    setAktif(nilai);
  };
  return (
    <nav className="saringan" aria-label={label}>
      {pilihan.map(([nilai, nama]) => (
        <a key={nilai} href={nilai ? `?kategori=${nilai}` : "?"} aria-current={aktif === nilai ? "true" : undefined} onClick={(e) => pilih(e, nilai)}>{nama}</a>
      ))}
    </nav>
  );
}
