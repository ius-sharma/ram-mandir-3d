import { MODE as MD } from './mode.js';
// small geometry kit: everything is made in code
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export { T, mergeGeometries };
let sd = 7; export const seed = s => { sd = s; }, R = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }, rr = (a, b) => a + (b - a) * R();
export const mix = (a, b, k) => a + (b - a) * k, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };

// triangle soup with flat normals
export class Soup {
  constructor() { this.p = []; this.n = []; }
  tri(a, b, c) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z); if (l < 1e-9) return; x /= l; y /= l; z /= l; this.p.push(...a, ...b, ...c); this.n.push(x, y, z, x, y, z, x, y, z); }
  quad(a, b, c, d) { this.tri(a, b, c); this.tri(a, c, d); }
  add(g, m) { g = g.index ? g.toNonIndexed() : g; const P = g.attributes.position, N = g.attributes.normal, v = new T.Vector3(), nm = new T.Matrix3().getNormalMatrix(m || new T.Matrix4()); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); if (m) v.applyMatrix4(m); this.p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i); if (m) v.applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z); } return this; }
  box(x0, x1, y0, y1, z0, z1) { const g = new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return this.add(g); }
  geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); return g; }
}
// plan with stepped corners (ratha plan), counter-clockwise seen from above, points [x, z]
export function plan(w, d, k = 0, s = 0, cx = 0, cz = 0) {
  const a = w / 2, b = d / 2, q = []; s = k ? Math.min(s, a * .8 / k, b * .8 / k) : 0;
  const C = []; for (let i = 0; i <= k; i++) { C.push([a - i * s, b - (k - i) * s]); if (i < k) C.push([a - (i + 1) * s, b - (k - i) * s]); }   // corner at +x +z, from the x side to the z side
  C.forEach(([x, z]) => q.push([x, z])); [...C].reverse().forEach(([x, z]) => q.push([-x, z])); C.forEach(([x, z]) => q.push([-x, -z])); [...C].reverse().forEach(([x, z]) => q.push([x, -z]));
  const o = []; q.forEach(p => { const l = o[o.length - 1]; if (!l || Math.hypot(l[0] - p[0], l[1] - p[1]) > 1e-6) o.push(p); }); return o.map(([x, z]) => [x + cx, z + cz]);
}
export function grow(P, o) {
  const n = P.length; return P.map((p, i) => { const a = P[(i + n - 1) % n], b = P[(i + 1) % n]; let ax = p[0] - a[0], az = p[1] - a[1], bx = b[0] - p[0], bz = b[1] - p[1]; const la = Math.hypot(ax, az), lb = Math.hypot(bx, bz); ax /= la; az /= la; bx /= lb; bz /= lb; const n1 = [az, -ax], n2 = [bz, -bx], k = 1 + n1[0] * n2[0] + n1[1] * n2[1]; return [p[0] + o * (n1[0] + n2[0]) / Math.max(k, .3), p[1] + o * (n1[1] + n2[1]) / Math.max(k, .3)]; });
}
// stack of mouldings: profile = [[y, out], ...] around a plan
export function mould(S, P, prof, y0 = 0, cap = true) {
  let A = grow(P, prof[0][1]), ya = y0 + prof[0][0]; const n = P.length;
  for (let j = 1; j < prof.length; j++) { const B = grow(P, prof[j][1]), yb = y0 + prof[j][0]; for (let i = 0; i < n; i++) { const k = (i + 1) % n; S.quad([A[k][0], ya, A[k][1]], [A[i][0], ya, A[i][1]], [B[i][0], yb, B[i][1]], [B[k][0], yb, B[k][1]]); } A = B; ya = yb; }
  if (cap) { const V = A.map(p => new T.Vector2(p[0], -p[1])); T.ShapeUtils.triangulateShape(V, []).forEach(([a, b, c]) => S.tri([A[a][0], ya, A[a][1]], [A[c][0], ya, A[c][1]], [A[b][0], ya, A[b][1]])); const g = S.n, m = g.length; if (g[m - 2] < 0) flipLast(S, V.length - 2); }
  return ya;
}
function flipLast(S, t) { const p = S.p, n = S.n; for (let i = 0; i < t; i++) { const o = p.length - 9 * (i + 1); for (let k = 0; k < 3; k++) { const q = p[o + 3 + k]; p[o + 3 + k] = p[o + 6 + k]; p[o + 6 + k] = q; } for (let k = 0; k < 9; k++) n[o + k] *= -1; } }
// points spaced along the edges of a plan, with outward normal
export function along(P, step, inset = 0, corners = true) {
  const Q = grow(P, -inset), n = Q.length, o = []; for (let i = 0; i < n; i++) { const a = Q[i], b = Q[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .05) continue; const dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, m = Math.max(1, Math.round(L / step)); for (let j = corners ? 0 : .5; j < m; j++) o.push({ x: a[0] + dx * L * j / m, z: a[1] + dz * L * j / m, nx: dz, nz: -dx, L: L / m, dx, dz, edge: i, last: j + 1 >= m }); } return o;
}
export const lathe = (pts, seg = 12, flat = false) => { let g = new T.LatheGeometry(pts.map(p => new T.Vector2(Math.max(p[0], .0001), p[1])), seg); if (flat) { g = g.toNonIndexed(); g.computeVertexNormals(); } return g; };
export const M4 = (x, y, z, sx = 1, sy = sx, sz = sx, ry = 0, rx = 0, rz = 0) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), new T.Vector3(sx, sy, sz));
export class Inst { constructor(g, m) { this.g = g; this.m = m; this.l = []; this.c = []; } add(mt, col) { this.l.push(mt); this.c.push(col); return this; } mesh() { if (CHUNK && this.l.length > 1) return this.chunks(); const k = new T.InstancedMesh(this.g, this.m, Math.max(1, this.l.length)); this.l.forEach((m, i) => { k.setMatrixAt(i, m); if (this.c[i]) k.setColorAt(i, this.c[i]); }); k.count = this.l.length; k.castShadow = k.receiveShadow = true; k.frustumCulled = false; return k; }
  chunks() { const G = new T.Group(), C = new Map(), S = 26; this.l.forEach((m, i) => { const e = m.elements, k = [e[12], e[13], e[14]].map(v => Math.floor(v / S)).join(); C.has(k) || C.set(k, []); C.get(k).push(i); }); const lod = this.g.userData.lod; for (const ix of C.values()) { let geo = this.g; if (lod) { geo = new T.BufferGeometry(); geo.index = this.g.index; geo.attributes = this.g.attributes; } const k = new T.InstancedMesh(geo, this.m, ix.length); ix.forEach((i, j) => { k.setMatrixAt(j, this.l[i]); if (this.c[i]) k.setColorAt(j, this.c[i]); }); k.castShadow = k.receiveShadow = this.m.isMeshBasicMaterial !== true; k.computeBoundingSphere(); k.boundingSphere.radius += .8; if (lod) { k.userData.lod = this.g.index.count; LOD.push(k); } G.add(k); } G.material = this.m; return G; } }
export const CHUNK = MD != 'globe', LOD = [];      // spatial chunks + thinner leaves far away
export const setLod = (p, q = 1) => LOD.forEach(k => { const d = k.boundingSphere.center.distanceTo(p) - k.boundingSphere.radius; k.geometry.setDrawRange(0, Math.floor(k.userData.lod * q * cl(p ? 45 / Math.max(d, 1) : 1, .38, 1) / 12) * 12); }), fullLod = () => LOD.forEach(k => k.geometry.setDrawRange(0, Infinity));
