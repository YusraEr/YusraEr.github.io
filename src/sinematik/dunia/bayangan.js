// Tepi bayangan yang lembut tanpa bintik: lebih banyak contoh daripada penyaring bawaan three, diputar per piksel.
import { Fn, float, interleavedGradientNoise, screenCoordinate, texture, vogelDiskSample } from 'three/tsl';

/** lebar = jari-jari kelembutan dalam bagian peta (0 sampai 1); n = banyak contoh. */
export const bayanganLembut = (lebar, n) => Fn(({ depthTexture, shadowCoord }) => {
  const putar = interleavedGradientNoise(screenCoordinate.xy).mul(Math.PI * 2);
  let jumlah = float(0);
  for (let i = 0; i < n; i++) jumlah = jumlah.add(texture(depthTexture, shadowCoord.xy.add(vogelDiskSample(i, n, putar).mul(lebar))).compare(shadowCoord.z));
  return jumlah.div(n);
});
