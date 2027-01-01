// Chismes del pueblo: los vecinos comentan lo que de verdad te pasa, cada quien a su modo.
// bolsa.chis = [[cuándo, qué, id del Mono, su nombre, el otro, detalle]]
window.Chismes = (() => {
  const TOPE = 14, VIDA = 4 * 864e5, alguno = l => l[Math.floor(Math.random() * l.length)];
  function anotar(que, e, otro = '', x = '') {
    if (!e) return; const l = (bolsa.chis || []).filter(c => Date.now() - c[0] < VIDA);
    l.push([Date.now(), que, e.id, nombreDe(e).slice(0, 40), String(otro).slice(0, 40), String(x).slice(0, 60)]); bolsa.chis = l.slice(-TOPE); guardarBolsa();
  }
  // la fama sale de los últimos resultados: positiva si va ganando, negativa si va perdiendo
  function resultado(e, otro, gane, vengo) {
    const f = bolsa.fama ??= {}, n = f[e.id] || 0; f[e.id] = gane ? Math.max(1, n + 1) : Math.min(-1, n - 1); const v = f[e.id];
    for (const k in f) if (![...Juego.todas, ...Juego.caja].some(m => String(m.id) === k)) delete f[k];
    if (vengo) anotar('vengo', e, otro); else if (v === 3 || v > 3 && v % 5 === 0) anotar('racha', e, otro, v); else if (v === -3 || v < -3 && v % 5 === 0) anotar('salado', e, otro, -v); else if (Math.random() < 0.5) anotar(gane ? 'gano' : 'perdio', e, otro); else guardarBolsa();
  }
  const apodo = e => { const v = bolsa.fama?.[e.id] || 0, c = Ridiculo.activo(e); if (e.muerta) return 'el fantasma'; if (c) return { burro: 'el orejón', letrero: 'el del letrerito', calzon: 'el del calzón', cono: 'cabeza de lámpara', payaso: 'el payasito', tubos: 'cabeza de tubos' }[c.a]; if ((bolsa.torneo || 0) >= RIVALES.length) return 'el campeón'; if (e === Juego.huesped && v < 3) return 'la visita'; return v >= 10 ? 'la leyenda' : v >= 5 ? 'el invencible' : v >= 3 ? 'el picudo' : v <= -5 ? 'el saladísimo' : v <= -3 ? 'el salado' : ''; };

  // Doña Pico exagera, Don Musgo no cree en nadie y Tita es fan
  const DICE = {
    gano: { pico: ['Que {m} le ganó a {o}. ¡Dicen que tembló!', '{m} dejó a {o} viendo estrellitas. Yo las conté.'], musgo: ['{m} le ganó a {o}. Pura suerte.', '¿Que {m} le ganó a {o}? A mí me tocaron rivales de verdad.'], tita: ['¡{m} le ganó a {o}! ¡Yo quiero ser así!', '¿Me das tu autógrafo? ¡Por lo de {o}!'] },
    perdio: { pico: ['Dicen que {o} hizo llorar a {m} tres días. Yo nomás repito.', 'Pobre {m}. Que {o} ni se despeinó.'], musgo: ['{m} perdió con {o}. Yo ya lo sabía.', 'Perder contra {o}… en mis tiempos daba pena.'], tita: ['{o} hizo trampa, ¿verdad? Yo le voy a {m}.', 'No le hace que ganara {o}. ¡{m} es más bonito!'] },
    vengo: { pico: ['¡{m} se vengó de {o}! Llevo todo el día contándolo.', 'Lo de {m} y {o} ya parece novela.'], musgo: ['Conque {m} se vengó de {o}. Mmm. Bien hecho.', 'El que la hace la paga. ¿Verdad, {o}?'], tita: ['¡REVANCHA! ¡Grité tanto que perdí un diente!', '¡Sabía que {m} le iba a ganar a {o}!'] },
    racha: { pico: ['¡{m} lleva {x} seguidas! Yo oí que fueron cien.', 'Dicen que {m} desayuna rivales. {x} al hilo.'], musgo: ['{x} seguidas… que {m} no se confíe.', '{m} gana mucho. Sospechoso.'], tita: ['¡{x} seguidas! ¡{m} para presidente!', 'Ya le puse {m} a mi pelota. ¡{x} al hilo!'] },
    salado: { pico: ['{m} lleva {x} perdidas. ¿Ya le hicieron una limpia?', 'Que a {m} se le cruzó un gato negro. {x} veces.'], musgo: ['{x} derrotas. Hasta yo le ganaba a {m}.', 'Dile a {m} que perder también cansa.'], tita: ['{m} pierde a propósito para que nadie se ponga triste.', 'Le hice un dibujo a {m} para que ya gane.'] },
    castigo: { pico: ['¿Ya viste a {m}? ¡Con {x}! No me aguanto la risa.', '{o} le ganó un favor a {m}. Mira nomás cómo anda.'], musgo: ['{x}. En mis tiempos había dignidad.', 'Yo no me río de {m}. Me río junto a {m}.'], tita: ['¿Por qué {m} trae eso? ¡Yo también quiero!', 'Mi mamá dice que no señale a {m}. ¡Pero mira!'] },
    torneo: { pico: ['¡{m} ganó en la arena! Se oyó hasta el mar.'], musgo: ['Vi a {m} en la arena. No estuvo mal. No le digas.'], tita: ['¡{m} ganó en la arena y yo estaba en primera fila!'] },
    cria: { pico: ['¡{m} tuvo un bebé! Yo ya sabía desde antes.'], musgo: ['Otro chamaco en el pueblo. Que no pise mi pasto.'], tita: ['¡El bebé de {m} me apretó el dedo!'] },
    crecio: { pico: ['¿Viste cómo creció {m}? Ayer cabía en una taza.'], musgo: ['{m} ya creció. Ahora sí que trabaje.'], tita: ['¡{m} creció! ¿Yo cuándo?'] },
    alma: { pico: ['Anoche vi flotar a {m}. Me saludó y todo.'], musgo: ['{m} ya es fantasma. Se le extraña. Tantito.'], tita: ['{m} me hace cosquillas de noche. ¡Es fantasma!'] },
    ayuda: { pico: ['{m} me ayudó. Lo voy a contar bonito.'], musgo: ['{m} es de los pocos que ayudan.'], tita: ['¡{m} es mi mejor amigo del mundo!'] },
    broma: { pico: ['¿Supiste? {o} anduvo haciendo travesuras en casa de {m}.', 'Yo vi a {o} salir corriendo de tu casa. Muerto de risa.'], musgo: ['{o} hizo una travesura. En mis tiempos barríamos la calle.'], tita: ['¡{o} le hizo una broma a {m}! ¡Yo le ayudé! Ay, no debía decir.'] },
    espectro: { pico: ['Dicen que {m} ya es {x}. ¡De noche ilumina toda la cuadra!'], musgo: ['{m}, {x}. Cuida bien. Lo reconozco.'], tita: ['¡{m} es {x}! ¡Le pedí un deseo!'] },
    secreta: { pico: ['¡{m} es {x}! ¡Me lo contó un pajarito! Bueno, lo vi por la ventana.'], musgo: ['{x}, ¿eh? En mis tiempos había uno igual. Yo.'], tita: ['¡¡{m} es {x}!! ¡Me voy a desmayar!'] },
    pleito: { pico: ['Entre {m} y {o} hay algo. Y yo voy a averiguar qué.', '{o} anda diciendo que {m} le tiene miedo.'], musgo: ['Que {m} arregle lo de {o} y ya.', '{o} pasó por aquí. Venía muy presumido.'], tita: ['Cuando {m} le gane a {o}, ¡hago una fiesta!'] },
    clon: { pico: ['Vi dos {m}. ¡DOS! Y yo ni había desayunado.', 'Que a {m} lo sacaron de un frasco. Yo oí el corcho.'], musgo: ['Otro {m}. Con uno ya tenía.', 'En mis tiempos salíamos de un huevo.'], tita: ['¡Hay otro {m}! ¿Me hacen otra yo?', '¿El {m} nuevo es el gemelo malvado?'] },
    teoria: { pico: ['{m} anda diciendo que {x}. Yo ya lo sospechaba.', '¿Oíste? Que {x}. Me lo dijo {m} en secreto.'], musgo: ['{m} dice que {x}. Puras tonterías. …¿Verdad?', 'Que {x}, dice. Ya no duermo bien.'], tita: ['¡{m} me contó que {x}! ¡Se lo dije a todos!', 'Si {x}, ¿hoy hay escuela?'] },
    vilano: { pico: ['Llegó {m}, del prado de los Vilanos. Dicen que se cepilla cien veces. ¡Cada pelo!', 'Toqué a {m} tantito. ¡Es una nube!'], musgo: ['{m}… Muy limpio. Sospechoso.', 'Mi pasto amaneció con pelusa. No voy a decir de quién. De {m}.'], tita: ['¿A {m} se le puede abrazar? ¡YA LO ABRACÉ!', 'Le soplé la cola a {m} y pedí un deseo. ¡Dos!'] },
    vilanoley: { pico: ['¡{m} es de ARCOÍRIS! ¡Se me cayó la taza!', 'Dicen que donde pisa {m} nace un crayón.'], musgo: ['{m} trae todos los colores. Que escoja uno.', 'Vi a {m}. No voy a decir que está bonito. Está bonito.'], tita: ['¡¡{m} ES UN ARCOÍRIS CON PATAS!!', '¡{m} tiene estrellas en los ojos! ¡DE VERDAD!'] },
    vilanoadios: { pico: ['{m} se fue con el viento. Me dejó el sillón lleno de pelusa.'], musgo: ['Ya se fue {m}. Qué silencio. …Demasiado.'], tita: ['Guardé un pelito de {m}. ¡Lo voy a sembrar!'] },
    nada: { pico: ['Hoy no hay chisme. Haz algo, por favor.', 'Dicen que en el OCSO ya no hay café. ¡Un escándalo!', 'Yo no soy chismosa. Nada más me fijo mucho.'], musgo: ['Qué paz. No la arruines.', 'Mi pasto está más verde que ayer. Anótalo.', 'Va a llover. O no. Ya veremos.'], tita: ['¿Sabías que las nubes son de pan?', 'Conté mis dedos y siguen siendo los mismos.', '¡Una mariposa me vio feo!'] }
  };
  const HOLA = { pico: ['¡Ahí viene {a}!', 'Miren quién es: {a}.'], musgo: ['Mmm… {a}.', 'Con que tú eres {a}.'], tita: ['¡Es {a}! ¡Es {a}!', '¡Mamá, mira! ¡{a}!'] };
  const llenar = (f, c) => f.replaceAll('{m}', c[3]).replaceAll('{o}', c[4] || 'alguien').replaceAll('{x}', c[5]).slice(0, 110);
  const noticias = () => {
    const l = (bolsa.chis || []).filter(c => Array.isArray(c) && DICE[c[1]] && Date.now() - c[0] < VIDA && (c[1] !== 'castigo' || Ridiculo.activo([...Juego.todas, ...Juego.caja].find(e => e.id === c[2])))), R = Rivales.peor(Juego.s);
    if (R) l.unshift([0, 'pleito', Juego.s.id, nombreDe(Juego.s), R.n, '']); return l;
  };
  const oidos = {}; // para que cada quien no repita lo mismo
  function cuento(id) {
    const s = Juego.s, a = apodo(s), dichos = oidos[id] ??= []; let l = noticias().reverse().flatMap((c, i) => (DICE[c[1]][id] || []).map(f => [llenar(f, c), i]));
    if (a && !dichos.includes('hola')) { dichos.push('hola'); return alguno(HOLA[id]).replaceAll('{a}', a); }
    l = l.filter(x => !dichos.includes(x[0])); let f = l.length ? alguno(l.filter(x => x[1] <= l[0][1] + 2))[0] : null; // primero lo más fresco
    if (!f) { const n = DICE.nada[id].filter(x => !dichos.includes(x)); f = alguno(n.length ? n : DICE.nada[id]); }
    dichos.push(f); if (dichos.length > 9) dichos.splice(1, 3); return f;
  }
  // lo que se cuenta de ti cuando un amigo visita tu pueblo
  const paraVisita = () => { const l = noticias().slice(-4), o = {}; for (const [id] of VECINOS) o[id] = (l.length ? l : [[0, 'nada', 0, '', '', '']]).map(c => llenar(alguno(DICE[c[1]][id]), c)).slice(0, 4); return o; };
  const leer = o => Object.fromEntries(VECINOS.map(([id]) => [id, (Array.isArray(o?.[id]) ? o[id] : []).filter(x => typeof x === 'string' && x.length <= 110).slice(0, 4)]));

  // --- El globito encima del vecino ---
  const nube = Object.assign(document.createElement('div'), { id: 'chisme', hidden: true }), v3 = new THREE.Vector3(); let de = null, hasta = 0, luego = 0;
  $('lcd').append(nube);
  function contar(P, v) {
    const lista = P.visita?.chismes?.[v.id], frase = P.visita ? (lista?.length ? lista[v.dicho = ((v.dicho ?? -1) + 1) % lista.length] : 'Bienvenido al pueblo.') : cuento(v.id);
    nube.replaceChildren(Object.assign(document.createElement('b'), { textContent: v.nombre }), document.createTextNode(frase)); nube.hidden = false; de = v; hasta = t + 2.4 + frase.length * 0.055; v.conto = true; v.salto = t;
    if (!mudo && audio?.state === 'running') Voces.decir(audio, v.e, { pico: 'curioso', musgo: 'decepcion', tita: 'euforia' }[v.id], 0.7);
  }
  function cuadro(P) {
    if (!P || P.dentro || P.enMar || !menu.hidden || t > hasta || de && Math.hypot(P.x - de.x, P.z - de.z) > 3.4) { if (!nube.hidden) { nube.hidden = true; luego = t + 1.5; de = null; } if (!P) return; }
    if (nube.hidden && !P.dentro && !P.enMar && menu.hidden && t > luego && t > P.hasta) { const v = P.vecinos.find(v => !v.conto && Math.hypot(P.x - v.x, P.z - v.z) < 2.3); if (v) contar(P, v); }
    if (nube.hidden) return; if (t - de.salto < 0.5) de.m.grupo.position.y += Math.abs(Math.sin((t - de.salto) * 12.6)) * 0.14;
    camara.updateMatrixWorld(); v3.set(de.x, 1.75, de.z).project(camara); const p = $('pantalla').getBoundingClientRect(), l = $('lcd').getBoundingClientRect(), e = l.width / $('lcd').offsetWidth || 1, an = nube.offsetWidth, al = nube.offsetHeight, W = $('lcd').offsetWidth;
    const x = ((v3.x + 1) / 2 * p.width + p.left - l.left) / e, y = ((1 - v3.y) / 2 * p.height + p.top - l.top) / e, izq = Math.max(6, Math.min(W - an - 6, x - an / 2)); nube.style.left = izq + 'px'; nube.style.top = Math.max(6, y - al - 10) + 'px'; nube.style.setProperty('--pico', Math.max(12, Math.min(an - 12, x - izq)) + 'px');
  }
  const boton = v => ['¿Qué cuentan?', () => contar(pueblo, v)];
  const eventoAntes = window.evento;
  window.evento = (n, ...x) => { eventoAntes?.(n, ...x); const s = Juego.s; if (!s?.nacida) return; if (n === 'torneo') anotar('torneo', s); else if (n === 'favor') anotar('ayuda', s); else if (n === 'cria') anotar('cria', s); };
  return { anotar, resultado, apodo, cuento, cuadro, boton, paraVisita, leer, noticias };
})();
