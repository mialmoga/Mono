// Entrenar la mente de tu Mono y duelos entre Monos, sobre la misma mesa de juegos
function sentar(juego, criaturas, nombres, volver) {
  irA(null); cerrar(); accion = null;
  const modelos = criaturas.map((e, i) => {
    if (!e) return { grupo: new THREE.Group(), ojos: [] }; // tu lugar: no hay Mono
    const m = Criaturas.crear(e.semilla, e.tipo, e.genes); vestir(m, e); escena.add(m.grupo);
    m.grupo.scale.multiplyScalar(0.8); m.grupo.position.x = i ? 1.2 : -1.2; m.grupo.rotation.y = i ? -0.7 : 0.7;
    return m;
  });
  const j = JUEGOS.find(x => x.id === juego);
  partida = { juego: j, e: j.nuevo(), yo: null, criaturas: criaturas.filter(Boolean), modelos, nombres: nombres || modelos.map(m => m.nombre), t0: -9, pagado: true, volver };
  document.body.classList.add('peleando'); $('partida').hidden = false; $('nombre').textContent = j.nombre;
  return partida;
}
// Llama a f más tarde, solo si sigue la misma partida
const luego = (p, ms, f) => setTimeout(() => { if (partida === p) f(); }, ms);
const boton = (texto, accion) => { const b = document.createElement('button'); b.textContent = texto; b.onclick = accion; return b; };
const puedeJugarMente = s => !s.nacida ? 'Primero tiene que nacer.' : s.muerta ? null : s.durmiendo ? 'Está dormido. Tócalo dos veces para despertarlo.' : s.enfermo ? 'Se siente mal. Cúralo primero.' : s.n.energia < 4 ? 'Necesita dormir antes de jugar.' : null;
function permiso() {
  Juego.avanzar(); const no = puedeJugarMente(Juego.s);
  if (no) { decir(no); sonar('no'); lcd(); }
  return !no;
}

// --- Jugar contigo: aprende de tus jugadas ---
function contigo(juego, revancha = 0) {
  if (!permiso()) return false;
  const s = Juego.s, nombre = nombreDe(s);
  Juego.aprender(null, null, 4);
  const p = sentar(juego, [null, s], ['Tú', nombre], true);
  p.bot = true; p.pagado = false;
  p.otra = () => { terminar(true); contigo(juego, revancha + 1); };
  const r = () => Math.random();
  if (juego === 'gato') {
    p.e.turno = revancha % 2; // se turnan para empezar
    const piensa = () => luego(p, 600, () => {
      if (p.e.fin !== null || p.e.turno !== 1) return;
      let m = s.gato || Mente.nuevoGato();
      const t = [...p.e.t], v = Mente.elegir(m, t, 1, r);
      Juego.aprender('gato', Mente.ensenar(m, t, 1, Mente.leccion(m, t, 1), 0.12)); // se corrige solo
      mover(1, v);
    });
    p.antesDe = (j, v) => { if (j === 0) Juego.aprender('gato', Mente.ensenar(s.gato || Mente.nuevoGato(), [...p.e.t], 0, v, 0.2)); }; // te imita
    p.alMover = j => {
      if (p.e.fin !== null) { s.gato.n++; Juego.guardar(); pintar(); } else if (j === 0) piensa();
    };
    pintar(); if (p.e.turno === 1) piensa();
  } else {
    p.e.meta = 5; p.leidas = 0; p.tiradas = 0; let antes = null;
    p.alMover = (j, v) => {
      if (j !== 0) return;
      const m = s.ppt || Mente.nuevoPpt(), suya = Mente.contraTi(m, antes, r); // decide sin ver tu tirada
      Juego.aprender('ppt', Mente.apuntar(m, antes, v)); antes = v;
      p.tiradas++; if (suya === (v + 1) % 3) p.leidas++;
      mover(1, suya);
    };
    p.nota = () => p.tiradas ? `Te leyó ${p.leidas} de ${p.tiradas}.` : 'Al primero que llegue a 5.';
    pintar();
  }
  return true;
}

// --- Repetir en pantalla una serie ya calculada ---
function mostrarSerie(juego, criaturas, serie, alTerminar, volver) {
  const p = sentar(juego, criaturas, null, volver);
  p.replay = true; p.e.meta = 99;
  const marca = [0, 0];
  p.nota = () => juego === 'gato' ? `Juegos ${marca[0]} a ${marca[1]}.` : '';
  const jugadas = [...serie.jugadas], ritmo = juego === 'gato' ? 650 : Math.min(800, 16000 / jugadas.length * 2);
  const sigue = () => {
    const x = jugadas.shift();
    if (!x) {
      p.e.fin = serie.ganador; const [mayor, menor] = [...serie.puntos].sort((a, b) => b - a);
      p.final = `${serie.rapido ? `Empate ${serie.puntos.join(' a ')}: ${p.nombres[serie.ganador]} piensa más rápido y gana.` : `¡Gana ${p.nombres[serie.ganador]} ${mayor} a ${menor}!`} ${alTerminar() || ''}`;
      SONIDOS.gana(); return pintar();
    }
    if (x[0] === 'empieza' || x[0] === 'otra') { p.e = p.juego.nuevo(); p.e.turno = x[1]; pintar(); }
    else {
      mover(x[0], x[1]);
      if (juego === 'gato' && p.e.fin !== null && p.e.fin >= 0) marca[p.e.fin]++;
      if (juego === 'gato') pintar();
    }
    luego(p, juego === 'gato' ? (p.e.fin !== null ? 1400 : ritmo) : p.e.elec[0] !== null ? 20 : ritmo, sigue);
  };
  pintar(); luego(p, 700, sigue);
}

function practicaGato() {
  if (!permiso()) return;
  const s = Juego.s, antes = s.gato || Mente.nuevoGato(), r = Mente.practicarGato(antes, crypto.getRandomValues(new Uint32Array(1))[0]);
  const m0 = Mente.maestriaGato(antes), m1 = Mente.maestriaGato(r.mente);
  Juego.aprender('gato', r.mente, 4);
  const p = sentar('gato', [null, s], r.yo ? ['Maestra', nombreDe(s)] : [nombreDe(s), 'Maestra'], true);
  if (!r.yo) { p.modelos.reverse(); p.modelos[0].grupo.position.x = -1.2; p.modelos[0].grupo.rotation.y = 0.7; }
  p.replay = true; p.e.turno = 0;
  const jugadas = [...r.jugadas];
  p.nota = () => `Maestría ${m0}% → ${m1}%.`;
  p.otra = () => { terminar(true); practicaGato(); };
  const sigue = () => { const x = jugadas.shift(); if (!x) return; mover(x[0], x[1]); luego(p, 450, sigue); };
  pintar(); luego(p, 500, sigue);
}

// --- Menú ---
const rivales = () => [...Juego.presentes, ...Juego.caja].filter(e => e.nacida && e !== Juego.s);
function pintarMente() {
  const s = Juego.s, gato = $('mentejuego').value === 'gato';
  $('mentenota').textContent = gato ? `${nombreDe(s)}: maestría ${Mente.maestriaGato(s.gato || Mente.nuevoGato())}%, ${s.gato?.n || 0} partidas.`
    : `${nombreDe(s)}: astucia ${Math.round(Mente.astucia(s.ppt || Mente.nuevoPpt()) * 100)}%, ${s.ppt?.n || 0} tiradas.`;
  $('mentesola').hidden = !gato;
}
$('mentebtn').onclick = () => {
  if (!$('mentesel').hidden) { $('mentesel').hidden = true; return; }
  Juego.avanzar(); cerrar(); $('jugar').hidden = $('red').hidden = $('labsel').hidden = true;
  if (!Juego.s.nacida) { decir('Primero tiene que nacer.'); return lcd(); }
  $('menterival').replaceChildren(new Option('Rival salvaje', 'salvaje'), ...rivales().map(e => new Option(nombreDe(e), e.id)));
  pintarMente(); $('mentesel').hidden = false; $('mentesel').scrollIntoView({ block: 'nearest' });
};
$('mentejuego').onchange = pintarMente;
$('mentecontigo').onclick = () => contigo($('mentejuego').value);
$('mentesola').onclick = practicaGato;
$('menteduelo').onclick = () => {
  if (!permiso()) return;
  const s = Juego.s, juego = $('mentejuego').value;
  let rival = rivales().find(e => String(e.id) === $('menterival').value);
  if (!rival) { // el salvaje llega con algo de práctica
    rival = salvaje();
    let g = Mente.nuevoGato();
    for (let i = Math.floor(Math.random() * 25); i > 0; i--) g = Mente.practicarGato(g, rival.semilla + i).mente;
    rival.gato = g;
    let m = Mente.nuevoPpt(), antes = null;
    for (let i = Math.floor(Math.random() * 40); i > 0; i--) { const v = Math.floor(Math.random() * 3) % (2 + rival.semilla % 2); m = Mente.apuntar(m, antes, v); antes = v; }
    rival.ppt = m;
  }
  Juego.aprender(null, null, 4);
  const serie = Mente.simular(juego, [s, rival], crypto.getRandomValues(new Uint32Array(1))[0]);
  mostrarSerie(juego, [s, rival], serie, () => {
    const pleito = Rivales.fin(s, rival, serie.ganador === 0);
    if (serie.ganador !== 0 || !rival.salvaje) return pleito;
    window.evento?.('ganar');
    bolsa.monedas += 5; guardarBolsa(); return '+5 monedas.' + pleito;
  }, true);
};
for (const x of document.querySelectorAll('nav button, #explorar, #abrirjuegos, #lluviaya, #laberinto')) x.addEventListener('click', () => $('mentesel').hidden = true);
