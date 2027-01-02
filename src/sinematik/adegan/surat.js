// Gerak surat yang jatuh. Fungsi murni: u dari 0 (di atas gambar) sampai 1 (rata di meja).
// Kertas jatuh seperti ayunan: menukik cepat di tengah, hampir berhenti dan paling miring di ujungnya, lalu meluncur balik.
import { Quaternion, Vector3 } from 'three';
import { SURAT } from '../lintasan.js';

export { SURAT };
const ATAS = new Vector3(0, 1, 0), AYUN = 3.5 * Math.PI, TINGGI = 27;
const halus = (a, b, t) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
// makin dekat ke meja makin pelan, karena udara di bawahnya menjadi bantalan
const maju = (u) => 1 - (1 - u) ** 1.5;
const arahAyun = (u) => 0.56 + 1.0 * (1 - maju(u)); // bidang ayunnya ikut berputar, tidak bolak-balik di satu garis
const putaran = (u) => SURAT.putar + 1.1 * (1 - maju(u)) ** 1.2 + 0.12 * Math.cos(AYUN * maju(u)) * (1 - u);

/** Bentuk lembar pada saat u: (x, z) di kertas rata -> titik setelah melengkung. tinggiDiam = bentuknya saat tergeletak. */
export function bentukSurat(u, tinggiDiam = () => 0) {
  const fase = AYUN * maju(u), sisa = 1 - halus(0.84, 1, u), laju = Math.sin(fase), L = 4.6;
  const a = arahAyun(u) + putaran(u) + 0.35 * Math.sin(fase * 0.5), c = Math.cos(a), s = Math.sin(a);
  // udara mendorong kedua tepi ke atas, paling kuat saat menukik; tepi belakangnya tertinggal dan berkibar
  const cekung = (0.3 + 0.95 * laju * laju) * sisa, kibar = 0.5 * laju * sisa, puntir = 0.22 * Math.sin(fase * 0.7 + 1) * sisa;
  return (x, z) => {
    const q = (x * c + z * s) / L, w = (-x * s + z * c) / L, susut = (2 / 3) * (cekung * cekung / L) * q ** 3; // panjang kertas tetap, jadi tepinya tertarik ke dalam
    return [x - susut * c, tinggiDiam(x, z) + cekung * q * q - kibar * q ** 3 + puntir * q * w, z - susut * s];
  };
}

/** Letak dan arah lembar pada saat u; lembar tidak pernah menembus meja. */
export function letakSurat(u) {
  const f = maju(u), fase = AYUN * f, sisa = 1 - f, a = arahAyun(u), d = new Vector3(Math.cos(a), 0, Math.sin(a));
  const p = new Vector3(...SURAT.pos).addScaledVector(d, -3.5 * Math.cos(fase)).add(new Vector3(3.4 * sisa, TINGGI * sisa + 2.1 * Math.cos(fase) ** 2, 8 * sisa));
  // miring seperti dasar mangkuk; menjelang mendarat tepi depannya terangkat, jadi tepi belakang menyentuh meja lebih dulu
  const miring = 0.66 * Math.cos(fase + 0.4 * halus(0.6, 0.85, u)) * (1 - halus(0.86, 1, u));
  const arah = new Quaternion().setFromUnitVectors(ATAS, ATAS.clone().addScaledVector(d, Math.tan(miring)).normalize()).multiply(new Quaternion().setFromAxisAngle(ATAS, putaran(u)));
  const bentuk = bentukSurat(u);
  let rendah = Infinity;
  for (const x of [-1, -0.5, 0, 0.5, 1]) for (const z of [-1, 0, 1]) rendah = Math.min(rendah, new Vector3(...bentuk((x * SURAT.lebar) / 2, (z * SURAT.tinggi) / 2)).applyQuaternion(arah).y + p.y);
  p.y += Math.max(0, SURAT.pos[1] - rendah);
  return { p, arah };
}
