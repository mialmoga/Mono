// Juegos de mesa en compañía: batalla naval y lotería de Monos.
// Contra un Mono de la casa o con otro teléfono (mensajes { t: 'mesa', k, ... }).
const MESAS = { naval: 'Batalla naval', loteria: 'Lotería', cartas: 'Guerra de cartas', karts: 'Carreritas', escondidas: 'Escondidas' };
// los que no usan la mesa: se cierra y arrancan aparte
const APARTE = { karts: () => Carreras, escondidas: () => Escondidas };
const paqueteDe = (j, pista) => APARTE[j] ? APARTE[j]().paquete(pista) : undefined;
const arranca = (j, semilla, pista, x, suya, puesta) => j === 'karts' ? arrancaKarts(semilla, pista, x, puesta) : j === 'escondidas' ? (cerrarMesa(), Escondidas.empezarRed(semilla, x || {}, puesta)) : empezarMesa(j, true, semilla, suya, puesta);
const APUESTAS = [0, 5, 10, 25, 50]; // solo entre dos teléfonos
const enPartida = m => !!(m?.red && m.puesta && m.fase && m.fase !== 'fin');
function pagar(n) { bolsa.monedas = Math.max(0, bolsa.monedas + n); guardarBolsa(); }
let mesa = null; // { j, red, ... }
const vista = Object.assign(document.createElement('div'), { id: 'mesa', hidden: true });
$('lcd').append(vista);

const nodo = (tag, props, ...hijos) => { const e = Object.assign(document.createElement(tag), props); e.append(...hijos); return e; };
const bot = (texto, alTocar, clase) => nodo('button', { textContent: texto, onclick: alTocar, className: clase || '' });
const fila = (...h) => nodo('div', { className: 'fila' }, ...h);
const hayRed = () => !$('duelo').hidden;
const azar = semilla => () => (semilla = (semilla * 1103515245 + 12345) >>> 0) / 4294967296;
const barajar = (l, r) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const mandar = o => Red.enviar({ t: 'mesa', ...o });

function mostrarMesa(...hijos) {
  const salir = bot('Salir', () => {
    if (mesa?.alSalir) return mesa.alSalir();
    if (!enPartida(mesa)) return cerrarMesa(true);
    if (!mesa.rindiendo) { mesa.rindiendo = Date.now(); salir.textContent = `¿Rendirte? -${mesa.puesta}`; return; }
    if (Date.now() - mesa.rindiendo < 400) return; // un doble toque sin querer no cuenta
    const n = mesa.puesta; pagar(-n); cerrarMesa(true); decir(`Te rendiste: -${n} monedas.`); lcd();
  }, 'salirmesa');
  if (enPartida(mesa) && mesa.rindiendo) salir.textContent = `¿Rendirte? -${mesa.puesta}`;
  vista.dataset.j = mesa?.j || ''; vista.dataset.fase = mesa?.fase || 'portada'; vista.replaceChildren(salir, ...hijos); vista.hidden = false;
}
function cerrarMesa(avisar) {
  if (mesa?.reloj) clearInterval(mesa.reloj);
  clearTimeout(mesa?.espera);
  if (avisar && mesa?.red) mandar({ k: 'salgo' });
  mesa = null; Minis.cerrarMar(); vista.hidden = true; vista.replaceChildren(); lcd();
}
// Premio contra la casa, con tope diario; con amigos solo se presume
function finMesa(gane) {
  mesa.gano = gane;
  if (!gane) {
    sonar('no');
    if (!mesa.red || !mesa.puesta) return 'Perdiste. ¿La revancha?';
    pagar(-mesa.puesta); return `Perdiste ${mesa.puesta} monedas.`;
  }
  sonar('nace'); window.evento?.('ganar');
  const r = bolsa.mesas?.f === hoy() ? bolsa.mesas : { f: hoy(), n: 0 };
  if (mesa.red) { if (!mesa.puesta) return '¡Ganaste!'; pagar(mesa.puesta); return `¡Ganaste! +${mesa.puesta} monedas`; }
  if (r.n >= 5) return '¡Ganaste!';
  bolsa.monedas += 10; bolsa.mesas = { f: r.f, n: r.n + 1 }; guardarBolsa(); return '¡Ganaste! +10 monedas';
}

// --- Entrada ---
function abrirMesa(j) {
  irA(null); cerrar();
  mesa = { j }; Minis.cerrarMar();
  const abanico = j === 'cartas' ? [nodo('div', { className: 'abanico' }, ...[3, 9, 14].map(k => { const f = fotoCarta(BARAJA[k]), d = nodo('div', {}, nodo('img', { src: f.src, alt: '' })); d.style.background = `linear-gradient(150deg,${f.colores[1]},${f.colores[0]})`; return d; }))] : [];
  if (j === 'naval') { Object.assign(mesa, { flota: acomodar(), tocadas: new Set(), tiros: {}, hundidas: [] }); Minis.abrirMar(Juego.s.nacida ? Juego.s : { semilla: 7, tipo: null }, null); } // de fondo, el mar
  mostrarMesa(...abanico, nodo('p', { className: 'titulo', textContent: MESAS[j] }),
    fila(bot('Contra un Mono', () => empezarMesa(j, false))),
    fila(bot('Con otro teléfono', () => {
      if (!hayRed()) { cerrarMesa(); irA('jugar'); $('otrotel').click(); return redDice(`Conéctense y vuelvan a tocar ${MESAS[j]}.`); }
      invitarMesa(j);
    })));
}
function invitarMesa(j) {
  clearInterval(mesa?.reloj); clearTimeout(mesa?.espera); mesa = { j, red: true };
  const opciones = APUESTAS.map(n => { const b = bot(n ? `${n} monedas` : 'Sin apuesta', () => enviarInvitacion(j, n)); b.disabled = n > bolsa.monedas; return fila(b); });
  // escondidas: se escoge antes de empezar si el micrófono cuenta
  const extra = []; if (j === 'escondidas') { const c = nodo('input', { type: 'checkbox', checked: !!bolsa.esconMic }); c.onchange = () => { bolsa.esconMic = c.checked; guardarBolsa(); Escondidas.conMic(c.checked); }; Escondidas.conMic(c.checked); extra.push(nodo('label', { className: 'recordar' }, c, 'Con micrófono: si haces ruido, te oyen')); }
  mostrarMesa(nodo('p', { className: 'titulo', textContent: MESAS[j] }), ...extra, nodo('p', { textContent: `¿Qué apuestan? Tienes ${bolsa.monedas}.` }), ...opciones);
}
function enviarInvitacion(j, p) {
  const pista = j === 'karts' ? $('kpista').value || 'pueblo' : undefined, no = APARTE[j]?.().puede(pista);
  if (no) return mostrarMesa(nodo('p', { textContent: no }));
  mesa = { j, red: true, esperando: true, puesta: p, pista }; mandar({ k: 'invita', j, p, c: miCarta(), x: paqueteDe(j, pista) });
  mostrarMesa(nodo('p', { textContent: `Invitaste a jugar ${MESAS[j]}${p ? ` por ${p} monedas` : ''}. Esperando…` }));
}
// La carrera no usa la mesa: se cierra y arranca la pista
function arrancaKarts(semilla, pista, x, puesta) { cerrarMesa(); Carreras.empezarRed(semilla, pista, x, puesta); }
function empezarMesa(j, red, semilla = crypto.getRandomValues(new Uint32Array(1))[0], suya = null, puesta = 0) {
  clearInterval(mesa?.reloj); clearTimeout(mesa?.espera);
  mesa = { j, red, semilla, puesta: red ? puesta : 0 };
  mesa.suCarta = leerCarta(suya); Minis.cerrarMar();
  ({ naval: navalNueva, loteria: loteriaNueva, cartas: guerraNueva })[j]();
}

// --- Batalla naval: tablero de 7x7, cuatro balsas, si le das repites ---
const AGUAS = 7, BALSAS = [4, 3, 2, 2];
function acomodar() {
  const usadas = new Set();
  return BALSAS.map(n => {
    for (;;) {
      const vertical = Math.random() < 0.5, x = Math.floor(Math.random() * (vertical ? AGUAS : AGUAS - n + 1)), y = Math.floor(Math.random() * (vertical ? AGUAS - n + 1 : AGUAS));
      const celdas = Array.from({ length: n }, (_, k) => (y + (vertical ? k : 0)) * AGUAS + x + (vertical ? 0 : k));
      if (celdas.some(c => usadas.has(c))) continue;
      celdas.forEach(c => usadas.add(c)); return celdas;
    }
  });
}
function recibirTiro(flota, tocadas, i) {
  tocadas.add(i);
  const balsa = flota.find(b => b.includes(i));
  if (!balsa) return { r: 'agua' };
  const hundida = balsa.every(c => tocadas.has(c));
  return { r: hundida ? 'hundido' : 'toque', celdas: hundida ? balsa : null, fin: flota.every(b => b.every(c => tocadas.has(c))) };
}
function navalNueva() {
  Object.assign(mesa, { fase: 'acomodo', flota: acomodar(), tocadas: new Set(), tiros: {}, hundidas: [], cola: [], suListo: false, dice: 'Arrastra tus balsas. Un toque las gira.' });
  Minis.abrirMar(Juego.s.nacida ? Juego.s : { semilla: 7, tipo: null }, mesa.suCarta); pintarNaval();
}
const enCasilla = (e, i) => { const q = Minis.casillas()[i]; Object.assign(e.style, { left: q.l + '%', top: q.t + '%', width: q.w + '%', height: q.h + '%' }); return e; };
// En el acomodo: arrastrar mueve la balsa y un toque la gira
function capaAcomodo() {
  const capa = nodo('div', { className: 'capa' }); let toma = null;
  const casilla = e => { const r = capa.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100; let mejor = 0, d = 1e9; Minis.casillas().forEach((q, i) => { const k = Math.hypot(q.l + q.w / 2 - x, q.t + q.h / 2 - y); if (k < d) { d = k; mejor = i; } }); return mejor; };
  const cabe = (celdas, b) => celdas.every(([x, y]) => x >= 0 && y >= 0 && x < AGUAS && y < AGUAS && !mesa.flota.some((o, k) => k !== b && o.includes(y * AGUAS + x)));
  const poner2 = (b, celdas) => { mesa.flota[b] = celdas.map(([x, y]) => y * AGUAS + x); };
  const xy = i => [i % AGUAS, i / AGUAS | 0];
  capa.onpointerdown = e => { const i = casilla(e), b = mesa.flota.findIndex(f => f.includes(i)); if (b < 0) return; toma = { b, i, de: [...mesa.flota[b]], movio: false }; try { capa.setPointerCapture(e.pointerId); } catch {} };
  capa.onpointermove = e => { if (!toma) return; const [x, y] = xy(casilla(e)), [a, c] = xy(toma.i), nuevas = toma.de.map(k => { const [u, v] = xy(k); return [u + x - a, v + y - c]; }); if (x !== a || y !== c) toma.movio = true; if (cabe(nuevas, toma.b)) { const antes = mesa.flota[toma.b].join(); poner2(toma.b, nuevas); if (antes !== mesa.flota[toma.b].join()) nota(420, 520, 0.04); } };
  capa.onpointerup = capa.onpointercancel = () => {
    if (toma && !toma.movio) { const [a, c] = xy(toma.i), pos = toma.de.indexOf(toma.i), vertical = toma.de[1] - toma.de[0] === AGUAS; let bien = false; // gira sobre donde la tocaste; si no cabe, busca un lugar pegadito
      for (let d = 0; d < AGUAS && !bien; d++) for (const s of [d, -d]) { const n = toma.de.map((_, k) => vertical ? [a + k - pos + s, c] : [a, c + k - pos + s]); if (cabe(n, toma.b)) { poner2(toma.b, n); bien = true; break; } }
      sonar(bien ? 'mimo' : 'no'); }
    toma = null; };
  return capa;
}
const fichitas = (total, caidas, clase) => nodo('div', { className: 'flotilla ' + clase }, ...total.map((n, i) => { const f = nodo('i', { className: caidas[i] ? 'caida' : '' }); f.style.width = n * 7 + 'px'; return f; }));
function pintarNaval() {
  const m = mesa, partes = [nodo('p', { className: 'aviso', textContent: m.dice })];
  if (m.fase === 'acomodo') partes.push(capaAcomodo(), nodo('div', { className: 'fila pie' }, bot('Revolver', () => { m.flota = acomodar(); sonar('mimo'); pintarNaval(); }), bot('¡Listo!', navalListo)));
  else if (m.fase !== 'espera') {
    if (m.fase === 'juego' && m.miTurno) partes.push(nodo('div', { className: 'capa mira' }, ...Array.from({ length: AGUAS * AGUAS }, (_, i) => { const b = enCasilla(bot('', () => disparar(i), 'casilla'), i); b.disabled = !!m.tiros[i] || !!m.volando; b.setAttribute('aria-label', `Fila ${(i / AGUAS | 0) + 1}, columna ${i % AGUAS + 1}`); return b; })));
    const suyas = [...BALSAS], caidas = suyas.map(() => false); for (const h of m.hundidas) { const k = suyas.findIndex((n, i) => n === h.length && !caidas[i]); if (k >= 0) caidas[k] = true; }
    if (m.fase === 'fin') partes.push(nodo('div', { className: 'fila pie' }, bot('Otra partida', () => m.red ? invitarMesa('naval') : empezarMesa('naval', false))));
    else partes.push(nodo('div', { className: 'marcadores' }, nodo('span', { textContent: 'Tú' }), fichitas(BALSAS, m.flota.map(b => b.every(c => m.tocadas.has(c))), 'mia'), nodo('span', { textContent: 'Rival' }), fichitas(suyas, caidas, 'suya')));
  }
  mostrarMesa(...partes);
}
function navalListo() {
  const m = mesa;
  if (!m.red) { Object.assign(m, { fase: 'juego', miTurno: true, dice: 'Tu turno: dispara.', cpu: { flota: acomodar(), tocadas: new Set(), mias: new Set(), pendientes: [] } }); return pintarNaval(); }
  m.yoListo = true; m.fase = 'espera'; m.dice = 'Esperando a tu rival…'; mandar({ k: 'listo' }); navalArranca(); pintarNaval();
}
function navalArranca() {
  const m = mesa;
  if (!m.yoListo || !m.suListo) return;
  m.fase = 'juego'; m.miTurno = host; m.dice = m.miTurno ? 'Tu turno: dispara.' : 'Turno de tu rival…';
}
function disparar(i) {
  const m = mesa;
  if (!m.miTurno || m.tiros[i] || m.volando) return;
  m.volando = true;
  if (m.red) return mandar({ k: 'tiro', i }); // el coco sale cuando el otro teléfono contesta
  volar(i, recibirTiro(m.cpu.flota, m.cpu.tocadas, i));
}
const volar = (i, res) => { const m = mesa; Minis.lanzar(0, i, res.r !== 'agua', () => { if (mesa === m) resultado(i, res); }); };
function resultado(i, res) {
  const m = mesa; m.volando = false;
  m.tiros[i] = res.r; (res.celdas || []).forEach(c => m.tiros[c] = 'hundido'); if (res.celdas?.length) m.hundidas.push(res.celdas);
  if (res.r === 'hundido') sonar('entrenar');
  if (res.fin) { m.fase = 'fin'; m.dice = finMesa(true); }
  else if (res.r === 'agua') { m.miTurno = false; m.dice = 'Agua. Turno rival…'; if (!m.red) m.espera = setTimeout(turnoCasa, 700); }
  else m.dice = res.r === 'hundido' ? '¡Hundiste una balsa! Otra vez.' : '¡Le diste! Otra vez.';
  pintarNaval();
}
// El Mono de la casa: tira al azar y, si acierta, busca alrededor
function turnoCasa() {
  const m = mesa; if (!m?.cpu) return;
  const c = m.cpu;
  let i = c.pendientes.find(k => !m.tocadas.has(k));
  if (i === undefined) { const libres = [...Array(AGUAS * AGUAS).keys()].filter(k => !m.tocadas.has(k) && (k % AGUAS + (k / AGUAS | 0)) % 2 === 0); const l = libres.length ? libres : [...Array(AGUAS * AGUAS).keys()].filter(k => !m.tocadas.has(k)); i = l[Math.floor(Math.random() * l.length)]; }
  c.pendientes = c.pendientes.filter(k => k !== i);
  const res = tiroPara(m, i);
  if (res.r !== 'agua') { const x = i % AGUAS, y = i / AGUAS | 0; c.pendientes.push(...[[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < AGUAS && b < AGUAS).map(([a, b]) => b * AGUAS + a)); }
  if (res.r === 'hundido') c.pendientes = [];
  Minis.lanzar(1, i, res.r !== 'agua', () => { if (mesa !== m) return; m.tocadas.add(i); golpeado(res); if (m.fase === 'juego' && !m.miTurno) m.espera = setTimeout(turnoCasa, 650); });
}
// Calcula el tiro sin mostrarlo todavía: la casilla se marca cuando el coco cae
function tiroPara(m, i) { m.recibidos ??= new Set(); return recibirTiro(m.flota, m.recibidos, i); }
function golpeado(res) {
  const m = mesa;
  if (res.fin) { m.fase = 'fin'; m.dice = finMesa(false); }
  else if (res.r === 'agua') { m.miTurno = true; m.dice = 'Falló. ¡Tu turno!'; }
  else m.dice = res.r === 'hundido' ? 'Te hundió una balsa…' : 'Te dio…';
  pintarNaval();
}

// --- Lotería: 16 cartas en tu tabla; márcalas cuando las canten y grita ¡Lotería! ---
const MONOS_CARTA = [['El Chiquito', 101], ['La Güera', 2002], ['El Valiente', 30303], ['La Dama', 4747], ['El Catrín', 5858], ['El Borracho de sueño', 69], ['La Chalupa', 777], ['El Músico', 888], ['La Sirena', 999], ['El Soldado', 12321]];
let MAZO = null;
function mazo() {
  if (MAZO) return MAZO;
  const monos = MONOS_CARTA.map(([nombre, semilla], i) => [nombre, () => retrato({ semilla, tipo: null, forma: null, acc: [null, 'flor', 'vikingo', 'mono', 'chistera', 'halo', 'pescador', 'audifonos', 'corona', 'charro'][i] })]);
  const cosas = [['cama', 'La Cama'], ['mesa', 'La Mesa'], ['planta', 'La Maceta'], ['lampara', 'La Lámpara'], ['tele', 'La Tele'], ['reloj', 'El Reloj'], ['pecera', 'La Pecera'], ['piano', 'El Piano'], ['calabazon', 'El Calabazón'], ['copa', 'La Copa'], ['veladoras', 'Las Veladoras']].map(([id, n]) => [n, () => miniatura(mueble(id))]);
  const comidas = [['manzana', 'La Manzana'], ['pizza', 'La Pizza'], ['helado', 'El Helado'], ['pastel', 'El Pastel'], ['onigiri', 'El Onigiri']].map(([id, n]) => [n, () => miniatura(platillo(id))]);
  MAZO = [...monos, ...cosas, ...comidas].map(([nombre, foto]) => ({ nombre, foto: foto().toDataURL() }));
  return MAZO;
}
const carta = i => nodo('img', { src: mazo()[i].foto, alt: mazo()[i].nombre });
function loteriaNueva() {
  const r = azar(mesa.semilla), n = mazo().length, todas = () => [...Array(n).keys()];
  const orden = barajar(todas(), r), tablas = [barajar(todas(), r).slice(0, 16), barajar(todas(), r).slice(0, 16)];
  const yo = mesa.red && !host ? 1 : 0;
  Object.assign(mesa, { orden, mia: tablas[yo], suya: tablas[1 - yo], cantadas: 0, marcadas: new Set(), fase: 'juego', dice: '¡Corre y se va!' });
  pintarLoteria();
  mesa.reloj = setInterval(cantar, 2800);
}
function cantar() {
  const m = mesa; if (!m || m.fase !== 'juego') return;
  if (m.cantadas >= m.orden.length) { m.fase = 'fin'; m.dice = 'Se acabaron las cartas.'; clearInterval(m.reloj); return pintarLoteria(); }
  const c = m.orden[m.cantadas++]; m.dice = `¡${mazo()[c].nombre}!`; nota(520, 780, 0.12);
  // el Mono de la casa a veces se tarda en cantar su lotería
  if (!m.red && m.suya.every(k => m.orden.slice(0, m.cantadas).includes(k))) m.espera = setTimeout(() => terminarLoteria(false), 1500 + Math.random() * 2000);
  pintarLoteria();
}
function marcar(k) {
  const m = mesa;
  if (m.fase !== 'juego' || !m.orden.slice(0, m.cantadas).includes(k)) return sonar('no');
  m.marcadas.add(k); sonar('mimo'); pintarLoteria();
}
function terminarLoteria(gane) {
  const m = mesa; if (!m || m.fase !== 'juego') return;
  m.fase = 'fin'; clearInterval(m.reloj); clearTimeout(m.espera); m.dice = finMesa(gane); pintarLoteria();
}
function gritar() {
  const m = mesa;
  if (m.marcadas.size < 16) return sonar('no');
  if (m.red) { m.grito = m.cantadas; mandar({ k: 'loteria', n: m.cantadas }); }
  terminarLoteria(true);
}
function pintarLoteria() {
  const m = mesa, ultima = m.cantadas ? m.orden[m.cantadas - 1] : null;
  const tabla = nodo('div', { className: 'loteria' });
  for (const k of m.mia) { const b = bot('', () => marcar(k), m.marcadas.has(k) ? 'marcada' : ''); b.append(carta(k), nodo('small', { textContent: mazo()[k].nombre })); tabla.append(b); }
  const arriba = nodo('div', { className: 'cantada' }, ...ultima === null ? [] : [carta(ultima)], nodo('p', { className: 'aviso', textContent: m.dice }));
  const abajo = m.fase === 'fin' ? bot('Otra partida', () => m.red ? invitarMesa('loteria') : empezarMesa('loteria', false))
    : bot('¡LOTERÍA!', gritar, m.marcadas.size === 16 ? 'grito' : 'apagado');
  mostrarMesa(arriba, tabla, fila(abajo));
}

// --- Guerra de cartas: gana la carta con más en lo que elijas; quien se queda sin cartas pierde ---
const ATRIBUTOS = { f: 'Fuerza', v: 'Velocidad', d: 'Defensa' }, RONDAS = 24;
const aCarta = x => Math.max(1, Math.min(9, 3 + Math.round((x || 0) / 6))); // lo entrenado cuenta
function miCarta() {
  const s = Juego.s;
  return s.nacida ? { semilla: s.semilla, tipo: s.tipo, genes: s.genes, acc: s.acc || null, f: aCarta(s.fuerza), v: aCarta(s.velocidad), d: aCarta(s.defensa) } : null;
}
function leerCarta(c) {
  const n = x => Number.isInteger(x) && x >= 1 && x <= 9;
  if (!c || !Number.isFinite(c.semilla) || !n(c.f) || !n(c.v) || !n(c.d) || !(c.tipo === null || c.tipo === undefined || typeof c.tipo === 'string') || c.genes !== undefined && !['c1', 'c2', 'c3'].every(k => /^#[0-9a-f]{6}$/i.test(c.genes?.[k]))) return null;
  return { semilla: c.semilla, tipo: c.tipo ?? null, genes: c.genes, acc: ARTICULOS.some(a => a[0] === c.acc) ? c.acc : null, f: c.f, v: c.v, d: c.d };
}
// 20 cartas fijas, todas suman parecido: lo que cambia es en qué son buenas
const BARAJA = Array.from({ length: 20 }, (_, i) => {
  const semilla = 9001 + i * 7919, f = 2 + Math.floor(revolver(semilla, 1) * 8), v = 2 + Math.floor(revolver(semilla, 2) * 8);
  return { semilla, tipo: null, acc: ARTICULOS[(i * 7) % ARTICULOS.length][0], f, v, d: Math.max(1, Math.min(9, 16 - f - v)) };
});
function revolver(a, b) { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); }
const fotos = new Map();
function fotoCarta(c) {
  const clave = `${c.semilla}:${c.acc}:${c.tipo}`;
  if (!fotos.has(clave)) { // más grande que los retratos normales, para lucirlo en el naipe
    const m = Criaturas.crear(c.semilla, c.tipo, c.genes), E = new THREE.Scene(), a = new THREE.DirectionalLight(0xffffff, 0.7 * Math.PI), cam = new THREE.PerspectiveCamera(28, 1.05, 0.1, 50), n = render.domElement.width, l = document.createElement('canvas'); a.position.set(2.5, 5, 4);
    vestir(m, { semilla: c.semilla, tipo: c.tipo, genes: c.genes, forma: null, acc: c.acc, edad: 200 }); E.add(new THREE.AmbientLight(0xffffff, 0.42 * Math.PI), a, m.grupo); m.grupo.rotation.y = 0.22; cam.position.set(0, 1.5, 5.1); cam.lookAt(0, 1.02, 0);
    render.setSize(272, 260, false); render.render(E, cam); l.width = 272; l.height = 260; l.getContext('2d').drawImage(render.domElement, 0, 0); render.setSize(n, n, false); soltar(m.grupo);
    fotos.set(clave, { src: l.toDataURL(), nombre: nombreDe(c), colores: Magia.elemento({ ...c, nacida: true }).colores });
  }
  return fotos.get(clave);
}
function guerraNueva() {
  const r = azar(mesa.semilla), l = barajar([...BARAJA], r), yo = mesa.red && !host ? 1 : 0;
  const rivalCasa = { semilla: 424242, tipo: null, acc: 'corona', f: 6, v: 5, d: 5 };
  const propias = [];
  propias[yo] = miCarta(); propias[1 - yo] = mesa.red ? mesa.suCarta : rivalCasa;
  const manos = [0, 1].map(i => barajar([...l.slice(i * 9, i * 9 + 9), propias[i] || l[18 + i]], r));
  Object.assign(mesa, { manos, yo, turno: 0, monton: [], ronda: 1, fase: 'juego', mostrando: false, cola: [], dice: '' });
  mesa.miTurno = yo === 0;
  pintarGuerra();
  if (!mesa.miTurno && !mesa.red) mesa.espera = setTimeout(eligeCasa, 1200);
}
function elegir_atributo(s) {
  const m = mesa;
  if (m.fase !== 'juego' || m.mostrando || !m.miTurno) return;
  if (m.red) mandar({ k: 'elige', s });
  jugarRonda(s);
}
function eligeCasa() {
  const m = mesa; if (!m || m.fase !== 'juego' || m.miTurno) return;
  const c = m.manos[1 - m.yo][0], claves = Object.keys(ATRIBUTOS);
  jugarRonda(Math.random() < 0.3 ? claves[Math.floor(Math.random() * 3)] : claves.reduce((a, b) => c[b] > c[a] ? b : a));
}
function jugarRonda(s) {
  const m = mesa, [a, b] = m.manos.map(x => x.shift()), gana = a[s] === b[s] ? null : a[s] > b[s] ? 0 : 1;
  m.mostrando = { s, cartas: [a, b] };
  m.monton.push(a, b);
  if (gana === null) m.dice = `${ATRIBUTOS[s]}: ¡empate! Se quedan en la mesa.`;
  else {
    // el montón se reparte igual en los dos teléfonos: primero la carta del ganador
    m.manos[gana].push(...(gana === 0 ? m.monton : [...m.monton].reverse())); m.monton = []; m.turno = gana;
    m.dice = `${ATRIBUTOS[s]}: ${gana === m.yo ? '¡te las llevas!' : 'se las lleva tu rival.'}`;
  }
  nota(700, 300, 0.07, 0, 'triangle'); if (gana !== null) { nota(150, 60, 0.12, 0.72, 'square'); [0, 1, 2].forEach(k => nota(gana === m.yo ? 523 + k * 140 : 330 - k * 50, gana === m.yo ? 523 + k * 140 : 300 - k * 50, 0.08, 0.86 + k * 0.08)); } else nota(300, 300, 0.2, 0.6); pintarGuerra();
  m.espera = setTimeout(siguienteRonda, 2000);
}
function siguienteRonda() {
  const m = mesa; if (!m) return;
  m.mostrando = false;
  const [x, y] = m.manos.map(h => h.length);
  if (!x || !y || m.ronda >= RONDAS) {
    m.fase = 'fin';
    const mias = m.manos[m.yo].length, suyas = m.manos[1 - m.yo].length;
    m.dice = mias === suyas ? 'Empate. ¿Otra?' : finMesa(mias > suyas);
    return pintarGuerra();
  }
  m.ronda++; m.miTurno = m.turno === m.yo; m.dice = '';
  pintarGuerra();
  if (m.cola.length && !m.miTurno) jugarRonda(m.cola.shift());
  else if (!m.miTurno && !m.red) m.espera = setTimeout(eligeCasa, 1000);
}
const DIBUJO = { f: ['#ff5d5d', 'M15 1L10 2 5 7 3.500 5.500 2 7l2.300 2.300L1 12.600 3.400 15l3.300-3.300L9 14l1.500-1.500L9 11l5-5z'], v: ['#ffab1f', 'M10 0L3 9h4l-2 7 8-10H9z'], d: ['#3b9cff', 'M8 0l6 2v6c0 4-3 6-6 8-3-2-6-4-6-8V2z'] };
const icono2 = s => { const v = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), q = document.createElementNS('http://www.w3.org/2000/svg', 'path'); v.setAttribute('viewBox', '0 0 16 16'); v.setAttribute('aria-hidden', 'true'); q.setAttribute('d', DIBUJO[s][1]); q.setAttribute('fill', DIBUJO[s][0]); v.append(q); return v; };
function pintarGuerra() {
  const m = mesa, ver = m.mostrando, gana = ver && (ver.cartas[0][ver.s] === ver.cartas[1][ver.s] ? null : ver.cartas[0][ver.s] > ver.cartas[1][ver.s] ? 0 : 1);
  const nuevas = !ver && m.repartida !== m.ronda; if (nuevas) m.repartida = m.ronda;
  const carta2 = lado => { // 0: la mía, 1: la del rival
    const i = lado ? 1 - m.yo : m.yo, c = ver ? ver.cartas[i] : m.manos[i][0], tapada = !c || lado && !ver, d = nodo('div', { className: 'naipe' + (tapada ? ' tapada' : '') + (nuevas ? ' reparte' : '') });
    d.style.setProperty('--va', lado ? -1 : 1); d.style.setProperty('--alto', Math.min(9, 1 + Math.ceil(m.manos[i].length / 3)) + 'px');
    const dorso = nodo('div', { className: 'dorso' }, nodo('img', { src: 'icono-192.png', alt: '' })); if (!c) { d.append(dorso); return d; }
    const f = fotoCarta(c), cara = nodo('div', { className: 'cara' }), propia = c.semilla === (lado ? m.suCarta : miCarta())?.semilla;
    if (tapada) { d.append(dorso); return d; } // no se asoma ni en el código de la página
    d.style.setProperty('--fuerte', f.colores[0]); d.style.setProperty('--claro', f.colores[1]); if (propia) d.classList.add('mio');
    cara.append(nodo('small', { textContent: f.nombre }), nodo('div', { className: 'foto' }, nodo('img', { src: f.src, alt: f.nombre }), ...propia ? [nodo('em', { textContent: lado ? 'Su Mono' : 'Tu Mono' })] : []));
    for (const [s, nombre] of Object.entries(ATRIBUTOS)) {
      const b = bot('', () => elegir_atributo(s), ver?.s === s ? 'elegido' : ''), pips = nodo('span', {}, nodo('u', { textContent: nombre }), ...Array.from({ length: 9 }, (_, k) => nodo('i', { className: k < c[s] ? 'si' : '' })));
      pips.style.setProperty('--t', DIBUJO[s][0]); b.setAttribute('aria-label', `${nombre} ${c[s]}`); b.append(icono2(s), pips, nodo('b', { textContent: c[s] }));
      b.disabled = !!(lado || ver || !m.miTurno || m.fase !== 'juego'); cara.append(b);
    }
    d.append(cara, dorso); if (ver) { if (lado) d.classList.add('voltea'); if (gana !== null) d.classList.add(gana === i ? 'gana' : 'pierde'); }
    return d;
  };
  const mias = m.manos[m.yo].length, suyas = m.manos[1 - m.yo].length, barra = nodo('i'); barra.style.width = 100 * mias / Math.max(1, mias + suyas) + '%';
  const partes = [nodo('div', { className: 'tira' }, barra, nodo('b', { textContent: `Tú ${mias}` }), nodo('b', { textContent: `${suyas} Rival` }))];
  if (m.fase === 'fin') { const r = m.manos[m.yo][0], q = miCarta() || r || BARAJA[0]; partes.push(nodo('div', { className: 'remate ' + (mias > suyas ? 'gano' : mias < suyas ? 'perdio' : '') }, nodo('img', { src: fotoCarta(q).src, alt: '' }), nodo('p', { className: 'titulo', textContent: m.dice }), bot('Otra partida', () => m.red ? invitarMesa('cartas') : empezarMesa('cartas', false)))); }
  else {
    const duelo = nodo('div', { className: 'duelo-cartas' + (ver && gana !== null ? ' recoge' : '') }, carta2(0), carta2(1));
    if (ver && gana !== null) { const mia = gana === m.yo; [...duelo.children].forEach((d, k) => { d.style.setProperty('--a', mia ? (k ? -230 : -70) : (k ? 70 : 230)); d.style.setProperty('--b', mia ? '190px' : '-210px'); }); }
    if (ver) { const [a, b] = [ver.cartas[m.yo][ver.s], ver.cartas[1 - m.yo][ver.s]]; duelo.append(nodo('div', { className: 'choque', textContent: `${a} ${a > b ? '>' : a < b ? '<' : '='} ${b}` })); }
    partes.push(duelo, nodo('p', { className: 'cinta' }, m.dice || (m.miTurno ? 'Tu turno: elige en qué ganas.' : 'Elige tu rival…'), nodo('small', { textContent: `Ronda ${m.ronda} de ${RONDAS}` })));
    if (m.monton.length && gana === null | !ver) partes.push(nodo('div', { className: 'pozo', textContent: `En la mesa: ${m.monton.length}` }));
  }
  mostrarMesa(...partes);
}

// --- Mensajes del otro teléfono ---
function mensajeMesa(msg) {
  const m = mesa;
  const p = APUESTAS.includes(msg.p) ? msg.p : 0;
  if (msg.k === 'invita') {
    if (!MESAS[msg.j]) return;
    // los dos invitaron a la vez: con la misma apuesta arranca quien creó la sala; si no, manda la suya
    if (m?.esperando && m.j === msg.j) {
      if (m.puesta === p) { if (host) { const semilla = crypto.getRandomValues(new Uint32Array(1))[0]; mandar({ k: 'va', j: msg.j, p, semilla, c: miCarta(), x: paqueteDe(msg.j, m.pista) }); arranca(msg.j, semilla, m.pista, msg.x, msg.c, p); } return; }
      if (host) return;
    } else if ((APARTE[msg.j]?.().libre(), ocupado()) || m?.fase && m.fase !== 'fin') return mandar({ k: 'no' });
    irA(null); cerrar(); clearInterval(m?.reloj); clearTimeout(m?.espera); mesa = { j: msg.j, red: true }; sonar('nace');
    const karts = msg.j === 'karts', pista = karts ? msg.x?.pista : undefined;
    const si = bot('Aceptar', () => {
      const no = APARTE[msg.j]?.().puede(pista);
      if (no) { sonar('no'); si.textContent = no; return; }
      if (msg.j === 'escondidas') Escondidas.conMic(msg.x?.mic === true); // manda quien invitó
      const semilla = crypto.getRandomValues(new Uint32Array(1))[0];
      mandar({ k: 'va', j: msg.j, p, semilla, c: miCarta(), x: paqueteDe(msg.j, pista) });
      arranca(msg.j, semilla, pista, msg.x, msg.c, p);
    });
    si.disabled = p > bolsa.monedas;
    const texto = `${window.amigoActual?.() || 'Tu amigo'} te invita a jugar ${MESAS[msg.j]}${karts ? ` en ${Carreras.pistaNombre(pista)}` : ''}${msg.j === 'escondidas' && msg.x?.mic === true ? ' con micrófono (si haces ruido, te oyen)' : ''}${p ? ` por ${p} monedas` : ''}.${si.disabled ? ` No te alcanza: tienes ${bolsa.monedas}.` : ''}`;
    return mostrarMesa(nodo('p', { textContent: texto }), fila(si));
  }
  if (!m?.red) return;
  // la apuesta solo vale si los dos teléfonos dicen la misma
  if (msg.k === 'va' && m.esperando && msg.j === m.j) return arranca(m.j, msg.semilla >>> 0, msg.x?.pista, msg.x, msg.c, p === m.puesta ? p : 0);
  if (msg.k === 'no' || msg.k === 'salgo') {
    const gano = msg.k === 'salgo' && enPartida(m) ? m.puesta : 0;
    if (gano) pagar(gano);
    cerrarMesa(); decir(msg.k === 'no' ? 'Tu rival está ocupado.' : gano ? `Tu rival se rindió: +${gano} monedas.` : 'Tu rival salió del juego.'); return lcd();
  }
  if (m.j === 'naval') {
    if (msg.k === 'listo') { m.suListo = true; if (m.fase === 'espera') { navalArranca(); pintarNaval(); } return; }
    if (m.fase !== 'juego') return;
    const valido = i => Number.isInteger(i) && i >= 0 && i < AGUAS * AGUAS;
    if (msg.k === 'tiro' && !m.miTurno && valido(msg.i)) { const res = tiroPara(m, msg.i); mandar({ k: 'res', i: msg.i, ...res }); return Minis.lanzar(1, msg.i, res.r !== 'agua', () => { if (mesa === m) { m.tocadas.add(msg.i); golpeado(res); } }); }
    if (msg.k === 'res' && m.miTurno && valido(msg.i) && ['agua', 'toque', 'hundido'].includes(msg.r)) return volar(msg.i, { r: msg.r, fin: !!msg.fin, celdas: Array.isArray(msg.celdas) ? msg.celdas.filter(valido) : null });
  }
  if (m.j === 'cartas' && msg.k === 'elige' && ['f', 'v', 'd'].includes(msg.s) && m.fase === 'juego') {
    if (m.mostrando || m.cola.length) m.cola.push(msg.s); else if (!m.miTurno) jugarRonda(msg.s); // si su teléfono va adelantado, espera
    return;
  }
  if (m.j === 'loteria' && msg.k === 'loteria') {
    if (m.fase === 'juego') return terminarLoteria(false);
    // gritaron casi a la vez: gana quien lo hizo con menos cartas cantadas; empate, quien creó la sala
    if (m.grito !== undefined && (msg.n < m.grito || msg.n === m.grito && !host)) { m.grito = undefined; if (m.puesta) pagar(-2 * m.puesta); m.dice = m.puesta ? `Tu rival gritó primero. -${m.puesta}` : 'Tu rival gritó primero.'; pintarLoteria(); }
  }
}
window.mensajeMesa = mensajeMesa;
window.hayMesa = () => !!mesa;
window.mesaCerrada = () => { if (mesa?.red) { cerrarMesa(); decir('Se cerró la conexión.'); lcd(); } };
$('karred').onclick = () => {
  if (!hayRed()) { irA('jugar'); $('otrotel').click(); return redDice('Conéctense y vuelvan a tocar Carreritas.'); }
  irA(null); invitarMesa('karts');
};
$('esconred').onclick = () => { irA(null); invitarMesa('escondidas'); };
for (const [id, j] of [['naval', 'naval'], ['loteria', 'loteria'], ['cartas', 'cartas']]) { $(id).onclick = () => abrirMesa(j); $(id + 'red').onclick = () => { irA(null); invitarMesa(j); }; }
