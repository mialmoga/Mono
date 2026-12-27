// El laboratorio: sacarle copia a un Mono desde una de sus fotos. Y lo que piensan los clones y los adoptados.
// e.clon = { g: qué tan copia es (1, 2, 3…), o: id de quien salió, de: su nombre, m: rarezas, mat: material raro, tono: cambio de color, gar: ya es garabato }
window.Clones = (() => {
  const PRECIO = 60, HORA = 36e5, alguno = l => l[Math.floor(Math.random() * l.length)];
  const hoy = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }, TOPE = 3;
  // van: cuántos clones hoy; ids: a quién ya se le sacó copia hoy, y los recién salidos del frasco, que descansan hasta mañana
  const deHoy = () => bolsa.clones?.f === hoy() ? { n: bolsa.clones.n || 0, ids: bolsa.clones.ids || [] } : { n: 0, ids: [] };
  const TITULO = ['Clon', 'Copia de copia', 'Copia de copia de copia', 'Ya ni se entiende'], titulo = g => TITULO[Math.min(3, g - 1)];
  const MAT = { metal: 'de metal', cristal: 'de cristal', perla: 'de perla' }, RARO = { ojo: 'con un ojo de más', tuerto: 'tuerto', brazo: 'con un brazo de más', unala: 'con una sola ala', cabezon: 'cabezón' };
  const lista = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l.at(-1)}` : l[0] || '';
  const rarezas = C => [...C.m.filter(x => RARO[x]).map(x => RARO[x]), ...(C.tono ? ['de otro color'] : [])];
  const queTiene = e => titulo(e.clon.g);

  // --- Cómo sale: 5 legendario, 15 chido, 30 o más raro y lo demás idéntico; entre más copia, más raro ---
  const chanceRaro = g => Math.min(75, 30 + 20 * (g - 1));
  function revolver(base, dado = Math.random() * 100, chueco = Math.random()) {
    const a = base.clon, g = (a?.g || 0) + 1, C = { g, o: base.id, de: nombreDe({ ...base, clon: undefined }).slice(0, 40), m: [...a?.m || []], ...(a?.mat && { mat: a.mat }), ...(a?.tono && { tono: a.tono }) };
    const que = dado < 5 ? 'legendario' : dado < 20 ? 'chido' : dado < 20 + chanceRaro(g) ? 'raro' : 'igual', genes = Criaturas.genesDe(base.semilla, base.tipo, base.genes);
    if (que === 'raro' || que === 'legendario') {
      const ojos = genes.ojos ?? 2, puede = ['cabezon', 'brazo', 'unala', 'tono', ...(ojos > 1 && !C.m.includes('ojo') ? ['tuerto'] : []), ...(ojos < 3 && !C.m.includes('tuerto') ? ['ojo'] : [])].filter(x => !C.m.includes(x) && !(x === 'tono' && C.tono)), n = que === 'raro' && Math.random() < 0.25 + 0.15 * g ? 2 : 1;
      for (let i = 0; i < n && puede.length; i++) { const x = puede.splice(Math.floor(Math.random() * puede.length), 1)[0]; if (x === 'tono') C.tono = +(0.2 + Math.random() * 0.6).toFixed(2); else { C.m.push(x); if (x === 'ojo' || x === 'tuerto') for (const y of ['ojo', 'tuerto']) if (puede.includes(y)) puede.splice(puede.indexOf(y), 1); } }
    }
    if (que === 'chido' || que === 'legendario') C.mat = alguno(Object.keys(MAT).filter(x => x !== C.mat && x !== genes.m1));
    if (a?.gar || g >= 4 || g === 3 && chueco < 0.4) { C.gar = 1; for (const x of ['chueca', 'dispar']) if (!C.m.includes(x)) C.m.push(x); }
    return { C, que };
  }
  function clonar(base, dado, chueco) {
    const { C, que } = revolver(base, dado, chueco), d = {}; for (const k of ['semilla', 'tipo', 'genes', 'forma', 'edad', 'brote', 'aletas', 'perso', 'modo', 'fuerza', 'velocidad', 'defensa', 'gen', 'mezcla']) if (base[k] !== undefined) d[k] = JSON.parse(JSON.stringify(base[k]));
    // el que ya se iba de viejito no vuelve a nacer viejito
    if (d.modo === 'sobreviviente') d.edad = Math.min(d.edad, 900);
    const id = crypto.getRandomValues(new Uint32Array(1))[0], inicio = C.gar ? 'desperte en un frazko. ¿kien soi? ¿i mi mano?' : C.g > 1 ? 'Desperté en un frasco. Otra vez. ¿O fue a otro?' : 'Desperté en un frasco. Afuera había alguien igualito a mí.';
    const aCaja = !Juego.hallar({ ...d, id, nacida: true, visto: Date.now(), cari: 40, clon: C, pens: Date.now(), n: { comida: 70, energia: 80, animo: 70, limpieza: 40 }, diario: [[Date.now(), +(d.edad || 0).toFixed(1), inicio]] }, false); if (aCaja) return null;
    const H = deHoy(); pagar(-PRECIO); bolsa.clones = { f: hoy(), n: H.n + 1, ids: [...H.ids, base.id, id] }; guardarBolsa(); const e = [...Juego.todas, ...Juego.caja].find(x => x.id === id); Chismes.anotar('clon', e); Tarjetero.revisar(); return { e, que };
  }

  // --- La pantalla del laboratorio ---
  const el = (tag, clase, texto, ...h) => { const o = document.createElement(tag); if (clase) o.className = clase; if (texto) o.textContent = texto; o.append(...h); return o; }, boton = (x, f, clase) => { const b = el('button', clase, x); b.onclick = f; return b; };
  const pantalla = el('div'); pantalla.id = 'laboratorio'; pantalla.hidden = true; document.body.append(pantalla); let vivo = null;
  function cerrar() { if (vivo) { cancelAnimationFrame(vivo.cuadro); vivo.E.traverse(o => { if (o.isMesh && o.userData.mio) { o.geometry.dispose(); o.material.dispose(); } }); if (vivo.m) soltar(vivo.m.grupo); vivo = null; } pantalla.hidden = true; pantalla.replaceChildren(); }
  function abrir(base) {
    const g = (base.clon?.g || 0) + 1, raro = chanceRaro(g), H = deHoy(), falta = Tardi.es(base) ? `A ${nombreDe(base)} la máquina no le entiende. Es único.` : H.n >= TOPE ? 'Ya van tres clones hoy. La máquina echa humo: hasta mañana.' : H.ids.includes(base.id) ? `${nombreDe(base)} ya estuvo hoy en el frasco. Mañana sí, o prueba con otro.` : bolsa.monedas < PRECIO ? `Te faltan ${PRECIO - bolsa.monedas} monedas.` : Juego.todas.length >= Juego.MAX && Juego.caja.length >= 60 ? 'No cabe nadie más: ni en la guardería ni en la Caja.' : '';
    const ODDS = [['Idéntico', 80 - raro], ['Sale raro', raro], ['Material precioso', 15], ['Mutante legendario', 5]].filter(x => x[1] > 0);
    Carta.cerrar(); pantalla.hidden = false;
    pantalla.replaceChildren(el('div', 'papelito', '', el('h1', '', 'LABORATORIO'), el('div', 'retr', '', retrato({ ...base, muerta: false })), el('p', '', g === 1 ? `Vas a sacarle copia a ${nombreDe(base)}. El original no se toca.` : `${nombreDe(base)} ya es una copia. Va a salir: ${titulo(g).toLowerCase()}.`),
      ...ODDS.map(([x, n]) => { const r = el('div', 'odd', '', el('span', '', x), el('b', '', `${n}%`)); r.style.setProperty('--n', n + '%'); return r; }), ...(g === 3 ? [el('p', 'ojo', 'Ya casi no hay tinta: puede salir en garabato.')] : g > 3 ? [el('p', 'ojo', 'Sale en garabato, eso es seguro.')] : []), el('p', '', falta || `Cuesta ${PRECIO} monedas (tienes ${bolsa.monedas}). ${H.n === 2 ? 'Es el último de hoy.' : `Hoy te quedan ${TOPE - H.n}, de Monos distintos.`}`),
      el('div', 'botones', '', Object.assign(boton(`Clonar $${PRECIO}`, () => { const r = clonar(base); r ? maquina(r) : cerrar(); }, 'si'), { disabled: !!falta }), boton('Mejor no', () => { cerrar(); Tarjetero.refrescar(); }))));
  }
  const LETRERO = { igual: 'IDÉNTICO', raro: 'SALIÓ RARO', chido: '¡SALIÓ CHIDO!', legendario: '¡MUTANTE LEGENDARIO!' };
  function maquina({ e, que }) {
    const r = Carta.dibujante(), tela = r.domElement, E = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 0.1, 40), dice = el('p', 'dice', 'Mezclando…'), abajo = el('div', 'botones'); Carta.luces(E); pantalla.replaceChildren(tela, dice, abajo);
    const mio = (geo, mat, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.userData.mio = true; E.add(o); return o; }, toon = c => new THREE.MeshToonMaterial({ color: c });
    mio(new THREE.CylinderGeometry(1.45, 1.6, 0.3, 28), toon('#6b5b95'), 0, -0.16); mio(new THREE.CylinderGeometry(1.3, 1.36, 0.1, 28), toon('#ffcf3a'), 0, 0.03); const luzes = [0, 1, 2, 3, 4].map(i => { const a = -0.8 + i * 0.4; return mio(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: '#58ff9b' }), Math.sin(a) * 1.55, -0.14, Math.cos(a) * 1.55); });
    const frasco = new THREE.Group(); E.add(frasco); const pon = o => { frasco.add(o); return o; };
    const agua = pon(mio(new THREE.CylinderGeometry(1.14, 1.14, 2.3, 28), new THREE.MeshBasicMaterial({ color: '#4dff9a', transparent: true, opacity: 0.34, depthWrite: false }), 0, 1.2)), vidrio = pon(mio(new THREE.CylinderGeometry(1.2, 1.2, 2.5, 28, 1, true), Brillos.burbuja('#c8fff0', 0.06, 0.5), 0, 1.3)); agua.renderOrder = 2; vidrio.renderOrder = 3; pon(mio(new THREE.CylinderGeometry(1.26, 1.26, 0.2, 28), toon('#6b5b95'), 0, 2.62)); pon(mio(new THREE.CylinderGeometry(0.3, 0.42, 0.24, 16), toon('#ff5d8f'), 0, 2.82));
    const burbujas = Array.from({ length: 16 }, (_, i) => { const o = pon(mio(new THREE.SphereGeometry(0.04 + (i % 4) * 0.02, 8, 6), new THREE.MeshBasicMaterial({ color: '#eafff4', transparent: true, opacity: 0.75, depthWrite: false }))); o.renderOrder = 2; o.fase = i / 16; o.a = i * 2.4; return o; });
    const m = Criaturas.crear(e.semilla, e.tipo, e.genes); vestir(m, e); E.add(m.grupo); m.grupo.scale.setScalar(0.94); const caras = []; m.grupo.traverse(o => { if (o.isMesh) caras.push([o, o.material]); }); const negro = new THREE.MeshBasicMaterial({ color: '#0d3b2a' }), sombra = si => caras.forEach(([o, x]) => o.material = si ? negro : x); sombra(true);
    let w = 0, h = 0, t0 = 0, listo = false, chispas = []; const V = vivo = { E, m, cuadro: 0 }, C = e.clon, q = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    const suenaMal = i => nota(180 + i * 45, 120 + i * 60, 0.16, 0, 'sawtooth'), FRASES = ['Mezclando…', C.g > 1 ? 'Ajustando el tóner…' : 'Copiando recuerdos…', C.g > 2 ? 'Uy. Eso no iba ahí…' : 'Agítese antes de usar…', '¡Ahí viene!']; let paso = -1;
    function revelar() {
      listo = true; sombra(false); negro.dispose(); destello?.(); navigator.vibrate?.([40, 50, 90]); que === 'igual' ? SONIDOS.entrada?.() : SONIDOS.gana(); const raros = rarezas(C), detalle = C.gar ? 'Lo dibujaron de memoria. Y sin memoria.' : [raros.length ? `Salió ${lista(raros)}.` : '', C.mat ? `Es todo ${MAT[C.mat] || 'de otro material'}.` : ''].filter(Boolean).join(' ') || 'Ni él sabe cuál es cuál.';
      for (let i = 0; i < 34; i++) { const o = mio(new THREE.OctahedronGeometry(0.05), new THREE.MeshBasicMaterial({ color: alguno(que === 'legendario' ? ['#ffcf3a', '#fff3a0', '#ff8ad8'] : ['#58ff9b', '#c8fff0', '#ffcf3a']) }), 0, 1, 0), a = Math.random() * 6.28; o.v = [Math.cos(a) * (1 + Math.random() * 1.6), 2 + Math.random() * 2.6, Math.sin(a) * 1.4]; chispas.push(o); }
      dice.replaceChildren(el('b', '', C.gar ? '¡PURO GARABATO!' : LETRERO[que]), el('span', '', `${nombreDe(e)}: ${titulo(C.g).toLowerCase()}. ${detalle}`));
      abajo.append(boton('¡Hola!', () => { cerrar(); Tarjetero.cerrar(); const i = Juego.todas.indexOf(e); irA(null); if (i >= 0) { Juego.elegir(i); cambiar(); setTimeout(() => decirVoz(C.gar ? 'oi' : C.g > 1 ? '¿otra vez yo?' : '¿yo soy yo?', true, 'curioso'), 900); } else { decir(`La guardería está llena: ${nombreDe(e)} te espera en la Caja.`); lcd(); } }, 'si'), boton('Ver su tarjeta', () => { cerrar(); Tarjetero.refrescar(); Tarjetero.abrirMio(e.id); }));
    }
    const dibujar = ahora => {
      if (vivo !== V) return; V.cuadro = requestAnimationFrame(dibujar); t0 ||= ahora; const d = (ahora - t0) / 1000, dt = 0.016, nw = tela.clientWidth, nh = tela.clientHeight; if (nw !== w || nh !== h) { w = nw; h = nh; r.setPixelRatio(Math.min(2, devicePixelRatio)); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
      const lejos = Math.max(7.2, 4.6 / cam.aspect), hierve = q(d / 3.6); cam.position.set(0, 2.1, lejos - 0.9 * q((d - 4.6) / 1)); cam.lookAt(0, 1.25, 0);
      const n = Math.min(3, Math.floor(d / 1.15)); if (n !== paso && !listo) { paso = n; dice.textContent = FRASES[n]; if (!mudo) suenaMal(n); }
      burbujas.forEach(o => { const k = (o.fase + d * (0.25 + hierve * 0.7)) % 1; o.position.set(Math.sin(o.a + d) * 0.85, 0.15 + k * 2.1, Math.cos(o.a * 1.7 + d) * 0.6); }); luzes.forEach((o, i) => o.material.color.set(listo ? '#ffcf3a' : Math.floor(d * (3 + hierve * 9)) % 5 === i ? '#ffffff' : '#1c7a48'));
      const tiembla = listo ? 0 : hierve * 0.05; frasco.position.x = Math.sin(d * 47) * tiembla; frasco.rotation.z = Math.sin(d * 39) * tiembla * 0.6; m.grupo.position.set(frasco.position.x, 0.1 + (listo ? 0 : 0.22 + Math.sin(d * 2.3) * 0.1), 0); m.grupo.rotation.y = listo ? Math.sin((d - 4.6) * 0.9) * 0.55 : d * 1.6;
      if (d > 4.6 && !listo) revelar(); if (listo) { frasco.position.y = q((d - 4.6) / 0.9) * 5; agua.material.opacity = 0.34 * (1 - q((d - 4.6) / 0.4)); burbujas.forEach(o => o.visible = false); m.grupo.position.y = 0.1 + Math.abs(Math.sin(d * 4)) * 0.12 * (1 - q((d - 6.5) / 1.5)); m.ojos.forEach(o => o.scale.y = d % 3 < 0.13 ? 0.1 : 1); }
      for (const o of chispas) { o.v[1] -= dt * 5; o.position.x += o.v[0] * dt; o.position.y += o.v[1] * dt; o.position.z += o.v[2] * dt; o.rotation.x += 0.2; o.visible = o.position.y > -1; } r.render(E, cam);
    }; V.cuadro = requestAnimationFrame(dibujar);
  }

  // --- Mala letra ---
  const chafa = x => x.toLowerCase().normalize('NFD').replace(/(?!n\u0303)([a-z])[\u0300-\u036f]/g, '$1').normalize('NFC').replace(/qu(?=[ei])/g, 'k').replace(/c(?=[aou])/g, 'k').replace(/v/g, 'b').replace(/z/g, 's').replace(/\bh/g, '').replace(/ll/g, 'y').replace(/y\b/g, 'i').replace(/[¡¿]/g, '');
  const malEscrito = n => { const l = [...n.toLowerCase()]; if (l.length > 3) [l[1], l[2]] = [l[2], l[1]]; return l[0].toUpperCase() + l.slice(1).join(''); };

  // --- Adoptados: los que llegan en la tarjeta de alguien más (el que ya era tuyo solo regresa) ---
  function adoptar(l) { const antes = new Set([...Juego.todas, ...Juego.caja].map(e => String(e.id))); for (const e of l) if (e.nacida && !antes.has(String(e.id)) && !Tarjetero.memoria[e.id]) { e.adop = Date.now(); e.pens = 0; } }

  // --- Lo que piensan ---
  const CLON1 = ['¿El otro soy yo, o yo soy el otro?', 'Me acuerdo de mi primer mimo. ¿Fue mío o me lo contaron?', 'Hoy me vi en el espejo y le dije «original». No se rió.', 'Si a él le da comezón, ¿por qué me rasco yo?', 'Tengo recuerdos de cuando no estaba. Muy práctico.', 'Decidí que soy la edición especial.', 'Nací grande. Me perdí la parte de gatear.'];
  const PAR = [o => `Vi a ${o}. Me copió hasta el modo de caminar.`, o => `${o} y yo dijimos lo mismo al mismo tiempo. Tres veces.`, o => `Le pregunté a ${o} si se siente original. Se quedó pensando.`], PARO = [o => `${o} me mira raro. Yo también me miraría raro.`, o => `Hoy ${o} usó mi cara todo el día.`, o => `Le presté un recuerdo a ${o}. No me lo ha devuelto.`];
  // [lo que escribe en su diario, cómo lo cuentan los vecinos]
  const TEORIA = [['La Tierra se ve plana desde aquí. Nomás digo.', 'la Tierra es plana'], ['Conté las nubes: son siempre las mismas. Alguien las está reciclando.', 'las nubes son recicladas'], ['Los pájaros no parpadean. Los estoy vigilando.', 'los pájaros nos vigilan'], ['La luna nos sigue. Caminé para comprobarlo.', 'la luna nos anda siguiendo'], ['Don Musgo sabe algo del pasto. Está DEMASIADO verde.', 'el pasto de Don Musgo es falso'], ['El lunes no existe. Es el domingo disfrazado.', 'el lunes es un domingo disfrazado']];
  const SIMULA = [['Volteé rápido y el pueblo apenas estaba cargando.', 'el pueblo carga cuando no lo vemos'], ['Creo que vivo en una pantalla. Los dedos gigantes son la prueba.', 'vivimos adentro de una pantalla'], ['Se trabó todo tantito y nadie dijo nada. Yo sí lo sentí.', 'el mundo se trabó ayer tantito'], ['Creo que no soy real. Pero el hambre sí, así que comí.', 'nadie aquí es real'], ['Mi casa no tiene pared de enfrente. ¿Nadie más lo nota?', 'a su casa le falta una pared'], ['Encontré el borde del mundo. Tenía botones.', 'el mundo termina en unos botones']];
  const GARAB = ['oi komi. creo ke era mi mano.', 'me kai. el piso enpeso.', 'soi un dibujo?? i kien trae el lapis', 'kise aser una maroma i ise un nudo.', 'ay 2 yo. uno sabe sumar. no soi ese.', 'e desidido ser astronota.', 'me peine. era el gato. bueno una roka.', 'oi aprendi el abesedario: a, 4, pes.', 'la tiera es plana i yo tanbien.'];
  const ADOPTADO = ['Juraría que mi cama estaba del otro lado.', 'Soñé con una casa igualita a esta, pero con otra cara en la ventana.', 'Creo que caí en una realidad alterna. Aquí también hay pizza. Me quedo.', 'Hay otro yo en alguna parte. Lo siento cuando estornudo.', 'Hoy saludé a alguien que no conocía. Me contestó por mi nombre.', 'A veces me sé el final de cosas que aquí todavía no pasan.'], ENCASA = ['Ya no sé si vengo de otro lado. Pero aquí es casa.', 'Si hay otra realidad, que no me busquen. Aquí estoy bien.', 'Encontré mi lugar. Estaba junto al plato.', 'Al otro yo le deseo un humano tan bueno como el mío.'];
  const yaDijo = (e, x) => e.diario?.some(r => r[2] === x), nuevo = (e, l) => { const libres = l.filter(x => !yaDijo(e, x)); return libres.length ? alguno(libres) : null; };
  function piensa(e) {
    const todos = [...Juego.todas].filter(x => x.nacida && !x.muerta), original = e.clon && todos.find(x => x.id === e.clon.o), copia = todos.find(x => x.clon?.o === e.id); let x = null;
    if (original && Math.random() < 0.35 && !e.clon.gar) x = nuevo(e, PAR.map(f => f(nombreDe(original)))); else if (copia && Math.random() < 0.6) x = nuevo(e, PARO.map(f => f(nombreDe(copia))));
    if (!x && e.clon) { const C = e.clon; if (C.gar) x = nuevo(e, GARAB); else if (C.g === 1) x = nuevo(e, CLON1); else { const l = (C.g === 2 ? TEORIA : SIMULA).filter(p => !yaDijo(e, p[0])), p = l.length && alguno(l); if (p) { x = p[0]; Chismes.anotar('teoria', e, '', p[1]); } } }
    if (!x && e.adop) x = nuevo(e, (e.cari ?? 40) >= 70 ? ENCASA : ADOPTADO); return x;
  }
  // más o menos dos veces al día, solo los que están en la guardería
  function pensar() {
    if (document.hidden) return; let cambio = false; for (const e of Juego.todas) { if (!e.nacida || e.muerta || e.durmiendo || Juego.fase(e) === 'bebé') continue; if (!e.clon && !e.adop && !Juego.todas.some(x => x.clon?.o === e.id)) continue; if (e.adop && !e.pens) { e.pens = Date.now() - 9.9 * HORA; continue; } if (Date.now() - (e.pens || 0) < 10 * HORA) continue; e.pens = Date.now(); const x = piensa(e); if (x) window.anotarDiario?.(e.id, x); cambio = true; } if (cambio) Juego.guardar();
  }
  setInterval(pensar, 20000);
  // y en voz alta, de vez en cuando
  const VOZ = { 1: ['¿yo soy yo?', 'huelo a frasco', 'soy edición especial', '¿dónde está el otro?'], 2: ['la Tierra es plana', 'no confío en la luna', 'los pájaros espían', 'todo tiene sentido…'], 3: ['¿esto es real?', 'vi un botón en el cielo', 'vivo en una pantalla', '¿quién nos toca?'], gar: ['oi', 'ke es eso', 'mi mano sabe a krayola', 'soi arte', 'grrr… a no, ola'], adop: ['aquí huele distinto', '¿ya había venido?', 'hola… ¿otra vez?'] };
  const antes = frase; frase = que => { const s = Juego.s, x = antes(que); if (s.muerta || Juego.fase(s) === 'bebé') return x; const l = s.clon ? s.clon.gar ? VOZ.gar : VOZ[Math.min(3, s.clon.g)] : s.adop && (s.cari ?? 40) < 70 ? VOZ.adop : null; return l && ['feliz', 'mimo'].includes(que) && Math.random() < 0.4 ? alguno(l) : s.clon?.gar ? chafa(x) : x; };
  return { abrir, clonar, revolver, maquina, cerrar, chafa, malEscrito, adoptar, queTiene, titulo, piensa, pensar };
})();
