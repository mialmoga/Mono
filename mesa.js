// Juegos de mesa en compañía: batalla naval y lotería de Monos.
// Contra un Mono de la casa o con otro teléfono (mensajes { t: 'mesa', k, ... }).
const MESAS = { naval: 'Batalla naval', loteria: 'Lotería' };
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
  vista.replaceChildren(bot('Salir', () => cerrarMesa(true), 'salirmesa'), ...hijos); vista.hidden = false;
}
function cerrarMesa(avisar) {
  if (mesa?.reloj) clearInterval(mesa.reloj);
  clearTimeout(mesa?.espera);
  if (avisar && mesa?.red) mandar({ k: 'salgo' });
  mesa = null; vista.hidden = true; vista.replaceChildren(); lcd();
}
// Premio contra la casa, con tope diario; con amigos solo se presume
function finMesa(gane) {
  if (!gane) { sonar('no'); return 'Perdiste. ¿La revancha?'; }
  sonar('nace'); window.evento?.('ganar');
  const r = bolsa.mesas?.f === hoy() ? bolsa.mesas : { f: hoy(), n: 0 };
  if (mesa.red || r.n >= 5) return '¡Ganaste!';
  bolsa.monedas += 10; bolsa.mesas = { f: r.f, n: r.n + 1 }; guardarBolsa(); return '¡Ganaste! +10 monedas';
}

// --- Entrada ---
function abrirMesa(j) {
  irA(null); cerrar();
  mesa = { j };
  mostrarMesa(nodo('p', { className: 'titulo', textContent: MESAS[j] }),
    fila(bot('Contra un Mono', () => empezarMesa(j, false))),
    fila(bot('Con otro teléfono', () => {
      if (!hayRed()) { cerrarMesa(); irA('jugar'); $('otrotel').click(); return redDice(`Conéctense y vuelvan a tocar ${MESAS[j]}.`); }
      invitarMesa(j);
    })));
}
function invitarMesa(j) {
  clearInterval(mesa?.reloj); mesa = { j, red: true, esperando: true }; mandar({ k: 'invita', j });
  mostrarMesa(nodo('p', { textContent: `Invitaste a jugar ${MESAS[j]}. Esperando…` }));
}
function empezarMesa(j, red, semilla = crypto.getRandomValues(new Uint32Array(1))[0]) {
  clearInterval(mesa?.reloj); clearTimeout(mesa?.espera);
  mesa = { j, red, semilla };
  (j === 'naval' ? navalNueva : loteriaNueva)();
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
  Object.assign(mesa, { fase: 'acomodo', flota: acomodar(), tocadas: new Set(), tiros: {}, suListo: false, dice: 'Acomoda tus balsas.' });
  pintarNaval();
}
function tablero(clases, alTocar) {
  const t = nodo('div', { className: 'tablero' });
  for (let i = 0; i < AGUAS * AGUAS; i++) { const [clase, texto] = clases(i); t.append(bot(texto, alTocar ? () => alTocar(i) : null, clase)); if (!alTocar) t.lastChild.disabled = true; }
  return t;
}
function pintarNaval() {
  const m = mesa, miasTocadas = i => m.tocadas.has(i), balsa = i => m.flota.some(b => b.includes(i));
  const mio = tablero(i => miasTocadas(i) ? balsa(i) ? ['toque', 'X'] : ['agua', '·'] : balsa(i) ? ['balsa', ''] : ['', '']);
  const partes = [nodo('p', { className: 'aviso', textContent: m.dice })];
  if (m.fase === 'acomodo') partes.push(mio, fila(bot('Revolver', () => { m.flota = acomodar(); sonar('mimo'); pintarNaval(); }), bot('¡Listo!', navalListo)));
  else if (m.fase === 'espera') partes.push(mio);
  else {
    const rival = tablero(i => m.tiros[i] ? [m.tiros[i] === 'agua' ? 'agua' : m.tiros[i], m.tiros[i] === 'agua' ? '·' : 'X'] : ['mar', ''], m.fase === 'juego' ? disparar : null);
    mio.classList.add('chico');
    if (m.fase === 'fin') partes.push(fila(bot('Otra partida', () => m.red ? invitarMesa('naval') : empezarMesa('naval', false))));
    partes.push(rival, mio); // arriba el mar rival, abajo chiquitas tus balsas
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
  if (m.red) { m.volando = true; return mandar({ k: 'tiro', i }); }
  resultado(i, recibirTiro(m.cpu.flota, m.cpu.tocadas, i));
}
function resultado(i, res) {
  const m = mesa; m.volando = false;
  m.tiros[i] = res.r; (res.celdas || []).forEach(c => m.tiros[c] = 'hundido');
  sonar(res.r === 'agua' ? 'mimo' : 'comer');
  if (res.fin) { m.fase = 'fin'; m.dice = finMesa(true); }
  else if (res.r === 'agua') { m.miTurno = false; m.dice = 'Agua. Turno rival…'; if (!m.red) m.espera = setTimeout(turnoCasa, 900); }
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
  const res = recibirTiro(m.flota, m.tocadas, i);
  if (res.r !== 'agua') { const x = i % AGUAS, y = i / AGUAS | 0; c.pendientes.push(...[[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < AGUAS && b < AGUAS).map(([a, b]) => b * AGUAS + a)); }
  if (res.r === 'hundido') c.pendientes = [];
  golpeado(res);
  if (mesa.fase === 'juego' && !mesa.miTurno) mesa.espera = setTimeout(turnoCasa, 900);
}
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

// --- Mensajes del otro teléfono ---
function mensajeMesa(msg) {
  const m = mesa;
  if (msg.k === 'invita') {
    if (!MESAS[msg.j]) return;
    // los dos pidieron revancha a la vez: arranca quien creó la sala
    if (m?.esperando && m.j === msg.j) { if (host) { const semilla = crypto.getRandomValues(new Uint32Array(1))[0]; mandar({ k: 'va', j: msg.j, semilla }); empezarMesa(msg.j, true, semilla); } return; }
    if (ocupado() || m?.fase && m.fase !== 'fin') return mandar({ k: 'no' });
    irA(null); cerrar(); clearInterval(m?.reloj); mesa = { j: msg.j, red: true }; sonar('nace');
    return mostrarMesa(nodo('p', { textContent: `Tu rival te invita a jugar ${MESAS[msg.j]}.` }), fila(bot('Aceptar', () => {
      const semilla = crypto.getRandomValues(new Uint32Array(1))[0];
      mandar({ k: 'va', j: msg.j, semilla }); empezarMesa(msg.j, true, semilla);
    })));
  }
  if (!m?.red) return;
  if (msg.k === 'va' && m.esperando && msg.j === m.j) return empezarMesa(m.j, true, msg.semilla >>> 0);
  if (msg.k === 'no' || msg.k === 'salgo') { cerrarMesa(); decir(msg.k === 'no' ? 'Tu rival está ocupado.' : 'Tu rival salió del juego.'); return lcd(); }
  if (m.j === 'naval') {
    if (msg.k === 'listo') { m.suListo = true; if (m.fase === 'espera') { navalArranca(); pintarNaval(); } return; }
    if (m.fase !== 'juego') return;
    const valido = i => Number.isInteger(i) && i >= 0 && i < AGUAS * AGUAS;
    if (msg.k === 'tiro' && !m.miTurno && valido(msg.i)) { const res = recibirTiro(m.flota, m.tocadas, msg.i); mandar({ k: 'res', i: msg.i, ...res }); return golpeado(res); }
    if (msg.k === 'res' && m.miTurno && valido(msg.i) && ['agua', 'toque', 'hundido'].includes(msg.r)) return resultado(msg.i, { r: msg.r, fin: !!msg.fin, celdas: Array.isArray(msg.celdas) ? msg.celdas.filter(valido) : null });
  }
  if (m.j === 'loteria' && msg.k === 'loteria') {
    if (m.fase === 'juego') return terminarLoteria(false);
    // gritaron casi a la vez: gana quien lo hizo con menos cartas cantadas; empate, quien creó la sala
    if (m.grito !== undefined && (msg.n < m.grito || msg.n === m.grito && !host)) { m.grito = undefined; m.dice = 'Tu rival gritó primero.'; pintarLoteria(); }
  }
}
window.mensajeMesa = mensajeMesa;
window.hayMesa = () => !!mesa;
window.mesaCerrada = () => { if (mesa?.red) { cerrarMesa(); decir('Se cerró la conexión.'); lcd(); } };
for (const [id, j] of [['naval', 'naval'], ['loteria', 'loteria']]) { $(id).onclick = () => abrirMesa(j); $(id + 'red').onclick = () => { irA(null); invitarMesa(j); }; }
