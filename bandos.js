// La salita de Guerra de pintura con amigos: 2 o 3 teléfonos. Quien la abre es el centro; si suma a un tercero, le pasa los mensajes al otro.
// Cables: 1 es la conexión de siempre (Red), 2 es la del tercero (solo la tiene quien lo sumó).
window.Bandos = (() => {
  const Tercero = hacerRed(); let S = null, dos = false, somosTres = 0, buscando = false, enJuego = null;
  const uno = () => !$('duelo').hidden, cables = () => [...(uno() ? [1] : []), ...(dos ? [2] : [])], alCable = (c, o) => (c === 2 ? Tercero : Red).enviar(o), yoMero = () => nombreDe(Juego.s), cfg = () => bolsa.pinturaRed ??= { modo: 'todos', monos: 6, bots: 4 };
  const manda = (o, salvo) => { if (S && !S.jefe) return Red.enviar(o); cables().forEach(c => c !== salvo && alCable(c, o)); };

  // en la salita no hay cómo tocarlo para despertarlo: si se durmió, se levanta para jugar con los amigos
  const puede = () => { const s = Juego.s; if (!s.muerta && s.durmiendo && !s.enfermo && s.n.energia >= 15) Juego.despertar(); return Pintura.puede(); };

  // --- Quien abre la sala ---
  function abrir() {
    if (!cables().length) { irA('jugar'); if ($('red').hidden) $('otrotel').click(); return redDice('Conéctate con un amigo y luego toca Pintura. Ahí puedes sumar a otro.'); }
    const no = puede(); if (no) { sonar('no'); return brindis(no); } if (ocupado()) return;
    S = { jefe: true, s: crypto.getRandomValues(new Uint32Array(1))[0], p: 0, gente: {}, v: 0 }; difundir(); pintar();
  }
  const amigos = () => cables().map(c => S.gente[c]).filter(g => g && !g.fuera && g.nombre);
  function difundir() { for (const c of cables()) { const g = S.gente[c] ??= {}; if (!g.fuera) alCable(c, { t: 'pinta', k: 'sala', s: S.s, v: S.v, tres: dos ? 1 : 0, yo: yoMero(), modo: cfg().modo, monos: cfg().monos, bots: cfg().bots, p: S.p, g: cables().filter(o => o !== c && S.gente[o]?.nombre && !S.gente[o].fuera).map(o => S.gente[o].nombre) }); } }
  function cambia(f) { f(); S.v++; Object.values(S.gente).forEach(g => g.listo = false); if (cfg().modo === 'equipo') S.p = 0; guardarBolsa(); sonar('mimo'); difundir(); pintar(); }
  function empezar() {
    const l = cables().filter(c => { const g = S.gente[c]; return g?.nombre && !g.fuera; }), c = cfg(), equipo = c.modo === 'equipo', H = l.length + 1; if (!l.length || l.some(k => !S.gente[k].listo)) return; if (S.p > bolsa.monedas) return brindis('No te alcanza para la apuesta.');
    const no = puede(); if (no) { sonar('no'); return brindis(no); }
    cerrarMesa(); const m = Pintura.crear({ s: S.s, equipo, bots: equipo ? c.bots : Math.max(0, c.monos - H), puesta: S.p, amigos: l.map(k => ({ e: S.gente[k].e })) }); if (!m) return; enJuego = {}; l.forEach((k, i) => { enJuego[k] = i + 1; alCable(k, { ...m, tu: i + 1 }); });
  }

  // --- La pantallita ---
  const grupo = (titulo, ops, val, alTocar) => [nodo('p', { textContent: titulo }), fila(...ops.map(([v, t]) => { const b = bot(t, () => alTocar(v)); b.setAttribute('aria-pressed', v === val); b.className = 'op'; return b; }))];
  function tienda() { return fila(...['escudo', 'broquel', 'bazuca'].map(id => { const p = PODERES.find(x => x[0] === id); return bot(`${p[1]} x${tengo(id)} $${p[2]}`, () => { Pintura.comprar(id); pintar(); }); })); }
  const reglas = (modo, monos, bots, H, p) => modo === 'equipo' ? `Juntos contra ${bots} bots. Si atrapan a uno, llévenle una esponja.` : `Todos contra todos${monos > H ? `, con ${monos - H} bots` : ', sin bots'}.${p ? ` Cada quien pone ${p} monedas; se las lleva quien quede mejor.` : ''}`;
  function pintar() {
    if (!S) return; clearInterval(mesa?.reloj); mesa = { j: 'pintura', fase: 'sala', alSalir: dejarSala }; const c = cfg();
    if (!S.jefe) { const caro = S.p > bolsa.monedas; return mostrarMesa(nodo('p', { className: 'titulo', textContent: 'Guerra de pintura' }), nodo('p', { textContent: `${S.yo} te invita${S.g.length ? `. También va ${S.g.join(' y ')}` : ''}.` }), nodo('p', { textContent: reglas(S.modo, S.monos, S.bots, S.g.length + 2, S.p) }), nodo('p', { textContent: `Para la guerra (tienes $${bolsa.monedas}):` }), tienda(), ...(caro ? [nodo('p', { textContent: 'No te alcanza para la apuesta. Dile que la baje.' })] : []), fila(Object.assign(bot(S.listo ? `Esperando a ${S.yo}…` : '¡Estoy listo!', () => { const no = puede(); if (no) { sonar('no'); return brindis(no); } S.listo = true; Red.enviar({ t: 'pinta', k: 'listo', s: S.s, v: S.v, mono: Juego.s }); sonar('nace'); pintar(); }, 'grandote'), { disabled: caro || S.listo }))); }
    const l = cables(), H = amigos().length + 1, listos = amigos().length && amigos().every(g => g.listo), tope = Math.min(bolsa.monedas, ...amigos().map(g => g.monedas ?? 0));
    mostrarMesa(nodo('p', { className: 'titulo', textContent: 'Guerra de pintura' }),
      ...l.map(k => { const g = S.gente[k] || {}, t = g.nombre || 'Tu amigo'; return nodo('p', { className: 'amigo' }, `${t}: ${g.fuera ? 'no está en la sala' : g.ocupado ? 'está ocupado' : !g.nombre ? 'llamando…' : g.listo ? '¡listo!' : 'viendo las reglas'} `, ...(g.fuera || g.ocupado ? [bot('Llamar', () => { S.gente[k] = {}; difundir(); pintar(); })] : [])); }),
      ...(l.length < 2 ? [fila(bot('+ Otro amigo', sumar))] : []),
      fila(Object.assign(bot(listos ? `¡A pintar! (${H})` : 'Esperando a que estén listos', empezar, 'grandote'), { disabled: !listos })),
      ...grupo('¿Cómo juegan?', [['todos', 'Todos contra todos'], ['equipo', 'Equipo contra bots']], c.modo, v => cambia(() => c.modo = v)),
      ...(c.modo === 'equipo' ? grupo('¿Cuántos bots?', [3, 4, 5, 6].map(n => [n, n]), c.bots, v => cambia(() => c.bots = v)) : [...grupo('¿Cuántos Monos en total?', [[0, 'Sin bots'], ...[4, 5, 6, 7, 8].map(n => [n, n])], c.monos, v => cambia(() => c.monos = v)), ...grupo(`Apuesta (tienes ${bolsa.monedas})`, APUESTAS.filter(n => n <= tope).map(n => [n, n || 'Nada']), S.p, v => cambia(() => S.p = v))]),
      nodo('p', { textContent: 'Para la guerra:' }), tienda());
  }
  function dejarSala() { if (S) { if (S.jefe) manda({ t: 'pinta', k: 'cierra', s: S.s }); else Red.enviar({ t: 'pinta', k: 'fuera', s: S.s }); } S = null; enJuego = null; if (mesa?.j === 'pintura') cerrarMesa(); }
  function otra() { // al acabar una guerra se regresa a la salita
    if (!S || !cables().length) return; enJuego = null; if (S.jefe) return abrir(); mesa = { j: 'pintura', fase: 'sala', alSalir: dejarSala }; mostrarMesa(nodo('p', { className: 'titulo', textContent: 'Guerra de pintura' }), nodo('p', { textContent: `Esperando a que ${S.yo} arme la otra…` })); }

  // --- Sumar al tercero: cara a cara, igual que siempre ---
  function sumar() { if (buscando || dos && uno()) return;
    // si se fue el primero y quedó el tercero, el lugar libre es el de siempre
    if (dos) { $('red').hidden = false; $('sala').hidden = true; return Red.conectar(); }
    buscando = true; const r = $('red'), t = $('texto'); r.hidden = false; t.hidden = false; $('cerrargrande').before(t); $('mio').value = $('suyo').value = ''; redDice('Que tu otro amigo toque Conectar y pongan los teléfonos frente a frente.'); Tercero.conectar(); }
  function guardar() { buscando = false; $('cortar').parentNode.before($('texto')); $('texto').hidden = uno(); $('qr').hidden = true; $('grande').classList.remove('visto'); $('mio').value = $('suyo').value = ''; }
  function dejar() { Tercero.cortar(); guardar(); redDice('Conectados.'); pintar(); }
  Object.assign(Tercero.en, { video: Red.en.video, estado: redDice, qr: c => Red.en.qr(c), visto: () => Red.en.visto(), reinicio: () => Red.en.reinicio(), ciego: x => Red.en.ciego(x),
    abierto() { dos = true; guardar(); avisar(uno() ? 3 : 2); Tercero.enviar({ t: 'amigo', k: 'yo', m: Juego.s.nacida ? Juego.s : null }); sonar('nace'); redDice('¡Ya son tres!'); if (S?.jefe) { S.gente[2] = {}; S.v++; difundir(); pintar(); } },
    mensaje(m) { if (m.t === 'pinta') return mensaje(m, 2); if (m.t === 'mesa' && m.k === 'invita') Tercero.enviar({ t: 'mesa', k: 'no' }); if (m.t === 'amigo' && m.k === 'vamos') Tercero.enviar({ t: 'amigo', k: 'no' }); if (['mesa', 'reto', 'invita', 'cria', 'listo', 'jefe'].includes(m.t) || m.t === 'amigo' && ['vamos', 'tabrir', 'recado'].includes(m.k)) Tercero.enviar({ t: 'pinta', k: 'solo' }); },
    cerrado() { cortado(2); } });

  // --- Mensajes ---
  function avisar(n) { ponTres(n); cables().forEach(c => alCable(c, { t: 'pinta', k: 'tres', n })); }
  function ponTres(n) { somosTres = n === 3 || n === 2 ? n : 0; window.ConAmigos?.pintar(); }
  function mensaje(m, c) {
    if (m.k === 'solo') return brindis('De a tres, por ahora solo Guerra de pintura.');
    if (m.k === 'tres') return dos ? undefined : ponTres(m.n);
    if (m.k === 'sala') return invitan(m, c);
    if (!S || m.s !== S.s) return;
    if (S.jefe) {
      const g = S.gente[c] ??= {};
      if (m.k === 'aqui') { Object.assign(g, { nombre: String(m.n).slice(0, 24), monedas: Math.max(0, +m.m || 0), ocupado: false }); if (S.p > g.monedas) S.p = 0; if (!pintura) { difundir(); pintar(); } return; }
      if (m.k === 'ocupado') { g.ocupado = true; return pintura || pintar(); }
      if (m.k === 'fuera') { g.fuera = true; g.listo = false; if (!pintura) { difundir(); pintar(); } return; }
      if (m.k === 'listo') { if (m.v !== S.v || pintura) return; let e; try { [e] = Juego.leer(JSON.stringify({ app: 'mono', v: 1, criaturas: [m.mono] })); } catch {} if (!e?.nacida) return; g.e = e; g.listo = true; sonar('nace'); return pintar(); }
      const id = enJuego?.[c]; if (!id) return; if (['p', 't', 'h', 'e', 'c'].includes(m.k)) manda(m, c); return Pintura.mensaje(m, id);
    }
    if (m.k === 'cierra') { const n = S.yo; S = null; if (mesa?.j === 'pintura') { cerrarMesa(); decir(`${n} cerró la sala.`); lcd(); } return; }
    if (m.k === 'mundo') { if (pintura?.fase === 'final') Pintura.libre(); if (!S.listo || ocupado()) return; cerrarMesa(); if (!Pintura.unirse(m)) { decir('No llegó bien la partida. ¿Tienen la misma versión?'); lcd(); } return; }
    Pintura.mensaje(m, 0);
  }
  function invitan(m, c) {
    // si los dos abren sala a la vez, manda quien trae al tercero; si no, quien creó la conexión
    if (dos || S?.jefe && !m.tres && host) { if (!S?.jefe) { if (!ocupado() && !mesa) abrir(); } else if (!pintura) difundir(); return; }
    if (c !== 1) return; const igual = S && !S.jefe && S.s === m.s; if (!igual && (pintura?.fase === 'final' || pintura && !pintura.red)) Pintura.libre(); if (ocupado() || mesa && mesa.j !== 'pintura' && mesa.fase && mesa.fase !== 'fin') return Red.enviar({ t: 'pinta', k: 'ocupado', s: m.s }), igual || (S = null);
    const n = (v, a, b) => Math.max(a, Math.min(b, Math.round(+v) || 0)); if (!igual) sonar('nace'); S = { jefe: false, s: m.s, v: m.v, yo: String(m.yo).slice(0, 24), modo: m.modo === 'equipo' ? 'equipo' : 'todos', monos: n(m.monos, 0, 8), bots: n(m.bots, 1, 6), p: APUESTAS.includes(m.p) ? m.p : 0, g: (Array.isArray(m.g) ? m.g : []).slice(0, 1).map(x => String(x).slice(0, 24)), listo: igual && S.listo && S.v === m.v };
    irA(null); cerrar(); if (!igual) Red.enviar({ t: 'pinta', k: 'aqui', s: S.s, n: yoMero(), m: bolsa.monedas }); pintar();
  }
  function cortado(c) {
    if (c === 2) { if (buscando) guardar(); dos = false; Tercero.cortar(); } if (c === 2) avisar(0); else if (dos) avisar(2); else ponTres(0); const id = enJuego?.[c]; if (enJuego) delete enJuego[c];
    if (S && !S.jefe && c === 1) { S = null; if (mesa?.j === 'pintura') cerrarMesa(); return Pintura.cortado(0); }
    if (S?.jefe) { delete S.gente[c]; if (id) Pintura.cortado(id); if (!pintura && mesa?.j === 'pintura') { const queda = c === 1 ? dos : uno(); if (queda) { S.v++; setTimeout(() => { if (S?.jefe && !pintura) { difundir(); pintar(); } }, 60); } else dejarSala(); } }
  }
  function colgar() { if (pintura?.red && pintura.fase !== 'final') { S?.jefe ? manda({ t: 'pinta', s: S.s, k: 'adios' }) : 0; Pintura.salir(); } dejarSala(); if (buscando) guardar(); dos = false; Tercero.cortar(); ponTres(0); }
  function abierto() { if (dos) { avisar(3); } if (S?.jefe && !pintura) { S.gente[1] = {}; S.v++; difundir(); pintar(); } }
  $('pinturared').onclick = abrir;
  return { abrir, abierto, otra, dejarSala, manda, mensaje, cortado, colgar, dejar, recibir: t => Tercero.recibir(t), foto: () => Tercero.foto(), get tres() { return somosTres; }, get buscando() { return buscando; }, get sala() { return S; } };
})();
