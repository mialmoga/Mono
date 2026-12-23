// El torneo de la arena y las zonas que se abren al ganarlo
const RIVALES = [ // [nombre, disciplina, semilla, nivel, práctica, fuerza, premio]
  ['Nico', 'arcade', 11111, 0.25, 0, 4, 25], ['Lola', 'laberinto', 22222, 0, 8, 6, 35], ['Beto', 'gato', 33333, 0, 8, 8, 45],
  ['Maru', 'arcade', 44444, 0.7, 0, 13, 60], ['Kike', 'laberinto', 55555, 0, 28, 14, 80], ['Sol la campeona', 'arcade', 66666, 1, 0, 20, 200]];
const DISCIPLINA = { arcade: 'pelea arcade', laberinto: 'carrera de laberinto', gato: 'gato' };
const ZONAS = { bosque: 2, playa: 4 }; // victorias que pide cada una
const vencidos = () => bolsa.torneo || 0;
const abierta_zona = z => window.visitaDatos ? window.visitaDatos.zonas.includes(z) : vencidos() >= ZONAS[z] || z === 'playa' && esAcuatico(Juego.s); // de visita manda el pueblo del otro; los acuáticos siempre llegan al mar

const mentes = new Map();
function retador(i) {
  const [nombre, disciplina, semilla, , practica, fuerza] = RIVALES[i];
  const e = { id: semilla, semilla, tipo: null, nacida: true, edad: 150, fuerza, velocidad: fuerza, defensa: fuerza, forma: null, muerta: false, salvaje: true };
  if (i === 5) e.poder = 'escudo';
  if (!mentes.has(i)) {
    if (disciplina === 'laberinto') { let c = Cerebro.nuevo(); for (let k = 0; k < practica; k++) c = Cerebro.practicar(c, semilla + k * 7919).cerebro; mentes.set(i, c); }
    if (disciplina === 'gato') { let c = Mente.nuevoGato(); for (let k = 0; k < practica; k++) c = Mente.practicarGato(c, semilla + k * 7919).mente; mentes.set(i, c); }
  }
  if (disciplina === 'laberinto') e.lab = mentes.get(i);
  if (disciplina === 'gato') e.gato = mentes.get(i);
  return e;
}
// Lo que pasa al terminar una competencia del torneo
function resultadoTorneo(i, gane) {
  if (!gane) return 'Entrena y vuelve a intentarlo.';
  if (i < vencidos()) { bolsa.monedas += 10; guardarBolsa(); return '+10 monedas'; } // revancha
  const premio = RIVALES[i][6];
  bolsa.torneo = i + 1; bolsa.monedas += premio; guardarBolsa(); window.evento?.('torneo'); window.revisarPremios?.();
  const zona = Object.keys(ZONAS).find(z => ZONAS[z] === bolsa.torneo);
  if (bolsa.torneo === RIVALES.length) {
    if (!bolsa.comprados.includes('laurel')) { bolsa.comprados.push('laurel'); guardarBolsa(); }
    return `+${premio}. ¡Eres campeón del pueblo! Ganaste el laurel.`;
  }
  return `+${premio}.${zona ? ` ¡Se abrió ${zona === 'bosque' ? 'el bosque' : 'la playa'}!` : ''}`;
}
function competir(i) {
  Juego.avanzar(); const mio = Juego.s;
  if (!Juego.puedePelear(mio)) return contar_aviso('Necesita estar despierto, sano y con energía.');
  cerrarMenu();
  const rival = retador(i), disciplina = RIVALES[i][1], volver = pausarPueblo();
  if (disciplina === 'arcade') {
    empezarLucha(mio, rival); lucha.nivel = RIVALES[i][3]; lucha.lugar = 'torneo';
    lucha.alTerminar = gane => resultadoTorneo(i, gane); lucha_despues = volver;
    return;
  }
  if (!mio.muerta) Juego.cansar(6);
  const semilla = crypto.getRandomValues(new Uint32Array(1))[0];
  alSalirJuego = volver;
  if (disciplina === 'laberinto') carreraLab([mio, rival], semilla, g => resultadoTorneo(i, g === 0) + Rivales.fin(mio, rival, g === 0));
  else { const serie = Mente.simular('gato', [mio, rival], semilla); mostrarSerie('gato', [mio, rival], serie, () => resultadoTorneo(i, serie.ganador === 0) + Rivales.fin(mio, rival, serie.ganador === 0)); }
}
function abrirArena() {
  const lista = document.createElement('div');
  RIVALES.forEach(([nombre, disciplina, , , , , premio], i) => {
    const ya = i < vencidos(), toca = i === vencidos(), b = document.createElement('button'); b.className = 'rival';
    b.textContent = `${ya ? '★' : toca ? '▶' : '✕'} ${nombre}: ${DISCIPLINA[disciplina]} ${ya ? '(revancha)' : '$' + premio}`;
    b.disabled = i > vencidos(); b.onclick = () => competir(i);
    lista.append(b);
  });
  abrirMenu(`Torneo: ${vencidos()} de ${RIVALES.length}. Con 2 victorias se abre el bosque y con 4 la playa.`, lista);
}
