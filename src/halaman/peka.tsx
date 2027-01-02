"use client";
import { useEffect } from "react";
import { angkat } from "./angkat";

/** Halaman baca yang bereaksi: cahaya mengikuti kursor, daftar isi mengikuti bacaan, dan foto yang diklik mendekat. Tanpa ini semuanya tetap terbaca. */
export function Peka() {
  useEffect(() => {
    const batal = new AbortController(), o = { signal: batal.signal, passive: true };

    // tautan [data-ikuti] menuju bagian yang sedang dibaca; titik merahnya pindah ke sana
    const ikuti = [...document.querySelectorAll<HTMLElement>("[data-ikuti]")].map((d) => ({ d, a: [...d.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')] }));
    const baca = () => {
      for (const { d, a } of ikuti) {
        let kini = a[0];
        for (const x of a) if ((document.getElementById(decodeURIComponent(x.hash.slice(1)))?.getBoundingClientRect().top ?? Infinity) < innerHeight * 0.35) kini = x;
        if (!kini || kini.ariaCurrent === "true") continue;
        a.forEach((x) => (x.ariaCurrent = x === kini ? "true" : null));
        d.style.setProperty("--kini", `${kini.offsetTop + Math.min(kini.offsetHeight, 28) / 2}px`);
      }
    };
    let menunggu = 0;
    const jadwal = () => { menunggu ||= requestAnimationFrame(() => { menunggu = 0; baca(); }); };
    if (ikuti.length) { baca(); addEventListener("scroll", jadwal, o); addEventListener("resize", jadwal, o); }

    document.addEventListener("click", (e) => { const t = (e.target as Element).closest<HTMLElement>(".angkat"); if (t) angkat(t); }, o);

    const gerak = matchMedia("(prefers-reduced-motion: no-preference) and (hover: hover)");
    const sinar = document.querySelector<HTMLElement>(".sinar");
    let bingkai = 0, x = 0, y = 0, kx = 0, ky = 0;
    const langkah = () => {
      kx += (x - kx) * 0.08; ky += (y - ky) * 0.08;
      if (sinar) sinar.style.translate = `${-kx * 26}px ${-ky * 18}px`;
      bingkai = Math.hypot(x - kx, y - ky) > 0.002 ? requestAnimationFrame(langkah) : 0;
    };
    addEventListener("pointermove", (e) => {
      if (!gerak.matches || e.pointerType === "touch") return;
      x = (e.clientX / innerWidth) * 2 - 1; y = (e.clientY / innerHeight) * 2 - 1;
      bingkai ||= requestAnimationFrame(langkah);
    }, o);
    document.documentElement.addEventListener("pointerleave", () => { if (!gerak.matches) return; x = y = 0; bingkai ||= requestAnimationFrame(langkah); }, o);
    return () => { batal.abort(); cancelAnimationFrame(bingkai); cancelAnimationFrame(menunggu); };
  }, []);
  return null;
}
