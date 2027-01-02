import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

export type Tulisan = { slug: string; judul: string; ringkasan: string; tanggal: string; topik: string; kelompok: string; menit: number; isi: string };

/** Topik di tiap tulisan (kolom tag) dikumpulkan menjadi beberapa baris di halaman Tulisan. Topik yang belum terdaftar masuk "Lainnya". */
export const KELOMPOK: Record<string, string[]> = {
  Pengujian: ["Software Testing", "Automasi", "API Testing", "UI/UX", "Quality Assurance", "Development"],
  "Machine learning": ["Machine Learning", "Machine Learning Dasar", "Evaluasi Model", "MLOps"],
  Data: ["Data Science", "Data Analysis", "Data Storytelling", "Pengambilan Data", "Big Data", "Etika"],
  Kuliah: ["Karir"],
};
const kelompokDari = (topik: string) => Object.keys(KELOMPOK).find((k) => KELOMPOK[k].includes(topik)) ?? "Lainnya";

/** Semua tulisan, terbaru dulu. */
export function semuaTulisan(): Tulisan[] {
  const folder = path.join(process.cwd(), "konten/tulisan");
  return fs
    .readdirSync(folder)
    .filter((nama) => nama.endsWith(".mdx") && !nama.startsWith("."))
    .map((nama) => {
      const { data, content } = matter(fs.readFileSync(path.join(folder, nama), "utf8"));
      return { slug: nama.replace(/\.mdx$/, ""), judul: data.title, ringkasan: data.summary, tanggal: data.publishedAt, topik: data.tag, kelompok: kelompokDari(data.tag), menit: Math.max(1, Math.round(content.split(/\s+/).length / 200)), isi: content };
    })
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal));
}
export const tanggal = (iso: string, bahasa: "id" | "en") =>
  new Date(iso).toLocaleDateString(bahasa === "id" ? "id-ID" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
