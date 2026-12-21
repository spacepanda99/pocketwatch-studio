// Tiny rooftop scene on a 192 × 94 grid. Repeated details are deterministic
// so returning to Home always brings you back to the same part of town.
function skyline() {
  let city = '';
  for (let i = 0; i < 21; i++) {
    const x = i * 10, y = 28 + (i * 19 % 27);
    city += `<path fill="#9e515e" d="M${x} 66V${y}h3v-3h2v3h6V66Z"/>`;
  }
  for (let i = 0; i < 16; i++) {
    const x = i * 13, y = 40 + (i * 7 % 17);
    city += `<path fill="#402e50" d="M${x} 67V${y}h12v27H${x}Z"/>
      <path fill="#ed8764" d="M${x} ${y}h12v1H${x}Z"/>`;
    for (let j = 0; j < 12; j++) {
      if ((j * 11 + i) % 7 < 3) continue;
      city += `<rect x="${x + 2 + j%3*3}" y="${y + 3 + Math.floor(j/3)*4}" width="2" height="2" fill="${j%3 ? '#ffcc73' : '#c26b71'}"/>`;
    }
  }
  return city;
}

function pipe(x, y) {
  return `<g transform="translate(${x} ${y})"><rect width="7" height="13" fill="#120f20"/>
    <path fill="url(#pw-copper)" d="M1 1H6V12H1Z"/><path fill="#48212a" d="M2 7h3v3H2Z"/>
    <path fill="#ffd38c" d="M2 7h2v1H2Z"/></g>`;
}

export function rooftop() {
  return `<svg class="pw-rooftop" aria-hidden="true" viewBox="0 0 192 94" shape-rendering="crispEdges">
  <defs>
    <linearGradient id="pw-sky" x2="0" y2="1">
      <stop stop-color="#30244f"/><stop offset=".27" stop-color="#af4669"/>
      <stop offset=".51" stop-color="#ff8046"/><stop offset=".71" stop-color="#ffd35e"/>
    </linearGradient>
    <linearGradient id="pw-copper" x2="0" y2="1">
      <stop stop-color="#ffe9a7"/><stop offset=".22" stop-color="#f69a3d"/><stop offset=".23" stop-color="#b95729"/>
      <stop offset=".59" stop-color="#893529"/><stop offset=".6" stop-color="#582236"/><stop offset=".9" stop-color="#26182f"/><stop offset="1" stop-color="#ac5442"/>
    </linearGradient>
    <linearGradient id="pw-shade">
      <stop stop-color="#0c1025" stop-opacity=".99"/><stop offset=".39" stop-color="#12112a" stop-opacity=".86"/>
      <stop offset=".66" stop-color="#210d24" stop-opacity="0"/>
    </linearGradient>
    <path id="pw-star" d="M0 -2V3M-2 0H3" stroke="#fff8cd"/>
    <g id="pw-tower"><path fill="#301e3d" d="M0 0h2v20H0zM10 0h2v20h-2zM-2-12H14V1H-2zM-4-12l10-6 10 6Z"/>
      <path stroke="#301e3d" d="M0 0L12 13M12 0L0 13"/><path fill="#e57a51" d="M-2-12H0V0h-2zM-3-12l9-6-6 6Z"/></g>
  </defs>
  <path fill="url(#pw-sky)" d="M0 0H192V94H0Z"/>
  <circle cx="136" cy="43" r="36" fill="#ff8b37" opacity=".32"/>
  <circle cx="136" cy="43" r="31" fill="#ffcc5b"/><circle cx="136" cy="43" r="29" fill="#fff1a3"/>
  <path fill="#ffab55" d="M100 34h29v1h-29zM142 39h37v2h-37zM98 45h68v2H98zM109 51h63v3h-63z"/>
  <path fill="#f07873" d="M66 20h11v-2h9v-2h14v3h8v2H66zM161 12h12V9h10V7h9v6h-31zM79 29h22v-2h11v2h9v1H79z"/>
  <g class="pw-twinkle"><use href="#pw-star" x="91" y="9"/><use href="#pw-star" x="159" y="7"/>
    <use href="#pw-star" x="112" y="20"/><use href="#pw-star" x="183" y="20"/></g>
  ${skyline()}
  <use href="#pw-tower" x="83" y="46"/><use href="#pw-tower" x="181" y="48"/>
  <path fill="#15162d" d="M0 66H192V94H0Z"/>
  <path fill="#2d3656" d="M0 67H192V80H0Z"/>
  <path class="pw-glints" fill="#ed9964" d="M104 68h21v1h-21zM99 70h16v1H99zM112 73h6v1h-6zM158 68h11v1h-11zM154 71h21v1h-21zM162 75h8v1h-8z"/>
  <path fill="url(#pw-shade)" d="M0 0H192V94H0Z"/>
  <path fill="url(#pw-copper)" d="M0 82H192V91H0Z"/>
  ${[3,48,93,179].map(x=>pipe(x,80)).join('')}
  <path fill="#0c101e" d="M110 81v-4h55v4h5v4h-65v-4Z"/>
  <path fill="#60748b" d="M109 79h57v2h-57Z"/><path fill="#e4e6ca" d="M109 79h57v1h-57Z"/>
  <path stroke="#ffc259" stroke-width="2" stroke-dasharray="4 3" d="M112 83h51"/>
  <g class="pw-crown">
    <path stroke="#100f21" fill="#ffb324" d="M127 9l-2-7 6 3 4-5 4 5 6-3-2 7Z"/>
    <path fill="#ffffb4" d="M128 7h14v1h-14z"/>
    <path fill="#cf3248" d="M134 4h2v2h-2z"/>
  </g>
  <!-- Work boots, coveralls and utility belt -->
  <g transform="translate(115 9)" fill="#100f21">
    <path d="M8 45h26v17h3v2h4v6H24v-3h-2V55h-4v12h-2v3H-1v-6h4v-2h3V51h2Z"/>
    <path style="fill:var(--pw-boots,#1e5283)" d="M9 49h22v12h-7v-9h-8v9H8V51h1Z"/>
    <path style="fill:var(--pw-denim,#369fc0)" d="M9 50h8v3h-5v6H8v-7h1ZM25 52h6v6h-3v-4h-3Z"/>
    <path fill="#af4a29" d="M7 61h9v5H1v-1h4v-2h2ZM24 61h9v2h3v2h3v1H24Z"/>
    <path fill="#ffc357" d="M7 61h8v1H7zM24 61h8v1h-8zM2 65h4v1H2zM34 65h4v1h-4z"/>
    <g class="pw-mechanic">
      <!-- Scarf and work shirt -->
      <path fill="#e24227" d="M12 31H1v-3h-8v2h-7v4h9v2h8v2h9Z"/>
      <path fill="#ff9344" d="M-13 32h8v-2h5v2h-4v1h-9Z"/>
      <path d="M8 30h24v3h4v6h6v10H4v3H0v-3h-3V39h3v-4h3v-3h5Z"/>
      <path fill="#e05626" d="M5 34h26v2h3v6h5v4H2v-7h1v-3h2Z"/>
      <path fill="#ffb43d" d="M5 34h5v2H5v3H2v-3h3ZM30 34h2v3h-2Z"/>
      <path style="fill:var(--pw-bib,#12305d)" d="M9 33h4v5h12v-5h4v12H9Z"/><path style="fill:var(--pw-shirt,#2785b5)" d="M9 34h3v6h13v-5h3v8H9Z"/>
      <path fill="#ffdb70" d="M10 39h2v2h-2zM25 39h2v2h-2zM16 45h7v4h-7z"/>
      <path fill="#572435" d="M18 46h3v2h-3z"/>
      <path d="M-2 41h10v9H-2Z"/><path fill="#b46437" d="M0 43h6v5H0Z"/><path fill="#ffbf66" d="M0 43h6v2H0Z"/>
      <!-- Visor, hard hat and headlamp -->
      <path d="M4 16h33v10h-3v5h-4v3H11v-2H6v-4H3Z"/>
      <path fill="#394363" d="M6 19h27v8h-3v3h-4v2H13v-2H9v-3H6Z"/>
      <path fill="#0d152c" d="M5 20h25v7h-3v2H10v-2H5Z"/>
      <path fill="#3ac6da" d="M6 21h21v3h-2v2H10v-2H6Z"/>
      <path fill="#c4ffff" d="M7 21h7v1h-2v2H8v-1H7ZM20 21h4v1h-2v2h-3v-2h1Z"/>
      <path fill="#101b39" d="M13 22h5v1h-2v2h-4v-2h1Z"/>
      <path fill="#b5542a" d="M30 20h5v7h-5Z"/>
      <path d="M0 19v-5h3V9h3V6h4V3h5V1h10v2h5v3h3v3h2v6h3v5H0Z"/>
      <path style="fill:var(--pw-hat,#d35419)" d="M2 18v-2h3v-6h3V7h4V5h6V3h5v2h6v3h2v3h2v5h3v2Z"/>
      <path style="fill:var(--pw-helmet,#ffa51f)" d="M5 15v-5h3V7h4V5h5v9h4V5h5v2h3v3h2v5Z"/>
      <path fill="#fff181" d="M5 13v-3h3V7h4V5h3v2h-3v2h-2v4ZM18 3h4v9h-4ZM2 16h31v1H2Z"/>
      <path d="M11 10h10v9H11Z"/><path fill="#77edfc" d="M13 12h6v5h-6Z"/><path fill="white" d="M13 12h4v3h-4Z"/>
      <!-- Oversized open-end wrench -->
      <path d="M30 51l15-23v-9l6-6h4l-3 9 5 2 5-8 3 4v9l-6 6h-7L37 56h-5Z"/>
      <path style="fill:var(--pw-tool,#6e849b)" d="M33 51l14-22v-9l5-5-2 8 8 4 5-7v8l-5 5h-7L36 54h-2Z"/>
      <path fill="#fff4c6" d="M47 27v-7l5-5-2 7v5ZM52 30h7l4-6v4l-5 4h-7L36 53l-1-2Z"/>
      <path d="M34 39h10v2h2v8h-3v2h-9Z"/><path fill="#b35834" d="M36 41h6v2h2v4h-2v2h-6Z"/>
      <path fill="#ffce70" d="M36 41h6v2h-6Z"/>
    </g>
  </g>
  <g class="pw-sparks"><use href="#pw-star" x="108" y="60"/><use href="#pw-star" x="171" y="53"/>
    <use href="#pw-star" x="99" y="73"/><use href="#pw-star" x="181" y="69"/></g>
  </svg>`;
}
