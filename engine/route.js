// finds a clear way through the air, off the main thread
import { Solid } from './solid.js';
class P { constructor(x, y, z) { this.x = x; this.y = y; this.z = z; } distanceTo(b) { return Math.hypot(this.x - b.x, this.y - b.y, this.z - b.z); } }
let S; onmessage = ({ data: m }) => { if (m.bits) { S = new Solid(m.bits, m.room); return; } let r = null; try { r = S.way(new P(...m.a), new P(...m.b)); } catch (e) { console.error(e); } postMessage({ id: m.id, r: r && r.map(p => [p.x, p.y, p.z]) }); };
