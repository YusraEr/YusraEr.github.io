import { ALAMAT } from "@/konten/situs";

export const dynamic = "force-static";
export default function robots() {
  return { rules: [{ userAgent: "*" }], sitemap: `${ALAMAT}/sitemap.xml` };
}
