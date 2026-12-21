// Sea effects use the atlas's native 1024 × 1536 coordinates. Redraw only the
// lower bay. The paper map remains complete when animation is unavailable.
const bay = [174.08, 691.2, 849.92, 652.8];
const { sin, cos, PI } = Math;
const tau = 2 * PI;
const coast = [
  [1009,715],[991,722],[967,724],[985,745],[950,760],[923,763],[950,786],[914,800],
  [910,826],[883,837],[865,856],[837,865],[810,877],[778,885],[798,905],[830,939],
  [798,949],[768,940],[765,961],[730,968],[715,979],[695,983],[723,1011],[678,1030],
  [624,1029],[639,1011],[599,1019],[609,1030],[586,1039],[594,1057],[606,1048],
  [625,1060],[592,1065],[579,1077],[552,1079],[562,1094],[507,1106],[501,1118],
  [464,1125],[423,1129],[370,1138],[349,1144],[320,1146],[316,1169],[267,1164],
  [246,1184],[215,1201]
];

// Contours for two hulls and their rigging. The original painted ships move
// as rigid bodies, with separate cloth, reflections and foam at the waterline.
const ships = [
  { x:932, y:968, size:1, outline:'M862 935L878 929 909 890 900 891 929 861 914 859 936 844 942 845 942 864 959 863 953 876 959 889 975 883 969 893 973 919 984 916 975 951 961 963 918 972 892 968 885 950Z' },
  { x:698, y:1109, size:.62, outline:'M656 1091L688 1050 677 1050 703 1032 709 1044 720 1045 715 1054 730 1057 724 1063 730 1086 734 1086 726 1103 712 1110 673 1112 667 1097Z' }
];

function drawSea(ctx, paper) {
  const water = new Path2D('M' + coast.join(' L') + ' L225 1218 272 1240 283 1260 315 1295 326 1344 933 1344 919 1311 953 1274 967 1217 996 1166 1009 1145Z');
  // Leave the compass rose and the offshore rocks dry.
  water.moveTo(965,1116);
  water.arc(881,1116,84,0,tau);
  for (const rock of [
    'M327 1173L344 1153 364 1150 379 1143 400 1150 413 1179 378 1189Z',
    'M405 1202L420 1182 444 1168 458 1174 468 1192 478 1191 483 1204 454 1213Z',
    'M273 1255L287 1202 318 1222 318 1239 340 1230 383 1261 378 1275 322 1265Z',
    'M329 1310L354 1291 378 1307 364 1314Z', 'M740 1345L795 1319 822 1345Z'
  ]) water.addPath(new Path2D(rock));
  const vessels = ships.map(ship => ({ ...ship, cut: new Path2D(ship.outline) }));
  const ink = ctx.createLinearGradient(630,920,782,1250);
  ink.addColorStop(0,'#095a71a6');
  ink.addColorStop(.42,'#073d61c9');
  ink.addColorStop(1,'#091e40bf');
  const glint = new Path2D('M0 -1 Q.12 -.1 1.45 0 Q.1 .1 0 1 Q-.1 .1 -1.45 0 Q-.1 -.1 0 -1Z');
  const whale = new Path2D('M519 1206Q538 1185 618 1214Q665 1223 696 1252L656 1264 620 1261 596 1277Q552 1260 519 1206Z');
  let seed = 197;
  const rand = () => ((seed = seed * 16807 % 2147483647) / 2147483647);
  const flecks = Array.from({ length: 160 }, () => [rand(),rand(),rand(),rand()]);
  const stroke = (path, color, width) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke(path);
  };
  const swell = (x,y,t) => 5*sin(x*.022 + y*.091 + 2.1*t) +
    3*sin(x*.043 - y*.051 - 2.7*t) + 1.6*sin(.078*x+.14*y+t*3.9);

  // Superpose short chop and long oblique swells. Light catches their crests
  // in strips, with a warm trail beneath the sails and cool troughs between.
  function waves(t) {
    const lines = Array.from({ length: 6 }, () => new Path2D());
    for (let y = 729; y < 1360; y += 13) {
      let last = 0;
      for (let x = Math.max(204, 1660-y*1.21); x <= 1024; x += 7) {
        const h = swell(x,y,t);
        const v = y + h + 4*sin(y*.038 + x*.018 + t);
        if (last) {
          const shine = h + 3*sin(.105*x + .14*y + 2*t) + 2*cos(.21*x - 4*t);
          const gold = Math.abs(x-935+(y-962)*.38)<42 || Math.abs(x-697+(y-1107)*.4)<32;
          const band = shine < -5 ? 0 : shine < 0 ? 1 : shine < 5 ? 2 : shine < 8 ? 3 : gold ? 5 : 4;
          lines[band].moveTo(x-7,last);
          lines[band].lineTo(x,v);
        }
        last = v;
      }
    }
    stroke(lines[0],'#02163288',6);
    stroke(lines[1],'#117ea552',4);
    stroke(lines[2],'#41bfc955',1.6);
    stroke(lines[3],'#8fece689',2);
    stroke(lines[4],'#dffeffdd',2.7);
    stroke(lines[5],'#ffe3a4',3);
  }

  // Irregular shoals scatter a wave into many short curls. Distance along
  // the coast offsets the impacts so the foam never forms a single stripe.
  function breakers(t) {
    for (let i=0; i<coast.length-1; i++) {
      const [x,y] = coast[i], [u,v] = coast[i+1];
      const phase = t*2.46+x*.032+y*.054;
      const energy = .52+.34*sin(phase)+.14*cos(i*3.7+t*4);
      const lift = 14-(energy*12);
      const front = new Path2D();
      front.moveTo(x+lift*.55,y+lift);
      front.quadraticCurveTo((x+u)/2+lift*.9,(y+v)/2+lift+7*cos(phase*2),u+lift*.3,v+lift*.8);
      ctx.globalAlpha = energy;
      stroke(front,'#3fbcb4a8',21);
      stroke(front,'#8edfdab8',10);
      stroke(front,'#f3fffa',2.5);
    }
    ctx.globalAlpha = 1;
    const spray = new Path2D(), wash = new Path2D();
    for (let i=0; i<flecks.length; i++) {
      const [a,b,c,d] = flecks[i];
      const k = Math.floor(a*(coast.length-1));
      const [x,y] = coast[k], [endX,endY] = coast[k+1];
      const age = (t*.65+b)%1;
      const px = x+(endX-x)*c+age*11;
      const py = y+(endY-y)*c+3+19*age*d;
      const r = (.4+d*2.1)*sin(PI*age);
      const path = d<.6 ? spray : wash;
      path.moveTo(px-r,py);
      path.lineTo(px+2*r,py-r);
    }
    stroke(wash,'#95edfff0',2.6);
    stroke(spray,'#fffcecdd',2.2);
  }

  // Small, intermittent points of sunlight across the faces of the waves.
  function sunlight(t) {
    for (const [a,b,c,d] of flecks) {
      const flash = sin(t*(2.4+a)+b*84);
      if (flash < .7) continue;
      const x = 356+645*c;
      const y = 1256 - (x-356)*.48 + d*209-92;
      if (x > 840 && y < 985) continue;
      const strength = (flash-.7)/.3;
      const r = (3+8*b)*strength;
      ctx.save();
      ctx.translate(x+4*cos(t*2+c),y+swell(x,y,t));
      ctx.globalAlpha = strength;
      ctx.fillStyle = a<.6 ? '#fff6c5' : '#cbffff';
      ctx.scale(r,r);
      ctx.fill(glint);
      ctx.restore();
    }
  }

  function ripples(x,y,size,t) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(size,size);
    for (let i=0; i<3; i++) {
      const life = (t*.56+i/3)%1;
      const wave = new Path2D();
      for (let j=0; j<=50; j++) {
        const angle = .08+PI*j/49;
        const dx = cos(angle)*(44+68*life)+life*24;
        const dy = sin(angle)*(4+18*life)+sin(angle*14+life*5)*1.8 + sin(angle*26+t*4);
        wave.lineTo(dx,dy-dx*.08);
      }
      ctx.globalAlpha = sin(PI*life)*.81;
      stroke(wave,'#259fba99',8*(1-life)+3);
      stroke(wave,'#e1f7ff',3*(1-life)+.6);
    }
    ctx.restore();
  }

  function ship({x,y,size,cut},t) {
    const lift = swell(x,y,t)*.68;
    const roll = (swell(x+30,y,t)-swell(x-30,y,t))*.004;
    ctx.save();
    ctx.translate(x,y+lift);
    ctx.rotate(roll);
    ctx.translate(-x,-y);
    ctx.save();
    ctx.clip(cut);
    ctx.drawImage(paper,x-80,y-132,150,150,x-80,y-132,150,150);
    ctx.restore();
    // Wind moves down the pennant from the mast to the free end.
    ctx.translate(x+5,y-120*size);
    ctx.scale(size,size);
    ctx.beginPath();
    ctx.moveTo(0,0);
    for (let u=0; u<=32; u+=2) ctx.lineTo(-u, u*.28+sin(t*5-u*.27)*u*.14);
    for (let u=32; u>=0; u-=2) ctx.lineTo(-u, 10+sin(t*5-u*.27)*u*.14);
    ctx.fillStyle = '#ffd073';
    ctx.fill();
    ctx.restore();
    ripples(x,y+lift,size,t);
  }

  function blow(t,dy) {
    const beat = (t+.32)%5.8;
    // A brief jet fans out into falling droplets, then mist drifts downwind.
    if (beat > 2.45) return;
    ctx.save();
    ctx.translate(604,1211+dy);
    for (const [a,b,c,d] of flecks) {
      const age = beat - a*.72;
      if (age<0 || age>1.72) continue;
      const u = age/1.72;
      const x = (b-.5)*106*age*age + 19*age;
      const y = (149*age - 149 - 120*c)*age;
      if (y > 0) continue;
      ctx.globalAlpha = Math.min(1,(1-u)*1.4) * (d<.24 ? .15 : .92);
      ctx.fillStyle = d>.6 ? '#fffcec' : '#a4edff';
      ctx.beginPath();
      ctx.arc(x,y,d<.24 ? 4+7*u : 1+1.5*d,0,tau);
      ctx.fill();
    }
    ctx.restore();
  }

  // A touch in open water casts a small ripple. Pin taps and scrolling are
  // left entirely to the map. Bound the work even if someone taps rapidly.
  const rings = [];
  function ripple(x, y, t) {
    if (!ctx.isPointInPath(water, x, y, 'evenodd')) return;
    if (rings.length >= 3) rings.shift();
    rings.push({ x: bay[0]+x*bay[2]/ctx.canvas.width, y: bay[1]+y*bay[3]/ctx.canvas.height, t });
  }

  function drawRings(t) {
    while (rings.length && t-rings[0].t > 1.65) rings.shift();
    for (const ring of rings) {
      const age = t-ring.t;
      ctx.save();
      ctx.translate(ring.x,ring.y);
      for (let i=0; i<3; i++) {
        const a = (age-i*.17)/1.3;
        if (a<=0 || a>=1) continue;
        const r = 4+113*(1-(1-a)**2);
        ctx.globalAlpha = (1-a)**1.6;
        ctx.beginPath();
        ctx.ellipse(0,0,r,r*.49,-.17,0,tau);
        ctx.strokeStyle = '#3ed7ff70';
        ctx.lineWidth = 13;
        ctx.stroke();
        ctx.strokeStyle = i===1 ? '#ffdd7d' : '#e9ffff';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      if (age<1) {
        ctx.fillStyle = '#fff2bc';
        ctx.globalAlpha = 1-age;
        for (let j=0; j<12; j++) {
          const [a,b,c] = flecks[j];
          ctx.save();
          ctx.translate(cos(tau*a)*age*101,sin(tau*a)*age*60-180*b*age*(1-age));
          ctx.scale(3+7*c,3+7*c);
          ctx.fill(glint);
          ctx.restore();
        }
      }
      ctx.restore();
    }
  }

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  function paint(t) {
    ctx.clearRect(...bay);
    ctx.save();
    ctx.clip(water,'evenodd');
    ctx.fillStyle = ink;
    ctx.fillRect(...bay);
    // Cover the ink beneath moving subjects to avoid double outlines.
    for (const {cut} of vessels) {
      ctx.fillStyle = '#083855';
      ctx.fill(cut);
      stroke(cut,'#083855',5);
    }
    ctx.fillStyle = '#082946';
    ctx.fill(whale);
    stroke(whale,'#082946',6);
    ctx.save();
    ctx.translate(603,1190);
    ctx.scale(1,.72);
    const deep = ctx.createRadialGradient(0,0,27,0,0,82);
    deep.addColorStop(0,'#082946');
    deep.addColorStop(1,'#08294600');
    ctx.fillStyle = deep;
    ctx.fillRect(-82,-82,164,164);
    ctx.restore();
    waves(t);
    breakers(t);
    sunlight(t);
    drawRings(t);
    const dy = -19 + 8*sin(t*1.8) + swell(607,1240,t)*.48;
    ctx.save();
    ctx.translate(0,dy);
    stroke(whale,'#9fdbe599',3);
    ctx.clip(whale);
    ctx.drawImage(paper,510,1180,200,110,510,1180,200,110);
    ctx.restore();
    ripples(602,1265+dy,1.74,t*.75);
    const splash = new Path2D();
    for (let i=0; i<70; i++) {
      const [a,b,c,d] = flecks[i];
      const age = (t*1.42+b)%1;
      const x = 602+(i%2 ? 1 : -1)*(46+42*a+age*35);
      const y = 1265+dy+(d-.5)*15-135*c*age*(1-age);
      splash.moveTo(x,y);
      splash.lineTo(x+1,y+1+2*sin(age*PI));
    }
    stroke(splash,'#c9efffeb',2.7);
    blow(t,dy);
    for (const vessel of vessels) ship(vessel,t);
    ctx.restore();
  }
  return { paint, ripple };
}

if (globalThis.customElements && !customElements.get('pw-tide')) {
  customElements.define('pw-tide', class extends HTMLElement {
    connectedCallback() {
      if (!window.IntersectionObserver || !window.Path2D) return;
      const paper = this.parentElement.querySelector('.mq-paper');
      const motion = matchMedia('(prefers-reduced-motion: reduce)');
      const map = this.parentElement;
      let frame, last, sea, visible = false, elapsed = 0;
      const tick = now => {
        if (last == null || now-last >= 1000/30 - 1) {
          if (last != null) elapsed += (now-last)/1000;
          last = now;
          sea.paint(elapsed);
        }
        frame = requestAnimationFrame(tick);
      };
      const sync = () => {
        cancelAnimationFrame(frame);
        last = null;
        this.hidden = motion.matches;
        if (!visible || document.hidden || motion.matches || !paper.naturalWidth) return;
        if (!sea) {
          const canvas = document.createElement('canvas');
          const scale = Math.max(.5, Math.min(1, this.clientWidth * devicePixelRatio / bay[2]));
          canvas.width = Math.round(bay[2]*scale);
          canvas.height = Math.round(bay[3]*scale);
          const ctx = canvas.getContext('2d');
          if (!ctx) return;
          ctx.scale(canvas.width/bay[2],canvas.height/bay[3]);
          ctx.translate(-bay[0],-bay[1]);
          sea = drawSea(ctx,paper);
          this.append(canvas);
        }
        frame = requestAnimationFrame(tick);
      };
      const touch = event => {
        if (!visible || motion.matches || !sea || event.target.closest('button')) return;
        const canvas = this.firstElementChild;
        const box = canvas.getBoundingClientRect();
        sea.ripple((event.clientX-box.left)*canvas.width/box.width,
          (event.clientY-box.top)*canvas.height/box.height,elapsed);
      };
      map.addEventListener('click',touch);
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
      });
      observer.observe(this);
      paper.addEventListener('load',sync);
      motion.addEventListener('change',sync);
      document.addEventListener('visibilitychange',sync);
      this.dispose = () => {
        cancelAnimationFrame(frame);
        observer.disconnect();
        map.removeEventListener('click',touch);
        paper.removeEventListener('load',sync);
        motion.removeEventListener('change',sync);
        document.removeEventListener('visibilitychange',sync);
        this.replaceChildren();
      };
    }
    disconnectedCallback() { this.dispose?.(); }
  });
}
