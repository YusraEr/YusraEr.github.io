// Lintasan kamera dan lensa Meja -> Temuan. Fungsi murni: t dari 0 sampai 1.
// Satuan: 1 = 5 cm. Sumbu y ke atas, z ke arah pengamat.
export const GRAFIK = { lebar: 5.2, tinggi: 7.28, pos: [5.65, 0.11, -1.7], putar: -0.1 };
export const TITIK = [1165, 760]; // titik pencilan, dalam piksel kertas 1500 x 2100

export const NAMA = { lebar: 8.1, tinggi: 5.7, pos: [-0.35, 0.13, 0.2], putar: 0.075, piksel: [3000, 2110] };
// bidang di kertas nama: teks dan letaknya dipakai gambar maupun tautan HTML
export const BIDANG = { baris: 1895, huruf: 118, isi: [['Data', 120], ['Desain grafis', 560], ['Tulisan', 1470]] };
/** Bagian lintasan yang dipakai di beranda; sisanya digantikan transisi. */
export const RENTANG = { meja: [0, 0.82], data: [0.3, 0.82], desain: [0.3, 0.82], ruang: [0, 0.84], malam: [0.84, 1] };
export const satuan = (a) => a.map((v) => v / Math.hypot(...a));
// susunan cahaya tiap meja: matahari lewat jendela, dan daun yang membayanginya
export const SORE_MEJA = { warna: 0xffb878, daya: 7000, arah: [-0.8, 0.5, -0.34], pusat: [0.6, 0, 0.9], daun: [-1, 1.6, 0.5], putarDaun: [0.3, 1.1, 0.5], skalaDaun: 0.62, ruang: 0.34, putarRuang: 0 };
export const SORE_DATA = { warna: 0xff9f58, daya: 7600, arah: [-0.86, 0.36, -0.3], pusat: [1.4, 0, 0.4], daun: [0.4, 1.9, -1.2], putarDaun: [0.9, 2.4, 0.2], skalaDaun: 0.6, ruang: 0.42, putarRuang: 0 };
export const SENJA_DESAIN = { warna: 0xff7f4a, daya: 6200, arah: [-0.88, 0.3, -0.25], pusat: [2.4, 0, 0.3], daun: [1.2, 2.1, 1.5], putarDaun: [0.2, 0.6, 1.1], skalaDaun: 0.6, ruang: 0.48, putarRuang: 1.2 };
export const sudutPandang = (potret) => (potret ? 46 : 32);

/** Piksel pada kertas grafik -> [x, z] di meja. */
export function diKertas(px, py) {
  const x = (px / 1500 - 0.5) * GRAFIK.lebar, z = (py / 2100 - 0.5) * GRAFIK.tinggi;
  const c = Math.cos(GRAFIK.putar), s = Math.sin(GRAFIK.putar);
  return [GRAFIK.pos[0] + x * c + z * s, GRAFIK.pos[2] - x * s + z * c];
}

/** Kurva Hermite lewat kunci [t, nilai[], diam?]; kecepatan nol di ujung dan di kunci "diam". */
export function kurva(kunci, t) {
  let i = 0;
  while (i < kunci.length - 2 && t > kunci[i + 1][0]) i++;
  const arah = (k, j) => {
    if (k === 0 || k === kunci.length - 1 || kunci[k][2]) return 0;
    return (kunci[k + 1][1][j] - kunci[k - 1][1][j]) / (kunci[k + 1][0] - kunci[k - 1][0]);
  };
  const [a, va] = kunci[i], [b, vb] = kunci[i + 1], h = b - a;
  const u = Math.min(1, Math.max(0, (t - a) / h)), u2 = u * u, u3 = u2 * u;
  return va.map((v, j) => (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h * arah(i, j) + (3 * u2 - 2 * u3) * vb[j] + (u3 - u2) * h * arah(i + 1, j));
}

const temuan = diKertas(TITIK[0], TITIK[1] + 55), titik = diKertas(...TITIK);
const DIAM = true;
const kamera = [
  [0, [0.2, 13.2, 3.9, 0.2, 0, 0.15]],
  [0.1, [0.5, 12.9, 3.7, 0.45, 0, 0.05]],
  [0.36, [4.4, 10.0, 1.1, 4.5, 0, -2.7]],
  [0.66, [5.9, 8.5, 0.5, 5.75, 0, -2.45], DIAM],
  [0.82, [6.0, 8.2, 0.35, 5.85, 0, -2.5], DIAM],
  [1, [titik[0] + 0.02, 1.75, titik[1] + 0.25, titik[0], 0, titik[1]]],
];
// layar tegak: bidang pandang 46 derajat, kamera lebih tinggi supaya lebar kertas masuk
const kameraPotret = [
  [0, [0.1, 18.6, 3.9, 0.1, 0, 0.6]],
  [0.1, [0.4, 18.2, 3.7, 0.35, 0, 0.5]],
  [0.36, [4.6, 13.2, 1.4, 4.7, 0, -1.9]],
  [0.66, [6.1, 11.2, 0.9, 6.0, 0, -1.6], DIAM],
  [0.82, [6.2, 10.8, 0.75, 6.1, 0, -1.65], DIAM],
  [1, [titik[0] + 0.02, 1.75, titik[1] + 0.25, titik[0], 0, titik[1]]],
];
// titik di meja yang dilihat lewat pusat lensa, lalu tinggi lensa dan arah gagang
const sasaran = [
  [0, [0.146, -0.4, 1.07, 0.78]],
  [0.1, [0.5, -0.42, 1.1, 0.78]],
  [0.36, [...diKertas(560, 330), 1.3, 0.62]],
  [0.52, [...diKertas(700, 1010), 1.2, 0.72]],
  [0.66, [...temuan, 1.1, 0.95], DIAM],
  [0.82, [...temuan, 1.1, 0.95], DIAM],
  [1, [...titik, 1.0, 0.98]],
];

/** keadaan(t) untuk satu adegan: kamera, lensa di garis pandang, dan fokusnya. jalur(t, potret) -> [kamera, lihat] sebagai enam angka. */
const dariJalur = (jalur, sasaran, bukaan = () => 5.6) => (t, potret = false) => {
  const k = jalur(t, potret), [gx, gz, y, arah] = kurva(sasaran, t);
  const dt = 0.004, sebelum = kurva(sasaran, Math.max(0, t - dt)), sesudah = kurva(sasaran, Math.min(1, t + dt));
  const vx = (sesudah[0] - sebelum[0]) / (2 * dt), vz = (sesudah[1] - sebelum[1]) / (2 * dt);
  const f = y / k[1]; // lensa ditaruh di garis pandang kamera -> sasaran
  return {
    kamera: k.slice(0, 3),
    lihat: k.slice(3),
    bukaan: bukaan(t),
    lensa: [gx + (k[0] - gx) * f, y, gz + (k[2] - gz) * f],
    // lensa sedikit miring searah gerak, seperti dipegang tangan
    putar: [0.05 + 0.006 * vz, arah, 0.03 - 0.006 * vx],
    fokus: [gx, 0.4, gz],
  };
};
export const buatKeadaan = (datar, tegak, sasaran, bukaan) => dariJalur((t, potret) => kurva(potret ? tegak : datar, t), sasaran, bukaan);
export const keadaan = buatKeadaan(kamera, kameraPotret, sasaran, (t) => 5.6 + 16 * Math.max(0, (t - 0.82) / 0.18));

// --- Karya Data: dari pasak merah ke cetakan SpineX-YSR
// 20 pasak, satu merah: 4,87% kasus stroke kira-kira satu dari dua puluh
export const PASAK = [1.95, 2.95], MERAH_KE = 13;
/** Alas pasak merah di dunia. */
export const ALAS_MERAH = (() => { const x = ((MERAH_KE % 10) - 4.5) * 0.45, z = 0.3, c = Math.cos(0.05), s = Math.sin(0.05); return [PASAK[0] + x * c + z * s, 0.35, PASAK[1] - x * s + z * c]; })();

/** Piksel di tangkapan dashboard SpineX-YSR -> [x, z] di meja. */
export const cet = (x, y) => { const u = (x / 1440 - 0.5) * 5.93, v = (y / 960 - 0.5) * 3.95, a = Math.cos(-0.06), b = Math.sin(-0.06); return [3.15 + u * a + v * b, -0.95 - u * b + v * a]; };

const merah = [ALAS_MERAH[0], ALAS_MERAH[2]];
const angka = cet(1270, 372), kepala = cet(1130, 150);
export const keadaanData = buatKeadaan(
  [[0, [merah[0], 2.5, merah[1] + 0.12, merah[0], 0.9, merah[1]]], [0.3, [0.4, 14.2, 4.5, 0.4, 0, 0.35], DIAM], [0.46, [0.45, 14.0, 4.3, 0.45, 0, 0.3], DIAM],
    [0.68, [3.0, 7.6, 1.4, 2.9, 0, -0.95], DIAM], [0.82, [3.1, 7.4, 1.3, 3.0, 0, -0.97], DIAM], [1, [kepala[0], 0.95, kepala[1] + 0.12, kepala[0], 0, kepala[1]]]],
  [[0, [merah[0], 2.5, merah[1] + 0.12, merah[0], 0.9, merah[1]]], [0.3, [2.0, 19.0, 4.4, 2.0, 0, 0.9], DIAM], [0.46, [2.1, 18.7, 4.2, 2.1, 0, 0.85], DIAM],
    [0.68, [3.6, 11.2, 1.6, 3.5, 0, -0.2], DIAM], [0.82, [3.7, 10.9, 1.5, 3.6, 0, -0.22], DIAM], [1, [kepala[0], 0.95, kepala[1] + 0.12, kepala[0], 0, kepala[1]]]],
  [[0, [-3.4, 0.4, 1.3, 0.8]], [0.3, [-1.7, 1.5, 1.15, 0.85], DIAM], [0.46, [-1.6, 1.45, 1.15, 0.85], DIAM], [0.68, [...angka, 1.05, 0.75], DIAM], [0.82, [...angka, 1.05, 0.75], DIAM], [1, [angka[0] + 2.2, angka[1] + 1.2, 0.9, 0.6]]],
  (t) => 5.6 + 20 * Math.max(0, 1 - t / 0.2, (t - 0.82) / 0.18),
);

// --- Karya Desain: dari kipas warna ke poster Sirath, lalu masuk ke langit malam poster khutbah
export const KIPAS = [-1.75, 0.08, 2.5];
const kartu = (r, y) => { const a = (-15 * Math.PI) / 180, x0 = -Math.sin(a) * y + r * Math.cos(a), z0 = -(Math.cos(a) * y + r * Math.sin(a)), c = Math.cos(0.45), s = Math.sin(0.45); return [KIPAS[0] + 1.05 * (x0 * c + z0 * s), KIPAS[2] + 1.05 * (-x0 * s + z0 * c)]; };
const kuning = kartu(0.3, 2.5), huruf = [2.0, 0.55], malam = [4.15, -2.75];
export const keadaanDesain = buatKeadaan(
  [[0, [kuning[0], 1.0, kuning[1] + 0.1, kuning[0], 0.2, kuning[1]]], [0.3, [1.0, 14.4, 4.3, 1.0, 0, 0.2], DIAM], [0.46, [1.05, 14.2, 4.2, 1.05, 0, 0.15], DIAM],
    [0.68, [2.5, 7.4, 2.7, 2.4, 0, 0.6], DIAM], [0.82, [2.55, 7.2, 2.6, 2.45, 0, 0.58], DIAM], [1, [malam[0], 1.1, malam[1] + 0.1, malam[0], 0, malam[1]]]],
  [[0, [kuning[0], 1.0, kuning[1] + 0.1, kuning[0], 0.2, kuning[1]]], [0.3, [2.4, 19.2, 4.4, 2.4, 0, 0.8], DIAM], [0.46, [2.45, 18.9, 4.2, 2.45, 0, 0.75], DIAM],
    [0.68, [2.4, 11.0, 3.0, 2.3, 0, 1.2], DIAM], [0.82, [2.45, 10.7, 2.9, 2.35, 0, 1.18], DIAM], [1, [malam[0], 1.1, malam[1] + 0.1, malam[0], 0, malam[1]]]],
  [[0, [0.8, 1.2, 1.3, 0.8]], [0.3, [1.35, -2.6, 1.15, 0.9], DIAM], [0.46, [1.45, -2.5, 1.15, 0.9], DIAM], [0.68, [...huruf, 1.05, 0.7], DIAM], [0.82, [...huruf, 1.05, 0.7], DIAM], [1, [2.2, 1.8, 1.0, 0.7]]],
  (t) => 5.6 + 20 * Math.max(0, 1 - t / 0.2, (t - 0.82) / 0.18),
);

// --- Ruangan dan Malam: dari langit di jendela ke seluruh ruangan, lalu ke surat di bawah lampu
export const halus = (a, b, t) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
export const SURAT = { lebar: 8.4, tinggi: 5.95, pos: [2.6, 0.05, 2.2], putar: 0.08 };
export const JEND = { x: -17, y: 15, w: 15, h: 20 }, BOHLAM = [-2.96, 15.42, -2.7], SUMBU = [0.397, -0.88, 0.26]; // bohlam lampu belajar dan arah bukaan kapnya
/** Akhir kata terakhir di surat, tempat titik merah mendarat sebagai tanda titik; dalam piksel surat 2400 x 1700. */
export const tandaTitik = (ujung, [x0, y, z0]) => { const x = ((ujung + 52) / 2400 - 0.5) * 8.4, z = (1166 / 1700 - 0.5) * 5.95, c = Math.cos(0.08), s = Math.sin(0.08); return [x0 + x * c + z * s, y + 0.012, z0 - x * s + z * c]; };
export const UJUNG = 1558.4, JATUH_TITIK = [0.84, 0.95]; // lebar "kirim ke saya" pada 215 px; saat datang dan mendarat
const LONCAT = [[0, 0.42, 2.4], [0.42, 0.76, 1.3], [0.76, 1, 0.5]]; // [mulai, selesai, tinggi]
/** Jalan bola ke tempatnya di surat (u dari 0 sampai 1): melompat-lompat dari depan meja, jadi bola dan bayangannya tidak pernah lewat di kaca pembesar. */
export function letakTiba(u, [x, y, z]) {
  const ke = LONCAT.findIndex(([, b]) => u <= b), [a, b, h] = LONCAT[ke], s = (u - a) / (b - a);
  return { p: [x - 3 * (1 - u), y + 4 * h * s * (1 - s), z + 8.4 * (1 - u)], ke };
}
const aneh = [3.0, 0.75];
export const keadaanRuang = buatKeadaan(
  [[0, [JEND.x + 3.7, 21, 4, JEND.x + 3.7, 21, -20]], [0.3, [3.5, 15, 47, 1.5, 6.5, -4], DIAM], [0.5, [3.3, 14.6, 45, 1.5, 6.2, -4], DIAM], [0.84, [0.7, 15.4, 10.6, 0.7, 0.2, 1.3], DIAM], [1, [0.75, 15.0, 10.2, 0.75, 0.2, 1.3]]],
  [[0, [JEND.x + 3.7, 21, 4, JEND.x + 3.7, 21, -20]], [0.3, [1.5, 15, 60, 0.5, 5.5, -4], DIAM], [0.5, [1.4, 14.6, 58, 0.5, 5.2, -4], DIAM], [0.84, [2.4, 17.5, 10.6, 2.4, 0.2, 2.6], DIAM], [1, [2.4, 17.0, 10.2, 2.4, 0.2, 2.6]]],
  [[0, [12.6, 2.4, 0.42, 0.8]], [0.58, [12.6, 2.4, 0.42, 0.8], DIAM], [0.72, [8.6, 3.4, 3.0, 0.82]], [0.84, [...aneh, 1.1, 0.85], DIAM], [0.93, [5.75, 1.15, 1.1, 0.85], DIAM], [1, [5.8, 1.1, 1.1, 0.85]]],
  (t) => 5.6 + 6 * (1 - halus(0.5, 0.8, t)),
);

// --- Kamar gelap, adegan tersembunyi di Malam: kamera mundur dari surat ke foto yang dijemur
// tali = tinggi tiap talinya; pusat = tengahnya; muat = lebar yang tersedia; belok = x tempat talinya berbelok menjauh dari teks; lampu = tempat bola merah menggantung
export const GELAP = {
  datar: { kamera: [3, 11, 30], lihat: [3, 9.3, 0], tali: [15.9], pusat: 7.4, muat: 18.2, belok: -1.9, lampu: [-3.5, 12.9, 12] },
  tegak: { kamera: [3, 10, 32], lihat: [3, 8.2, 0], tali: [19.4, 12.9], pusat: 3, muat: 12, lampu: [2.62, 14.3, 12] },
};

// --- Meja ke Data dalam satu gerakan: bola melompat dari grafik ke papan pasak; kamera dan lensa mengikutinya tanpa berhenti di tengah jalan
export const JARAK = 16; // satu ubin kayu, supaya serat meja Data jatuh di tempat yang sama
export const LOMPAT = [0.1, 0.8], JARI_BOLA = [0.06, 0.18];
const campur = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u), keData = ([x, y, z]) => [x, y, z + JARAK];
const LEPAS = [titik[0], GRAFIK.pos[1] + 0.066, titik[1]], KEPALA = keData([ALAS_MERAH[0], ALAS_MERAH[1] + 0.585, ALAS_MERAH[2]]);
export function letakBola(t) {
  const s = Math.min(1, Math.max(0, (t - LOMPAT[0]) / (LOMPAT[1] - LOMPAT[0]))), u = 0.55 * s + 0.45 * halus(0, 1, s), p = campur(LEPAS, KEPALA, u);
  p[1] += 4 * 3.4 * u * (1 - u);
  return p;
}
export const jariBola = (t) => JARI_BOLA[0] + (JARI_BOLA[1] - JARI_BOLA[0]) * halus(0.15, 0.6, t);
export const keadaanJatuh = dariJalur((t, potret) => {
  const a = keadaan(RENTANG.meja[1], potret), b = keadaanData(RENTANG.data[0], potret), [x, y, z] = letakBola(t);
  // di layar lebar bola yang tinggi hampir keluar dari atas gambar, jadi kameranya ikut mundur
  const lihat = campur(campur(a.lihat, [x, 0, z - (potret ? 0 : 0.42 * y * halus(0.24, 0.5, t))], halus(0, 0.45, t)), keData(b.lihat), halus(0.4, 1, t));
  const jauh = campur(a.kamera.map((v, i) => v - a.lihat[i]), b.kamera.map((v, i) => v - b.lihat[i]), halus(0.3, 1, t));
  return [...lihat.map((v, i) => v + jauh[i]), ...lihat];
}, [[0, [...temuan, 1.1, 0.95]], [0.2, [temuan[0] - 3.6, temuan[1] + 0.6, 1.25, 0.92]], [0.58, [-2.6, 9, 1.3, 0.86]], [0.78, [-4.3, 13.4, 1.25, 0.86]], [1, [-1.7, 1.5 + JARAK, 1.15, 0.85]]]);

// --- Data ke Desain: titik-titik terangkat, menyeberang, dan mendarat sebagai poster; z dihitung dari meja Data
export const keadaanAlih = buatKeadaan(
  [[0, [3.1, 7.4, 1.3, 3.0, 0, -0.97]], [0.18, [-0.7, 6.6, 4.7, -1.1, 0, 2.2]], [0.4, [0.9, 9.6, 12.0, 0.7, 0.5, 8.6]], [0.62, [2.3, 7.6, 19.6, 2.2, 0, 17.0], DIAM], [0.84, [2.2, 7.1, 19.7, 2.1, 0, 17.2], DIAM], [1, [1.0, 14.4, JARAK + 4.3, 1.0, 0, JARAK + 0.2]]],
  [[0, [3.7, 10.9, 1.5, 3.6, 0, -0.22]], [0.18, [-0.9, 9.8, 5.0, -1.2, 0, 2.3]], [0.4, [0.9, 14.0, 12.0, 0.7, 0.5, 8.8]], [0.62, [2.3, 10.6, 19.9, 2.2, 0, 17.3], DIAM], [0.84, [2.2, 10.0, 20.1, 2.1, 0, 17.5], DIAM], [1, [2.4, 19.2, JARAK + 4.4, 2.4, 0, JARAK + 0.8]]],
  [[0, [...angka, 1.05, 0.75]], [0.22, [3.4, 3.4, 1.2, 0.8]], [0.58, [7.4, 15.6, 1.3, 0.8]], [0.82, [7.0, 15.0, 1.3, 0.85]], [1, [1.35, JARAK - 2.6, 1.15, 0.9]]],
);
/** matrix3d CSS yang menempelkan elemen seukuran NAMA.piksel ke kertas nama pada gambar lebar x tinggi. geser = pergeseran kamera dari lintasannya. */
export function matriksNama(t, lebar, tinggi, potret, geser = [0, 0, 0]) {
  const { kamera: asal, lihat } = keadaan(t, potret), kamera = asal.map((v, i) => v + geser[i]);
  const kurang = (a, b) => a.map((v, i) => v - b[i]), titik = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const silang = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // arah atas diambil dari kamera asalnya: kamera ini hampir tegak lurus ke meja, jadi dengan [0, 1, 0] gambar ikut berputar saat digeser
  const semula = satuan(kurang(lihat, asal)), tegakLurus = silang(satuan(silang(semula, [0, 1, 0])), semula);
  const depan = satuan(kurang(lihat, kamera)), kanan = satuan(silang(depan, tegakLurus)), atas = silang(kanan, depan);
  const skala = tinggi / 2 / Math.tan((sudutPandang(potret) * Math.PI) / 360);
  const layar = (v) => {
    const jauh = titik(v, depan);
    return [(lebar / 2) * jauh + skala * titik(v, kanan), (tinggi / 2) * jauh - skala * titik(v, atas), 0, jauh];
  };
  const c = Math.cos(NAMA.putar), s = Math.sin(NAMA.putar);
  const x = [(c * NAMA.lebar) / NAMA.piksel[0], 0, (-s * NAMA.lebar) / NAMA.piksel[0]];
  const y = [(s * NAMA.tinggi) / NAMA.piksel[1], 0, (c * NAMA.tinggi) / NAMA.piksel[1]];
  const sudut = NAMA.pos.map((v, i) => v - (x[i] * NAMA.piksel[0] + y[i] * NAMA.piksel[1]) / 2);
  return [...layar(x), ...layar(y), 0, 0, 1, 0, ...layar(kurang(sudut, kamera))];
}
