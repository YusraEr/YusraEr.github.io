// Poster 2D yang punya kedalaman: bagian dekat bergeser lebih jauh mengikuti kursor, atau gulir di layar sentuh.
// Semua poster di satu halaman memakai satu konteks WebGL dan satu pengulangan; yang tidak terlihat tidak digambar dan teksturnya dilepas.
const KUAT = 0.022; // geseran terjauh, bagian dari lebar gambar
const TEGAK = "attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0,1);}";
// letak asal dicari beberapa langkah supaya benda dekat menutupi yang jauh, bukan melar; saat bergeser gambarnya sedikit membesar supaya tepinya tidak kosong
const WARNA = `precision highp float;varying vec2 u;uniform sampler2D g,d;uniform vec2 a;
void main(){vec2 s=.5+(u-.5)*(1.-1.2*length(a)),q=s;for(int i=0;i<6;i++)q=s-a*(texture2D(d,q).r-.5);gl_FragColor=texture2D(g,clamp(q,.002,.998));}`;

type Poster = { kanvas: HTMLCanvasElement; gambar: HTMLImageElement; dalam: string; ikutKursor: boolean; tekstur?: WebGLTexture[]; dekat: boolean; x: number; y: number };
type Lukis = { gl: WebGLRenderingContext; kanvas: HTMLCanvasElement; a: WebGLUniformLocation };

const poster = new Map<Element, Poster>(), kursor = { x: 0, y: 0 };
let lukis: Lukis | null = null, bingkai = 0, batal: AbortController | null = null, amati: IntersectionObserver | null = null;

function siapkan(): Lukis | null {
  const kanvas = document.createElement("canvas"), gl = kanvas.getContext("webgl", { antialias: false });
  if (!gl) return null;
  const prog = gl.createProgram()!;
  for (const [jenis, isi] of [[gl.VERTEX_SHADER, TEGAK], [gl.FRAGMENT_SHADER, WARNA]] as const) { const s = gl.createShader(jenis)!; gl.shaderSource(s, isi); gl.compileShader(s); gl.attachShader(prog, s); }
  gl.bindAttribLocation(prog, 0, "p"); gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.uniform1i(gl.getUniformLocation(prog, "d"), 1);
  return { gl, kanvas, a: gl.getUniformLocation(prog, "a")! };
}
/** Gambarnya dikecilkan dulu ke ukuran tampil, jadi saat diam pikselnya sama dengan gambar aslinya dan teksturnya tidak lebih besar dari perlunya. */
async function muat(p: Poster) {
  const peta = Object.assign(new Image(), { src: p.dalam });
  await Promise.all([p.gambar.decode(), peta.decode()]);
  const { naturalWidth: nw, naturalHeight: nh, clientWidth: cw } = p.gambar, w = Math.min(nw, Math.round(cw * devicePixelRatio)), h = Math.round((w * nh) / nw);
  const isi = await Promise.all([createImageBitmap(p.gambar, { resizeWidth: w, resizeHeight: h, resizeQuality: "high", imageOrientation: "flipY" }), createImageBitmap(peta, { imageOrientation: "flipY" })]);
  if (!p.dekat || !lukis) return;
  const { gl } = lukis;
  p.kanvas.width = w; p.kanvas.height = h;
  p.tekstur = isi.map((b) => {
    const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, b); b.close();
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  });
  gambar([p]); jalan();
}
let antre: Promise<unknown> = Promise.resolve();
/** Satu poster per frame, supaya sebaris poster yang muncul bersamaan tidak membuat gulir tersendat. Petanya gagal dimuat: gambar aslinya tetap tampil. */
function antrekan(p: Poster) { antre = antre.then(() => (p.dekat && !p.tekstur ? muat(p) : undefined)).catch(() => {}).then(() => new Promise(requestAnimationFrame)); }
function lepas(p: Poster) { p.dekat = false; delete p.kanvas.dataset.siap; p.tekstur?.forEach((t) => lukis?.gl.deleteTexture(t)); p.tekstur = undefined; p.kanvas.width = p.kanvas.height = 0; }

const LEMBAR = 4096;
/** Semua poster yang bergerak digambar berjajar di satu lembar, lalu dibagikan ke kanvasnya: GPU cukup menyalin sekali per frame. */
function gambar(daftar: Poster[]) {
  const { gl, kanvas, a } = lukis!, letak: [number, number][] = [];
  let x = 0, y = 0, tinggi = 0, lebar = 0;
  for (const { kanvas: k } of daftar) {
    if (x && x + k.width > LEMBAR) { x = 0; y += tinggi; tinggi = 0; }
    letak.push([x, y]); x += k.width; tinggi = Math.max(tinggi, k.height); lebar = Math.max(lebar, x);
  }
  if (kanvas.width < lebar || kanvas.height < y + tinggi) { kanvas.width = Math.max(kanvas.width, lebar); kanvas.height = Math.max(kanvas.height, y + tinggi); }
  daftar.forEach((p, n) => {
    const { width: w, height: h } = p.kanvas;
    gl.viewport(...letak[n], w, h);
    p.tekstur!.forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
    gl.uniform2f(a, -p.x * KUAT, (p.y * KUAT * w) / h); gl.drawArrays(gl.TRIANGLES, 0, 3);
  });
  daftar.forEach((p, n) => {
    const { width: w, height: h } = p.kanvas, [kiri, bawah] = letak[n];
    p.kanvas.getContext("2d")!.drawImage(kanvas, kiri, kanvas.height - bawah - h, w, h, 0, 0, w, h); p.kanvas.dataset.siap = "";
  });
}
const sentuh = () => matchMedia("(hover: none)").matches;
function langkah() {
  const gerak: Poster[] = [];
  for (const p of poster.values()) {
    if (!p.tekstur) continue;
    const k = p.kanvas.getBoundingClientRect();
    if (k.bottom < 0 || k.top > innerHeight) continue;
    let { x, y } = kursor;
    if (sentuh() && !p.ikutKursor) { y = Math.max(-1, Math.min(1, ((k.top + k.height / 2) / innerHeight) * 2 - 1)); x = y * 0.6; }
    if (Math.hypot(x - p.x, y - p.y) < 0.002) continue;
    p.x += (x - p.x) * 0.07; p.y += (y - p.y) * 0.07; gerak.push(p);
  }
  if (gerak.length) gambar(gerak);
  bingkai = gerak.length ? requestAnimationFrame(langkah) : 0;
}
/** Membangunkan pengulangan; ia berhenti sendiri setelah semua poster sampai di tempatnya. */
const jalan = () => { bingkai ||= requestAnimationFrame(langkah); };

/** Menghidupkan satu poster; kanvas menutupi gambar persis. ikutKursor = di layar sentuh pun mengikuti jari, dipakai saat fotonya didekatkan. Mengembalikan pembersihnya. */
export function hidupkan(kanvas: HTMLCanvasElement, img: HTMLImageElement, dalam: string, ikutKursor = false) {
  if (!matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
  if (!poster.size) {
    lukis = siapkan(); if (!lukis) return;
    batal = new AbortController(); const o = { signal: batal.signal, passive: true };
    amati = new IntersectionObserver((e) => e.forEach(({ target, isIntersecting }) => {
      const p = poster.get(target); if (!p || p.dekat === isIntersecting) return;
      if (isIntersecting) { p.dekat = true; antrekan(p); } else lepas(p);
    }), { rootMargin: "20% 0px" });
    addEventListener("pointermove", (e) => { if (e.pointerType === "touch") return; kursor.x = (e.clientX / innerWidth) * 2 - 1; kursor.y = (e.clientY / innerHeight) * 2 - 1; jalan(); }, o);
    document.documentElement.addEventListener("pointerleave", () => { kursor.x = kursor.y = 0; jalan(); }, o);
    addEventListener("scroll", jalan, o);
    // ukuran tampilnya berubah: tekstur dibuat ulang dengan ukuran baru
    let tunda = 0; addEventListener("resize", () => { clearTimeout(tunda); tunda = window.setTimeout(() => { for (const p of poster.values()) if (p.dekat) { lepas(p); p.dekat = true; antrekan(p); } }, 250); }, o);
  }
  const p: Poster = { kanvas, gambar: img, dalam, ikutKursor, dekat: false, x: 0, y: 0 };
  poster.set(img, p); amati!.observe(img);
  return () => {
    amati?.unobserve(img); lepas(p); poster.delete(img);
    if (poster.size) return;
    batal?.abort(); amati?.disconnect(); cancelAnimationFrame(bingkai); bingkai = 0; lukis?.gl.getExtension("WEBGL_lose_context")?.loseContext(); lukis = null;
  };
}
