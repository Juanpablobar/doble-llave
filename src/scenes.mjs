// Ilustraciones de cada cuarto. Todas usan un lienzo de 480 x 300.
const r = (x, y, w, h, f, rx = 0, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${rx ? ` rx="${rx}"` : ''} ${extra}/>`;
const c = (x, y, rad, f, extra = '') => `<circle cx="${x}" cy="${y}" r="${rad}" fill="${f}" ${extra}/>`;
const p = (d, f, extra = '') => `<path d="${d}" fill="${f}" ${extra}/>`;
const l = (d, s, w = 4, extra = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const range = n => [...Array(n).keys()];

function tranvia() {
  const stars = [[40,40],[96,24],[170,46],[236,20],[300,42],[352,18],[442,52],[404,30]].map(([x, y]) => c(x, y, 2.4, '#d9ccff')).join('');
  const skyline = p('M0 255V150h42v-26h34v40h30v-52h40v36h52v-44h30v60h54v-34h36v-30h44v48h38v-22h32v40h48v89z', '#33206e');
  const wins = range(4).map(i => {
    const x = 158 + i * 60;
    const rider = i === 2
      ? p(`M${x + 9} 172c0-14 6-19 15-19s15 5 15 19z`, '#2a1a5e') + c(x + 24, 145, 9, '#2a1a5e') + r(x + 11, 136, 26, 4, '#2a1a5e', 2) + r(x + 16, 127, 16, 10, '#2a1a5e', 3)
      : '';
    return r(x, 118, 48, 54, '#ffd56b', 7) + rider + l(`M${x + 12} 118v14`, '#c98a2b', 3);
  }).join('');
  const tram = `<g class="mv tram">
    ${l('M240 82L282 44', '#1c1145', 5)}
    ${r(112, 74, 260, 16, '#1c1145', 8)}
    ${r(74, 86, 346, 154, '#fff3dc', 26)}
    ${p('M74 184h346v30a26 26 0 0 1-26 26H100a26 26 0 0 1-26-26z', '#ff7a45')}
    ${r(74, 180, 346, 7, '#1c1145')}
    ${r(96, 114, 46, 120, '#c9562a', 6)}${l('M119 118v112', '#1c1145', 3)}${c(128, 178, 3.5, '#fff3dc')}
    ${wins}
    ${r(236, 196, 104, 26, '#1c1145', 5)}<text x="288" y="214.500" font-family="Rubik,sans-serif" font-weight="700" font-size="15" fill="#ffd56b" text-anchor="middle">RUTA 60</text>
    ${c(404, 208, 9, '#fff3dc')}
    ${[136, 178, 320, 362].map(x => c(x, 244, 14, '#1c1145') + c(x, 244, 5, '#8b7bd0')).join('')}
  </g>`;
  return r(0, 0, 480, 300, '#4a30a0') + stars + c(420, 74, 24, '#f4eaff') + c(410, 68, 20, '#4a30a0') + skyline + l('M0 44H480', '#1c1145', 3)
    + r(0, 255, 480, 45, '#23154f') + p('M412 206L480 182v78z', '#fff3dc', 'opacity=".28"') + tram + r(0, 256, 480, 5, '#8b7bd0') + range(9).map(i => r(14 + i * 56, 266, 28, 8, '#4a30a0', 2)).join('');
}

function bottle(x, base, kind, f) {
  const shine = '#ffffff';
  if (kind === 0) return r(x + 7, base - 46, 10, 12, f) + r(x + 5, base - 51, 14, 7, '#5b3420', 2) + r(x, base - 36, 24, 36, f, 6) + r(x + 4, base - 24, 16, 13, shine, 2, 'opacity=".85"');
  if (kind === 1) return p(`M${x + 8} ${base - 44}h8v14l10 24a5 5 0 0 1-5 6H${x + 3}a5 5 0 0 1-5-6l10-24z`, f) + r(x + 6, base - 50, 12, 7, '#5b3420', 2);
  return c(x + 12, base - 15, 15, f) + r(x + 7, base - 38, 10, 12, f) + r(x + 5, base - 43, 14, 6, '#5b3420', 2) + c(x + 7, base - 20, 3, shine, 'opacity=".8"');
}

function botica() {
  // Siete frascos amarillos en total: es una pista del candado del sitio.
  const Y = '#ffd23f', R = '#ff6f59', A = '#58b7e8', W = '#d8f0e4', V = '#b48be0';
  const shelves = [
    [72, [R, Y, A, W, Y, V, A, R, W]],
    [134, [W, A, Y, V, R, Y, W, Y, A]],
    [196, [V, W, R, Y, A, W, R, Y, V]],
  ];
  const body = shelves.map(([y, cs], s) => cs.map((f, i) => bottle(50 + i * 43, y, (i + s) % 3, f)).join('') + r(34, y, 412, 8, '#7a452a', 2)).join('');
  const cat = `<g class="mv cat">${p('M378 226c-6-26 6-44 24-44s28 16 24 44z', '#17332b')}${c(400, 178, 16, '#17332b')}${p('M386 172l1-17 11 8zM414 172l-1-17-11 8z', '#17332b')}${c(394, 177, 2.6, '#c9f7dc')}${c(406, 177, 2.6, '#c9f7dc')}${l('M426 222c16 0 18-14 12-24', '#17332b', 6)}</g>`;
  const scale = l('M116 226v-46M84 184h64', '#ffe9c9', 5) + l('M84 184l-12 22M84 184l12 22M148 184l-12 22M148 184l12 22', '#ffe9c9', 2) + p('M68 206h32a16 12 0 0 1-32 0zM132 206h32a16 12 0 0 1-32 0z', '#ffe9c9') + r(98, 220, 36, 7, '#ffe9c9', 3);
  const mortar = p('M232 200h52l-7 24a5 5 0 0 1-5 4h-28a5 5 0 0 1-5-4z', '#f2f7f4') + l('M268 198l18-26', '#f2f7f4', 8);
  return r(0, 0, 480, 300, '#0d7a5c') + r(24, 12, 432, 224, '#0a604a', 6) + body + r(0, 226, 480, 74, '#9c5a35') + r(0, 226, 480, 12, '#c57a4b')
    + [20, 172, 324].map(x => r(x, 250, 136, 38, '#7f4627', 5) + c(x + 68, 269, 5, '#ffe9c9')).join('') + scale + mortar + cat;
}

function axolotl(x, y, s, f, cls) {
  return `<g transform="translate(${x} ${y}) scale(${s} ${Math.abs(s)})"><g class="mv ${cls}">
    ${p('M18 6c24-10 50-6 70 8 6 4 4 12-4 12-24 2-48 4-66-2z', f)}
    ${l('M34 20l-4 12M58 22l2 11', f, 6)}
    ${l('M-16-14l-14-12M-20-4l-18-4M-18 6l-16 6M16-14l12-13M21-5l17-6M20 4l14 6', '#e2477a', 6)}
    ${p('M-24-2c0-16 10-22 24-22s24 6 24 22-10 18-24 18S-24 14-24-2z', f)}
    ${c(-12, -6, 3.4, '#0c2b4a')}${c(12, -6, 3.4, '#0c2b4a')}${l('M-7 4q7 6 14 0', '#0c2b4a', 2.6)}
  </g></g>`;
}

function submarino() {
  const rivets = range(16).map(i => { const a = i * Math.PI / 8; return c((210 + Math.cos(a) * 108).toFixed(1), (136 + Math.sin(a) * 108).toFixed(1), 4, '#8a3d10'); }).join('');
  const gauge = (x, y, a) => c(x, y, 24, '#0a4b63') + c(x, y, 18, '#eafcff') + `<g transform="rotate(${a} ${x} ${y})">${l(`M${x} ${y}v-12`, '#e2477a', 3)}</g>` + c(x, y, 3, '#0a4b63');
  return r(0, 0, 480, 300, '#19b3c4') + range(6).map(i => r(i * 96 - 2, 0, 4, 262, '#1398a8')).join('')
    + l('M0 28H70V0M480 34H388V0M30 262V60H0', '#0f7d92', 12) + c(70, 28, 10, '#0a4b63') + c(388, 34, 10, '#0a4b63')
    + c(210, 136, 120, '#e8772e') + rivets + c(210, 136, 94, '#0d5f8f') + p('M124 174c30-16 54 8 86-4s54-10 88 2a94 94 0 0 1-174 2z', '#0a4a73')
    + l('M150 200c-10-22 8-34-2-58M172 214c-8-18 8-26 0-46M272 210c10-20-8-32 2-56', '#3fc98a', 6)
    + c(168, 78, 5, '#7fd6f2') + c(178, 62, 3, '#7fd6f2') + c(256, 176, 4, '#7fd6f2') + c(264, 160, 3, '#7fd6f2')
    + axolotl(192, 112, .92, '#ff9dbb', 'ax1') + axolotl(238, 172, -.72, '#ffd0de', 'ax2')
    + gauge(376, 98, -40) + gauge(434, 98, 60) + gauge(405, 150, 10)
    + r(0, 256, 480, 44, '#0a4b63') + p('M334 256l10-60h118l10 60z', '#0f7d92') + [356, 380, 404].map((x, i) => c(x, 216, 7, ['#ffd23f', '#e2477a', '#eafcff'][i])).join('') + l('M438 236l10-34', '#eafcff', 6) + c(448, 200, 8, '#e2477a')
    + r(20, 226, 60, 30, '#e8772e', 5) + r(20, 238, 60, 5, '#8a3d10') + range(8).map(i => r(14 + i * 60, 272, 34, 6, '#12657f', 3)).join('');
}

function cine() {
  const folds = (x0, n, dir) => range(n).map(i => p(`M${x0 + i * 20 * dir} 0h${20 * dir}v${212 - i * 6}q${-10 * dir} 12 ${-20 * dir} 0z`, i % 2 ? '#c21f45' : '#a3163a')).join('');
  const seats = (y, f, off, n) => range(n).map(i => p(`M${off + i * 62} ${y + 60}v-42a16 16 0 0 1 16-16h20a16 16 0 0 1 16 16v42z`, f)).join('');
  return r(0, 0, 480, 300, '#4c0b22') + r(92, 34, 296, 158, '#fff1d6', 4) + r(92, 34, 296, 158, '#ffd9a0', 4, 'opacity=".45"')
    + c(240, 113, 58, '#4c0b22', 'opacity=".16"') + l('M240 34V192M92 113H388', '#4c0b22', 2, 'opacity=".3"') + `<g class="mv reel"><path d="M240 113V55A58 58 0 0 1 298 113Z" fill="#4c0b22" opacity=".22"/></g>`
    + `<text x="240" y="138" text-anchor="middle" font-family="Rubik,sans-serif" font-weight="800" font-size="72" fill="#4c0b22">3</text>`
    + folds(0, 5, 1) + folds(480, 5, -1) + p('M0 0h480v26q-30 20-60 0-30 20-60 0-30 20-60 0-30 20-60 0-30 20-60 0-30 20-60 0-30 20-60 0-30 20-60 0z', '#d92c53') + r(0, 0, 480, 8, '#ffb545')
    + r(0, 206, 480, 94, '#2f0616')
    + seats(196, '#7d1230', 28, 7) + c(279, 190, 14, '#1a030c') + p('M256 226c0-18 8-24 23-24s23 6 23 24z', '#1a030c') + seats(238, '#a3163a', -4, 8);
}

function boveda() {
  const boxes = (x0, cols) => range(4).map(j => range(cols).map(i => {
    const x = x0 + i * 42, y = 24 + j * 56;
    const open = x0 > 300 && i === 1 && j === 2;
    return r(x, y, 38, 52, open ? '#22304a' : '#ffb86b', 4) + (open ? r(x + 6, y + 30, 26, 16, '#ffe27a', 2) + r(x + 10, y + 22, 18, 9, '#fff3b8', 2) : r(x + 8, y + 9, 22, 9, '#fff0dc', 2) + c(x + 19, y + 34, 4.500, '#8f3a10'));
  }).join('')).join('');
  const bolts = range(12).map(i => { const a = i * Math.PI / 6; return c((226 + Math.cos(a) * 88).toFixed(1), (136 + Math.sin(a) * 88).toFixed(1), 6, '#5c6f92'); }).join('');
  const wheel = range(5).map(i => { const a = i * 2 * Math.PI / 5 - Math.PI / 2, x = (226 + Math.cos(a) * 46).toFixed(1), y = (136 + Math.sin(a) * 46).toFixed(1); return l(`M226 136L${x} ${y}`, '#22304a', 8) + c(x, y, 9, '#ff7a2f'); }).join('');
  return r(0, 0, 480, 300, '#e2622a') + r(8, 14, 88, 236, '#b4461a', 6) + r(364, 14, 108, 236, '#b4461a', 6) + boxes(12, 2) + boxes(374, 2)
    + r(108, 18, 246, 238, '#8f3a10', 10) + c(226, 136, 114, '#22304a') + c(226, 136, 106, '#a9b9d3') + bolts + c(226, 136, 72, '#dbe4f2') + `<g class="mv wheel">${wheel}${c(226, 136, 15, '#22304a')}</g>`
    + r(330, 108, 24, 20, '#5c6f92', 3) + r(330, 150, 24, 20, '#5c6f92', 3)
    + r(0, 252, 480, 48, '#7a2f0d') + p('M40 276h52l-7-18H47zM66 257h50l-7-16H73z', '#ffd23f') + p('M94 276h52l-7-18h-38z', '#ffc21a') + l('M0 252H480', '#ffb86b', 4);
}

function recepcion() {
  const keys = range(10).map(i => { const x = 62 + (i % 5) * 34, y = 62 + Math.floor(i / 5) * 48, f = ['#2b3fe0', '#ff8a3d', '#0d7a5c', '#d92c53', '#19b3c4'][(i * 3) % 5]; return c(x, y, 7, 'none', `stroke="${f}" stroke-width="4"`) + l(`M${x} ${y + 8}v18h6M${x} ${y + 20}h5`, f, 4); }).join('');
  return r(0, 0, 480, 300, '#ffd6c9') + r(40, 34, 178, 118, '#fff7f2', 8) + keys
    + c(322, 62, 32, '#12173d') + c(322, 62, 25, '#fff') + l('M322 62V44M322 62l12 7', '#12173d', 4)
    + p('M396 0h4v36h-4z', '#12173d') + p('M366 66a32 32 0 0 1 64 0z', '#ff8a3d') + p('M372 66L330 250h136L424 66z', '#fff', 'opacity=".35"')
    + r(0, 250, 480, 50, '#b9563e') + range(8).map(i => r(i * 64, 250, 32, 50, '#cf6b51')).join('')
    + p('M226 200c0-34 14-46 38-46s38 12 38 46z', '#0d7a5c') + c(264, 130, 23, '#a8643c') + p('M240 128c-2-26 12-32 26-32s26 10 22 30c-8-12-24-14-34-12-6 4-10 8-14 14z', '#2a1520') + c(257, 132, 2.6, '#2a1520') + c(272, 132, 2.6, '#2a1520') + l('M257 141q8 6 15 0', '#2a1520', 2.6)
    + `<g class="mv wave">${l('M298 176L324 146', '#0d7a5c', 15)}${c(328, 140, 9, '#a8643c')}</g>`
    + r(126, 186, 228, 74, '#2b3fe0', 8) + r(114, 180, 252, 14, '#12173d', 7) + r(146, 208, 188, 34, '#4a5cf0', 6) + c(240, 219, 7, '#fff') + p('M237 222h6l3 13h-12z', '#fff')
    + r(410, 216, 46, 42, '#fff7f2', 6) + l('M433 216c-2-30-22-36-28-52M433 216c0-34 4-50 4-70M433 216c4-26 20-34 26-46', '#0d7a5c', 9)
    + r(28, 214, 70, 44, '#ff8a3d', 10) + r(28, 192, 16, 66, '#e06c20', 8) + r(82, 206, 16, 52, '#e06c20', 8);
}

const art = { tranvia, botica, submarino, cine, boveda, recepcion };
export const scene = (id, alt = '') => `<svg class="scene" viewBox="0 0 480 300" preserveAspectRatio="xMidYMid slice" ${alt ? `role="img" aria-label="${alt}"` : 'aria-hidden="true"'}>${art[id]()}</svg>`;
