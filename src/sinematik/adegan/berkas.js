// Berkas cahaya lampu belajar: udara di dalam kerucut cahayanya ikut bersinar, dengan debu yang melayang di dalamnya.
import * as THREE from 'three/webgpu';
import { Fn, Loop, atan, cameraPosition, dot, float, fract, hash, instanceIndex, max, normalize, positionWorld, screenCoordinate, select, sin, smoothstep, time, uniform, uv, vec2, vec3, vec4 } from 'three/tsl';
import { LAPIS_LUP } from '../dunia/alat.js';

const SUDUT = 0.6, INTI = 0.44, PANJANG = 20; // setengah sudut kerucut (radian), bagian yang terang penuh, dan panjangnya

/** asal = letak bohlam, sumbu = arah bukaan kapnya; contoh = ketelitian hitungan di tiap piksel. */
export function buatBerkas(asal, sumbu, contoh, jumlahDebu) {
  const terang = uniform(0), A = vec3(...asal), S = vec3(...sumbu), g = new THREE.Group();
  const isi = (arah) => smoothstep(Math.cos(SUDUT), Math.cos(INTI), dot(arah, S)); // 1 di tengah kerucut, 0 di tepinya
  // ditambahkan ke gambar tanpa mengubah alfanya, karena alfa dipakai celah gelap (lihat dunia/index.js)
  const cahaya = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };

  const udara = new THREE.MeshBasicNodeMaterial(cahaya);
  udara.outputNode = Fn(() => {
    // Terang udara menurun dengan kuadrat jarak ke bohlam. Contohnya dibagi rata menurut sudut dari bohlam, jadi sedikit contoh sudah halus.
    const r = normalize(positionWorld.sub(cameraPosition)), ke = A.sub(cameraPosition), t = dot(ke, r), dekat = max(ke.sub(r.mul(t)).length(), 0.4);
    const mulai = positionWorld.sub(cameraPosition).length(), meja = select(r.y.lessThan(-0.001), cameraPosition.y.div(r.y.negate()), float(200));
    const a = atan(mulai.sub(t).div(dekat)), b = atan(max(meja, mulai).sub(t).div(dekat)), acak = fract(dot(screenCoordinate.xy, vec2(0.06711, 0.00584)).fract().mul(52.98292)), jumlah = float(0).toVar();
    Loop(contoh, ({ i }) => {
      const s = a.add(b.sub(a).mul(float(i).add(acak).div(contoh))), p = cameraPosition.add(r.mul(t.add(s.tan().mul(dekat))));
      jumlah.addAssign(isi(normalize(p.sub(A))));
    });
    return vec4(vec3(1, 0.66, 0.34).mul(jumlah.div(contoh).mul(b.sub(a)).div(dekat).mul(terang).mul(1.05)), 0);
  })();
  const kerucut = new THREE.Mesh(new THREE.ConeGeometry(Math.tan(SUDUT) * PANJANG, PANJANG, 40).translate(0, -PANJANG / 2, 0), udara);
  kerucut.position.set(...asal); kerucut.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), new THREE.Vector3(...sumbu));

  const debu = new THREE.SpriteNodeMaterial(cahaya), acak = (n) => hash(instanceIndex.mul(7).add(n)), jarak = acak(1).mul(13).add(2.5), putar = acak(2).mul(6.283).add(time.mul(acak(3).sub(0.5).mul(0.12)));
  const X = new THREE.Vector3(1, 0, 0).cross(new THREE.Vector3(...sumbu)).normalize(), Y = new THREE.Vector3(...sumbu).cross(X), samping = acak(4).sqrt().mul(Math.tan(SUDUT * 0.8)).mul(jarak);
  const letak = A.add(S.mul(jarak)).add(vec3(X.x, X.y, X.z).mul(putar.cos().mul(samping))).add(vec3(Y.x, Y.y, Y.z).mul(putar.sin().mul(samping))).add(vec3(0, sin(time.mul(0.23).add(acak(5).mul(6.3))).mul(0.5), 0));
  debu.positionNode = letak; debu.scaleNode = acak(6).mul(0.035).add(0.02);
  debu.outputNode = Fn(() => vec4(vec3(1, 0.72, 0.42).mul(smoothstep(0.5, 0.05, uv().sub(0.5).length())).mul(sin(time.mul(acak(7).mul(0.9).add(0.3)).add(acak(8).mul(6.3))).mul(0.5).add(0.5)).mul(float(9).div(jarak.add(6))).mul(terang), 0))();
  const butir = new THREE.Sprite(debu); butir.count = jumlahDebu;

  g.add(kerucut, butir); g.traverse((o) => { o.layers.set(LAPIS_LUP); o.frustumCulled = false; }); // digambar sekali di depan lensa, bukan juga di dalamnya
  return { benda: g, atur(nyala) { terang.value = nyala; g.visible = nyala > 0.001; } };
}
