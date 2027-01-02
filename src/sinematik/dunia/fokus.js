// Fokus mata: pusat perhatian tajam dan terang, tepinya buram dan meredup, dan di Malam kelopaknya berkedip. Seluruh layar digambar sekali di resolusi
// rendah lalu dihaluskan, dan hanya kotak di sekitar area tajam yang digambar penuh. Pengaturan tiap adegan ada di urutan.js, pilihan
// pengunjung di pengaturan.js; ukurannya dalam bagian tinggi layar.
import * as THREE from 'three/webgpu';
import { Fn, mix, pass, screenUV, smoothstep, uniform, vec2, vec3, vec4 } from 'three/tsl';
import { gaussianBlur } from 'three/examples/jsm/tsl/display/GaussianBlurNode.js';
import { halus } from '../lintasan.js';
import { SKALA } from './lup.js';
import { V, jepit } from './pegas.js';

const PENUH = 0.3; // kekuatan blur saat gambar resolusi penuh sudah tidak terpakai sama sekali
const LEBUR = 0.14; // seberapa halus area tajam di pusat menyatu dengan area tajam di lensa
const SIGAP = [0.16, 0.07, 0.34], MENGANTUK = [0.9, 0.18, 1.2], BANGUN = 4; // detik kelopak turun, tertahan, dan terbuka; lama terjaga setelah pengunjung bergerak

/** lintas = gambar resolusi penuh; tajam = warnanya, sudah dengan celah gelap; aturan = pilihan pengunjung. */
export function buatFokus(perender, lintas, tajam, kam, aturan) {
  const u = { aspek: uniform(1), pusat: uniform(new THREE.Vector2()), lensa: uniform(new THREE.Vector2()), jariLensa: uniform(0), inti: uniform(1), lebar: uniform(1), pudar: uniform(1), blur: uniform(0), gelap: uniform(0), warna: uniform(new THREE.Color(1, 1, 1)), kelopak: uniform(0) };
  const rendah = pass(lintas.scene, kam); rendah.setResolutionScale(0.4);
  const samar = rendah.getTextureNode('output'), lembut = gaussianBlur(samar, null, 2.4), buram = gaussianBlur(samar, null, 4, { resolutionScale: 0.5 });
  for (const n of [rendah, lembut, buram]) { const gambar = n.updateBefore.bind(n); n.updateBefore = (f) => { if (!lewati) return gambar(f); }; }
  const jalur = (pakaiBlur) => {
    const j = new THREE.RenderPipeline(perender);
    j.outputNode = Fn(() => {
      const p = screenUV.sub(0.5).mul(vec2(u.aspek, 1)), a = p.sub(u.pusat).div(vec2(u.lebar, 1)).length().sub(u.inti), b = p.sub(u.lensa).length().sub(u.jariLensa);
      const h = b.sub(a).div(LEBUR).mul(0.5).add(0.5).clamp(0, 1), luar = smoothstep(0, u.pudar, mix(b, a, h).sub(h.mul(h.oneMinus()).mul(LEBUR))), m = luar.mul(u.blur).mul(2);
      const gambar = pakaiBlur ? mix(mix(tajam.rgb, lembut.rgb, m.mul(1 / (2 * PENUH)).clamp(0, 1)), buram.rgb, m.sub(1).clamp(0, 1)) : tajam.rgb;
      // kelopak: tepinya lembut dan melengkung, yang atas turun lebih jauh daripada yang bawah; di tengahnya selalu tersisa celah
      const lengkung = p.x.div(u.aspek).pow(2).mul(0.5), tepi = 0.11, atas = smoothstep(-tepi, tepi, screenUV.y.sub(u.kelopak.mul(lengkung.add(1))).add(tepi)), bawah = smoothstep(-tepi, tepi, screenUV.y.oneMinus().sub(u.kelopak.mul(lengkung.add(0.7))).add(tepi));
      return vec4(mix(vec3(0.012, 0.004, 0.0015), gambar.mul(mix(vec3(1), u.warna, luar.mul(u.gelap))), atas.mul(bawah)), 1);
    })();
    return j;
  };
  const biasa = jalur(false), berblur = jalur(true);

  const kini = { x: 0, y: 0, inti: 1, lebar: 1, pudar: 1, blur: 0, gelap: 0, lup: 1 }, P = V(), W = new THREE.Color(), di = (v, aspek) => { P.copy(v).project(kam); return [(P.x * aspek) / 2, -P.y / 2]; };
  let kantuk = 0, sadar = 0, kedip = -1, lama = SIGAP, dalam = 0, tunggu = 2.5, lalu = null, lewati = false;

  return {
    nyala: true,
    get berkedip() { return kedip >= 0; },
    get nilai() { return { ...kini, kantuk, kelopak: u.kelopak.value, terpakai: u.blur.value }; },
    /** adegan = { fokus, kedip, kantuk } dari urutan.js, t = waktunya; gerak = pengunjung sedang bergerak; tahan 0 sampai 1 meredakan seluruh efeknya. */
    atur({ fokus, kedip: jeda, kantuk: bisaKantuk }, t, { lensa, tempat, tegak, gerak, tahan, dt, p: { w, h, tinggi } }) {
      const aspek = w / h, f = fokus?.(t, lensa.toArray()), g = f && { ...f, ...(tegak && f.tegak) }, s = tempat === lalu ? 1 - Math.exp(-4 * dt) : 1; lalu = tempat;
      const ke = (n, v, c = s) => { kini[n] += (v - kini[n]) * c; }, sl = s === 1 ? 1 : 1 - Math.exp(-9 * dt);
      // kantuk dan kedipnya, hanya di adegan yang memakainya: sigap selama pengunjung bergerak, lambat dan berat setelah ia diam
      const mata = jeda && aturan.kedip; sadar = gerak ? BANGUN : Math.max(0, sadar - dt); const mengantuk = mata && bisaKantuk && !sadar;
      kantuk += ((mengantuk ? 1 : 0) - kantuk) * (1 - Math.exp(-dt * (mengantuk ? 0.9 : 7)));
      if (!mata) { kedip = -1; tunggu = 2.5; }
      else if (kedip < 0) { if ((tunggu -= dt) <= 0) { kedip = 0; lama = kantuk > 0.5 ? MENGANTUK : SIGAP; dalam = kantuk > 0.5 ? 0.56 : 0.6; } }
      else if ((kedip += dt) > lama[0] + lama[1] + lama[2]) { kedip = -1; tunggu = jeda[0] + Math.random() * (jeda[1] - jeda[0]); }
      const turun = kedip < 0 ? 0 : Math.min(halus(0, lama[0], kedip), 1 - halus(lama[0] + lama[1], lama[0] + lama[1] + lama[2], kedip));

      const [lx, ly] = di(lensa, aspek), jauh = -P.copy(lensa).applyMatrix4(kam.matrixWorldInverse).z;
      if (g) {
        const [x, y] = di(P.set(...g.pusat), aspek), melek = bisaKantuk ? 1 - kantuk : 0;
        ke('x', x, sl); ke('y', y, sl); ke('lup', g.lup ?? 1); ke('inti', g.inti * (1 + 0.45 * melek)); ke('lebar', g.lebar); ke('pudar', g.pudar); ke('blur', g.blur * (1 - 0.3 * melek)); ke('gelap', g.gelap * (1 - 0.5 * melek)); u.warna.value.lerp(W.set(g.warna), s);
      } else { ke('blur', 0); ke('gelap', 0); }
      const sisa = this.nyala ? 1 - tahan : 0;
      u.aspek.value = aspek; u.pusat.value.set(kini.x, kini.y); u.lensa.value.set(lx, ly); u.inti.value = kini.inti; u.lebar.value = kini.lebar; u.pudar.value = kini.pudar;
      u.jariLensa.value = ((1.16 * SKALA * tinggi) / h) / (2 * Math.tan((kam.fov * Math.PI) / 360) * Math.max(0.5, jauh)) - 1.5 * (1 - kini.lup);
      u.blur.value = Math.min(1, (kini.blur + 0.25 * turun) * aturan.blur) * sisa; u.gelap.value = aturan.redup ? kini.gelap * sisa : 0;
      u.kelopak.value = (0.05 * kantuk + dalam * turun) * sisa;
    },
    /** rasio = piksel layar per piksel CSS. */
    lukis(scene, { w, h }, rasio) {
      const k = u.blur.value; lintas.setScissor(null);
      if (k < 0.01) return biasa.render();
      if (k > PENUH) { // di luar jarak ini gambar penuhnya tidak lagi terpakai
        let a = 0, b = 1; for (let i = 0; i < 12; i++) { const t = (a + b) / 2; if (halus(0, 1, t) * k < PENUH) a = t; else b = t; }
        const s = b * u.pudar.value + LEBUR / 4 + 0.01, c = u.pusat.value, l = u.lensa.value, r = u.inti.value + s, rl = u.jariLensa.value + s, rx = r * u.lebar.value;
        const X = (v) => Math.round(jepit(v * h + w / 2, 0, w) * rasio), Y = (v) => Math.round(jepit((v + 0.5) * h, 0, h) * rasio), kiri = X(Math.min(c.x - rx, l.x - rl)), atas = Y(Math.min(c.y - r, l.y - rl));
        lintas.setScissor(kiri, atas, Math.max(1, X(Math.max(c.x + rx, l.x + rl)) - kiri), Math.max(1, Y(Math.max(c.y + r, l.y + rl)) - atas));
      }
      // selama pengunjung diam, tepi yang buram cukup diperbarui setiap dua gambar; bedanya tidak terlihat
      lewati = !lewati && !sadar && rendah.scene === scene;
      rendah.scene = scene; berblur.render();
    },
    /** Menyiapkan kedua jalurnya, supaya mengubah pengaturan tidak tersendat. */
    hangatkan(scene) { lewati = false; lintas.setScissor(null); biasa.render(); rendah.scene = scene; berblur.render(); },
  };
}
