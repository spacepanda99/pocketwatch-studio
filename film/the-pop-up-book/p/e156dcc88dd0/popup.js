// THE POP-UP BOOK - a leather book opens and the pull between its two pages stands it up as the film's exact first frame.
// How it folds: the spine runs front to back down the middle. Every layer is one sheet glued to BOTH pages with a crease up its centre (a V-fold).
// The glue lines lean DEL degrees towards the reader, so the crease must stay square to both of them. That one rule fixes the crease's direction
// for every opening angle: it lies back along the spine while the book is shut and is pulled upright as the pages come flat.
// All layers are parallel, so paper strips between them never stretch: each half of the book is one matrix (page direction, crease, spine).
// Why it matches: each sheet carries what the film's first camera sees of its layers, printed on the bent sheet from that camera.
import { T, clamp, lerp, rnd } from './engine.js';
const FY = -4.33, W = 22.8, ZF = 8.2, ZB = 49.8, L = ZB - ZF, ZM = (ZF + ZB) / 2, BLOCK = 1.9, BOARD = .42, H = BLOCK + BOARD, DEL = 10 * Math.PI / 180, TD = Math.tan(DEL), EYE = .75, DW = 11.64 + EYE;
const TILT = -2.5 * Math.PI / 180, FOV = 2 * Math.atan(.45 / 1.12) * 180 / Math.PI;
export const POP = 1.2;                                     // the film starts here
const sm = u => { u = clamp(u); return u * u * u * (u * (u * 6 - 15) + 10); };
const ez = u => { u = clamp(u); return lerp(u * u * (3 - 2 * u), u * u * u * (u * (u * 6 - 15) + 10), .45); };
const STAG = .30;                                         // seconds between the first sheet standing up and the last
const angle = t => 1.6 + 178.4 * ez((t - .08) / .68);          // how far the pages are apart, 0 shut .. 180 flat
// in: distance ranges in the film (pick narrows it down). A: where the sheet's centre crease meets the spine; at x the sheet stands A - |x| tan(DEL) away. yb: lowest art row
// cut: extra sheets in front of this one, [how far forward, sideways, down]: the same picture cut again along its own outline, lower down, like stacked card
const cx = (a, b) => (m, x) => x >= a && x < b;
const CARDS = [
  { n: 'sky', in: [[500, 1000]], A: 33, rim: 1, top: .36 },
  { n: 'cloudL', in: [[380, 460]], pick: cx(-9, -.38), A: 32.3, free: 1, cut: [[.35, .012, .018]] }, { n: 'cloudM', in: [[380, 460]], pick: cx(-.38, .2), A: 31.8, free: 1, cut: [[.3, -.012, .018], [.6, .014, .034]] }, { n: 'cloudR', in: [[380, 460]], pick: cx(.2, 9), A: 31.0, free: 1, cut: [[.35, -.010, .018]] },
  { n: 'birds', in: [[140, 160]], A: 30.5, free: 1 },
  { n: 'far2', in: [[300, 360]], A: 30.2, yb: -.09, cut: [[.6, -.012, .04]] },
  { n: 'far', in: [[240, 280]], A: 28.9, yb: -.105, cut: [[.6, .012, .045], [1.2, -.014, .085]] }, { n: 'mid', in: [[165, 180]], A: 27.1, yb: -.14, cut: [[.6, -.010, .032], [1.2, .012, .060]] },
  { n: 'forest3', in: [[133, 139]], A: 25.2, yb: -.09, cut: [[.5, -.011, .024]] }, { n: 'forest2', in: [[110, 133]], A: 24.0, yb: -.10, cut: [[.55, .011, .026]] }, { n: 'forest1', in: [[95, 110]], A: 22.7, yb: -.10, cut: [[.45, -.012, .028], [.9, .010, .052]] }, { n: 'lake', in: [[70, 95]], A: 21.3, yb: -.24 },
  { n: 'hills2', in: [[55, 70]], A: 20.3, cut: [[.5, .02, .014]] }, { n: 'hills1', in: [[45, 55]], A: 18.9, cut: [[.5, -.02, .014]] }, { n: 'road', in: [[36, 45]], A: 17.6 }, { n: 'knoll', in: [[31, 36]], A: 16.5 }, { n: 'near', in: [[20, 31]], A: 15.2, top: .16 },
  { n: 'wall', in: [[11.2, 12.5]], pick: m => m.parent.o?.ext === 500 || m.userData.d > 11.7, A: 12, top: .345 }, { n: 'frame', in: [[11.2, 11.7]], A: 11.78, free: 1 },
  { n: 'blank', in: [[10.5, 10.7]], A: 11.55, small: 1 }, { n: 'kitchen', in: [[9.895, 9.905]], A: 11.0, small: 1 }, { n: 'books', in: [[9.88, 9.8949]], A: 10.75, small: 1 }, { n: 'living', in: [[9.69, 9.71]], A: 10.43, small: 1 },
  { n: 'man', in: [[9.95, 10.05]], pick: cx(-9, -.2), A: 10.45, small: 1 }, { n: 'woman', in: [[9.95, 10.05]], pick: cx(-.2, 9), A: 10.05, small: 1 }, { n: 'fragile', in: [[9.74, 9.76]], A: 10.02, small: 1, fold: 1 }];
const AW = 12, card = n => CARDS.find(c => c.n === n), Aof = n => card(n).A, front = c => c.A - (c.cut ? c.cut[c.cut.length - 1][0] : 0), half = c => c.A > AW ? .665 * c.A : c.n === 'wall' ? 6.9 : 7.95;
// paper strips: [x0, x1, height, nearer sheet, sheet behind]
const STRIPS = [];
{ const seq = CARDS.filter(c => !c.free && !c.small).flatMap(c => [c.A, ...(c.cut || []).map(k => c.A - k[0])]);
  seq.slice(1).forEach((A, i) => { if (A > 21.5 && seq[i] - A < 1.6) for (const x of i % 2 ? [-6, -2.2, 2.2, 6] : [-4.2, -1.1, 1.1, 4.2]) STRIPS.push([x - .45, x + .45, .6, A, seq[i]]); });
  const hang = (n, to, sx, sy, w) => { const A = front(card(n)), x = sx * A / (1 + Math.abs(sx) * TD); STRIPS.push([x - w, x + w, sy * (A - Math.abs(x) * TD) - FY, A, to]); };
  hang('cloudM', Aof('sky'), -.17, .222, .4); hang('cloudR', Aof('sky'), .5, .246, .35); hang('cloudL', Aof('sky'), -.55, .165, .35); hang('frame', AW, -.565, 0, .1); hang('frame', AW, .565, 0, .1);
  for (const [a, b, h, n] of [[-6.3, -5.6, 2.9, 'books'], [-6.6, -5.2, 1.0, 'kitchen'], [-4.0, -3.5, 2.4, 'man'], [-.85, -.45, 2.4, 'woman'], [.08, .36, .12, 'fragile'], [4.4, 5.1, 1.0, 'living'], [6.2, 6.8, 1.1, 'blank']]) STRIPS.push([a, b, h, Aof(n), AW]); }
const FLAPS = [[-6.4, -5.3, 11.0], [4.5, 5.3, 10.43], [6.2, 6.9, 11.55]];                       // glue flaps on the page behind the boxes: [x0, x1, A]

/* ---------- the last page: the end scene, with the truck, the letters on its side and its load as sheets of their own ----------
   Distances (in) are from the film's last camera. This page has no window, so the art runs edge to edge and the back sheets stand a little nearer than in the opening. */
const tag = n => m => { while (m) { if (m.userData.pop) return m.userData.pop === n; m = m.parent; } return false; };
const LAST = [
  { n: 'sky', in: [[800, 900]], A: 28, rim: 1 },
  { n: 'cloudL', in: [[385, 400]], pick: cx(-9, -.05), A: 27.3, free: 1, cut: [[.3, .012, .018]] }, { n: 'cloudR', in: [[385, 400]], pick: cx(-.05, 9), A: 26.6, free: 1, cut: [[.3, -.012, .018], [.6, .014, .034]] },
  { n: 'birds', in: [[118, 126]], A: 25.8, free: 1 },
  { n: 'far2', in: [[290, 310]], A: 25.4, yb: -.083, cut: [[.5, -.012, .04]] }, { n: 'far', in: [[225, 240]], A: 24.3, yb: -.098, cut: [[.5, .012, .045], [1.0, -.014, .085]] }, { n: 'mid', in: [[138, 146]], A: 22.7, yb: -.136, cut: [[.5, -.010, .032], [1.0, .012, .060]] },
  { n: 'forest3', in: [[102, 110]], A: 21.0, yb: -.071, cut: [[.5, -.011, .024]] }, { n: 'forest2', in: [[88, 96]], A: 19.9, yb: -.081, cut: [[.5, .011, .026]] }, { n: 'forest1', in: [[72, 80]], A: 18.7, yb: -.077, cut: [[.45, -.012, .028], [.9, .010, .052]] }, { n: 'lake', in: [[58, 66]], A: 17.3, round: 2.6, yb: -.27 },
  { n: 'hills2', in: [[36, 40]], A: 16.4, round: 3.4, cut: [[.45, .02, .014]] }, { n: 'hills1', in: [[20, 24]], A: 15.2, round: 2.8, cut: [[.45, -.02, .014]] }, { n: 'road', in: [[11, 13]], pick: tag('road'), A: 13.6, round: 2 },
  { n: 'load', in: [[11, 13]], pick: tag('load'), A: 12.62, small: 1, box: [-.72, -.2, .72, .42] }, { n: 'sign', in: [[11, 13]], pick: tag('sign'), A: 11.72, small: 1 }, { n: 'truck', in: [[11, 13]], A: 12.12, small: 1, fold: 1, print: 1 }];
const lastHalf = c => .665 * c.A;
const lastStrips = [[-5.6, -5.3, 5.6, 12.12, 12.62], [-1.3, -1.0, 5.9, 12.12, 12.62], [-5.5, -5.3, 3.07, 11.72, 12.12], [-3.2, -3.0, 3.07, 11.72, 12.12], [.4, .6, 3.07, 11.72, 12.12], [3.5, 3.7, 3.8, 11.72, 12.12]];
{ const seq = LAST.filter(c => !c.free && !c.small).flatMap(c => [c.A, ...(c.cut || []).map(k => c.A - k[0])]);
  seq.slice(1).forEach((A, i) => { if (A > 18 && seq[i] - A < 1.6) for (const x of i % 2 ? [-6, -2.2, 2.2, 6] : [-4.2, -1.1, 1.1, 4.2]) lastStrips.push([x - .4, x + .4, .5, A, seq[i]]); });
  for (const [n, sx, sy, w] of [['cloudL', -.34, .2, .35], ['cloudR', .2, .27, .4]]) { const A = front(LAST.find(c => c.n === n)), x = sx * A / (1 + Math.abs(sx) * TD); lastStrips.push([x - w, x + w, sy * (A - Math.abs(x) * TD) - FY, A, 28]); } }
export const CLOSE = 1.4;                                   // seconds the closing takes: the opening's own fold run back, so the far sheets lie down first and the front ones last

const VS0 = 'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.); }', MAX = 64;
const VS = `varying vec3 p; attribute float ix; uniform vec3 up[${MAX}]; void main(){ p=position; vec4 w=modelMatrix*vec4(position.x,0.,position.z,1.); w.xyz+=up[int(ix+.5)]*position.y; gl_Position=projectionMatrix*viewMatrix*w; }`;
const GR = 'float h1(vec2 q){ return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453); } float grain(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }';
const SMP = `vec4 at(sampler2D m, vec4 w, vec2 s){ vec2 u=(s-w.xy)/(w.zw-w.xy); vec4 c=texture2D(m,clamp(u,0.,1.)); vec2 k=step(vec2(0.),u)*step(u,vec2(1.)); return c*k.x*k.y; }`;

export function popup({ R, scene, cam }) {
  const px = () => R.domElement.width / 1600 * 1120, V = new T.Vector3(), B = new T.Box3(), book = new T.Scene(), say = (...a) => { if (location.search.includes('record')) console.warn(...a); };
  // one double page of the book, from the film as it stands right now. O: where its camera is; off: what the 'in' distances leave out; k: how finely the art is photographed
  const build = ({ CARDS, STRIPS, FLAPS, half, O, off, k: K, tilt, last }) => { const card = n => CARDS.find(c => c.n === n), Aof = n => card(n).A;
  // ---- 1. photograph the film's layers, card by card, from its first camera position
  scene.updateMatrixWorld(true); const meshes = [], floors = [], hid = [];
  scene.traverse(m => { if (!m.isMesh) return; let o = m; while (o) { if (!o.visible) return; o = o.parent; } meshes.push(m); });
  for (const m of meshes) { const ge = m.geometry; let d = O.z - off - m.getWorldPosition(V).z; if (m.parent === scene) { ge.computeBoundingBox(); B.copy(ge.boundingBox); if (B.max.y - B.min.y < .001 && Math.abs(B.max.y - FY) < .01) { floors.push(m); continue; } d = O.z - off - (B.min.z + B.max.z) / 2; }
    if (d < .2) continue; m.userData.d = d; B.setFromObject(m); const mx = ((B.min.x + B.max.x) / 2 - O.x) / d, c = CARDS.find(c => c.in.some(([a, b]) => d >= a && d < b) && (!c.pick || c.pick(m, mx))); if (c) (c.m ||= []).push(m); else hid.push(d.toFixed(2)); }
  if (hid.length) say('layers left out:', hid.join(' ').slice(0, 200));
  const shoot = (list, w, k = K) => { const P = px() * k, W = Math.min(8192, Math.ceil((w[2] - w[0]) * P)), H = Math.max(4, Math.min(8192, Math.ceil((w[3] - w[1]) * P)));
    const rt = new T.WebGLRenderTarget(W, H, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, depthBuffer: false, stencilBuffer: false, anisotropy: 8 });
    const c = new T.Camera(), n = .05; c.position.copy(O); c.updateMatrixWorld(true); c.projectionMatrix.makePerspective(w[0] * n, w[2] * n, w[3] * n, w[1] * n, n, 2000); c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    const was = meshes.map(m => m.visible); meshes.forEach(m => m.visible = false); const kids = new Set(list); list.forEach(m => m.visible = true);
    // a hidden mesh hides its children only, and film meshes have none
    R.setRenderTarget(rt); R.setClearColor(0, 0); R.clear(); R.render(scene, c); R.setRenderTarget(null); meshes.forEach((m, i) => m.visible = was[i]); return rt.texture; };
  const win = w => new T.Vector4(...w), halves = [new T.Group(), new T.Group()]; for (const g of halves) { g.matrixAutoUpdate = false; book.add(g); }   // 0 left page, 1 right page
  const U = { a: { value: 0 }, e: { value: 1 }, up: { value: Array.from({ length: MAX }, () => new T.Vector3(0, 1, 0)) } };            // a: 0 shut .. 1 open; e: how much of the book's own light and shade is on (0 at the end)
  const quad = (p, par, ix) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p.flat(), 3)); g.setAttribute('ix', new T.Float32BufferAttribute(ix, 1)); g.setIndex([0, 1, 2, 0, 2, 3]); const m = new T.Mesh(g); m.frustumCulled = false; par.add(m); return m; };
  // everything is given as it stands when the book is flat open; each piece is cut at the centre crease and handed to its page. f(x) -> 2 end points of a line across the piece
  const split = (x0, x1, f, mat, i = 0, j = i) => [[x0, Math.min(x1, 0), 0], [Math.max(x0, 0), x1, 1]].filter(([a, b]) => b - a > .001).map(([a, b, k]) => { const [p, q] = f(a), [u, v] = f(b), m = quad([p, u, v, q], halves[k], [i, i, j, j]); m.material = mat(k); m.userData.k = k; m.userData.i = i; return m; });
  const zz = (A, x) => -(A - Math.abs(x) * TD);
  const glass = { transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };
  const sorted = [], rear = last ? Aof('road') : AW, fw = [-1.12, -.4595, 1.12, -.3490], ft = shoot(floors, fw), gw = last ? [-1.12, -.56, 1.12, -.08] : [-.8, -.48, .8, -.08], gt = shoot([...CARDS.filter(c => c.A >= rear && c.m).flatMap(c => c.m), ...floors], gw);   // gt: the ground out of doors, for the last moment
  const sheets = [];
  for (const c of CARDS) { if (!c.m) { say('empty card', c.n); continue; } let s = [9, 9, -9, -9]; const HF = half(c), near = front(c) - HF * TD;
    for (const m of c.m) { const b = new T.Box3().setFromObject(m), d = m.userData.d + off; s = [Math.min(s[0], (b.min.x - O.x) / d), Math.min(s[1], (b.min.y - O.y) / d), Math.max(s[2], (b.max.x - O.x) / d), Math.max(s[3], (b.max.y - O.y) / d)]; }
    if (c.box) s = [...c.box];
    if (c.n === 'near') s = [-9, s[1], 9, .16];
    c.w = [Math.max(s[0] - .004, -HF / near), Math.max(s[1] - .004, c.small ? -.6 : FY / near - .002), Math.min(s[2] + .004, HF / near), Math.min(s[3] + .004, c.top ? c.top + .06 : .42)]; c.t = shoot(c.m, c.w);
    for (const [dA, ex, ey] of [[0, 0, 0], ...(c.cut || [])]) { const A = c.A - dA, w = c.w, nr = A - HF * TD, top = w[3] - ey, x0 = Math.max(-HF, w[0] * A), x1 = Math.min(HF, w[2] * A), h0 = c.small || c.free ? Math.max(0, Math.min(w[1] * A, w[1] * nr) - FY) : 0, want = (c.top ? c.top * A : Math.max(top * A, top * nr)) - FY, h1 = Math.min(want, (ZB - .2 - A) / Math.cos(DEL));
      const o = Math.max(-x0, x1) + h1 * Math.sin(DEL); if (o > W - .1) say('STICKS OUT', c.n, o.toFixed(2)); if (want - h1 > .02) say('trimmed', c.n, (want - h1).toFixed(2));
      sheets.push({ c, A, ex, ey, x0, x1, h0, h1, HF }); } }
  sheets.sort((a, b) => b.A - a.A); if (sheets.length > MAX) say('TOO MANY SHEETS', sheets.length);
  const at = A => sheets.reduce((b, q, i) => Math.abs(q.A - A) < Math.abs(sheets[b].A - A) ? i : b, 0);
  sheets.forEach((q, i) => q.lag = STAG * (1 - i / (sheets.length - 1)) * .92 + STAG * .08 * rnd(i * 5.3));       // front sheets first, the sky last
  sheets.forEach((q, i) => { const { c, A } = q, o1 = sheets[i + 1], o2 = sheets[i + 2], occ = (o, k) => ({ ['o' + k]: { value: (o || q).c.t }, ['ow' + k]: { value: win((o || q).c.w) }, ['oe' + k]: { value: new T.Vector4((o || q).ex, (o || q).ey, o ? o.A : A, o ? 1 : 0) } });
    for (const m of split(q.x0, q.x1, x => [[x, q.h0, zz(A, x)], [x, q.h1, zz(A, x)]], k => new T.ShaderMaterial({ ...glass, vertexShader: VS, uniforms: { ...U, m: { value: c.t }, w: { value: win(c.w) }, f: { value: ft }, fw: { value: win(fw) }, yb: { value: c.yb ?? -9 }, back: { value: 0 }, side: { value: k ? 1 : -1 }, cut: { value: new T.Vector3(q.ex, q.ey, A) }, ed: { value: new T.Vector3(c.rim ? q.HF : 0, q.h1, c.n === 'wall' ? 1 : 0) }, crease: { value: c.small && !c.fold ? 0 : 1 }, bend: { value: new T.Vector3(q.HF, q.h1, c.round || 0) }, ...occ(o1, 1), ...occ(o2, 2) }, fragmentShader: `precision highp float; varying vec3 p; uniform sampler2D m, f, o1, o2; uniform vec4 w, fw, ow1, ow2, oe1, oe2; uniform vec3 ed, cut, bend; uniform float yb, back, a, e, side, crease; ${SMP} ${GR}
      float hole(vec2 s){ s.y=max(s.y,yb); return cut.y>0.?at(m,w,s).a*smoothstep(.82,.96,at(m,w,s+cut.xy).a):at(m,w,s).a; }
      float al(sampler2D m, vec4 w, vec2 s, float b){ vec2 u=(s-w.xy)/(w.zw-w.xy); return texture2D(m,clamp(u,0.,1.),b).a*step(0.,u.x)*step(u.x,1.)*step(u.y,1.); }
      // how much the sheet in front (o) shades this spot: the light comes from the upper left, in front
      float shade(sampler2D m, vec4 w, vec4 o){ float D=cut.z-o.z; if(o.w<.5) return 0.; float DD=min(D,1.7); vec3 P=vec3(p.x-side*0.-.42*DD,p.y+.30*DD,0.); float z=o.z-abs(P.x)*${TD.toFixed(5)}, b=clamp(log2(2.+DD*60.),1.,5.); float t=0.; for(int i=0;i<3;i++){ float j=float(i)-1.; vec2 s=vec2(P.x+j*.14*DD,P.y+(${FY.toFixed(3)})-j*.10*DD)/z; t+=al(m,w,s,b)*mix(1.,al(m,w,s+o.xy,b),step(.001,o.y)); } return t/3.*exp(-D*.13); }
      void main(){ vec2 s=vec2(p.x,p.y+(${FY.toFixed(3)}))/(-p.z), r=s; s.y=max(s.y,yb); vec4 c=at(m,w,s); if(cut.y>0.) c*=smoothstep(.82,.96,at(m,w,s+cut.xy).a); if(ed.z>.5&&s.y<${(FY / DW).toFixed(5)}) c+=(1.-c.a)*vec4(at(f,fw,s).rgb,1.); if(bend.z>0.&&e>.001){ float k=1.-clamp((bend.x-abs(p.x))/(bend.z*e),0.,1.); c*=1.-smoothstep(-.03,.03,p.y-bend.y*sqrt(max(0.,1.-k*k))); }   // outer corners cut round, once the film's own picture has let go
      if(c.a<.004) discard;
      if(ed.x>0.){ float k=min(ed.x-abs(p.x), ed.y-p.y); c=mix(vec4(.93,.89,.80,1.),c,max(smoothstep(.05,.08,k),1.-e)); }
      vec3 q=mix(c.rgb, vec3(.80,.74,.63)*(.93+.1*grain(p.xy*9.))*c.a, back);
      if(e>.001){ float l=mix(.22,1.,smoothstep(.02,.55,a))*(1.-.35*(1.-a)*exp(-p.y*.7))*(1.+side*.12*sin(min(a*1.05,1.)*3.1416)); l*=1.-crease*.32*(1.-smoothstep(.0,.05,abs(p.x)));
        if(back<.5) l*=(1.-.62*shade(o1,ow1,oe1))*(1.-.36*shade(o2,ow2,oe2));
        float lip=clamp(c.a-hole(r+vec2(-.0019,.0026)),0.,1.)*step(.9,c.a); q+=lip*.40*(1.-back)*e;                                   // the cut edge of the card catches the light
        q*=mix(vec3(1.), l*mix(vec3(1.08,.96,.80),vec3(1.05,1.01,.95),a), e); }
      gl_FragColor=vec4(min(q,vec3(c.a)),c.a); }` }), i)) sorted.push({ m, A, card: 1 }); });
  // ---- 2. strips and creases
  const paper = (x0, x1, A0, A1) => () => new T.ShaderMaterial({ ...glass, vertexShader: VS, uniforms: { ...U, r: { value: new T.Vector4(x0, x1, A0, A1) } }, fragmentShader: `precision highp float; varying vec3 p; uniform vec4 r; uniform float a, e; ${GR}
    void main(){ vec3 c=vec3(.95,.91,.83)*(.93+.1*grain(p.xz*11.)); float A=-p.z+abs(p.x)*${TD.toFixed(5)}, k=min(abs(A-r.z),abs(A-r.w)); c*=1.-.45*(1.-smoothstep(.02,.05,k)); c*=mix(.8,1.,smoothstep(0.,.05,min(p.x-r.x,r.y-p.x)));
    c*=mix(.95,mix(.25,.92,smoothstep(.03,.7,a)),e); gl_FragColor=vec4(c,1.)*smoothstep(0.,.35,e); }` });
  for (const [x0, x1, h, A, P] of STRIPS) { for (const m of split(x0, x1, x => [[x, h, zz(A, x)], [x, h, zz(P, x)]], paper(x0, x1, A, P), at(A), at(P))) sorted.push({ m, A: A + .012 });
    for (const m of split(x0 + .05, x1 - .05, x => [[x, h, zz(P - .004, x)], [x, h + Math.min(.26, h * .8), zz(P - .004, x)]], paper(x0 + .05, x1 - .05, -99, -99), at(P))) sorted.push({ m, A: P - .006 }); }
  for (const [x0, x1, A] of FLAPS) for (const m of split(x0, x1, x => [[x, .004, zz(A, x)], [x, .004, zz(A + .3, x)]], paper(x0, x1, A, -99))) m.renderOrder = 1;
  // ---- 3. the page: the film's floor, then grass paper behind the wall. The small cards' ground shadows are printed on it.
  const small = CARDS.filter(c => c.small && c.t && (!last || c.print)).sort((a, b) => b.A - a.A), wall = card('wall'), glue = sheets.filter(q => (!q.c.small || q.c.print) && !q.c.free).map(q => q.A), pu = { ...U, gt: { value: gt }, gw: { value: win(gw) }, f: { value: ft }, fw: { value: win(fw) }, wt: { value: wall ? wall.t : null }, ww: { value: wall ? win(wall.w) : new T.Vector4() } }; small.forEach((c, i) => { pu['m' + i] = { value: c.t }; pu['w' + i] = { value: win(c.w) }; });
  split(-W, W, x => [[x, 0, -ZB], [x, 0, -ZF]], () => new T.ShaderMaterial({ vertexShader: VS, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2, uniforms: pu, fragmentShader: `precision highp float; varying vec3 p; uniform sampler2D f, wt, gt, ${small.map((_, i) => 'm' + i).join(', ')}; uniform vec4 fw, ww, gw, ${small.map((_, i) => 'w' + i).join(', ')}; uniform float a, e; ${SMP} ${GR}
    void main(){ float d=-p.z, A=d+abs(p.x)*${TD.toFixed(5)}, dm=max(d,9.45); vec2 fs=vec2(p.x,${FY.toFixed(3)})/dm; fs.x=abs(fs.x)>1.08?sign(fs.x)*(2.16-abs(fs.x)):fs.x; vec3 c=${last ? 'vec3(.74,.60,.42)' : 'at(f,fw,fs).rgb'}; ${last ? `{ vec2 gs=vec2(p.x,${FY.toFixed(3)})/d; gs.x=abs(gs.x)>1.08?sign(gs.x)*(2.16-abs(gs.x)):gs.x; vec4 z=at(gt,gw,gs); c=c*(1.-z.a)+z.rgb; }` : ''} c*=mix(1.,.9+.2*grain(vec2(p.x*16.,p.z*.9)),smoothstep(9.2,8.4,d)); vec2 q=vec2(p.x,${FY.toFixed(3)})/d; vec4 k;
    ${last ? '' : `if(d>${DW.toFixed(3)}){ k=at(wt,ww,q); c=c*(1.-k.a)+k.rgb; }`}
    ${small.map((c, i) => `if(A<${c.A.toFixed(3)}){ k=at(m${i},w${i},q); c=c*(1.-k.a)+k.rgb; }`).join('\n')}
    vec3 g=mix(vec3(.30,.55,.36),vec3(.42,.66,.40),grain(vec2(p.x*.6,p.z*2.)))*(.92+.1*grain(p.xz*9.)); g=mix(g,vec3(.20,.56,.72)*(.93+.12*grain(vec2(p.x*.8,p.z*6.))),smoothstep(${(Aof('hills2') + .05).toFixed(2)},${(Aof('hills2') + .05).toFixed(2)}+.04,A)*(1.-smoothstep(${(Aof('lake') + .35).toFixed(2)},${(Aof('lake') + .35).toFixed(2)}+.04,A))); g=mix(g,vec3(.16,.42,.42)*(.92+.12*grain(p.xz*5.)),smoothstep(${(Aof('lake') + .35).toFixed(2)},${(Aof('lake') + .35).toFixed(2)}+.04,A)); g=mix(g,vec3(.36,.62,.66)*(.95+.08*grain(p.xz*5.)),smoothstep(${(Aof('forest3') + .4).toFixed(2)},${(Aof('forest3') + .4).toFixed(2)}+.04,A)); g=mix(g,vec3(.70,.86,.85)*(.96+.06*grain(p.xz*5.)),smoothstep(${(Aof('mid') + .3).toFixed(2)},${(Aof('mid') + .3).toFixed(2)}+.04,A));
    { vec4 z=at(gt,gw,q); g=mix(g,z.rgb,(1.-e)*step(.99,z.a)); }
    c=mix(c,g,step(${(rear + .005).toFixed(3)},A)); float gl=9.; ${glue.map(A => `gl=min(gl,abs(A-${A.toFixed(3)}));`).join(' ')}
    float b=min(min(${W.toFixed(2)}-abs(p.x), d-${ZF.toFixed(2)}),${ZB.toFixed(2)}-d); vec3 cr=vec3(.95,.91,.82)*(.95+.07*grain(p.xz*10.)); c=mix(cr,c,step(.32,b));
    c*=1.-(.30*(1.-smoothstep(.0,.05,gl))+.25*exp(-gl*5.))*step(11.95,A)*(1.-smoothstep(.65,.665,abs(p.x)/A))*e; c*=1.-.45*(1.-smoothstep(.0,.16,abs(p.x)))*e;
    float l=mix(.14,1.,smoothstep(.02,.55,a+.10*abs(p.x)/${W.toFixed(1)})); c*=mix(vec3(1.),l*mix(vec3(1.05,.93,.76),vec3(1.),a),e); gl_FragColor=vec4(c,1.); }` }));
    return { sheets, sorted, halves, U, tilt }; };
  // ---- 5. leather, page block, table, cup and pens (ordinary lit 3D)
  const S = (() => { const N = 256, g = new Float32Array(N * N); for (let i = 0; i < N * N; i++) g[i] = rnd(i * 1.37); const n = (x, y, p) => { x = ((x % p) + p) % p; y = ((y % p) + p) % p; const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), I = (i + 1) % p, J = (j + 1) % p, q = (r, s) => g[(s % N) * N + (r % N)]; return lerp(lerp(q(i, j), q(I, j), a), lerp(q(i, J), q(I, J), a), b); }; const fbm = (x, y, p, o = 5) => { let s = 0, a = .5, t = 0; for (let i = 0; i < o; i++) { s += a * n(x * p, y * p, p); t += a; a *= .55; p *= 2; } return s / t; };
    const cell = (x, y, p) => { x *= p; y *= p; const i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9; for (let k = -1; k < 2; k++) for (let l = -1; l < 2; l++) { const I = ((i + k) % p + p) % p, J = ((j + l) % p + p) % p, dx = i + k + rnd(I * 7.1 + J * 157.3) - x, dy = j + l + rnd(I * 3.7 + J * 91.9 + 5) - y, d = Math.hypot(dx, dy); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return b - a; }; return { n, fbm, cell }; })();
  const mix3 = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u), ramp = (R, v) => { for (let i = 1; i < R.length; i++) if (v < R[i][0]) return mix3(R[i - 1][1], R[i][1], clamp((v - R[i - 1][0]) / (R[i][0] - R[i - 1][0]))); return R[R.length - 1][1]; };
  const paint = (w, h, f, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), I = x.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = f(i / w, j / h), k = (j * w + i) * 4; I.data[k] = v[0]; I.data[k + 1] = v[1]; I.data[k + 2] = v[2]; I.data[k + 3] = 255; } x.putImageData(I, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; return t; };
  const LE = [[.28, [18, 10, 8]], [.42, [52, 26, 14]], [.54, [104, 54, 24]], [.66, [158, 92, 40]], [.8, [196, 128, 62]]];
  const cw = L + 1, cl = W + .5, TS = 1.6, inner = (u, v) => Math.min(u, 1 - u) * cw / TS < .55 || Math.min(v, 1 - v) * cl / TS < .55 ? 1 : 0, line = (u, v) => { const k = Math.min(Math.min(u, 1 - u) * cw / TS, Math.min(v, 1 - v) * cl / TS), d = Math.abs(k - .62); return clamp(1 - d / .09); }, stitch = (u, v) => { const a = Math.min(u, 1 - u) * cw / TS, b = Math.min(v, 1 - v) * cl / TS, s = a < b ? v * cl / TS : u * cw / TS; return line(u, v) * ((s * 2.6) % 1 < .68 ? 1 : 0); };
  const leatherC = paint(1024, 736, (u, v) => { const m = S.fbm(u, v, 4, 6), fine = S.fbm(u + .3, v, 24, 3), g = S.cell(u, v, 90), edge = Math.min(Math.min(u, 1 - u) * cw, Math.min(v, 1 - v) * cl) / TS; let c = ramp(LE, m * .78 + fine * .26 - .02 + .10 * Math.exp(-edge * 3)); const k = .62 + .42 * clamp(g * 3.2); c = c.map(x => x * k * (1 - .55 * line(u, v))); return stitch(u, v) > .35 ? mix3(c, [70, 44, 26], .7) : c; });
  const leatherB = paint(1024, 736, (u, v) => { const g = clamp(S.cell(u, v, 90) * 3), w = S.fbm(u, v, 14, 3); const x = 255 * clamp(.25 + .5 * g + .25 * w - .45 * line(u, v) + .5 * (stitch(u, v) > .35 ? 1 : 0)); return [x, x, x]; }, false);
  const leatherR = paint(512, 368, (u, v) => { const x = 255 * clamp(.44 + .28 * S.fbm(u, v, 9, 4)); return [x, x, x]; }, false);
  const leather = new T.MeshStandardMaterial({ map: leatherC, bumpMap: leatherB, bumpScale: 2.2, roughnessMap: leatherR, roughness: 1, metalness: 0, envMapIntensity: 1.1 });
  const board = () => { const r = .55, w = cw / 2, z = cl, s = new T.Shape(); s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(w, z - r); s.quadraticCurveTo(w, z, w - r, z); s.lineTo(-w + r, z); s.quadraticCurveTo(-w, z, -w, z - r); s.lineTo(-w, 0);
    const g = new T.ExtrudeGeometry(s, { depth: BOARD - .16, bevelEnabled: true, bevelThickness: .08, bevelSize: .08, bevelSegments: 4, curveSegments: 10 }), P = g.attributes.position, u = []; for (let i = 0; i < P.count; i++) u.push((P.getX(i) + w) / cw, P.getY(i) / z); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.translate(0, 0, .08); return g; };   // lies in x-y, thickness along +z
  // two halves, each a cover with its own thickness of pages; the left one swings over on the spine
  const swing = new T.Group(), rest = new T.Group(); swing.position.y = rest.position.y = FY; book.add(swing, rest); const yT = FY - H - .02;
  const edge = paint(512, 256, (u, v) => { const l = S.n(3, v * 60, 256), q = .80 + .2 * l - .10 * S.fbm(u, v, 8, 3); return [238 * q, 222 * q, 190 * q]; }), pages = new T.MeshStandardMaterial({ map: edge, roughness: .85 });
  for (const [g, k] of [[swing, -1], [rest, 1]]) { const b = new T.Mesh(board(), leather); b.matrixAutoUpdate = false; b.matrix.makeBasis(V.set(0, 0, k).clone(), new T.Vector3(k, 0, 0), new T.Vector3(0, 1, 0)).setPosition(0, -H, -ZM); g.add(b);
    const p = new T.Mesh(new T.BoxGeometry(W, BLOCK - .08, L), pages); p.position.set(k * W / 2, -BLOCK / 2 - .03, -ZM); g.add(p); }
  // rounded spine with raised bands
  const spine = (() => { const nx = 160, na = 24, uv = [], ix = []; for (let j = 0; j <= na; j++) for (let i = 0; i <= nx; i++) { uv.push(i / nx, .08 + .3 * j / na); if (i < nx && j < na) { const k = j * (nx + 1) + i; ix.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2); } }
    const g = new T.BufferGeometry(), P = new T.Float32BufferAttribute((nx + 1) * (na + 1) * 3, 3); g.setAttribute('position', P); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); const m = leather.clone(); m.side = T.DoubleSide; m.color.setRGB(1.5, 1.4, 1.3); const o = new T.Mesh(g, m); o.frustumCulled = false; book.add(o);
    return th => { const f = th - Math.PI, qx = H * Math.sin(f), qy = -H * Math.cos(f), ex = Math.cos(th / 2), ey = Math.sin(th / 2), x0 = cw / 2; let n = 0; for (let j = 0; j <= na; j++) for (let i = 0; i <= nx; i++) { const s = lerp(-x0, x0, i / nx), a = Math.PI * j / na, ca = (1 + Math.cos(a)) / 2; let b = 0; for (const c of [-13, -6.5, 0, 6.5, 13]) b += Math.exp(-(((s - c) / .36) ** 4)); const u = 1.4 * Math.sin(a) * (1 + .13 * b) * (1 - .12 * Math.exp(-(x0 - Math.abs(s)) * 4)); P.setXYZ(n++, qx * (1 - ca) - ex * u, FY - H * ca + qy * (1 - ca) - ey * u, -ZM + s); } P.needsUpdate = true; g.computeVertexNormals(); }; })();
  const wood = paint(1024, 1024, (u, v) => { const g = S.fbm(u * .25, v, 16, 5), r = S.n(u * 6, v * 220, 220), w = S.fbm(u, v, 3, 4), k = .55 + .45 * r; return mix3([26, 12, 7], [122, 58, 26], clamp((g - .3) * 1.5 * w * 2)).map(x => x * k); }); wood.repeat.set(1, 1);
  const table = new T.Mesh(new T.PlaneGeometry(340, 340), new T.MeshStandardMaterial({ map: wood, color: 0xcfc4bc, roughness: .42, metalness: 0, envMapIntensity: .3 })); wood.repeat.set(5, 5); table.rotation.x = -Math.PI / 2; table.rotation.z = .12 + Math.PI / 2; table.position.set(5, yT, -ZM); book.add(table);
  const lathe = (pts, m, x, z) => { const o = new T.Mesh(new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), 64), m); o.position.set(x, yT, z); book.add(o); return o; }, china = new T.MeshStandardMaterial({ color: 0xe9e4da, roughness: .16, side: T.DoubleSide }), gold = new T.MeshStandardMaterial({ color: 0xc08a34, roughness: .22, metalness: 1 }), CX = 25, CZ = -ZB - 8;
  lathe([[0, .1], [2.2, .1], [2.6, .25], [5.6, .95], [5.9, 1.05], [5.8, 1.15], [2.6, .45], [0, .4]], china, CX, CZ); lathe([[0, .45], [1.7, .45], [1.8, .8], [2.6, 1.7], [3.3, 3.2], [3.55, 5.0], [3.6, 5.6], [3.42, 5.6], [3.3, 4.6], [2.4, 1.8], [0, 1.4]], china, CX, CZ); lathe([[3.61, 5.45], [3.64, 5.65], [3.5, 5.72], [3.4, 5.6]], gold, CX, CZ); lathe([[5.8, 1.0], [5.96, 1.08], [5.8, 1.2]], gold, CX, CZ);
  { const c = new T.Mesh(new T.CircleGeometry(3.35, 48), new T.MeshStandardMaterial({ color: 0x120804, roughness: .06 })); c.rotation.x = -Math.PI / 2; c.position.set(CX, yT + 5.0, CZ); book.add(c); const h = new T.Mesh(new T.TorusGeometry(1.35, .3, 12, 32), china); h.position.set(CX + 3.5, yT + 3.4, CZ + 2.1); h.rotation.y = -.55; book.add(h); }
  { const blk = new T.MeshStandardMaterial({ color: 0x0b0a0c, roughness: .14 }); for (let i = 0; i < 3; i++) { const g = new T.Group(), cyl = (r0, r1, l, y, m) => { const c = new T.Mesh(new T.CylinderGeometry(r0, r1, l, 28), m); c.position.y = y; g.add(c); }; cyl(.42, .46, 6, -3, blk); cyl(.48, .42, 6.4, 3.4, blk); cyl(.5, .5, .22, .1, gold); cyl(.49, .49, .14, .55, gold); cyl(.2, .42, 1.2, 7.2, gold); cyl(.12, .3, .9, -6.4, gold); g.rotation.set(Math.PI / 2, 0, .0); g.rotation.z = Math.PI / 2 - .3 + i * .11; g.position.set(-1.5 + i * 1.0, yT + .5, -ZB - 5.4 - i * 1.7); book.add(g); } }
  // light: a soft warm key, a cool sheen from the right, and a little room for the varnish to reflect
  const key = new T.DirectionalLight(0xffdcb0, 2.6); key.position.set(-20, 54, -ZM - 23); key.target.position.set(5, FY, -ZM); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -54, right: 54, top: 54, bottom: -54, near: 1, far: 150 }); key.shadow.radius = 7; key.shadow.bias = -.0012; key.shadow.normalBias = .06; const cool = new T.DirectionalLight(0xbcd0ff, .5); cool.position.set(31, 20, -ZM - 23); cool.target = key.target; book.add(key, key.target, cool, new T.HemisphereLight(0xffe8cc, 0x2a1408, .55));
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; book.traverse(m => { if (m.isMesh && m.material.isMeshStandardMaterial) { m.castShadow = m !== table; m.receiveShadow = true; } });
  { const room = new T.Scene(), pan = (c, k, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); }; room.background = new T.Color(.055, .035, .024); pan(0xffc88a, 4.5, 14, 7, 6, 18, -22); pan(0xffb070, 4, 26, 5, 34, 5, -4); pan(0xbfd4ff, 4, 8, 12, 24, 14, 20); pan(0xffa860, 2.2, 10, 20, -28, 8, 6); const pm = new T.PMREMGenerator(R); book.environment = pm.fromScene(room, .035).texture; book.environmentRotation.set(0, Math.PI / 2, 0); }
  { const g = new T.SphereGeometry(170, 32, 16), m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, vertexShader: VS0, fragmentShader: `precision highp float; varying vec3 p; void main(){ vec3 d=normalize(p); float an=atan(d.z,d.x); vec3 c=mix(vec3(.16,.085,.045),vec3(.40,.24,.13),smoothstep(-.1,.5,d.y)); for(int i=0;i<9;i++){ float f=float(i); vec2 q=vec2(mod(an-f*.7+3.1416,6.2832)-3.1416, d.y-.12-.07*mod(f*2.3,3.)); c+=vec3(.55,.33,.16)*.5*(1.-smoothstep(.05,.13+.02*mod(f,3.),length(q))); } gl_FragColor=vec4(c,1.); }` }), s = new T.Mesh(g, m); s.renderOrder = -10; s.position.set(0, FY, -ZM); book.add(s); }

  // ---- 6. one moment of the opening, or of the closing
  const pages2 = [build({ CARDS, STRIPS, FLAPS, half, O: new T.Vector3(0, 0, EYE), off: EYE, k: 1.6, tilt: TILT }), null];
  const eye = new T.PerspectiveCamera(FOV, 16 / 9, 2, 600), tgt = new T.Vector3();
  const cr = new T.Vector3(), bv = new T.Vector3(), nv = new T.Vector3(), q3 = new T.Vector3(), inv = new T.Matrix4(), lead = new T.Vector3(24.4, FY + 39, 18);
  const pose = (t, S) => { const { sheets, sorted, halves, U } = S; for (const s of pages2) if (s) s.halves.forEach(g => g.visible = s === S); const th = angle(t) * Math.PI / 180, c = Math.cos(th / 2), s = Math.sin(th / 2), o = th / Math.PI; U.a.value = o; U.e.value = 1 - sm((t - .90) / .27);
    cr.set(Math.sin(DEL) * c, Math.sin(DEL) * s, -Math.cos(DEL) * c).normalize();                    // the centre crease: square to both glue lines
    halves[0].matrix.set(-Math.cos(th), cr.x, 0, 0, -Math.sin(th), cr.y, 0, FY, 0, cr.z, 1, 0, 0, 0, 0, 1); halves[1].matrix.set(1, cr.x, 0, 0, 0, cr.y, 0, FY, 0, cr.z, 1, 0, 0, 0, 0, 1); halves.forEach(g => g.matrixWorldNeedsUpdate = true); swing.rotation.z = th - Math.PI; spine(th);
    // each sheet stands where the pull would have put it 'lag' seconds ago, swings a touch past upright, and settles. Its foot never leaves the page.
    sheets.forEach((q, i) => { const z = Math.cos(angle(t - q.lag) * Math.PI / 360), n = clamp((t - q.lag - .64) / .15), l = Math.atan2(z, TD) * (t >= POP - .03 ? 0 : 1) - .055 * Math.sin(n * Math.PI) ** 2; U.up.value[i].set(Math.cos(l) * c, Math.cos(l) * s, -Math.sin(l)); });
    const u = ez((t - .03) / 1.13), v = ez((t - .03) / 1.05); eye.position.set(lead.x * (1 - u), lerp(lead.y, 0, v), lerp(lead.z, 0, u)); if (t >= POP - .03) eye.position.set(0, 0, 0);
    tgt.set(lerp(W / 2, 0, u), lerp(FY - .5, ZM * Math.tan(S.tilt), u), -ZM + .4 * (1 - u)); eye.fov = lerp(43, FOV, u); eye.updateProjectionMatrix(); eye.up.set(0, 1, 0); eye.lookAt(tgt);
    const near = (eye.position.x * s - (eye.position.y - FY) * c) >= 0 ? 1 : 0;                     // which half of the book the camera is on: that half is drawn last
    const Ac = [0, 1].map(k => sheets.map((_, i) => { const e = inv.copy(halves[k].matrix).elements, h = U.up.value[i]; e[4] = h.x; e[5] = h.y; e[6] = h.z; inv.invert(); q3.copy(eye.position).applyMatrix4(inv); return -q3.z + (k ? 1 : -1) * q3.x * TD; }));
    for (const g of sorted) { const k = g.m.userData.k, D = g.A - Ac[k][g.m.userData.i]; g.m.renderOrder = (k === near ? 3000 : 1000) - Math.min(900, Math.abs(D)); if (g.card) g.m.material.uniforms.back.value = D < 0 ? 1 : 0; } };
  const draw = (t, S) => { pose(t, S); R.outputColorSpace = T.SRGBColorSpace; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.setRenderTarget(null); R.setClearColor(0, 1); R.clear(); R.render(book, eye); R.toneMapping = T.NoToneMapping; R.outputColorSpace = T.LinearSRGBColorSpace; };
  // several moments per frame, averaged, so the quick move blurs like film
  let acc, shot, add, out, os = new T.Scene(), oc = new T.OrthographicCamera(0, 1, 1, 0, -1, 1), q; const N = +(new URLSearchParams(location.search).get('mb') || (location.search.includes('record') ? 14 : 1));
  const blur = (t, S) => { const W = R.domElement.width, H = R.domElement.height; if (!acc) { acc = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, depthBuffer: false }); shot = new T.FramebufferTexture(W, H); const mk = (f, u, b) => new T.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: b, blending: b ? T.CustomBlending : T.NoBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, uniforms: u, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(uv*2.-1.,0.,1.); }', fragmentShader: f }); add = mk(`varying vec2 v; uniform sampler2D m; void main(){ gl_FragColor=vec4(texture2D(m,v).rgb*${(1 / N).toFixed(6)},1.); }`, { m: { value: shot } }, true); out = mk('varying vec2 v; uniform sampler2D m; void main(){ gl_FragColor=vec4(texture2D(m,v).rgb,1.); }', { m: { value: acc.texture } }, false); q = new T.Mesh(new T.PlaneGeometry(1, 1), add); q.frustumCulled = false; os.add(q); }
    R.setRenderTarget(acc); R.setClearColor(0, 0); R.clear(); for (let i = 0; i < N; i++) { draw(t + (i / N - .5 + .5 / N) * .5 / 24, S); R.copyFramebufferToTexture(shot); q.material = add; R.setRenderTarget(acc); R.render(os, oc); } R.setRenderTarget(null); q.material = out; R.render(os, oc); };
  const show = (t, S) => N > 1 && t > .04 && t < POP - .05 ? blur(t, S) : draw(t, S);
  return { draw: t => show(t, pages2[0]), cards: CARDS,
    last: () => { pages2[1] = build({ CARDS: LAST, STRIPS: lastStrips, FLAPS: [], half: lastHalf, O: cam.position.clone(), off: 0, k: 1.25, tilt: 0, last: true }); },   // call with the film standing at its last moment
    close: t => show(Math.max(0, POP * (1 - t / CLOSE)), pages2[1]) };
}
