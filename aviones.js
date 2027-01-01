// Escuadrón Panza: avioncitos vertical, en 2D, para que quepan muchas balas en cualquier teléfono.
// El Mono dispara solo, se come la comida que le avientan y con la panza llena suelta el eructo.
// Mientras se vuela no se dibuja nada en 3D: el Mono se retrata al empezar y ya.
window.Aviones = (() => {
  const W = 200, DURA = 180, JEFE = 132, TOPE = 500, POR_MONEDA = 10; // unidades de ancho, segundos, cupones por día y cupones por moneda
  const TAU = Math.PI * 2, TINTA = '#2a1b3a', azar = (a = 1, b = 0) => b + Math.random() * (a - b), entre = (v, a, b) => Math.max(a, Math.min(b, v)), una = l => l[Math.floor(Math.random() * l.length)];
  let H = 310, S = 2, lienzo, g, hud, tapa, boton, sprites = {}, fondo, piloto, nubes = [];

  // --- Dibujos: cada uno se pinta una vez, en su color y en blanco (para el destello del golpe) ---
  const lienzoDe = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * S); c.height = Math.ceil(h * S); const x = c.getContext('2d'); x.scale(S, S); x.lineJoin = x.lineCap = 'round'; return [c, x]; };
  function hacer(nombre, w, h, pinta) {
    const [c, x] = lienzoDe(w, h); x.translate(w / 2, h / 2); pinta(x);
    const [b, y] = lienzoDe(w, h); y.drawImage(c, 0, 0, w, h); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#fff'; y.fillRect(0, 0, w, h);
    sprites[nombre] = { c, b, w, h };
  }
  const forma = (x, relleno, linea = 1.5) => { if (relleno) { x.fillStyle = relleno; x.fill(); } if (linea) { x.lineWidth = linea; x.strokeStyle = TINTA; x.stroke(); } };
  const ovalo = (x, cx, cy, rx, ry, c, l = 1.5, giro = 0) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, giro, 0, TAU); forma(x, c, l); };
  const poli = (x, p, c, l = 1.5) => { x.beginPath(); p.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.closePath(); forma(x, c, l); };
  const ojos = (x, cx, cy, sep, r, enojo = 0.6) => { for (const s of [-1, 1]) { ovalo(x, cx + s * sep, cy, r, r * 1.15, '#fff', 1); ovalo(x, cx + s * sep * 0.8, cy + r * 0.3, r * 0.45, r * 0.55, TINTA, 0); x.beginPath(); x.moveTo(cx + s * (sep + r), cy - r * (1 + enojo)); x.lineTo(cx + s * (sep - r), cy - r * 0.5); forma(x, null, 1.6); } };
  const brillito = (x, cx, cy, r) => { x.globalAlpha = 0.55; ovalo(x, cx, cy, r, r * 0.65, '#fff', 0, -0.6); x.globalAlpha = 1; };

  function pintarSprites() {
    sprites = {}; pintarMejoras(); ruta.sprites?.();
    for (const k of [0, 1]) {
      hacer('mosca' + k, 30, 24, x => { x.globalAlpha = 0.75; for (const s of [-1, 1]) ovalo(x, s * 8, k ? 1 : -5, 6.5, 3.6, '#d8f4ff', 1, s * (k ? 0.5 : -0.6)); x.globalAlpha = 1; ovalo(x, 0, 2, 7, 7.5, '#5f7f6a'); x.beginPath(); x.moveTo(-5, 6); x.quadraticCurveTo(0, 8.5, 5, 6); forma(x, null, 1); ojos(x, 0, 0, 3.6, 3.4); });
      hacer('paloma' + k, 40, 30, x => { for (const s of [-1, 1]) poli(x, k ? [[s * 5, -2], [s * 18, 5], [s * 14, 9], [s * 5, 6]] : [[s * 5, 2], [s * 18, -9], [s * 15, -1], [s * 5, 7]], '#7d8aa8'); poli(x, [[-4, -8], [4, -8], [6, -14], [0, -11], [-6, -14]], '#7d8aa8'); ovalo(x, 0, 1, 8, 10, '#a9b4cc'); ovalo(x, 0, 5, 6, 3, '#6fc0a8', 0); ovalo(x, 0, 6.5, 6, 3, '#a688cf', 0); ojos(x, 0, 2, 3.5, 2.8, 0.4); poli(x, [[-2.4, 6], [2.4, 6], [0, 11.5]], '#ffb03a', 1.2); });
      hacer('patrona' + k, 88, 66, x => { x.scale(2.15, 2.15); for (const s of [-1, 1]) poli(x, k ? [[s * 5, -2], [s * 18, 5], [s * 14, 9], [s * 5, 6]] : [[s * 5, 2], [s * 18, -9], [s * 15, -1], [s * 5, 7]], '#5d4a7d', 0.9); ovalo(x, 0, 1, 10, 11, '#9a7fc0', 0.9); ovalo(x, 0, 6, 8, 4, '#f3a7c8', 0); for (let i = -2; i <= 2; i++) ovalo(x, i * 3, 6.5 - Math.abs(i) * 0.7, 1.2, 1.2, '#fff6dc', 0.5); poli(x, [[-5, -9], [-6, -14], [-2.5, -11.5], [0, -15], [2.5, -11.5], [6, -14], [5, -9]], '#ffd23f', 0.9); ojos(x, 0, -1, 3.8, 3, 0.8); poli(x, [[-2.6, 2.5], [2.6, 2.5], [0, 8]], '#ff8a2a', 0.8); });
    }
    [['#ff5d6c', 0], ['#ffb52e', 1], ['#4fb8ff', 2]].forEach(([c, i]) => hacer('globo' + i, 32, 46, x => { x.beginPath(); x.moveTo(0, 10); x.bezierCurveTo(4, 14, -4, 17, 1, 22); forma(x, null, 1); poli(x, [[-2.5, 11], [2.5, 11], [0, 7]], c, 1.2); ovalo(x, 0, -5, 13, 15, c); ojos(x, 0, -4, 5, 3.6, 0.7); x.beginPath(); x.moveTo(-4, 4); x.quadraticCurveTo(0, 1, 4, 4); forma(x, null, 1.3); brillito(x, -6, -14, 3); }));
    hacer('papel', 24, 28, x => { poli(x, [[0, 13], [-11, -12], [0, -6]], '#ffffff', 1.4); poli(x, [[0, 13], [11, -12], [0, -6]], '#cfd8ee', 1.4); poli(x, [[0, 13], [-2.5, -11], [0, -6]], '#ff8f8f', 0.8); });
    hacer('papalote', 40, 46, x => { poli(x, [[0, -21], [17, -3], [0, 21], [-17, -3]], '#ff4f9a'); poli(x, [[0, -21], [17, -3], [0, -3]], '#ffd23f', 0); poli(x, [[0, 21], [-17, -3], [0, -3]], '#35c9c0', 0); x.beginPath(); x.moveTo(-17, -3); x.lineTo(17, -3); x.moveTo(0, -21); x.lineTo(0, 21); forma(x, null, 1); poli(x, [[0, -21], [17, -3], [0, 21], [-17, -3]], null, 1.7); ojos(x, 0, -3, 5, 4, 0.7); x.beginPath(); x.moveTo(-4, 7); x.lineTo(-1.5, 5); x.lineTo(1.5, 7); x.lineTo(4, 5); forma(x, null, 1.4); });
    hacer('mono', 12, 10, x => { for (const s of [-1, 1]) poli(x, [[0, 0], [s * 5, -3.5], [s * 5, 3.5]], '#35c9c0', 1); }); // moñito de la cola del papalote
    // lo que duele: morado y rojo con orilla oscura. Lo que se come trae aro blanco.
    hacer('bala', 11, 11, x => { ovalo(x, 0, 0, 4.4, 4.4, '#c5164a', 1.6); ovalo(x, 0, 0, 2.3, 2.3, '#ff9fb4', 0); });
    hacer('confeti', 11, 11, x => { x.rotate(0.785); x.beginPath(); x.rect(-3.4, -3.4, 6.8, 6.8); forma(x, '#7a22c9', 1.6); x.beginPath(); x.rect(-1.5, -1.5, 3, 3); forma(x, '#dca8ff', 0); });
    const plato = (n, f) => hacer(n, 22, 22, x => { x.globalAlpha = 0.5; ovalo(x, 0, 0, 10.2, 10.2, '#fffbe0', 0); x.globalAlpha = 1; x.beginPath(); x.arc(0, 0, 9.6, 0, TAU); x.lineWidth = 1.3; x.strokeStyle = '#ffffff'; x.stroke(); f(x); });
    plato('taco', x => { x.beginPath(); x.arc(0, 3, 7, Math.PI, 0); x.closePath(); forma(x, '#7cc04a', 1); x.beginPath(); x.arc(0, 4.5, 6.8, Math.PI, 0); x.closePath(); forma(x, '#ffcf5a', 1.2); for (const [a, b, c] of [[-4, -2.6, '#e2402f'], [0, -3.8, '#8a4a2a'], [4, -2.4, '#e2402f']]) ovalo(x, a, b, 1.3, 1.3, c, 0); });
    plato('manzana', x => { ovalo(x, -1.8, 1, 4.6, 5.2, '#ff4545', 1.2); ovalo(x, 1.8, 1, 4.6, 5.2, '#ff4545', 1.2); ovalo(x, 0, 1.2, 4, 4.4, '#ff4545', 0); x.beginPath(); x.moveTo(0, -3); x.lineTo(1, -6.5); forma(x, null, 1.4); ovalo(x, 3.4, -5.2, 2.6, 1.3, '#54b83f', 0.8, -0.4); brillito(x, -3, -1, 1.6); });
    plato('elote', x => { x.rotate(0.5); ovalo(x, 0, -1, 3.8, 6.8, '#ffd84a', 1.2); x.fillStyle = '#e09a1f'; for (let i = -2; i < 3; i++) for (let j = -1; j < 2; j++) x.fillRect(j * 2.1 - 0.4, i * 2.1 - 1.4, 0.8, 0.8); poli(x, [[-4.4, 0], [0, 8], [-1, 3]], '#5fb548', 1); poli(x, [[4.4, 0], [0, 8], [1, 3]], '#5fb548', 1); });
    plato('dona', x => { ovalo(x, 0, 0, 6.8, 6.8, '#e8a860', 1.2); ovalo(x, 0, -0.3, 5.8, 5.6, '#ff86c0', 0); ovalo(x, 0, 0, 2.1, 2.1, '#fff4d6', 1); for (const [a, b, c] of [[-4, -2, '#fff'], [3, -3.6, '#6fe0ff'], [4, 2, '#ffe14d'], [-3, 3, '#6fe0ff']]) ovalo(x, a, b, 0.9, 0.9, c, 0); });
    plato('dulce', x => { for (const s of [-1, 1]) poli(x, [[s * 3, 0], [s * 8, -4], [s * 7, 0], [s * 8, 4]], '#ffd23f', 1); ovalo(x, 0, 0, 4.8, 4.8, '#ff5fa2', 1.2); x.beginPath(); x.arc(0, 0, 2.6, 0.4, 3.6); x.lineWidth = 1.3; x.strokeStyle = '#fff'; x.stroke(); });
    hacer('cupon', 20, 13, x => { x.rotate(-0.12); poli(x, [[-8, -4.5], [8, -4.5], [8, -1.4], [6.6, 0], [8, 1.4], [8, 4.5], [-8, 4.5], [-8, 1.4], [-6.6, 0], [-8, -1.4]], '#ffb347', 1.3); x.setLineDash([1.3, 1.3]); x.beginPath(); x.moveTo(-3.4, -4); x.lineTo(-3.4, 4); x.lineWidth = 0.9; x.strokeStyle = '#a34d12'; x.stroke(); x.setLineDash([]); poli(x, Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 1.4 : 3; return [2 + Math.sin(i * TAU / 10) * r, -Math.cos(i * TAU / 10) * r]; }), '#d8344a', 0); });
    hacer('corcholata', 14, 14, x => { poli(x, Array.from({ length: 28 }, (_, i) => { const r = i % 2 ? 5.2 : 6; return [Math.sin(i * TAU / 28) * r, Math.cos(i * TAU / 28) * r]; }), '#cfd6e4', 1.1); ovalo(x, 0, 0, 4.2, 4.2, '#e23a3a', 0.8); x.fillStyle = '#fff'; x.font = 'bold 5.5px sans-serif'; x.textAlign = 'center'; x.fillText('M', 0, 2); });
    hacer('botella', 18, 36, x => { x.beginPath(); x.moveTo(-2.4, -12); x.lineTo(2.4, -12); x.quadraticCurveTo(2.6, -6, 5.6, -3); x.quadraticCurveTo(7, 0, 5, 5); x.quadraticCurveTo(6.8, 10, 5.6, 15); x.lineTo(-5.6, 15); x.quadraticCurveTo(-6.8, 10, -5, 5); x.quadraticCurveTo(-7, 0, -5.6, -3); x.quadraticCurveTo(-2.6, -6, -2.4, -12); x.closePath(); forma(x, '#6b2c18', 1.5); x.save(); x.clip(); x.fillStyle = '#e23a3a'; x.fillRect(-8, 0.5, 16, 7.5); x.restore(); x.fillStyle = '#fff'; x.font = 'bold 6.5px sans-serif'; x.textAlign = 'center'; x.fillText('M', 0, 6.6); x.beginPath(); x.rect(-3.2, -15, 6.4, 3.4); forma(x, '#e23a3a', 1.2); x.globalAlpha = 0.6; x.fillStyle = '#fff'; x.fillRect(-3.8, -1.6, 1.2, 14); x.globalAlpha = 1; });
    hacer('chile', 20, 20, x => { x.globalAlpha = 0.45; ovalo(x, 0, 0, 9.6, 9.6, '#ffe14d', 0); x.globalAlpha = 1; x.beginPath(); x.moveTo(-3, -5); x.bezierCurveTo(6, -7, 7, 3, -4, 8); x.bezierCurveTo(0, 3, -4, 0, -3, -5); forma(x, '#e8261c', 1.3); x.beginPath(); x.moveTo(0, -5.4); x.quadraticCurveTo(0, -9, 3, -9); x.lineWidth = 2; x.strokeStyle = '#3f9a35'; x.stroke(); brillito(x, 2, -2, 1.5); });
    hacer('corazon', 18, 18, x => { x.beginPath(); x.moveTo(0, 6.5); x.bezierCurveTo(-11, -1, -5, -9, 0, -3.5); x.bezierCurveTo(5, -9, 11, -1, 0, 6.5); forma(x, '#ff4f7b', 1.4); brillito(x, -3.4, -2.6, 1.6); });
    // la piñata: cuerpo, un pico y sus caras
    const PAPEL = ['#ff3f8e', '#ffd23f', '#2fc4b2', '#ff7a2f', '#7a5cff'];
    hacer('pinata', 62, 62, x => { PAPEL.concat('#ff3f8e').forEach((c, i) => { const r = 28 - i * 4.4; x.beginPath(); for (let k = 0; k <= 40; k++) { const a = k / 40 * TAU, q = r + (k % 2 ? 1.6 : -0.6); x[k ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } forma(x, c, i ? 0.6 : 1.8); }); });
    PAPEL.concat('#4fb8ff', '#8fd94a').forEach((c, i) => hacer('pico' + i, 26, 42, x => { poli(x, [[-11, 19], [11, 19], [0, -13]], c, 1.6); x.save(); x.clip(); [0, 1, 2].forEach(j => { x.beginPath(); x.rect(-13, 12 - j * 10, 26, 4); forma(x, PAPEL[(i + j + 2) % 5], 0); }); x.restore(); for (let k = -2; k <= 2; k++) { x.beginPath(); x.moveTo(0, -13); x.quadraticCurveTo(k * 2, -17, k * 2.6, -20 + Math.abs(k)); x.lineWidth = 1.2; x.strokeStyle = PAPEL[(k + 2) % 5]; x.stroke(); } }));
    [0, 1, 2].forEach(k => hacer('cara' + k, 40, 34, x => { ovalo(x, 0, 0, 16, 14, '#fff3dc', 1.4); ojos(x, 0, -3, 6, 4.6, k * 0.45); x.beginPath(); if (k < 2) { x.moveTo(-6, 7 + k); x.quadraticCurveTo(0, 11 - k * 6, 6, 7 + k); forma(x, null, 1.6); } else { x.rect(-6, 4, 12, 5); forma(x, '#fff', 1.3); x.beginPath(); for (let i = -1; i < 2; i++) { x.moveTo(i * 3, 4); x.lineTo(i * 3, 9); } forma(x, null, 0.9); } for (const s of [-1, 1]) ovalo(x, s * 11.5, 4, 2.4, 1.6, '#ff9fb4', 0); }));
    // un disparo por elemento
    const [c1, c2] = Magia.elemento(Juego.s).colores, el = Magia.elemento(Juego.s).id;
    hacer('tiro', 14, 20, x => { const luz = x.createRadialGradient(0, 0, 0, 0, 0, 7); luz.addColorStop(0, c2); luz.addColorStop(0.45, c1 + '99'); luz.addColorStop(1, c1 + '00'); x.fillStyle = luz; x.fillRect(-7, -10, 14, 20);
      if (el === 'rayo') poli(x, [[1, -9], [-3.4, 1], [0, 1], [-1.4, 9], [3.6, -2], [0.4, -2]], c2, 0.8);
      else if (el === 'planta') { ovalo(x, 0, 0, 2.9, 7, c1, 0.9); x.beginPath(); x.moveTo(0, -5); x.lineTo(0, 6); x.lineWidth = 0.8; x.strokeStyle = c2; x.stroke(); }
      else if (el === 'cosmico') poli(x, Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 2.4 : 5.8; return [Math.sin(i * TAU / 10) * r, -Math.cos(i * TAU / 10) * r]; }), c2, 0.8);
      else if (el === 'hielo' || el === 'cristal') { poli(x, [[0, -8], [3.4, -1], [0, 7], [-3.4, -1]], c2, 0.9); poli(x, [[0, -8], [3.4, -1], [0, 7]], c1, 0); }
      else { ovalo(x, 0, 0, 3.2, 6, c1, 0); ovalo(x, 0, -1, 1.8, 4, c2, 0); } });
  }

  // --- Las rutas: el pueblo vive aquí; las demás, en rutas.js ---
  const KIT = { W, TAU, TINTA, azar, entre, una, hacer, forma, ovalo, poli, ojos, brillito, bicho: (...a) => bicho(...a), lanza: (...a) => lanza(...a), comida: (...a) => comida_(...a), echa: (...a) => echa(...a), alMono: (...a) => alMono(...a), bum: (...a) => bum(...a), letra: (...a) => letra(...a), pon: (...a) => pon(...a),
    zona: (V, z) => V.zonas.push({ t: 0, ...z }), ring: (V, x, y, n, v, f, cada = 0, gira = 0) => { for (let i = 0; i < n; i++) cada && i % cada === cada - 1 ? comida_(V, x, y, i / n * TAU + gira, v * 0.85) : lanza(V, x, y, i / n * TAU + gira, v, f); },
    cara: J => J.vida / J.max < 0.4 ? 2 : J.vida / J.max < 0.75 ? 1 : 0, get H() { return H; }, get g() { return g; } };
  const PUEBLO = { id: 'pueblo', nombre: 'El pueblo', musica: 'cielo', chip: ['#8fd96a', '#4f9f45'], mini: ['patrona', '¡LA PALOMA PATRONA!'],
    bichos: { mosca: [2, 8, 60, 1], paloma: [4, 10, 100, 1], globo: [6, 13, 120, 2], papel: [2, 8, 80, 1], papalote: [11, 14, 200, 3], patrona: [85, 24, 1500, 15] },
    color: { mosca: '#d8f4ff', paloma: '#a9b4cc', globo: '#ffb52e', papel: '#ffffff', papalote: '#ff4f9a', patrona: '#9a7fc0' },
    jefe: { cartel: '¡LA PIÑATOTA!', vida: 400, partes: 7, r: 27, y: 76, fin: '¡LA ROMPISTE!', huye: '¡SE FUE A CENAR!', colores: ['#ff3f8e', '#ffd23f', '#2fc4b2', '#7a5cff'],
      mueve: (...a) => jefear(...a), pieza: (J, i) => ['pico' + i, J.x + Math.cos(J.giro + i / 7 * TAU) * 36, J.y + Math.sin(J.giro + i / 7 * TAU) * 36],
      pinta(J) { g.lineWidth = 2.4; g.strokeStyle = '#8a5a2b'; g.beginPath(); g.moveTo(W / 2, -4); g.lineTo(J.x, J.y - 20); g.stroke(); for (let i = 0; i < J.partes; i++) { const a = J.giro + i / 7 * TAU; pon('pico' + i, J.x + Math.cos(a) * 37, J.y + Math.sin(a) * 37, a + Math.PI / 2, 1, J.golpe > 0); } pon('pinata', J.x, J.y, J.giro, 1, J.golpe > 0); pon('cara' + KIT.cara(J), J.x, J.y); } } };
  const RUTAS = [PUEBLO, ...window.Rutas(KIT)], BICHOS = Object.assign({}, ...RUTAS.map(r => r.bichos)), COLOR = Object.assign({}, ...RUTAS.map(r => r.color)), MUEVE = Object.assign({}, ...RUTAS.map(r => r.mueve)), DIBUJA = Object.assign({}, ...RUTAS.map(r => r.dibuja)), MUERE = Object.assign({}, ...RUTAS.map(r => r.muere));
  // lo guardado: hasta dónde has abierto, cuál escogiste y el récord de cada una
  const guardado = () => { const v = bolsa.vuelo ??= {}; v.rec ??= v.mejor ? { pueblo: v.mejor } : {}; v.abre ??= v.gano ? 1 : 0; v.ruta = entre(v.ruta || 0, 0, v.abre); return v; };
  let ruta = PUEBLO;

  // --- El piloto: se retrata en 3D una vez, con todo lo que trae puesto ---
  function retratar(e = Juego.s, talla = 31, bocas = ['smile', 'open', 'sad']) {
    const m = Criaturas.crear(e.semilla, e.tipo, e.genes), alto = vestir(m, e), cuerpo = m.grupo.children[m.grupo.children.length - 1], k = cuerpo.scale.y * alto;
    const E = new THREE.Scene(), a = new THREE.DirectionalLight(0xffffff, 0.75 * Math.PI), antes = render.getSize(new THREE.Vector2()), solo = !!e.muerta || esVolador(e); a.position.set(2, 5, 5);
    E.add(new THREE.AmbientLight(0xffffff, 0.45 * Math.PI), a, m.grupo); m.grupo.rotation.x = 0.14;
    const caja3 = new THREE.Box3().setFromObject(m.grupo), en = caja3.getCenter(new THREE.Vector3()), lado = Math.max(...caja3.getSize(new THREE.Vector3()).toArray().slice(0, 2)) * 1.12;
    const cam = new THREE.OrthographicCamera(-lado / 2, lado / 2, lado / 2, -lado / 2, 0.1, 60); cam.position.set(en.x, en.y, en.z + 20); cam.lookAt(en);
    const u = talla / k, tam = lado * u, px = Math.ceil(tam * S), fotos = {};
    render.setSize(px, px, false); render.setClearColor(0, 0);
    for (const boca of bocas) for (let ala = 0; ala < (solo ? 3 : 1); ala++) {
      for (const b in m.boca) m.boca[b].visible = b === boca;
      m.ojos.forEach(o => o.scale.y = boca === 'sad' ? 0.35 : 1); m.alas.forEach(x => x.g.rotation.y = x.sx * (0.5 + (ala - 1) * 0.65)); m.brazos.forEach(x => x.g.rotation.z = x.base + (solo ? x.base > 0 ? 0.5 : -0.5 : 0));
      render.render(E, cam); const c = document.createElement('canvas'); c.width = c.height = px; c.getContext('2d').drawImage(render.domElement, 0, 0); fotos[boca + ala] = c;
    }
    render.setSize(antes.x, antes.y, false); m.grupo.traverse(o => o.geometry?.dispose());
    return { fotos, tam, dy: (en.y - k / 2) * u, solo };
  }
  function colorCarcasa() {
    const el = window.carcasaEspecial?.(); if (el) return { c: el.colores[0], l: el.colores[1], tipo: 'elemento' };
    const v = n => getComputedStyle($('device')).getPropertyValue(n).trim() || '#ff5d8f';
    return { cromada: { c: '#aab2c6', l: '#ffffff', r: v('--shell'), tipo: material }, negra: { c: '#33333f', l: '#8a8a9c', r: '#ff4a3d', tipo: material }, huevo: { c: '#f4ead0', l: '#ffffff', r: v('--shell'), tipo: material } }[material] || { c: v('--shell'), l: v('--shell-l'), tipo: material };
  }
  function pintarAvion() {
    const K = colorCarcasa(), franja = K.r || '#ffffff', hule = (x, x0, y0, x1, y1) => { const d = x.createLinearGradient(x0, y0, x1, y1); d.addColorStop(0, K.l); d.addColorStop(0.42, K.c); d.addColorStop(1, K.c); return d; };
    hacer('avion', 78, 62, x => { // lo que va detrás del Mono: alas, cola y trompa
      for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * 7, 0); x.lineTo(s * 33, 5); x.quadraticCurveTo(s * 39, 10, s * 33, 15); x.lineTo(s * 7, 15); x.closePath(); forma(x, hule(x, 0, 0, 0, 15), 1.8); x.save(); x.clip(); x.beginPath(); x.rect(s * 27 - 2, 0, 4, 20); forma(x, franja, 0); if (K.tipo === 'huevo') for (const [a, b, r] of [[16, 5, 3], [22, 12, 2.4], [33, 7, 2.6]]) ovalo(x, s * a, b, r, r * 0.8, K.r, 0); x.restore(); }
      x.beginPath(); x.moveTo(-9, 14); x.lineTo(-7, -17); x.quadraticCurveTo(0, -25, 7, -17); x.lineTo(9, 14); x.closePath(); forma(x, hule(x, -9, 0, 9, 0), 1.8); ovalo(x, 0, -21, 3.6, 3, franja === '#ffffff' ? '#ffd23f' : franja, 1.4); });
    hacer('cabina', 40, 34, x => { // lo que va delante: la orilla de la cabina y la colita
      for (const s of [-1, 1]) poli(x, [[s * 3, 8], [s * 13, 12], [s * 12, 16], [s * 2, 15]], K.c, 1.6);
      x.beginPath(); x.moveTo(-12.5, -6); x.quadraticCurveTo(0, 1.5, 12.5, -6); x.quadraticCurveTo(12, 9, 3.5, 15.5); x.lineTo(-3.5, 15.5); x.quadraticCurveTo(-12, 9, -12.5, -6); x.closePath(); forma(x, hule(x, -8, -6, 8, 14), 1.8);
      x.beginPath(); x.moveTo(-10.5, -2.6); x.quadraticCurveTo(0, 4.4, 10.5, -2.6); x.lineWidth = 1.6; x.strokeStyle = franja; x.stroke(); if (K.tipo === 'huevo') ovalo(x, 4, 7, 2.6, 2, K.r, 0); });
  }

  // --- El pueblo desde el cielo: una sola tira que se repite sin que se note ---
  const TIRA = 760, camino = y => 100 + 34 * Math.sin(y / TIRA * TAU) + 13 * Math.sin(y / TIRA * TAU * 2 + 1);
  function pintarFondo() {
    const [c, x] = lienzoDe(W, TIRA), hora = $('lcd').dataset.hora; let sem = 77; const r = (a = 1, b = 0) => { sem = (Math.imul(sem, 1103515245) + 12345) >>> 0; return b + (sem >>> 8) / 16777216 * (a - b); };
    const dos = (y, alto, f) => { for (const d of [0, -TIRA, TIRA]) if (y + d > -alto && y + d < TIRA + alto) { x.save(); x.translate(0, y + d); f(); x.restore(); } };
    if (ruta.fondo) { ruta.fondo(x, r, dos, TIRA); return acabarFondo(c, x, ruta.propia ? '' : hora, null); }
    x.fillStyle = '#8fc66a'; x.fillRect(0, 0, W, TIRA);
    for (let i = 0; i < 90; i++) { const y = r(TIRA), a = r(W), b = r(26, 8), k = r(); dos(y, 30, () => ovalo(x, a, 0, b, b * 0.6, k < 0.5 ? '#9ad074' : '#84bc60', 0)); }
    // parcelas del huerto
    for (const [a, y, giro, col] of [[158, 640, 0.08, '#6b4a2f'], [36, 330, -0.06, '#7a5535']]) dos(y, 60, () => { x.translate(a, 0); x.rotate(giro); x.beginPath(); x.rect(-32, -28, 64, 56); forma(x, col, 0); for (let j = 0; j < 6; j++) for (let i = 0; i < 8; i++) ovalo(x, -27 + i * 7.7, -23 + j * 9.2, 2.6, 2.4, j % 3 === 0 ? '#ff9f3a' : j % 3 === 1 ? '#4fa83e' : '#e2503a', 0); });
    // río con piedras y puente
    dos(500, 40, () => { for (const [g_, col] of [[17, '#dcca8e'], [14, '#4fb3e0'], [8, '#74cbef']]) { x.beginPath(); for (let i = 0; i <= 20; i++) x.lineTo(i * 10, Math.sin(i * 0.55) * 9 - g_); for (let i = 20; i >= 0; i--) x.lineTo(i * 10, Math.sin(i * 0.55) * 9 + g_); forma(x, col, 0); } for (let i = 0; i < 9; i++) ovalo(x, r(W), r(16, -16), 2.6, 1.8, '#b9b6c4', 0); });
    // el camino
    for (const [ancho, col] of [[29, '#c9a86c'], [25, '#e5cd96']]) { x.beginPath(); for (let y = -20; y <= TIRA + 20; y += 8) x.lineTo(camino(y), y); x.lineWidth = ancho; x.strokeStyle = col; x.stroke(); }
    for (let i = 0; i < 130; i++) { const y = r(TIRA); ovalo(x, camino(y) + r(10, -10), y, r(1.6, 0.6), 0.8, '#cfb277', 0); }
    dos(500, 40, () => { x.translate(camino(500), 0); x.beginPath(); x.rect(-17, -24, 34, 48); forma(x, '#a8713c', 1.2); for (let i = -20; i < 24; i += 6) { x.beginPath(); x.moveTo(-17, i); x.lineTo(17, i); x.lineWidth = 0.9; x.strokeStyle = '#7d4f26'; x.stroke(); } for (const s of [-1, 1]) { x.beginPath(); x.rect(s * 17 - 1.6, -25, 3.2, 50); forma(x, '#c98d50', 0.9); } });
    // la placita con su kiosco
    dos(150, 60, () => { x.translate(camino(150), 0); ovalo(x, 0, 0, 40, 38, '#d9b98a', 0); ovalo(x, 0, 0, 36, 34, '#efd9ae', 0); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; ovalo(x, Math.cos(a) * 29, Math.sin(a) * 27, 4, 4, '#58a845', 0); ovalo(x, Math.cos(a) * 29 - 1, Math.sin(a) * 27 - 1, 1.5, 1.5, '#ff6f91', 0); } x.globalAlpha = 0.25; ovalo(x, 4, 6, 17, 17, '#000', 0); x.globalAlpha = 1; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.39, b = a + TAU / 8; poli(x, [[0, 0], [Math.cos(a) * 17, Math.sin(a) * 17], [Math.cos(b) * 17, Math.sin(b) * 17]], i % 2 ? '#fff6e0' : '#e8523f', 0.7); } ovalo(x, 0, 0, 2.6, 2.6, '#ffd23f', 0.8); });
    // casas: techos de teja, azoteas con tinaco y la tienda
    const casa = (a, y, w, h, giro, col, clase) => dos(y, 50, () => { x.translate(a, 0); x.rotate(giro); x.globalAlpha = 0.24; x.fillStyle = '#1b2a10'; x.fillRect(-w / 2 + 5, -h / 2 + 6, w, h); x.globalAlpha = 1;
      if (clase === 'azotea') { x.beginPath(); x.rect(-w / 2, -h / 2, w, h); forma(x, col, 1.3); x.beginPath(); x.rect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6); forma(x, '#d9d2c6', 0.6); ovalo(x, w / 2 - 9, -h / 2 + 9, 4.8, 4.8, '#33343d', 1); ovalo(x, w / 2 - 10, -h / 2 + 8, 2, 2, '#666a78', 0); x.beginPath(); x.moveTo(-w / 2 + 5, 2); x.lineTo(w / 2 - 6, 5); x.lineWidth = 0.6; x.strokeStyle = '#555'; x.stroke(); ['#ff6f91', '#ffffff', '#4fb8ff', '#ffd23f'].forEach((k, i) => { x.fillStyle = k; x.fillRect(-w / 2 + 7 + i * 6.4, 2.6 + i * 0.5, 4.6, 6); }); }
      else if (clase === 'ocso') { x.beginPath(); x.rect(-w / 2, -h / 2, w, h); forma(x, '#e9e4da', 1.3); x.fillStyle = '#e8432e'; x.fillRect(-w / 2 + 1, h / 2 - 12, w - 2, 5.5); x.fillStyle = '#ffc21f'; x.fillRect(-w / 2 + 1, h / 2 - 6.5, w - 2, 5.5); x.font = 'bold 11px sans-serif'; x.textAlign = 'center'; x.fillStyle = '#d8301f'; x.fillText('OCSO', 0, 1); x.beginPath(); x.rect(w / 2 - 13, -h / 2 + 4, 8, 6); forma(x, '#aeb4c4', 0.8); }
      else { x.beginPath(); x.rect(-w / 2, -h / 2, w, h / 2); forma(x, col, 0); x.save(); x.beginPath(); x.rect(-w / 2, 0, w, h / 2); forma(x, col, 0); x.fillStyle = 'rgba(40,10,30,.22)'; x.fill(); x.restore(); x.lineWidth = 0.6; x.strokeStyle = 'rgba(40,10,30,.3)'; for (let i = -w / 2 + 4; i < w / 2; i += 4) { x.beginPath(); x.moveTo(i, -h / 2); x.lineTo(i, h / 2); x.stroke(); } x.beginPath(); x.rect(-w / 2, -h / 2, w, h); forma(x, null, 1.3); x.beginPath(); x.moveTo(-w / 2, 0); x.lineTo(w / 2, 0); x.lineWidth = 2; x.strokeStyle = '#fff0d0'; x.stroke(); x.beginPath(); x.rect(w / 4 - 3, -h / 4 - 3, 6, 6); forma(x, '#8d6a5c', 1); } });
    const CASAS = [[32, 60, 42, 36, 0.1, '#e8674a'], [172, 40, 36, 32, -0.12, '#4f9fd8'], [178, 128, 34, 40, 0.05, '#c9a06a', 'azotea'], [24, 168, 34, 34, -0.08, '#f0a93a'], [170, 232, 42, 34, 0.12, '#e8674a'], [50, 252, 36, 34, 0.05, '#9a6fd0'], [172, 330, 44, 34, 0, '#fff', 'ocso'], [26, 420, 36, 38, 0.07, '#e58fb0', 'azotea'], [170, 424, 38, 34, -0.1, '#f0a93a'], [168, 560, 40, 34, 0.06, '#e8674a'], [30, 574, 38, 34, -0.1, '#4fb89a'], [32, 690, 40, 36, 0.05, '#4f9fd8']];
    CASAS.forEach(k => casa(...k));
    // árboles, en los huecos
    for (let i = 0, van = 0; i < 400 && van < 62; i++) { const a = r(W + 6, -6), y = r(TIRA), R = r(11, 6); if (Math.abs(a - camino(y)) < 19 + R || Math.abs(y - 150) < 46 && Math.abs(a - camino(150)) < 50 || Math.abs(y - 500) < 30 || [[158, 640], [36, 330]].some(p => Math.abs(a - p[0]) < 38 + R && Math.abs(y - p[1]) < 32 + R) || CASAS.some(k => Math.abs(a - k[0]) < k[2] / 2 + R && Math.abs(y - k[1]) < k[3] / 2 + R)) continue; van++; const flor = r() < 0.16; dos(y, 20, () => { x.globalAlpha = 0.24; ovalo(x, a + 3, 4, R, R * 0.9, '#1b2a10', 0); x.globalAlpha = 1; ovalo(x, a, 0, R, R * 0.95, flor ? '#c86fb8' : '#3f8f45', 1.1); ovalo(x, a - R * 0.2, -R * 0.22, R * 0.68, R * 0.62, flor ? '#e58fd6' : '#57ab50', 0); ovalo(x, a - R * 0.32, -R * 0.38, R * 0.32, R * 0.28, flor ? '#f7b8ea' : '#7cc864', 0); }); }
    acabarFondo(c, x, hora, (foco) => { CASAS.forEach(k => foco(k[0], k[1] + k[3] / 2, 24)); for (let y = 30; y < TIRA; y += 95) foco(camino(y) + 17, y, 20); }, dos);
  }
  function acabarFondo(c, x, hora, luces, dos) {
    if (hora === 'noche' || hora === 'tarde') { x.globalCompositeOperation = 'multiply'; x.fillStyle = hora === 'noche' ? '#5a63a8' : '#ffd0a4'; x.fillRect(0, 0, W, TIRA); x.globalCompositeOperation = 'source-over';
      if (hora === 'noche' && luces) { x.globalCompositeOperation = 'lighter'; const foco = (a, y, R) => dos(y, 40, () => { const d = x.createRadialGradient(a, 0, 0, a, 0, R); d.addColorStop(0, 'rgba(255,205,110,.55)'); d.addColorStop(1, 'rgba(255,170,60,0)'); x.fillStyle = d; x.fillRect(a - R, -R, R * 2, R * 2); }); luces(foco); x.globalCompositeOperation = 'source-over'; } }
    else if (hora) { x.globalAlpha = 0.1; x.fillStyle = '#cfeaff'; x.fillRect(0, 0, W, TIRA); x.globalAlpha = 1; } // un velo de aire, para que las balas resalten
    fondo = c;
    const [cn, an] = ruta.nube || ['#fff', 0.62]; hacer('nube', 90, 44, x => { x.globalAlpha = hora === 'noche' ? 0.28 : an; x.fillStyle = !hora ? cn : hora === 'noche' ? '#aab4e8' : hora === 'tarde' ? '#ffe6d6' : '#fff'; x.beginPath(); for (const [a, b, R] of [[-24, 4, 13], [-8, -4, 17], [12, -2, 15], [28, 5, 11], [0, 7, 14]]) { x.moveTo(a + R, b); x.arc(a, b, R, 0, TAU); } x.fill(); });
    nubes = Array.from({ length: 4 }, (_, i) => ({ x: azar(W), y: i * 110 - 60, k: azar(1.25, 0.7) }));
  }

  // --- Cómo dispara cada elemento: [cadencia, daño, velocidad, lo que tiene de especial] ---
  const TIROS = { fuego: [0.17, 1.25, 250, 'ancho'], agua: [0.15, 1, 260, 'onda'], rayo: [0.13, 0.9, 380, 'recto'], hielo: [0.16, 1, 250, 'frena'], planta: [0.17, 0.95, 210, 'busca'], sombra: [0.24, 1.15, 220, 'pasa'], cosmico: [0.16, 1.05, 250, 'gira'], cristal: [0.16, 1, 270, 'rebota'] };
  // de cada bicho: vida, radio, puntos y cupones
  const COMIDAS = ['taco', 'manzana', 'elote', 'dona', 'dulce'];

  const nuevo = () => { const s = Juego.s, f = k => entre((s[k] || 0) / 25, 0, 1), vidas = 5 + (s.defensa >= 15 ? 1 : 0); return {
    fase: 'vuela', t: 0, x: W / 2, y: H * 0.78, vx: 0, vy: 0, vidas, max: vidas, panza: 0, inmune: 2, boca: 0, tiro: 0, nivel: 1, puntos: 0, cupones: 0, corcholatas: 0, racha: 0, rachaT: 0, angel: s.muerta && Espectros.nivel(s) === 4,
    fuerza: 1 + f('fuerza') * 0.15, rapidez: 1 + f('velocidad') * 0.15, balas: [], tiros: [], bichos: [], cosas: [], fx: [], letras: [], zonas: [], m: {}, eligio: 0, escoltaT: 0, regalos: [], cola: Combo.puedeLlegar('monocola') && Math.random() < 0.45 ? azar(118, 14) : 0, botella: null, onda: null, tiembla: 0, prox: 2.2, ola: 0, bolsaOlas: [], jefe: null, rueda: 0, chile: 14, lento: 0, dato: TIROS[Magia.elemento(s).id] || TIROS.fuego }; };

  // --- Oleadas ---
  const bicho = (V, tipo, x, y, mas = {}) => { const [vida, r, puntos, cup] = BICHOS[tipo], b = { tipo, x, y, x0: x, y0: y, t: 0, vida: vida * (1 + V.t / 200), r, puntos, cup, max: vida * (1 + V.t / 200), dispara: azar(2.2, 0.8), golpe: 0, frio: 0, color: Math.floor(azar(3)), ...mas }; V.bichos.push(b); return b; };
  PUEBLO.olas = {
    moscas: V => { const lado = una([-1, 1]), n = 5 + Math.floor(V.t / 45); for (let i = 0; i < n; i++) bicho(V, 'mosca', W / 2 + lado * 50, -14 - i * 19, { fase: 0, lado }); return 3.6; },
    uve: V => { const cx = azar(140, 60); for (let i = -2; i <= 2; i++) bicho(V, 'mosca', cx + i * 21, -14 - Math.abs(i) * 14, { recto: true }); return 3.2; },
    cable: V => { const filas = V.t > 70 ? 2 : 1, grupo = { x: 0, y: 0, d: una([-1, 1]), t: 0 }; for (let j = 0; j < filas; j++) for (let i = 0; i < 5; i++) bicho(V, 'paloma', 40 + i * 30, -16 - j * 27, { grupo, i }); V.cable = grupo; return 6.5; },
    globos: V => { for (let i = 0; i < 3 + (V.t > 60 ? 1 : 0); i++) bicho(V, 'globo', 28 + i * 46 + azar(8, -8), -22 - azar(50)); return 4; },
    papeles: V => { for (let i = 0; i < 4 + (V.t > 80 ? 2 : 0); i++) bicho(V, 'papel', azar(180, 20), -20 - i * 34); return 3.6; },
    papalotes: V => { const n = V.t > 75 ? 2 : 1; for (let i = 0; i < n; i++) bicho(V, 'papalote', n > 1 ? 60 + i * 80 : azar(140, 60), -26, { fase: i * 3 }); return 5; }
  };
  function olear(V, dt) {
    if (V.t > JEFE) { if (!V.jefe && !V.bichos.length || V.t > JEFE + 4 && !V.jefe) entraJefe(V); return; }
    if (!V.patrona && V.t > 66) { if (V.bichos.length) return; V.patrona = true; bicho(V, ruta.mini[0], W / 2, -36, { mini: true }); cartel(V, ruta.mini[1]); SONIDOS.critico(); V.prox = 3; return; }
    if (V.bichos.some(b => b.mini)) return;
    if (!V.bichos.length && V.prox > 1.3) V.prox = 1.3;
    if ((V.prox -= dt) > 0 && (V.bichos.length || V.prox > 0.8)) return;
    if (!V.bolsaOlas.length) V.bolsaOlas = Object.keys(ruta.olas).filter(k => V.t > 18 || !['papalotes', 'papeles', 'barcos', 'satelites', 'grullas'].includes(k)).sort(() => Math.random() - 0.5);
    V.prox = ruta.olas[V.bolsaOlas.pop()](V) * (1 - V.t / 480);
  }
  const lanza = (V, x, y, a, v, forma_ = 'bala') => { if (V.balas.length < 170) V.balas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, f: forma_, g: azar(TAU) }); };
  const comida_ = (V, x, y, a, v, cual) => { if (V.balas.length < 190) V.balas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, come: cual || una(COMIDAS), g: 0 }); };
  const alMono = (V, b) => Math.atan2(V.y - b.y, V.x - b.x);
  const echa = (V, b, a, v, gusto = 0.42) => Math.random() < gusto ? comida_(V, b.x, b.y, a, v * 0.8) : lanza(V, b.x, b.y, a, v);

  function mueveBicho(V, b, dt) {
    if (b.frio > 0) { b.frio -= dt; dt *= 0.55; } b.t += dt; b.golpe -= dt; b.dispara -= dt; const v = 62 + V.t * 0.12, listo = b.dispara < 0 && b.y > 4 && b.y < H * 0.6;
    if (b.tipo === 'mosca') { b.y += (b.recto ? 46 : 40) * dt; if (!b.recto) b.x = W / 2 + b.lado * Math.cos(b.y * 0.028) * 66; else b.x = b.x0 + Math.sin(b.t * 2.4) * 10; if (listo) { b.dispara = azar(4.5, 2.4); echa(V, b, Math.PI / 2 + azar(0.3, -0.3), v, 0.55); } }
    if (b.tipo === 'paloma') { const G = b.grupo; if (G.t !== V.t) { G.t = V.t; G.x += G.d * (13 + V.t * 0.05) * dt; if (Math.abs(G.x) > 30) { G.d *= -1; G.x = Math.sign(G.x) * 30; G.y += 11; } G.baja = Math.min(1, (G.baja || 0) + dt * 0.8); } b.x = b.x0 + G.x; b.y = b.y0 + 62 * G.baja + G.y; if (G.y > 130) b.y += b.t * 0; if (listo) { b.dispara = azar(4.4, 1.8); echa(V, b, Math.PI / 2, v); } }
    if (b.tipo === 'globo') { b.y += 23 * dt; b.x = b.x0 + Math.sin(b.t * 1.3 + b.x0) * 9; }
    if (b.tipo === 'papel') { if (b.y < 34) { b.y += 34 * dt; b.a = Math.PI / 2; } else { if (!b.va) { b.va = true; b.a = alMono(V, b); nota(900, 500, 0.08, 0, 'triangle'); } b.x += Math.cos(b.a) * 128 * dt; b.y += Math.sin(b.a) * 128 * dt; } }
    if (b.tipo === 'papalote') { b.y = Math.min(58 + b.fase * 8, b.y + 40 * dt) + (b.t > 9 ? 60 * dt * (b.t - 9) : 0); if (b.t > 9) b.y += 0; b.x = b.x0 + Math.sin(b.t * 0.9 + b.fase) * 34; if (listo) { b.dispara = 2; const a = alMono(V, b); for (const d of [-0.34, 0, 0.34]) echa(V, b, a + d, v, 0.3); } }
    if (b.tipo === 'patrona') { b.y += (60 - b.y) * Math.min(1, dt * 1.6); b.x = W / 2 + Math.sin(b.t * 0.8) * 52; if (b.dispara < 0 && b.t > 1) { b.n = (b.n || 0) + 1; b.dispara = b.n % 4 ? 0.85 : 1.7; if (b.n % 4) { for (let i = -2; i <= 2; i++) echa(V, b, Math.PI / 2 + i * 0.3, v, 0.36); } else for (let i = 0; i < 14; i++) lanza(V, b.x, b.y, i / 14 * TAU, 52); } }
    MUEVE[b.tipo]?.(V, b, dt, listo, v);
    if (!b.mini && b.y > H + 34 || b.x < -50 || b.x > W + 50) b.fuera = true;
  }

  // --- La piñata ---
  function entraJefe(V) { const D = ruta.jefe; V.jefe = { D, x: W / 2, y: -70, t: 0, vida: D.vida, max: D.vida, partes: D.partes, giro: 0, golpe: 0, plan: 0, cuando: 2.2, r: D.r }; V.balas = V.balas.filter(b => b.come); cartel(V, D.cartel); SONIDOS.critico(); }
  function cuadroJefe(V, dt) {
    const J = V.jefe, furia = J.vida / J.max < 0.4; J.t += dt; J.golpe -= dt; J.giro += dt * (furia ? 1.5 : 0.7);
    if (J.muere) { J.muere += dt; J.x += azar(3, -3); if (Math.random() < 0.4) bum(V, J.x + azar(34, -34), J.y + azar(34, -34), una(J.D.colores), 6); if (J.muere > 1.5) revienta(V); return; }
    J.D.mueve(V, J, dt, furia, furia ? 78 : 64);
  }
  function jefear(V, J, dt, furia) {
    const B = { x: J.x, y: J.y };
    const mece = Math.sin(J.t * (furia ? 1.25 : 0.85)); J.x = W / 2 + mece * (J.t > 2 ? 56 : 0); J.y += (76 - Math.abs(mece) * 14 - J.y) * Math.min(1, dt * 2);
    if ((J.cuando -= dt) > 0) return; const v = furia ? 78 : 64;
    if (J.plan === 0) { J.n = (J.n || 0) + 1; for (let i = 0; i < J.partes; i++) { const a = J.giro + i / 7 * TAU; lanza(V, J.x + Math.cos(a) * 40, J.y + Math.sin(a) * 40, a, v * 0.8, 'confeti'); } J.cuando = 0.34; if (J.n > 9) { J.n = 0; J.plan = 1; J.cuando = 1.1; } } // remolino de confeti
    else if (J.plan === 1) { J.n = (J.n || 0) + 1; for (let i = 0; i < 4; i++) (Math.random() < 0.62 ? comida_ : lanza)(V, azar(W - 12, 12), -8, Math.PI / 2 + azar(0.16, -0.16), azar(84, 52)); J.cuando = 0.4; if (J.n > 6) { J.n = 0; J.plan = 2; J.cuando = 0.9; } } // se le salen los dulces
    else { J.n = (J.n || 0) + 1; const a = alMono(V, B), n = furia ? 3 : 2; for (let i = -n; i <= n; i++) lanza(V, J.x, J.y + 16, a + i * 0.2, v * 1.12); comida_(V, J.x, J.y + 16, a + azar(0.5, -0.5), 55); J.cuando = furia ? 0.75 : 1; if (J.n > 3) { J.n = 0; J.plan = 0; J.cuando = 1; } } // abanicos
  }
  const toca = (J, x, y, m) => J.D.toca ? J.D.toca(J, x, y, m) : Math.hypot(J.x - x, J.y - y) < J.r + m;
  function pegaJefe(V, d) {
    const J = V.jefe; if (J.muere || J.y < 10) return; J.vida -= d; if (J.golpe < -0.16) J.golpe = 0.05; const quedan = Math.max(0, Math.ceil(J.vida / J.max * J.D.partes));
    while (J.partes > quedan) { J.partes--; const [n, px, py] = J.D.pieza(J, J.partes); V.fx.push({ cae: n, x: px, y: py, vx: (px - J.x) * 1.6, vy: -70, g: 0, t: 0, dura: 1.6 }); suelta(V, J.x, J.y, 4); if (J.partes === 2 || J.partes === J.D.partes - 3) V.cosas.push(cosa(J.x, J.y, 'corazon')); V.tiembla = 0.25; nota(300, 90, 0.2); if (J.partes === 1) cartel(V, '¡YA CASI!'); }
    if (J.vida <= 0) { J.muere = 0.01; V.balas = []; V.zonas = []; V.bichos.forEach(b => { b.fuera = true; bum(V, b.x, b.y, COLOR[b.tipo], 6); }); V.lento = 0.6; SONIDOS.critico(); }
  }
  function revienta(V) { const J = V.jefe; for (let i = 0; i < 6; i++) bum(V, J.x + azar(30, -30), J.y + azar(30, -30), una(J.D.colores), 14); suelta(V, J.x, J.y, 40); for (let i = 0; i < 16; i++) comida_(V, J.x, J.y, azar(TAU), azar(80, 30)); V.puntos += 3000 + V.vidas * 500; V.tiembla = 0.6; V.gano = true; V.jefe = null; V.acaba = 4.2; SONIDOS.gana(); cartel(V, J.D.fin); if (ruta.id === 'mar' && Combo.dar('tacopastor')) { V.regalos.push('Un Taco'); letra(V, J.x, J.y, '¡Un taco!', '#ffe14d'); } }

  // --- Mejoras: tres veces por vuelo escoges una de tres ---
  const MEJORAS = { // [nombre, qué hace, dibujo, cuántas veces]
    chanclas: ['Chanclas', 'Buscan solitas a los malos', 'chancla', 2], escudo: ['Tortilla', 'Aguanta un golpe y regresa', 'tortilla', 1], lados: ['Triple tiro', 'También dispara a los lados', 'tiro', 1],
    iman: ['Imán', 'Cupones y comida vienen a ti', 'iman', 1], escolta: ['Escolta', 'Un Monito vuela contigo', 'monito', 1], salsa: ['Salsa macha', 'Tus tiros pegan más', 'salsita', 2],
    cafe: ['Cafecito', 'Disparas más rápido', 'cafe', 2], tripa: ['Tripa grande', 'Eructo más fuerte y no pesas', 'taco', 1], corazon: ['Corazonsote', 'Un corazón más y te curas', 'corazon', 2], hipo: ['Hipo', 'Mini eructos solitos', 'burbujita', 1] };
  function pintarMejoras() {
    hacer('chancla', 16, 26, x => { ovalo(x, 0, 0, 5.4, 10.6, '#35b0ff', 1.5); ovalo(x, 0, 0, 3.6, 8.4, '#8fd8ff', 0); x.beginPath(); x.moveTo(-5, 1); x.quadraticCurveTo(0, -4, 0, -6); x.quadraticCurveTo(0, -4, 5, 1); x.lineWidth = 2.6; x.strokeStyle = '#ff5d8f'; x.stroke(); });
    hacer('tortilla', 54, 54, x => { x.globalAlpha = 0.42; ovalo(x, 0, 0, 24, 24, '#ffe2a0', 0); x.globalAlpha = 0.95; x.beginPath(); x.arc(0, 0, 24, 0, TAU); x.lineWidth = 3; x.strokeStyle = '#f0b84a'; x.stroke(); x.globalAlpha = 0.5; for (const [a, b, r] of [[-11, -9, 4], [9, -13, 3], [13, 7, 4], [-6, 14, 3.4]]) ovalo(x, a, b, r, r * 0.7, '#b9772a', 0); });
    hacer('iman', 26, 26, x => { x.beginPath(); x.moveTo(-7, 9); x.lineTo(-7, -1); x.arc(0, -1, 7, Math.PI, 0); x.lineTo(7, 9); x.lineWidth = 8.4; x.lineCap = 'butt'; x.strokeStyle = TINTA; x.stroke(); x.lineWidth = 5.4; x.strokeStyle = '#ff4545'; x.stroke(); x.fillStyle = '#fff'; x.fillRect(-9.7, 5, 5.4, 4); x.fillRect(4.3, 5, 5.4, 4); });
    hacer('salsita', 24, 28, x => { poli(x, [[-3, -12], [3, -12], [3.6, -5], [7, 0], [7, 12], [-7, 12], [-7, 0], [-3.6, -5]], '#d8301f', 1.5); x.fillStyle = '#ffe9b0'; x.fillRect(-6, 1.5, 12, 7); poli(x, [[-3.4, -13], [3.4, -13], [3.4, -9.4], [-3.4, -9.4]], '#3f9a35', 1.2); ovalo(x, 0, 5, 2, 2.6, '#d8301f', 0); });
    hacer('cafe', 28, 28, x => { ovalo(x, 9, 3, 4.6, 4.6, null, 2.4); poli(x, [[-9, -4], [9, -4], [7, 11], [-7, 11]], '#fff4e0', 1.5); ovalo(x, 0, -4, 9, 3, '#6b3f22', 1.4); for (const s of [-3, 3]) { x.beginPath(); x.moveTo(s, -7); x.quadraticCurveTo(s + 2.4, -9.6, s, -12); x.lineWidth = 1.3; x.strokeStyle = '#fff'; x.stroke(); } });
    hacer('burbujita', 26, 26, x => { ovalo(x, 0, 0, 9.4, 9.4, '#c8f59a', 1.5); ovalo(x, 0, 0, 5.4, 5.4, '#8fdc5a', 0); brillito(x, -4, -4, 2.4); });
    hacer('monito', 30, 28, x => { for (const s of [-1, 1]) { ovalo(x, s * 10, 0, 4.4, 4.4, '#8a5a3a', 1.4); ovalo(x, s * 10, 0, 2.2, 2.2, '#ffd9b0', 0); } ovalo(x, 0, 0, 9.6, 9, '#8a5a3a', 1.5); ovalo(x, 0, 2, 7, 5.6, '#ffd9b0', 0); for (const s of [-1, 1]) ovalo(x, s * 3, 0, 1.4, 1.8, TINTA, 0); x.beginPath(); x.arc(0, 2.6, 2.6, 0.2, Math.PI - 0.2); x.lineWidth = 1.2; x.strokeStyle = TINTA; x.stroke(); });
  }
  function ofrecer(V) {
    const l = Object.keys(MEJORAS).filter(k => (V.m[k] || 0) < MEJORAS[k][3]).sort(() => Math.random() - 0.5).slice(0, 3); V.elige = l; V.eligio++; nota(660, 990, 0.14, 0, 'triangle'); nota(990, 1320, 0.18, 0.12, 'triangle'); boton.disabled = true;
    const caja_ = el('div', 'vmejoras'); for (const k of l) { const [n, d, s] = MEJORAS[k], b = btn('', () => escoger(k), 'vmejora'), c = el('canvas', '', '', b), q = sprites[s], f = Math.min(56 / q.w, 56 / q.h); c.width = c.height = 64; c.getContext('2d').drawImage(q.c, 32 - q.w * f / 2, 32 - q.h * f / 2, q.w * f, q.h * f); const t_ = el('span', '', '', b); el('b', '', n + (V.m[k] ? ' x2' : ''), t_); el('small', '', d, t_); caja_.append(b); }
    tapa.hidden = false; tapa.dataset.suave = 1; tapa.replaceChildren(el('h2', '', 'Escoge una mejora'), caja_);
  }
  function escoger(k) {
    const V = vuelo; if (!V?.elige?.includes(k)) return; V.elige = null; V.m[k] = (V.m[k] || 0) + 1; tapa.hidden = true; delete tapa.dataset.suave; boton.disabled = false; antes = 0; V.inmune = Math.max(V.inmune, 1.4); sonar('mimo');
    if (k === 'corazon') { V.max++; V.vidas = Math.min(V.max, V.vidas + 3); } if (k === 'escudo') V.escudo = 1; if (k === 'salsa') V.fuerza *= 1.22;
    if (k === 'escolta') { const otros = Juego.presentes.filter(e => e !== Juego.s && e.nacida && !e.muerta), e = otros.length ? una(otros) : { ...salvaje.nuevo(Math.floor(azar(9e5))), edad: 150 }; try { V.amigo = retratar(e, 17, ['smile']); } catch { V.amigo = null; } }
  }
  function ayudas(V, dt) { // lo que hacen las mejoras en cada cuadro
    const m = V.m, blanco = (x, y) => { let mejor = null, d0 = 999; for (const b of V.bichos) { const d = Math.hypot(b.x - x, b.y - y); if (b.y > 0 && d < d0) { d0 = d; mejor = b; } } return mejor || (V.jefe && !V.jefe.muere ? V.jefe : null); };
    if (m.chanclas && (V.chT = (V.chT ?? 0) - dt) < 0 && blanco(V.x, V.y)) { V.chT = 1.25; for (let i = 0; i < m.chanclas; i++) V.tiros.push({ x: V.x + (i ? 14 : -14), y: V.y, vx: (i ? 1 : -1) * 90, vy: 30, d: 3.4 * V.fuerza, don: 'chancla', t: 0, pasa: 0 }); nota(240, 420, 0.06, 0, 'triangle'); }
    for (const z of V.tiros) if (z.don === 'chancla') { const b = blanco(z.x, z.y); if (b && z.t > 0.12) { const d = Math.hypot(b.x - z.x, b.y - z.y) || 1, q = Math.min(1, dt * 7); z.vx += ((b.x - z.x) / d * 235 - z.vx) * q; z.vy += ((b.y - z.y) / d * 235 - z.vy) * q; } if (z.t > 3) z.fuera = true; }
    if (m.escudo && !V.escudo && (V.escT -= dt) < 0) { V.escudo = 1; nota(500, 900, 0.12, 0, 'triangle'); }
    if (m.escolta) { V.ax = (V.ax ?? V.x) + (V.x + (V.x > W / 2 ? -34 : 34) - (V.ax ?? V.x)) * Math.min(1, dt * 4); V.ay = (V.ay ?? V.y) + (V.y + 8 - (V.ay ?? V.y)) * Math.min(1, dt * 5); if ((V.escoltaT -= dt) < 0 && !V.gano) { V.escoltaT = 0.34; V.tiros.push({ x: V.ax, y: V.ay - 12, vx: 0, vy: -240, d: 1 * V.fuerza, don: 'amigo', t: 0, pasa: 0 }); } }
    if (m.hipo && (V.hipoT = (V.hipoT ?? 5) - dt) < 0 && V.balas.some(b => !b.come && Math.hypot(b.x - V.x, b.y - V.y) < 46)) { V.hipoT = 7; V.hipo = 0.4; nota(420, 760, 0.09); for (const b of V.balas) if (!b.come && Math.hypot(b.x - V.x, b.y - V.y) < 62) { b.fuera = true; bum(V, b.x, b.y, '#b8f08a', 1); } letra(V, V.x, V.y - 26, '¡Hip!', '#c8f59a'); } V.hipo = (V.hipo || 0) - dt;
  }
  function pintarAyudas(V, tt) {
    if (V.m.escolta && V.ax !== undefined) { const P = V.amigo, y = V.ay + Math.sin(tt * 4) * 2; if (P) { const f = P.fotos['smile' + (P.solo ? Math.floor(tt * 12) % 3 : 0)]; g.drawImage(f, V.ax - P.tam / 2, y - P.tam / 2 - P.dy, P.tam, P.tam); } else pon('monito', V.ax, y, 0, 0.8); if (!P?.solo) { g.globalAlpha = 0.6; ovalo(g, V.ax, y - 11, 9 * Math.abs(Math.sin(tt * 29)) + 2, 1.3, '#fff', 0); g.globalAlpha = 1; } }
    if (V.escudo) pon('tortilla', V.x, V.y, tt * 0.8, 1 + Math.sin(tt * 4) * 0.03); if (V.hipo > 0) { g.globalAlpha = V.hipo * 2; g.lineWidth = 5; g.strokeStyle = '#8fdc5a'; g.beginPath(); g.arc(V.x, V.y, 62 * (1 - V.hipo * 1.6), 0, TAU); g.stroke(); g.globalAlpha = 1; }
  }

  // --- Cositas ---
  const cosa = (x, y, tipo) => ({ x, y, tipo, vx: azar(46, -46), vy: azar(-20, -70), t: 0 });
  const cobrar = n => { const da = entre(TOPE - hoyVan(), 0, n); if (da) { bolsa.cupDia = { f: hoy(), n: hoyVan() + da }; bolsa.cupones = (bolsa.cupones || 0) + da; } return da; }; // los da cualquier maquinita, con el mismo tope del día
  const hoyVan = () => bolsa.cupDia?.f === hoy() ? bolsa.cupDia.n : 0;
  const suelta = (V, x, y, n) => { for (let i = 0; i < n; i++) V.cosas.push(cosa(x, y, 'premio')); };
  const bum = (V, x, y, c, n) => { for (let i = 0; i < n && V.fx.length < 130; i++) { const a = azar(TAU), v = azar(90, 20); V.fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c, r: azar(3.2, 1.2), t: 0, dura: azar(0.55, 0.25) }); } };
  const letra = (V, x, y, texto, c = '#fff') => { if (V.letras.length < 14) V.letras.push({ x: entre(x, 24, W - 24), y, texto, c, t: 0 }); };
  function cartel(V, texto) { const d = Object.assign(document.createElement('div'), { className: 'vcartel', textContent: texto }); $('lcd').append(d); setTimeout(() => d.remove(), 1700); }
  function agarra(V, c) {
    if (c.tipo === 'premio') {
      if (hoyVan() < TOPE) { bolsa.cupDia = { f: hoy(), n: hoyVan() + 1 }; bolsa.cupones = (bolsa.cupones || 0) + 1; V.cupones++; V.puntos += 10; nota(1250 + V.cupones % 6 * 70, 1700, 0.045, 0, 'triangle'); if (hoyVan() === TOPE) cartel(V, '¡CUPONES COMPLETOS!'); }
      else { V.corcholatas++; V.puntos += 50; nota(2100, 1500, 0.05, 0, 'triangle'); }
    } else if (c.tipo === 'chile') { if (V.nivel < 4) { V.nivel++; letra(V, V.x, V.y - 24, '¡PICOSO!', '#ff8a5c'); } else { V.puntos += 300; letra(V, V.x, V.y - 24, '+300', '#ffe14d'); } sonar('mimo'); }
    else { V.vidas = Math.min(V.max, V.vidas + 1); letra(V, V.x, V.y - 24, '+1', '#ff8fb0'); sonar('mimo'); }
  }
  function mata(V, b) {
    b.fuera = true; V.racha++; V.rachaT = 2.2; const por = 1 + Math.min(4, Math.floor(V.racha / 8)); V.puntos += b.puntos * por; if (V.racha % 8 === 0 && por > 1) letra(V, b.x, b.y - 10, `x${por}`, '#ffe14d');
    bum(V, b.x, b.y, COLOR[b.tipo], b.mini ? 34 : 8); MUERE[b.tipo]?.(V, b); suelta(V, b.x, b.y, b.cup); nota(b.tipo === 'globo' ? 900 : 420, 110, 0.09, 0, 'triangle');
    if (b.tipo === 'globo') { for (let i = 0; i < 7; i++) (i % 3 ? lanza : comida_)(V, b.x, b.y, i / 7 * TAU + 0.2, 50); }
    if (b.mini) { V.zonas = []; V.cosas.push(cosa(b.x, b.y, 'corazon'), cosa(b.x, b.y, 'chile')); V.tiembla = 0.4; V.balas = V.balas.filter(z => z.come); SONIDOS.gana(); }
  }
  function eructar() {
    const V = vuelo; if (!V || V.fase !== 'vuela' || V.pausa || V.elige) return; if (V.panza < 30) { letra(V, V.x, V.y - 24, 'Falta panza', '#ffffff'); return nota(200, 160, 0.06); }
    const p = V.panza; V.onda = { x: V.x, y: V.y - 8, r: 6, p, k: V.m.tripa ? 1.5 : 1, dados: new Set() }; V.panza = 0; V.inmune = Math.max(V.inmune, 0.7); V.boca = 0.7; V.tiembla = 0.12 + p / 260; cartel(V, p > 99 ? '¡¡ERUUUCTO!!' : '¡ERUCTO!'); ruge(p);
  }
  // un eructo de verdad: grave y con trinado
  function ruge(p, tono = 1) { if (mudo || !audio) return; const o = audio.createOscillator(), l = audio.createOscillator(), a = audio.createGain(), v = audio.createGain(), f = audio.createBiquadFilter(), t0 = audio.currentTime, d = 0.35 + p / 170; o.type = 'sawtooth'; o.frequency.setValueAtTime(95 * tono, t0); o.frequency.linearRampToValueAtTime(150 * tono, t0 + d * 0.3); o.frequency.linearRampToValueAtTime(62 * tono, t0 + d); l.type = 'square'; l.frequency.setValueAtTime(34, t0); l.frequency.linearRampToValueAtTime(19, t0 + d); a.gain.value = 0.5; f.type = 'lowpass'; f.frequency.value = 620; f.Q.value = 5; v.gain.setValueAtTime(0.001, t0); v.gain.linearRampToValueAtTime(0.26, t0 + 0.04); v.gain.setValueAtTime(0.24, t0 + d * 0.7); v.gain.linearRampToValueAtTime(0.001, t0 + d); const m = audio.createGain(); m.gain.value = 0.5; l.connect(a).connect(m.gain); o.connect(f).connect(m).connect(v).connect(audio.destination); o.start(t0); l.start(t0); o.stop(t0 + d); l.stop(t0 + d); }
  function duele(V) {
    if (V.inmune > 0 || V.gano) return; if (V.escudo) { V.escudo = 0; V.escT = 16; V.inmune = 1.1; bum(V, V.x, V.y, '#f0b84a', 14); return nota(700, 200, 0.18, 0, 'triangle'); } V.vidas--; V.inmune = 1.8; V.triste = 0.9; V.racha = 0; V.tiembla = 0.3; if (V.nivel > 1 && V.vidas % 2 === 0) V.nivel--; SONIDOS.golpe(); bum(V, V.x, V.y, '#ffffff', 10); navigator.vibrate?.(60);
    if (V.vidas > 0) return;
    if (V.angel) { V.angel = false; V.vidas = 3; V.inmune = 3; V.balas = V.balas.filter(b => b.come); cartel(V, '¡ÁNGEL GUARDIÁN!'); return sonar('nace'); }
    V.cae = 0.01; V.acaba = 1.7; SONIDOS.falla();
  }

  // --- Un cuadro del juego ---
  function avanzar(V, dt) {
    V.t += dt; V.inmune -= dt; V.boca -= dt; V.triste = (V.triste || 0) - dt; V.tiembla -= dt; if ((V.rachaT -= dt) < 0) V.racha = 0;
    // el Mono: entre más lleno, más pesado
    const gordo = V.panza >= 100, peso = 1 - entre((V.panza - 55) / 100, 0, 0.36) * (V.m.tripa ? 0.3 : 1), vel = 138 * V.rapidez * peso; let jx = palanca.rx || 0, jy = palanca.ry || 0;
    if (!jx && !jy) { jx = (teclas.ArrowRight ? 1 : 0) - (teclas.ArrowLeft ? 1 : 0); jy = (teclas.ArrowDown ? 1 : 0) - (teclas.ArrowUp ? 1 : 0); const l = Math.hypot(jx, jy); if (l > 1) { jx /= l; jy /= l; } }
    if (V.cae) { V.cae += dt; V.y += 70 * V.cae * dt; jx = jy = 0; if (Math.random() < 0.5) V.fx.push({ x: V.x, y: V.y, vx: azar(12, -12), vy: -30, c: '#4a4458', r: azar(5, 3), t: 0, dura: 0.7 }); }
    const f = Math.min(1, dt * (gordo ? 7 : 14)); V.vx += (jx * vel - V.vx) * f; V.vy += (jy * vel - V.vy) * f; V.x = entre(V.x + V.vx * dt, 14, W - 14); if (!V.cae) V.y = entre(V.y + V.vy * dt, 34, H - 26);
    const radio = 4.2 + entre(V.panza - 40, 0, 60) * 0.055;
    // dispara solo
    if (!V.cae && (V.tiro -= dt) <= 0 && !(V.gano && !V.jefe)) {
      const [cada, dano, vt, don] = V.dato, n = V.nivel; V.tiro = cada * 0.84 ** (V.m.cafe || 0); if (V.m.lados) for (const s of [-1, 1]) V.tiros.push({ x: V.x + s * 10, y: V.y - 8, vx: s * vt * 0.42, vy: -vt * 0.9, d: dano * V.fuerza * 0.6, don: 'recto', t: 0, pasa: 0 }); const base = don === 'ancho' ? 0.09 : 0.055;
      for (let i = 0; i < n; i++) { const k = i - (n - 1) / 2; V.tiros.push({ x: V.x + k * 7, y: V.y - 19, vx: Math.sin(k * base * 2) * vt, vy: -vt, d: dano * V.fuerza * (n > 2 ? 0.8 : 1) * (n > 3 ? 0.88 : 1), don, x0: V.x + k * 7, t: 0, pasa: don === 'pasa' ? 2 : don === 'rebota' ? 1 : 0 }); }
    }
    if (!V.cae) ayudas(V, dt);
    if (V.cola && V.t > V.cola && !V.jefe) { V.cola = 0; const s = una([-1, 1]); V.botella = { x: s > 0 ? -16 : W + 16, y0: H * azar(0.6, 0.36), s, t: 0 }; cartel(V, '¡UNA MONO-COLA!'); nota(1320, 1760, 0.12, 0, 'triangle'); }
    if (V.botella) { const B = V.botella; B.t += dt; B.x += B.s * 40 * dt; B.y = B.y0 + Math.sin(B.t * 2.6) * 14; if (Math.hypot(B.x - V.x, B.y - V.y) < 19 && !V.cae) { V.botella = null; if (Combo.dar('monocola')) { V.regalos.push('Una MoNo-Cola'); cartel(V, '¡MONO-COLA!'); sonar('nace'); bum(V, V.x, V.y, '#e23a3a', 12); } } else if (B.x < -22 || B.x > W + 22) V.botella = null; }
    for (const z of V.tiros) {
      z.t += dt; if (z.don === 'busca') { let m = null, dm = 80; for (const b of V.bichos) { const d = Math.hypot(b.x - z.x, b.y - z.y); if (d < dm && b.y < z.y) { dm = d; m = b; } } if (m) z.vx += Math.sign(m.x - z.x) * 420 * dt; z.vx = entre(z.vx, -130, 130); }
      z.x += z.vx * dt + (z.don === 'onda' ? Math.cos(z.t * 16) * 60 * dt : 0); z.y += z.vy * dt; if (z.y < -12 || z.y > H + 20 || z.x < -10 || z.x > W + 10) z.fuera = true;
      for (const b of V.bichos) if (!z.fuera && !b.fuera && b.y > -8 && Math.abs(b.x - z.x) < b.r + 3 && Math.abs(b.y - z.y) < b.r + 4 && z.ya !== b) { b.vida -= z.d; if (b.golpe < -0.12) b.golpe = 0.05; if (z.don === 'frena') b.frio = 1; if (z.pasa-- > 0) { z.ya = b; if (z.don === 'rebota') z.vx = una([-1, 1]) * 120; } else z.fuera = true; if (b.vida <= 0) mata(V, b); }
      if (!z.fuera && V.jefe && toca(V.jefe, z.x, z.y, 6)) { z.fuera = true; pegaJefe(V, z.d); if (Math.random() < 0.3) bum(V, z.x, z.y, '#ffe9a8', 1); }
    }
    if (!V.cae && !V.gano && !V.fin) { if (!V.jefe && (V.eligio === 0 && V.t > 24 || V.eligio === 1 && V.patrona && !V.bichos.some(b => b.mini) && V.t > 68 || V.eligio === 2 && V.t > 112) && !V.zonas.length) return ofrecer(V); olear(V, dt); }
    for (const b of V.bichos) { mueveBicho(V, b, dt); if (!b.fuera && Math.hypot(b.x - V.x, b.y - V.y) < b.r * 0.8 + radio && !V.cae) duele(V); }
    if (V.jefe) { cuadroJefe(V, dt); if (V.jefe && !V.jefe.muere && toca(V.jefe, V.x, V.y, 3 + radio)) duele(V); }
    for (const z of V.zonas) { z.t += dt; if (z.t < z.aviso + z.dura) z.sigue?.(z); if (z.t > z.aviso && !z.sono) { z.sono = true; if (z.dura) { V.tiembla = 0.2; nota(180, 60, 0.3, 0, 'sawtooth'); } } if (z.dura && z.t > z.aviso + 0.08 && z.t < z.aviso + z.dura * 0.88 && Math.abs(V.x - z.x) < z.w / 2 + radio - 1.5 && V.y > (z.y0 || 0) && !V.cae) duele(V); if (z.t > z.aviso + z.dura) z.fuera = true; }
    // el eructo barre
    if (V.onda) { const O = V.onda; O.r += 430 * dt; for (const b of V.balas) if (!b.come && Math.hypot(b.x - O.x, b.y - O.y) < O.r) { b.fuera = true; V.puntos += 10; bum(V, b.x, b.y, '#b8f08a', 1); } for (const b of V.bichos) if (!O.dados.has(b) && Math.hypot(b.x - O.x, b.y - O.y) < O.r + b.r) { O.dados.add(b); b.vida -= (4 + O.p * 0.22) * O.k; b.golpe = 0.1; if (b.vida <= 0) mata(V, b); } if (V.jefe && !O.dados.has(V.jefe) && Math.hypot(V.jefe.x - O.x, V.jefe.y - O.y) < O.r + 20) { O.dados.add(V.jefe); pegaJefe(V, (6 + O.p * 0.34) * O.k); } if (O.r > 330) V.onda = null; }
    for (const b of V.balas) {
      const dx = V.x - b.x, dy = V.y - b.y, d = Math.hypot(dx, dy); if (b.come && !V.cae && d < (V.m.iman ? 62 : 34) + V.panza * 0.05) { V.boca = Math.max(V.boca, 0.12); b.vx += dx / d * 520 * dt; b.vy += dy / d * 520 * dt; }
      b.x += b.vx * dt; b.y += b.vy * dt; b.g += dt * 4; if (b.y > H + 12 || b.y < -40 || b.x < -14 || b.x > W + 14) b.fuera = true;
      if (V.cae || b.fuera) continue;
      if (b.come && d < 13) { b.fuera = true; const antes = V.panza; V.panza = Math.min(130, V.panza + 9); V.puntos += 20; V.boca = 0.22; nota(260 + V.panza * 3, 520 + V.panza * 3, 0.07, 0, 'triangle'); if (antes < 100 && V.panza >= 100) { letra(V, V.x, V.y - 26, '¡GORDITO!', '#ffd23f'); nota(200, 90, 0.3); } }
      else if (!b.come && d < radio + 2.6) { b.fuera = true; duele(V); }
    }
    if ((V.chile -= dt) < 0 && !V.jefe && !V.gano) { V.chile = 24; V.cosas.push({ x: azar(160, 40), y: -10, tipo: 'chile', vx: 0, vy: 30, t: 1 }); }
    for (const c of V.cosas) { c.t += dt; c.vx *= 1 - dt * 1.6; c.vy = Math.min(c.vy + 130 * dt, c.tipo === 'premio' ? 52 : 34); const dx = V.x - c.x, dy = V.y - c.y, d = Math.hypot(dx, dy) || 1; if (!V.cae && c.t > 0.35 && (d < (V.m.iman ? 105 : 44) || V.gano)) { c.x += dx / d * 190 * dt; c.y += dy / d * 190 * dt; } c.x = entre(c.x + c.vx * dt, 6, W - 6); c.y += c.vy * dt; if (d < 14 && c.t > 0.2 && !V.cae) { c.fuera = true; agarra(V, c); } if (c.y > H + 10) c.fuera = true; }
    for (const p of V.fx) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.cae !== undefined) { p.vy += 260 * dt; p.g += dt * 5; } }
    for (const l of V.letras) { l.t += dt; l.y -= 18 * dt; }
    for (const k of ['tiros', 'balas', 'bichos', 'cosas', 'zonas']) if (V[k].some(o => o.fuera)) V[k] = V[k].filter(o => !o.fuera);
    V.fx = V.fx.filter(p => p.t < p.dura); V.letras = V.letras.filter(l => l.t < 0.9);
    if (!V.gano && !V.cae && V.jefe && !V.jefe.muere && V.t > DURA) { cartel(V, V.jefe.D.huye); V.jefe = null; V.balas = []; V.zonas = []; V.bichos = []; V.escapa = true; V.gano = false; V.acaba = 1.6; V.inmune = 9; V.fin = true; SONIDOS.falla(); }
    if (V.acaba !== undefined && (V.acaba -= dt) < 0) terminar(V);
  }

  // --- Dibujar ---
  const pon = (n, x, y, giro = 0, k = 1, blanco = false, ky = k) => { const s = sprites[n]; if (giro || k !== 1 || ky !== 1) { g.save(); g.translate(x, y); g.rotate(giro); g.scale(k, ky); g.drawImage(blanco ? s.b : s.c, -s.w / 2, -s.h / 2, s.w, s.h); g.restore(); } else g.drawImage(blanco ? s.b : s.c, x - s.w / 2, y - s.h / 2, s.w, s.h); };
  function pintarMono(V, tt) {
    const P = piloto, p = V.panza, ancho = 1 + entre(p, 0, 130) * 0.0042, alto = 1 + entre(p, 0, 130) * 0.0008, boca = V.triste > 0 || V.cae ? 'sad' : V.boca > 0 ? 'open' : 'smile', ala = P.solo ? [0, 1, 2, 1][Math.floor(tt * 13) % 4] : 0;
    if (V.inmune > 0 && !V.gano && Math.floor(tt * 14) % 2 && V.fase === 'vuela') g.globalAlpha = 0.45;
    g.save(); g.translate(V.x, V.y + Math.sin(tt * 3) * 1.2); g.rotate(entre(V.vx / 138, -1, 1) * 0.2 + (V.cae ? V.cae * 5 : 0)); if (p >= 100) g.rotate(Math.sin(tt * 9) * 0.04);
    if (!P.solo) { const s = sprites.avion; g.drawImage(s.c, -s.w / 2, -s.h / 2 + 3, s.w, s.h); g.globalAlpha *= 0.55; ovalo(g, 0, -20, 17 * Math.abs(Math.sin(tt * 31)) + 3, 1.8, '#ffffff', 0); g.globalAlpha = Math.min(1, g.globalAlpha / 0.55); }
    const f = P.fotos[boca + ala]; g.drawImage(f, -P.tam / 2 * ancho, -P.tam / 2 * alto - (P.solo ? 0 : 1) - P.dy, P.tam * ancho, P.tam * alto);
    if (!P.solo) { const s = sprites.cabina; g.drawImage(s.c, -s.w / 2 * ancho, -s.h / 2 + 13, s.w * ancho, s.h); }
    g.restore(); g.globalAlpha = 1;
  }
  function pintar(V, tt, dt) {
    g.setTransform(S, 0, 0, S, 0, 0); g.imageSmoothingEnabled = limpio; if (V.tiembla > 0) g.translate(azar(5, -5) * V.tiembla * 2, azar(5, -5) * V.tiembla * 2);
    V.rueda = (V.rueda + dt * (V.jefe ? 16 : 34)) % TIRA; const y = Math.round(V.rueda * S) / S; for (let k = y - TIRA; k < H + 6; k += TIRA) V.tiembla > 0 ? g.drawImage(fondo, -5, k, W + 10, TIRA) : g.drawImage(fondo, 0, k, W, TIRA);
    for (const n of nubes) { n.y += dt * 62 * n.k; if (n.y > H + 40) { n.y = -50; n.x = azar(W); } pon('nube', n.x, n.y, 0, n.k); }
    if (V.cable && V.bichos.some(b => b.grupo === V.cable)) { const f = V.bichos.filter(b => b.grupo === V.cable); g.lineWidth = 1.2; g.strokeStyle = TINTA; for (const y0 of new Set(f.map(b => b.y0))) { const b = f.find(z => z.y0 === y0); g.beginPath(); g.moveTo(0, b.y + 8); g.quadraticCurveTo(W / 2, b.y + 15, W, b.y + 8); g.stroke(); } }
    for (const c of V.cosas) { const q = c.tipo === 'premio' ? hoyVan() < TOPE ? 'cupon' : 'corcholata' : c.tipo; pon(q, c.x, c.y, c.tipo === 'premio' ? Math.sin(c.t * 5 + c.vx) * 0.35 : 0, c.tipo === 'premio' ? 1 : 1 + Math.sin(tt * 7) * 0.08); }
    g.globalAlpha = 0.82; for (const z of V.tiros) pon(z.don === 'chancla' ? 'chancla' : 'tiro', z.x, z.y, z.don === 'chancla' ? z.t * 14 : z.don === 'gira' ? z.t * 12 : z.vx ? Math.atan2(z.vx, -z.vy) : 0); g.globalAlpha = 1;
    if (V.botella) { const B = V.botella; g.globalAlpha = 0.45 + 0.2 * Math.sin(tt * 8); ovalo(g, B.x, B.y, 19, 19, '#ffe14d', 0); g.globalAlpha = 1; pon('botella', B.x, B.y, Math.sin(tt * 3) * 0.3); }
    for (const z of V.zonas) if (z.t < z.aviso) { const a = 0.18 + 0.16 * Math.abs(Math.sin(z.t * 14)); g.fillStyle = `rgba(255,60,90,${a})`; if (!z.alto) g.fillRect(z.x - z.w / 2, z.y0 || 0, z.w, H); g.textAlign = 'center'; g.font = "13px 'Press Start 2P', monospace"; g.lineWidth = 3; g.strokeStyle = TINTA; const y1 = z.alto || H * 0.6; g.strokeText('!', z.x + 1, y1); g.fillStyle = '#ffe14d'; g.fillText('!', z.x + 1, y1); }
    for (const b of V.bichos) {
      if (DIBUJA[b.tipo]) { DIBUJA[b.tipo](b, tt, V); if (b.mini) barra(b.x, Math.max(34, b.y - 46), b.vida / b.max); continue; }
      const bat = Math.floor(tt * (b.tipo === 'mosca' ? 18 : 7) + b.x0) % 2, n = { mosca: 'mosca' + bat, paloma: 'paloma' + (b.grupo?.baja < 1 ? bat : 1), patrona: 'patrona' + bat, globo: 'globo' + b.color }[b.tipo] || b.tipo;
      if (b.tipo === 'papalote') for (let i = 1; i < 5; i++) pon('mono', b.x + Math.sin(tt * 4 - i) * 4, b.y - 19 - i * 8, Math.sin(tt * 3 + i) * 0.5);
      pon(n, b.x, b.y, b.tipo === 'papel' ? (b.a ?? 1.571) - 1.571 : b.tipo === 'papalote' ? Math.sin(tt * 2) * 0.12 : 0, 1, b.golpe > 0); if (b.tipo === 'patrona') barra(b.x, b.y - 38, b.vida / b.max);
    }
    if (V.jefe) V.jefe.D.pinta(V.jefe, tt, V);
    for (const z of V.zonas) if (z.t >= z.aviso && z.dura) z.pinta(z, (z.t - z.aviso) / z.dura);
    pintarAyudas(V, tt);
    pintarMono(V, tt);
    if (V.onda) { const O = V.onda, a = Math.max(0, 1 - O.r / 330); for (const [d, w, c] of [[0, 13, '#c8f59a'], [-9, 7, '#8fdc5a'], [-18, 4, '#fffbd0']]) { if (O.r + d < 1) continue; g.globalAlpha = a * 0.75; g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.arc(O.x, O.y, O.r + d, 0, TAU); g.stroke(); } g.globalAlpha = 1; }
    for (const b of V.balas) pon(b.come || b.f, b.x, b.y, b.f === 'confeti' ? b.g : b.come ? Math.sin(b.g) * 0.2 : 0);
    V.jefe?.D.encima?.(V.jefe);
    for (const p of V.fx) { const k = 1 - p.t / p.dura; if (p.cae !== undefined) { pon(p.cae, p.x, p.y, p.g); continue; } g.globalAlpha = Math.min(1, k * 1.6); g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r * (0.4 + k), 0, TAU); g.fill(); } g.globalAlpha = 1;
    g.textAlign = 'center'; g.font = "7px 'Press Start 2P', monospace"; g.lineWidth = 2.6; g.strokeStyle = TINTA; for (const l of V.letras) { g.globalAlpha = Math.min(1, (0.9 - l.t) * 3); g.strokeText(l.texto, l.x, l.y); g.fillStyle = l.c; g.fillText(l.texto, l.x, l.y); } g.globalAlpha = 1;
  }
  const barra = (x, y, k) => { g.fillStyle = TINTA; g.fillRect(x - 21, y, 42, 5); g.fillStyle = '#ff4f7b'; g.fillRect(x - 20, y + 1, 40 * entre(k, 0, 1), 3); };
  let dicho = '';
  function marcador(V) {
    const premio = hoyVan() < TOPE || V.cupones && !V.corcholatas ? V.cupones : V.corcholatas, esCorcho = !(hoyVan() < TOPE || V.cupones && !V.corcholatas), k = V.jefe ? V.jefe.vida / V.jefe.max : V.t / JEFE;
    const dice = [V.vidas, V.max, V.puntos, premio, esCorcho, Math.round(V.panza / 3), Math.round(entre(k, 0, 1) * 60), !!V.jefe, Math.ceil(DURA - V.t)].join(); if (dice === dicho) return; dicho = dice;
    hud.vidas.textContent = '♥'.repeat(Math.max(0, V.vidas)); hud.gastadas.textContent = '♥'.repeat(Math.max(0, V.max - Math.max(0, V.vidas))); hud.puntos.textContent = V.puntos.toLocaleString('es-MX'); hud.premio.textContent = premio; hud.caja.dataset.corcho = esCorcho;
    hud.via.style.transform = `scaleX(${entre(k, 0, 1)})`; hud.caja.dataset.jefe = !!V.jefe; hud.tiempo.textContent = V.jefe ? Math.max(0, Math.ceil(DURA - V.t)) + ' s' : ''; boton.style.setProperty('--p', Math.min(100, V.panza) + '%'); boton.classList.toggle('lista', V.panza >= 30); boton.classList.toggle('llena', V.panza >= 100);
  }

  // --- Pantallas ---
  const el = (tag, clase, texto = '', padre) => { const o = document.createElement(tag); if (clase) o.className = clase; if (texto !== '') o.textContent = texto; padre?.append(o); return o; };
  function armarPantalla() {
    lienzo = el('canvas', 'vlienzo'); g = lienzo.getContext('2d', { alpha: false }); const caja_ = el('div', 'vhud'); caja_.hidden = true;
    const arriba = el('div', 'vfila', '', caja_), v = el('span', 'vvidas', '', arriba); hud = { caja: caja_, vidas: el('b', '', '', v), gastadas: el('i', '', '', v), puntos: el('span', 'vpuntos', '', arriba) };
    const via = el('div', 'vvia', '', caja_); hud.via = el('i', '', '', via); const abajo = el('div', 'vfila', '', caja_), p = el('span', 'vpremio', '', abajo); el('i', '', '', p); hud.premio = el('b', '', '0', p); hud.tiempo = el('span', 'vtiempo', '', abajo);
    const salir_ = el('button', 'vsalir', 'II', caja_); salir_.setAttribute('aria-label', 'Pausa'); salir_.onclick = () => pausar(); tapa = el('div', 'vtapa'); $('lcd').append(lienzo, caja_, tapa);
    boton = el('button', 'veructo', 'Eructo'); boton.addEventListener('pointerdown', e => { e.preventDefault(); eructar(); }); $('mando').append(boton);
  }
  const btn = (texto, f, clase = '') => { const b = el('button', clase, texto); b.onclick = f; return b; };
  function medir() { if (!vuelo) return; const w = $('lcd').clientWidth, h = $('lcd').clientHeight, s = limpio ? 3 : 1.5; H = Math.round(W * h / w); lienzo.width = W * s; lienzo.height = Math.round(H * s); lienzo.classList.toggle('retro', !limpio); if (s !== S || !sprites.bala) { S = s; repintar(); piloto = retratar(); if (!piloto.solo) pintarAvion(); } }
  function repintar() { const a = sprites.avion, b = sprites.cabina; pintarSprites(); if (a) { sprites.avion = a; sprites.cabina = b; } pintarFondo(); }
  function escogerRuta(i) { const v = guardado(); if (i > v.abre) { sonar('no'); return brindis(`Primero gana en ${RUTAS[i - 1].nombre}`); } if (RUTAS[i] !== ruta) { v.ruta = i; ruta = RUTAS[i]; guardarBolsa(); repintar(); nota(520, 780, 0.08, 0, 'triangle'); } portada(); }
  function portada() {
    vuelo.fase = 'portada'; hud.caja.hidden = true; boton.hidden = true; tapa.hidden = false; const cup = bolsa.cupones || 0, van = hoyVan(), v = guardado(), mejor = v.rec[ruta.id] || 0;
    const mapa_ = el('div', 'vrutas'); RUTAS.forEach((q, i) => { const cerrada = i > v.abre, b = btn('', () => escogerRuta(i), 'vruta'); b.style.setProperty('--a', q.chip[0]); b.style.setProperty('--b', q.chip[1]); b.setAttribute('aria-pressed', q === ruta); if (cerrada) b.dataset.cerrada = 1; el('b', '', cerrada ? '?' : String(i + 1), b); el('span', '', cerrada ? 'Cerrada' : q.nombre.replace('El ', ''), b); mapa_.append(b); });
    const reglas = el('ul', 'vreglas'); for (const [n, texto] of [['taco', 'Aro blanco: ¡a comer!'], ['bala', 'Rojo o morado: esquiva'], ['chile', 'Chile: tiro más picoso']]) { const li = el('li', '', '', reglas), s = sprites[n], c = el('canvas', '', '', li); c.width = c.height = 48; const q = Math.min(48 / s.w, 48 / s.h, 2.6); c.getContext('2d').drawImage(s.c, 24 - s.w * q / 2, 24 - s.h * q / 2, s.w * q, s.h * q); el('span', '', texto, li); }
    const cambio = Math.floor(cup / POR_MONEDA), canje = btn(cambio ? `Canjear ${cambio * POR_MONEDA} por ${cambio} ${cambio === 1 ? 'moneda' : 'monedas'}` : `${POR_MONEDA} cupones = 1 moneda`, canjear, 'vcanje'); canje.disabled = !cambio;
    tapa.replaceChildren(el('h2', '', 'Escuadrón'), el('h1', '', 'PANZA'), el('div', 'vhueco'), ...((v.n || 0) < 2 ? [reglas] : []), mapa_, el('p', '', mejor ? `Récord en ${ruta.nombre.replace('El ', 'el ')}: ${mejor.toLocaleString('es-MX')}` : (v.n || 0) < 2 ? 'Llénate la panza y suelta el eructo.' : `${ruta.nombre}: ¡a estrenar!`), el('p', 'vcup', `Cupones: ${cup}. Hoy: ${van} de ${TOPE}`), btn('¡A volar!', empezar, 'vgrande'), canje, btn('Salir', salir, 'vchico'));
  }
  function canjear() { const n = Math.floor((bolsa.cupones || 0) / POR_MONEDA); if (!n) return; bolsa.cupones -= n * POR_MONEDA; bolsa.monedas += n; guardarBolsa(); sonar('nace'); brindis(`+${n} ${n === 1 ? 'moneda' : 'monedas'}`); portada(); }
  function empezar() { const s = Juego.s; if (!s.muerta && s.n.energia < 15) { sonar('no'); return brindis('Está cansado. Que duerma un rato.'); } if (!s.muerta) s.n.energia = Math.max(0, s.n.energia - 6); const rueda = vuelo.rueda; vuelo = nuevo(); vuelo.rueda = rueda; tapa.hidden = true; hud.caja.hidden = boton.hidden = false; dicho = ''; SONIDOS.entrada(); cartel(vuelo, '¡DESPEGUE!'); }
  function pausar() { const V = vuelo; if (!V || V.fase !== 'vuela' || V.pausa || V.elige) return; V.pausa = true; guardarBolsa(); tapa.hidden = false; tapa.replaceChildren(el('h2', '', 'Pausa'), btn('Seguir', () => { V.pausa = false; tapa.hidden = true; antes = 0; }, 'vgrande'), btn('Aterrizar', () => { V.pausa = false; terminar(V); }, 'vchico')); }
  // la máquina escupe la tira de cupones
  function terminar(V) {
    if (V.fase !== 'vuela') return; if (V.t > 30) { window.evento?.('volar'); window.Licencias?.volo(); } V.fase = 'final'; V.acaba = undefined; hud.caja.hidden = boton.hidden = true; const s = Juego.s, v = guardado(), mejor = v.rec[ruta.id] || 0, record = V.puntos > mejor, i_ = RUTAS.indexOf(ruta), abre = V.gano && i_ === v.abre && i_ < RUTAS.length - 1; v.rec[ruta.id] = Math.max(mejor, V.puntos); v.n = (v.n || 0) + 1; if (V.gano) v.gano = (v.gano || 0) + 1; if (abre) v.abre = i_ + 1; V.elige = null; V.zonas = []; boton.disabled = false; delete tapa.dataset.suave; guardarBolsa();
    if (!s.muerta) s.n.animo = Math.min(100, s.n.animo + (V.gano ? 15 : 8)); if (V.gano) window.evento?.('ganar'); if (V.gano && !v['dijo_' + ruta.id]) { v['dijo_' + ruta.id] = true; guardarBolsa(); window.anotarDiario?.(s.id, { pueblo: 'Rompió la piñatota en pleno vuelo.', mar: 'Le ganó al Pulpo Taquero sobre el mar.', tokio: 'Venció al Gato de la Suerte en Tokio.', espacio: 'Salvó al mundo de la Nave Nodriza.' }[ruta.id]); } Juego.guardar();
    const maquina = el('div', 'vmaquina'), tira = el('div', 'vtira', '', el('div', 'vranura', '', maquina)), cuenta = el('b', '', '0', maquina), n = V.cupones; el('span', '', 'cupones', maquina);
    tapa.hidden = false; tapa.replaceChildren(el('h2', '', V.gano ? '¡Victoria!' : V.escapa ? 'Se te escapó' : V.cae ? 'Se acabó el vuelo' : 'Aterrizaste'), el('h1', 'vnum', V.puntos.toLocaleString('es-MX')), el('p', record ? 'vrecord' : '', record ? '¡Nuevo récord!' : `Récord: ${mejor.toLocaleString('es-MX')}`), window.Licencias?.avanceV() ? el('p', 'vabre', Licencias.avanceV()) : '', maquina, ...(V.regalos.length ? [el('p', 'vabre', `¡Ganaste! ${V.regalos.join(' y ').replace(' y Un', ' y un')}`)] : []), ...(V.corcholatas ? [el('p', '', `Corcholatas: ${V.corcholatas}`)] : []), ...(hoyVan() >= TOPE ? [el('p', '', 'Ya juntaste los cupones de hoy. Mañana hay más.')] : []), ...(abre ? [el('p', 'vabre', `¡Se abrió ${RUTAS[i_ + 1].nombre.replace('El ', 'el ')}!`), btn('Volar allá', () => { escogerRuta(i_ + 1); empezar(); }, 'vgrande')] : [btn('Otra vez', empezar, 'vgrande')]), btn('Listo', portada, 'vchico'));
    let i = 0; const saca = () => { if (!tira.isConnected || i >= n) return void (tira.isConnected && n && sonar('mimo')); const paso = Math.max(1, Math.ceil(n / 26)); i = Math.min(n, i + paso); cuenta.textContent = i; const c = el('i'); tira.prepend(c); while (tira.childElementCount > 9) tira.lastChild.remove(); nota(190, 120, 0.03); nota(1500, 1300, 0.02, 0.02, 'triangle'); setTimeout(saca, 62); }; setTimeout(saca, 500);
  }
  let antes = 0;
  function mostrar(si) { document.body.classList.toggle('peleando', si); document.body.classList.toggle('explorando', si); document.body.classList.toggle('volando', si); $('mando').hidden = !si; $('btns').style.visibility = si ? 'hidden' : ''; }
  function entrar() {
    if (ocupado()) return; const s = Juego.s, no = !s.nacida ? 'Primero tiene que nacer.' : !s.muerta && s.durmiendo ? 'Está dormido. Tócalo dos veces para despertarlo.' : !s.muerta && s.enfermo ? 'Está enfermito. Cuídalo primero.' : null;
    if (no) { sonar('no'); decir(no); irA(null); return lcd(); }
    irA(null); cerrar(); accion = null; if (!lienzo) armarPantalla(); lienzo.hidden = hud.caja.hidden = false; ruta = RUTAS[guardado().ruta]; vuelo = nuevo(); vuelo.fase = 'portada'; antes = 0; mostrar(true); sprites = {}; $('info').textContent = '';
    setTimeout(() => { if (!vuelo) return; medir(); vuelo.y = H * 0.36; vuelo.x = W / 2; portada(); }, 30);
  }
  function salir() { if (!vuelo) return; guardarBolsa(); vuelo = null; lienzo.hidden = hud.caja.hidden = tapa.hidden = boton.hidden = true; soltarPalanca(); mostrar(false); sprites = {}; fondo = piloto = null; lienzo.width = lienzo.height = 1; lcd(); }
  function cuadro(tt) {
    const V = vuelo, dt = antes ? entre(tt - antes, 0, 0.05) : 0.016; antes = tt; if (!sprites.bala || !fondo || !piloto) return;
    if (V.pausa) return; if (V.elige) return pintar(V, tt, 0);
    if (V.fase === 'vuela') { const k = V.lento > 0 ? 0.35 : 1; V.lento -= dt; avanzar(V, dt * k); if (vuelo !== V) return; if (V.fase === 'vuela') marcador(V); }
    if (V.fase === 'portada') { V.x = W / 2 + Math.sin(tt * 0.9) * 16; V.vx = Math.cos(tt * 0.9) * 70; V.y = H * 0.30 + Math.sin(tt * 1.7) * 3; V.inmune = 0; }
    pintar(V, tt, V.fase === 'vuela' ? dt : dt * 0.8);
  }
  addEventListener('resize', () => { if (vuelo) setTimeout(medir, 60); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pausar(); });
  addEventListener('keydown', e => { if (vuelo && (e.key === 'z' || e.key === ' ')) { e.preventDefault(); eructar(); } });
  $('aviones').onclick = entrar;
  return { cobrar, retratar, entrar, salir, empezar, eructar, cuadro, canjear, terminar, escoger, escogerRuta, ruge, get ruta() { return ruta.id; }, TOPE };
})();
