// Dunia 3D beranda, digambar langsung tiap frame (WebGPU, atau WebGL 2 bila belum ada). Dua tempat: meja panjang berisi
// Meja, Data, dan Desain yang bersambung, dan ruangan berisi Ruangan dan Malam. Urutan dan pengaturannya di urutan.js.
import * as THREE from 'three/webgpu';
import { mix, pass, vec4 } from 'three/tsl';
import { ao } from 'three/examples/jsm/tsl/display/GTAONode.js';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';
import { GELAP, NAMA, halus, sudutPandang } from '../lintasan.js';
import { ambil } from '../unduhan.js';
import { ADEGAN, fokusGelap } from '../urutan.js';
import * as data from '../adegan/data.js';
import * as desain from '../adegan/desain.js';
import * as nama from '../adegan/nama.js';
import * as ruang from '../adegan/ruang.js';
import * as sebar from '../adegan/sebar.js';
import { ASET, HURUF, LAPIS_LUP, TANGAN, aturMutu, bahan, buatAlat, kuningan, permukaan, ubin } from './alat.js';
import { buatBola } from './bola.js';
import { buatFokus } from './fokus.js';
import { SKALA, buatLup } from './lup.js';
import { buatMatahari } from './matahari.js';
import { V, jepit, pegas } from './pegas.js';
import { buatUsik } from './usik.js';

const MODUL = { nama, data, desain, sebar, ruang }, RAD = Math.PI / 180;
const geser = ([x, y, z], dz) => [x, y, z + dz];
const letakMeja = (bagian) => ADEGAN.find((a) => a.nama === { nama: 'meja' }[bagian] || a.nama === bagian)?.z ?? 0;

/** tegak: layar potret. foto: isi kamar gelap, lihat adegan/gelap.js. aturan: pilihan pengunjung, lihat pengaturan.js; boleh berubah kapan saja. awal: nama adegan yang dibuka lebih dulu. saatMuat(0..1): kemajuan sampai semua adegan siap. Melempar galat bila GPU tidak bisa dipakai. */
export async function buatDunia(kanvas, { tegak, awal = ADEGAN[0].nama, saatMuat, saatGagal, saatPantul, foto = [], aturan }) {
  const ringan = matchMedia('(pointer: coarse)').matches, ukuranPeta = ringan ? 1024 : 2048;
  aturMutu(ringan ? 0.6 : 1);
  const perender = new THREE.WebGPURenderer({ canvas: kanvas, antialias: true, powerPreference: 'high-performance' });
  await perender.init();
  perender.toneMapping = THREE.ACESFilmicToneMapping; perender.toneMappingExposure = 1.05;
  perender.shadowMap.enabled = true; perender.shadowMap.type = THREE.PCFShadowMap;
  kanvas.addEventListener('webglcontextlost', saatGagal); perender.onDeviceLost = saatGagal;

  const kam = new THREE.PerspectiveCamera(sudutPandang(tegak), 1, 0.1, 160), usikDaftar = { meja: [], ruang: [] };
  kam.layers.enable(LAPIS_LUP);
  const [langit, kayu] = await Promise.all([ambil(`${ASET}/ruang.hdr`).then((u) => new HDRLoader().loadAsync(u)), permukaan('meja'), ...['800 20px', '650 20px', '500 20px'].map((f) => document.fonts.load(`${f} ${HURUF}`)), document.fonts.load(`20px ${TANGAN}`)]);
  langit.mapping = THREE.EquirectangularReflectionMapping;
  kuningan.envMap = langit; kuningan.envMapIntensity = 0.38; // tetap berkilau saat ruangannya gelap
  saatMuat?.(0.3);

  const buatTempat = (latar) => { const s = new THREE.Scene(); s.environment = langit; s.background = new THREE.Color(latar); return s; };
  const tempat = { meja: buatTempat(0x0c0906), ruang: buatTempat(0x020205) };
  const papan = new THREE.Mesh(ubin(new THREE.BoxGeometry(80, 1.2, 128), 16), bahan({ ...kayu, color: 0xe0a46c, roughness: 0.8 }));
  papan.position.set(0, -0.6, 16); papan.receiveShadow = true; tempat.meja.add(papan);
  const matahari = await buatMatahari(perender, tempat.meja, ukuranPeta), lup = await buatLup(ringan ? 640 : 1024), bola = buatBola(saatPantul, tegak), usik = { meja: buatUsik(usikDaftar.meja), ruang: buatUsik(usikDaftar.ruang) };
  saatMuat?.(0.5);

  // celah di antara benda sedikit digelapkan; kaca pembesar, yang menulis alfa 0, dikecualikan. Ponsel tidak memakainya.
  const lintas = pass(tempat.meja, kam), warna = lintas.getTextureNode('output'); let celah, tajam = warna;
  if (!ringan) {
    celah = ao(lintas.getTextureNode('depth'), null, kam); celah.resolutionScale = 0.5; celah.thickness.value = 0.5; celah.scale.value = 1;
    tajam = vec4(warna.rgb.mul(mix(1, celah.getTextureNode().r, warna.a)), 1);
  }
  /** Kedua tempat bergantian memakai satu bidang gambar, karena di layar rapat satu bidang saja sudah ratusan MB. */
  const fokus = buatFokus(perender, lintas, tajam, kam, aturan);
  function lukis(n, p) { lintas.scene = tempat[n]; if (celah) celah.radius.value = n === 'meja' ? 0.5 : 2.2; if (p) fokus.lukis(tempat[n], p, ukuran[2]); else fokus.hangatkan(tempat[n]); }
  await lintas.compileAsync(perender);
  /** Menyusun shader benda di GPU sebelum terlihat, supaya gerakan tidak tersendat saat pertama kali muncul. */
  async function siapkanShader(benda, n) {
    const disaring = []; benda.updateMatrixWorld(true);
    benda.traverse((o) => { if (o.frustumCulled) { o.frustumCulled = false; disaring.push(o); } }); // yang di luar pandangan pun disiapkan
    for (const [sasaran, kamera] of [[lintas.renderTarget, kam], [lup.isi, lup.kam]]) {
      perender.setRenderTarget(sasaran);
      const janji = perender.compileAsync(benda, kamera, tempat[n]);
      perender.setRenderTarget(null);
      await janji;
    }
    for (const o of disaring) o.frustumCulled = true;
  }

  // --- memuat: satu bagian pada satu waktu, mulai dari yang pertama terlihat
  const bagian = {}, cari = (n) => ADEGAN.find((a) => a.nama === n); let hancur = false, siap = Infinity, diminta = cari(awal);
  async function muat(n) {
    const di = n === 'ruang' ? 'ruang' : 'meja', adegan = tempat[di], z = letakMeja(n), g = new THREE.Group();
    g.position.z = n === 'sebar' ? 0 : z;
    const hasil = (await MODUL[n].bangun(buatAlat(g, usikDaftar[di]), { adegan, ukuranPeta, contoh: ringan ? 8 : 16, foto, tegak, z: [letakMeja('data'), letakMeja('desain')] })) ?? {};
    await siapkanShader(g, di);
    if (!Object.keys(bagian).some((x) => (x === 'ruang') === (di === 'ruang'))) for (const m of [lup.lup, bola.mesh]) await siapkanShader(m, di); // keduanya dipakai di dua tempat
    if (hancur) return;
    adegan.add(g); bagian[n] = hasil; saatMuat?.(0.5 + (0.45 * Object.keys(bagian).length) / Object.keys(MODUL).length);
  }
  const ada = (a) => !!a.perlu?.every((n) => bagian[n]);

  // --- keadaan
  let kini = diminta, waktu = 0, lamaWaktu = 0, lama = 0, detik = 0, rasio = 1, ukuran = [0, 0, 0], geserKam = [0, 0, 0], k, jauh = 10, pegang = null, disorot = false, digerakkan = false, padam = false, gelap = 0; // gelap: 0 sampai 1, seberapa jauh masuk kamar gelap
  const kursor = { ada: false, x: 0, y: 0 }, intip = V(), lajuIntip = V(), tujuIntip = V(), lihat = V(), asal = V(), depan = V(), kanan = V(), atas = V(), ATAS = V(0, 1, 0);
  const di = (y) => { const d = V(kursor.x * 2 - 1, 1 - kursor.y * 2, 0.5).unproject(kam).sub(kam.position).normalize(); return d.multiplyScalar((y - kam.position.y) / d.y).add(kam.position); };
  /** Kemajuan adegan n dilihat dari tempat sekarang: 0 sebelum, 1 sesudah. */
  const kemajuan = (n) => { const i = ADEGAN.findIndex((a) => a.nama === n), j = ADEGAN.indexOf(kini); return j < i ? 0 : j > i ? 1 : waktu; };
  const lupAktif = () => kini.tempat === 'meja' || waktu > 0.55;

  function keadaanKini() {
    k = kini.keadaan(waktu, tegak);
    if (kini.z) k = { ...k, kamera: geser(k.kamera, kini.z), lihat: geser(k.lihat, kini.z), lensa: geser(k.lensa, kini.z) };
    if (gelap) { const u = halus(0, 1, gelap), ke = GELAP[tegak ? 'tegak' : 'datar'], campur = (a, b) => a.map((v, i) => v + (b[i] - v) * u); k = { ...k, kamera: campur(k.kamera, ke.kamera), lihat: campur(k.lihat, ke.lihat) }; }
  }
  const penunjuk = new THREE.Raycaster(), arahKursor = () => { penunjuk.setFromCamera(new THREE.Vector2(kursor.x * 2 - 1, 1 - kursor.y * 2), kam); return penunjuk; };
  /** Yang ada di bawah kursor: 'bola', 'lup', 'lampu', atau null. */
  function sentuh(longgar = 0) {
    if (gelap) return bagian.ruang.gelap.kena(arahKursor()) >= 0 ? 'foto' : bagian.ruang.kena(penunjuk) ? 'lampu' : null;
    if (!lupAktif()) return null;
    if (bola.bisa(kini.nama) && bola.kena(di(bola.p.y), kam.position.distanceTo(bola.p), longgar)) return 'bola';
    if (lup.kena(di(lup.lup.position.y), longgar)) return 'lup';
    return kini.tempat === 'ruang' && bagian.ruang.kena(arahKursor()) ? 'lampu' : null;
  }

  function langkah(dt, pindah, hidup) {
    gelap = jepit(gelap + (padam && kini.nama === 'malam' ? dt : -dt) / 2.4, 0, 1); if (kini.nama !== 'malam') gelap = 0;
    // kamera mengikuti kursor; di layar sentuh ia bergeser pelan sendiri
    if (!aturan.kursor) tujuIntip.set(0, 0, 0); else if (kursor.ada) tujuIntip.set(kursor.x * 2 - 1, 1 - kursor.y * 2, 0); else tujuIntip.set(0.55 * Math.sin(detik * 0.42), 0.45 * Math.sin(detik * 0.31 + 1), 0);
    pegas(intip, lajuIntip, tujuIntip, 34, 9, dt);
    asal.set(...k.kamera); lihat.set(...k.lihat); jauh = asal.distanceTo(lihat);
    depan.copy(lihat).sub(asal).normalize(); kanan.copy(depan).cross(ATAS).normalize(); atas.copy(kanan).cross(depan);
    const ikut = Math.min(jauh, 30);
    kam.position.copy(asal).addScaledVector(kanan, intip.x * 0.085 * ikut * hidup).addScaledVector(atas, intip.y * 0.06 * ikut * hidup);
    geserKam = kam.position.clone().sub(asal).toArray(); kam.up.copy(atas); kam.lookAt(lihat); kam.updateMatrixWorld(); // lihat matriksNama

    const titik = (kursor.ada || pegang) && !gelap ? di : null, umum = { gelap, tarik: pegang?.apa === 'tali' ? arahKursor() : null, kamera: kam, nama: kini.nama, t: waktu, di: titik, pindah, jauh, detik, mata: kam.position, tinggiLensa: usik[kini.tempat].tinggiLensa };
    lup.langkah(k, { ...umum, pegang: pegang?.apa === 'lup' ? pegang : null, disorot }, dt);
    bola.langkah({ ...umum, di: di, pegang: pegang?.apa === 'bola' }, dt);
    usik[kini.tempat].langkah(titik && !pegang && !disorot ? di : null, dt);
    for (const n of kini.perlu) bagian[n].langkah?.(umum, dt);
  }

  /** Ukuran canvas dan potongan gambar: seperti object-fit: cover atas gambar 16:9 (9:16 di layar tegak). b.tinggi dan b.turun hanya dipakai render/diam.mjs. */
  function bingkai(w, h, b) {
    const r = tegak ? 9 / 16 : 16 / 9, tinggi = b.tinggi ?? Math.max(h, w / r), lebar = tinggi * r, mutu = aturan.kualitas, nisbah = Math.min(devicePixelRatio, ringan && mutu !== 'tajam' ? 1.75 : 2) * (mutu === 'tajam' ? 1 : mutu === 'hemat' ? 0.7 : rasio);
    if (ukuran[0] !== w || ukuran[1] !== h || ukuran[2] !== nisbah) { ukuran = [w, h, nisbah]; perender.setPixelRatio(nisbah); perender.setSize(w, h, false); }
    const p = { lebar, tinggi, x: (lebar - w) * b.x, y: b.turun ?? (tinggi - h) * b.y, w, h };
    kam.aspect = r; kam.setViewOffset(lebar, tinggi, p.x, p.y, w, h);
    return p;
  }

  // adegan yang diminta lebih dulu; sisanya menyusul dari atas ke bawah tanpa menahan layar pembuka
  const berikutnya = () => [diminta, ...ADEGAN].flatMap((a) => a.perlu ?? []).find((n) => !bagian[n]);
  const lanjutkan = async () => { for (let n; !hancur && (n = berikutnya());) await muat(n); };
  /** Menggambar semua benda di tiap tempat sekali di balik layar pembuka, supaya kunjungan pertamanya nanti tidak tersendat. */
  async function hangatkan() {
    if (hancur) return;
    for (const n in tempat) {
      const sembunyi = [], disaring = []; tempat[n].add(bola.mesh, lup.lup);
      tempat[n].traverse((o) => { if (!o.visible) { o.visible = true; sembunyi.push(o); } if (o.frustumCulled) { o.frustumCulled = false; disaring.push(o); } });
      perender.setRenderTarget(lup.isi); perender.render(tempat[n], lup.kam); perender.setRenderTarget(null);
      lukis(n);
      for (const o of sembunyi) o.visible = false;
      for (const o of disaring) o.frustumCulled = true;
    }
    // tunggu GPU menyelesaikan semuanya, lalu beberapa gambar berturut-turut yang sudah lancar (paling lama 3 detik)
    const { device, gl } = perender.backend; if (device?.queue) await device.queue.onSubmittedWorkDone(); else gl?.finish();
    await new Promise((selesai) => { const mulai = performance.now(); let lalu = mulai, lancar = 0; requestAnimationFrame(function cek(t) { lancar = t - lalu < 40 ? lancar + 1 : 0; lalu = t; if (lancar > 7 || t - mulai > 3000) selesai(); else requestAnimationFrame(cek); }); });
    if (hancur) return;
    siap = performance.now() + 3000; saatMuat?.(1); // pembukaan layarnya sendiri tidak ikut dinilai
  }
  for (const n of kini.perlu) await muat(n);
  lanjutkan().then(hangatkan).catch(saatGagal);
  keadaanKini();

  const catat = [];
  return {
    get geser() { return geserKam; },
    /** Lingkaran lensa pada kertas nama [x, y, jari-jari] dalam piksel kertas, untuk menutupi coretan tautan di bawahnya. */
    get tutup() {
      const L = lup.lup.position, f = (kam.position.y - NAMA.pos[1]) / (kam.position.y - L.y), p = L.clone().sub(kam.position).multiplyScalar(f).add(kam.position).sub(V(...NAMA.pos)).applyEuler(new THREE.Euler(0, -NAMA.putar, 0)), s = NAMA.piksel[0] / NAMA.lebar;
      return [p.x * s + NAMA.piksel[0] / 2, p.z * s + NAMA.piksel[1] / 2, 1.085 * SKALA * f * s];
    },
    get lup() { return lup.lup.position.toArray(); },
    get bola() { return bola.mesh.position.toArray(); },
    /** Benda yang bereaksi pada kursor beserta gerakannya sekarang. */
    get usik() { return usikDaftar[kini.tempat].filter((b) => b.asal).map((b) => ({ pusat: b.pusat.toArray(), jari: b.jari, angkat: b.kini.y })); },
    get bolaTampak() { return bola.mesh.visible; },
    /** Letak sebuah titik di layar, 0 sampai 1 dari kiri atas. */
    layar(p) { const v = V(...p).project(kam); return [(v.x + 1) / 2, (1 - v.y) / 2]; },
    get rasio() { return ukuran[2]; },
    get jenis() { return perender.backend.isWebGPUBackend ? 'webgpu' : 'webgl'; },
    /** Angka untuk pemeriksaan: panggilan gambar, segitiga, dan tekstur pada gambar terakhir. */
    get beban() { const { render: r, memory: m } = perender.info; return { gambar: r.drawCalls, segitiga: r.triangles, tekstur: m.textures, geometri: m.geometries, memori: Math.round((m.total ?? 0) / 1e6) }; },
    /** Nama benda yang tertembus kaca pembesar pada gambar terakhir, untuk pemeriksaan. */
    get tembus() {
      const benda = [], kena = new Set(), sinar = new THREE.Raycaster(), P = V(), turun = V(0, -1, 0), L = lup.lup;
      const K = new THREE.Box3(), sekitar = new THREE.Box3().setFromCenterAndSize(L.position, V(10.4, 0.8, 10.4)).expandByPoint(V().copy(L.position).setY(30));
      tempat[kini.tempat].traverseVisible((o) => {
        if (!o.isMesh || o.layers.mask !== 1 || o === papan || o === bola.mesh || !o.frustumCulled) return;
        const asal = o.isInstancedMesh ? o : o.geometry; if (!asal.boundingBox) asal.computeBoundingBox();
        if (K.copy(asal.boundingBox).applyMatrix4(o.matrixWorld).intersectsBox(sekitar)) benda.push(o);
      });
      for (let i = 0; i < 34; i++) { // titik di sekeliling bingkainya, lalu sepanjang gagangnya
        if (i < 24) P.set(Math.sin((i * Math.PI) / 12), 0, Math.cos((i * Math.PI) / 12)); else P.set(0, 0, 1.15 + (i - 24) * 0.3);
        P.applyMatrix4(L.matrixWorld);
        const atas = (sinar.set(P.clone().addScaledVector(turun, -30), turun), sinar.intersectObjects(benda, false)).filter((h) => h.point.y > P.y - 0.04), bawah = (sinar.set(P, ATAS), sinar.intersectObjects(benda, false));
        for (const h of atas) if (!bawah.some((b) => b.object === h.object && b.point.y < h.point.y - 1e-4) || Math.abs(h.point.y - P.y) < 0.04) kena.add(`${h.object.parent?.name || h.object.geometry.type} ${h.point.toArray().map((v) => v.toFixed(1))}`);
      }
      return [...kena];
    },
    ada: (n) => ada(cari(n)),
    /** Ada yang bergerak cepat, jadi perlu digambar di setiap frame. */
    sibuk: () => !!pegang || lup.bergerak || bola.bergerak || usik[kini.tempat].bergerak || kini.nama === 'malam' || fokus.berkedip || lajuIntip.lengthSq() > 1e-3,
    /** Pindah ke adegan dan waktunya; false bila bendanya belum selesai dimuat (gambar terakhir ditahan). */
    ke(n, t) {
      const a = cari(n);
      if (!ada(a)) { diminta = a; return false; }
      if (a !== kini) { if (a.tempat !== kini.tempat) lup.diam(); pegang = null; kini = a; lamaWaktu = t; }
      waktu = t;
      return true;
    },
    /** b = { x, y: bagian gambar yang dipertahankan, 0 sampai 1; diam: 0 sampai 1, kamera berhenti mengikuti kursor }. */
    gambar(saat, w, h, b) {
      const dt = jepit(lama ? saat - lama : 0.016, 0, 0.05), pindah = Math.abs(waktu - lamaWaktu); lama = detik = saat; lamaWaktu = waktu;
      const p = bingkai(w, h, b), adegan = tempat[kini.tempat];
      keadaanKini();
      const n = Math.max(1, Math.ceil(dt * 120)); for (let i = 0; i < n; i++) langkah(dt / n, pindah / n, 1 - (b.diam ?? 0)); // langkah kecil supaya pegas kaku tetap stabil
      for (const x in bagian) if ((x === 'ruang') === (kini.tempat === 'ruang')) bagian[x].atur?.({ di: kemajuan, t: waktu, nama: kini.nama });
      if (bola.mesh.parent !== adegan) adegan.add(bola.mesh, lup.lup);
      bola.mesh.layers.set(bola.mesh.position.y > lup.lup.position.y ? LAPIS_LUP : 0); // bola yang lebih tinggi dari lensa tidak ikut tampak di dalam kacanya
      if (kini.cahaya) { matahari.atur(...kini.cahaya(waktu), detik); matahari.surya.shadow.needsUpdate = true; }
      lup.gambarIsi(perender, adegan, kam, p);
      fokus.atur(padam && kini.nama === 'malam' ? { fokus: () => fokusGelap(...bagian.ruang.gelap.pusat), kedip: kini.kedip } : kini, waktu, { lensa: lup.lup.position, tempat: kini.tempat, tegak, gerak: digerakkan || !!pegang || pindah > 1e-5, tahan: Math.max(b.diam ?? 0, b.sambung ?? 0), dt, p }); digerakkan = false;
      lukis(kini.tempat, p);
      // perangkat yang tidak kuat mendapat gambar yang lebih kecil, bukan gerakan yang patah
      if (performance.now() > siap && catat.push(dt) >= 90) { const lambat = catat.filter((x) => x > 0.0225).length; catat.length = 0; if (lambat > 22 && aturan.kualitas === 'otomatis') rasio = Math.max(0.6, rasio * (lambat > 60 ? 0.75 : 0.87)); } // lebih dari seperempat gambarnya terlambat
    },
    tunjuk(x, y) {
      const dx = x - kursor.x, dy = y - kursor.y, baru = !kursor.ada; Object.assign(kursor, { ada: true, x, y }); digerakkan = true;
      if (pegang) return 'pegang';
      const apa = sentuh(); disorot = apa === 'lup';
      if (apa === 'bola' && !baru) bola.senggol(dx, dy, kam.position.distanceTo(bola.p));
      return apa;
    },
    pergi() { kursor.ada = false; disorot = false; },
    ambil(x, y, jari) {
      Object.assign(kursor, { ada: true, x, y }); digerakkan = true;
      const apa = sentuh(jari ? 0.2 : 0); if (gelap > 0.8 && apa !== 'lampu' && bagian.ruang.gelap.pegang(arahKursor())) { pegang = { apa: 'tali' }; return 'tali'; }
      if (!apa || apa === 'lampu' || apa === 'foto') return apa;
      pegang = { apa, beda: V(...k.lensa).add(lup.gerak.titip).sub(di(k.lensa[1])) };
      return apa;
    },
    /** Menyalakan atau mematikan lampu meja. */
    lampu(nyala) { padam = !nyala; this.lepas(); bagian.ruang?.lampu(nyala); },
    /** Efek fokus, lihat fokus.js; fokus.nyala = false mematikannya untuk perbandingan. */
    fokus,
    /** Kamar gelap: seberapa jauh masuknya, foto yang sedang didekatkan, dan berapa lembar yang sudah selesai muncul. */
    get gelap() { return { masuk: gelap, dipilih: bagian.ruang?.gelap.dipilih ?? -1, jadi: bagian.ruang?.gelap.jadi ?? 0, tali: bagian.ruang?.gelap.tali }; },
    /** Mendekatkan foto nomor i, atau yang di layar [x, y]; foto yang sama atau tempat kosong mengembalikannya. */
    pilihFoto(i) { if (!gelap) return; if (Array.isArray(i)) { Object.assign(kursor, { x: i[0], y: i[1] }); i = bagian.ruang.gelap.kena(arahKursor()); } bagian.ruang.gelap.pilih(i); },
    lepas(jari) { if (pegang?.apa === 'tali') bagian.ruang.gelap.lepas(); pegang = null; if (jari) this.pergi(); },
    hancurkan() { hancur = true; kanvas.removeEventListener('webglcontextlost', saatGagal); perender.onDeviceLost = () => {}; perender.dispose(); },
  };
}
