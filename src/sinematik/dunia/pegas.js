// Gerak berpegas: benda terasa punya berat, bukan menempel ke kursor.
import { Vector3 } from 'three/webgpu';

export const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
export const jepit = (v, a, b) => Math.min(b, Math.max(a, v));
const sela = V();
export function pegas(x, v, tuju, kaku, redam, dt) { v.addScaledVector(sela.copy(tuju).sub(x), kaku * dt).multiplyScalar(Math.exp(-redam * dt)); x.addScaledVector(v, dt); }
