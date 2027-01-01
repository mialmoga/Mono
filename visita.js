// La visita: un Vilano (de su propio juego) viene un día a MoNo. Pegas su código o el mensaje con el que te lo regalaron y llega igualito, en low-poly.
// Vive aparte, en su propia cajita del navegador: no ocupa lugar en la guardería, no crece, no se enferma, no se muere y no entra al respaldo. Aquí solo viene a jugar.
window.Visita = (() => {
  const CLAVE = 'mono-visita', DIA = 864e5, HORA = 36e5, FASE_EDAD = [12, 48, 100, 200, 500], SABOR = ['frambuesa', 'mango', 'uva', 'menta', 'piña', 'mora azul'], una = l => l[Math.floor(Math.random() * l.length)];
  const el = (tag, clase, texto) => { const o = document.createElement(tag); if (clase) o.className = clase; if (texto) o.textContent = texto; return o; }, btn = (texto, f, clase) => { const b = el('button', clase, texto); b.onclick = f; return b; };
  let V = null, pide = 0; // V = { hasta, desde, gn: sus genes, e: lo suyo de aquí }

  // --- Leer lo que pegaron: el código pelón, el mensaje de regalo completo o un respaldo con muchos ---
  function lee(texto) {
    const re = /[0-9A-Za-z]{4}(?:[-–—][0-9A-Za-z]{4}){8}|(?<![0-9A-Za-z])[0-9A-Za-z]{36}(?![0-9A-Za-z])/g, l = []; let mal = 0;
    for (const r of String(texto).slice(0, 2e5).split(/\r?\n/)) {
      const corta = r.indexOf('<'), hay = (corta > 0 && r.includes('+') ? r.slice(0, corta) : r).match(re) || []; // después del < vienen sus papás, no él
      for (const c of hay) { const G = Vilano.leer(c); if (!G) { mal++; continue; } const adn = Vilano.codigo(G), ed = hay.length === 1 && r.match(/#(\d{1,4})/), ro = hay.length === 1 && r.match(/&([0-4])([0-5])([0-4])([0-5])(?!\d)/), x = { adn, edad: ed ? Math.min(999, +ed[1]) : 45, ropa: ro && (+ro[1] || +ro[3]) ? ro.slice(1).map(Number) : null }; if (!l.some(q => q.adn === adn) && l.length < 60) l.push(x); }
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

  // --- La puerta ---
  function puerta() {
    irA(null); if (V) return conHuesped(); const t_ = el('textarea', 'vtexto'), nota = el('p', 'vnota'), lista = el('div', 'vlista'), pie = el('div', 'pie'); t_.placeholder = 'Pega aquí su código, o el mensaje completo'; t_.rows = 4; t_.spellcheck = false; t_.setAttribute('aria-label', 'Código del Vilano'); nota.setAttribute('aria-live', 'polite'); t_.oninput = () => { nota.textContent = ''; lista.replaceChildren(); };
    const ver = () => { const { l, mal } = lee(t_.value); lista.replaceChildren(); if (!l.length) { nota.textContent = !t_.value.trim() ? 'Todavía no pegas nada.' : mal ? 'Ese código no cuadra. Son 36 letras y números; mira que esté completo.' : 'Ahí no viene ningún código de Vilano.'; return sonar('no'); }
      if (l.length === 1) return llega(l[0]); nota.textContent = 'Vienen varios. ¿A quién invitas?'; lista.append(...l.slice(0, 24).map(x => btn(Vilano.nombre(x), () => llega(x)))); };
    const pega = btn('Pegar', async () => { try { t_.value = await navigator.clipboard.readText(); ver(); } catch { nota.textContent = 'Deja el dedo en el cuadro y escoge Pegar.'; t_.focus(); } }); pie.append(pega, btn('Que pase', ver, 'si'), btn('Luego', () => Mudanza.quitar()));
    Mudanza.abrir('Recibir a un Vilano', el('p', '', 'Los Vilanos viven en otro juego. Si tienes uno, puede venir un día a jugar con tus Monos.'), el('p', '', 'En Vilanos, abre su ficha y toca Copiar código. Si copias el mensaje de Regalar, llega con su edad y su ropa.'), t_, nota, lista, pie);
  }
  const cara = e => { const d = el('div', 'gcara vcara'); d.append(retrato({ ...e, durmiendo: false })); return d; };
  async function llega({ adn, edad, ropa }) {
    const esta = ++pide, gn = Vilano.genes(adn, edad, ropa), nombre = Vilano.nombre(gn), barra = el('i'), riel = el('div', 'vriel'), dice = el('p', 'vnota', 'Se está cepillando. ¡Cada pelo!'); riel.append(barra);
    Mudanza.abrir(`Ahí viene ${nombre}`, dice, riel, (() => { const p = el('div', 'pie'); p.append(btn('Mejor no', () => { pide++; Mudanza.quitar(); })); return p; })()); sonar('mimo');
    let pat = null; try { pat = await Vilano.peinar(gn, a => { if (esta !== pide) throw 0; barra.style.width = Math.round(a * 100) + '%'; }); } catch { if (esta !== pide) return; } // si no se pudo peinar, llega sin manchas
    if (esta !== pide) return; const e = hacer(pat ? { ...gn, pat } : gn, edad); V = { desde: Date.now(), hasta: Date.now() + DIA, e }; Juego.huesped = e; guardar();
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

  // --- La despedida ---
  function irse(solo) {
    if (!V) return; const { e } = V, n = nombreDe(e), otra = { adn: e.genes.adn, ropa: e.genes.ropa }, era = Juego.s === e; for (const id of [e.acc]) if (id) e.acc = null;
    V = null; guardar(); Juego.huesped = null; if (era) cambiar(); else lcd(); Chismes.anotar('vilanoadios', e); const pie = el('div', 'pie');
    pie.append(btn('¡Vuelve pronto!', () => Mudanza.quitar(), 'si'), btn('Que se quede otro día', () => { const g = e; V = { desde: Date.now(), hasta: Date.now() + DIA, e: g }; Juego.huesped = g; guardar(); Mudanza.quitar(); lcd(); brindis(`${n} deshizo la maleta.`); }));
    Mudanza.abrir(`${n} se va con el viento`, cara(e), el('p', '', `«${una(ADIOS)}»`), el('p', '', e.victorias ? `Se lleva ${e.victorias === 1 ? 'una victoria' : `${e.victorias} victorias`} y pelusa de todos.` : solo ? 'Ya pasó su día. Dejó pelusa en todos lados.' : 'Dejó pelusa en todos lados.'), pie);
    sonar('mimo'); if (!mudo && audio?.state === 'running') Voces.decir(audio, e, 'suspiro', 1, 0.2);
  }
  const SALUDO = ['¿aquí no se cepillan?', 'huele a aventura', 'traje pelusa para todos', 'qué rudos son todos. me gusta', '¿cuál es mi cama?', 'en mi casa hay pasto. ¿aquí qué hay?', '¿puedo manejar? nunca he manejado'];
  const ADIOS = ['Allá no me van a creer lo del kart.', 'Me despeiné. Fue el mejor día.', 'Ya aprendí a gruñir. ¡Grrr! ¿Sí asustó?', 'Les dejo un pelito. Bueno, muchos.', 'En mi prado nadie corre así. Les voy a enseñar.'];
  const DICE = { feliz: [...SALUDO, 'allá somos más de abrazos', 'soplé mi cola y pedí quedarme', 'me picó un hongo. ya somos amigos', '¿los Monos ronronean?'], hambre: ['¿tienes gomitas?'], comer: ['¿es gomita? sabe a gomita', 'ñam ñam', 'mmm!'], banar: ['¡mi peinado!', 'burbujas! en mi casa hay', 'quedé esponjado'], jugar: ['otra! otra!', 'yupiii!', 'así no jugamos allá'], mimo: ['cepíllame aquí', 'jiji!', 'más quedito… así', 'ronronrón'] };
  const frase_ = motivo => una(DICE[motivo] || DICE.feliz);

  // --- Lo que un huésped no hace ---
  const NO = { encajar: 'Está de visita: no cabe en la Caja.', liberar: 'Está de visita. Se despide en Con alguien, Recibir a un Vilano.', exportar: 'Está de visita. Para exportar, escoge a uno de tus Monos.' };
  document.addEventListener('click', e => { if (Juego.s !== Juego.huesped || !Juego.huesped) return; for (const id in NO) if ($(id)?.contains(e.target)) { e.stopPropagation(); e.preventDefault(); sonar('no'); return brindis(NO[id]); } }, true);
  // al conectar otro teléfono, sale el tuyo: el Vilano no viaja por la red
  new MutationObserver(() => { if (!$('duelo').hidden && Juego.huesped && Juego.s === Juego.huesped) { Juego.elegir(Juego.activa); if (!ocupado()) cambiar(); brindis('Con otro teléfono juegan tus Monos. El Vilano los espera aquí.'); } }).observe($('duelo'), { attributes: true, attributeFilter: ['hidden'] });

  // --- Al abrir el juego: si dejaste a alguien de visita, ahí sigue ---
  function cargar() {
    let d = null; try { d = JSON.parse(localStorage.getItem(CLAVE)); } catch {} const g = d?.e?.genes, limpio = g && Vilano.genes(g.adn); if (!limpio || !Number.isFinite(d.hasta)) return;
    const pat = g.pat && ['h', 't', 'b-1', 'b1', 'p-1', 'p1'].every(k => /^[0-7]{1,4000}$/.test(g.pat[k])) ? g.pat : null, ed = Array.isArray(g.ed) && g.ed.every(x => x >= 0 && x <= 1) ? g.ed : limpio.ed, ropa = Array.isArray(g.ropa) && g.ropa.length === 4 && g.ropa.every(Number.isInteger) ? g.ropa : null, gn = { ...limpio, ed, ...(pat && { pat }), ...(ropa && { ropa }) };
    V = { desde: d.desde || Date.now(), hasta: Math.min(d.hasta, Date.now() + DIA), e: { ...hacer(gn, 45), ...d.e, id: Vilano.semilla(gn), semilla: Vilano.semilla(gn), tipo: 'vilano', genes: gn, muerta: false, enfermo: false } }; Juego.huesped = V.e;
  }
  cargar(); $('vilano').onclick = puerta;
  setInterval(() => { if (V && V.hasta < Date.now() && !document.hidden && window.escenarioListo && !ocupado() && Mudanza.quieto()) irse(true); }, 4000);
  return { lee, puerta, llega, escoger, irse, guardar, faltan, sabor, frase: frase_, get actual() { return V; } };
})();
