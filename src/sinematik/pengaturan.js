// Panel pengaturan di navigasi beranda. Nilai bawaannya ada di formulirnya sendiri (halaman/pengaturan.tsx), jadi tombol "ke awal" cukup mereset formulir.
const SIMPAN = 'pengaturan';

/** Mengembalikan satu objek yang isinya ikut berubah: { blur 0..1, redup, kedip, kursor, alam 0..1, kualitas: 'otomatis' | 'tajam' | 'hemat' }. */
export function siapkanPengaturan(form, { signal }) {
  const medan = [...form.elements].filter((e) => e.name), aturan = {};
  const baca = () => { for (const e of medan) aturan[e.name] = e.type === 'checkbox' ? e.checked : e.type === 'range' ? e.value / 100 : e.value; form.querySelector('output').value = `${form.elements.blur.value}%`; };
  try { const lama = JSON.parse(localStorage[SIMPAN] ?? '{}'); for (const e of medan) if (e.name in lama) { if (e.type === 'checkbox') e.checked = lama[e.name]; else e.value = e.type === 'range' ? lama[e.name] * 100 : lama[e.name]; } } catch { /* penyimpanan diblokir atau rusak: pakai bawaan */ }
  baca();
  form.addEventListener('input', () => { baca(); try { localStorage[SIMPAN] = JSON.stringify(aturan); } catch { /* berlaku untuk kunjungan ini saja */ } }, { signal });
  form.addEventListener('reset', () => setTimeout(() => { baca(); try { delete localStorage[SIMPAN]; } catch { /* sama */ } }), { signal }); // isinya baru kembali setelah peristiwa ini
  return aturan;
}
