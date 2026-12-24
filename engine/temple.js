// Shri Ram Mandir, Ayodhya: Nagara plan, three storeys, five mandaps, shikhara at the back. 1 unit = 1 m, front faces +z
import { T, Soup, plan, grow, mould, along, lathe, M4, Inst, mergeGeometries, mix, cl, R, rr, seed } from './geo.js';
export const H = 6.1;                                                      // one storey (20 ft)
const G = {};
// ---------------------------------------------------------------- small carved parts
function pillarGeo() {                                                     // 1 unit wide base, height 1 = scaled to 5.0
  const S = new Soup(), sq = (y0, y1, r0, r1 = r0) => { const g = new T.CylinderGeometry(r1 * Math.SQRT2, r0 * Math.SQRT2, y1 - y0, 4, 1); g.rotateY(Math.PI / 4); g.translate(0, (y0 + y1) / 2, 0); S.add(g.toNonIndexed()); }, oc = (y0, y1, r0, r1 = r0, n = 8) => { let g = new T.CylinderGeometry(r1, r0, y1 - y0, n, 1); g.rotateY(Math.PI / n); g.translate(0, (y0 + y1) / 2, 0); g = g.toNonIndexed(); g.computeVertexNormals(); S.add(g); };
  sq(0, .22, .56); sq(.22, .3, .56, .5); sq(.3, .42, .46); sq(.42, .5, .52); sq(.5, .56, .52, .42); sq(.56, 1.5, .4); sq(1.5, 1.56, .46); sq(1.56, 1.62, .46, .4);
  for (const [a, b] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const n = new T.BoxGeometry(a ? .1 : .44, .7, b ? .1 : .44); n.translate(a * .42, 1.05, b * .42); S.add(n); const f = new T.SphereGeometry(.13, 8, 6); f.scale(a ? .8 : 1, 2.1, b ? .8 : 1); f.translate(a * .47, 1.02, b * .47); S.add(f); const hd = new T.SphereGeometry(.075, 7, 6); hd.translate(a * .5, 1.33, b * .5); S.add(hd); }
  oc(1.62, 2.4, .42); oc(2.4, 2.47, .47); oc(2.47, 2.54, .43); oc(2.54, 3.1, .37, .36, 16); oc(3.1, 3.18, .43, .43, 16); oc(3.18, 3.3, .36, .4, 16); oc(3.3, 3.38, .45, .45, 16); oc(3.38, 3.62, .35, .35, 16); oc(3.62, 3.8, .36, .52, 16); oc(3.8, 3.9, .56, .56, 16);
  sq(3.9, 4.02, .44, .56); sq(4.02, 4.16, .6); sq(4.16, 4.3, .5); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const g = new T.BoxGeometry(a ? .7 : .42, .24, b ? .7 : .42); g.translate(a * .62, 4.44, b * .62); S.add(g); const e = new T.BoxGeometry(a ? .45 : .34, .22, b ? .45 : .34); e.translate(a * .48, 4.24, b * .48); S.add(e); } sq(4.3, 4.6, .5); return S.geo();
}
function archGeo() {                                                       // cusped torana, span 1, drop 1
  const s = new T.Shape(); s.moveTo(-.5, .06); s.lineTo(.5, .06); s.lineTo(.5, -1); s.lineTo(.44, -1); const N = 7, pt = a => [.44 * Math.cos(a), -1 + .86 * Math.sin(a)]; for (let i = 0; i < N; i++) { const a = Math.PI * i / N, b = Math.PI * (i + 1) / N, [x1, y1] = pt(b), m = (a + b) / 2, q = 1.13; s.quadraticCurveTo(.44 * q * Math.cos(m), -1 + .86 * q * Math.sin(m), x1, y1); } s.lineTo(-.5, -1); s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: .3, bevelEnabled: false, curveSegments: 3 }); g.translate(0, 0, -.15); return g.toNonIndexed();
}
function bellGeo() {                                                       // kuta: little stepped bell that covers the stepped roofs, 1 wide 1.25 high
  const S = new Soup(); mould(S, plan(1, 1, 1, .14), [[0, -.06], [.05, 0], [.14, 0], [.17, -.1], [.24, -.1], [.27, -.05], [.33, -.05], [.36, -.16], [.4, -.16]]); S.add(lathe([[.36, .4], [.37, .46], [.33, .56], [.25, .66], [.15, .72], [.13, .75], [.2, .78], [.22, .82], [.18, .86], [.08, .88], [.07, .91], [.12, .95], [.13, 1], [.09, 1.06], [.03, 1.1], [.045, 1.13], [.02, 1.2], [0, 1.25]], 10)); return S.geo();
}
const kalashPts = [[0, 0], [.34, 0], [.36, .06], [.2, .12], [.16, .18], [.3, .26], [.44, .4], [.48, .55], [.42, .7], [.26, .82], [.15, .88], [.24, .94], [.25, 1], [.13, 1.05], [.09, 1.12], [.17, 1.2], [.18, 1.28], [.1, 1.42], [.05, 1.56], [.015, 1.8], [0, 1.82]];
function amalaka(r, h, n = 28) { const g = new T.SphereGeometry(1, n * 4, 12), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(z, x), q = Math.hypot(x, z), k = 1 - .13 * Math.pow(Math.abs(Math.sin(a * n / 2)), .7) * q; const e = Math.sqrt(q); P.setXYZ(i, Math.cos(a) * e * r * k, y * h / 2, Math.sin(a) * e * r * k); } g.computeVertexNormals(); return g; }
function figureGeo() {                                                     // standing carved figure, 1 high
  const L = []; const el = (x, y, z, a, b, c, rz = 0) => { const g = new T.SphereGeometry(1, 9, 7); g.scale(a, b, c); g.rotateZ(rz); g.translate(x, y, z); L.push(g); };
  el(0, .9, 0, .058, .072, .06); el(0, .985, 0, .045, .05, .045); el(0, .7, 0, .105, .13, .07); el(0, .53, 0, .085, .1, .065); el(-.055, .3, 0, .06, .24, .06, .06); el(.06, .3, 0, .06, .24, .06, -.1); el(-.15, .66, .02, .035, .13, .035, -.5); el(.16, .68, .03, .035, .12, .035, .7); el(.19, .82, .05, .03, .1, .03, -.3); el(-.17, .5, .05, .03, .1, .03, .5); const h = new T.TorusGeometry(.12, .014, 5, 16); h.translate(0, .92, -.04); L.push(h); const b = new T.BoxGeometry(.36, .07, .22); b.translate(0, .035, 0); L.push(b); return mergeGeometries(L.map(g => g.index ? g.toNonIndexed() : g).map(g => { g.deleteAttribute('uv'); return g; }));
}
// ---------------------------------------------------------------- building
export function temple(M, tour) {
  const clr = (x, z, y, k = 4.3) => tour && y == 4.6 && (Math.abs(x) < k && z > -17.2 || x > 0 && Math.abs(z + 4.5) < k);   // free aisle for the drone
  seed(11); const S = new Soup(), W = new Soup(), Au = new Soup(), group = new T.Group(), I = { pil: new Inst(pillarGeo(), M.stone), arch: new Inst(archGeo(), M.stone), bell: new Inst(bellGeo(), M.stone), kal: new Inst(lathe(kalashPts, 24), M.gold), fig: new Inst(figureGeo(), M.stone) }, eaves = [], lamps = [];
  const chajja = (P, y, o = 1.5) => { mould(S, P, [[0, .1], [.12, .22], [.2, .3], [.05, o * .75], [-.22, o], [-.14, o + .04], [.02, o + .04], [.42, .35], [.5, .1], [.62, .1]], y); eaves.push({ P: grow(P, o), y: y - .22 }); };
  const plinth = (P, y, h) => { const k = h / 2.4; mould(S, P, [[0, .9], [.35, .9], [.4, .75], [.62, .75], [.8, .5], [.86, .34], [.98, .34], [1.05, .52], [1.3, .52], [1.36, .3], [1.5, .3], [1.56, .42], [1.86, .42], [1.92, .22], [2.1, .22], [2.16, .4], [2.4, .4]].map(([a, b]) => [a * k, b]), y); };
  // open pillared hall
  function hall(P, y, o = {}) {
    const st = o.step || 3.6, pr = 4.6, sc = 1.0; mould(S, P, [[0, .25], [.12, .25], [.18, .1], [.3, .1]], y);
    const L = along(P, st, .55); L.forEach(p => { if (!clr(p.x, p.z, y)) I.pil.add(M4(p.x, y + .3, p.z, sc, 1, sc)); const cx = p.x + p.dx * p.L / 2, cz = p.z + p.dz * p.L / 2, w = p.L - .75; if (w > 1.2 && !clr(cx, cz, y) && !clr(p.x, p.z, y) && !clr(p.x + p.dx * p.L, p.z + p.dz * p.L, y)) I.arch.add(M4(cx, y + .3 + pr - .02, cz, w, Math.min(1.5, w * .55), 1, Math.atan2(-p.dz, p.dx))); });
    const I2 = grow(P, -4.2); if (o.inner !== false) along(I2, st * 1.05, 0).forEach(p => clr(p.x, p.z, y) || I.pil.add(M4(p.x, y + .3, p.z, sc, 1, sc)));
    mould(S, P, [[0, -.95], [0, .02], [.16, .02], [.2, .1], [.42, .1], [.46, .02], [.62, .02]], y + .3 + pr); chajja(P, y + H - .62, o.eave || 1.55);
    if (tour && y == 4.6) { along(grow(P, -.1), .5).forEach(p => { const x = p.x + p.dx * p.L / 2, z = p.z + p.dz * p.L / 2; if (clr(x, z, y, 3.5)) return; for (const [h, a, b] of [[.4, .24, .3], [.75, .5, .16], [1.05, .14, .36]]) S.add(new T.BoxGeometry(p.L + .02, a, b), M4(x, y + h, z, 1, 1, 1, Math.atan2(-p.dz, p.dx))); }); }
    else if (o.rail !== false) { const Q = grow(P, -.1); mould(S, Q, [[.3, 0], [.4, .1], [.5, .02], [.95, .08], [1.02, .16], [1.12, .16], [1.12, -.12]], y, false); }
  }
  // carved solid wall with pilasters, niches and figures
  function wall(P, y, hh) {
    mould(S, P, [[0, .55], [.3, .55], [.36, .4], [.55, .4], [.7, .2], [.78, .2], [.84, .34], [1, .34], [1.05, .1], [hh * .5, .1], [hh * .5 + .04, .26], [hh * .5 + .24, .26], [hh * .5 + .3, .08], [hh - 1.25, .08], [hh - 1.2, .24], [hh - 1, .24], [hh - .95, .1], [hh - .7, .14], [hh - .62, .3]], y); chajja(P, y + hh - .62, 1.15);
    along(P, 1.5, -.12, false).forEach((p, i) => { const ry = Math.atan2(p.nx, p.nz); for (const [yy, h] of [[1.15, hh * .5 - 1.25], [hh * .5 + .36, hh * .5 - 1.75]]) { for (const s of [-1, 1]) { const g = new T.BoxGeometry(.13, h, .22); S.add(g, M4(p.x + p.dx * s * p.L * .38, y + yy + h / 2, p.z + p.dz * s * p.L * .38, 1, 1, 1, ry)); } const t = new T.BoxGeometry(p.L * .9, .14, .34); S.add(t, M4(p.x, y + yy + h, p.z, 1, 1, 1, ry)); I.fig.add(M4(p.x + p.nx * .06, y + yy, p.z + p.nz * .06, h * .92, h * .92, h * .92, ry + rr(-.2, .2))); } });
  }
  // stepped pyramid roof covered with bells
  function roof(cx, cz, w, d, k, s, y, tiers, top = 1, gold = true) {
    const hh = .98 * top; let yy = y; for (let i = 0; i < tiers; i++) {
      const f = 1 - i / (tiers + .35), P = plan(w * f, d * f, k, s * f, cx, cz); mould(S, P, [[0, -.25], [hh * .34, -.25], [hh * .38, -.05], [hh * .5, .3], [hh * .58, .32], [hh * .64, .3], [hh * .98, -.35], [hh, -.35]], yy);
      const b = mix(1.35, .85, i / tiers) * Math.sqrt(top); along(P, 2.3 * Math.sqrt(top), .42).forEach((p, j) => { const q = b * (.86 + .14 * ((j * 7) % 3) / 2); I.bell.add(M4(p.x, yy + hh * .62, p.z, q, q * 1.05, q)); }); yy += hh; }
    const r = Math.min(w, d) * .062 + .3; S.add(lathe([[r * 1.5, 0], [r * 1.5, .25], [r * 1.1, .3], [r * 1.1, .55], [r * 1.65, .7], [r * 1.7, .85], [r * 1.35, 1.3], [r * .8, 1.7], [r * .75, 1.9]], 20), M4(cx, yy - .05, cz)); S.add(amalaka(r * 1.25, r * .75, 18), M4(cx, yy + 2.05 + r * .1, cz)); if (gold) I.kal.add(M4(cx, yy + 2.05 + r * .4, cz, r * 1.5)); else S.add(lathe(kalashPts, 14), M4(cx, yy + 2.05 + r * .4, cz, r * 1.4)); return yy + 2 + r * 3;
  }
  // curved ribbed spire
  function spire(cx, cz, w, y, h, o = {}) {
    const n = Math.round(h / .3), k = 3, s = w * .085, f = t => 1 - .3 * t - .3 * t * t * t, m0 = plan(w, w, k, s); let A = null, ya = 0; const N = m0.length, put = (t, out, yy) => { const F = f(t), B = m0.map(([x, z]) => { const c = Math.min(Math.abs(x), Math.abs(z)) > w * .5 - s * k - .01, e = 1 + out / (w * .5), b = c ? 1 + o.bh * out / w : 1; return [cx + x * F * e * b, cz + z * F * e * b]; }); if (A) for (let i = 0; i < N; i++) { const q = (i + 1) % N; S.quad([A[q][0], ya, A[q][1]], [A[i][0], ya, A[i][1]], [B[i][0], yy, B[i][1]], [B[q][0], yy, B[q][1]]); } A = B; ya = yy; };
    o.bh = o.bh || 0; for (let j = 0; j < n; j++) { const t = j / n, q = h / n, big = j % 7 == 6 ? .16 : 0; put(t, 0, y + t * h); put(t, 0, y + t * h + q * .42); put(t, .1 + big, y + t * h + q * .5); put(t, .12 + big, y + t * h + q * .82); put(t + .5 / n, 0, y + t * h + q * .95); }
    for (const [a, b] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) for (let j = 0; j < n * .97; j += 1) { const t = j / n, F = f(t), ww = w * .3 * F, r = w * .5 * F, g = new T.BoxGeometry(a ? .26 : ww, h / n * .62, b ? .26 : ww); S.add(g, M4(cx + a * (r + .1), y + t * h + h / n * .5, cz + b * (r + .1))); if (j % 2 == 0) { const e = new T.BoxGeometry(a ? .3 : ww * .34, h / n * 1.3, b ? .3 : ww * .34); S.add(e, M4(cx + a * (r + .2), y + t * h + h / n * .8, cz + b * (r + .2))); } }
    const r = w * .5 * f(1), yt = y + h; mould(S, plan(r * 2, r * 2, 2, r * .16, cx, cz), [[0, .1], [.2, .3], [.35, .3], [.4, 0], [.5, 0]], yt); S.add(lathe([[r * .82, .4], [r * .78, 1.0], [r * .9, 1.1]], 24), M4(cx, yt, cz)); S.add(new T.CylinderGeometry(r * .8, r * .85, 1.6, 24), M4(cx, yt + .5, cz)); return { y: yt + 1, r };
  }
  // ---------------- composition: z grows toward the visitor
  const base = 0, P0 = plan(30, 26, 3, 1.5, 0, 0), hy = 4.6;                 // hy: floor of the ground storey above the terrace
  const pr = plan(21, 19, 2, 2.2, 0, 33.5), rg = plan(27, 21, 2, 2.4, 0, 16.5), sb = plan(37, 27, 3, 2.2, 0, -4.5), gb = plan(29, 27, 4, 1.7, 0, -30), wL = plan(17, 19, 2, 2, -25.5, -4.5), wR = plan(17, 19, 2, 2, 25.5, -4.5), oL = plan(11, 12, 1, 1.8, -37.5, -4.5), oR = plan(11, 12, 1, 1.8, 37.5, -4.5);
  [pr, rg, sb, gb, wL, wR, oL, oR].forEach(P => plinth(grow(P, 1.1), base, hy)); 
  hall(pr, hy); hall(rg, hy); hall(sb, hy); hall(wL, hy); hall(wR, hy); hall(oL, hy, { inner: false }); hall(oR, hy, { inner: false }); wall(gb, hy, H);
  hall(rg, hy + H, { rail: true }); hall(sb, hy + H); hall(wL, hy + H, { inner: false }); hall(wR, hy + H, { inner: false }); wall(gb, hy + H, H); hall(sb, hy + 2 * H, { inner: false }); wall(gb, hy + 2 * H, H);
  // dark cores so the halls read deep, not empty
  if (tour) { const gate = (x, z, ry) => { const c = Math.cos(ry), s = Math.sin(ry); for (const k of [-1, 1]) I.pil.add(M4(x + k * 3.4 * c, hy + .3, z - k * 3.4 * s)); I.arch.add(M4(x, hy + 4.88, z, 6.0, 1.7, 1, ry)); }; for (const z of [42.45, 24.6, 8.4]) gate(0, z, 0); for (const x of [17.6, 33.4, 42.4]) gate(x, -4.5, Math.PI / 2); }
  const core = new Soup(); [[sb, 0], [sb, 1], [sb, 2], [rg, 1], [wL, 0], [wL, 1], [wR, 0], [wR, 1]].filter(([, l]) => !(tour && l == 0)).forEach(([P, l]) => mould(core, grow(P, -7.2), [[0, 0], [H - .9, 0]], hy + l * H + .3, false));
  roof(0, 33.5, 19, 17, 2, 2, hy + H, 6, .92); roof(0, 16.5, 25, 19, 2, 2.2, hy + 2 * H, 7, 1.0); roof(0, -4.5, 34, 25, 3, 2, hy + 3 * H, 9, 1.08);
  for (const s of [-1, 1]) { roof(s * 25.5, -4.5, 15.5, 17, 2, 1.8, hy + 2 * H, 6, .85); roof(s * 37.5, -4.5, 10, 11, 1, 1.6, hy + H, 5, .78);
    roof(s * 8.4, 41.2, 4.4, 4.4, 1, .6, hy + H, 3, .6, false); roof(s * 11, 25.4, 5, 5, 1, .7, hy + 2 * H, 3, .7, false); roof(s * 14.6, 7.4, 5.6, 5.6, 1, .8, hy + 3 * H, 4, .7, false); roof(s * 11.4, 13, 5, 5, 1, .7, hy + H + .1, 0, .6, false); roof(s * 31.6, 3.4, 4, 4, 1, .5, hy + 2 * H, 3, .55, false); roof(s * 31.6, -12.4, 4, 4, 1, .5, hy + 2 * H, 3, .55, false); roof(s * 15.2, -16.5, 5, 5, 1, .7, hy + 3 * H, 3, .7, false); }
  // shikhara with its small attached spires
  const sy = hy + 3 * H; mould(S, plan(26, 25, 4, 1.5, 0, -30), [[0, 0], [.5, 0], [.6, .3], [.9, .3], [1, 0], [1.5, 0], [1.6, .35], [1.9, .35], [2, .1]], sy);
  const top = spire(0, -30, 19, sy + 1.9, 27, { bh: 1.2 });
  for (const [a, b] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const t = spire(a * 6.9, -30 + b * 6.9, 9, sy + 1.9, 13); S.add(amalaka(t.r * 1.25, 1), M4(a * 6.9, t.y + .5, -30 + b * 6.9)); I.kal.add(M4(a * 6.9, t.y + .9, -30 + b * 6.9, 1.15)); }
  for (const a of [-1, 1]) for (const b of [-1, 1]) { const t = spire(a * 9.6, -30 + b * 9.2, 5.2, sy + 1.9, 7.4); S.add(amalaka(t.r * 1.3, .8, 18), M4(a * 9.6, t.y + .3, -30 + b * 9.2)); I.kal.add(M4(a * 9.6, t.y + .6, -30 + b * 9.2, .8)); }
  Au.add(amalaka(top.r * 1.22, 2.2, 32), M4(0, top.y + .9, -30)); Au.add(lathe([[top.r * .8, 0], [top.r * .85, .3], [top.r * .5, .7], [top.r * .4, 1]], 28), M4(0, top.y + 1.8, -30)); I.kal.add(M4(0, top.y + 2.5, -30, 2.7));
  const fy = top.y + 8.2; Au.add(new T.CylinderGeometry(.1, .14, 10, 10), M4(0, fy, -30)); for (let i = 0; i < 9; i++) Au.add(new T.TorusGeometry(.17, .06, 6, 14), M4(0, fy - 3.5 + i * .95, -30, 1, 1, 1, 0, Math.PI / 2)); Au.add(new T.BoxGeometry(1.4, .22, .3), M4(.35, fy + 5, -30));
  // corner shrines
  for (const s of [-1, 1]) for (const cz of [46, -44]) { const cx = s * 41.5, P = plan(8, 8, 2, .9, cx, cz); plinth(P, 0, 1.6); wall(P, 1.6, 5.4); mould(S, plan(7.4, 7.4, 2, .8, cx, cz), [[0, 0], [.4, .25], [.8, 0], [1, 0]], 7); const q = spire(cx, cz, 6.6, 7.9, 9.5, { bh: .8 }); S.add(amalaka(q.r * 1.28, 1, 22), M4(cx, q.y + .45, cz)); I.kal.add(M4(cx, q.y + .9, cz, 1.25)); }
  // white marble stair, 32 steps, with side walls
  const n = 32, z0 = 44.2, run = .46, sw = 7.6; for (let i = 0; i < n; i++) W.box(-sw, sw, 0, hy - i * hy / n, z0 + i * run - .02, z0 + (i + 1) * run); W.box(-9.5, 9.5, hy - .2, hy + .02, 41, z0 + .02);
  for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) { const zz = z0 + i * 4, yy = hy * (1 - i / 4) + .75; mould(S, plan(2, 4, 0, 0, s * (sw + 1), zz + 2), [[0, .12], [.3, .12], [.4, 0], [yy - .5, 0], [yy - .4, .15], [yy - .1, .15], [yy, .02]], 0); } I.bell.add(M4(s * (sw + 1), hy * .25 + .7, z0 + 14.4, 1.5)); }
  const add = (s, m, o = {}) => { const k = new T.Mesh(s.geo ? s.geo() : s, m); k.castShadow = k.receiveShadow = true; Object.assign(k, o); group.add(k); return k; };
  add(S, M.stone); add(W, M.marble); add(Au, M.gold); add(core, M.dark); Object.values(I).forEach(i => group.add(i.mesh()));
  const halls = [[pr, 0, 0, 33.5, 21, 19], [rg, 0, 0, 16.5, 27, 21], [sb, 0, 0, -4.5, 37, 27], [wL, 0, -25.5, -4.5, 17, 19], [wR, 0, 25.5, -4.5, 17, 19], [oL, 0, -37.5, -4.5, 11, 12], [oR, 0, 37.5, -4.5, 11, 12], [rg, 1], [sb, 1], [wL, 1], [wR, 1], [sb, 2]].map(([P, f, cx, cz, w, d]) => ({ P, f, cx, cz, w, d }));
  return { halls, H, group, eaves, flag: { x: 0, y: fy + 4.6, z: -30 }, floors: [pr, rg, sb, wL, wR], hy, stair: { z0, z1: z0 + n * run, sw } };
}
