// Living sound: loops that follow the camera. Starts only after the visitor's first click.
const URLS = k => new URL(`../audio/${k}.ogg`, import.meta.url), sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const SETS = { subah: ['birds', 'fall', 'air', 'hall'], deepotsav: ['night', 'fall', 'air', 'hall', 'fire'], globe: ['hall', 'fire'] };
export class Sound {
  constructor(env, on) { this.env = env; this.on = on; this.g = {}; }
  async start() {
    if (this.ctx) { this.ctx.resume(); return; } const c = this.ctx = new AudioContext(), out = this.out = c.createGain(), lim = c.createDynamicsCompressor(); out.gain.value = 0; lim.threshold.value = -8; lim.ratio.value = 8; out.connect(lim).connect(c.destination);
    const open = this.open = c.createBiquadFilter(), rev = c.createConvolver(), wet = this.wet = c.createGain(); open.type = 'lowpass'; open.frequency.value = 18000; open.Q.value = .3; wet.gain.value = 0; const n = Math.round(c.sampleRate * 2.2), ir = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let l = 0; for (let i = 0; i < n; i++) { l += ((Math.random() * 2 - 1) - l) * .42; d[i] = l * Math.exp(-i / n * 6.5); } } rev.buffer = ir; open.connect(out); open.connect(rev).connect(wet).connect(out);
    await Promise.all(SETS[this.env].map(async k => { try { const r = await fetch(URLS(k)); if (!r.ok) throw new Error(k + ' ' + r.status); const b = await c.decodeAudioData(await r.arrayBuffer()), s = c.createBufferSource(), g = this.g[k] = c.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; s.connect(g); if (k == 'fall') { const p = this.pan = c.createStereoPanner(); g.connect(p).connect(open); } else g.connect(k == 'hall' || k == 'fire' ? out : open); s.start(0, Math.random() * b.duration); } catch (e) { console.warn('sound', e.message); } })); this.set(this.on);
  }
  set(on) { this.on = on; if (this.ctx) this.out.gain.setTargetAtTime(on ? 1 : 0, this.ctx.currentTime, .25); }
  // p: camera position, right: its right-hand direction, inside 0..1, v: speed in m/s
  follow(p, right, inside, v) {
    if (!this.ctx) return; const t = this.ctx.currentTime, to = (k, x) => this.g[k]?.gain.setTargetAtTime(x, t, .22), q = 1 - inside; if (this.env == 'globe') { to('hall', .8); to('fire', .5 + 1.1 * (1 - sm(120, 420, p.length()))); return; }
    const dx = p.x, dz = p.z - 118, dy = Math.max(0, Math.abs(p.y + 40) - 34), d = Math.hypot(dx, dy, dz), high = sm(20, 110, p.y); to('fall', (1.7 / (1 + (d / 24) ** 2) + .07) * (1 - .8 * inside)); if (this.pan) this.pan.pan.setTargetAtTime(Math.max(-.8, Math.min(.8, -(dx * right.x + dy * right.y + dz * right.z) / Math.max(d, 12))), t, .2);
    const garden = 1 - .55 * sm(70, 280, Math.hypot(p.x, p.y, p.z - 20)); to('birds', 1.25 * garden * (1 - .72 * inside)); to('night', 1.1 * garden * (1 - .8 * inside)); to('air', (.42 + .8 * high + Math.min(.8, v / 45)) * (1 - .8 * inside)); to('hall', 1.1 * inside); to('fire', (.25 + .9 * inside) * (1 - sm(20, 160, Math.hypot(p.x, p.y, p.z - 20)))); this.open.frequency.setTargetAtTime(2200 + 15800 * q * q, t, .25); this.wet.gain.setTargetAtTime(.55 * inside, t, .3);
  }
}
