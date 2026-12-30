// Lo que pasa entre cuidado y cuidado: a tu Mono se le antojan cosas y, de vez en cuando, un salvaje viene a retarlo.
// En Aventura hay más retos y en Crianza más antojos. Nada de esto castiga: si no quieres, se le pasa.
window.Ganas = (() => {
  const el = (tag, clase, texto) => { const o = document.createElement(tag); if (clase) o.className = clase; if (texto) o.textContent = texto; return o; }, una = l => l[Math.floor(Math.random() * l.length)], MIN = 60000;
  const pica = id => () => $(id).click(), con = (k, f) => () => Licencias.tiene(k) ? f() : Licencias.pide(k);
  const karts = () => { irA('jugar'); if ($('karsel').hidden) $('carreras').click(); };
  // [dice, botón, a dónde lleva, cómo se sabe que ya fue, cuándo aplica]
  const GANAS = [
    ['Tengo ganas de pasear.', 'Salir de paseo', pica('explorar'), () => !!mapa], ['¿Vamos al pueblo? Quiero saludar.', 'Ir al pueblo', pica('pueblobtn'), () => !!pueblo], ['Quiero que llueva comida.', 'Que llueva', pica('lluviaya'), () => !!lluvia],
    ['¿Jugamos a las escondidas? Ya sé dónde.', 'Jugar', pica('escondidasbtn'), () => !!escondite], ['Quiero ver patitos.', 'Ir con los patos', pica('patosbtn'), () => !!patos], ['Tengo ganas de pintar. Todo.', 'A pintar', pica('pinturabtn'), () => !!pintura],
    ['Quiero manejar. Rápido.', 'Manejar', con('m', karts), () => !!carrera], ['Quiero ver mi casa desde arriba.', 'Volar', () => Aviones.entrar(), () => !!vuelo, () => Licencias.tiene('v')], ['Quiero oír música en el espacio.', 'Despegar', () => Surf.entrar(), () => !!surf, () => Licencias.tiene('s')]
  ];
  const LISTO = ['¡el mejor día!', 'eso quería', 'otra vez mañana, ¿sí?', '¡gracias, humano!', 'me leíste la mente'];
  // [juego, qué dice el salvaje, cómo empieza, cómo se sabe que está jugando, cuándo aplica]
  const RETOS = [
    ['Pelea', ['A ver si es cierto que pegas.', 'Tú y yo. Aquí. Ahorita.', 'Te vi muy tranquilo. No me gusta.'], e => empezarLucha(Juego.s, e), () => !!lucha],
    ['Carrera', ['El último en llegar es un huevo.', 'Mi kart no tiene frenos. Yo tampoco.'], e => Carreras.empezar(una(['pueblo', 'bosque', 'playa']), null, null, e), () => !!carrera, () => Licencias.tiene('m')],
    ['Escondidas', ['Ni con tu humano me encuentras.', 'Mis cuates y yo nos escondemos. Tú cuentas.'], pica('escondidasbtn'), () => !!escondite], ['Guerra de pintura', ['Traje pintura. Y puntería.', 'Esa casa se vería mejor de otro color.'], pica('pinturabtn'), () => !!pintura],
    ['Escuadrón Panza', ['Apuesto a que no acabas ni una ruta.', 'Allá arriba no te cuida nadie.'], () => Aviones.entrar(), () => !!vuelo, () => Licencias.tiene('v')], ['Wavesurfer', ['A ver si le agarras el ritmo.', 'Yo surfeo con los ojos cerrados. Por eso choco.'], () => Surf.entrar(), () => !!surf, () => Licencias.tiene('s')]
  ];
  const GANO = ['Bueno. Hoy no era mi día.', 'Le voy a contar a todos… que fue empate.', 'Tienes buen humano. Es trampa.', 'Está bien. Tú ganas. Por hoy.'], PERDIO = ['¡Ja! Mañana te doy la revancha.', 'No te agüites. Casi.', 'Eso fue calentamiento, ¿no?'];
  const MAESTRO = ['Peleas como alguien que conocí. Traía un huevo.', 'Esos ojos… ¿de dónde los sacaste?', 'Hay un viejo que todavía pregunta por ti. Yo no te dije nada.', 'Cuando truena, los demás nos escondemos. Tú sonríes. Qué raro eres.', 'Ya no vamos a venir en bola. Nos ganas uno por uno, como él.'];
  const D = () => { if (bolsa.ganas?.f !== hoy()) bolsa.ganas = { ...bolsa.ganas, f: hoy(), a: 0, r: 0 }; return bolsa.ganas; };
  const TOPES = { aventura: [3, 5], crianza: [8, 1] }, topes = () => TOPES[bolsa.historia] || [3, 2];
  const espera = () => (bolsa.historia === 'crianza' ? 5 + Math.random() * 6 : bolsa.historia === 'aventura' ? 7 + Math.random() * 8 : 12 + Math.random() * 14) * MIN;
  let ahora = null, sigue = Date.now() + 2.5 * MIN + Math.random() * 2 * MIN, fuera = null;
  const boton = el('button'); boton.id = 'ganas'; boton.hidden = true; $('lcd').append(boton); boton.onclick = () => { if (!ahora) return; if (ahora.reto) return ensenar(); const a = ahora; a.ida = true; a.f(); };
  const puede = () => { const s = Juego.s; return s.nacida && !s.muerta && !s.durmiendo && !s.enfermo && s.n.energia >= 25 && !Tardi.es(s) && Guiado.paso < 0; };
  function antojo(i) { const l = GANAS.filter(g => !g[4] || g[4]()), g = i !== undefined ? GANAS[i] : una(l.filter(g => g[0] !== D().u)); D().u = g[0]; D().a++; guardarBolsa(); ahora = { dice: g[0], texto: g[1], f: g[2], va: g[3], quien: Juego.s.id, hasta: Date.now() + 12 * MIN }; decirVoz(Juego.fase(Juego.s) === 'bebé' ? '¿gugu?' : g[0], true, 'curioso'); aviso(g[0]); }
  function reto(i) { const l = RETOS.filter(r => !r[4] || r[4]()), r = i !== undefined ? RETOS[i] : una(l.filter(r => r[0] !== D().ur)) || l[0], e = salvaje(); D().ur = r[0]; D().r++; guardarBolsa(); const m = Criaturas.crear(e.semilla, e.tipo, e.genes); soltar(m.grupo); ahora = { reto: r, e: { ...e, forma: e.forma || 'salvaje' }, nombre: m.nombre, dice: una(r[1]), texto: '¡Te retan!', va: r[3], quien: Juego.s.id, hasta: Date.now() + 12 * MIN }; nota(196, 147, 0.2, 0, 'square'); nota(147, 110, 0.3, 0.2, 'square'); if (!mudo && audio?.state === 'running') Voces.decir(audio, ahora.e, 'enojo', 0.8, 0.3); hacerGesto('enojo'); aviso(`${m.nombre} salvaje te reta.`); }
  const aviso = x => { decir(x); avisoHasta = Date.now() + 6000; lcd(); };
  function cara(e) { const r = el('div', 'gcara'); r.append(retrato({ ...e })); return r; }
  function ensenar() { const a = ahora, pie = el('div', 'pie'), si = el('button', 'si', '¡Va!'), no = el('button', 'gris', 'Hoy no'); si.onclick = () => { Mudanza.quitar(); a.ida = true; a.t = Date.now(); a.reto[2](a.e); }; no.onclick = () => { Mudanza.quitar(); acaba(); aviso('Se fue pateando piedritas.'); }; pie.append(si, no); Mudanza.abrir(`${a.nombre} salvaje`, cara(a.e), el('p', '', `«${a.dice}»`), el('p', 'gjuego', a.reto[0]), pie); }
  function acaba() { ahora = null; fuera = null; boton.hidden = true; sigue = Date.now() + espera(); }
  function cumplir(a) {
    const s = Juego.s; acaba(); if (a.reto) return cierre(a); if (s.id !== a.quien || s.muerta) return; const d = D(); d.t = (d.t || 0) + 1; guardarBolsa(); s.n.animo = Math.min(100, s.n.animo + 15); Juego.querer(3); Juego.guardar(); corazones(7); hacerGesto('festejo'); setTimeout(() => decirVoz(Juego.fase(s) === 'bebé' ? '¡gugu!' : una(LISTO), true, 'euforia'), 700); if (d.t === 1 || d.t % 10 === 0) window.anotarDiario?.(s.id, d.t === 1 ? 'Se le antojó algo y se lo cumplieron.' : `Ya van ${d.t} antojos cumplidos.`);
  }
  function cierre(a) {
    const s = Juego.s, d = D(), g = !!a.gano, pie = el('div', 'pie'), b = el('button', 'si', g ? '¡Órale!' : 'Ni modo'); d[g ? 'g' : 'p'] = (d[g ? 'g' : 'p'] || 0) + 1; let extra = '', linea = una(g ? GANO : PERDIO); if (g) { bolsa.monedas += 15; extra = '+15 monedas'; if (s.maestro && d.g <= MAESTRO.length * 2 && d.g % 2) linea = MAESTRO[(d.g - 1) / 2]; if (d.g === 1) window.anotarDiario?.(s.id, `Un salvaje lo retó y ganó en ${a.reto[0].toLowerCase()}.`); s.n.animo = Math.min(100, s.n.animo + 10); Juego.guardar(); SONIDOS.gana(); } guardarBolsa();
    if (!mudo && audio?.state === 'running') Voces.decir(audio, a.e, g ? 'decepcion' : 'risa', 0.8, 0.2); b.onclick = Mudanza.quitar; pie.append(b); Mudanza.abrir(g ? '¡Le ganaste!' : 'Esta vez no', cara(a.e), el('p', '', `«${linea}»`), ...(extra ? [el('p', 'gjuego', extra)] : []), pie);
  }
  const antes = window.evento; window.evento = (n, ...x) => { antes?.(n, ...x); if (n === 'ganar' && ahora?.reto && ahora.ida && ahora.va()) ahora.gano = true; };
  setInterval(() => {
    const a = ahora, ya = Date.now(); if (a) { if (a.va() && (!a.reto || a.ida)) fuera ??= ya; if (fuera && !a.va() && Mudanza.quieto()) return ya - fuera > (a.reto ? 6000 : 12000) ? cumplir(a) : void (fuera = null, a.ida = false); if (!fuera && ya > a.hasta) acaba(); if (!fuera && !a.reto && Juego.s.id !== a.quien) acaba(); }
    const si = !!ahora && !fuera && Mudanza.quieto() && $('broma')?.hidden !== false && !window.asomado?.(); if (boton.hidden === si) boton.hidden = !si; if (si) { boton.textContent = ahora.texto; boton.classList.toggle('reto', !!ahora.reto); }
    if (ahora || ya < sigue || !Mudanza.quieto() || !puede() || Licencias.abierta) return; const [A, R] = topes(), d = D(), qa = Math.max(0, A - d.a), qr = ['bebé', 'niño'].includes(Juego.fase(Juego.s)) ? 0 : Math.max(0, R - d.r); if (!qa && !qr) return void (sigue = ya + 10 * MIN); Math.random() * (qa + qr) < qa ? antojo() : reto();
  }, 1000);
  function restaurar(b) { const g = b.ganas; if (!g || typeof g !== 'object') return; const m = D(); for (const k of ['t', 'g', 'p']) if (Number.isInteger(g[k]) && g[k] > 0 && g[k] < 1e6) m[k] = Math.max(m[k] || 0, g[k]); }
  return { antojo, reto, restaurar, get de() { return ahora; }, GANAS, RETOS };
})();
