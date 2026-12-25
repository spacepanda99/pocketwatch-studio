// The View in two layers. Underneath: ../base1/base.mp4, the film with no business in it, the same for everyone
// (each frame also carries, along its bottom, where the truck's paint shows). On top, drawn live for this business:
// the truck's lettering and logo, and the signs (gfx.js, the same code and timing as The View).
import { T, Piece, loaded, letters, measure, tex, getJ, font } from './engine.js';
import S from './settings.js';
import { graphics } from './gfx.js';

const Q = new URLSearchParams(location.search), W = 1600, H = 900, FPS = 24;
await Promise.all([font('Lilita', 'lilita-one-latin-400-normal.woff2'), font('NunitoB', 'nunito-latin-900-normal.woff2')]);
const [C, track] = await Promise.all([getJ(S.client), getJ('../base1/track.json')]);

const video = document.createElement('video');
Object.assign(video, { muted: true, defaultMuted: true, playsInline: true, preload: 'auto', src: '../base1/base.mp4' });
video.setAttribute('playsinline', ''); video.setAttribute('muted', '');

const canvas = document.getElementById('c');
const R = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); R.outputColorSpace = T.LinearSRGBColorSpace; R.autoClear = false;
const ocam = new T.OrthographicCamera(0, W, 0, H, -10, 10), bg = new T.Scene(), lettering = new T.Scene(), over = new T.Scene();

const vid = new T.VideoTexture(video); vid.minFilter = vid.magFilter = T.LinearFilter; vid.generateMipmaps = false;
const res = new T.Vector2(1, 1);
const picture = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, uniforms: { vid: { value: vid } },
  vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }',
  fragmentShader: 'varying vec2 u; uniform sampler2D vid; void main(){ gl_FragColor=vec4(texture2D(vid, vec2(u.x, (1.+2.*u.y)/3.)).rgb, 1.); }' }));
picture.frustumCulled = false; bg.add(picture);

// the truck's lettering, in the truck box's own picture pixels (same places and sizes as The View)
const K = S.truck, body = new T.Object3D(); body.ord = 0; body.zone = 'gfx'; body.matrixAutoUpdate = false; lettering.add(body);
function signLine(par, str, fnt, fill, x, base, width, px, each = true, r = 4) {
  const w0 = measure(str, 100, fnt) / 100; px = Math.min(px, width / w0); let cx = x + (width - w0 * px) / 2; const L = [];
  for (let i = 0; i < str.length; i++) { const ch = str[i], a = measure(str.slice(0, i + 1), px, fnt) - measure(ch, px, fnt); if (ch === ' ') continue; const l = letters(ch, px, fnt, fill, r);
    const p = new Piece(par, ch, { rect: [-l.w / 2, -px * .94, l.w, l.h], map: l.map, x: cx + a - px * .08 + l.w / 2, y: base, sh: [px * .03, px * .045, px * .05, .5], res: r }); p.bx = p.position.x; p.by = base; p.ch = ch; p.px = px; L.push(p); }
  return L;
}
const plate = C.graphics.find((g) => g.kind === 'name plate');
signLine(body, plate.text, 'Lilita', K.letters, 52, 206, 452, 74);
if (plate.small) signLine(body, plate.small, 'NunitoB', K.letters, 52, 238, 452, 28);
const truck = { phone: signLine(body, C.phone, 'Lilita', K.phone, 46, 312, 464, 84), web: signLine(body, C.website, 'NunitoB', K.letters, 52, 344, 452, 34) };
{ const lw = 114, lh = lw * 327 / 398; new Piece(body, 'logo', { rect: [0, 0, lw, lh], map: tex(S.logoFolder + C.logo), x: 576, y: 205, sh: [1.6, 2.2, 2.2, .45], res: 3 }); }
// lettering shows only where the film's own truck paint shows (behind leaves and people it hides), in the same light
body.traverse((n) => {
  const m = n.material; if (!m) return;
  m.uniforms.vid = { value: vid }; m.uniforms.res = { value: res };
  m.fragmentShader = 'uniform sampler2D vid; uniform vec2 res;\n' + m.fragmentShader.replace(/\}\s*$/, ' vec3 M=min(texture2D(vid, gl_FragCoord.xy/res*vec2(.5,1./3.)).rgb/vec3(.93,.925,.9), vec3(1.1)); float cov=clamp(max(M.r,max(M.g,M.b))*2.5-.08, 0., 1.); gl_FragColor=vec4(gl_FragColor.rgb*M, gl_FragColor.a*cov); }');
});
const G = graphics({ over, C, S, signLine, truck });

let shown = 0;   // the time of the video frame now on screen
function paint() {
  const i = Math.max(0, Math.min(track.m.length - 1, Math.round(shown * FPS))), m = track.m[i], k = W / 1280;
  G.at(i / FPS);
  R.clear(); R.render(bg, ocam);
  if (m) { const [a, b, c, d, e, f] = m; body.matrix.set(a * k, c * k, 0, e * k, b * k, d * k, 0, f * k, 0, 0, 1, 0, 0, 0, 0, 1); body.matrixWorldNeedsUpdate = true; R.render(lettering, ocam); }
  R.render(over, ocam);
}
const byFrame = 'requestVideoFrameCallback' in video;
if (byFrame) { const next = (_, info) => { shown = info.mediaTime; paint(); video.requestVideoFrameCallback(next); }; video.requestVideoFrameCallback(next); }
video.addEventListener('seeked', () => { shown = video.currentTime; paint(); });

// The player calls renderAt(t) on every screen refresh while the sound plays, and once for a jump or a stop.
let last = -1, at = 0, idle = 0;
window.renderAt = (t) => {
  t = Math.max(0, Math.min(29.96, +t)); const now = performance.now(), playing = now - at < 250 && t > last && t - last < .25;
  if (playing) {
    const d = t - video.currentTime;   // a small drift is closed by playing a touch faster or slower, a big one by jumping
    if (Math.abs(d) > .3) video.currentTime = t; else video.playbackRate = Math.abs(d) > .04 ? 1 + Math.max(-.12, Math.min(.12, d)) : 1;
    if (video.paused) video.play().catch(() => { video.currentTime = t; });
  } else if (t !== last) {
    video.pause(); if (Math.abs(video.currentTime - t) > 1 / 48) video.currentTime = t;
  }
  last = t; at = now; clearTimeout(idle); idle = setTimeout(() => video.pause(), 200);
  if (!byFrame) shown = video.currentTime;
  if (!byFrame || video.paused) paint();
};
window.duration = 30; window.noWarm = true;
const size = () => { const w = innerWidth, h = innerHeight, k = Math.min(w / 16, h / 9); R.setPixelRatio(+(Q.get('dpr') || window.devicePixelRatio || 1)); R.setSize(Math.round(k * 16), Math.round(k * 9)); R.getDrawingBufferSize(res); };
size();
// iPhones load nothing until told to play. A silent inline video may play without a tap, so start it and stop at once; if the phone refuses (battery saver), don't wait forever.
const ready = new Promise((ok, no) => {
  if (video.readyState >= 2) return ok();
  video.addEventListener('loadeddata', ok, { once: true });
  video.addEventListener('error', () => no(new Error('the film video did not load')), { once: true });
  video.load(); video.play().then(() => video.pause()).catch(() => setTimeout(ok, 4000));
});
window.filmReady = Promise.all([loaded(), ready]).then(() => { window.renderAt(+(Q.get('t') || 0)); paint(); });
await window.filmReady; addEventListener('resize', () => { size(); paint(); });
