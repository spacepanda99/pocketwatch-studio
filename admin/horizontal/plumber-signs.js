// The gallery and the player both use the factory's animated sign document.
// Change only the lettering inside the yellow plate, keeping the chains and rim.
export function plumberSign(id, doc) {
  const sign = String(id);
  if (!['1', '2', '3', '4'].includes(sign)) return doc;
  const plate = /<div class="r1 B">[^<]*<\/div>(<div class="bg H">([^<]+)<\/div>)(<div class="sm B"[^>]*>([^<]+)<\/div>)/;
  return doc.replace(plate, (original, main, first, tag, second) => {
    if (sign === '1') return original.replace(main + tag, tag + main);
    // Give the longer word a fixed inset, even before the web font loads.
    // Both lines have the same cap height. "Licensed" reads above "Pro".
    const [top, bottom] = sign === '3' ? [second, first] : [first, second];
    const line = (word, y) => {
      const width = Math.min(166, word.length * 30);
      return `<text x="85" y="${y}" textLength="${width}" lengthAdjust="spacingAndGlyphs">${word}</text>`;
    };
    return `<svg class="H" viewBox="0 0 170 100" width="100%" style="width:17vw;height:10vw;fill:var(--nv);font-size:49px;text-shadow:0 2px 0 #fff9" text-anchor="middle">
      ${line(top, 43)}${line(bottom, 91)}
    </svg>`;
  });
}
