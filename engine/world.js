// The places to visit, and what the camera may do in each world.
import { Vector3 as V3 } from 'three';
import { Solid } from './solid.js';
export const VIEWS = {
  mandir: [
    { id: 'poora', name: 'Poora drishya', short: 'Poora', p: [-86, 30, 232], a: [2, 6, 14], fov: 40 }, { id: 'jharna', name: 'Jharna', short: 'Jharna', p: [-30, -20, 163], a: [2, -24, 108], fov: 52 }, { id: 'kund', name: 'Kund ke saamne', short: 'Kund', p: [0, -3.2, 121], a: [0, 13, 40], fov: 50 },
    { id: 'seedhiyan', name: 'Seedhiyan', short: 'Seedhiyan', p: [9.5, -2.7, 88], a: [-3, 7.4, 34], fov: 55 }, { id: 'dwar', name: 'Mukhya dwar', short: 'Dwar', p: [5.5, 7.2, 57], a: [-1.5, 9.6, 26], fov: 58 }, { id: 'raasta', name: 'Andar ka raasta', short: 'Raasta', p: [0, 7, 36], a: [0, 7.2, -14], fov: 60 },
    { id: 'garbhagriha', name: 'Garbhagriha', short: 'Garbhagriha', p: [-1.1, 7.3, -1.2], a: [.15, 7.55, -15], fov: 52 }, { id: 'shikhar', name: 'Shikhar aur dhwaja', short: 'Shikhar', p: [30, 61, -3], a: [-1, 59, -30], fov: 48 }, { id: 'upar', name: 'Upar se', short: 'Upar se', p: [-46, 96, 104], a: [4, 0, 10], fov: 46 }],
  globe: [{ id: 'saamne', name: 'Saamne se', short: 'Saamne', p: [-22, 66, 490], a: [0, 14, 0], fov: 30 }, { id: 'paas', name: 'Kaanch ke paas', short: 'Paas se', p: [0, 14, 150], a: [0, 22, 0], fov: 45 }, { id: 'side', name: 'Side se', short: 'Side se', p: [300, 60, 60], a: [0, 14, 0], fov: 37 }, { id: 'peeche', name: 'Peeche se', short: 'Peeche', p: [-40, 60, -330], a: [0, 16, 0], fov: 37 }, { id: 'upar', name: 'Upar se', short: 'Upar se', p: [-60, 170, 170], a: [0, 14, 0], fov: 42 }]
};
const cl = (v, a, b) => Math.min(b, Math.max(a, v));
export function openSky(solid, indoors, worker) {
  const C = new V3(0, 8, 12), jobs = new Map(); let n = 0; if (worker) { worker.postMessage({ bits: solid.b, room: solid.c }); worker.onmessage = ({ data: { id, r } }) => { jobs.get(id)?.(r && r.map(p => new V3(...p))); jobs.delete(id); }; }
  return {
    indoors, hit: (p, r) => solid.hit(p.x, p.y, p.z, r), ray: (p, d) => solid.ray(p, d), limit(p) { const d = p.distanceTo(C); if (d > 335) p.sub(C).multiplyScalar(335 / d).add(C); p.y = cl(p.y, -78, 180); return p; },
    pivot: (p, d) => p.clone().addScaledVector(d, cl(C.clone().sub(p).dot(d), 15, 335)), speed: p => indoors(p) > .3 ? 6.5 : 9 + .13 * Math.max(0, p.distanceTo(C) - 40),
    route: (a, b) => worker ? new Promise(f => { jobs.set(++n, f); worker.postMessage({ id: n, a: a.toArray(), b: b.toArray() }); }) : Promise.resolve(solid.way(a, b))
  };
}
export function glassRoom() {
  const G = new V3(0, 29, 3), hit = (p, r) => p.distanceTo(G) < 82 + r * 6 || p.y < -38 + r || (p.y < 6 && Math.hypot(p.x, p.z - 3) < 100 + r);
  return {
    indoors: () => 0, hit, ray(p, d) { const o = p.clone().sub(G), b = o.dot(d), q = b * b - o.lengthSq() + 45 * 45; return q > 0 && b < 0 ? -b - Math.sqrt(q) : 0; }, limit(p) { const d = p.distanceTo(G); if (d > 500) p.sub(G).multiplyScalar(500 / d).add(G); p.y = cl(p.y, -34, 300); p.z = Math.max(p.z, -430); return p; },
    pivot: (p, d) => p.clone().addScaledVector(d, cl(new V3(0, 16, 0).sub(p).dot(d), 60, 520)), speed: () => 60,
    async route(a, b) { const u = a.clone().sub(G), v = b.clone().sub(G), ra = u.length(), rb = v.length(), an = u.angleTo(v); if (an < .02) return [a, b]; const ax = u.clone().cross(v); if (ax.lengthSq() < 1) ax.set(0, 1, 0); ax.normalize(); if (Math.abs(ax.y) < .5 && an > 2.4) ax.set(0, 1, 0); const n = Math.ceil(an / .12), o = [a]; for (let i = 1; i < n; i++) { const k = i / n, q = u.clone().applyAxisAngle(ax, an * k).normalize().multiplyScalar(Math.max(125, ra + (rb - ra) * k)).add(G); q.y = Math.max(q.y, -20); o.push(q); } o.push(b); return o; }
  };
}
export const loadSolid = env => Solid.load(new URL(`../data/solid-${env}.bin.gz`, import.meta.url));
