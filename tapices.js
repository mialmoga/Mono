// Tapices: lo que se ve detrás de la carcasa. Puro SVG hecho aquí mismo, quieto, para que no le pese al teléfono.
// Se carga antes que lo demás para que no parpadee al abrir.
const Tapices = (() => {
  const azar = s => () => { s = s + 0x6D2B79F5 | 0; let x = Math.imul(s ^ s >>> 15, 1 | s); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
  const n = x => +x.toFixed(1), rep = (k, f) => Array.from({ length: k }, (_, i) => f(i)).join(''), TAU = Math.PI * 2;
  const g = (x, y, r, k, q) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(r)}) scale(${k})">${q}</g>`;
  // Repite lo que se sale de la orilla del otro lado, para que el azulejo no se corte
  const suelto = (W, H, x, y, f) => [-W, 0, W].map(a => [-H, 0, H].map(b => x + a > -60 && x + a < W + 60 && y + b > -60 && y + b < H + 60 ? f(x + a, y + b) : '').join('')).join('');
  const D = {
    plano() {
      const l = (p, o, W = 240) => `<path d="${rep(W / p, i => `M${i * p} 0V${W}M0 ${i * p}H${W}`)}" stroke="#cfe6ff" stroke-opacity="${o}"/>`;
      return [240, 240, l(12, .11) + l(60, .26) + `<g fill="none" stroke="#e4f1ff" stroke-opacity=".5" stroke-width="1.4"><path d="M180 128c28 0 42 24 42 52s-16 44-42 44-42-16-42-44 14-52 42-52z"/><rect x="156" y="152" width="48" height="40" rx="5"/><circle cx="164" cy="205" r="5"/><circle cx="180" cy="210" r="5"/><circle cx="196" cy="205" r="5"/><path d="M128 128v96m-4-96h8m-8 96h8M138 116h84m-84-4v8m84-8v8" stroke-opacity=".32"/><path d="M36 60a24 24 0 1 0 48 0 24 24 0 1 0-48 0M60 28v64M28 60h64" stroke-opacity=".3" stroke-dasharray="7 3 2 3"/></g>`];
    },
    lino() {
      const r = azar(5), W = 180; let s = '';
      for (let i = 0; i < W; i += 3) s += `<path d="M0 ${i + .5}H${W}" stroke="${r() < .5 ? '#fff' : '#4d3d2a'}" stroke-opacity="${n(r() * 2) / 10 + .02}" stroke-width="${n(1 + r())}"/><path d="M${i + .5} 0V${W}" stroke="${r() < .5 ? '#fff' : '#4d3d2a'}" stroke-opacity="${n(r() * 2) / 10 + .02}" stroke-width="${n(1 + r())}"/>`;
      s += rep(26, () => { const x = r() * W, y = Math.floor(r() * 60) * 3, v = r() < .5, k = 8 + r() * 22; return `<path d="M${n(x)} ${y}${v ? 'v' : 'h'}${n(k)}" stroke="#5a4830" stroke-opacity=".3" stroke-width="1.6"/>`; }); return [W, W, s];
    },
    marmol() {
      const r = azar(21), W = 800, H = 1500; let s = '<defs><radialGradient id="a"><stop stop-color="#4a4a58" stop-opacity=".55"/><stop offset="1" stop-color="#4a4a58" stop-opacity="0"/></radialGradient><linearGradient id="o" x2="1" y2="1"><stop stop-color="#8a6426"/><stop offset=".35" stop-color="#f6dd94"/><stop offset=".6" stop-color="#b98a3a"/><stop offset="1" stop-color="#ffe9ae"/></linearGradient></defs>';
      s += rep(16, () => `<ellipse cx="${n(r() * W)}" cy="${n(r() * H)}" rx="${n(120 + r() * 200)}" ry="${n(50 + r() * 110)}" fill="url(#a)" transform="rotate(${n(-35 + r() * 20)} 400 750)"/>`);
      const veta = (x, y, a, k, w, c) => { let p = `M${n(x)} ${n(y)}`, hijas = ''; for (let i = 0; i < k; i++) { const b = a + (r() - .5) * 1.5, l = 14 + r() * 40; x += Math.cos(b) * l; y += Math.sin(b) * l; p += `L${n(x)} ${n(y)}`; if (w > .9 && r() < .22) hijas += veta(x, y, a + (r() < .5 ? -1 : 1) * (.5 + r() * .7), 5 + r() * 9, w * .42, c); } return `<path d="${p}" stroke="${c}" stroke-width="${n(w)}"/>` + hijas; };
      s += '<g fill="none" stroke-linejoin="round" stroke-linecap="round">' + `<g stroke-opacity=".3">${rep(9, i => veta(-40, i * 190 - 60 + r() * 60, .35 + r() * .5, 36, 1.3, '#c9c9d8'))}</g>` + rep(7, i => veta(-30, -260 + i * 260 + r() * 60, .55 + r() * .3, 42, 2 + r() * 2, 'url(#o)')) + '</g>'; return [W, H, s, 1];
    },
    olas() {
      const o = (x, y) => rep(4, i => `<circle cx="${x}" cy="${y}" r="${[40, 31, 21, 11][i]}" fill="${i % 2 ? '#1c3f74' : '#14305c'}" stroke="#d9e4ea" stroke-width="${i ? 1.6 : 2.4}" stroke-opacity="${i ? .55 : .8}"/>`);
      return [80, 40, [0, 1, 2, 3, 4].map(f => (f % 2 ? [0, 80] : [40]).map(x => o(x, f * 20)).join('')).join('')];
    },
    madera() {
      const r = azar(9), W = 700, H = 1400, T = 175; let s = '';
      for (let f = 0; f < 8; f++) {
        const y = f * T, c = ['#a56c3c', '#b27845', '#99622f', '#ad7340'][Math.floor(r() * 4)], corte = 120 + r() * 460, nx = r() * W, ny = y + 40 + r() * 95; s += `<g><path d="M0 ${y}H${W}V${y + T}H0z" fill="${c}"/>`;
        for (let i = 1; i < 15; i++) { const y0 = y + i * T / 15; let p = ''; for (let x = -20; x <= W + 20; x += 36) { const d = (y0 - ny) / 34, k = Math.exp(-(((x - nx) / 70) ** 2)) * Math.exp(-d * d / 4) * (d < 0 ? -1 : 1) * 16, v = Math.max(y + 2, Math.min(y + T - 2, y0 + k + Math.sin(x * .011 + f * 2 + i * .25) * 3.4)); p += `${p ? 'L' : 'M'}${x} ${n(v)}`; } s += `<path d="${p}" fill="none" stroke="#5b3413" stroke-opacity="${n(r() * 3) / 10 + .1}" stroke-width="${n(.8 + r() * 1.8)}"/>`; }
        s += rep(3, i => `<ellipse cx="${n(nx)}" cy="${n(ny)}" rx="${[20, 13, 6][i]}" ry="${[11, 7, 3.5][i]}" fill="#5b3413" fill-opacity="${[.18, .3, .55][i]}"/>`) + `<path d="M0 ${y + 1.5}H${W}" stroke="#ffd9a0" stroke-opacity=".28" stroke-width="2"/><path d="M0 ${y + T - 1.5}H${W}M${n(corte)} ${y}v${T}" stroke="#38200c" stroke-opacity=".75" stroke-width="3.4"/>${[-13, 13].map(d => `<circle cx="${n(corte + d)}" cy="${y + 26}" r="3" fill="#38200c" fill-opacity=".6"/><circle cx="${n(corte + d)}" cy="${y + T - 26}" r="3" fill="#38200c" fill-opacity=".6"/>`).join('')}</g>`;
      }
      return [W, H, s, 1];
    },
    noventas() {
      const r = azar(33), W = 300, C = ['#ff4f8b', '#ffd23f', '#6a3df0', '#ffffff', '#ff8a3c'], F = [
        c => `<path d="M-30 6l10-14 10 14 10-14 10 14 10-14 10 14" fill="none" stroke="${c}" stroke-width="5.5" stroke-linejoin="miter"/>`, c => `<path d="M0-19L18 13h-36z" fill="#1c1b45" transform="translate(4 4)"/><path d="M0-19L18 13h-36z" fill="${c}"/>`, c => `<path d="M-30 0c5-16 10-16 15 0s10 16 15 0 10-16 15 0 10 16 15 0" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`,
        c => `<circle r="14" fill="none" stroke="${c}" stroke-width="6.5"/>`, c => `<path d="M-17 7a17 17 0 0 1 34 0z" fill="${c}"/><path d="M-11 13h22" stroke="#1c1b45" stroke-width="3.5"/>`, () => rep(9, i => `<circle cx="${i % 3 * 10 - 10}" cy="${Math.floor(i / 3) * 10 - 10}" r="2.3" fill="#1c1b45"/>`), c => `<path d="M-5-15H5v10h10V5H5v10H-5V5h-10V-5h10z" fill="${c}"/>`];
      let s = ''; for (let i = 0; i < 25; i++) { const x = (i % 5 + .5 + (r() - .5) * .3) * 60, y = (Math.floor(i / 5) + .5 + (r() - .5) * .3) * 60, a = r() * 360, k = .72 + r() * .28, q = F[(i * 3 + Math.floor(i / 5)) % 7](C[(i * 2 + Math.floor(i / 5)) % 5]); s += suelto(W, W, x, y, (u, v) => g(u, v, a, n(k * 10) / 10, q)); } return [W, W, s];
    },
    talavera() {
      const A = '#1f4fa8', B = '#f2b632', petalo = (k, l, a, c, d = 0) => rep(k, i => `<path d="M0 ${-d}C${a} ${-d - l * .35} ${a * .8} ${-d - l * .8} 0 ${-d - l}C${-a * .8} ${-d - l * .8} ${-a} ${-d - l * .35} 0 ${-d}z" fill="${c}" transform="rotate(${360 / k * i})"/>`);
      const esq = [0, 1].map(x => [0, 1].map(y => `<g transform="translate(${x * 120} ${y * 120})"><circle r="37" fill="${A}"/><circle r="31" fill="#f8f4e8"/>${petalo(8, 20, 7, A, 8)}<circle r="8" fill="${B}"/><circle r="3.4" fill="#c0512e"/></g>`).join('')).join('');
      const c = `<g transform="translate(60 60)">${petalo(4, 40, 13, A, 6)}${petalo(4, 27, 6, '#7fb0ea', 9)}<g transform="rotate(45)">${petalo(4, 27, 10, B, 9)}${petalo(4, 15, 4, '#c0512e', 11)}</g><circle r="11" fill="${A}"/><circle r="7" fill="#f8f4e8"/><circle r="3.6" fill="${B}"/></g>`;
      return [120, 120, esq + c + `<path d="M60 0l6 7-6 7-6-7zM60 106l6 7-6 7-6-7zM0 60l7-6 7 6-7 6zM106 60l7-6 7 6-7 6z" fill="#c0512e"/><path d="M0 0H120V120H0z" fill="none" stroke="#cfc6ae" stroke-width="2.4"/>`];
    },
    picado() {
      const C = ['#e6317f', '#f59a1b', '#17a589', '#7d3cc9', '#e23b2e', '#1f86d6'], fondo = '#fff1d6';
      const hoja = (c, k) => { const e = k % 2 ? `<g transform="translate(29 36)">${rep(8, i => `<ellipse cy="-13" rx="3.4" ry="6.5" transform="rotate(${i * 45})"/>`)}<circle r="4"/></g>` : `<path d="M29 20c-13 0-19 9-17 18l5 4v8h24v-8l5-4c2-9-4-18-17-18z"/><g fill="${c}"><circle cx="22.5" cy="35" r="4.4"/><circle cx="35.5" cy="35" r="4.4"/><path d="M29 39l3 5h-6zM23 46h2v4h-2zm5 0h2v4h-2zm5 0h2v4h-2z"/></g>`;
        return `<path d="M0 0H58V62${rep(4, () => 'a7.25 7.25 0 0 1-14.5 0')}z" fill="${c}"/><g fill="${fondo}">${rep(6, i => `<path d="M${6 + i * 9.2} 5l3.4 3.8-3.4 3.8-3.4-3.8z"/>`)}${e}${rep(4, i => `<circle cx="${7.2 + i * 14.5}" cy="61" r="2.6"/>`)}<path d="M4 18l3 4-3 4zM54 18l-3 4 3 4zM4 48l3 4-3 4zM54 48l-3 4 3 4z"/></g>`; };
      const fila = (y, d) => `<path d="M0 ${y}Q180 ${y + 26} 360 ${y}" fill="none" stroke="#8c6a4a" stroke-width="2"/>` + rep(6, i => { const u = (i * 60 + 30) / 360, h = 52 * u * (1 - u); return `<g transform="translate(${i * 60 + 1} ${n(y + h)}) rotate(${n((1 - 2 * u) * 6)} 29 0)">${hoja(C[(i + d) % 6], i + d)}</g>`; });
      return [360, 220, fila(6, 0) + fila(116, 3)];
    },
    atardecer() {
      const r = azar(4), W = 900, H = 1600, cerro = (y, a, c, k) => { let p = `M0 ${H}V${y}`; for (let x = 0; x <= W; x += W / k) p += `L${n(x)} ${n(y - (Math.round(x / W * k) % 2 ? a * (.5 + r() * .6) : r() * a * .2))}`; return `<path d="${p}V${H}z" fill="${c}"/>`; };
      return [W, H, `<defs><linearGradient id="c" x2="0" y2="1"><stop stop-color="#33206b"/><stop offset=".22" stop-color="#8e2f86"/><stop offset=".45" stop-color="#f0567a"/><stop offset=".68" stop-color="#ffa35a"/><stop offset=".8" stop-color="#ffdf8c"/></linearGradient><linearGradient id="s" x2="0" y2="1"><stop stop-color="#fff2a6"/><stop offset=".5" stop-color="#ffb04a"/><stop offset="1" stop-color="#ff4f86"/></linearGradient><mask id="m"><path d="M0 0H900V900H0z" fill="#fff"/>${rep(7, i => `<path d="M0 ${230 + i * 46}h900v${5 + i * 4}H0z" fill="#000"/>`)}</mask></defs><path d="M0 0H900V1600H0z" fill="url(#c)"/>${rep(46, () => `<circle cx="${n(r() * W)}" cy="${n(r() * 330)}" r="${n(1 + r() * 2.2)}" fill="#fff" fill-opacity="${n(r() * 7) / 10 + .2}"/>`)}<circle cx="450" cy="350" r="250" fill="url(#s)" mask="url(#m)"/>${rep(5, i => `<rect x="${n(r() * 700 - 40)}" y="${680 + i * 80}" width="${n(160 + r() * 260)}" height="11" rx="5.5" fill="#ffe3b0" fill-opacity=".45"/>`)}${cerro(1240, 190, '#c0447f', 6)}${cerro(1330, 150, '#7f2f7d', 8)}${cerro(1430, 110, '#45216a', 7)}${[[110, 1390, 1.5], [800, 1420, 1.9], [660, 1500, 1.1]].map(([x, y, k]) => g(x, y, 0, k, '<path d="M-7 90V-50a7 7 0 0 1 14 0V90zM-7 20h-20a9 9 0 0 1-9-9V-14a6 6 0 0 1 12 0V8h17zM7 0h18V-24a6 6 0 0 1 12 0V3a9 9 0 0 1-9 9H7z" fill="#22103f"/>')).join('')}<path d="M0 1545Q450 1490 900 1550V1600H0z" fill="#22103f"/>`, 1];
    },
    dulces() {
      const r = azar(12), W = 280, P = ['#ff7fae', '#6fcdf2', '#ffb84d', '#9b8bf4', '#5fd3a5'], F = [
        c => `<path d="M0 12V44" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle r="18" fill="#fff"/>${rep(6, i => `<path d="M0 0Q${n(Math.cos(i * TAU / 6 + .2) * 11)} ${n(Math.sin(i * TAU / 6 + .2) * 11)} ${n(Math.cos(i * TAU / 6 + .9) * 18)} ${n(Math.sin(i * TAU / 6 + .9) * 18)}A18 18 0 0 1 ${n(Math.cos(i * TAU / 6 + 1.42) * 18)} ${n(Math.sin(i * TAU / 6 + 1.42) * 18)}Q${n(Math.cos(i * TAU / 6 + .72) * 11)} ${n(Math.sin(i * TAU / 6 + .72) * 11)} 0 0z" fill="${c}"/>`)}<path d="M-11-8a13 13 0 0 1 8-6" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/>`,
        c => `<path d="M-13 0l-15-11 3 11-3 11zM13 0l15-11-3 11 3 11z" fill="${c}" fill-opacity=".65"/><ellipse rx="16" ry="12" fill="${c}"/><path d="M-6-11Q2 0-6 11M5-11Q13 0 5 11" stroke="#fff" stroke-width="3.4" fill="none"/>`, c => `<path d="M-15 12c-3-14 5-26 15-26s18 12 15 26z" fill="${c}"/>${rep(7, i => `<circle cx="${[-8, 0, 8, -4, 5, -9, 9][i]}" cy="${[-1, -8, -1, 6, 6, 8, 8][i]}" r="1.5" fill="#fff"/>`)}`,
        c => `<circle r="16" fill="${c}"/><circle r="6" fill="#ffe3ee"/>${rep(8, i => `<path d="M0-13v5" stroke="${['#fff', '#fff48a'][i % 2]}" stroke-width="2.8" stroke-linecap="round" transform="rotate(${i * 45 + 12})"/>`)}`];
      let s = ''; for (let i = 0; i < 16; i++) { const f = Math.floor(i / 4), x = (i % 4 + .5 + (f % 2) * .5) * 70, y = (f + .5) * 70 + (r() - .5) * 12, a = -28 + r() * 56, q = F[(i + f * 2) % 4](P[(i * 2 + f) % 5]); s += suelto(W, W, x, y, (u, v) => g(u, v, a, .92, q)); }
      s += rep(26, i => { const x = r() * W, y = r() * W; return `<path d="M${n(x)} ${n(y)}l${n(Math.cos(i) * 6)} ${n(Math.sin(i) * 6)}" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`; }); return [W, W, s];
    },
    huellas() {
      const W = 240, pata = c => `<g fill="${c}"><path d="M0-2c9 0 16 8 16 15 0 6-6 7-16 5-10 2-16 1-16-5C-16 6-9-2 0-2z"/><ellipse cx="-17" cy="-6" rx="5" ry="7" transform="rotate(-28 -17 -6)"/><ellipse cx="-6.5" cy="-14" rx="5.2" ry="7.6" transform="rotate(-8 -6.5 -14)"/><ellipse cx="6.5" cy="-14" rx="5.2" ry="7.6" transform="rotate(8 6.5 -14)"/><ellipse cx="17" cy="-6" rx="5" ry="7" transform="rotate(28 17 -6)"/></g>`;
      const cara = (c, o, k) => `<g>${[`<circle cx="-13" cy="-15" r="8" fill="${c}"/><circle cx="13" cy="-15" r="8" fill="${c}"/><circle cx="-13" cy="-15" r="4" fill="${o}"/><circle cx="13" cy="-15" r="4" fill="${o}"/>`, `<path d="M-19-6l-1-22 15 11zM19-6l1-22-15 11z" fill="${c}"/>`, `<path d="M-6-18q-3-12-11-13M6-18q3-12 11-13" stroke="${c}" stroke-width="3.4" fill="none"/><circle cx="-18" cy="-31" r="4.4" fill="${o}"/><circle cx="18" cy="-31" r="4.4" fill="${o}"/>`, `<ellipse cx="-9" cy="-27" rx="5.5" ry="14" fill="${c}"/><ellipse cx="9" cy="-27" rx="5.5" ry="14" fill="${c}"/>`][k]}<ellipse rx="22" ry="20" fill="${c}"/><circle cx="-8" cy="-2" r="5.4" fill="#fff"/><circle cx="8" cy="-2" r="5.4" fill="#fff"/><circle cx="-7" cy="-1.4" r="3" fill="#2a2140"/><circle cx="7" cy="-1.4" r="3" fill="#2a2140"/><path d="M-5 8q5 5 10 0" stroke="#2a2140" stroke-width="2.4" stroke-linecap="round" fill="none"/><circle cx="-15" cy="6" r="3" fill="${o}"/><circle cx="15" cy="6" r="3" fill="${o}"/></g>`;
      const L = [[30, 34, -18, 0], [90, 26, 0, 1, '#ff8fb1', '#ffd3df', 0], [150, 36, 14, 0], [210, 28, 0, 1, '#5cb8e6', '#ffe38a', 2], [60, 94, 24, 0], [120, 96, 0, 1, '#8fce5f', '#fff0a8', 1], [180, 92, -12, 0], [240, 98, 0, 1, '#f0914c', '#ffe0b8', 3], [30, 154, 8, 0], [90, 158, 0, 1, '#a78bea', '#ffc6e4', 3], [150, 152, -22, 0], [210, 156, 0, 1, '#5fcfae', '#ffe9a6', 0], [60, 214, -10, 0], [120, 220, 0, 1, '#e9646b', '#ffd0a8', 2], [180, 212, 20, 0], [240, 220, 0, 1, '#f5c02e', '#fff3c0', 1]];
      return [W, W, L.map(([x, y, a, c, p, o, k]) => suelto(W, W, x, y, (u, v) => g(u, v, a, c ? .8 : .78, c ? cara(p, o, k) : pata('#f4a93a')))).join('')];
    }
  };
  // [id, nombre, precio, color de abajo, ¿es claro?, tamaño del azulejo en pantalla]
  const LISTA = [['noche', 'Noche', 0, '#1c1b29'], ['plano', 'Papel milimétrico', 10, '#1f5590'], ['lino', 'Lino', 10, '#bcae99', 1], ['marmol', 'Mármol', 20, '#121218'], ['olas', 'Olas japonesas', 10, '#14305c', 0, 64], ['madera', 'Madera', 20, '#a56c3c', 1],
    ['noventas', 'Noventero', 10, '#22b8b0', 1], ['talavera', 'Talavera', 20, '#f8f4e8', 1, 104], ['picado', 'Papel picado', 20, '#fff1d6', 1, 320], ['atardecer', 'Atardecer', 20, '#22103f'], ['dulces', 'Dulcería', 10, '#ffd6e6', 1, 250], ['huellas', 'Huellitas', 10, '#ffd977', 1, 230]];
  const hechos = {}, ficha = id => LISTA.find(x => x[0] === id) || LISTA[0];
  function dibujo(id) { if (!D[id]) return null; return hechos[id] ??= (() => { const [w, h, s, entero] = D[id](); return { w, h, entero, url: `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"${entero ? ' preserveAspectRatio="xMidYMid slice"' : ''}>${s}</svg>`)}")` }; })(); }
  function vestir(el, id, k = 1) { const f = ficha(id), d = dibujo(f[0]), S = el.style; S.backgroundColor = f[3]; S.backgroundImage = d ? d.url : 'none'; S.backgroundRepeat = 'repeat'; S.backgroundPosition = 'center'; S.backgroundSize = d ? d.entero ? 'cover' : `${(f[5] || d.w) * k}px auto` : ''; }
  const pared = document.createElement('div'); pared.id = 'tapiz'; document.body.prepend(pared); let visto = null;
  function mostrar(id) { const f = ficha(id); if (visto === f[0]) return; visto = f[0]; vestir(pared, visto); document.body.style.background = 'none'; document.documentElement.style.background = f[3]; document.documentElement.classList.toggle('claro', !!f[4]); document.querySelector('meta[name=theme-color]')?.setAttribute('content', f[3]); }
  try { mostrar(JSON.parse(localStorage.getItem('mono-tienda'))?.tapiz); } catch { mostrar(); }

  const puesto = () => ficha(bolsa.tapiz)[0], tiene = id => !ficha(id)[2] || !!bolsa.tapices?.includes(id);
  function mini(id) { const e = document.createElement('i'); e.className = 'minitapiz'; vestir(e, id, 0.42); return e; }
  // compra si hace falta y lo pone; contesta si se pudo
  function poner(id) {
    const [, nombre, precio] = ficha(id);
    if (!tiene(id)) { if (bolsa.monedas < precio) { decir(`Te faltan ${precio - bolsa.monedas} monedas.`); sonar('no'); return false; } bolsa.monedas -= precio; bolsa.tapices = [...(bolsa.tapices || []), id]; sonar('nace'); decir(`Compraste el tapiz ${nombre}.`); } else sonar('mimo');
    bolsa.tapiz = id; guardarBolsa(); mostrar(id); pintar(); return true;
  }
  function restaurar(b) { const de = LISTA.map(x => x[0]); if (Array.isArray(b.tapices)) bolsa.tapices = de.filter(id => bolsa.tapices?.includes(id) || b.tapices.includes(id)); if (de.includes(b.tapiz) && tiene(b.tapiz)) bolsa.tapiz = b.tapiz; mostrar(bolsa.tapiz); }

  // --- La fila del engrane. Uno que no tienes: el primer toque lo enseña, el segundo lo compra ---
  const fila = Object.assign(document.createElement('div'), { id: 'tapices' }), letrero = document.createElement('p'), tira = document.createElement('div'); fila.append(letrero, tira); document.getElementById('tools').append(fila); let probando = null;
  function pintar() {
    if (document.getElementById('tools').hidden) return; const x = tira.scrollLeft, f = ficha(probando || puesto());
    letrero.textContent = probando ? `${f[1]}: tócalo otra vez para comprarlo, $${f[2]}` : `Tapiz: ${f[1]}. Tienes $${bolsa.monedas}`;
    tira.replaceChildren(...LISTA.map(([id, nombre, precio]) => { const b = document.createElement('button'), mio = tiene(id); b.append(mini(id)); b.setAttribute('aria-label', mio ? nombre : `${nombre}, ${precio} monedas`); b.setAttribute('aria-pressed', (probando || puesto()) === id); if (!mio) b.append(Object.assign(document.createElement('span'), { textContent: `$${precio}` }));
      b.onclick = () => { if (mio || probando === id) { const era = probando; probando = null; if (!poner(id)) { probando = era; pintar(); } else lcd(); } else { probando = id; mostrar(id); sonar('mimo'); pintar(); } }; return b; })); tira.scrollLeft = x;
  }
  new MutationObserver(() => { if (document.getElementById('tools').hidden) { if (probando) { probando = null; mostrar(puesto()); } } else pintar(); }).observe(document.getElementById('tools'), { attributes: true, attributeFilter: ['hidden'] });
  return { LISTA, mini, poner, puesto, tiene, mostrar, restaurar };
})();
