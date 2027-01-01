// Pantalla de juegos: en un teléfono o entre dos (por Red).
const caras = [1, 2, 3, 4, 5, 6].map(n => {
  const l = document.createElement('canvas'); l.width = l.height = 64;
  const g = l.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#2a1b2e';
  const p = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }[n];
  for (const i of p) { g.beginPath(); g.arc(14 + (i % 3) * 18, 14 + Math.floor(i / 3) * 18, 7, 0, 7); g.fill(); }
  return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(l) });
});
const dado = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), caras);
dado.visible = false; escena.add(dado);
// Giro que deja cada cara (1 a 6) mirando al frente
const GIROS = [[0, -1.571], [0, 1.571], [1.571, 0], [-1.571, 0], [0, 0], [0, 3.1416]];

for (const j of JUEGOS) { $('cualjuego').add(new Option(j.nombre, j.id)); $('juegored').add(new Option(j.nombre, j.id)); }
const libre = e => e.nacida && !e.muerta && !e.durmiendo;
const copia = e => JSON.parse(JSON.stringify(e));
const opcionesDe = lista => lista.map(e => new Option(nombreDe(e), e.id));
let invitacion = null, propuesta = null;

// criaturas: las dos en pantalla. yo: mi lugar (0 o 1) en red, o null en un solo teléfono
function empezar(idJuego, criaturas, yo) {
  const juego = JUEGOS.find(j => j.id === idJuego);
  cerrar(); $('jugar').hidden = $('retar').hidden = true; accion = null;
  const modelos = criaturas.map((e, i) => {
    const m = Criaturas.crear(e.semilla, e.tipo, e.genes); vestir(m, e); escena.add(m.grupo);
    m.grupo.scale.setScalar(0.8); m.grupo.position.x = i ? 1.2 : -1.2; m.grupo.rotation.y = i ? -0.7 : 0.7;
    return m;
  });
  partida = { juego, e: juego.nuevo(), yo, criaturas, modelos, nombres: modelos.map(m => m.nombre), t0: -9, pagado: false };
  document.body.classList.add('peleando'); $('partida').hidden = false; $('nombre').textContent = juego.nombre;
  pintar();
}

// En un solo teléfono, un letrero arriba dice cuándo pasarlo
function avisoPasar(texto) {
  let a = $('pasalo');
  if (!texto) return a?.remove();
  if (!a) $('lcd').append(a = Object.assign(document.createElement('div'), { id: 'pasalo' }));
  if (a.textContent !== texto) { a.textContent = texto; a.style.animation = 'none'; a.offsetWidth; a.style.animation = ''; }
}

function pintar() {
  const { juego, e, yo, nombres } = partida;
  const j = yo ?? [0, 1].find(k => juego.toca(e, k));
  const puede = e.fin === null && juego.toca(e, j) && !partida.replay && !(partida.bot && j === 1);
  $('info').textContent = juego.texto(e, nombres) + ' ' +
    (e.fin !== null ? (e.fin < 0 ? '¡Empate!' : `¡Gana ${nombres[e.fin]}!`) : puede ? `Turno de ${nombres[j]}.` : 'Esperando a tu rival…');
  $('info').textContent = $('info').textContent.replace('¡Gana Tú!', '¡Ganaste!').replace('Turno de Tú.', 'Tu turno.').replace('Punto de Tú.', 'Punto para ti.');
  if (partida.replay) $('info').textContent = partida.final || `${juego.texto(e, nombres)} ${partida.nota?.() || ''}`;
  else if (partida.nota) $('info').textContent += ' ' + partida.nota();
  if (partida.pasar) {
    const k = e.fin === null ? [0, 1].find(k => juego.toca(e, k)) : null, primera = k === 0 && !e.ultima && !e.dado && !e.t?.some(c => c !== null);
    avisoPasar(k === null ? '' : primera ? `Empieza ${nombres[k]}` : `¡Pásalo! Turno de ${nombres[k]}${juego.id === 'ppt' && k === 1 ? ' (sin espiar)' : ''}`);
  }
  $('jugadas').className = juego.rejilla ? 'rejilla' : '';
  $('jugadas').replaceChildren(...(puede || juego.rejilla ? juego.opciones(e) : []).map(([v, txt]) => {
    const b = document.createElement('button');
    b.textContent = txt; b.setAttribute('aria-label', txt || `Casilla ${v + 1}`);
    b.disabled = !puede || !juego.vale(e, j, v);
    b.onclick = () => { if (yo !== null) Red.enviar({ t: 'jugada', v }); mover(j, v); };
    return b;
  }));
  if (e.fin !== null && partida.otra) $('jugadas').append(Object.assign(boton('Otra partida', partida.otra), { className: 'otra' }));
}

function mover(j, v) {
  const p = partida;
  if (p.e.fin !== null || !p.juego.toca(p.e, j) || !p.juego.vale(p.e, j, v)) return;
  p.antesDe?.(j, v);
  p.juego.jugar(p.e, j, v); p.t0 = t;
  if (p.e.fin !== null && !p.pagado) {
    p.pagado = true;
    Juego.jugaron(p.criaturas.map(c => Juego.presentes.find(x => x.id === c.id)).filter((x, i) => x && (p.yo === null || p.yo === i)));
  }
  pintar();
  p.alMover?.(j, v);
}

function terminar(seguir) {
  if (!partida) return;
  const volver = partida.volver && !seguir;
  partida.modelos.forEach(m => soltar(m.grupo)); partida = null; dado.visible = false; quitarManos(); avisoPasar('');
  document.body.classList.remove('peleando'); $('partida').hidden = true;
  cambiar();
  if (!seguir) { window.despuesDeJuego?.(); }
  if (volver) { irA('jugar'); $('mentesel').hidden = true; $('mentebtn').onclick(); }
}

function cuadroPartida() {
  const { e, modelos, juego } = partida, d = t - partida.t0;
  modelos.forEach((m, i) => {
    const g = m.grupo, gana = e.fin === i, pierde = e.fin === 1 - i;
    g.position.y = gana ? Math.abs(Math.sin(t * 6)) * 0.5 : e.fin === null && d < 0.5 ? Math.sin(d * 6.28) * 0.2 : 0;
    g.rotation.z = pierde ? (i ? -0.35 : 0.35) : e.fin === -1 ? Math.sin(t * 12) * 0.12 : 0;
    m.ojos.forEach(o => o.scale.y = pierde || t % 3.4 < 0.13 ? 0.15 : 1);
  });
  if (juego.id === 'ppt') animarManos(e);
  dado.visible = juego.id === 'dado' && !!e.dado;
  if (dado.visible) {
    const gira = Math.max(0, 1 - d / 0.9), [x, y] = GIROS[e.dado - 1];
    dado.position.set(0, 0.5 + Math.abs(Math.sin(gira * 9)) * gira, 1.3);
    dado.rotation.set(x + gira * 11, y + gira * 13, 0);
  }
}

$('abrirjuegos').onclick = () => {
  if (!$('jugar').hidden) { $('jugar').hidden = true; return; }
  Juego.avanzar(); cerrar(); $('retar').hidden = $('red').hidden = true;
  const l = Juego.presentes.filter(libre);
  if (l.length < 2) { decir('Necesitas 2 criaturas despiertas.'); return lcd(); }
  [0, 1].forEach(i => { $('p' + i).replaceChildren(...opcionesDe(l)); $('p' + i).selectedIndex = i; });
  $('jugar').hidden = false;
};
$('empezar').onclick = () => {
  const c = [0, 1].map(i => Juego.presentes.find(e => String(e.id) === $('p' + i).value));
  if (c[0] === c[1] || !c.every(e => e && libre(e))) { decir('Elige dos criaturas distintas y despiertas.'); return lcd(); }
  empezar($('cualjuego').value, c, null);
  partida.pasar = true; pintar();
};
$('fin').onclick = () => { if (partida.yo !== null) Red.enviar({ t: 'salgo' }); terminar(); };

// --- En red ---
function miCriatura() {
  const e = Juego.todas.find(x => String(x.id) === $('mia').value);
  if (e && libre(e)) return copia(e);
  redDice('Elige una criatura despierta.');
}
$('invitar').onclick = () => {
  const c = miCriatura();
  if (!c) return;
  invitacion = { juego: $('juegored').value, c };
  Red.enviar({ t: 'invita', juego: invitacion.juego, criatura: c }); redDice('Invitación enviada…');
};
$('aceptar').onclick = () => {
  const c = miCriatura();
  if (!c || !propuesta || pelea || partida) return;
  Red.enviar({ t: 'acepta', juego: propuesta.juego, criatura: c });
  const par = host ? [c, propuesta.c] : [propuesta.c, c];
  const id = propuesta.juego; propuesta = null; $('aceptar').hidden = true;
  empezar(id, par, host ? 0 : 1);
};
function mensajeJuego(m) {
  if (m.t === 'salgo') { terminar(); return redDice('Tu rival salió del juego.'); }
  if (m.t === 'jugada') { if (partida && partida.yo !== null) mover(1 - partida.yo, m.v); return; }
  const juego = JUEGOS.find(j => j.id === m.juego);
  if (!juego) return;
  const [c] = Juego.leer(JSON.stringify({ app: 'mono', v: 1, criaturas: [m.criatura] }));
  if (m.t === 'invita') {
    propuesta = { juego: m.juego, c }; $('red').hidden = false; $('aceptar').hidden = false;
    redDice(`Tu rival propone ${juego.nombre}. Elige criatura y acepta.`);
  } else if (invitacion?.juego === m.juego && !pelea && !partida) {
    const par = host ? [invitacion.c, c] : [c, invitacion.c];
    invitacion = null; empezar(m.juego, par, host ? 0 : 1);
  }
}
