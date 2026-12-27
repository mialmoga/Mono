// El tarjetero: cada Mono que tienes (guardería, Caja y huevos) trae su tarjeta desde que llega, con fotos de cómo fue siendo.
// memoria = { [id]: { u: cómo estaba la última vez, ido: cuándo se fue (0 si sigue), f: [[clave, fecha, estado], …] } }
window.Tarjetero = (() => {
  const CLAVE = 'mono-memoria', MAXFOTOS = 12, MAXIDOS = 60;
  let memoria = {}, sucio = false; try { const m = JSON.parse(localStorage.getItem(CLAVE)); if (m && typeof m === 'object' && !Array.isArray(m)) memoria = m; } catch {}
  const guardar = () => { sucio = false; try { localStorage.setItem(CLAVE, JSON.stringify(memoria)); } catch {} };

  // --- Las fotos: solo lo que hace falta para volver a verlo igualito (sin accesorios, mañas ni rivales) ---
  const QUE = ['v', 'etapas', 'id', 'semilla', 'tipo', 'modo', 'nacida', 'edad', 'forma', 'ramas', 'muerta', 'fuerza', 'velocidad', 'defensa', 'victorias', 'entrenos', 'sobrecomidas', 'cuidadoSum', 'cuidadoT', 'criticoT', 'cari', 'genes', 'perso', 'padres', 'gen', 'mezcla', 'rango', 'brote', 'aletas', 'almas', 'visto', 'clon', 'adop'];
  const r1 = v => typeof v === 'number' && !Number.isInteger(v) ? Math.round(v * 10) / 10 : v;
  function foto(e) { const o = { durmiendo: false, n: Object.fromEntries(Object.entries(e.n).map(([k, v]) => [k, Math.round(v)])) }; for (const k of QUE) if (e[k] !== undefined) o[k] = r1(e[k]); if (e.diario?.length) o.diario = [e.diario.at(-1)]; return JSON.parse(JSON.stringify(o)); }
  const clave = e => !e.nacida ? 'huevo' : e.muerta ? 'fantasma' : [Juego.fase(e), e.forma || '', e.rango || 0, e.brote || e.aletas ? 1 : 0].join('|');
  const mayus = x => x[0].toUpperCase() + x.slice(1);
  function etiqueta(e) { if (!e.nacida) return 'Huevo'; if (e.muerta) return 'Fantasma'; const f = e.forma && e.forma !== 'comun' && EVOLUCIONES.find(x => x.id === e.forma)?.nombre; return f || mayus(Juego.fase(e)); }
  // la carta que dejó, para releerla desde su tarjeta
  const cartaDe = id => (mios().find(e => e.id === id) || (bolsa.panteon || []).find(d => d.id === id))?.carta;
  const mios = () => [...Juego.todas, ...Juego.caja];

  function revisar(yaGuarda) {
    const l = mios(), estan = new Set(l.map(e => String(e.id))); let nuevo = false;
    for (const e of l) {
      const m = memoria[e.id] ??= { ido: 0, f: [] }, k = clave(e); m.u = foto(e); sucio = true; if (m.ido) { m.ido = 0; nuevo = true; }
      // si está por evolucionar se espera a que cambie, para no retratarlo a medias
      if (!m.f.some(x => x[0] === k) && !(m.f.length && e.pend?.length)) { m.f.push([k, Date.now(), m.u]); if (m.f.length > MAXFOTOS) m.f.splice(1, 1); nuevo = true; }
    }
    for (const id in memoria) { const m = memoria[id]; if (estan.has(id) || m.ido) continue; nuevo = true; if (m.u?.nacida) { m.ido = Date.now(); m.carta ??= cartaDe(m.u.id); } else delete memoria[id]; }
    const idos = Object.entries(memoria).filter(([, m]) => m.ido).sort((a, b) => a[1].ido - b[1].ido); for (const [id] of idos.slice(0, Math.max(0, idos.length - MAXIDOS))) delete memoria[id];
    if (nuevo || yaGuarda && sucio) guardar();
  }
  setInterval(() => { if (!document.hidden && !ocupado()) revisar(); }, 5000);
  document.addEventListener('visibilitychange', () => document.hidden && revisar(true)); addEventListener('pagehide', () => revisar(true));

  // --- Respaldo: las fotos también se mudan ---
  const buena = e => { try { return Juego.leer(JSON.stringify({ app: 'mono', v: 1, criaturas: [e] }))[0]; } catch { return null; } }, fecha = x => Number.isFinite(x) && x > 0 ? Math.min(x, Date.now()) : 0;
  function restaurarFotos(x) {
    if (!x || typeof x !== 'object') return;
    for (const [id, m] of Object.entries(x).slice(0, 200)) {
      if (!/^\d{1,12}$/.test(id) || !Array.isArray(m?.f)) continue; const u = buena(m.u); if (!u || String(u.id) !== id) continue; const mio = memoria[id] ??= { ido: fecha(m.ido), f: [], u: foto(u) }; if (Array.isArray(m.carta)) mio.carta ??= m.carta.filter(x => typeof x === 'string').slice(0, 12).map(x => x.slice(0, 160));
      for (const p of m.f.slice(0, MAXFOTOS)) { const e = buena(p?.[2]); if (e && String(e.id) === id && typeof p[0] === 'string' && p[0].length < 40 && !mio.f.some(y => y[0] === p[0]) && mio.f.length < MAXFOTOS) mio.f.push([p[0], fecha(p[1]), foto(e)]); } mio.f.sort((a, b) => a[2].edad - b[2].edad);
    }
    revisar(); guardar();
  }
  const antes = restaurar; restaurar = x => { antes(x); restaurarFotos(x?.memoria); };

  // --- La pantalla ---
  const el = (tag, clase, texto, ...h) => { const o = document.createElement(tag); if (clase) o.className = clase; if (texto) o.textContent = texto; o.append(...h); return o; };
  const boton = (texto, f, clase) => { const b = el('button', clase, texto); b.onclick = f; return b; };
  const caja_ = el('div'); caja_.id = 'tarjetero'; caja_.hidden = true; document.body.append(caja_);
  // los retratos se hacen conforme se van viendo, y de a pocos: con la Caja llena son muchos
  let cola = [], turno = 0; const mira = new IntersectionObserver(l => { for (const x of l) if (x.isIntersecting) { mira.unobserve(x.target); cola.push(x.target); } if (cola.length && !turno) turno = requestAnimationFrame(sacar); }, { root: caja_, rootMargin: '200px' });
  function sacar() { turno = 0; for (let i = 0; i < 3 && cola.length; i++) { const b = cola.shift(); if (b.isConnected) try { b.replaceChildren(retrato({ ...b.mono, edad: Math.floor(b.mono.edad / 24) * 24 })); } catch {} } if (cola.length) turno = requestAnimationFrame(sacar); }
  function mini(e, f, pie) {
    const el_ = e.nacida ? Magia.elemento(e).colores : ['#8a5bd6', '#cbb6ff'], v = el('span', 'foto', e.nacida ? '' : '?'), b = boton('', f, 'mini'); b.style.setProperty('--a', el_[0]); b.style.setProperty('--b', el_[1]); b.append(v, el('b', '', e.nacida ? nombreDe(e) : 'Huevo'), el('small', '', pie)); if (e.nacida) { v.mono = e; mira.observe(v); } return b;
  }
  function pintar() {
    revisar(); cola = []; mira.disconnect(); const y = caja_.querySelector('.hojas')?.scrollTop || 0, l = mios(), enCaja = new Set(Juego.caja.map(e => e.id)), idos = Object.values(memoria).filter(m => m.ido).sort((a, b) => b.ido - a.ido), otros = Carta.pasadas(), hojas = el('div', 'hojas');
    const grupo = (t, n, ...h) => hojas.append(el('h2', '', `${t} (${n})`), el('div', 'minis', '', ...h));
    grupo('Tuyos', l.length, ...l.map(e => mini(e, () => abrirMio(e.id), !e.nacida ? 'Por nacer' : enCaja.has(e.id) ? 'En la Caja' : e.clon ? Clones.titulo(e.clon.g) : etiqueta(e))));
    if (idos.length) grupo('Se fueron, pero no se olvidan', idos.length, ...idos.map(m => { const b = mini(m.u, () => abrirMio(m.u.id), 'Recuerdo'); b.classList.add('ido'); return b; }));
    if (otros.length) grupo('Que te pasaron', otros.length, ...otros.map(([e, datos], i) => mini(e, () => Carta.verPasada(datos, i), etiqueta(e)))); else hojas.append(el('p', '', 'Las tarjetas que te manden y cargues con Importar también se guardan aquí.'));
    caja_.replaceChildren(el('header', '', '', el('h1', '', 'TARJETAS'), boton('Cerrar', cerrar)), hojas); hojas.scrollTop = y;
  }
  async function abrir() { await document.fonts.load("20px 'Press Start 2P'").catch(() => {}); caja_.hidden = false; caja_.replaceChildren(); pintar(); }
  function cerrar() { caja_.hidden = true; mira.disconnect(); cola = []; caja_.replaceChildren(); }

  const dia = x => new Date(x).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' });
  // cual: null es como está hoy; un número, una de sus fotos
  function abrirMio(id, cual = null) {
    revisar(); const m = memoria[id], vivo = mios().find(e => e.id === id); if (!m) return; const hoy = vivo || m.u, e = cual === null ? hoy : m.f[cual][2], tira = el('div', 'tira');
    const pon = (texto, c) => { const b = boton(texto, () => abrirMio(id, c)); b.setAttribute('aria-pressed', c === cual); tira.append(b); };
    m.f.forEach((x, i) => { if (x[0] !== clave(hoy) || i !== m.f.length - 1) pon(etiqueta(x[2]), i); }); pon(vivo ? 'Hoy' : 'Al irse', null);
    const nota = cual !== null ? `Así era el ${dia(m.f[cual][1])}.` : !vivo ? `Se fue el ${dia(m.ido)}. Su tarjeta se queda contigo.` : !vivo.nacida ? 'Shhh. Nadie sabe quién viene.' : Juego.caja.includes(vivo) ? 'Está en la Caja: ahí no pasa el tiempo.' : 'Su tarjeta va cambiando con él.';
    const quien = vivo ? e : { ...e, sello: 'SE FUE A VIVIR SU VIDA' };
    // con datos adentro solo la de hoy: una foto vieja cargada otra vez regresaría a tu Mono en el tiempo
    const carta = m.carta || cartaDe(id), base = cual === null && !e.muerta || cual !== null && !m.f[cual][2].muerta ? e : m.f.filter(x => x[2].nacida && !x[2].muerta).at(-1)?.[2];
    // la carta se lee en la pantallita; al cerrarla se vuelve a la tarjeta
    const leer = [['Leer su carta', () => { Carta.cerrar(); cerrar(); irA(null); Final.mostrarCarta({ ...Final.datosDe(hoy), carta }, () => abrir().then(() => abrirMio(id))); }]], clonar = [['Clonar desde aquí', () => Clones.abrir(base)]];
    Carta.mostrar(quien, [...(e.nacida && base ? clonar : []), ...(carta?.length ? leer : []), [vivo && cual === null ? 'Descargar' : 'Guardar imagen', () => Carta.bajar(quien, vivo && cual === null ? Juego.exportarUno(vivo) : null)]], nota, tira.children.length > 1 ? tira : null);
    tira.querySelector('[aria-pressed=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }
  $('tarjetas').onclick = abrir; revisar();
  return { abrir, cerrar, abrirMio, revisar, refrescar: () => { if (!caja_.hidden) pintar(); }, get memoria() { return memoria; }, etiqueta, foto };
})();
