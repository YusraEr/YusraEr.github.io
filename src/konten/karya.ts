import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

export type Bahasa = "id" | "en";
export type Kategori = "data" | "desain";
type Dwibahasa = Record<Bahasa, string>;

export type Karya = {
  slug: string;
  kategori: Kategori;
  tahun: string;
  urutan: number;
  judul: Dwibahasa;
  ringkasan: Dwibahasa;
  peran: Dwibahasa;
  /** Catatan tulisan tangan di halaman Karya; boleh kosong. */
  catatan?: Dwibahasa;
  isi: Dwibahasa;
  tim: string[];
  tautan: (Dwibahasa & { url: string })[];
  /** utama: tampil besar di kepala halaman. dalam: peta kedalaman (putih = dekat), terisi sendiri bila ada berkas <nama>-dalam.webp di sebelah gambarnya. */
  gambar: (Dwibahasa & { src: string; utama?: boolean; dalam?: string })[];
};

const PEMISAH = "{/* en */}";

export function bacaKarya(nama: string, mentah: string, adaGambar: (src: string) => boolean): Karya | null {
  const { data, content } = matter(mentah);
  const slug = nama.replace(/\.mdx$/, "");
  const galat: string[] = [];
  const wajib = (kolom: string, nilai: unknown) => {
    if (typeof nilai !== "string" || !nilai.trim()) galat.push(kolom);
  };
  const keduanya = (kolom: string, nilai: Partial<Dwibahasa> | undefined) => {
    wajib(`${kolom}.id`, nilai?.id);
    wajib(`${kolom}.en`, nilai?.en);
  };

  const [id, en] = content.split(PEMISAH);
  const isi = { id: id.trim(), en: (en ?? "").trim() };
  const petanya = (src = "") => src.replace(/\.webp$/, "-dalam.webp");
  const gambar: Karya["gambar"] = (data.gambar ?? []).map((g: Karya["gambar"][number]) => (g.src?.endsWith(".webp") && adaGambar(petanya(g.src)) ? { ...g, dalam: petanya(g.src) } : g));
  const tautan: Karya["tautan"] = data.tautan ?? [];

  if (data.kategori !== "data" && data.kategori !== "desain") galat.push("kategori");
  wajib("tahun", data.tahun);
  keduanya("judul", data.judul);
  keduanya("ringkasan", data.ringkasan);
  keduanya("peran", data.peran);
  keduanya("isi", isi);
  gambar.forEach((g, i) => {
    keduanya(`gambar[${i}]`, g);
    // Repo dan folder public/ terbuka, jadi gambar karya privat tidak boleh ada di sana.
    if (adaGambar(g.src) === Boolean(data.privat)) galat.push(`gambar[${i}].src`);
  });
  tautan.forEach((t, i) => {
    keduanya(`tautan[${i}]`, t);
    wajib(`tautan[${i}].url`, t.url);
  });

  if (galat.length) throw new Error(`konten/karya/${nama}: periksa kolom ${galat.join(", ")}`);
  if (data.privat) return null;
  return { ...(data as Karya), slug, urutan: data.urutan ?? 99, tim: data.tim ?? [], isi, gambar, tautan };
}

export function semuaKarya(): Karya[] {
  const folder = path.join(process.cwd(), "konten/karya");
  return fs
    .readdirSync(folder)
    .filter((nama) => nama.endsWith(".mdx") && !nama.startsWith("."))
    .map((nama) =>
      bacaKarya(nama, fs.readFileSync(path.join(folder, nama), "utf8"), (src) =>
        fs.existsSync(path.join(process.cwd(), "public", src)),
      ),
    )
    .filter((k) => k !== null)
    .sort((a, b) => a.kategori.localeCompare(b.kategori) || a.urutan - b.urutan);
}
