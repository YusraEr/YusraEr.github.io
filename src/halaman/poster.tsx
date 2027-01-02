"use client";
import { useEffect, useRef } from "react";
import { hidupkan } from "./kedalaman";

/** Cetakan foto yang terangkat dari meja. dalam = peta kedalaman; tanpa itu kertasnya tetap terangkat, isinya datar. klik = bisa didekatkan, lihat angkat.ts. */
export function Poster({ src, dalam, alt, rupa = "", malas, klik }: { src: string; dalam?: string; alt: string; rupa?: string; malas?: boolean; klik?: boolean }) {
  const gambar = useRef<HTMLImageElement>(null), kanvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => (dalam ? hidupkan(kanvas.current!, gambar.current!, dalam) : undefined), [dalam]);
  const isi = <><img ref={gambar} src={src} alt={alt} loading={malas ? "lazy" : undefined} />{dalam && <canvas ref={kanvas} aria-hidden="true" />}</>;
  return <div className={`terangkat ${rupa}`}>{klik ? <button type="button" className="cetak angkat" aria-haspopup="dialog" data-dalam={dalam}>{isi}</button> : <div className="cetak">{isi}</div>}</div>;
}
