// La visita: un Vilano (de su propio juego) viene un día a MoNo. Pegas su código o el mensaje con el que te lo regalaron y llega igualito, en low-poly.
// Vive aparte, en su propia cajita del navegador: no ocupa lugar en la guardería, no crece, no se enferma, no se muere y no entra al respaldo. Aquí solo viene a jugar.
window.Visita = (() => {
  const CLAVE = 'mono-visita', DIA = 864e5, HORA = 36e5, FASE_EDAD = [12, 48, 100, 200, 500], SABOR = ['frambuesa', 'mango', 'uva', 'menta', 'piña', 'mora azul'], una = l => l[Math.floor(Math.random() * l.length)];
  const el = (tag, clase, texto) => { const o = document.createElement(tag); if (clase) o.className = clase; if (texto) o.textContent = texto; return o; }, btn = (texto, f, clase) => { const b = el('button', clase, texto); b.onclick = f; return b; };
  let V = null, pide = 0; // V = { hasta, desde, edad: la que traía, e: lo suyo de aquí }
  const VILANOS = 'https://mialmoga.github.io/Vilanos/', VECINO = location.origin === 'https://mialmoga.github.io'; // en el mismo sitio, el regreso llega solito

  // --- Leer lo que pegaron: el código pelón, el mensaje de regalo completo o un respaldo con muchos ---
  function lee(texto, tope = 60) {
    const re = /[0-9A-Za-z]{4}(?:[-–—][0-9A-Za-z]{4}){8}|(?<![0-9A-Za-z])[0-9A-Za-z]{36}(?![0-9A-Za-z])/g, l = []; let mal = 0;
    for (const r of String(texto).slice(0, 2e6).split(/\r?\n/)) {
      const corta = r.indexOf('<'), hay = (corta > 0 && r.includes('+') ? r.slice(0, corta) : r).match(re) || []; // después del < vienen sus papás, no él
      for (const c of hay) { const G = Vilano.leer(c); if (!G) { mal++; continue; } const adn = Vilano.codigo(G), ed = hay.length === 1 && r.match(/#(\d{1,4})/), ro = hay.length === 1 && r.match(/&([0-4])([0-5])([0-4])([0-5])(?!\d)/), x = { adn, edad: ed ? Math.min(999, +ed[1]) : 45, ropa: ro && (+ro[1] || +ro[3]) ? ro.slice(1).map(Number) : null, ...(r.includes('♥') && { fav: 1 }) }; if (!l.some(q => q.adn === adn) && l.length < tope) l.push(x); }
    }
    return { l, mal };
  }

  // --- Quién es aquí: fuerza, velocidad y defensa parejas con las de tus Monos, y su modo de ser sale de su ADN ---
  function hacer(gn, edad) {
    const F = Vilano.fenotipo(gn), mios = Juego.todas.filter(e => e.nacida && !e.muerta), base = Math.max(8, Math.min(60, mios.length ? mios.reduce((a, e) => a + (e.fuerza + e.velocidad + e.defensa) / 3, 0) / mios.length : 10)), pon = v => Math.round(Math.max(5, Math.min(75, base * (0.75 + 0.5 * v))));
    return { v: 1, etapas: 2, id: Vilano.semilla(gn), semilla: Vilano.semilla(gn), tipo: 'vilano', genes: gn, nacida: true, muerta: false, durmiendo: false, enfermo: false, modo: 'eterno', forma: null, edad: FASE_EDAD[Vilano.etapa(edad).k], perso: F.inquieto > 0.6 ? 'jugueton' : F.curioso > 0.6 ? 'tragon' : F.carino > 0.5 ? 'tranquilo' : 'dormilon',
      fuerza: pon(F.cuerpo), velocidad: pon(F.inquieto), defensa: pon(F.largo), victorias: 0, cari: 60 + Math.round(F.carino * 25), n: { comida: 85, energia: 100, animo: 95, limpieza: 100 }, cuidadoSum: 0, cuidadoT: 0, entrenos: 0, sobrecomidas: 0, criticoT: 0, popos: 0, visto: Date.now(), acc: null };
  }
  const guardar = () => { try { V ? localStorage.setItem(CLAVE, JSON.stringify(V)) : localStorage.removeItem(CLAVE); } catch {} };
  const faltan = () => { const h = V ? (V.hasta - Date.now()) / HORA : 0; return h <= 0 ? 'ya casi' : h < 1 ? `${Math.max(1, Math.round(h * 60))} min` : `${Math.round(h)} h`; };
  const sabor = e => SABOR[e.semilla % 6]; // la misma cuenta que hace su juego para su gomita favorita

  // --- El puente (puente-MoNo-Vilanos.md): si los dos juegos viven en el mismo sitio, comparten cajón ---
  const ALBUM = 'vilanos-album', AUSENTES = 'vilanos-ausentes', PUERTA = 'mono-puerta', hayVilanos = () => !!lee(lee_(ALBUM), 1).l.length;
  const ausentes = () => { try { const o = JSON.parse(lee_(AUSENTES)); return o && typeof o === 'object' && !Array.isArray(o) ? o : null; } catch { return null; } };
  // la marquita de «anda en MoNo» que ve su juego; vence sola a la hora en que se va
  const marcar = () => { if (!V || !hayVilanos()) return; pon_(AUSENTES, JSON.stringify({ ...ausentes(), [V.e.genes.adn]: V.hasta })); V.marca = 1; guardar(); };
  const desmarcar = adn => { const o = ausentes(); if (o) { delete o[adn]; pon_(AUSENTES, JSON.stringify(o)); } };
  const loLlaman = () => { if (!V?.marca || V.hasta < Date.now()) return false; const o = ausentes(); return !!o && !(V.e.genes.adn in o); }; // su juego quitó la marquita: lo quieren de regreso
  const POR = 9;
  function album() {
    const l = lee(lee_(ALBUM), 2000).l.reverse().sort((a, b) => (b.fav || 0) - (a.fav || 0)), g = el('div', 'vquien'), pie = el('div', 'pie'), mas = btn('Más', () => pon(), 'vmas'); let i = 0;
    function pon() { const fin = Math.min(l.length, i + POR); mas.hidden = true; (function uno() { if (!g.isConnected) return; if (i >= fin) { mas.hidden = i >= l.length; return; } const x = l[i++], b = btn('', () => llega(x)), e = hacer(Vilano.genes(x.adn, x.edad, x.ropa), x.edad); b.append(retrato(e), el('span', '', Vilano.nombre(x))); g.append(b); setTimeout(uno, 20); })(); }
    pie.append(mas, btn('Pegar un código', porCodigo), btn('Cerrar', () => Mudanza.quitar())); if (VECINO) pie.append(ligaV('Ir a Vilanos')); Mudanza.abrir('Vilanos', el('p', '', '¿Quién viene a jugar hoy?'), g, pie); pon();
  }
  // desde su juego lo mandaron para acá: toca la puerta
  function tocan() {
    const t_ = lee_(PUERTA); if (!t_) return; pon_(PUERTA, ''); const x = lee(t_, 1).l[0]; if (!x || V?.e.genes.adn === x.adn) return; const n = Vilano.nombre(x), pie = el('div', 'pie'), e = hacer(Vilano.genes(x.adn, x.edad, x.ropa), x.edad);
    pie.append(btn('¡Que pase!', () => { if (V) { const otro = nombreDe(V.e); sale(); brindis(`${otro} se fue a su casa con su regalo.`); } llega(x); }, 'si'), btn('Ahorita no', () => Mudanza.quitar()));
    sonar('mimo'); Mudanza.abrir(`¡Toc, toc! Es ${n}`, cara(e), el('p', '', 'Viene de Vilanos a pasar el día. ¿Lo dejas entrar?'), ...(V ? [el('p', '', `Solo cabe uno: si pasa, ${nombreDe(V.e)} se va a su casa con su regalo.`)] : []), pie);
  }

  // --- La puerta ---
  const puerta = () => { irA(null); V ? conHuesped() : hayVilanos() ? album() : porCodigo(); };
  function porCodigo() {
    const t_ = el('textarea', 'vtexto'), nota = el('p', 'vnota'), lista = el('div', 'vlista'), pie = el('div', 'pie'); t_.placeholder = 'Pega aquí su código, o el mensaje completo'; t_.rows = 4; t_.spellcheck = false; t_.setAttribute('aria-label', 'Código del Vilano'); nota.setAttribute('aria-live', 'polite'); t_.oninput = () => { nota.textContent = ''; lista.replaceChildren(); };
    const ver = () => { const { l, mal } = lee(t_.value); lista.replaceChildren(); if (!l.length) { nota.textContent = !t_.value.trim() ? 'Todavía no pegas nada.' : mal ? 'Ese código no cuadra. Son 36 letras y números; mira que esté completo.' : 'Ahí no viene ningún código de Vilano.'; return sonar('no'); }
      if (l.length === 1) return llega(l[0]); nota.textContent = 'Vienen varios. ¿A quién invitas?'; lista.append(...l.slice(0, 24).map(x => btn(Vilano.nombre(x), () => llega(x)))); };
    const pega = btn('Pegar', async () => { try { t_.value = await navigator.clipboard.readText(); ver(); } catch { nota.textContent = 'Deja el dedo en el cuadro y escoge Pegar.'; t_.focus(); } }); pie.append(pega, btn('Que pase', ver, 'si'), btn('Luego', () => Mudanza.quitar())); { const u = lee_(ULTIMO), G = Vilano.leer(u.split(' ')[0]); if (G) { const b = btn(`Copiar el regreso de ${Vilano.nombre({ adn: u.split(' ')[0] })}`, () => copiar(u, b)); pie.append(b); } } pie.append(ligaV('Conocer a los Vilanos'));
    Mudanza.abrir('Recibir a un Vilano', el('p', '', 'Los Vilanos viven en otro juego. Si tienes uno, puede venir un día a jugar con tus Monos.'), el('p', '', 'En Vilanos, abre su ficha y toca Copiar código. Si copias el mensaje de Regalar, llega con su edad y su ropa.'), t_, nota, lista, pie);
  }
  const cara = e => { const d = el('div', 'gcara vcara'); d.append(retrato({ ...e, durmiendo: false })); return d; };
  async function llega({ adn, edad, ropa }) {
    const esta = ++pide, gn = Vilano.genes(adn, edad, ropa), nombre = Vilano.nombre(gn), barra = el('i'), riel = el('div', 'vriel'), dice = el('p', 'vnota', 'Se está cepillando. ¡Cada pelo!'); riel.append(barra);
    Mudanza.abrir(`Ahí viene ${nombre}`, dice, riel, (() => { const p = el('div', 'pie'); p.append(btn('Mejor no', () => { pide++; Mudanza.quitar(); })); return p; })()); sonar('mimo');
    let pat = null; try { pat = await Vilano.peinar(gn, a => { if (esta !== pide) throw 0; barra.style.width = Math.round(a * 100) + '%'; }); } catch { if (esta !== pide) return; } // si no se pudo peinar, llega sin manchas
    if (esta !== pide) return; const e = hacer(pat ? { ...gn, pat } : gn, edad); V = { desde: Date.now(), hasta: Date.now() + DIA, edad, e }; Juego.huesped = e; guardar(); marcar();
    const F = Vilano.fenotipo(gn); Chismes.anotar(F.rareza === 6 ? 'vilanoley' : 'vilano', e);
    const pie = el('div', 'pie'); pie.append(btn('¡Pásale!', () => { Mudanza.quitar(); escoger(); }, 'si')); Mudanza.abrir(`¡Llegó ${nombre}!`, cara(e), ...(F.rareza === 6 ? [el('p', 'gjuego', '¡Es de arcoíris! El pueblo entero se asomó.')] : []), el('p', '', `«${una(SALUDO)}»`), el('p', '', 'Se queda 24 horas. Puede jugar a todo, sin licencia: trae pase de turista.'), pie);
    sonar('nace'); if (F.rareza === 6) SONIDOS.gana(); if (!mudo && audio?.state === 'running') Voces.decir(audio, e, 'feliz', 1, 0.35); lcd();
  }
  function escoger(quieto) { if (!V || ocupado()) return false; if (!$('duelo').hidden) { sonar('no'); brindis('Con otro teléfono juegan tus Monos. El Vilano los espera aquí.'); return false; } if (!quieto) irA(null); Juego.elegirHuesped(); cambiar(); setTimeout(() => { if (Juego.huesped === Juego.s) decirVoz(una(SALUDO), true, 'feliz'); }, 700); return true; }
  function conHuesped() {
    const e = V.e, n = nombreDe(e), pie = el('div', 'pie'), adios = btn('Despedirlo', () => { if (!adios.dataset.va) { adios.dataset.va = 1; adios.textContent = '¿Seguro?'; return; } irse(); });
    if (Juego.s !== e) pie.append(btn('Jugar con él', () => { Mudanza.quitar(); escoger(); }, 'si')); pie.append(adios, btn('Cerrar', () => Mudanza.quitar()));
    Mudanza.abrir(`${n} está de visita`, cara(e), el('p', 'gjuego', V.hasta > Date.now() ? `Se va en ${faltan()}` : 'Ya casi se va'), el('p', '', 'Escógelo y entra a cualquier juego. También sale en el pueblo, en las escondidas y en la pintura con tus Monos.'), pie);
  }

  // --- El regalo: con lo que regresa a Vilanos. El formato es de allá (regalo-de-MoNo.md): %color material piel carita recuerdo día ---
  const aHex = c => { const x = document.createElement('canvas').getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data].slice(0, 3).map(n => n.toString(16).padStart(2, '0')).join(''); };
  const MATV = { brillante: 0, mate: 1, cromada: 2, clara: 3, negra: 4, huevo: 5, fantasma: 6 }, ESPV = { alma: 6, fuego: 7, agua: 8, rayo: 9, hielo: 'a', planta: 'b', sombra: 'c', cosmico: 'd', cristal: 'e', cigoto: 'f' };
  const RECUERDO = ['', 'También lleva una curita en la oreja. Dice que ganó.', 'También lleva una banderita de las carreras.', 'También lleva un caracol de la playa.'];
  // su amigo: el que estaba de turno, o el primero de la guardería que esté vivo
  const amigo = () => { const vivo = e => e?.nacida && !e.muerta, t = Juego.todas[Juego.activa]; return vivo(t) ? t : Juego.todas.find(vivo); };
  function carita(e) { if (Tardi.es(e)) return 7; const g = Criaturas.genesDe(e.semilla, e.tipo, e.genes), si = x => x && x !== 'none'; const cu = si(g.cuernos), an = si(g.antena); return g.orejas === 'bunny' && e.semilla % 2 ? 3 : cu && (!an || e.semilla % 3) ? 6 : an ? 2 : g.orejas === 'bunny' ? 3 : g.orejas === 'ball' ? 0 : si(g.orejas) ? 1 : g.m1 === 'peluche' ? 5 : g.forma === 'cube' || g.forma === 'gem' ? 4 : 7; }
  function regalo(e, a, edad) {
    const hoy = new Date(), dia = Math.floor((Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()) - Date.UTC(2026, 0, 1)) / DIA), esp = window.carcasaEspecial(a), piel = Tardi.es(a) ? Tardi.genes(a.semilla).c1 : Criaturas.genesDe(a.semilla, a.tipo, a.genes).c1;
    return `${e.genes.adn} #${Math.round(edad)}${e.genes.ropa ? ` &${e.genes.ropa.join('')}` : ''} %${aHex(esp ? esp.colores[0] : `hsl(${a.semilla % 360} 75% 62%)`)}${esp ? ESPV[esp.id] ?? 6 : MATV[material] ?? 0}${aHex(piel)}${carita(a)}${e.recuerdo || 0}${Math.max(0, Math.min(46655, dia)).toString(36).padStart(3, '0')}`;
  }
  const BUZON = 'vilanos-regreso', ULTIMO = 'mono-regreso', lee_ = k => { try { return localStorage.getItem(k) || ''; } catch { return ''; } }, pon_ = (k, x) => { try { x ? localStorage.setItem(k, x) : localStorage.removeItem(k); } catch {} };
  const sinEl = adn => lee_(BUZON).split('\n').filter(r => r && !r.startsWith(adn)).slice(-20); // en el buzón caben varios, uno por renglón
  const mandar = (adn, texto) => { pon_(BUZON, [...sinEl(adn), texto].join('\n')); pon_(ULTIMO, texto); }, detener = adn => { pon_(BUZON, sinEl(adn).join('\n')); if (lee_(ULTIMO).startsWith(adn)) pon_(ULTIMO, ''); };
  const copiar = (texto, b) => navigator.clipboard.writeText(texto).then(() => { b.textContent = '¡Copiado!'; sonar('si'); }).catch(() => { const t_ = el('textarea', 'vtexto'); t_.value = texto; t_.readOnly = true; t_.rows = 3; b.closest('.pie').before(t_); t_.focus(); t_.select(); b.textContent = 'Cópialo de aquí arriba'; });
  const ligaV = (texto, clase) => { const a = el('a', `vliga${clase ? ' ' + clase : ''}`, texto); a.href = VILANOS; a.target = '_blank'; a.rel = 'noopener'; return a; };
  const recuerda = (n, e = Juego.s) => { if (V && e === V.e) { e.recuerdo = n; guardar(); } }; // se queda el último

  // --- La despedida ---
  function sale() { const { e, edad } = V, era = Juego.s === e, a = amigo(), va = a ? regalo(e, a, edad) : ''; e.acc = null; if (va) mandar(e.genes.adn, va); desmarcar(e.genes.adn); V = null; guardar(); Juego.huesped = null; if (era) cambiar(); else lcd(); Chismes.anotar('vilanoadios', e); return { a, va }; }
  function irse(solo, llaman) {
    if (!V) return; const { e, edad } = V, n = nombreDe(e), adn = e.genes.adn, { a, va } = sale(), pie = el('div', 'pie');
    if (va) { const b = btn('Copiar su regreso', () => copiar(va, b), 'si'); pie.append(b); if (VECINO) pie.append(ligaV('Ir a Vilanos')); }
    pie.append(btn('¡Vuelve pronto!', () => Mudanza.quitar(), va ? '' : 'si'), btn('Que se quede otro día', () => { const g = e; detener(adn); V = { desde: Date.now(), hasta: Date.now() + DIA, edad, e: g }; Juego.huesped = g; guardar(); marcar(); Mudanza.quitar(); lcd(); brindis(`${n} deshizo la maleta.`); }));
    Mudanza.abrir(llaman ? `A ${n} lo llaman de su casa` : `${n} se va con el viento`, cara(e), el('p', '', `«${una(ADIOS)}»`), el('p', '', e.victorias ? `Se lleva ${e.victorias === 1 ? 'una victoria' : `${e.victorias} victorias`} y pelusa de todos.` : solo && !llaman ? 'Ya pasó su día. Dejó pelusa en todos lados.' : 'Dejó pelusa en todos lados.'), ...(va ? [el('p', 'gjuego', `${nombreDe(a)} le regaló una maquinita como la suya.`), ...(e.recuerdo ? [el('p', '', RECUERDO[e.recuerdo])] : []), el('p', '', VECINO ? 'Abre Vilanos y ahí va a estar. Si no llega, copia su regreso y pégalo en tu álbum.' : 'Copia su regreso. En Vilanos, pégalo en tu álbum.')] : []), pie);
    sonar('mimo'); if (!mudo && audio?.state === 'running') Voces.decir(audio, e, 'suspiro', 1, 0.2);
  }
  const SALUDO = ['¿aquí no se cepillan?', 'huele a aventura', 'traje pelusa para todos', 'qué rudos son todos. me gusta', '¿cuál es mi cama?', 'en mi casa hay pasto. ¿aquí qué hay?', '¿puedo manejar? nunca he manejado'];
  const ADIOS = ['Allá no me van a creer lo del kart.', 'Me despeiné. Fue el mejor día.', 'Ya aprendí a gruñir. ¡Grrr! ¿Sí asustó?', 'Les dejo un pelito. Bueno, muchos.', 'En mi prado nadie corre así. Les voy a enseñar.'];
  const DICE = { feliz: [...SALUDO, 'allá somos más de abrazos', 'soplé mi cola y pedí quedarme', 'me picó un hongo. ya somos amigos', '¿los Monos ronronean?'], hambre: ['¿tienes gomitas?'], comer: ['¿es gomita? sabe a gomita', 'ñam ñam', 'mmm!'], banar: ['¡mi peinado!', 'burbujas! en mi casa hay', 'quedé esponjado'], jugar: ['otra! otra!', 'yupiii!', 'así no jugamos allá'], mimo: ['cepíllame aquí', 'jiji!', 'más quedito… así', 'ronronrón'] };
  const frase_ = motivo => una(DICE[motivo] || DICE.feliz);

  // --- Lo que un huésped no hace ---
  const NO = { encajar: 'Está de visita: no cabe en la Caja.', liberar: 'Está de visita. Despídelo con el botón de los Vilanos, en Con alguien.', exportar: 'Está de visita. Para exportar, escoge a uno de tus Monos.' };
  document.addEventListener('click', e => { if (Juego.s !== Juego.huesped || !Juego.huesped) return; for (const id in NO) if ($(id)?.contains(e.target)) { e.stopPropagation(); e.preventDefault(); sonar('no'); return brindis(NO[id]); } }, true);
  // al conectar otro teléfono, sale el tuyo: el Vilano no viaja por la red
  new MutationObserver(() => { if (!$('duelo').hidden && Juego.huesped && Juego.s === Juego.huesped) { Juego.elegir(Juego.activa); if (!ocupado()) cambiar(); brindis('Con otro teléfono juegan tus Monos. El Vilano los espera aquí.'); } }).observe($('duelo'), { attributes: true, attributeFilter: ['hidden'] });

  // --- Al abrir el juego: si dejaste a alguien de visita, ahí sigue ---
  function cargar() {
    let d = null; try { d = JSON.parse(localStorage.getItem(CLAVE)); } catch {} const g = d?.e?.genes, limpio = g && Vilano.genes(g.adn); if (!limpio || !Number.isFinite(d.hasta)) return;
    const pat = g.pat && ['h', 't', 'b-1', 'b1', 'p-1', 'p1'].every(k => /^[0-7]{1,4000}$/.test(g.pat[k])) ? g.pat : null, ed = Array.isArray(g.ed) && g.ed.every(x => x >= 0 && x <= 1) ? g.ed : limpio.ed, ropa = Array.isArray(g.ropa) && g.ropa.length === 4 && g.ropa.every(Number.isInteger) ? g.ropa : null, gn = { ...limpio, ed, ...(pat && { pat }), ...(ropa && { ropa }) };
    V = { desde: d.desde || Date.now(), hasta: Math.min(d.hasta, Date.now() + DIA), ...(d.marca && { marca: 1 }), edad: Number.isFinite(d.edad) ? Math.max(0, Math.min(999, d.edad)) : Math.round(ed[1] > 0 ? 120 + ed[1] * 45 : ed[0] * 45), e: { ...hacer(gn, 45), ...d.e, id: Vilano.semilla(gn), semilla: Vilano.semilla(gn), tipo: 'vilano', genes: gn, muerta: false, enfermo: false, recuerdo: [1, 2, 3].includes(d.e.recuerdo) ? d.e.recuerdo : 0 } }; Juego.huesped = V.e;
  }
  cargar(); $('vilano').onclick = puerta; if (V) { const o = ausentes(); if (!V.marca || o && V.e.genes.adn in o) marcar(); } // los que llegaron antes del puente también se anotan
  const letrero = () => { const t_ = hayVilanos() ? 'Vilanos' : 'Recibir a un Vilano'; if ($('vilano').textContent !== t_) $('vilano').textContent = t_; }; letrero(); document.addEventListener('visibilitychange', letrero);
  setInterval(() => { if (document.hidden || !window.escenarioListo || ocupado() || !Mudanza.quieto() || Guiado.paso >= 0) return; if (V && V.hasta < Date.now()) irse(true); else if (loLlaman()) irse(true, true); else if (Juego.s.nacida) tocan(); }, 1500);
  return { lee, puerta, llega, escoger, irse, guardar, faltan, sabor, recuerda, regalo, frase: frase_, get actual() { return V; } };
})();
