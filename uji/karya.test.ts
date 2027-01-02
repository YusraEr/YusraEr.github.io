import test from "node:test";
import assert from "node:assert/strict";
import { bacaKarya, semuaKarya } from "../src/konten/karya.ts";

const contoh = (ubah = (s: string) => s) =>
  ubah(`---
kategori: desain
tahun: "2026"
judul:
  id: Judul
  en: Title
ringkasan:
  id: Ringkas
  en: Short
peran:
  id: Desainer
  en: Designer
gambar:
  - src: /a.webp
    id: Gambar
    en: Picture
---
Isi

{/* en */}

Body
`);
const ada = () => true;
const tidakAda = () => false;

test("karya lengkap terbaca dalam dua bahasa", () => {
  const k = bacaKarya("a.mdx", contoh(), ada);
  assert.equal(k?.slug, "a");
  assert.deepEqual(k?.isi, { id: "Isi", en: "Body" });
});

for (const [kolom, ubah] of [
  ["judul.id", (s: string) => s.replace("id: Judul", 'id: ""')],
  ["ringkasan.en", (s: string) => s.replace("  en: Short\n", "")],
  ["tahun", (s: string) => s.replace('tahun: "2026"\n', "")],
  ["kategori", (s: string) => s.replace("desain", "lain")],
  ["isi.en", (s: string) => s.replace("Body", "")],
] as const)
  test(`kolom ${kolom} yang kosong menggagalkan build dan disebut`, () => {
    assert.throws(
      () => bacaKarya("a.mdx", contoh(ubah), ada),
      (e: Error) => e.message.includes("konten/karya/a.mdx") && e.message.includes(kolom),
    );
  });

test("gambar yang tidak ada menggagalkan build", () => {
  assert.throws(() => bacaKarya("a.mdx", contoh(), tidakAda), /gambar\[0\]\.src/);
});

test("karya privat tidak terbit, dan gambarnya tidak boleh ada di public/", () => {
  const privat = contoh((s) => s.replace("tahun:", "privat: true\ntahun:"));
  assert.equal(bacaKarya("a.mdx", privat, tidakAda), null);
  assert.throws(() => bacaKarya("a.mdx", privat, ada), /gambar\[0\]\.src/);
});

test("slug proyek lama tetap ada", () => {
  const slug = semuaKarya().map((k) => k.slug);
  for (const lama of ["buangkit", "ticket", "stroke-prediction", "depressive-disorder-prediction"]) assert.ok(slug.includes(lama), lama);
});
