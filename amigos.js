// Estar juntos: con dos teléfonos emparejados, el Mono del otro aparece junto al tuyo y pueden pasear por el pueblo del que creó la sala
// Mensajes { t: 'amigo', k, ... }
let amigo = null;   // { e, nombre, casa, pueblo, pos, salta }
let visita = null;  // { soyVisita, desde }
let enviado = '', datosEnviados = '', posEnviada = '', ultimaPos = 0, espero = false;

const conectados = () => !$('duelo').hidden;
const alAmigo = (k, o = {}) => { try { Red.enviar({ t: 'amigo', k, ...o }); } catch {} };
const esHex = x => /^#[0-9a-f]{6}$/i.test(x);
const num = (x, a, b) => Number.isFinite(x) && x >= a && x <= b;
function leerMono(x) { try { return Juego.leer(JSON.stringify({ app: 'mono', v: 1, criaturas: [x] }))[0]; } catch { return null; } }
function quitarModelo(m) { if (m) { m.grupo.removeFromParent(); m.grupo.traverse(o => o.geometry?.dispose()); } }
function sinModelos() { quitarModelo(amigo?.casa); quitarModelo(amigo?.pueblo); if (amigo) amigo.casa = amigo.pueblo = null; }
function modelo(escala) {
  const m = Criaturas.crear(amigo.e.semilla, amigo.e.tipo, amigo.e.genes); vestir(m, amigo.e); m.grupo.scale.multiplyScalar(escala);
  if (amigo.e.muerta) m.fantasma();
  return m;
}
function saludo() { if (amigo) { amigo.salta = t; const x = amigo.x ?? 0.8, z = amigo.z ?? 0; for (let i = 0; i < 3; i++) setTimeout(() => emitir('corazon', x + Math.random() * 0.6 - 0.3, 1.5, z), i * 180); } }

// --- Lo que le cuento al otro ---
function contarme() {
  if (!conectados()) { enviado = ''; return; }
  const s = Juego.s, clave = [s.id, s.semilla, s.nacida, Juego.fase(), s.forma, Ridiculo.trae(s), s.rango, s.muerta, Espectros.nivel(s), s.brote, s.aletas].join();
  if (clave !== enviado) { enviado = clave; alAmigo('yo', { m: s.nacida ? JSON.parse(JSON.stringify(s)) : null }); }
  if (visita && !visita.soyVisita) { // el anfitrión mantiene al día su pueblo
    const d = JSON.stringify(datosDePaseo()); if (d !== datosEnviados) { datosEnviados = d; alAmigo('pueblo', { d: JSON.parse(d) }); }
  }
}
setInterval(contarme, 1000);
let chisListo = null; const chismesHoy = () => { const k = JSON.stringify([bolsa.chis, Juego.s.id]); if (chisListo?.k !== k) chisListo = { k, d: Chismes.paraVisita() }; return chisListo.d; };
const datosDePaseo = () => ({
  zonas: Object.keys(ZONAS).filter(z => abierta_zona(z)), casa: bolsa.casa || [], panteon: (bolsa.panteon || []).slice(-12).map(({ diario, ...x }) => x), /* el diario es privado */ huerto: Array.from({ length: 6 }, (_, i) => parcela(i)),
  chismes: chismesHoy(),
  monos: Juego.todas.filter(e => e !== Juego.s && e.nacida && !e.muerta).slice(0, 6)
});
function leerDatos(d) {
  const lista = x => Array.isArray(x) ? x : [];
  return {
    chismes: Chismes.leer(d?.chismes),
    zonas: lista(d?.zonas).filter(z => z in ZONAS),
    casa: lista(d?.casa).filter(p => MUEBLES.some(m => m[0] === p?.id) && num(p.x, -5, 5) && num(p.z, -5, 5)).slice(0, 22),
    panteon: lista(d?.panteon).filter(x => Number.isFinite(x?.semilla) && Number.isFinite(x.dias) && typeof x.nombre === 'string' && (x.tipo === null || typeof x.tipo === 'string') && (x.genes === undefined || ['c1', 'c2', 'c3'].every(k => esHex(x.genes?.[k])))).slice(-12).map(x => ({ ...x, nombre: x.nombre.slice(0, 16) })),
    huerto: Array.from({ length: 6 }, (_, i) => { const p = lista(d?.huerto)[i]; return cultivo(p?.c) && Number.isFinite(p.listo) ? { c: p.c, listo: p.listo } : null; }),
    monos: lista(d?.monos).slice(0, 6).map(leerMono).filter(e => e?.nacida && !e.muerta)
  };
}

// --- Invitación ---
const aviso_amigo = Object.assign(document.createElement('div'), { id: 'pasear', hidden: true });
$('lcd').append(aviso_amigo);
function preguntar() {
  const boton = (texto, f) => Object.assign(document.createElement('button'), { textContent: texto, onclick: () => { aviso_amigo.hidden = true; f(); } });
  const p = Object.assign(document.createElement('p'), { textContent: host ? `${amigo?.nombre || 'Tu rival'} quiere venir de visita a tu pueblo.` : `${amigo?.nombre || 'Tu rival'} te invita a pasear por su pueblo.` });
  aviso_amigo.replaceChildren(p, boton('Aceptar', () => { if (host) recibirVisita(); else { espero = true; alAmigo('va'); } }), boton('Ahora no', () => alAmigo('no')));
  aviso_amigo.hidden = false; sonar('nace');
}
function invitarPaseo() {
  if (!conectados() || visita) return;
  if (!Juego.s.nacida || !Juego.s.muerta && Juego.s.durmiendo) return redDice('Tu Mono tiene que estar despierto.');
  espero = true; alAmigo('vamos'); redDice('Invitaste a pasear. Esperando…');
}
function recibirVisita() { // soy el anfitrión
  if (!pueblo) { irA(null); empezarPueblo(); }
  if (!pueblo) return alAmigo('no');
  visita = { soyVisita: false }; datosEnviados = JSON.stringify(datosDePaseo()); posEnviada = '';
  alAmigo('pueblo', { d: JSON.parse(datosEnviados) }); contar_aviso('Llegó tu visita.', 4); saludo();
  if (esAcuatico(Juego.s)) Mar.bucear(); // tu casa está en el mar: se reciben allá
}
function irDeVisita(d) {
  espero = false;
  if (ocupado() || window.hayMesa?.()) return alAmigo('adios');
  const alMar = !!amigo && esAcuatico(amigo.e);
  if (alMar && !Mar.puedo()) { alAmigo('nonada'); redDice(Mar.NO_SE); sonar('no'); decir(Mar.NO_SE); return lcd(); }
  window.visitaDatos = leerDatos(d); irA(null); empezarPueblo();
  if (!pueblo) { window.visitaDatos = null; return alAmigo('adios'); }
  visita = { soyVisita: true, desde: Date.now() }; posEnviada = '';
  contar_aviso(`Estás en el pueblo de ${amigo?.nombre || 'tu amigo'}.`, 4);
  if (alMar) Mar.bucear();
}
function terminarVisita() { // el otro se fue, o se cortó
  if (!visita) return;
  if (visita.soyVisita && pueblo) return salirPueblo(); // alSalirPueblo hace el resto
  visita = null; quitarModelo(amigo?.pueblo); if (amigo) amigo.pueblo = null;
  if (pueblo) contar_aviso('Tu visita se fue.', 4);
}
window.alSalirPueblo = () => {
  if (!visita) return;
  const fue = visita; visita = null; window.visitaDatos = null;
  quitarModelo(amigo?.pueblo); if (amigo) { amigo.pueblo = amigo.pos = null; }
  alAmigo('adios');
  if (!fue.soyVisita) return;
  let texto = 'Volviste a casa.';
  if (Date.now() - fue.desde > 20000 && bolsa.paseo !== hoy()) { bolsa.paseo = hoy(); bolsa.monedas += 15; guardarBolsa(); texto = 'Te dieron un regalito: +15 monedas.'; }
  setTimeout(() => { decir(texto); lcd(); });
};

// --- Mensajes ---
window.mensajeAmigo = m => {
  if (m.k === 'yo') {
    const e = m.m && leerMono(m.m), nueva = !amigo && e;
    sinModelos();
    if (!e) return void (amigo = null);
    amigo = { desde: Date.now(), ...amigo, e, nombre: nombreDe(e) };
    if (nueva) { enviado = ''; setTimeout(saludo, 400); decir(`Llegó ${amigo.nombre}.`); if (!ocupado()) lcd(); }
    return;
  }
  if (m.k === 'vamos') { if (espero && host) return recibirVisita(); if (espero) return; if (window.hayMesa?.() || ocupado() && !(host && pueblo) || visita) return alAmigo('no'); return preguntar(); }
  if (m.k === 'va') { if (host && espero) { espero = false; recibirVisita(); } return; }
  if (m.k === 'nonada') { if (visita && !visita.soyVisita) { visita = null; quitarModelo(amigo?.pueblo); if (amigo) amigo.pueblo = amigo.pos = null; if (pueblo) contar_aviso('Tu visita no sabe nadar y no pudo venir.', 5); } return; }
  if (m.k === 'no') { espero = false; redDice('Ahora no puede pasear.'); if (ocupado()) return; decir('Ahora no puede pasear.'); return lcd(); }
  if (m.k === 'pueblo') {
    if (visita?.soyVisita && pueblo) {
      const d = leerDatos(m.d); Object.assign(pueblo.visita, { casa: d.casa, huerto: d.huerto }); window.visitaDatos = pueblo.visita; return pintarMuebles();
    }
    if (espero && !host) irDeVisita(m.d);
    return;
  }
  if (m.k === 'pos' && visita && amigo && num(m.x, -30, 30) && num(m.z, -30, 30) && num(m.r, -7, 7)) { amigo.pos = { x: m.x, z: m.z, r: m.r, dentro: !!m.d, mar: !!m.a, equipo: ['snorkel', 'escafandra'].includes(m.e) ? m.e : '' }; return; }
  if (m.k === 'hola') return saludo();
  if (m.k === 'adios') { espero = false; return terminarVisita(); }
};
window.amigoCerrado = () => { if (amigo && Date.now() - amigo.desde > 40000) Travesuras.poner(amigo.nombre, 15 + Math.random() * 90); espero = false; aviso_amigo.hidden = true; terminarVisita(); sinModelos(); amigo = null; enviado = ''; };

// Los mimos que le haces al tuyo, el otro los ve
const eventoAntes = window.evento;
window.evento = (nombre, ...x) => { eventoAntes?.(nombre, ...x); if (nombre === 'mimo' && conectados()) alAmigo('hola'); };

window.amigoCerca = P => visita && amigo?.pueblo && amigo.pos?.dentro === P.dentro && !!amigo.pos.mar === !!P.enMar && Math.hypot(P.x - amigo.x, P.z - amigo.z) < 1.4
  ? { texto: amigo.nombre, l: [['¡Hola!', () => { alAmigo('hola'); saludo(); P.salta = t; }]] } : null;
window.amigoActual = () => amigo?.nombre || null;
window.nombreAmigo = () => amigo && (visita ? amigo.pueblo : amigo.casa?.grupo.visible) ? amigo.nombre : null;

// --- Dibujarlos ---
window.cuadroAmigos = () => {
  const P = pueblo, enCasa = !!amigo && !visita && !ocupado() && Juego.s.nacida;
  if (amigo?.casa) amigo.casa.grupo.visible = enCasa;
  if (enCasa) {
    if (!amigo.casa) { amigo.casa = modelo(0.85); escena.add(amigo.casa.grupo); }
    const g = amigo.casa.grupo, brinca = t - amigo.salta < 0.8;
    const enAgua = esAcuatico(Juego.s); // mi casa es el mar: el que no nada trae escafandra, y al revés
    Mar.traje(amigo.casa, esAcuatico(amigo.e) ? enAgua ? '' : 'pecera' : enAgua && !amigo.e.muerta ? 'escafandra' : '');
    amigo.x = 0.78 + Math.sin(t * 0.6) * 0.08; amigo.z = 0;
    g.position.set(amigo.x, (amigo.e.muerta ? 0.3 : esVolador(amigo.e) ? 0.4 + Math.sin(t * 3) * 0.07 : 0) + (brinca ? Math.abs(Math.sin((t - amigo.salta) * 8)) * 0.4 : Math.abs(Math.sin(t * 2.2)) * 0.03), 0);
    g.rotation.y = -0.35 + Math.sin(t * 0.8) * 0.2;
    if (esVolador(amigo.e)) amigo.casa.alas.forEach(x => x.g.rotation.y = x.sx * (0.5 + Math.sin(t * 16) * 0.65));
    c.grupo.position.x = c.grupo.position.x * 0.35 - 0.72; c.grupo.scale.multiplyScalar(Juego.s.muerta ? 1 : 0.85);
  }
  if (!visita || !P) return;
  if (amigo?.pos) {
    if (!amigo.pueblo) { amigo.pueblo = modelo(0.72); amigo.x = amigo.pos.x; amigo.z = amigo.pos.z; }
    if (amigo.pos.mar && !P.mar) return; // todavía no he bajado al mar
    const g = amigo.pueblo.grupo, piso = amigo.pos.mar ? P.mar.g : amigo.pos.dentro ? P.interior : P.g, dx = amigo.pos.x - amigo.x, dz = amigo.pos.z - amigo.z, anda = Math.hypot(dx, dz) > 0.04;
    if (g.parent !== piso) { piso.add(g); amigo.x = amigo.pos.x; amigo.z = amigo.pos.z; }
    amigo.x += dx * 0.25; amigo.z += dz * 0.25;
    const brinca = t - amigo.salta < 0.8;
    if (esVolador(amigo.e)) amigo.pueblo.alas.forEach(x => x.g.rotation.y = x.sx * (0.5 + Math.sin(t * 18) * 0.65));
    g.position.set(amigo.x, (amigo.e.muerta ? 0.3 : esVolador(amigo.e) ? 0.5 : 0) + (brinca ? Math.abs(Math.sin((t - amigo.salta) * 8)) * 0.45 : anda ? Math.abs(Math.sin(t * 12)) * 0.16 : 0), amigo.z);
    g.rotation.y = amigo.pos.r;
    if (amigo.pos.mar) g.position.y = 0.45 + Math.sin(t * 2.2 + 2) * 0.1;
    Mar.traje(amigo.pueblo, amigo.pos.mar ? amigo.pos.equipo : esAcuatico(amigo.e) ? 'pecera' : '');
  }
  if (t - P.salta < 0.8) P.m.grupo.position.y = Math.abs(Math.sin((t - P.salta) * 8)) * 0.45;
  if (t - ultimaPos > 0.1) {
    const p = { x: +P.x.toFixed(2), z: +P.z.toFixed(2), r: +P.m.grupo.rotation.y.toFixed(2), d: P.dentro, a: !!P.enMar, e: P.equipo || '' }, s = JSON.stringify(p);
    if (s !== posEnviada || t - ultimaPos > 1) { posEnviada = s; ultimaPos = t; alAmigo('pos', p); }
  }
};
$('visita').onclick = invitarPaseo;
