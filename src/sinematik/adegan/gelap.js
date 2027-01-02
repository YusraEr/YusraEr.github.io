// Kamar gelap, adegan tersembunyi: lampu meja dimatikan di Malam, bola merah melompat ke kabel dan menjadi lampu aman, lalu foto pribadi
// yang dijemur di tali muncul perlahan seperti sedang dicuci. Fotonya baru diunduh saat adegan ini ditemukan.
import * as THREE from 'three/webgpu';
import { Fn, luminance, mix, smoothstep, texture, uniform, vec3 } from 'three/tsl';
import { HURUF, TANGAN, bahan, kanvas, kuningan, muatGambar, tulis } from '../dunia/alat.js';
import { V, jepit, pegas } from '../dunia/pegas.js';
import { GELAP, halus } from '../lintasan.js';

const SELA = 0.9, TEPI = 0.05, PALING_BANYAK = 5, KOSONG = { lebar: 3, tinggi: 4 }; // selembar kertas terakhir selalu kosong

/** foto = [{ src, lebar, tinggi }]. */
export function buatGelap(foto, tegak) {
  const { tali, pusat, muat } = GELAP[tegak ? 'tegak' : 'datar'], g = new THREE.Group(), putih = kanvas(8, 8, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 8, 8); });
  const jepitan = new THREE.BoxGeometry(0.16, 0.62, 0.2), kayu = bahan({ color: 0xc9a06a, roughness: 0.8 }), benang = bahan({ color: 0xd8cdb8, roughness: 1 });
  const lembar = [...foto.slice(0, PALING_BANYAK), KOSONG].map((f) => {
    const lanskap = f.lebar > f.tinggi, w = lanskap ? 5.2 : 3.7, h = (w * f.tinggi) / f.lebar, G = new THREE.PlaneGeometry(w, h, 12, 16).translate(0, -h / 2, 0), p = G.attributes.position;
    for (let i = 0; i < p.count; i++) { const v = -p.getY(i) / h; p.setZ(i, 0.35 * v ** 3 + 0.1 * Math.cos((p.getX(i) / w) * 5) * v); } // ujung bawahnya melengkung karena masih basah
    G.computeVertexNormals();
    const jadi = uniform(0), warna = uniform(0), gambar = texture(putih), m = new THREE.MeshPhysicalNodeMaterial({ roughness: 0.38, clearcoat: 0.3, side: THREE.DoubleSide });
    // bagian yang gelap muncul lebih dulu, seperti di cairan pengembang
    const isi = Fn(() => { const abu = luminance(gambar.rgb), muncul = smoothstep(0, 1, jadi.mul(1.7).sub(abu.mul(0.7))); return mix(vec3(1), mix(vec3(abu), gambar.rgb, warna), muncul); })();
    m.colorNode = isi; m.emissiveNode = isi.mul(warna.mul(0.8)); // warna aslinya baru terlihat saat didekati
    const mesh = new THREE.Mesh(G, m), gantung = new THREE.Group(); mesh.castShadow = mesh.receiveShadow = true; gantung.add(mesh);
    for (const s of [-1, 1]) { const j = new THREE.Mesh(jepitan, kayu); j.position.set(s * w * 0.36, 0.08, 0.04); j.castShadow = true; gantung.add(j); }
    g.add(gantung);
    return { f, w, h, mesh, gantung, jadi, warna, gambar, rumah: V(), ayun: V(), laju: V(), siap: false, dekat: 0 };
  });

  // dibagi ke tali-talinya, lalu tiap tali ditaruh di tengah dan dikecilkan bila tidak muat
  const isiTali = tali.map((_, b) => lembar.filter((_, i) => Math.floor((i * tali.length) / lembar.length) === b));
  isiTali.forEach((baris, b) => {
    const panjang = baris.reduce((n, l) => n + l.w + SELA, -SELA), s = Math.min(1, muat / panjang), y = tali[b], turun = (x) => y - 0.9 * (1 - ((x - pusat) / 24) ** 2);
    let x = pusat - (panjang * s) / 2;
    for (const l of baris) { l.rumah.set(x + (l.w * s) / 2, 0, 3); l.rumah.y = turun(l.rumah.x); l.skala = s; x += (l.w + SELA) * s; l.gantung.rotation.z = -0.02 + 0.04 * (l.w % 1); }
    const jalur = new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => { const X = pusat - 24 + i * 4; return V(X, turun(X) + 0.05, 2.98); }));
    const t = new THREE.Mesh(new THREE.TubeGeometry(jalur, 60, 0.035, 6), benang); t.castShadow = true; g.add(t);
  });
  const kabel = new THREE.Group(), kawat = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 14, 8).translate(0, 7.5, 0), bahan({ color: 0x15100d, roughness: 0.6 })), fiting = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 0.5, 24).translate(0, 0.42, 0), kuningan);
  kabel.add(kawat, fiting); g.add(kabel); g.visible = false;

  let dipilih = -1, disorot = -1, diminta = false;
  /** Mengunduh foto satu per satu; masing-masing mulai muncul begitu sudah ada. */
  async function cuci() {
    for (const l of lembar) {
      const b = TEPI * l.w, skala = 1300 / Math.max(l.w, l.h), [w, h] = [l.w * skala, l.h * skala], tepi = b * skala, im = l.f.src && (await muatGambar(l.f.src).catch(() => null));
      l.gambar.value = kanvas(w, h, (c) => {
        c.fillStyle = '#fff'; c.fillRect(0, 0, w, h);
        if (im) { const k = Math.max((w - 2 * tepi) / im.width, (h - 2 * tepi) / im.height), [a, d] = [(w - 2 * tepi) / k, (h - 2 * tepi) / k]; c.drawImage(im, (im.width - a) / 2, (im.height - d) / 2, a, d, tepi, tepi, w - 2 * tepi, h - 2 * tepi); }
        else if (!l.f.src) { c.fillStyle = '#3b2a20'; c.font = `92px ${TANGAN}, ${HURUF}`; c.textAlign = 'center'; tulis(c, 'belum dicuci', w / 2, h * 0.52, 2); }
      });
      l.siap = true;
    }
  }
  const tuju = V(), arah = V(), tegakLurus = new THREE.Quaternion(), rata = new THREE.Quaternion(), D = V();
  return {
    benda: g,
    get dipilih() { return dipilih; },
    /** Berapa foto yang sudah selesai muncul, untuk pemeriksaan. */
    get jadi() { return lembar.filter((l) => l.jadi.value > 0.99).length; },
    pilih(i) { dipilih = i === dipilih || !foto[i] ? -1 : i; },
    /** Nomor foto di bawah kursor, atau -1. */
    kena(penunjuk) { const k = penunjuk.intersectObjects(lembar.map((l) => l.mesh), false)[0]; disorot = k ? lembar.findIndex((l) => l.mesh === k.object) : -1; return foto[disorot] ? disorot : -1; },
    langkah({ gelap, detik, kamera }, dt) {
      g.visible = gelap > 0; if (!g.visible) { dipilih = disorot = -1; return; }
      if (!diminta) { diminta = true; cuci(); }
      const turun = 1 - halus(0, 0.5, gelap);
      kabel.position.copy(D.set(...GELAP[tegak ? 'tegak' : 'datar'].lampu)); kabel.position.y += 9 * turun;
      lembar.forEach((l, i) => {
        if (l.siap && gelap > 0.75) l.jadi.value = Math.min(1, l.jadi.value + dt / (3.2 + 0.7 * i));
        const ini = i === dipilih; l.warna.value += ((ini || (i === disorot && dipilih < 0) ? 1 : 0) - l.warna.value) * (1 - Math.exp(-5 * dt));
        l.dekat += ((ini ? 1 : 0) - l.dekat) * (1 - Math.exp(-6 * dt));
        pegas(l.ayun, l.laju, D.set(i === disorot ? 0.16 : 0, 0, 0), 26, 2.2, dt);
        const u = halus(0, 1, l.dekat);
        l.gantung.position.copy(l.rumah); l.gantung.position.y += 7 * turun; l.gantung.scale.setScalar(l.skala);
        rata.setFromEuler(new THREE.Euler(0.05 * Math.sin(detik * 0.9 + i * 1.7) - l.ayun.x, 0.07 * Math.sin(detik * 0.55 + i * 2.3), 0.012 * Math.sin(detik * 0.7 + i)));
        if (u > 0.001) { // foto yang dipilih mendekat sampai memenuhi sebagian besar layar
          const { fullWidth, fullHeight, width, height } = kamera.view, tinggi = (2 * Math.tan((kamera.fov * Math.PI) / 360) * height) / fullHeight, lebar = (tinggi * width) / height * ((fullHeight * kamera.aspect) / fullWidth); // bagian yang benar-benar terlihat, per satuan jarak
          const jauh = Math.max(l.h / (tinggi * (tegak ? 0.42 : 0.72)), l.w / (lebar * (tegak ? 0.84 : 0.56))) * l.skala;
          kamera.getWorldDirection(arah); tuju.copy(kamera.position).addScaledVector(arah, jauh); tegakLurus.copy(kamera.quaternion);
          tuju.add(D.set(tegak ? 0 : 0.17 * jauh * lebar, (tegak ? 0.19 : -0.03) * jauh * tinggi + (l.h * l.skala) / 2, 0).applyQuaternion(tegakLurus));
          l.gantung.position.lerp(tuju, u); rata.slerp(tegakLurus, u);
        }
        l.gantung.quaternion.copy(rata);
      });
    },
  };
}
