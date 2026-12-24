// one-time tool: turns a built world into the solid map (used by bake.py, not by the site)
import { T, fullLod } from './geo.js'; import { BOX } from './solid.js';
export function bakeSolid(scene, M) {
  const { x0, y0, z0, nx, ny, nz, s } = BOX, B = new Uint8Array(nx * ny * nz / 8), skip = new Set([M.grass, M.petal, M.flame, M.fall, M.saffron, M.om, M.cloP, M.skP, M.haP, M.cloth, M.skin, M.hair]); fullLod(); scene.updateMatrixWorld(true); let count = 0;
  const mark = (x, y, z) => { const i = Math.floor((x - x0) / s), j = Math.floor((y - y0) / s), k = Math.floor((z - z0) / s); if (i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz) return; const o = (k * ny + j) * nx + i; if (!(B[o >> 3] >> (o & 7) & 1)) { B[o >> 3] |= 1 << (o & 7); count++; } };
  const m = new T.Matrix4(), v = new T.Vector3(); scene.traverse(o => {
    if (!o.isMesh || skip.has(o.material) || o.material.isMeshBasicMaterial || o.material.transparent || o.userData.noGI) return; const P = o.geometry.attributes.position, I = o.geometry.index, n = o.isInstancedMesh ? o.count : 1, W = new Float32Array(P.count * 3), leaf = o.material === M.leaf;
    for (let q = 0; q < n; q++) { if (o.isInstancedMesh) { o.getMatrixAt(q, m); m.premultiply(o.matrixWorld); } else m.copy(o.matrixWorld); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); W[i * 3] = v.x; W[i * 3 + 1] = v.y; W[i * 3 + 2] = v.z; if (!leaf || i % 4 == 0) mark(v.x, v.y, v.z); } if (leaf) continue;
      const c = I ? I.count : P.count; for (let i = 0; i < c; i += 3) { const a = (I ? I.getX(i) : i) * 3, b = (I ? I.getX(i + 1) : i + 1) * 3, d = (I ? I.getX(i + 2) : i + 2) * 3, ux = W[b] - W[a], uy = W[b + 1] - W[a + 1], uz = W[b + 2] - W[a + 2], wx = W[d] - W[a], wy = W[d + 1] - W[a + 1], wz = W[d + 2] - W[a + 2], L = Math.max(Math.hypot(ux, uy, uz), Math.hypot(wx, wy, wz), Math.hypot(ux - wx, uy - wy, uz - wz)); if (L < .45) continue; const k = Math.min(600, Math.ceil(L / .35)); for (let e = 0; e <= k; e++) for (let f = 0; f <= k - e; f++) mark(W[a] + ux * e / k + wx * f / k, W[a + 1] + uy * e / k + wy * f / k, W[a + 2] + uz * e / k + wz * f / k); } } });
  return { B, count };
}
