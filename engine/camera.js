// The visitor's camera: drag, zoom and walk with collision, smooth flights between places, and the 35 second tour.
import { Vector3 as V3, Quaternion, Euler } from 'three';
const rad = Math.PI / 180, cl = (v, a, b) => Math.min(b, Math.max(a, v)), ss = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, UP = new V3(0, 1, 0);
export const aim = (p, a) => { const d = new V3().subVectors(a, p).normalize(); return { yaw: Math.atan2(-d.x, -d.z), pitch: Math.asin(cl(d.y, -1, 1)) }; };
export const dirOf = (yaw, pitch, o = new V3()) => o.set(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
const near = (a, ref) => ref + Math.atan2(Math.sin(a - ref), Math.cos(a - ref));
export class Camera {
  // world: { hit(p,r) ball touches something, ray(p,d) distance or 0, limit(p) keeps p inside, indoors(p), pivot(p,d) fallback point, route(a,b) -> Promise<points> }
  constructor(world, view) { this.w = world; this.p = new V3(); this.yaw = this.pitch = this.roll = 0; this.fov = 45; this.todo = { yaw: 0, pitch: 0, dolly: 0, x: 0, y: 0 }; this.keys = new Set(); this.move = new V3(); this.fly = null; this.tour = null; this.turn = 0; this.piv = new V3(); this.look = false; this.e = new Euler(0, 0, 0, 'YXZ'); this.q = new Quaternion(); this.set(view); }
  set(v) { this.p.fromArray(v.p); if (v.a) Object.assign(this, aim(this.p, new V3(...v.a))); else { this.yaw = v.yaw; this.pitch = v.pitch; } this.roll = v.roll || 0; this.fov = v.fov; this.fly = null; this.stop(); }
  get() { return { p: this.p.toArray().map(x => +x.toFixed(3)), yaw: +this.yaw.toFixed(4), pitch: +this.pitch.toFixed(4), fov: +this.fov.toFixed(2) }; }
  stop() { for (const k in this.todo) this.todo[k] = 0; this.move.set(0, 0, 0); }
  view() { this.e.set(this.pitch, this.yaw, this.roll); return { p: this.p, q: this.q.setFromEuler(this.e), fov: this.fov }; }
  grab() { const d = dirOf(this.yaw, this.pitch); this.look = this.w.indoors(this.p) > .3; if (this.look) return; const t = this.w.ray(this.p, d); if (t) this.piv.copy(this.p).addScaledVector(d, t); else this.piv.copy(this.w.pivot(this.p, d)); this.reach = this.p.distanceTo(this.piv); if (this.reach < 4) this.look = true; }
  rotate(x, y) { this.todo.yaw += x; this.todo.pitch += y; }
  zoom(s) { this.todo.dolly += s; }
  pan(x, y) { this.todo.x += x; this.todo.y += y; }
  free(q, r = .55) { return !this.w.hit(q, r); }
  // move as far as possible towards q, sliding along whatever is in the way
  to(q) {
    this.w.limit(q); const d = new V3().subVectors(q, this.p), n = Math.max(1, Math.ceil(d.length() / .4)); d.divideScalar(n); let ok = false; const stuck = !this.free(this.p);
    for (let i = 0; i < n; i++) { const c = this.p.clone().add(d); if (stuck || this.free(c)) { this.p.copy(c); ok = true; continue; } let slid = false; for (const m of [[1, 0, 1], [1, 1, 0], [0, 1, 1], [1, 0, 0], [0, 0, 1], [0, 1, 0]]) { const s = this.p.clone().add(new V3(d.x * m[0], d.y * m[1], d.z * m[2])); if (s.distanceToSquared(this.p) > 1e-8 && this.free(s)) { this.p.copy(s); slid = ok = true; break; } } if (!slid) break; } return ok;
  }
  step(dt) {
    if (this.tour) return this.tour.step(dt); if (this.fly) return this.fly.step(dt); const T = this.todo, k = 1 - Math.exp(-dt * 13), eat = n => { const v = Math.abs(T[n]) < 1e-5 ? T[n] : T[n] * k; T[n] -= v; return v; };
    this.roll *= Math.exp(-dt * 4); if (this.fov0) { this.fov += (this.fov0 - this.fov) * k; if (Math.abs(this.fov - this.fov0) < .02) this.fov0 = 0; }
    if (this.turn) this.orbit(this.turn * dt, 0, true); const dy = eat('yaw'), dp = eat('pitch'); if (dy || dp) this.look ? (this.yaw += dy * .8, this.pitch = cl(this.pitch + dp * .8, -1.45, 1.45)) : this.orbit(dy, dp);
    const D = eat('dolly'), X = eat('x'), Y = eat('y'), f = dirOf(this.yaw, this.pitch), rt = new V3().crossVectors(f, UP).normalize(), u = new V3().crossVectors(rt, f);
    if (D) { const t = this.w.ray(this.p, f) || this.w.pivot(this.p, f).distanceTo(this.p), s = D > 0 ? cl(t - 1.2, .5, 200) : cl(t, 6, 200); this.to(this.p.clone().addScaledVector(f, D * s)); }
    if (X || Y) this.to(this.p.clone().addScaledVector(rt, X).addScaledVector(u, Y));
    const g = new V3(), K = this.keys, h = new V3(f.x, 0, f.z).normalize(); if (K.has('KeyW') || K.has('ArrowUp')) g.add(this.w.indoors(this.p) > .3 ? h : f); if (K.has('KeyS') || K.has('ArrowDown')) g.sub(this.w.indoors(this.p) > .3 ? h : f); if (K.has('KeyD') || K.has('ArrowRight')) g.add(rt); if (K.has('KeyA') || K.has('ArrowLeft')) g.sub(rt); if (K.has('KeyE')) g.add(UP); if (K.has('KeyQ')) g.sub(UP);
    if (g.lengthSq()) g.normalize().multiplyScalar((this.w.speed(this.p)) * (K.has('ShiftLeft') || K.has('ShiftRight') ? 2.4 : 1)); this.move.lerp(g, 1 - Math.exp(-dt * 7)); if (this.move.lengthSq() > .0004) this.to(this.p.clone().addScaledVector(this.move, dt));
  }
  orbit(dy, dp, auto) {                                                        // the point under the middle of the picture stays where it is
    if (auto) this.grab(); const o = new V3().subVectors(this.p, this.piv), pit = cl(this.pitch + dp, -1.45, .75); dp = pit - this.pitch;
    for (const [y, x] of [[dy, dp], [dy, 0], [0, dp]]) { if (!y && !x) continue; const rt = new V3(Math.cos(this.yaw), 0, -Math.sin(this.yaw)), c = o.clone().applyAxisAngle(rt, x).applyAxisAngle(UP, y).add(this.piv), l = c.clone(); this.w.limit(l); if (l.distanceToSquared(c) > 1e-6 || (!this.free(c) && this.free(this.p))) continue; this.p.copy(c); this.yaw += y; this.pitch += x; return true; } this.todo.yaw *= .3; this.todo.pitch *= .3; return false;
  }
  // smooth flight to a view; resolves when it lands, or false if something else took over
  async flyTo(v, { quick = false } = {}) {
    this.stop(); this.fov0 = 0; const me = this.fly = { step() {} }, b = new V3(...v.p), end = v.a ? aim(b, new V3(...v.a)) : { yaw: v.yaw, pitch: v.pitch }, roll1 = v.roll || 0, a = this.p.clone(); const pts = quick ? [a, b] : await this.w.route(a, b); if (this.fly !== me) return false;
    const F = plan(this, pts || [a, b], end, !pts, quick), t0 = { yaw: this.yaw, pitch: this.pitch, fov: this.fov, roll: this.roll }; if (!F) { this.set(v); return true; }
    return new Promise(done => { let t = 0; me.end = done; me.dur = F.dur; me.step = dt => { t += dt / F.dur; const u = cl(t, 0, 1), i = u * (F.n - 1), k = Math.min(F.n - 2, Math.floor(i)), f = i - k, L = (A) => A[k] + (A[k + 1] - A[k]) * f; this.p.set(L(F.x), L(F.y), L(F.z)); this.yaw = L(F.yaw); this.pitch = L(F.pitch); const w = ss(0, 1, u); this.fov = t0.fov + (v.fov - t0.fov) * w; this.roll = t0.roll + (roll1 - t0.roll) * w; if (t >= 1) { this.fly = null; done(true); } }; });
  }
  cancel() { if (this.fly) { const f = this.fly; this.fly = null; f.end?.(false); } this.stop(); }
}
// turns a line of corner points into a timed camera move
function plan(cam, Q, end, ghost, quick) {
  const w = cam.w, P = [], ds = .5; let L = 0; for (let i = 1; i < Q.length; i++) { const d = Q[i].distanceTo(Q[i - 1]), n = Math.max(1, Math.round(d / ds)); for (let j = i > 1 ? 1 : 0; j <= n; j++) P.push(new V3().lerpVectors(Q[i - 1], Q[i], j / n)); L += d; } const N = P.length; if (L < .02 && Math.abs(near(end.yaw, cam.yaw) - cam.yaw) + Math.abs(end.pitch - cam.pitch) < .002) return null;
  // round the corners as widely as the walls allow
  const S = new Float32Array(N), avg = (i, s) => { const o = new V3(); let t = 0; const r = Math.ceil(s * 2.2 / ds); for (let j = -r; j <= r; j++) { const k = Math.exp(-.5 * (j * ds / s) ** 2), a = i + j; let q; if (a < 0) q = P[0].clone().multiplyScalar(2).sub(P[Math.min(N - 1, -a)]); else if (a > N - 1) q = P[N - 1].clone().multiplyScalar(2).sub(P[Math.max(0, 2 * (N - 1) - a)]); else q = P[a]; o.addScaledVector(q, k); t += k; } return o.divideScalar(t); };
  const st = N > 700 ? 3 : 1; for (let i = 0; i < N; i += st) { let s = .12; for (const c of [16, 11, 7.5, 5, 3.4, 2.2, 1.4, .8, .45]) { if (c * 2 > L) continue; if (ghost || !w.hit(avg(i, c), .5)) { s = c; break; } } for (let j = i; j < Math.min(N, i + st); j++) S[j] = s; }
for (let pass = 0; pass < 6; pass++) { for (let i = 1; i < N; i++) S[i] = Math.min(S[i], S[i - 1] + ds * .45); for (let i = N - 2; i >= 0; i--) S[i] = Math.min(S[i], S[i + 1] + ds * .45); let bad = false; if (!ghost) for (let i = 1; i < N - 1; i++) if (S[i] > .13 && w.hit(avg(i, S[i]), .42)) { S[i] = S[i] > .6 ? S[i] * .5 : .12; bad = true; } if (!bad) break; } const R = P.map((_, i) => N < 4 ? P[i] : avg(i, S[i])); R[0].copy(P[0]); R[N - 1].copy(P[N - 1]);
  // slower where it is narrow
  const W = [0]; for (let i = 1; i < N; i++) W.push(W[i - 1] + R[i].distanceTo(R[i - 1]) / (5 + 2.6 * Math.min(S[i], 11))); const tot = W[N - 1], turn = Math.abs(near(end.yaw, cam.yaw) - cam.yaw) + Math.abs(end.pitch - cam.pitch), dur = quick ? cl(.7 + tot, .7, 1.6) : cl(Math.max(1.2 + .88 * tot, 1.1 + turn * .75), 1.4, 7.5), n = Math.max(24, Math.round(dur * 60)), at = f => { const g = f * tot; let lo = 0, hi = N - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; W[m] <= g ? lo = m : hi = m; } const k = W[hi] > W[lo] ? (g - W[lo]) / (W[hi] - W[lo]) : 0; return [R[lo].clone().lerp(R[hi], k), S[lo]]; };
  const ease = u => { const a = .28; const g = x => x < a ? x * x / (2 * a) : x > 1 - a ? 1 - a - (1 - x) * (1 - x) / (2 * a) : x - a / 2; return g(u) / (1 - a); }, d0 = dirOf(cam.yaw, cam.pitch), d1 = dirOf(end.yaw, end.pitch), T0 = P[0].clone().addScaledVector(d0, cl(w.ray(P[0], d0) || 60, 8, 120)), T1 = P[N - 1].clone().addScaledVector(d1, cl(w.ray(P[N - 1], d1) || 60, 8, 120)), O = { n, dur, x: [], y: [], z: [], yaw: [], pitch: [] }, nar = [];
  for (let i = 0; i < n; i++) { const [p, s] = at(ease(i / (n - 1))); O.x.push(p.x); O.y.push(p.y); O.z.push(p.z); nar.push(L < 12 ? 0 : 1 - ss(2, 9, s)); }
  let back = 0; for (let i = 1; i < n; i++) { const u = i / (n - 1), d = d0.clone().lerp(d1, u); back += (.2 + nar[i]) * ((O.x[i] - O.x[i - 1]) * d.x + (O.z[i] - O.z[i - 1]) * d.z); } const sg = back < 0 ? -1 : 1, la = Math.round(n * .06); let py = cam.yaw; const Y = [], X = [];
  for (let i = 0; i < n; i++) { const u = i / (n - 1), p = new V3(O.x[i], O.y[i], O.z[i]), tg = T0.clone().lerp(T1, ss(.05, .8, u)).sub(p), dist = tg.length(), a = Math.max(0, i - 2), b = Math.min(n - 1, i + la), t = new V3(O.x[b] - O.x[a], (O.y[b] - O.y[a]) * .7, O.z[b] - O.z[a]).multiplyScalar(sg); const d = new V3(); if (dist > .01) d.addScaledVector(tg, (1 - nar[i] * .92) * ss(3, 14, dist) / dist); if (t.lengthSq() > 1e-6) d.addScaledVector(t.normalize(), nar[i] + .02); d.addScaledVector(d0, 1.5 * (1 - ss(0, .3, u))).addScaledVector(d1, 1.5 * ss(.68, 1, u)); if (d.lengthSq() < .01) d.lerpVectors(d0, d1, u); d.normalize(); const y = near(Math.atan2(-d.x, -d.z), py); py = Math.hypot(d.x, d.z) > .12 ? y : py; Y.push(py); X.push(Math.asin(cl(d.y, -1, 1))); }
  const g = (A, i) => { const s = n * .055, r = Math.ceil(s * 2.4); let o = 0, t = 0; for (let j = -r; j <= r; j++) { const k = Math.exp(-.5 * (j / s) ** 2); o += k * A[cl(i + j, 0, n - 1)]; t += k; } return o / t; }, e1 = near(end.yaw, Y[n - 1]);
  for (let i = 0; i < n; i++) { const u = i / (n - 1), a = 1 - ss(0, .2, u), b = ss(.78, 1, u); O.yaw.push(g(Y, i) * (1 - a - b) + cam.yaw * a + e1 * b); O.pitch.push(g(X, i) * (1 - a - b) + cam.pitch * a + end.pitch * b); }
  let v = 0; for (let i = 1; i < n; i++) v = Math.max(v, Math.hypot(O.yaw[i] - O.yaw[i - 1], O.pitch[i] - O.pitch[i - 1]) * (n - 1) / dur); if (!quick) O.dur *= cl(v / 1.25, 1, 1.6); return O;
}
