// AD VIDEO beside the music (the user, 2026-12-19: "add the video player in there as well, so we can see the video while
// we're doing it"). The vertical plumber ads are a live composite in ProfilePilot's player (admin/vertical/): shots cut
// from wider clips, the phone-tap shot and three caption lines. This draws the same thing from the same shot list
// (ads/manifest.json, copied from that player) on a 9:16 canvas, driven by the music page's clock, so play, pause,
// seek and section loops move the picture and the music together. The clips stream from the public timelines bucket;
// none of them are stored in this site. Captions use the same clock as the shots.
import { drawHiss } from './hiss.js?v=2';
import { wakeMotion } from './wake-motion.js';
import { createCaptions } from './captions.js?v=8';
import { phoneScore } from './chimes.js?v=6';
const TL = 'https://storage.googleapis.com/skillsprouts-f2787.firebasestorage.app/timelines/';
// The sample's business. A client's own ad brings its own in spec.biz (vertical.html?c=<client>-v1).
const BIZ = { name: 'Capeway Plumbing & Heating', web: 'capewayplumbingandheating.com', phone: '(508) 888-3882' };
const TAP_X = 0.62, WIPE = 0.4, TAP_DUR = 2.5;
const url = (u) => String(u).replace(/^TL\//, TL);

// the ads' video and music come from Cloudflare, which is free however often they are watched (2026-12-27; list made by
// Pocket Watch/tools/media-mirror.mjs).
// Only in a page's frame: not the studio, not the video-file renderer.
const CDN = 'https://pocketwatch-media.pages.dev/', within = (ms) => AbortSignal.timeout ? AbortSignal.timeout(ms) : undefined;
const cdnList = window.parent !== window && !/[?&]render=1/.test(location.search) ? fetch(CDN + 'list.json', { signal: within(5000) }).then(r => r.ok ? r.json() : {}).catch(() => ({})) : null;
// The address to stream from (/s/ answers part requests); `whole` is for code that fetches the entire file.
export const media = async (url, whole) => { if (!cdnList) return url; try { const path = (await cdnList)[new URL(url, location.href).href.split('?')[0]];
  return path ? CDN + (whole ? path : path.replace(/^m\//, 's/')) : url; } catch { return url; } };
const ease = (p) => p * p * (3 - 2 * p);
function centre(x, t) {
  if (typeof x === 'number') return x;
  if (t <= x[0][0]) return x[0][1];
  for (let i = 1; i < x.length; i++) if (t <= x[i][0]) return x[i - 1][1] + (x[i][1] - x[i - 1][1]) * ease((t - x[i - 1][0]) / (x[i][0] - x[i - 1][0]));
  return x[x.length - 1][1];
}
let tapScript = null;
function loadTapScript(base) {
  if (window.PhoneTap) return Promise.resolve();
  if (!tapScript) tapScript = new Promise((res, rej) => { const s = document.createElement('script'); s.src = base + 'phone-tap.js?v=1'; s.onload = res; s.onerror = e => { tapScript = null; rej(e); }; document.head.appendChild(s); });
  return tapScript;
}

const FPS=30;

// Step on the composite timeline, including captions, transitions and the phone animation.
export function addFrameButtons(play, seek) {
  const buttons=[-1,1].map(direction=>{
    const button=document.createElement('button');
    button.type='button';
    button.className='pw-frame-step';
    button.title=direction<0 ? 'Previous frame' : 'Next frame';
    button.setAttribute('aria-label',button.title);
    button.innerHTML=`<svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="currentColor">
      <path transform="${direction<0 ? 'translate(18 0) scale(-1 1)' : ''}" d="M3 3v12l9-6zM13 3h2v12h-2z"/>
    </svg>`;
    play.insertAdjacentElement(direction<0 ? 'beforebegin' : 'afterend',button);
    button.onclick=()=>{
      const index=direction>0 ? Math.floor(time*FPS+1e-6)+1 : Math.ceil(time*FPS-1e-6)-1;
      seek(Math.min(end,Math.max(0,index/FPS)));
    };
    return button;
  });
  let time=0,end=0;
  return (position,duration)=>{
    time=position;
    end=duration;
    for (const button of buttons) button.hidden=!end;
    buttons[0].disabled=time<=0;
    buttons[1].disabled=time>=end-1e-7;
  };
}

export function endScore(spec, look) {
  if (spec.endCard===false) return [];
  const total=spec.shots.reduce((t,s)=>t+(s==='tap'?TAP_DUR:s[2]),0);
  return phoneScore(total,total-spec.shots.at(-1)[2],look?.captions?.tel?.text ?? (spec.biz ?? BIZ).phone);
}
export function makeAdVideo(canvas, spec, base, onState, look, commit) {
  const W = canvas.width, H = canvas.height, g = canvas.getContext('2d');
  const tapCanvas = document.createElement('canvas'); tapCanvas.width = 1376; tapCanvas.height = 768;
  let total = 0, tap = null, dead = false, tapFailed = false, state;
  const shots = spec.shots.map((a) => {
    const s = a === 'tap' ? { tap: true, dur: TAP_DUR, x: TAP_X, wipe: true } : { in: a[1], dur: a[2], x: a[3], wipe: a[4]===true, dissolve: a[4]?.dissolve, speed: a[4]?.speed ?? 1 };
    s.overlap = s.wipe ? WIPE : s.dissolve || 0;
    s.start = total; total += s.dur;
    if (!s.tap) {
      const v = s.v = document.createElement('video');
      v.muted = true; v.playsInline = true; v.preload = spec.hold || spec.lazy && total > s.dur ? 'none' : 'auto';
      const from = url(a[0]);
      v.addEventListener('error', () => { if (v.src.startsWith(CDN)) v.src = from; }, { once: true });
      if (cdnList) media(from).then(u => { if (!dead) v.src = u; }); else v.src = from;
    }
    return s;
  });
  const wake = spec.wakeMotion ? shots[1] : null;
  const tapAt = shots.find((s) => s.tap), last = shots[shots.length - 1];
  // spec.hold: one held picture (vertical.html?hold=end), so neither the phone nor any other shot is fetched
  if (!spec.hold) loadTapScript(base).then(() => window.PhoneTap(url(spec.tap))).then((t) => { tap = t; if (!dead) draw(lastT); }).catch(() => { tapFailed = true; if (!dead) draw(lastT); });
  for (const [i,s] of shots.entries()) if (s.v) {
    s.rate=1;
    s.span=s.dur+(shots[i+1]?.overlap || 0);
    s.v.addEventListener('loadedmetadata', () => {
      if (dead) return;
      // Use the remaining footage for the overlap. A shot trimmed right to
      // its source end (Ross reaching for the phone) needs a slight slowdown.
      s.rate=Math.min(s.speed,(s.v.duration-s.in)/s.span);
      s.v.playbackRate=s.rate;
      seekV(s.v,mediaTime(s,lastT),false);
    }, {once:true});
    for (const event of ['loadeddata','seeked','canplay','waiting','error']) {
      s.v.addEventListener(event, () => { if (!dead) draw(lastT); });
    }
  }
  const score=endScore(spec,look), biz=spec.biz ?? BIZ;
  const cues = [
    { id:'top', label:'Opening', parts:[[spec.top]], from:spec.topFrom ?? .25, to:spec.topUntil ? spec.topUntil-.2 : tapAt.start-.1, y:.18 },
    { id:'mid', label:'Middle', parts:[[spec.mid]], from:tapAt.start+tapAt.dur+.5, to:Math.min(last.start,tapAt.start+tapAt.dur+5),
      y:tapAt.start+tapAt.dur+5.2 > last.start+.4 ? .22 : .5 },
    { id:'end', label:'Tagline', parts:[[spec.end]], from:last.start+.22, to:Infinity, y:.207 },
    { id:'biz', label:'Business name', parts:[[biz.name,'biz']], scale:biz.nameScale, from:last.start+.32, to:Infinity, y:.603 },
    { id:'web', label:'Website', parts:[[biz.web,'web']], from:last.start+.40, to:Infinity, y:.673 },
    { id:'tel', label:'Phone', parts:[[biz.phone,'tel']], from:last.start+.48, to:Infinity, y:.756, score }
  ].filter(cue => spec.endCard!==false || !['biz','web','tel'].includes(cue.id));
  const stage=canvas.parentElement.querySelector('.ms-captions');
  const captions=createCaptions(stage,cues,look,commit);
  // Two frames of fade at 30 fps. Reach black one frame before playback stops.
  const frame=1/FPS, fade=2*frame;
  function crop(img, iw, ih, x) {
    const sw = ih * W / H, sx = Math.max(0, Math.min(iw - sw, x * iw - sw / 2));
    g.drawImage(img, sx, 0, sw, ih, 0, 0, W, H);
  }
  function seekV(v, m, playing) {
    // Millisecond-rounded media timestamps can fall just after a frame boundary.
    // Sample inside that frame and let rapid paused clicks replace a pending seek.
    if (playing && v.seeking) return;
    const target = playing ? m : m + .001;
    if ((v.readyState || v.seeking) && Math.abs(v.currentTime-target) > (playing ? .25 : .0001)) {
      v.currentTime = target;
    }
  }
  function mediaTime(s,t) {
    return s.in+Math.max(0,Math.min(s.span,t-s.start))*s.rate;
  }
  function paint(s,t) {
    const local=t-s.start;
    if (s.tap) {
      tap.draw(tapCanvas.getContext('2d'),1376,768,Math.min(local,tap.duration-.01));
      crop(tapCanvas,1376,768,s.x);
    } else crop(s.v,s.v.videoWidth,s.v.videoHeight,centre(s.x,local*s.rate));
  }
  function layers(t) {
    const i=Math.max(0,shots.findLastIndex(s=>s.start<=t));
    const s=shots[i];
    return {s,prev:t-s.start<s.overlap ? shots[i-1] : null,next:shots[i+1]};
  }
  function readiness(s) {
    if (s.tap) return tap ? 'ready' : tapFailed ? 'error' : 'loading';
    return s.v.error ? 'error' : s.v.readyState>=2 && !s.v.seeking ? 'ready' : 'loading';
  }
  let lastT = 0, displayedT = null, running = false;
  function draw(t) {
    lastT=t;
    const {s,prev}=layers(t);
    const status=prev && readiness(prev)!=='ready' ? readiness(prev) : readiness(s);
    // Once a picture exists, keep it and its captions intact during seeks.
    // The loading overlay is only for startup. Still surface real clip errors.
    if (status==='loading' && displayedT!==null) return;
    if (status!==state) {
      state=status;
      onState(status);
    }
    if (status!=='ready') return;
    // Apply one camera move to both sides of the dissolve, leaving captions fixed.
    const moving = wake && t >= wake.start - .36 && t < wake.start + 1.84;
    if (moving) {
      const {scale,x,y} = wakeMotion(t-wake.start, true);
      g.save();
      g.setTransform(scale,0,0,scale,W*((1-scale)/2+x),H*((1-scale)/2+y));
    }
    if (prev) {
      paint(prev,t);
      const progress=(t-s.start)/s.overlap;
      g.save();
      if (s.dissolve) {
        // Favor the outgoing motion until the two poses line up.
        g.globalAlpha=ease(progress*progress);
      } else {
        const d=progress*(W+H);
        g.beginPath(); g.moveTo(0,0); g.lineTo(d,0); g.lineTo(0,d); g.closePath();
        g.clip();
      }
      paint(s,t);
      g.restore();
    } else paint(s,t);
    if (moving) g.restore();
    if (spec.hissAt!=null) drawHiss(g,t-spec.hissAt,W,H);
    displayedT=t;
    captions.render(t, !!commit && !running);
    const brightness=Math.max(0,Math.min(1,t/fade,(total-frame-t)/fade));
    stage.style.opacity=brightness;
    if (brightness<1) {
      g.fillStyle='rgba(0,0,0,'+(1-brightness)+')';
      g.fillRect(0,0,W,H);
    }
  }
  return {
    // A client's page shows several ads at once, so only the first shot loads until someone presses play.
    warm() { for (const x of shots) if (x.v && x.v.preload !== 'auto') { x.v.preload = 'auto'; x.v.load(); } },
    // For the video-file renderer (vertical.html?render=1): the exact time now on the canvas, and whether every clip is in.
    get shown() { return displayedT; },
    // Fetch only the shot that is on at this moment (?hold=end).
    only(t) { const { s } = layers(t); if (s.v) { s.v.preload = 'auto'; s.v.load(); } },
    get loaded() {
      if (tapFailed || shots.some(x => x.v?.error)) return 'error';
      return tap && shots.every(x => !x.v || x.v.readyState >= 4) ? 'ready' : 'loading';
    },
    get missing() { return [tap ? '' : 'phone screen', ...shots.map(x => x.v && x.v.readyState < 4 ? x.v.src.split('/').pop() + ' (' + x.v.readyState + ')' : '')].filter(Boolean).join(', '); },
    length: total, captionCues: cues, captions, score, captionChoices:cues.map(({id,label,contact,parts})=>({id,label,contact,original:parts[0][0] ?? ''})),
    show(t, playing) {
      if (dead) return;
      running = playing;
      const {s,prev,next}=layers(t);
      for (const x of shots) {
        if (!x.v) continue;
        const visible=x===s || x===prev;
        const play=visible && playing && t<total;
        if (!play && !x.v.paused) x.v.pause();
        if (visible) {
          seekV(x.v,mediaTime(x,t),play);
          // A clip may finish a tick before the cut. Playing it again rewinds to frame zero.
          if (play && x.v.paused && !x.v.ended) x.v.play().catch(()=>{});
        }
      }
      if (next?.v && next.start-t<1) seekV(next.v,next.in,false);
      draw(t);
    },
    pause() {
      running = false;
      if (displayedT!==null) captions.render(displayedT, !!commit && state==='ready');
      for (const x of shots) if (x.v && !x.v.paused) x.v.pause();
    },
    destroy() { dead = true; captions.destroy(); for (const x of shots) if (x.v) { x.v.pause(); x.v.removeAttribute('src'); x.v.load(); } },
  };
}
