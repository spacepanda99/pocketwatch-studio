import * as T from './three.module.min.js';
export { T };
T.ColorManagement.enabled = false;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
export const ss = (a, b, t) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
export const lin = (a, b, t) => clamp((t - a) / (b - a));
export const pop = u => { u = clamp(u); return u >= 1 ? 1 : u <= 0 ? 0 : 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2; };            // lands with a small overshoot
export const tw = (t, n = 12) => Math.floor(t * n + 1e-6) / n;                                                                          // hold a pose: 12 = on twos, 8 = on threes
export const rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const kf = (t, K, i = 1) => { if (t <= K[0][0]) return K[0][i]; for (let k = 1; k < K.length; k++) if (t < K[k][0]) return lerp(K[k - 1][i], K[k][i], ss(K[k - 1][0], K[k][0], t)); return K[K.length - 1][i]; };
// smooth path through all keys without overshooting (monotone cubic)
export const path = (t, K, i = 1) => {
  const n = K.length; if (t <= K[0][0]) return K[0][i]; if (t >= K[n - 1][0]) return K[n - 1][i]; let k = 1; while (t >= K[k][0]) k++;
  const d = j => (K[j + 1][i] - K[j][i]) / (K[j + 1][0] - K[j][0]), m = j => { if (j <= 0 || j >= n - 1) return 0; const a = d(j - 1), b = d(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
  const h = K[k][0] - K[k - 1][0], u = (t - K[k - 1][0]) / h, a = m(k - 1) * h, b = m(k) * h, p = K[k - 1][i], q = K[k][i];
  return (2 * u ** 3 - 3 * u * u + 1) * p + (u ** 3 - 2 * u * u + u) * a + (3 * u * u - 2 * u ** 3) * q + (u ** 3 - u * u) * b;
};
export const hex = c => { const n = parseInt(c.slice(1), 16); return new T.Vector3((n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };

// The website's player downloads all of a film's files as one pack and hands them over here (window.filmPack on the page around this one: name -> Blob or nothing).
// Without that page (recording, tests, opened by itself) every file is simply read from its own address.
const held = async u => { try { return parent !== window && parent.filmPack ? await parent.filmPack(u) : null; } catch { return null; } };
export const getJ = async u => { const b = await held(u); return b ? JSON.parse(await b.text()) : (await fetch(u)).json(); };
export const picture = async u => { const b = await held(u), im = new Image(), src = b ? URL.createObjectURL(b) : u; await new Promise((ok, no) => { im.onload = ok; im.onerror = () => no(new Error('missing ' + u)); im.src = src; }); if (b) URL.revokeObjectURL(src); return im; };
export const font = async (name, u) => { const b = await held(u), f = new FontFace(name, b ? await b.arrayBuffer() : `url(${u})`); await f.load(); document.fonts.add(f); };
const loads = [], texs = {}; export let index = {}; export const setIndex = i => index = i;
export function tex(url) {
  if (texs[url]) return texs[url]; const t = new T.Texture(); t.premultiplyAlpha = true; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; t.wrapS = T.MirroredRepeatWrapping;
  loads.push(picture(url).then(im => { t.image = im; t.needsUpdate = true; })); return texs[url] = t;
}
export const loaded = () => Promise.all(loads);
export const warmers = R => Object.values(texs).map(t => () => R.initTexture(t));   // one small step per picture: puts it on the graphics chip before it is first seen
const VS = 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
const FS = `precision highp float; varying vec2 u; uniform sampler2D map; uniform vec3 tint, light, rd, rl; uniform float op, rec, lod;
void main(){ vec4 c=texture2D(map,u,lod-.35); if(c.a<.004) discard; vec3 p=c.rgb/c.a;
 if(rec>0.){ float l=dot(p,vec3(.3,.55,.15)); p=mix(p, mix(rd,rl,smoothstep(.12,.72,l)), rec); }
 gl_FragColor=vec4(p*tint*light, 1.)*c.a*op; }`;
const FB = `precision highp float; varying vec2 u; uniform sampler2D map; uniform vec2 r; uniform vec4 box; uniform float op, lod; uniform vec3 col;
float s(vec2 q){ vec2 k=step(box.xy,q)*step(q,box.zw); return textureLod(map,q,lod).a*k.x*k.y; }
void main(){ float a=s(u)*.16; for(int i=0;i<6;i++){ float t=float(i)*1.0472; vec2 d=vec2(cos(t),sin(t)); a+=s(u+d*r)*.08; a+=s(u+vec2(-d.y,d.x)*r*.55)*.06; } a*=op; if(a<.003) discard; gl_FragColor=vec4(col*a,a); }`;
const quad = (() => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; })();
export { quad };
const base = { transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };
export const zones = { out: { value: new T.Vector3(1, 1, 1) }, room: { value: new T.Vector3(1, 1, 1) }, gfx: { value: new T.Vector3(1, 1, 1) } };
export const mat = (map, zone = 'out') => new T.ShaderMaterial({ ...base, vertexShader: VS, fragmentShader: FS, uniforms: { map: { value: map }, tint: { value: new T.Vector3(1, 1, 1) }, light: zones[zone], op: { value: 1 }, rec: { value: 0 }, rd: { value: new T.Vector3() }, rl: { value: new T.Vector3(1, 1, 1) }, lod: { value: 0 } } });
const smat = map => new T.ShaderMaterial({ ...base, vertexShader: VS, fragmentShader: FB, uniforms: { map: { value: map }, r: { value: new T.Vector2() }, box: { value: new T.Vector4(0, 0, 1, 1) }, op: { value: .4 }, lod: { value: 2 }, col: { value: new T.Vector3(.02, .07, .09) } } });
let seq = 0;
/** One cut-out. It turns, scales and moves about its own origin. o: x,y,rot,s,sx,sy,zone,ord,tint,sh:[dx,dy,blur,strength],ext (mirror the edges outwards) */
export class Piece extends T.Object3D {
  constructor(par, name, o = {}) {
    super(); const r = o.rect || index[name]; if (!r) throw new Error('no piece ' + name); par.add(this); this.o = o; let [x, y, w, h] = r; const m = o.map || tex(`tex/${name}.webp`), e = o.ext || 0;
    const ord = o.ord ?? par.ord ?? 0; this.ord = ord; this.zone = o.zone || par.zone;
    if (o.sh) { const [dx, dy, b, k] = o.sh, p = b * 1.6, g = quad.clone(), pe = p + e, U = [-pe / w, 1 + p / h, 1 + pe / w, 1 + p / h, 1 + pe / w, -p / h, -pe / w, -p / h]; g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
      const M = this.shm = smat(m); M.uniforms.r.value.set(b / w, b / h); M.uniforms.op.value = this.shk = k; M.uniforms.lod.value = Math.max(0, Math.log2(b * (o.res || 1.6) * .8)); if (e) M.uniforms.box.value.set(-9, 0, 9, 1);
      this.shadow = new T.Mesh(g, M); this.shadow.position.set(x - pe + dx, y - p + dy, 0); this.shadow.scale.set(w + 2 * pe, h + 2 * p, 1); this.shadow.renderOrder = (o.shord ?? ord) + (++seq) * 1e-5; this.add(this.shadow); }
    let g = quad; if (e) { g = quad.clone(); const k = e / w; g.setAttribute('uv', new T.Float32BufferAttribute([-k, 1, 1 + k, 1, 1 + k, 0, -k, 0], 2)); x -= e; w += 2 * e; }
    this.m = mat(m, o.zone || par.zone || 'out'); this.mesh = new T.Mesh(g, this.m); this.mesh.position.set(x, y, 0); this.mesh.scale.set(w, h, 1); this.mesh.renderOrder = ord + (++seq) * 1e-5; this.add(this.mesh);
    this.position.set(o.x || 0, o.y || 0, o.z || 0); this.rotation.z = o.rot || 0; this.k(o.sx ?? o.s ?? 1, o.sy ?? o.s ?? 1); if (o.tint) this.tint(o.tint);
  }
  k(a, b = a) { this.scale.set(a || 1e-5, b || 1e-5, 1); return this; }
  at(x, y, r) { this.position.x = x; this.position.y = y; if (r !== undefined) this.rotation.z = r; return this; }
  op(a) { this.m.uniforms.op.value = a; if (this.shm) this.shm.uniforms.op.value = this.shk * a; this.visible = a > .003; return this; }
  tint(c, g = 1) { const v = this.m.uniforms.tint.value; v.copy(typeof c === 'string' ? hex(c) : c).multiplyScalar(g); return this; }
  rec(a, d, l) { const U = this.m.uniforms; U.rec.value = a; if (d) { U.rd.value.copy(hex(d)); U.rl.value.copy(hex(l)); } return this; }
}
/** A group whose children use picture coordinates (y down) */
export function group(par, o = {}) { const g = new T.Object3D(); par.add(g); g.ord = o.ord ?? par.ord; g.zone = o.zone ?? par.zone; g.position.set(o.x || 0, o.y || 0, 0); if (o.s) g.scale.set(o.s, o.s, 1); return g; }
/** All cards at distance d from the first camera position, in opening-frame pixels */
export function layer(scene, d, zone = 'out', ord) { const s = d * .001, g = new T.Object3D(); g.position.set(-800 * s, 400 * s, -d); g.scale.set(s, -s, s); g.ord = ord ?? 10000 - d * 10; g.zone = zone; g.d = d; scene.add(g); return g; }
/** Letters or shapes cut from card, drawn once on a canvas: pale lit edge up left, dark edge down right, a little grain. Returns {map, w, h} in units. */
export function cut(draw, w, h, S, o = {}) {
  const c = document.createElement('canvas'), W = c.width = Math.ceil(w * S), H = c.height = Math.ceil(h * S), x = c.getContext('2d'), m = document.createElement('canvas'); m.width = W; m.height = H; const y = m.getContext('2d'); y.scale(S, S); draw(y);
  const tn = col => { const q = document.createElement('canvas'); q.width = W; q.height = H; const z = q.getContext('2d'); z.drawImage(m, 0, 0); z.globalCompositeOperation = 'source-in'; z.fillStyle = col; z.fillRect(0, 0, W, H); return q; }, e = (o.edge ?? 1.6) * S;
  if (o.edge !== 0) { x.drawImage(tn(o.dark || 'rgba(0,0,0,.55)'), e * .6, e * .7); x.drawImage(tn(o.light || '#ffffff'), -e * .45, -e * .5); } x.drawImage(m, 0, 0);
  if (o.grain !== 0) { const n = document.createElement('canvas'); n.width = n.height = 128; const z = n.getContext('2d'), I = z.createImageData(128, 128); for (let i = 0; i < 16384; i++) { const v = rnd(i) > .5 ? 255 : 0; I.data.set([v, v, v, rnd(i + .5) * 16], i * 4); } z.putImageData(I, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = x.createPattern(n, 'repeat'); x.fillRect(0, 0, W, H); }
  const t = new T.CanvasTexture(c); t.premultiplyAlpha = true; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; return { map: t, w, h };
}
const mc = document.createElement('canvas').getContext('2d');
export const measure = (s, px, f) => { mc.font = `${px}px ${f}`; return mc.measureText(s).width; };
export function letters(s, px, f, fill, S = 2, o = {}) { const w = measure(s, px, f) + px * .16, h = px * 1.24; return cut(c => { c.font = `${px}px ${f}`; c.textBaseline = 'alphabetic'; c.fillStyle = fill; c.fillText(s, px * .08, px * .94); }, w, h, S, { edge: px * .022, ...o }); }
