/* Ilustrasi bergerak untuk tiap soal. Semua digambar dengan SVG dari bentuk dasar yang sama:
   lingkaran, garis, dan kotak. Warna latar berganti per soal, jadi tidak memberi petunjuk jawaban. */
const Adegan = (() => {
  const T = '#1d1746', P = '#fff', B = '#6ea2ff', M = '#ff93c9', K = '#ffc524';
  const mata = (x, y, r, kelas = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${P}"/><circle class="${kelas}" cx="${x}" cy="${y}" r="${r * .46}" fill="${T}"/>`;
  const DAFTAR = [
    // 1. Waktu tinggal satu jam
    [K, `<circle cx="200" cy="150" r="116" fill="${T}"/><circle cx="200" cy="150" r="102" fill="${P}"/>
      <path d="M200 150V54A96 96 0 0 1 248 67Z" fill="${M}"/>
      <circle cx="200" cy="150" r="88" fill="none" stroke="${T}" stroke-width="12" stroke-dasharray="4 42.08" stroke-dashoffset="2"/>
      <path d="M200 150L230 98" stroke="${T}" stroke-width="13" stroke-linecap="round"/>
      <path class="putar" style="transform-origin:200px 150px" d="M200 150V72" stroke="${T}" stroke-width="7" stroke-linecap="round"/><circle cx="200" cy="150" r="10" fill="${T}"/>`],
    // 2. Rak yang belum jadi
    [B, `<path d="M112 34V272M288 34V272" stroke="${T}" stroke-width="15" stroke-linecap="round"/><path d="M112 108H288" stroke="${T}" stroke-width="13"/>
      <rect x="134" y="50" width="22" height="52" fill="${M}"/><rect x="159" y="38" width="17" height="64" fill="${P}"/><rect x="179" y="56" width="26" height="46" fill="${K}"/><circle cx="252" cy="79" r="23" fill="${P}"/>
      <g class="ayun" style="transform-origin:112px 196px"><path d="M112 196H288" stroke="${T}" stroke-width="13" stroke-linecap="round"/><circle cx="112" cy="196" r="9" fill="${K}"/></g>
      <g class="jatuh"><rect x="306" y="186" width="30" height="12" rx="3" fill="${P}"/><path d="M321 198V226" stroke="${P}" stroke-width="9"/></g>`],
    // 3. Benang kusut yang jadi lurus
    [M, `<path class="gambar" pathLength="1" d="M36 190C60 40 170 40 150 150S40 250 76 120 220 40 196 170 90 240 130 100 260 70 232 168 178 214 214 150 262 150 340 150" fill="none" stroke="${T}" stroke-width="12" stroke-linecap="round"/>
      <g class="muncul"><circle cx="346" cy="150" r="30" fill="${K}"/><path d="M333 150l9 10 17-20" fill="none" stroke="${T}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>`],
    // 4. Lupa nama
    [K, `<path d="M70 300C70 206 330 206 330 300Z" fill="${T}"/><circle cx="200" cy="122" r="88" fill="${P}"/>
      <g class="kedip" style="transform-origin:200px 112px"><circle cx="168" cy="112" r="13" fill="${T}"/><circle cx="232" cy="112" r="13" fill="${T}"/></g><path d="M172 158Q200 146 228 160" fill="none" stroke="${T}" stroke-width="8" stroke-linecap="round"/>
      <g class="ayunkecil" style="transform-origin:200px 236px"><rect x="132" y="236" width="136" height="50" rx="8" fill="${M}"/><text x="200" y="270" text-anchor="middle" font-family="Gabarito,sans-serif" font-weight="800" font-size="27" fill="${T}">Siapa ya?</text></g>`],
    // 5. Kelompok yang menyatu
    [B, [['M200 150H92A108 108 0 0 1 200 42Z', P, -1, -1, 162, 112, T], ['M200 150V42A108 108 0 0 1 308 150Z', K, 1, -1, 238, 112, T], ['M200 150H308A108 108 0 0 1 200 258Z', T, 1, 1, 238, 190, P], ['M200 150V258A108 108 0 0 1 92 150Z', M, -1, 1, 162, 190, T]]
      .map(([d, w, x, y, cx, cy, m]) => `<g class="rapat" style="--x:${x * 22}px;--y:${y * 18}px"><path d="${d}" fill="${w}"/><circle cx="${cx - 11}" cy="${cy}" r="6" fill="${m}"/><circle cx="${cx + 11}" cy="${cy}" r="6" fill="${m}"/></g>`).join('')],
    // 6. Gampang buyar
    [M, `<path d="M200 196C168 174 110 172 66 184V280C110 268 168 270 200 290C232 270 290 268 334 280V184C290 172 232 174 200 196Z" fill="${P}"/><path d="M200 196V290M92 208C120 204 150 206 176 214M92 232C120 228 150 230 176 238M224 214C250 206 280 204 308 208" fill="none" stroke="${T}" stroke-width="6" stroke-linecap="round"/>
      ${mata(156, 112, 42, 'lirik')}${mata(244, 112, 42, 'lirik')}
      <circle class="letup" cx="60" cy="74" r="20" fill="${K}"/><rect class="letup" style="animation-delay:.6s" x="326" y="48" width="38" height="38" rx="7" fill="${T}"/><circle class="letup" style="animation-delay:1.2s" cx="356" cy="140" r="13" fill="${B}"/><rect class="letup" style="animation-delay:1.7s" x="34" y="130" width="24" height="24" rx="5" fill="${T}"/>`],
    // 7. Jalan ke tempat baru
    [K, `<path d="M40 258C190 268 70 150 196 152S214 78 318 84" fill="none" stroke="${T}" stroke-width="50" stroke-linecap="round"/><path class="jalan" d="M40 258C190 268 70 150 196 152S214 78 318 84" fill="none" stroke="${P}" stroke-width="6" stroke-dasharray="18 16"/>
      <circle cx="70" cy="90" r="34" fill="${B}"/><rect x="282" y="186" width="66" height="66" rx="10" fill="${M}"/>
      <g class="lompat"><path d="M318 88C286 50 284 34 284 24A34 34 0 0 1 352 24C352 34 350 50 318 88Z" fill="${M}" stroke="${T}" stroke-width="7"/><circle cx="318" cy="25" r="12" fill="${T}"/></g>`],
    // 8. Skill baru
    [B, `<path d="M66 246A44 44 0 0 0 154 246Z" fill="${T}"/><path d="M246 246A44 44 0 0 0 334 246Z" fill="${T}"/>
      ${[`<circle r="24" fill="${K}"/>`, `<rect x="-22" y="-22" width="44" height="44" rx="8" fill="${P}"/>`, `<circle r="20" fill="${M}"/>`].map((b, i) => `<g>${b}<animateMotion dur="2.4s" begin="${-.8 * i}s" repeatCount="indefinite" path="M110 222C120 -30 280 -30 290 222C290 250 250 190 200 190S110 250 110 222"/></g>`).join('')}`]
  ];
  // Layar nama dan email: tiga pintu yang belum dibuka
  const PINTU = ['', [B, M, K].map((w, i) => `<g class="ketuk" style="transform-origin:${80 + i * 120}px 270px;animation-delay:${i * .35}s"><rect x="${28 + i * 120}" y="52" width="104" height="218" fill="${w}"/><circle cx="${116 + i * 120}" cy="168" r="7" fill="${T}"/><text x="${76 + i * 120}" y="152" text-anchor="middle" font-family="Gabarito,sans-serif" font-weight="800" font-size="74" fill="${T}">?</text></g>`).join('')];
  const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function buat(i, warnaLama) {
    const [warna, isi] = i === 'pintu' ? ['#eef0ff', PINTU[1]] : DAFTAR[i], e = document.createElement('div');
    e.className = 'adegan'; e.setAttribute('aria-hidden', 'true'); e.style.background = warnaLama || warna; e.dataset.warna = warna;
    e.innerHTML = `<div class="adegan-isi" style="background:${warna}"><svg viewBox="0 0 400 300">${isi}</svg></div>`;
    if (tenang) e.querySelector('svg').pauseAnimations();
    return e;
  }
  return { buat };
})();
