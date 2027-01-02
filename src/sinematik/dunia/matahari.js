// Matahari sore lewat jendela dan daun di luar gambar. Siluet jendela dan daun digambar kecil dari arah matahari tiap frame,
// lalu dipakai sebagai saringan cahaya yang lembut; bayangan benda di meja memakai peta bayangan biasa yang tajam.
import * as THREE from 'three/webgpu';
import { Fn, positionWorld, texture, textureBicubicLevel, uniform, vec4 } from 'three/tsl';
import { LAPIS_LUP, bagianDari } from './alat.js';
import { bayanganLembut } from './bayangan.js';

const JAUH = 34, JARAK_JENDELA = 17, JARAK_DAUN = 11, LEBAR = 15;

export async function buatMatahari(perender, adegan, ukuranPeta) {
  const surya = new THREE.DirectionalLight(0xffffff, 1), bayang = surya.shadow;
  surya.castShadow = true; bayang.mapSize.set(ukuranPeta, ukuranPeta); bayang.filterNode = bayanganLembut(0.0014, ukuranPeta > 1024 ? 12 : 6); bayang.bias = -0.9 / ukuranPeta; bayang.normalBias = 62 / ukuranPeta; bayang.autoUpdate = false;
  Object.assign(bayang.camera, { left: -LEBAR, right: LEBAR, top: LEBAR, bottom: -LEBAR, near: 1, far: 70 }); bayang.camera.updateProjectionMatrix(); bayang.camera.layers.enable(LAPIS_LUP);
  adegan.add(surya, surya.target);

  const luar = new THREE.Scene(), gelap = new THREE.MeshBasicMaterial({ color: 0 }), jendela = new THREE.Group(), daun = new THREE.Group();
  luar.background = new THREE.Color(0xffffff); luar.add(jendela, daun);
  const a = 5.6, lebar = 12, atas = 10;
  for (const [x, y, w, h] of [[0, 0, 0.5, 40], [0, 1.2, 60, 0.5], [-a - 10, 0, 20, 40], [lebar + 10, 0, 20, 40], [0, atas + 10.5, 60, 20], [0, -a - 10.5, 60, 20], [a + 0.4, 0, 0.5, 40]]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.25), gelap); m.position.set(x, y, 0); jendela.add(m);
  }
  {
    const sumber = await bagianDari('tanaman-besar'), g = new THREE.Group(); sumber.updateMatrixWorld(true);
    sumber.traverse((o) => { if (o.isMesh && /leaves/.test(o.name + o.parent?.name)) { const m = new THREE.Mesh(o.geometry, new THREE.MeshBasicMaterial({ color: 0, map: o.material.map, alphaTest: 0.5, side: THREE.DoubleSide })); m.applyMatrix4(o.matrixWorld); g.add(m); } });
    const pusat = new THREE.Box3().setFromObject(g).getCenter(new THREE.Vector3()); g.position.sub(pusat); daun.add(g);
  }
  const siluet = new THREE.RenderTarget(256, 256, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, type: THREE.UnsignedByteType }), kam = new THREE.OrthographicCamera(-LEBAR, LEBAR, LEBAR, -LEBAR, 1, 60);
  const proyeksi = uniform(new THREE.Matrix4()), warna = uniform(new THREE.Color());
  surya.colorNode = Fn(() => {
    const di = proyeksi.mul(vec4(positionWorld, 1)).xy.mul(0.5).add(0.5);
    return warna.mul(textureBicubicLevel(texture(siluet.texture, di), 1.7).r);
  })();

  const V3 = THREE.Vector3, ke = new V3(), asal = new V3(), pusat = new V3(), A = new V3(), B = new V3(), C = new THREE.Color();
  const campur = (a, b, k, u) => a[k] + (b[k] - a[k]) * u, vektor = (r, a, b, k, u) => r.set(...a[k]).lerp(B.set(...b[k]), u);
  return {
    surya,
    /** Cahaya dari susunan a ke b (u = 0 sampai 1) untuk meja di z; detik menggerakkan daunnya. */
    atur(a, b, u, z, detik) {
      ke.set(...a.arah).normalize().lerp(A.set(...b.arah).normalize(), u).normalize(); asal.set(0, 0, z);
      surya.position.copy(asal).addScaledVector(ke, JAUH); surya.target.position.copy(asal); surya.target.updateMatrixWorld();
      warna.value.set(a.warna).lerp(C.set(b.warna), u).multiplyScalar(campur(a, b, 'daya', u) / (JAUH * JAUH));
      vektor(pusat, a, b, 'pusat', u).add(asal);
      jendela.position.copy(pusat).addScaledVector(ke, JARAK_JENDELA); jendela.lookAt(pusat); jendela.rotateZ(0.12);
      vektor(daun.position, a, b, 'daun', u).addScaledVector(ke, JARAK_DAUN).add(asal); vektor(A, a, b, 'putarDaun', u);
      daun.rotation.set(A.x + 0.035 * Math.sin(detik * 0.7 + 1), A.y + 0.02 * Math.sin(detik * 0.43), A.z + 0.05 * Math.sin(detik * 0.9) + 0.02 * Math.sin(detik * 2.3));
      daun.scale.setScalar(20 * campur(a, b, 'skalaDaun', u));
      adegan.environmentIntensity = campur(a, b, 'ruang', u); adegan.environmentRotation.y = campur(a, b, 'putarRuang', u);
      kam.position.copy(surya.position); kam.lookAt(asal); kam.updateMatrixWorld();
      proyeksi.value.multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse);
      perender.setRenderTarget(siluet); perender.render(luar, kam); perender.setRenderTarget(null);
    },
  };
}
