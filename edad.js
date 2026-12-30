// El cumpleaños de quien juega. Sirve para hacerle fiesta y para cuidar a los chicos: el duelo a muerte es de 16 en adelante.
// La fecha se guarda aparte, solo en este teléfono: no va en la mudanza, ni en respaldos, ni en retos, ni al conectarse.
window.Edad = (() => {
  const CLAVE = 'mono-cumple', MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], MAYOR = 16, CHICO = 10;
  let c = null; try { const x = JSON.parse(localStorage.getItem(CLAVE)); if (x && (x.no || [x.d, x.m, x.a].every(Number.isInteger))) c = x; } catch {}
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(c)); } catch {} };
  const el = (tag, clase, texto) => { const o = document.createElement(tag); if (clase) o.className = clase; if (texto) o.textContent = texto; return o; };
  const sabe = () => !!c?.a, anios = (h = new Date()) => { if (!sabe()) return null; let n = h.getFullYear() - c.a; if (h.getMonth() + 1 < c.m || h.getMonth() + 1 === c.m && h.getDate() < c.d) n--; return n; };
  const mayor = () => sabe() && anios() >= MAYOR, chico = () => sabe() && anios() < CHICO;
  // sin edad dicha no hay duelo a muerte. El de honor, entre veteranos, no mata a nadie y es para todos
  const conDuelo = () => !c || mayor() || Juego.todas.some(e => e.nacida && !e.muerta && veterano(e));

  // --- La pregunta ---
  let hoja = null; const quitar = () => { hoja?.remove(); hoja = null; };
  function preguntar(alFinal, corrige) {
    quitar(); hoja = el('div'); hoja.id = 'cumple'; const h = el('div', 'lhoja'), an = new Date().getFullYear(), sel = (nombre, l) => { const s = el('select'); s.setAttribute('aria-label', nombre); s.append(new Option(nombre, ''), ...l.map(([v, t_]) => new Option(t_, v))); return s; };
    const d = sel('Día', Array.from({ length: 31 }, (_, i) => [i + 1, i + 1])), m = sel('Mes', MESES.map((x, i) => [i + 1, x])), a = sel('Año', Array.from({ length: 100 }, (_, i) => [an - i, an - i])), fila = el('div', 'cfecha'), aviso = el('p', 'lchico', 'Se guarda solo en este teléfono. No se le manda a nadie.'), si = el('button', 'lsi', 'Listo'), no = el('button', '', 'Prefiero no decir'), pie = el('div', 'lpie'), cara = el('div', 'ccara');
    const s = Juego.s, e = s.nacida ? s : { semilla: s.semilla ^ 0x63616b65, tipo: null, forma: null, edad: 200 }; cara.append(retrato({ ...e, durmiendo: false, acc: 'fiesta' })); fila.append(d, m, a); if (corrige && sabe()) { d.value = c.d; m.value = c.m; a.value = c.a; }
    const cierra = () => { quitar(); pintar(); alFinal?.(); };
    si.onclick = () => { const [D, M, A] = [+d.value, +m.value, +a.value], f = new Date(A, M - 1, D); if (!D || !M || !A || f.getMonth() !== M - 1 || f > new Date()) { sonar('no'); aviso.textContent = !D || !M || !A ? 'Faltan datos: día, mes y año.' : 'Esa fecha no existe. Revísala.'; return; } c = { d: D, m: M, a: A, v: (c?.v || 0) + (corrige ? 1 : 0) }; guardar(); sonar('mimo'); cierra(); };
    no.onclick = () => { if (!sabe()) { c = { no: 1, v: c?.v || 0 }; guardar(); } cierra(); }; if (corrige) no.textContent = 'Dejarlo así'; pie.append(si, no); if (!corrige) { const i = Idioma.boton(); i.className = 'otroidioma'; h.append(i); } h.append(el('h2', '', '¿Cuándo es tu cumple?'), cara, el('p', '', 'Tu Mono quiere saber qué día hacerte fiesta.'), fila, aviso, pie); hoja.append(h); document.body.append(hoja);
  }
  // en el engrane. Se corrige una sola vez, por si hubo un dedazo
  const boton = Object.assign(el('button'), { id: 'cumpledia' }); $('foto').before(boton);
  function pintar() { boton.textContent = sabe() ? `Cumple: ${c.d} de ${MESES[c.m - 1].slice(0, 3)}` : 'Cumple: ¿cuándo es?'; const o = [...$('riesgo').options].find(x => x.value === 'muerte'); if (o) { const si = conDuelo(); o.hidden = o.disabled = !si; o.textContent = c && !mayor() ? 'Duelo de honor' : 'A muerte / honor'; if (!si && $('riesgo').value === 'muerte') { $('riesgo').value = 'nada'; pintarReto(); } } }
  boton.onclick = () => { abrirAjustes(false); if (sabe() && c.v) { decir('Tu cumple ya quedó anotado.'); avisoHasta = Date.now() + 4000; return lcd(); } preguntar(null, sabe()); };
  // a quien ya jugaba se le pregunta hasta que se asoma al duelo a muerte
  const alElegir = () => { if ($('riesgo').value === 'muerte' && !c && !hoja) preguntar(() => { if (!conDuelo()) redDice('Aquí se juega amistoso, por apuesta o por un favor.'); window.dispatchEvent(new Event('edad')); }); }; $('riesgo').addEventListener('change', alElegir);
  // null si este Mono sí puede jugarse eso aquí
  const impide = e => mayor() || veterano(e) ? null : !c ? 'pregunta' : 'Aquí se juega amistoso, por apuesta o por un favor.';

  // --- El día ---
  const bisiesto = a => a % 4 === 0 && a % 100 !== 0 || a % 400 === 0;
  const esHoy = (h = new Date()) => { if (!sabe()) return false; const dia = c.m === 2 && c.d === 29 && !bisiesto(h.getFullYear()) ? 28 : c.d; return h.getMonth() + 1 === c.m && h.getDate() === dia; };
  const falta = () => esHoy() && bolsa.pastel !== new Date().getFullYear() && Juego.s.nacida;
  const fiesta = new THREE.Group(), botonF = Object.assign(el('button'), { id: 'mifiesta', hidden: true, textContent: '¡Tu regalo!' }); fiesta.visible = false; escena.add(fiesta); $('lcd').append(botonF);
  function armarFiesta() { // globos, pastel y banderitas
    const P = (g, geo, col, x, y, z, a = 1, b = a, d = a) => { const o = new THREE.Mesh(geo, typeof col === 'string' ? Criaturas.toon(col) : col); o.position.set(x, y, z); o.scale.set(a, b, d); g.add(o); return o; }, bola = new THREE.SphereGeometry(1, 16, 12), tubo = new THREE.CylinderGeometry(1, 1, 1, 20), cono = new THREE.ConeGeometry(1, 1, 3), luz = x => new THREE.MeshBasicMaterial({ color: x });
    fiesta.userData.globos = [['#ff5d8f', -1.75, 1.9], ['#ffd23f', -1.42, 2.2], ['#4fc3f7', -1.98, 2.35], ['#8d6bff', 1.72, 2.05], ['#5fd068', 1.98, 2.4], ['#ff8a2b', 1.45, 2.42]].map(([k, x, y], i) => { const g = new THREE.Group(); g.position.set(x, 0, -0.8); const q = P(g, bola, k, 0, y, 0, 0.23, 0.28, 0.23); P(g, new THREE.ConeGeometry(1, 1, 8), k, 0, y - 0.3, 0, 0.05, 0.07, 0.05); P(g, tubo, luz('#ffffff'), 0, (y - 0.33) / 2, 0, 0.007, y - 0.33, 0.007); P(g, bola, luz('#ffffff'), -0.08, y + 0.1, 0.19, 0.03, 0.05, 0.02); fiesta.add(g); g.userData.i = i; return g; });
    const t_ = new THREE.Group(); t_.position.set(-1.3, 0, 0.55); fiesta.add(t_); P(t_, tubo, '#c98a5a', 0, 0.12, 0, 0.42, 0.24, 0.42); P(t_, tubo, '#fff3e0', 0, 0.255, 0, 0.4, 0.03, 0.4); P(t_, tubo, '#ff9ec4', 0, 0.38, 0, 0.32, 0.22, 0.32); P(t_, tubo, '#fff6ea', 0, 0.5, 0, 0.33, 0.05, 0.33); P(t_, tubo, '#ffd23f', 0, 0.6, 0, 0.2, 0.16, 0.2); P(t_, tubo, '#fff6ea', 0, 0.69, 0, 0.21, 0.04, 0.21); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; P(t_, bola, '#ff4f7b', Math.sin(a) * 0.27, 0.54, Math.cos(a) * 0.27, 0.035); }
    P(t_, tubo, '#5fc3ff', 0, 0.8, 0, 0.025, 0.2, 0.025); fiesta.userData.vela = P(t_, bola, luz('#ffd86a'), 0, 0.96, 0, 0.04, 0.075, 0.04); for (let i = 0; i < 9; i++) { const x = -2.2 + i * 0.55; P(fiesta, cono, ['#ff5d8f', '#ffd23f', '#4fc3f7', '#5fd068'][i % 4], x, 2.72 - 0.26 * Math.cos(x * 0.68), -1.1, 0.17, 0.3, 0.03).rotation.x = Math.PI; }
  }
  function cuadro() {
    const si = esHoy() && !ocupado() && !Tardi.es(Juego.s); fiesta.visible = si; if (si) { if (!fiesta.children.length) armarFiesta(); for (const g of fiesta.userData.globos) { g.rotation.z = Math.sin(t * 1.1 + g.userData.i * 1.7) * 0.05; } fiesta.userData.vela.scale.y = 0.075 + Math.sin(t * 17) * 0.012; }
    const b = !ocupado() && falta() && $('panel').hidden && Guiado.paso < 0; if (botonF.hidden === b) botonF.hidden = !b;
  }
  const antes = window.cuadroNavidad; window.cuadroNavidad = () => { antes?.(); cuadro(); };

  function regalo() { // lo que no tenga: de la tienda, luego de lujo, y si ya tiene todo, un huevo raro
    const l = ARTICULOS.filter(a => a[2] && !bolsa.comprados.includes(a[0]) && !Ridiculo.es(a[0])), casa = l.filter(a => !Pro.es(a[0])), de = casa.length ? casa : l, s = Juego.s;
    if (de.length) { const a = de[Math.floor(Math.random() * de.length)]; bolsa.comprados.push(a[0]); if (!s.muerta && !Tardi.es(s)) { s.acc = a[0]; Juego.guardar(); armar(); } return { titulo: a[1], texto: Pro.es(a[0]) ? 'Es de lujo. ¡Y ya te lo enseña puesto!' : 'Ya es tuyo. ¡Y ya te lo enseña puesto!', cara: { ...s, durmiendo: false, acc: a[0] } }; }
    const raro = ['dorado', 'sombra', 'brillante'][new Date().getFullYear() % 3], semilla = Math.floor(Math.random() * 4294967295), g = { ...Criaturas.genesDe(semilla, null), raro }; if (raro === 'dorado') Object.assign(g, { c1: '#ffc928', c2: '#e88f12', c3: '#fff0a8' }); if (raro === 'sombra') Object.assign(g, { c1: '#5b4b86', c2: '#362b59', c3: '#b9a8e6' });
    const donde = Juego.hallar({ semilla, genes: g }); if (!donde) return null; return { titulo: { dorado: 'Un huevo dorado', sombra: 'Un huevo de sombra', brillante: 'Un huevo brillante' }[raro], texto: donde === 'Caja' ? 'Te espera en la Caja.' : 'Te espera en la guardería.', huevo: Criaturas.crear(semilla, null, g).col };
  }
  // la canción de siempre, a la manera de tu Mono: él pone la voz al final de cada verso
  function cantar() {
    const V = [[392, 0.75], [392, 0.25], [440, 1], [392, 1], [523, 1], [494, 2], [392, 0.75], [392, 0.25], [440, 1], [392, 1], [587, 1], [523, 2], [392, 0.75], [392, 0.25], [784, 1], [659, 1], [523, 1], [494, 1], [440, 2], [698, 0.75], [698, 0.25], [659, 1], [523, 1], [587, 1], [523, 2.4]]; let x = 0.1; const B = 0.42;
    V.forEach(([f, n], i) => { nota(f, f, n * B * 0.9, x, 'triangle'); if (n >= 1) nota(f / 2, f / 2, n * B * 0.6, x, 'sine'); if (n >= 2 && !mudo && audio?.state === 'running') Voces.decir(audio, Juego.s, i > 18 ? 'euforia' : 'feliz', 0.8, x + 0.1); x += n * B; }); return x;
  }
  botonF.onclick = () => {
    if (!falta()) return; if (Juego.s.durmiendo && !Juego.s.enfermo) Juego.despertar(); const r = regalo(); if (!r) { sonar('no'); return brindis('Es un huevo. Haz lugar en la Caja.'); } bolsa.pastel = new Date().getFullYear(); guardarBolsa(); botonF.hidden = true; const s = Juego.s;
    window.anotarDiario?.(s.id, `Hoy fue el cumpleaños de su humano. Regalo: ${r.titulo.toLowerCase()}.`); Magia.grito('¡FELIZ CUMPLE!', { colores: ['#ff5d8f'] }); hacerGesto('festejo'); corazones(8); const dura = cantar(), C = ['#ff5d8f', '#ffd23f', '#4fc3f7', '#5fd068', '#8d6bff']; for (let i = 0; i < 7; i++) setTimeout(() => { if (!ocupado()) explotar((Math.random() - 0.5) * 3, 2.2, 0.4, C, 16, 2.4); }, i * 1300); setTimeout(() => hacerGesto('festejo'), dura * 500);
    setTimeout(() => { if (ocupado() || document.getElementById('mudanza')) return brindis(`Tu regalo: ${r.titulo}`); const cara = el('div', 'gcara'), pie = el('div', 'pie'), b = el('button', 'si', '¡Gracias!'); cara.append(r.huevo ? Prologo.fotoHuevo(r.huevo) : retrato(r.cara)); b.onclick = Mudanza.quitar; pie.append(b); Mudanza.abrir('Feliz cumpleaños, humano', cara, el('p', 'gjuego', r.titulo), el('p', '', r.texto), el('p', '', `«${['Un año más de aguantarme.', 'Te guardé la vela. La mordí tantito.', 'Eres mi humano favorito. Y conozco como a tres.', 'No sé cuánto es un año. Se siente bien.'][new Date().getFullYear() % 4]}»`), pie); }, dura * 1000 + 500);
  };

  // --- La carcasa fantasma se gana cuidando: 40 días de un Mono, eterno o sobreviviente. Si se fue antes, cuentan también los que lleva de guardián ---
  const META = 960, lleva = e => (e.edad || 0) + (e.muerta ? e.esp || 0 : 0), faltaAlma = e => bolsa.alma || Tardi.es(e) ? 0 : Math.ceil((META - lleva(e)) / 24);
  setInterval(() => {
    if (bolsa.alma) return; const l = [...Juego.todas, ...(Juego.caja || [])]; if (l.some(e => e.muerta && e.sabeAlma)) { bolsa.alma = 1; guardarBolsa(); window.revisarCarcasa(); return pintarLook(); } // quien ya la tenía se la queda
    const e = l.find(e => e.nacida && !Tardi.es(e) && lleva(e) >= META); if (!e || !Mudanza.quieto() || !$('panel').hidden || [...document.querySelectorAll('#lcd button')].some(b => b.textContent === 'Cerrar' && b.offsetParent)) return; bolsa.alma = 1; guardarBolsa(); pintarLook(); if (!e.muerta || e.edad < META) { sonar('nace'); Magia.grito('¡CARCASA FANTASMA!', { colores: ['#2fc4ad'] }); decir(`${nombreDe(e)} cumplió 40 días ${e.muerta ? 'entre su vida y cuidando a los demás' : 'contigo'}. Ganaste la carcasa fantasma: engrane, Carcasa.`); avisoHasta = Date.now() + 9000; lcd(); window.anotarDiario?.(e.id, 'Cumplió 40 días. Ganó la carcasa fantasma.'); }
  }, 4000);
  pintar();
  return { preguntar, mayor, chico, anios, impide, conDuelo, faltaAlma, esHoy, falta, pintar, quitar, get dicho() { return !!c; }, get abierta() { return !!hoja; } };
})();
