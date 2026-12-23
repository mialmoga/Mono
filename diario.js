// Diario del Mono: anota solo los momentos de su vida. Si se va, su historia queda en el panteón.
(() => {
  const TOPE = 60;
  const fecha = ms => new Date(ms).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
  const ETAPA = { niño: 'niño', joven: 'joven', adulto: 'adulto', viejo: 'viejo' };

  function anotar(e, texto) {
    e.diario ??= [];
    e.diario.push([Date.now(), +e.edad.toFixed(1), texto.slice(0, 90)]);
    // se olvidan cosas de en medio, nunca el principio
    if (e.diario.length > TOPE) e.diario.splice(3, 1);
  }
  const una = (e, clave, texto) => { e.marca.u ??= {}; if (e.marca.u[clave]) return false; e.marca.u[clave] = 1; anotar(e, texto); return true; };
  const foto = e => ({ f: Juego.fase(e), v: e.victorias || 0, cr: e.ultimaCria ?? null, r: e.rango || 0, al: e.vencidos?.length || 0, m: !!e.muerta, st: Juego.STATS.map(k => e[k] || 0) });

  function revisar() {
    const primera = !bolsa.diarioDesde; // los que ya vivían antes de que hubiera diario
    let cambio = false;
    for (const e of [...Juego.todas, ...Juego.caja]) {
      if (!e.nacida) continue;
      const ahora = foto(e);
      if (!e.marca) {
        e.marca = { ...ahora, u: {} };
        if (!e.diario) anotar(e, primera ? 'Aquí empieza su diario.' : e.edad < 2 ? (e.padres ? `Nació. Sus papás: ${e.padres.join(' y ')}.` : 'Salió del huevo. ¡Hola, mundo!') : 'Llegó a casa.');
        cambio = true; continue;
      }
      const a = e.marca, antes = e.diario?.length || 0;
      if (ahora.f !== a.f && ETAPA[ahora.f]) { const forma = EVOLUCIONES.find(x => x.id === e.forma)?.nombre; window.Chismes?.anotar('crecio', e); anotar(e, `Creció: ahora es ${ETAPA[ahora.f]}${forma && ahora.f !== 'viejo' ? ` (${forma})` : ''}.`); }
      for (const n of [1, 5, 10, 25, 50, 100]) if (a.v < n && ahora.v >= n) anotar(e, n === 1 ? '¡Ganó su primera competencia!' : `Ya lleva ${n} victorias.`);
      if (ahora.cr !== a.cr && ahora.cr !== null) anotar(e, 'Tuvo una cría.');
      if (ahora.r > a.r) anotar(e, `Subió a veterano de rango ${ahora.r}.`);
      if (ahora.al > a.al) anotar(e, 'Ganó un duelo a muerte y absorbió un alma.');
      if (ahora.m && !a.m) window.Chismes?.anotar('alma', e); if (ahora.m && !a.m) anotar(e, `Se volvió fantasma. Vivió ${(e.edad / 24).toFixed(1)} días.`);
      Juego.STATS.forEach((k, i) => { for (const n of [25, 50, 99]) if (a.st[i] < n && ahora.st[i] >= n) anotar(e, `¡Llegó a ${n} de ${k}!`); });
      if (e.enfermo) una(e, 'enfermo', 'Se enfermó por primera vez. Lo superará.');
      const nuevo = JSON.stringify({ ...ahora, u: a.u });
      if (nuevo !== JSON.stringify(a) || (e.diario?.length || 0) !== antes) { e.marca = { ...ahora, u: a.u }; cambio = true; }
    }
    const amigo = window.nombreAmigo?.(), s = Juego.s;
    if (amigo && s.nacida && s.marca && una(s, 'amigo:' + amigo, `Conoció a ${amigo}, el Mono de una amistad.`)) cambio = true;
    if (primera) { bolsa.diarioDesde = Date.now(); guardarBolsa(); }
    if (cambio) Juego.guardar();
  }

  // primeras veces, avisadas por los demás juegos
  const PRIMERAS = { mimo: 'Recibió su primer mimo.', explorar: 'Salió a explorar por primera vez.', pescar: '¡Pescó su primer pez!', cosechar: 'Su primera cosecha en el huerto.', flor: 'Dejó una flor en el panteón.', favor: 'Le hizo un favor a un vecino.', cria: null };
  const eventoAntes = window.evento;
  window.evento = (nombre, ...x) => {
    eventoAntes?.(nombre, ...x);
    const s = Juego.s;
    if (!s.nacida || !s.marca) return;
    if (PRIMERAS[nombre] ? una(s, nombre, PRIMERAS[nombre]) : nombre === 'torneo' && (anotar(s, 'Venció a un rival de la arena.'), true)) Juego.guardar();
  };
  window.anotarDiario = (id, texto) => { const e = Juego.todas.find(x => x.id === id); if (e?.nacida) { anotar(e, texto); Juego.guardar(); } };

  // --- la hoja ---
  const hoja = $('diario');
  const vive = id => [...Juego.todas, ...Juego.caja].find(e => e.id === id);
  function libros() {
    const vivos = [...Juego.todas, ...Juego.caja].filter(e => e.nacida);
    const idos = (bolsa.panteon || []).filter(d => d.diario?.length && !vivos.some(e => e.id === d.id));
    return [...vivos.map(e => [e.id, nombreDe(e), e.diario]), ...idos.map(d => [d.id, `${d.nombre} (panteón)`, d.diario, d])];
  }
  function pintar(id) {
    const l = libros(), el = l.find(x => String(x[0]) === String(id)) || l.find(x => x[0] === Juego.s.id) || l[0];
    if (!el) return hoja.replaceChildren(Object.assign(document.createElement('p'), { textContent: 'Todavía no hay historias. Primero que salga del huevo.' }));
    const cual = document.createElement('select'); cual.ariaLabel = 'Diario de quién';
    cual.append(...l.map(([i, n]) => new Option(n, i))); cual.value = el[0]; cual.onchange = () => pintar(cual.value);
    const renglones = (Array.isArray(el[2]) ? el[2] : []).map(r => {
      const p = document.createElement('p');
      p.append(Object.assign(document.createElement('b'), { textContent: `Día ${Math.floor(r[1] / 24) + 1} · ${fecha(r[0])}` }), document.createElement('br'), String(r[2]));
      return p;
    });
    const T = el[3] || vive(el[0]); hoja.replaceChildren(cual, ...(T?.carta?.length ? [Object.assign(document.createElement('button'), { textContent: 'Leer su carta', onclick: () => Final.mostrarCarta(el[3] || Final.datosDe(T)) })] : []), ...(T?.riv?.length ? [Object.assign(document.createElement('p'), { className: 'rivs', textContent: 'Rivales\n' + Rivales.lista(T).join('\n') })] : []), ...renglones);
  }
  $('verdiario').onclick = () => {
    if (!hoja.hidden) { hoja.hidden = true; return; }
    revisar(); for (const id of ['cosas', 'caja', 'tienda', 'album', 'cria']) $(id).hidden = true;
    pintar(Juego.s.id); hoja.hidden = false;
  };
  for (const b of [...document.querySelectorAll('nav button'), ...['criar', 'veralbum', 'vertienda', 'vercosas', 'vercaja'].map($)]) b.addEventListener('click', () => hoja.hidden = true);

  revisar(); setInterval(revisar, 2000);
})();
