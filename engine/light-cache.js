// Soft light without noise: shadow maps from many sky directions (and across the sun's disc) are drawn once into
// texture arrays, then every lit material adds them all up in a single pass. The camera can then move freely.
import { T } from './geo.js'; import { fsq, skyJS } from './fx.js';
export const halton = (i, b) => { let f = 1, x = 0; while (i > 0) { f /= b; x += f * (i % b); i = Math.floor(i / b); } return x; };
export async function lightCache(r, scene, SUN, o, pause) {
  const { ext, sunColor, sunPower, skyGain, open, NS, NU, sizeS, sizeU, sunSoft } = o, tgt = new T.Vector3(0, -8, 22);
  const mk = n => { const l = new T.DirectionalLight(); l.castShadow = true; l.shadow.mapSize.set(n, n); const c = l.shadow.camera; c.left = c.bottom = -ext; c.right = c.top = ext; c.near = 40; c.far = 660; l.shadow.autoUpdate = false; l.target.position.copy(tgt); scene.add(l, l.target); return l; };
  const arr = (n, k) => { const a = new T.WebGLArrayRenderTarget(n, n, k, { type: T.FloatType, format: T.RedFormat, minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthBuffer: false }); a.texture.generateMipmaps = false; return a; };
  const sky = mk(sizeS), sun = mk(sizeU), aS = arr(sizeS, NS), aU = arr(sizeU, NU), tiny = new T.WebGLRenderTarget(4, 4), far = new T.PerspectiveCamera(1, 1, 1, 2), ov = new T.MeshBasicMaterial(), oc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const cp = fsq('uniform sampler2D a;void main(){O=vec4(texture(a,v).r);}', { a: { value: null } }); far.position.set(0, 9000, 0); far.lookAt(0, 9999, 0.1); far.updateMatrixWorld();
  const U = { uSkyT: { value: aS.texture }, uSunT: { value: aU.texture }, uSkyM: { value: [] }, uSunM: { value: [] }, uSkyD: { value: [] }, uSkyC: { value: [] } };
  const x = SUN.clone().cross(new T.Vector3(0, 1, 0)).normalize(), y = SUN.clone().cross(x), at = (L, d) => { L.position.copy(d).multiplyScalar(330).add(tgt); L.shadow.needsUpdate = true; };
  const draw = (L, a, i) => { r.autoClear = true; r.setRenderTarget(tiny); r.render(scene, far); if (a) { cp.u.a.value = L.shadow.map.depthTexture; r.setRenderTarget(a, i); r.render(cp.s, oc); } return L.shadow.matrix.clone(); };
  scene.overrideMaterial = ov; sun.castShadow = false;
  for (let i = 0; i < NS; i++) { const c = (i + .5) / NS, u = Math.sqrt(1 - c * open), s = Math.sqrt(1 - u * u), f = 6.2832 * halton(i + 1, 2), d = new T.Vector3(Math.cos(f) * s, u, Math.sin(f) * s), l = skyJS(d, SUN), p = Math.min(3.1416 / u, 9) * skyGain / NS; at(sky, d); U.uSkyM.value.push(draw(sky, aS, i)); U.uSkyD.value.push(d); U.uSkyC.value.push(new T.Vector3(...l).multiplyScalar(p)); if (i % 6 == 5) await pause(i / (NS + NU)); }
  sky.castShadow = false; sun.castShadow = true;
  for (let i = 0; i <= NU; i++) { const e = 6.2832 * halton(i + 1, 2), q = i < NU ? sunSoft * Math.sqrt((i + .5) / NU) : 0; at(sun, SUN.clone().addScaledVector(x, Math.cos(e) * q).addScaledVector(y, Math.sin(e) * q)); const m = draw(sun, i < NU ? aU : null, i); if (i < NU) U.uSunM.value.push(m); else { U.map = sun.shadow.map.depthTexture; U.mat = m; } if (i % 4 == 3) await pause((NS + i) / (NS + NU)); }
  scene.overrideMaterial = null; sun.castShadow = false; sun.color.set(sunColor); sun.intensity = sunPower; sun.position.copy(SUN).multiplyScalar(330).add(tgt); sky.shadow.map.dispose(); sky.shadow.dispose(); scene.remove(sky, sky.target); r.setRenderTarget(null);
  return { U, sun, NS, NU };
}
// teach every standard material to read the cache
let key = 0;
export function useCache(m, C) {
  if (m.userData.lc) return; m.userData.lc = true; const f = m.onBeforeCompile, plain = f === T.Material.prototype.onBeforeCompile, thin = m.userData.thin || 0, open = m.userData.open, id = plain ? `lc${thin}${open}` : 'lc-' + key++; m.customProgramCacheKey = () => id;
  m.onBeforeCompile = s => {
    f.call(m, s); for (const k of ['uSkyT', 'uSunT', 'uSkyM', 'uSunM', 'uSkyD', 'uSkyC']) s.uniforms[k] = C.U[k];
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSP;varying vec3 vSN;').replace('#include <fog_vertex>', '#include <fog_vertex>\n{vec4 q=vec4(transformed,1.);vec3 n=objectNormal;\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;n=mat3(instanceMatrix)*n;\n#endif\nvSP=(modelMatrix*q).xyz;vSN=mat3(modelMatrix)*n;}');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vSP;varying vec3 vSN;uniform highp sampler2DArray uSkyT;uniform highp sampler2DArray uSunT;uniform mat4 uSkyM[${C.NS}];uniform mat4 uSunM[${C.NU}];uniform vec3 uSkyD[${C.NS}];uniform vec3 uSkyC[${C.NS}];
float lcVis(highp sampler2DArray t,mat4 m,vec3 p,float i){vec3 q=(m*vec4(p,1.)).xyz;return any(lessThan(q.xy,vec2(0.)))||any(greaterThan(q.xy,vec2(1.)))?1.:step(q.z-.0002,textureLod(t,vec3(q.xy,i),0.).r);}
float lcSun(vec3 N){${open ? 'return 1.;' : `vec3 p=vSP+N*.07;float s=0.;for(int i=0;i<${C.NU};i++)s+=lcVis(uSunT,uSunM[i],p,float(i));return s/${C.NU}.;`}}
vec3 lcSky(vec3 n,vec3 N){vec3 e=vec3(0.),p=vSP+N*.07;for(int i=0;i<${C.NS};i++){float d=dot(n,uSkyD[i]),w=max(d,0.)+${thin.toFixed(2)}*(max(-d,0.)*.3+.1);if(w>0.)e+=uSkyC[i]*w${open ? '' : '*lcVis(uSkyT,uSkyM[i],p,float(i))'};}return e;}`)
      .replace('#include <lights_fragment_begin>', T.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight );directLight.color*=lcSun(lcN);').replace(/^/, 'vec3 lcN=normalize(vSN);\n#ifdef DOUBLE_SIDED\nlcN*=faceDirection;\n#endif\n') + '\nreflectedLight.directDiffuse+=lcSky(inverseTransformDirection(normal,viewMatrix),lcN)*RECIPROCAL_PI*material.diffuseContribution;\n');
  };
}
