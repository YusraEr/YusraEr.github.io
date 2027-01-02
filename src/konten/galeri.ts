import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Bahasa } from "./karya";

/** Panjang dan lebar berkas WebP, dari kepala berkasnya. */
function ukuran(b: Buffer): [number, number] {
  const jenis = b.toString("latin1", 12, 16);
  if (jenis === "VP8X") return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  if (jenis === "VP8L") { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
}
/** Ukuran gambar di public/, dari alamatnya di situs. */
export const ukuranGambar = (src: string) => ukuran(readFileSync(join(process.cwd(), "public", src)));
type Foto = { berkas: string; contoh?: boolean } & Record<Bahasa, [pendek: string, alt: string]>;
/** Foto pribadi: berkasnya di public/images/gallery, urutan dan keterangannya di konten/galeri.json. contoh = pengisi sementara, hanya tampil di kamar gelap. */
export const semuaFoto = () => (JSON.parse(readFileSync(join(process.cwd(), "konten/galeri.json"), "utf8")) as Foto[]).map((f) => {
  const src = `/images/gallery/${f.berkas}.webp`, [lebar, tinggi] = ukuranGambar(src);
  return { ...f, src, lebar, tinggi };
});
