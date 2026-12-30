// Mudanza: que nadie pierda a su Mono al cambiar de teléfono o de navegador.
// En iPhone, Safari puede borrar lo guardado tras una semana sin jugar, y el ícono de inicio no comparte nada con Safari:
// aquí se explica cómo ponerlo y se pasa el Mono de uno a otro copiando y pegando.
window.Mudanza = (() => {
  // --- Lo que el respaldo todavía no sabía restaurar ---
  const fecha = x => typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x), entero = (x, max = 1e9) => Number.isInteger(x) && x >= 0 && x <= max;
  const antes = window.restaurarFinca;
  window.restaurarFinca = b => {
    antes?.(b);
    if (Array.isArray(b.comprados)) { bolsa.uso = { ...bolsa.uso }; for (const id of b.comprados) { const n = b.uso?.[id]; if (entero(n, 99)) bolsa.uso[id] = n; else delete bolsa.uso[id]; } } // como las monedas: queda como estaba en el respaldo
    for (const [k, max] of [['cupones', 1e6], ['combos', 1e5]]) if (entero(b[k], max)) bolsa[k] = Math.max(b[k], bolsa[k] || 0);
    for (const id of ['tacopastor', 'monocola']) if (entero(b.cosecha?.[id], 3)) bolsa.cosecha = { ...bolsa.cosecha, [id]: Math.max(b.cosecha[id], cuantos(id)) };
    if (Number.isFinite(b.combo) && b.combo > (bolsa.combo || 0)) bolsa.combo = Math.min(b.combo, Date.now() + 3 * 864e5);
    for (const k of ['cupDia', 'infDia', 'clones', 'carreras', 'mesas', 'retos', 'pescas', 'peces', 'perlas']) { const d = b[k]; if (fecha(d?.f) && entero(d.n, 9999) && !(bolsa[k]?.f > d.f) && !(bolsa[k]?.f === d.f && bolsa[k].n >= d.n)) bolsa[k] = { f: d.f, n: d.n, ...(k === 'clones' && Array.isArray(d.ids) && { ids: d.ids.filter(x => entero(x, 2 ** 53)).slice(0, 8) }) }; } // lo ya ganado hoy sigue contando
    for (const id of ['tacopastor', 'monocola']) if (fecha(b.comboDia?.[id]) && !(bolsa.comboDia?.[id] >= b.comboDia[id])) bolsa.comboDia = { ...bolsa.comboDia, [id]: b.comboDia[id] };
    for (const k of ['acuario', 'buceo']) for (const [id, n] of Object.entries(b[k] || {})) if (/^[a-z]{1,20}$/.test(id) && entero(n, 9999)) bolsa[k] = { ...bolsa[k], [id]: Math.max(n, bolsa[k]?.[id] || 0) };
    const w = b.pintura; if (w && entero(w.n) && entero(w.gano)) { const m = bolsa.pintura ??= { n: 0, gano: 0, monos: 6 }; m.n = Math.max(m.n, w.n); m.gano = Math.max(m.gano, w.gano); }
    const h = b.escondidas; if (h && entero(h.mejor, 200) && entero(h.n)) { const m = bolsa.escondidas ??= { n: 0, mejor: 0 }; m.n = Math.max(m.n, h.n); if (h.mejor) m.mejor = m.mejor ? Math.min(m.mejor, h.mejor) : h.mejor; }
    const q = b.patos; if (q && typeof q === 'object') { const m = bolsa.patos ??= { rec: 0, ronda: 0, n: 0 }; for (const k of ['rec', 'ronda', 'n', 'inf', 'infPts']) if (entero(q[k])) m[k] = Math.max(q[k], m[k] || 0); if (entero(q.van, 99)) m.van = Math.max(q.van, m.van || 0); if (q.perfecta) m.perfecta = true; }
    if (Array.isArray(b.garage)) bolsa.garage = [...new Set([...(bolsa.garage || []), ...b.garage.filter(x => typeof x === 'string' && /^(m\d|[pr][a-z]{2,12})$/.test(x))])];
    for (const [k, r] of Object.entries(b.surf && typeof b.surf === 'object' ? b.surf : {}).slice(0, 40)) { if (k === '__proto__' || k.length > 120 || typeof r?.name !== 'string') continue; const T = bolsa.surf ??= {}, m = T[k] ??= { name: r.name.slice(0, 80), list: [] }; // los récords de Wavesurfer se juntan
      for (const q of ['list', 'mono']) { const l = (Array.isArray(r[q]) ? r[q] : []).filter(x => typeof x?.n === 'string' && x.n.length <= 18 && entero(x.s, 1e10) && Number.isFinite(x.d)).map(x => ({ n: x.n, s: x.s, d: x.d })); if (l.length) m[q] = [...(m[q] || []), ...l].filter((x, i, a) => a.findIndex(y => y.d === x.d && y.s === x.s) === i).sort((x, y) => y.s - x.s).slice(0, 5); } }
    if (b.alma) bolsa.alma = 1; if (Number.isInteger(b.pastel)) bolsa.pastel = Math.max(bolsa.pastel || 0, Math.min(b.pastel, new Date().getFullYear())); window.Licencias?.restaurar(b); window.Ganas?.restaurar(b); if (['aventura', 'crianza'].includes(b.historia)) bolsa.historia ??= b.historia;
    const v = b.vuelo; if (v && typeof v === 'object') {
      const m = bolsa.vuelo ??= {}; m.rec ??= m.mejor ? { pueblo: m.mejor } : {};
      for (const [id, n] of Object.entries(v.rec || (v.mejor ? { pueblo: v.mejor } : {}))) if (['pueblo', 'mar', 'tokio', 'espacio'].includes(id) && entero(n)) m.rec[id] = Math.max(n, m.rec[id] || 0);
      m.abre = Math.max(m.abre ?? (m.gano ? 1 : 0), entero(v.abre, 3) ? v.abre : v.gano ? 1 : 0); for (const k of ['n', 'gano']) if (entero(v[k], 1e6)) m[k] = Math.max(v[k], m[k] || 0);
      for (const id of ['pueblo', 'mar', 'tokio', 'espacio']) if (v['dijo_' + id]) m['dijo_' + id] = true;
    }
  };

  // --- ¿Dónde estamos? (?iphone=safari y ?iphone=icono sirven para verlo en cualquier teléfono) ---
  const prueba = new URLSearchParams(location.search).get('iphone'), ua = navigator.userAgent;
  const esIOS = !!prueba || /iPhone|iPad|iPod/.test(ua) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  const instalada = prueba ? prueba === 'icono' : navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  const prestado = /FBAN|FBAV|Instagram|Line\/|TikTok|musical_ly/.test(ua); // navegadores metidos en otra app
  const DIA = 864e5, el = (tag, texto, clase) => { const o = document.createElement(tag); if (texto) o.textContent = texto; if (clase) o.className = clase; return o; };
  const boton = (texto, f, clase) => { const b = el('button', texto, clase); b.onclick = f; return b; };
  const COMPARTIR = '<svg viewBox="0 0 24 24" width="22" height="22" aria-label="Compartir"><path d="M12 15V3m0 0L8 7m4-4 4 4M7 10H5v11h14V10h-2" fill="none" stroke="#1b7cf0" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  let hoja = null, copioAntes = !!bolsa.iph?.copio;
  const quitar = () => { hoja?.remove(); hoja = null; };
  function abrir(titulo, ...x) { quitar(); hoja = el('div'); hoja.id = 'mudanza'; const c = el('div'); c.append(el('h2', titulo), ...x); hoja.append(c); document.body.append(hoja); return c; }

  // --- En Safari: cómo ponerlo en inicio ---
  const paquete = () => { Juego.avanzar(); Juego.guardar(); return Juego.exportar('respaldo', { bolsa, album, caja: Juego.caja, memoria: window.Tarjetero?.memoria }); };
  async function copiar(b) {
    const texto = paquete(); let ok = false; try { await navigator.clipboard.writeText(texto); ok = true; } catch {}
    if (!ok) { const a = el('textarea'); a.value = texto; a.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(a); a.select(); try { ok = document.execCommand('copy'); } catch {} a.remove(); }
    b.textContent = ok ? '¡Copiado!' : 'No se pudo. Usa el archivo'; b.classList.toggle('bien', ok); sonar(ok ? 'nace' : 'no'); if (ok) { bolsa.iph = { ...bolsa.iph, copio: Date.now() }; guardarBolsa(); } if (!ok) b.onclick = () => descargar('respaldo');
  }
  function luego(dias) { bolsa.iph = { ...bolsa.iph, luego: Date.now() + dias * DIA, n: (bolsa.iph?.n || 0) + 1 }; guardarBolsa(); quitar(); }
  function pasos() {
    const l = el('ol'), li = (...x) => { const o = el('li'); o.append(...x); l.append(o); }, icono = el('span'); icono.innerHTML = COMPARTIR;
    if (prestado) li('Primero abre esta página en Safari.');
    const b = boton('Copiar a mi Mono', () => copiar(b)); li(b);
    li('Toca Compartir ', icono, '. Si no lo ves, está en el botón «···».'); li('Escoge «Agregar a inicio» y deja prendido «Abrir como app web».'); li('Abre el ícono nuevo y toca «Traer a mi Mono». No copies otra cosa antes.');
    const pie = el('div', '', 'pie'); pie.append(boton('Luego', () => luego(2))); if (bolsa.iph?.n || bolsa.iph?.copio) pie.append(boton('Ya me mudé', mudarse));
    abrir('¡Que no se borre tu Mono!', el('p', 'En iPhone, el navegador puede borrar lo guardado si pasas como una semana sin jugar. Con su propio ícono está más seguro:'), l, pie);
  }

  // Safari no puede ver el ícono, pero sí acordarse de que copiaste: así nadie cría al mismo Mono en dos lados
  function preguntar() {
    copioAntes = false; const pie = el('div', '', 'pie'); pie.append(boton('Todavía no', pasos));
    abrir('¿Ya te mudaste al ícono?', el('p', 'Si ya trajiste a tu Mono allá, sigue jugando allá. El de aquí se quedó atrás.'), boton('Ya me mudé', mudarse, 'grande'), pie);
  }
  function mudarse() { bolsa.iph = { ...bolsa.iph, mudado: Date.now() }; guardarBolsa(); vive(); }
  function vive() {
    const pie = el('div', '', 'pie'); pie.append(boton('Jugar aquí de todos modos', () => { bolsa.iph = { luego: Date.now() + 2 * DIA, n: 1 }; copioAntes = false; guardarBolsa(); quitar(); }));
    abrir('Tu Mono vive en el ícono', el('p', 'Ciérrame y ábrelo desde tu pantalla de inicio.'), el('p', '¿Borraste el ícono? Aquí sigue el Mono que copiaste.'), pie);
  }

  // --- En el ícono nuevo: traer al que estaba en Safari ---
  function meter(texto) {
    const lista = Juego.leer(texto), extra = JSON.parse(texto).extras || null; // si no es un respaldo bueno, aquí truena y no se toca nada
    const fuera = Juego.importar(lista); restaurar(extra); bolsa.guiado = 'ya'; bolsa.iph = { trajo: Date.now() }; guardarBolsa(); Juego.guardar(); return { n: lista.length - fuera, fuera };
  }
  function seguro(texto) { // ya hay partida aquí: que se sepa qué va a cambiar
    const lista = Juego.leer(texto), iguales = Juego.repetidas(lista), monedas = JSON.parse(texto).extras?.bolsa?.monedas, pie = el('div', '', 'pie');
    const dice = [`Vas a traer ${lista.length === 1 ? 'un Mono' : `${lista.length} Monos`}.`, iguales ? `${iguales === 1 ? 'Uno ya vive' : `${iguales} ya viven`} aquí y se ${iguales === 1 ? 'cambia por el copiado' : 'cambian por los copiados'}.` : 'Los de aquí se quedan.', ...(Number.isInteger(monedas) ? [`Tus monedas pasan de ${bolsa.monedas} a ${monedas}.`] : [])].join(' ');
    pie.append(boton('Sí, traer', () => traer(texto)), boton('Mejor no', quitar)); abrir('¿Seguro?', el('p', dice), pie);
  }
  function traer(listo) {
    const aviso = el('p', 'Si sale un botón que dice «Pegar», tócalo.'), entra = (texto, si) => { try { if (!si && Juego.todas.some(e => e.nacida)) return seguro(texto); const r = meter(texto); aviso.textContent = `${r.n === 1 ? '¡Llegó!' : `¡Llegaron ${r.n}!`} Despertando…${r.fuera ? ` No cupieron ${r.fuera}.` : ''}`; sonar('nace'); setTimeout(() => { bolsa.guiado = 'ya'; guardarBolsa(); window.SUELTO ? location.reload() : location.replace(location.pathname); }, 1300); } catch { aviso.textContent = 'No encontré a tu Mono copiado. Regresa a Safari, toca «Copiar a mi Mono» y vuelve aquí.'; sonar('no'); } };
    const pie = el('div', '', 'pie'), arch = Object.assign(el('input'), { type: 'file', hidden: true }); arch.onchange = async () => { const f = arch.files[0]; if (f) entra(await f.text()); };
    pie.append(boton('Tengo un archivo', () => arch.click()), boton(Juego.todas.some(e => e.nacida) ? 'Cerrar' : 'Empezar de cero', () => { bolsa.iph = { cero: Date.now() }; guardarBolsa(); quitar(); }));
    abrir('¿Ya tenías un Mono?', el('p', 'Si lo criaste en Safari, cópialo allá y tráelo aquí con todo: monedas, cosas y récords.'), boton('Traer a mi Mono', async () => { let x = ''; try { x = await navigator.clipboard.readText(); } catch {} entra(x); }, 'grande'), aviso, pie, arch); if (typeof listo === 'string') entra(listo, true);
  }

  // --- Cuándo aparece ---
  const nacidos = () => Juego.todas.some(e => e.nacida), quieto = () => !hoja && window.escenarioListo && !document.hidden && !ocupado() && $('panel').hidden && !window.enOtroLado?.();
  if (esIOS) {
    const b = boton(instalada ? 'Traer de Safari' : 'Ponerlo en inicio', () => instalada ? traer() : pasos()); b.id = 'iphoneya'; ($('ultimorespaldo') || $('cuales')).after(b);
    const cada = setInterval(() => {
      if (!quieto()) return;
      if (instalada) { if (!nacidos() && !bolsa.iph) traer(); return clearInterval(cada); }
      if (bolsa.iph?.mudado) return vive();
      if (copioAntes) return preguntar();
      if (nacidos() && (Guiado.paso < 0 || performance.now() > 24e4) && Date.now() > (bolsa.iph?.luego || 0)) { pasos(); }
    }, 1500);
    if (!instalada) document.addEventListener('visibilitychange', () => { if (document.hidden) { if (bolsa.iph?.copio && !bolsa.iph.mudado) copioAntes = true; } else if (copioAntes && hoja) quitar(); });
  }
  // Pedirle al navegador que no tire lo guardado (Firefox no: ahí saca una pregunta)
  if (!/Firefox/.test(ua)) setTimeout(() => { if (nacidos()) navigator.storage?.persist?.().catch(() => {}); }, 8000);
  return { pasos, traer, meter, paquete, esIOS, instalada, abrir, quitar, quieto, seguro };
})();
