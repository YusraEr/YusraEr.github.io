// Ruangan dan Malam: dari langit di jendela ke seluruh ruangan, lalu lampu meja menyala di atas surat.
import * as THREE from 'three/webgpu';
import { Fn, hash, mix, positionWorld, sin, smoothstep, texture, time, uniform, uv, vec2, vec3 } from 'three/tsl';
import { HURUF, LAPIS_LUP, TANGAN, bahan, kanvas, muatGambar, permukaan, tekstur, tinggiKertas, tulis, ubin } from '../dunia/alat.js';
import { bayanganLembut } from '../dunia/bayangan.js';
import { BOHLAM, GELAP, JEND, SUMBU, SURAT, halus } from '../lintasan.js';
import { buatBerkas } from './berkas.js';
import { buatGelap } from './gelap.js';
import { buatKitab } from './kitab.js';
import { buatNgengat } from './ngengat.js';
import { bentukSurat, letakSurat } from './surat.js';

const LANTAI = -15, DINDING = -11, MENDARAT = 0.66, MEJA = { x: 3, z: -1.2, w: 34, d: 17 }, LAMPU = [-4.4, 0, -6.2];

export async function bangun({ taruh, lembar, lepas, benda, secangkir, kembar }, { adegan, ukuranPeta, contoh, foto, tegak }) {
  const kayu = [], alas = [], balok = (w, h, d, p) => kayu.push([p, [w, h, d]]); // kusen, kaki meja, dan bingkai memakai satu balok yang sama
  const [dinding, lantai, mejaPeta, senjaPeta, malamPeta] = await Promise.all([permukaan('dinding'), permukaan('lantai'), permukaan('meja'), tekstur('langit-senja', true), tekstur('langit-malam', true)]);

  // --- ruangan; permukaan meja = y 0
  {
    const s = new THREE.Shape([[-60, LANTAI], [60, LANTAI], [60, 45], [-60, 45]].map(([x, y]) => new THREE.Vector2(x, y))), { x, y, w, h } = JEND;
    s.holes.push(new THREE.Path([[x - w / 2, y - h / 2], [x - w / 2, y + h / 2], [x + w / 2, y + h / 2], [x + w / 2, y - h / 2]].map(([a, b]) => new THREE.Vector2(a, b))));
    taruh(new THREE.Mesh(ubin(new THREE.ExtrudeGeometry(s, { depth: 2, bevelEnabled: false }), 28, (a, b) => [a, b]), bahan({ ...dinding, color: 0x7d8288, roughness: 0.95 })), [0, 0, DINDING - 2]);
  }
  taruh(new THREE.Mesh(ubin(new THREE.PlaneGeometry(120, 90).rotateX(-Math.PI / 2), 22, (x, y, z) => [x, z]), bahan({ ...lantai, color: 0x9a7454, roughness: 0.7 })), [0, LANTAI, 30]);
  {
    const { x, y, w, h } = JEND;
    for (const [dx, dy, a, b] of [[-w / 2, 0, 0.7, h + 0.7], [w / 2, 0, 0.7, h + 0.7], [0, h / 2, w, 0.7], [0, -h / 2, w, 0.7], [0, 0, 0.45, h], [0, 2, w, 0.45]]) balok(a, b, 1, [x + dx, y + dy, DINDING - 0.6]);
    balok(w + 2, 0.5, 2.6, [x, y - h / 2 - 0.4, DINDING + 0.9]);
  }

  // --- langit: dua foto dari bukit yang sama, dan bintang yang berkelip sendiri-sendiri
  const gelapnya = uniform(0), langit = new THREE.MeshBasicNodeMaterial();
  langit.colorNode = Fn(() => {
    const p = uv().mul(vec2(150, 187)), sel = p.floor(), acak = hash(sel.x.add(sel.y.mul(157))), di = vec2(hash(sel.x.mul(3.1).add(sel.y.mul(71))), hash(sel.x.mul(5.7).add(sel.y.mul(113)))).mul(0.6).add(0.2);
    const ada = smoothstep(0.965, 1, acak), titik = smoothstep(0.16, 0.02, p.fract().sub(di).length()), kelip = sin(time.mul(acak.mul(37).fract().mul(2).add(0.8)).add(acak.mul(900))).mul(0.35).add(0.75);
    const bintang = mix(vec3(0.72, 0.8, 1), vec3(1, 0.84, 0.66), hash(sel.y.add(sel.x.mul(31)))).mul(titik.mul(ada).mul(kelip).mul(1.3)).mul(smoothstep(0.36, 0.62, uv().y));
    return mix(texture(senjaPeta), texture(malamPeta), gelapnya).rgb.add(bintang.mul(gelapnya.mul(0.8).add(0.2)));
  })();
  const langitLuar = new THREE.Mesh(new THREE.PlaneGeometry(40, 50), langit); langitLuar.position.set(JEND.x, JEND.y + 4, DINDING - 14); adegan.add(langitLuar);

  // --- meja, bingkai, buku
  const walnut = bahan({ ...mejaPeta, color: 0xc98c58, roughness: 0.78, clearcoat: 0.08, clearcoatRoughness: 0.4 });
  taruh(new THREE.Mesh(ubin(new THREE.BoxGeometry(MEJA.w, 1, MEJA.d), 16), walnut), [MEJA.x, -0.5, MEJA.z]);
  // saat kamera sudah menunduk ke surat, mejanya diteruskan ke bawah supaya menyambung ke buku tamu tanpa tepi
  const sambungan = taruh(new THREE.Mesh(ubin(new THREE.BoxGeometry(MEJA.w + 40, 1, 60).translate(0, 0, MEJA.d / 2 + 30), 16), walnut), [MEJA.x, -0.5, MEJA.z]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) balok(0.9, -LANTAI - 1, 0.9, [MEJA.x + sx * (MEJA.w / 2 - 1.2), (LANTAI - 1) / 2, MEJA.z + sz * (MEJA.d / 2 - 1.2)]);
  balok(MEJA.w - 3, 1.6, 0.5, [MEJA.x, -1.8, MEJA.z + MEJA.d / 2 - 1.2]);
  const bingkai = async (url, lebar, x, y) => {
    const im = await muatGambar(`/images/karya/${url}.webp`), t = lebar * (im.height / im.width), pas = 0.9;
    balok(lebar + 2 * pas + 0.5, t + 2 * pas + 0.5, 0.5, [x, y, DINDING + 0.25]);
    alas.push([[x, y, DINDING + 0.5], [lebar + 2 * pas, t + 2 * pas, 0.1]]);
    taruh(new THREE.Mesh(new THREE.PlaneGeometry(lebar, t), bahan({ map: kanvas(640, (640 * im.height) / im.width, (g, w, h) => g.drawImage(im, 0, 0, w, h)), roughness: 0.3, clearcoat: 0.5 })), [x, y, DINDING + 0.56]);
  };
  for (const b of [['sirath/03', 6.6, -2.6, 17.5], ['kaos-tauhid/01', 6.4, 6.9, 20.3], ['khutbah-jumat/01', 5.2, 6.9, 11.7], ['sirath/08', 5.2, 15.8, 19.2], ['kse-unhas/01', 4.4, 15.8, 9.9]]) await bingkai(...b);
  kembar(new THREE.BoxGeometry(), bahan({ color: 0x2a2018, roughness: 0.6 }), kayu); kembar(new THREE.BoxGeometry(), bahan({ color: 0xe9e2d2, roughness: 0.9 }), alas);
  const kitab = async (n, [w, h, d], p, r = [0, 0, 0]) => { const m = lepas(taruh(await buatKitab(n, w, h, d), p), Math.max(w, d) / 2); m.rotation.set(...r); };
  for (let i = 0; i < 8; i++) await kitab(i, [0.62, 4.4, 3.1], [18 - i * 0.63, 2.2, -6.6 + 0.06 * (i % 3)]); // jilid pertama di kanan, seperti urutan baca Arab
  await kitab(9, [0.8, 4.3, 3.1], [-9.6, 0.4, -5.2], [0, 0.3, Math.PI / 2]); await kitab(8, [0.8, 4.0, 2.9], [-9.4, 1.2, -5.1], [0, 0.1, Math.PI / 2]);
  await benda('tanaman-kecil', 'potted_plant_04_pot', [-9.5, 1.6, -5.2], [0, 0.4, 0], 0.9); await benda('tanaman-kecil', 'potted_plant_04_plant', [-9.5, 4.1, -5.2], [0, 0.4, 0], 0.9);
  await benda('tanaman-besar', 'potted_plant_02_pot', [27, LANTAI, -4]); await benda('tanaman-besar', 'potted_plant_02_leaves', [27, LANTAI + 6, -4], [0, 0.5, 0], 1.25);
  await benda('kursi', 'dining_chair_02', [13.5, LANTAI, 13], [0, Math.PI + 0.75, 0]);
  await benda('alat-tulis', 'stationery_supplies_pencilcup', [11.2, 0, -5.6]);
  for (const [n, x, z, k] of [['pencil_new_a', 11.0, -5.5, 0.16], ['pen_blue', 11.4, -5.7, -0.2], ['pencil_used', 11.3, -5.3, 0.3]]) await benda('alat-tulis', `stationery_supplies_${n}`, [x, 2.0, z], [0, k * 4, Math.PI / 2 - k], 1, false);
  await secangkir(1, [9.4, 0, 0.2], 0.5);
  await benda('alat-tulis', 'stationery_supplies_pen_fancy', [8.2, 0.06, 3.9], [0, 1.0, 0]);

  // --- surat yang jatuh; lengkungannya dihitung ulang tiap frame selama di udara
  const gambarSurat = kanvas(2400, 1700, (g, w, h) => {
    g.fillStyle = '#ece5d6'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#1c2c48'; g.font = `215px ${TANGAN}`; tulis(g, 'ada yang aneh', 210, 520, 8); tulis(g, 'di datamu?', 210, 810, 8);
    g.fillStyle = '#c8431b'; tulis(g, 'kirim ke saya', 210, 1180, 8);
    g.fillStyle = '#16191f'; g.font = `700 74px ${HURUF}`; g.fillText('Yusra', 216, 1480);
  });
  const surat = lembar(SURAT.lebar, SURAT.tinggi, gambarSurat, 0.85, SURAT.pos, 0, [0.1, 0.1]), titik = surat.geometry.attributes.position, rata = Array.from({ length: titik.count }, (_, i) => [titik.getX(i), titik.getZ(i)]);
  const diam = (x, z) => tinggiKertas((x / SURAT.lebar) * 2, (z / SURAT.tinggi) * 2, [0.1, 0.1]);
  let terakhir = -1;
  function aturSurat(u) {
    if (u === terakhir) return; terakhir = u;
    const { p, arah } = letakSurat(u), lengkung = bentukSurat(u, diam);
    surat.position.copy(p); surat.quaternion.copy(arah);
    rata.forEach(([x, z], i) => titik.setXYZ(i, ...lengkung(x, z))); titik.needsUpdate = true; surat.geometry.computeVertexNormals();
  }

  // --- lampu meja dan senja dari jendela; kuat cahayanya dalam candela (luas x pancaran)
  const lampu = await benda('lampu', 'desk_lamp_arm_01', LAMPU, [0, 3.6, 0]), pijar = [];
  lampu.traverse((o) => { o.castShadow = false; if (/light/.test(o.material?.name)) { o.material = o.material.clone(); o.material.emissive.set(0xffc27a); pijar.push(o.material); } });
  const sorot = (warna, sudut, pudar, lembut) => { const l = new THREE.SpotLight(warna, 0, 0, sudut, pudar, 2); l.castShadow = true; l.shadow.mapSize.set(ukuranPeta, ukuranPeta); l.shadow.filterNode = bayanganLembut(lembut, contoh); l.shadow.camera.layers.enable(LAPIS_LUP); l.shadow.bias = -0.8 / ukuranPeta; l.shadow.normalBias = 60 / ukuranPeta; adegan.add(l, l.target); return l; };
  const bohlam = sorot(0xffb469, 0.92, 0.75, 0.006); bohlam.position.set(...BOHLAM); bohlam.target.position.set(...BOHLAM.map((v, i) => v + SUMBU[i])); Object.assign(bohlam.shadow.camera, { near: 1.5, far: 40 });
  const SENJA = new THREE.Color(0xd3a4e4), BULAN = new THREE.Color(0x7f9fe0);
  const senja = sorot(SENJA.clone(), 1.3, 1, 0.02); senja.position.set(JEND.x, JEND.y, DINDING - 1.9); senja.target.position.set(JEND.x + 10, 0, 20); Object.assign(senja.shadow.camera, { near: 2.5, far: 90 });

  const pantulan = new THREE.PointLight(0xffa860, 0); pantulan.position.set(2, 6, -5); adegan.add(pantulan); // cahaya lampu yang memantul dari meja ke dinding

  const berkas = buatBerkas(BOHLAM, SUMBU, contoh > 8 ? 12 : 6, contoh > 8 ? 90 : 40); adegan.add(berkas.benda);
  const ngengat = buatNgengat(); adegan.add(ngengat.benda);
  const gelap = buatGelap(foto, tegak), AMAN = GELAP[tegak ? 'tegak' : 'datar'].lampu, KUNING = bohlam.color.clone(), MERAH = new THREE.Color(0xff2a12); adegan.add(gelap.benda);
  let remang = 0;
  let menyala = 0, dinyalakan = true, saklar = 1; // saklar mengejar dinyalakan supaya bohlamnya meredup, bukan hilang
  return {
    atur({ t }) {
      const nyala = halus(0.5, 0.58, t) * saklar, gelapMalam = halus(0.36, 0.66, t), malam = halus(0.2, 0.52, t);
      pantulan.intensity = 16 * nyala; bohlam.intensity = 1300 * nyala; menyala = nyala;
      if (remang) { // cahaya lampu mejanya dipinjam bola merah, jadi tidak ada lampu tambahan yang harus dihitung GPU
        const u = halus(0.45, 0.85, remang); bohlam.position.set(...AMAN); bohlam.target.position.set(tegak ? 3 : 7, 8, -4); bohlam.color.copy(MERAH); bohlam.intensity = 620 * u; pantulan.color.copy(MERAH); pantulan.position.set(...AMAN); pantulan.intensity = 60 * u;
      } else if (bohlam.color.equals(MERAH)) { bohlam.position.set(...BOHLAM); bohlam.target.position.set(...BOHLAM.map((v, i) => v + SUMBU[i])); bohlam.color.copy(KUNING); pantulan.color.set(0xffa860); pantulan.position.set(2, 6, -5); }
      berkas.atur(nyala * (1 - 0.75 * halus(0.6, 0.82, t))); // menipis saat kamera dekat, supaya tulisan di surat tetap pekat
      for (const m of pijar) m.emissiveIntensity = 12 * nyala; bohlam.shadow.autoUpdate = nyala > 0.001 || remang > 0;
      senja.intensity = 6600 * (1 - 0.7 * malam) * (1 - 0.75 * gelapMalam) * (1 + 2.2 * (1 - saklar) * gelapMalam * (1 - remang)); senja.color.lerpColors(SENJA, BULAN, malam);
      adegan.environmentIntensity = 0.2 * (1 - 0.84 * gelapMalam); gelapnya.value = malam;
      aturSurat(Math.min(1, Math.max(0, (t - 0.28) / (MENDARAT - 0.28))));
      sambungan.visible = t > 0.9;
    },
    langkah(umum, dt) { remang = umum.gelap; gelap.langkah(umum, dt); saklar += (+dinyalakan - saklar) * (1 - Math.exp(-16 * dt)); ngengat.langkah(umum, dt, menyala > 0.5); },
    kena: (penunjuk) => penunjuk.intersectObject(lampu, true).length > 0,
    gelap,
    lampu(x) { dinyalakan = x; },
  };
}
