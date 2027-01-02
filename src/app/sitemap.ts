import { semuaKarya } from "@/konten/karya";
import { ALAMAT } from "@/konten/situs";
import { semuaTulisan } from "@/konten/tulisan";

export const dynamic = "force-static";
export default function sitemap() {
  const dua = ["/", "/work/", "/about/", ...semuaKarya().map((k) => `/work/${k.slug}/`)];
  return [
    ...dua.flatMap((j) => [j, `/en${j}`].map((url) => ({ url: ALAMAT + url, alternates: { languages: { id: ALAMAT + j, en: `${ALAMAT}/en${j}` } } }))),
    ...["/blog/", "/gallery/"].map((j) => ({ url: ALAMAT + j })),
    ...semuaTulisan().map((t) => ({ url: `${ALAMAT}/blog/${t.slug}/`, lastModified: t.tanggal })),
  ];
}
