// El menú de dos: mientras haya otro teléfono conectado, los mismos cuadritos de siempre pero invitan.
// Los controles viejos (#duelo) siguen siendo el motor: aquí se les pone cara de juego y se les pica por dentro.
(() => {
  const nodo_ = (tag, clase, texto, ...h) => { const o = document.createElement(tag); if (clase) o.className = clase; if (texto) o.textContent = texto; o.append(...h); return o; };
  const boton_ = (texto, f, clase) => { const b = nodo_('button', clase, texto); b.onclick = f; return b; };
  const panel = $('panel'), quien = () => amigo?.nombre || 'tu amigo', tres = () => !!Bandos.tres;

  // --- Arriba: con quién estás ---
  const barra = nodo_('div'), cara = nodo_('div', 'cara'), titulo = nodo_('b'), con = nodo_('span'), dice = nodo_('p'); barra.id = 'conbarra'; dice.id = 'condice';
  const corta = boton_('Desconectar', () => { if (corta.dataset.va) return $('cortar').click(); corta.dataset.va = 1; corta.textContent = '¿Seguro?'; setTimeout(() => { delete corta.dataset.va; corta.textContent = 'Desconectar'; }, 2600); });
  barra.append(cara, nodo_('div', 'quienes', '', titulo, con), corta); panel.prepend(barra, dice);
  function pintarBarra() {
    titulo.textContent = Bandos.tres === 3 ? 'CON AMIGOS (3)' : 'CON AMIGOS'; con.textContent = tres() ? Bandos.tres === 3 ? 'Los tres pueden jugar Pintura' : 'Pueden jugar Pintura' : amigo ? `Tú y ${amigo.nombre}` : 'Conectados';
    if (!ocupado()) cara.replaceChildren(...(amigo ? [retrato({ ...amigo.e, edad: Math.floor(amigo.e.edad / 24) * 24 })] : []));
    panel.classList.toggle('detres', tres()); grupoCasa.textContent = `Con ${quien()}`;
  }
  let reloj = 0;
  new MutationObserver(() => { const x = $('redestado').textContent; dice.textContent = x; dice.hidden = !x; clearTimeout(reloj); reloj = setTimeout(() => dice.hidden = true, 7000); }).observe($('redestado'), { childList: true });

  // --- Los cuadritos ---
  const cuadro = (icono, texto, f, { solo, ancho, explica } = {}) => { const b = boton_(texto, () => { if (!solo && tres() && icono !== 'pinturabtn') { sonar('no'); return brindis('De a tres, por ahora solo Guerra de pintura.'); } f(); }, 'cuadro' + (ancho ? ' ancho' : '')); b.style.setProperty('--ico', iconoMono(icono)); if (explica) b.dataset.dice = explica; if (!solo && icono !== 'pinturabtn') b.dataset.dos = 1; return b; };
  const rejilla = (n, ...h) => { const r = nodo_('div', 'rejilla', '', ...h); r.style.setProperty('--n', n); return r; }, grupo = t => nodo_('h2', 'grupo', t), pica = id => () => $(id).click();
  const seccion = (tab, ...h) => { const s = nodo_('section', 'deados'), inicio = nodo_('div', 'inicio', '', ...h), hoja = nodo_('div', 'hoja'); s.dataset.tab = tab; hoja.hidden = s.hidden = true; s.append(inicio, hoja); return { s, inicio, hoja }; };
  const conLado = r => { r.classList.add('lado'); return r; };
  const jugar_ = seccion('jugar', rejilla(1, cuadro('pueblobtn', 'Pueblo juntos', pica('visita'), { ancho: true, explica: 'Paseen por el pueblo de uno' })), grupo('Maquinitas'),
    conLado(rejilla(2, cuadro('pinturabtn', 'Guerra de pintura', pica('pinturared')), cuadro('escondidasbtn', 'Escondidas', pica('esconred')), cuadro('carreras', 'Carreritas', () => abre(jugar_, hojaPista)), cuadro('mentebtn', 'Mente', () => abre(jugar_, hojaMente)), cuadro('laberinto', 'Laberinto', () => reta('laberinto', jugar_)))),
    grupo('De mesa'), rejilla(3, cuadro('naval', 'Batalla naval', pica('navalred')), cuadro('loteria', 'Lotería', pica('loteriared')), cuadro('cartas', 'Cartas', pica('cartasred'))),
    grupo('Para ti solo'), rejilla(4, ...[['patosbtn', 'Tiro al pato'], ['aviones', 'Avioncitos'], ['explorar', 'Explorar'], ['lluviaya', 'Lluvia']].map(([id, x]) => cuadro(id, x, pica(id), { solo: true }))));
  const pelear_ = seccion('pelear', cuadro('arcade', 'Pelea arcade', () => reta('arcade', pelear_), { ancho: true, explica: 'Cada quien controla a su Mono' }), cuadro('pelear', 'Automática', () => reta('auto', pelear_), { ancho: true, explica: 'Escojan estrategia y mírenlos' }), cuadro('jefe', 'Jefe entre dos', () => abre(pelear_, hojaJefe), { ancho: true, explica: 'Juntos contra un monstruo' }));
  const grupoCasa = grupo('Con tu amigo'), casa_ = seccion('guarderia', grupoCasa, rejilla(3, cuadro('criar', 'Criar juntos', () => abre(casa_, hojaCria)), cuadro('trueque', 'Intercambio', pica('trueque')), cuadro('recado', 'Recadito', pica('recado'))));
  document.querySelector('section[data-tab=jugar]').before(jugar_.s, pelear_.s); document.querySelector('section[data-tab=guarderia]').before(casa_.s);

  // --- Las hojas: cada juego con lo que hay que escoger, en botones ---
  let abierta = null;
  function abre(sec, hace) { abierta = { sec, hace }; llenar(); sec.inicio.hidden = true; sec.hoja.hidden = false; repinta(); panel.scrollTop = 0; }
  function cierra() { $('mentesel').hidden = $('labsel').hidden = true; for (const x of [jugar_, pelear_, casa_]) { x.inicio.hidden = false; x.hoja.hidden = true; x.hoja.replaceChildren(); } abierta = null; }
  function repinta() { if (abierta) abierta.sec.hoja.replaceChildren(boton_('< Volver', () => { cierra(); panel.scrollTop = 0; }, 'vuelve'), ...abierta.hace()); }
  // las opciones de una lista vieja, como botones
  function chips(titulo, id, alCambiar, cuales = () => true) {
    const s = $(id), l = [...s.options].filter(o => cuales(o.value)); if (!l.length) return [];
    return [nodo_('p', 'pregunta', titulo), nodo_('div', 'chips', '', ...l.map(o => { const b = boton_(o.text, () => { s.value = o.value; sonar('mimo'); alCambiar(); }, 'op'); b.setAttribute('aria-pressed', o.value === s.value); return b; }))];
  }
  const cualMono = f => $('mia').options.length > 1 ? chips('¿Quién va?', 'mia', f) : $('mia').options.length ? [] : [nodo_('p', '', 'Tu Mono está dormido, cansado o enfermito. Que descanse y vuelven a intentar.')];
  const NOMBRE = { arcade: 'Pelea arcade', auto: 'Pelea automática', laberinto: 'Carrera de laberinto', gato: 'Gato entre Monos', ppt: 'Piedra, papel o tijera entre Monos' }, DICE = { arcade: 'Tú controlas al tuyo y tu amigo al suyo.', auto: 'Escojan estrategia y a ver quién leyó mejor al otro.', laberinto: 'Cada Mono corre con lo que aprendió practicando.', gato: 'Juegan solos, con lo que les enseñaron.', ppt: 'Juegan solos, con lo que les enseñaron.' };
  const PREGUNTA = { apuesta: '¿Qué pones?', favor: '¿Qué le toca al otro si ganas?' };
  function loQuePongo(riesgo, forma, f) { return [...cualMono(f), ...(forma === 'auto' ? chips('Tu estrategia', 'miest', f) : []), ...(PREGUNTA[riesgo] ? chips(PREGUNTA[riesgo], 'puesta', f) : []), ...($('pred').hidden ? [] : chips('¿Llevas algo?', 'pred', f))]; }
  function reta(forma, sec) {
    $('forma').value = forma; if ($('riesgo').value === 'muerte' && !conMuerte(forma)) $('riesgo').value = 'nada'; pintarReto(); const f = () => { pintarReto(); repinta(); };
    abre(sec, () => { const va = boton_('¡Retar!', () => { $('retarred').click(); va.textContent = seguro ? '¿Seguro? Toca otra vez' : miReto ? 'Reto enviado…' : '¡Retar!'; }, 'grandote'); return [grupo(NOMBRE[forma]), nodo_('p', '', DICE[forma]), ...chips('¿Qué se juegan?', 'riesgo', f, v => v !== 'muerte' || conMuerte(forma) && Edad.conDuelo()), ...loQuePongo($('riesgo').value, forma, f), va, ...(forma === 'laberinto' ? [grupo('Para ti solo'), boton_('Practicar el laberinto', () => { $('labsel').hidden = true; $('laberinto').click(); $('labsel').scrollIntoView({ block: 'nearest' }); }, 'llano')] : [])]; });
  }
  const hojaMente = () => [grupo('Juegan ustedes'), ...cualMono(repinta), rejilla(3, ...[['gato', 'Gato', 'abrirjuegos'], ['ppt', 'Piedra, papel o tijera', 'pinturabtn'], ['dado', 'Dado', 'otro']].map(([id, x]) => boton_(x, () => { $('juegored').value = id; $('invitar').click(); }, 'op grande'))), grupo('Juegan sus Monos'), nodo_('p', '', 'Con lo que les enseñaron. Aquí sí se puede apostar.'), rejilla(2, boton_('Gato', () => reta('gato', jugar_), 'op grande'), boton_('Piedra, papel o tijera', () => reta('ppt', jugar_), 'op grande')), grupo('Para ti solo'), boton_('Enseñarle a tu Mono', () => { $('mentesel').hidden = true; $('mentebtn').click(); $('mentesel').scrollIntoView({ block: 'nearest' }); }, 'llano')];
  const hojaPista = () => { if (!$('kpista').options.length) $('carreras').click(); $('karsel').hidden = true; return [grupo('Carreritas'), ...chips('¿En qué pista?', 'kpista', repinta), boton_('Invitar', pica('karred'), 'grandote')]; };
  const hojaJefe = () => [grupo('Jefe entre dos'), nodo_('p', '', 'Los dos contra un monstruo gigante. Si uno cae, el otro se agacha a su lado para levantarlo.'), ...cualMono(repinta), boton_('Invitar', pica('jefe'), 'grandote')];
  const hojaCria = () => [grupo('Criar juntos'), nodo_('p', '', 'Dos adultos bien cuidados. A cada quien le toca un huevo.'), ...cualMono(repinta), boton_('Proponer', pica('criarred'), 'grandote')];

  // --- Lo que llega: en grande y con Aceptar o No ---
  const llamada = nodo_('div'); llamada.id = 'llamada'; llamada.hidden = true; $('lcd').append(llamada); let texto = '';
  const queLlego = () => suReto ? 'reto' : propuesta ? 'juego' : ofertaCria ? 'cria' : $('jefe').classList.contains('lista') ? 'jefe' : null, ACEPTA = { reto: 'aceptarreto', juego: 'aceptar', cria: 'criarok', jefe: 'jefe' };
  const RECHAZA = { reto: () => $('norreto').click(), juego: () => { propuesta = null; $('aceptar').hidden = true; Red.enviar({ t: 'nop' }); }, cria: () => { ofertaCria = null; $('criarok').hidden = true; Red.enviar({ t: 'nop' }); }, jefe: () => { Red.enviar({ t: 'jefe', k: 'no' }); mensajeJefe({ k: 'no' }); } };
  function atender(nuevo) {
    const q = queLlego(); llamada.hidden = !q; if (!q) return llamada.replaceChildren(); if (nuevo) { texto = q === 'juego' ? `${quien()} te invita a jugar ${JUEGOS.find(j => j.id === propuesta.juego).nombre}.` : q === 'cria' ? `${quien()} quiere criar contigo. A cada quien le toca un huevo.` : q === 'jefe' ? `¡${quien()} quiere pelear contra un JEFE contigo!` : $('redestado').textContent.replace(/ Elige tu Mono\.$/, ''); if (suReto) { $('forma').value = suReto.forma; pintarReto(); } }
    const f = () => { if (suReto) pintarReto(); atender(); }, falla = nodo_('p', 'falla'), si = boton_('Aceptar', () => { $(ACEPTA[q]).click(); if (queLlego() && !miReto) { falla.textContent = $('redestado').textContent; si.textContent = seguro ? '¿Seguro?' : 'Aceptar'; } else { suReto && (llamada.hidden = true); atenderSi(); } }, 'grandote');
    llamada.replaceChildren(nodo_('div', 'cara', '', ...(amigo && !ocupado() ? [retrato(amigo.e)] : [])), nodo_('p', 'pide', texto), ...(suReto ? loQuePongo(suReto.riesgo, suReto.forma, f) : cualMono(f)), falla, nodo_('div', 'fila', '', si, boton_('Ahora no', () => { RECHAZA[q](); atender(); }, 'claro'))); if (nuevo) llamada.scrollTop = 0;
  }
  const atenderSi = () => { if (!suReto) atender(); };
  const antesR = mensajeReto, antesC = mensajeCria, antesJ = mensajeJuego, antesF = window.mensajeJefe, antesA = window.mensajeAmigo, tapado = () => ocupado() || window.hayMesa?.();
  mensajeReto = m => { const x = suReto; antesR(m); atender(suReto !== x); if (abierta) repinta(); };
  mensajeCria = m => { if (m.t === 'cria' && tapado()) return Red.enviar({ t: 'nop' }); antesC(m); atender(m.t === 'cria'); };
  mensajeJuego = m => { if (m.t === 'invita' && tapado()) return Red.enviar({ t: 'nop' }); antesJ(m); atender(m.t === 'invita'); };
  window.mensajeJefe = m => { antesF(m); atender(m.k === 'invita'); };
  window.mensajeAmigo = m => { antesA(m); if (m.k === 'yo') pintarBarra(); };

  // --- Se pone y se quita solito con la conexión ---
  const sitio = ['mentesel', 'labsel'].map(id => { const m = document.createComment(id); $(id).before(m); return [id, m]; });
  function cambio() {
    const si = !$('duelo').hidden; if (si === document.body.classList.contains('conamigos')) return; document.body.classList.toggle('conamigos', si); cierra();
    if (si) { for (const [id] of sitio) jugar_.s.append($(id)); llenar(); if ([...$('mia').options].some(o => o.value === String(Juego.s.id))) $('mia').value = Juego.s.id; pintarBarra(); if (!ocupado() && !mesa) irA('jugar'); }
    else { for (const [id, m] of sitio) m.after($(id)); suReto = propuesta = ofertaCria = null; $('aceptar').hidden = $('criarok').hidden = true; if ($('jefe').classList.contains('lista')) antesF({ k: 'no' }); llamada.hidden = true; if (!panel.hidden) { redDice('Se cerró la conexión.'); $('red').hidden = false; } }
  }
  new MutationObserver(cambio).observe($('duelo'), { attributes: true, attributeFilter: ['hidden'] });
  document.querySelectorAll('nav button').forEach(b => b.addEventListener('click', cierra));
  window.ConAmigos = { pintar: pintarBarra, chips };
})();
