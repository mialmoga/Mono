// Retos entre dos teléfonos: arcade en vivo o automática, por nada, por apuesta o a muerte.
// a muerte solo peleando: nadie se muere por perder al gato
const conMuerte = forma => forma === 'arcade' || forma === 'auto';
let miReto = null, suReto = null, seguro = '';

const nombrePuesta = p => !p ? '' : p[0] === 'c' ? Ridiculo.nombre(p.slice(2)) : p[0] === 'm' ? `$${p.slice(1)}` : ARTICULOS.find(a => a[0] === p.slice(2))[1];
const puestaValida = p => ['m10', 'm25', 'm50'].includes(p) || ARTICULOS.some(a => 'a:' + a[0] === p);
const puedoPoner = p => p[0] === 'c' ? true : p[0] === 'm' ? bolsa.monedas >= +p.slice(1) : bolsa.comprados.includes(p.slice(2)) && !Desgaste.gastado(p.slice(2));

// --- Ligas: lo que se juega «a muerte» depende de la edad ---
const EDAD_VETERANO = 240; // horas: 10 días
const veterano = e => e.edad >= EDAD_VETERANO;
const poderTotal = e => Juego.STATS.reduce((a, k) => a + (e[k] || 0), 0);
// Por qué estos dos no pueden jugarse algo en serio (null si sí pueden)
function sinDuelo(mio, suyo) {
  if (mio.id === suyo.id) return 'Es el mismo Mono.';
  if (mio.tipo === 'tardi' || suyo.tipo === 'tardi') return 'A un tardígrado no hay cómo matarlo. Ya lo intentó el espacio.';
  if (mio.muerta || suyo.muerta) return 'Un fantasma no puede pelear a muerte.';
  if (mio.modo !== suyo.modo) return `Solo ${mio.modo === 'eterno' ? 'eterno con eterno' : 'sobreviviente con sobreviviente'}. Elige otro Mono o rechaza.`;
  if (veterano(mio) !== veterano(suyo)) return veterano(suyo) ? 'Ese reto es de Veteranos (10 días o más).' : 'Ese reto es de Novatos (menos de 10 días).';
  const a = poderTotal(mio), b = poderTotal(suyo);
  if (Math.abs(a - b) > 8 && Math.max(a, b) > Math.min(a, b) * 1.3) return 'Sus fuerzas son muy disparejas. Solo amistoso o apuesta.';
  if (!veterano(mio) && (mio.vencidos?.includes(suyo.id) || suyo.vencidos?.includes(mio.id))) return 'Entre ustedes ya hubo un duelo a muerte. Solo amistoso o apuesta.';
  if (veterano(mio) && (mio.honor?.[suyo.id] === hoy() || suyo.honor?.[mio.id] === hoy())) return 'Ya tuvieron su duelo de honor hoy. Mañana otra vez.';
  return null;
}

function llenarPuestas(riesgo) {
  const antes = $('puesta').value;
  if (riesgo === 'favor') $('puesta').replaceChildren(...Ridiculo.IDS.map(id => new Option(`Si gano: ${Ridiculo.nombre(id)}`, 'c:' + id)));
  else $('puesta').replaceChildren(...['m10', 'm25', 'm50', ...bolsa.comprados.map(id => 'a:' + id)].filter(puedoPoner).map(p => new Option(nombrePuesta(p), p)));
  if ([...$('puesta').options].some(o => o.value === antes)) $('puesta').value = antes;
}
function pintarReto() {
  const riesgo = suReto ? suReto.riesgo : $('riesgo').value;
  const pone = riesgo === 'apuesta' || riesgo === 'favor';
  $('puesta').hidden = !pone;
  if (pone) llenarPuestas(riesgo);
  $('retarred').hidden = !!suReto; $('forma').hidden = $('riesgo').hidden = !!suReto;
  $('aceptarreto').hidden = $('norreto').hidden = !suReto;
  llenarPoderes();
  $('retarred').textContent = 'Retar'; $('aceptarreto').textContent = 'Aceptar reto'; seguro = '';
}
$('riesgo').onchange = pintarReto;
$('otrotel').addEventListener('click', pintarReto);

// Lo que yo pongo: criatura y apuesta. null si no se puede
function misDatos(riesgo) {
  Juego.avanzar();
  const e = Juego.todas.find(x => String(x.id) === $('mia').value);
  if (!e || !Juego.puedePelear(e)) return void redDice('Necesitas una criatura despierta y con energía.');
  if (riesgo === 'muerte' && e.muerta) return void redDice('Un fantasma no puede pelear a muerte.');
  if (riesgo === 'muerte') { const no = Edad.impide(e); if (no === 'pregunta') return void Edad.preguntar(pintarReto); if (no) { sonar('no'); return void redDice(no); } }
  let puesta = null;
  if (riesgo === 'apuesta') {
    puesta = $('puesta').value;
    if (!puesta || !puedoPoner(puesta)) return void redDice('No tienes qué apostar. Junta monedas en la lluvia.');
  }
  if (riesgo === 'favor') puesta = $('puesta').value; // lo que le toca al otro si gano yo
  llenarPoderes();
  return { criatura: JSON.parse(JSON.stringify(e)), puesta, estrategia: $('miest').value, poder: tengo($('pred').value) ? $('pred').value : '' };
}
// Si hay algo que perder, se pide tocar dos veces
function confirmado(boton, riesgo) {
  if (riesgo === 'nada' || seguro === boton.id) { seguro = ''; return true; }
  seguro = boton.id; boton.textContent = '¿Seguro?'; sonar('no');
  const mono = Juego.todas.find(x => String(x.id) === $('mia').value);
  redDice(riesgo === 'favor' ? `Si pierdes, tu Mono trae 24 horas ${suReto ? `esto: ${nombrePuesta(suReto.puesta)}` : 'el ridículo que tu rival escoja'}. Toca otra vez.` : riesgo === 'muerte' ? `${mono && veterano(mono) ? 'Duelo de honor: si pierdes, cedes 2 de fuerza y 2 de defensa.' : 'A muerte: si pierdes, tu Mono queda como fantasma para siempre.'} Respalda tu Mono antes (Guardería, Exportar). Toca otra vez.` : `Si pierdes, se va tu ${nombrePuesta($('puesta').value)}. Toca otra vez.`);
  return false;
}

$('retarred').onclick = () => {
  const riesgo = $('riesgo').value, mio = misDatos(riesgo);
  if (!mio || !confirmado($('retarred'), riesgo)) return;
  miReto = { ...mio, forma: $('forma').value, riesgo };
  Red.enviar({ t: 'reto', ...miReto }); $('retarred').textContent = 'Retar'; redDice('Reto enviado. Espera a tu rival…');
};
$('aceptarreto').onclick = () => {
  if (!suReto || ocupado()) return;
  const mio = misDatos(suReto.riesgo);
  if (!mio) return;
  const impide = suReto.riesgo === 'muerte' && sinDuelo(mio.criatura, suReto.criatura);
  if (impide) { sonar('no'); return redDice(impide); }
  if (!confirmado($('aceptarreto'), suReto.riesgo)) return;
  miReto = { ...mio, forma: suReto.forma, riesgo: suReto.riesgo, semilla: crypto.getRandomValues(new Uint32Array(1))[0] };
  Red.enviar({ t: 'acepto', ...miReto }); $('aceptarreto').textContent = 'Aceptar reto'; redDice('Aceptado. Empezando…');
};
$('norreto').onclick = () => { suReto = null; Red.enviar({ t: 'noreto' }); pintarReto(); redDice('Reto rechazado.'); };

function leerRival(m) {
  const [criatura] = Juego.leer(JSON.stringify({ app: 'mono', v: 1, criaturas: [m.criatura] }));
  if (!['arcade', 'auto', 'laberinto', 'gato', 'ppt'].includes(m.forma) || !['nada', 'apuesta', 'muerte', 'favor'].includes(m.riesgo) || !Peleas.ESTRATEGIAS[m.estrategia]) return;
  if (m.riesgo === 'apuesta' && !puestaValida(m.puesta) || m.riesgo === 'favor' && !Ridiculo.IDS.some(id => 'c:' + id === m.puesta) || m.riesgo === 'muerte' && (criatura.muerta || !conMuerte(m.forma))) return;
  return { criatura, puesta: m.riesgo === 'apuesta' || m.riesgo === 'favor' ? m.puesta : null, estrategia: m.estrategia, poder: PODERES.some(p => p[0] === m.poder) ? m.poder : '', forma: m.forma, riesgo: m.riesgo, semilla: m.semilla >>> 0 };
}

function mensajeReto(m) {
  if (m.t === 'noreto') { miReto = null; suReto = null; pintarReto(); return redDice(m.q ? 'Allá no se juega a muerte. Rétalo a otra cosa.' : 'No se hizo el reto.'); }
  if (m.t === 'va') { const el = suReto, yo = miReto; suReto = miReto = null; if (el && yo) pelearReto(yo, el, yo.semilla); return; }
  const el = leerRival(m);
  if (!el) return m.t === 'reto' ? Red.enviar({ t: 'noreto' }) : undefined;
  if (m.t === 'reto') {
    if (ocupado() || window.hayMesa?.()) return Red.enviar({ t: 'noreto' });
    if (el.riesgo === 'muerte' && !veterano(el.criatura) && Edad.dicho && !Edad.mayor()) return Red.enviar({ t: 'noreto', q: 1 }); // el duelo a muerte es de 16 en adelante, y no se dice por qué
    suReto = el; miReto = null; irA('pelear'); $('red').hidden = false; llenar(); pintarReto();
    const que = el.riesgo === 'muerte' ? `${veterano(el.criatura) ? 'DE HONOR, Veteranos' : 'A MUERTE, Novatos'}, solo ${el.criatura.modo === 'eterno' ? 'eternos' : 'sobrevivientes'}` : el.riesgo === 'apuesta' ? `por ${nombrePuesta(el.puesta)}` : el.riesgo === 'favor' ? `por un favor: si pierdes, tu Mono trae ${nombrePuesta(el.puesta)} 24 horas` : 'amistoso';
    redDice(`${nombreDe(el.criatura)} te reta (${{ arcade: 'arcade', auto: 'automática', laberinto: 'laberinto', gato: 'gato', ppt: 'piedra, papel o tijera' }[el.forma]}, ${que}). Elige tu Mono.`);
    sonar('nace');
  } else if (miReto && el.riesgo === miReto.riesgo && el.forma === miReto.forma) { // 'acepto'
    const yo = miReto; miReto = null;
    const real = Juego.todas.find(e => e.id === yo.criatura.id);
    if (ocupado() || !real || !Juego.puedePelear(real) || yo.puesta && !puedoPoner(yo.puesta) || yo.riesgo === 'muerte' && sinDuelo(yo.criatura, el.criatura)) return Red.enviar({ t: 'noreto' });
    Red.enviar({ t: 'va' }); pelearReto(yo, el, el.semilla);
  }
}

// Cobra o entrega lo apostado y devuelve el texto de lo que pasó
function saldar(gane, yo, el) {
  if (gane) window.evento?.('ganar');
  const real = Juego.todas.find(e => e.id === yo.criatura.id);
  let texto = '';
  if (yo.riesgo === 'apuesta') {
    const p = gane ? el.puesta : yo.puesta;
    if (p[0] === 'm') bolsa.monedas = Math.max(0, bolsa.monedas + (gane ? 1 : -1) * +p.slice(1));
    else {
      const id = p.slice(2);
      if (!gane) {
        bolsa.comprados = bolsa.comprados.filter(x => x !== id);
        for (const e of [...Juego.todas, ...Juego.caja]) if (e.acc === id) e.acc = null;
      } else if (bolsa.comprados.includes(id)) bolsa.monedas += Math.ceil(ARTICULOS.find(a => a[0] === id)[2] / 2); // repetido: en monedas
      else bolsa.comprados.push(id);
    }
    guardarBolsa(); texto = gane ? `Te llevas ${nombrePuesta(p)}.` : `Perdiste ${nombrePuesta(p)}.`;
  }
  if (yo.riesgo === 'favor' && real) texto = gane ? `${nombreDe(el.criatura)} va a traer 24 horas: ${nombrePuesta(yo.puesta)}.` : Ridiculo.castigar(real, el.puesta.slice(2), nombreDe(el.criatura));
  if (yo.riesgo === 'muerte' && real) {
    const suyo = el.criatura;
    if (veterano(yo.criatura)) { // duelo de honor: se cede poder, nadie muere
      const perdedor = gane ? suyo : real;
      const cede = ['fuerza', 'defensa'].map(k => [k, Math.min(2, Math.max(0, perdedor[k] - 1))]);
      for (const [k, n] of cede) real[k] = gane ? Math.min(99, real[k] + n) : real[k] - n;
      real.honor = { ...real.honor, [suyo.id]: hoy() };
      texto = `${gane ? 'Ganas' : 'Cedes'} ${cede[0][1]} de fuerza y ${cede[1][1]} de defensa.`;
    } else if (gane) {
      for (const k of Juego.STATS) real[k] = Math.min(99, real[k] + Math.ceil(suyo[k] / 4));
      const color = Criaturas.genesDe(suyo.semilla, suyo.tipo, suyo.genes).c1;
      real.almas = [...(real.almas || []), color].slice(-5);
      real.vencidos = [...(real.vencidos || []), suyo.id].slice(-60); // a ese ya no se le puede volver a ganar el alma
      texto = `Absorbe el alma de ${nombreDe(suyo)}.`;
    } else if (!Edad.mayor()) texto = 'Quedó en empate de honor.'; // por si acaso: aquí nadie se muere
    else {
      Object.assign(real, { muerta: true, adios: 'duelo', durmiendo: false, enfermo: false, popos: 0 });
      texto = 'Tu Mono ahora es un fantasma.';
    }
  }
  Juego.guardar();
  return texto;
}

function pelearReto(yo, el, semilla) {
  irA(null); pintarReto();
  redDice('Conectados. Pueden retarse otra vez.');
  usarPoder(yo.poder);
  for (const x of [yo, el]) x.criatura = { ...x.criatura, poder: x.poder };
  const lugar = host ? 0 : 1, par = host ? [yo, el] : [el, yo];
  const real = Juego.todas.find(e => e.id === yo.criatura.id);
  if (!real) return;
  if (yo.forma === 'arcade') {
    empezarLucha(par[0].criatura, par[1].criatura, host ? 'host' : 'visita');
    lucha.riesgo = yo.riesgo; lucha.alTerminar = gane => saldar(gane, yo, el);
    return;
  }
  const quienes = host ? [real, el.criatura] : [el.criatura, real];
  if (yo.forma === 'gato' || yo.forma === 'ppt') {
    const serie = Mente.simular(yo.forma, par.map(x => x.criatura), semilla);
    const nota = saldar(serie.ganador === lugar, yo, el) + Rivales.fin(real, el.criatura, serie.ganador === lugar); Juego.registrarPelea(quienes[serie.ganador], quienes[1 - serie.ganador]);
    mostrarSerie(yo.forma, par.map(x => x.criatura), serie, () => nota);
    return;
  }
  if (yo.forma === 'laberinto') {
    $('labsel').hidden = true;
    let nota = '';
    const g = carreraLab(par.map(x => x.criatura), semilla, () => nota, lugar);
    nota = saldar(g === lugar, yo, el) + Rivales.fin(real, el.criatura, g === lugar); Juego.registrarPelea(quienes[g], quienes[1 - g]);
    return;
  }
  const datos = JSON.parse(JSON.stringify(par.map(x => x.criatura)));
  arrancar(datos, quienes, par.map(x => x.estrategia), semilla);
  pelea.riesgo = yo.riesgo; pelea.nota = saldar(pelea.res.ganador === lugar, yo, el);
}
