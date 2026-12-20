// Shared by the gallery and horizontal players. Keep the factory's chains,
// plate, playback clock and timed exit. Settle once without a bounce or glint.
const finish = `<style>
  .sg { animation: settle .48s cubic-bezier(.22,.65,.32,1) both }
  @keyframes settle {
    from { opacity:0; transform:translateY(-3.4vw) rotate(-1deg) }
    to { opacity:1; transform:none }
  }
  @media (prefers-reduced-motion:reduce) { .sg { animation:none } }
  .rim { display:none }
  .bd::before { content:""; position:absolute; inset:.34vw; border:.14vw solid #93420999; border-radius:1.32vw }
  .bd .r1 { font-size:1.23vw; letter-spacing:.13em }
  .bd .bg { font-size:5.7vw; line-height:.93 }
  .bd .sm { position:relative; background:linear-gradient(#e83832,#ad0d16); font-size:1.42vw;
    padding:.1vw 1.45vw; border-color:#83121a; box-shadow:0 .13vw 0 #fff3bc }
  .sm::before,.sm::after { content:""; position:absolute; top:46%; width:3vw; height:.18vw; background:var(--nv) }
  .sm::before { right:115% }
  .sm::after { left:115% }
</style>`;

export function plumberSign(id, doc) {
  const sign = String(id);
  if (!['1', '2', '3', '4'].includes(sign)) return doc;
  const plate = /<div class="r1 B">[^<]*<\/div>(<div class="bg H">([^<]+)<\/div>)(<div class="sm B"[^>]*>([^<]+)<\/div>)/;
  return doc.replace('<div class="sw">', finish + '<div class="sw">').replace(plate, (original, main, first, tag, second) => {
    if (sign === '1') return original.replace(main + tag, tag + main);
    const [top, bottom] = sign === '3' ? [second, first] : [first, second];
    const stars = sign === '3' ? `<path id="star" fill="#ffe99d" d="M29 63l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z"/><use href="#star" x="112"/>` : '';
    return `<svg class="H" viewBox="0 0 170 100" style="width:17vw;height:10vw;font-size:43px" text-anchor="middle">
      <defs><linearGradient id="enamel" x2="0" y2="1">
        <stop stop-color="#e73431"/><stop offset="1" stop-color="#ac0a19"/>
      </linearGradient></defs>
      <text x="85" y="39" fill="var(--nv)" textLength="${Math.min(158, top.length * 28)}" lengthAdjust="spacingAndGlyphs">${top}</text>
      <rect x="1" y="49" width="168" height="48" rx="24" fill="url(#enamel)" stroke="#89131a" stroke-width="2"/>
      ${stars}
      <text x="85" y="88" fill="#fffaf0" textLength="${Math.min(141, bottom.length * 27)}" lengthAdjust="spacingAndGlyphs">${bottom}</text>
    </svg>`;
  });
}
