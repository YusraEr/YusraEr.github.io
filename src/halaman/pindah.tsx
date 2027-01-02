import { readFileSync } from "node:fs";
import { join } from "node:path";

const isi = readFileSync(join(process.cwd(), "src/halaman/pindah-skrip.js"), "utf8").replace(/^\s*(\/\/|\/\*\*).*$/gm, "").replace(/\n\s+/g, "\n");
const IZIN = "@media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto } }";
/**
 * Isi <head>: izin dan skrip perpindahan halaman. Keduanya harus terbaca sebelum gambar pertama halaman baru; bila izinnya menunggu
 * berkas CSS atau isi halaman, Chrome kadang sudah membatalkan transisinya. Baris "expect" menahan gambar pertama sampai #utama lengkap.
 */
export const Pindah = () => (
  // eslint-disable-next-line @next/next/no-head-element -- App Router: <head> biasa memang cara yang benar di layout akar
  <head>
    <style dangerouslySetInnerHTML={{ __html: IZIN }} />
    <link rel="expect" href="#utama" {...{ blocking: "render" }} />
    <script dangerouslySetInnerHTML={{ __html: isi }} />
  </head>
);
