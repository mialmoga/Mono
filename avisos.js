// Un aviso al día, chiquito y solo si lo prendes. Sin servidor: el juego deja escrito cómo van a andar todos en los próximos días
// y sw.js escoge el renglón que toca. Tras 3 avisos sin caso se despiden y ya no molestan hasta que vuelvas.
window.Avisos = (() => {
  const boton = $('avisos'), sirve = !window.SUELTO && 'serviceWorker' in navigator && 'Notification' in window && 'periodicSync' in (window.ServiceWorkerRegistration?.prototype || {});
  const uno = l => l[Math.floor(Math.random() * l.length)], lista = l => l.length < 2 ? l.join('') : l.length > 3 ? `${l.slice(0, 2).join(', ')} y ${l.length - 2} más` : `${l.slice(0, -1).join(', ')} y ${l.at(-1)}`;
  const cajon = async () => caches.open('mono-avisos'), leer = async () => { try { return await (await (await cajon()).match('avisos-estado'))?.json(); } catch { return null; } };
  const escribir = async d => (await cajon()).put('avisos-estado', new Response(JSON.stringify(d)));
  let si = false; try { si = sirve && localStorage.getItem('mono-avisos') === 'si' && Notification.permission === 'granted'; } catch {}

  // de lo más urgente a lo menos
  const QUE = [
    ['carta', n => `Hay una carta de ${n}`], ['seco', n => `${n} se hizo bolita. Tráele agua cuando puedas`], ['malo', n => `${n} se siente mal`], ['hambre', n => uno([`${n} tiene hambre`, `A ${n} le gruñe la panza`, `${n} anda viendo el refri`])],
    ['agua', n => `${n} se está secando. Una gotita, porfa`], ['sucio', n => uno([`${n} ya huele feo`, `${n} necesita un baño`])], ['triste', n => uno([`${n} anda aburrido`, `${n} quiere jugar`])], ['huevo', () => 'El huevo sigue esperando tus 3 toques']];
  const estado = (e, antes) => !e.nacida ? 'huevo' : e.muerta ? antes.muerta ? null : 'carta' : e.tun ? 'seco' : e.enfermo ? 'malo' : e.n.comida < 30 ? 'hambre' : e.n.limpieza < 28 ? e.tipo === 'tardi' ? 'agua' : 'sucio' : e.n.animo < 28 ? 'triste' : 'bien';
  const GANAS = ['si hoy hay carreritas', 'cuándo juegan a las escondidas', 'si ya viste el Desierto Neón', 'si le pones una rolita en Wavesurfer', 'a qué hora sales', 'si hay pizza', 'si todavía te acuerdas de él'];
  function renglon(l, antes) {
    const v = l.map((e, i) => [estado(e, antes[i]), nombreDe(e), e.id]).filter(x => x[0]), bien = v.filter(x => x[0] === 'bien').map(x => x[1]), mal = QUE.flatMap(([k, f]) => v.filter(x => x[0] === k).map(x => [f(x[1]), x[2]]));
    if (!mal.length) { if (!bien.length) return null; const q = uno(v.filter(x => x[0] === 'bien')); return { a: bien.length > 1 ? 'Todos andan bien' : `${bien[0]} anda bien`, b: `${bien.length > 1 ? q[1] + ' pregunta' : 'Pregunta'} ${uno(GANAS)}.`, id: q[2] }; }
    return { a: mal[0][0], b: [mal[1] && mal[1][0] + '.', mal.length > 2 && `Y ${mal.length - 2} más ${mal.length > 3 ? 'te necesitan' : 'te necesita'}.`, bien.length && `${lista(bien)} ${bien.length > 1 ? 'andan' : 'anda'} bien.`].filter(Boolean).join(' '), id: mal[0][1] };
  }
  function armarDias() {
    const antes = Juego.todas, dias = [], futuro = Juego.pronostico(120, 6);
    futuro.forEach((l, i) => { const r = renglon(l, antes); if (r) dias.push({ h: i * 6, ...r, a: Idioma.t(r.a), b: Idioma.t(r.b) }); });
    const quien = antes.filter(e => e.nacida).map(nombreDe); return { dias, hola: { a: Idioma.t('Así de chiquito te aviso'), b: Idioma.t('Uno al día, y si ya jugaste, ninguno.') }, adios: { a: Idioma.t('Nos vamos, aquí no nos hacen caso'), b: Idioma.t(`Atte.: ${lista(quien) || 'el huevo'}. (Andamos en la esquina, por si acaso.)`) } };
  }
  // deja la libreta lista para cuando se cierre el juego; abrirlo pone la cuenta en cero
  async function anotar() { if (!si) return; try { const d = await leer(); await escribir({ si: true, visto: Date.now(), ultimo: d?.ultimo || 0, van: 0, ...armarDias() }); } catch {} }

  const registro = () => navigator.serviceWorker.ready;
  async function prender() {
    if (Notification.permission === 'denied') return decir('Chrome tiene bloqueados los avisos de MoNo. Se cambia en los ajustes del sitio.');
    if (await Notification.requestPermission() !== 'granted') return decir('Va, sin avisos.');
    try { await (await registro()).periodicSync.register('mono-dia', { minInterval: 12 * 36e5 }); } catch { return decir('Para esto hay que instalar MoNo: menú de Chrome, Instalar app, y prenderlo desde ahí.'); }
    si = true; guardar_(); await anotar(); probar('hola'); decir('Listo. Uno al día, y si ya jugaste, ninguno.');
  }
  async function apagar() { si = false; guardar_(); try { await escribir({ si: false }); await (await registro()).periodicSync.unregister('mono-dia'); } catch {} decir('Ya no te avisan.'); }
  const guardar_ = () => { try { localStorage.setItem('mono-avisos', si ? 'si' : 'no'); } catch {} pintar(); };
  const probar = async que => (await registro()).active?.postMessage({ aviso: que });
  const pintar = () => boton.textContent = `Avisos: ${si ? 'uno al día' : 'no'}`;
  boton.hidden = !sirve; pintar(); boton.onclick = async () => { await (si ? apagar() : prender()); avisoHasta = Date.now() + 6000; lcd(); };

  // el que habló en el aviso es el que te recibe
  function abrir(id) { const i = Juego.todas.findIndex(e => String(e.id) === String(id)); if (i < 0 || ocupado()) return; irA(null); cerrar(); if (Juego.todas[i] !== Juego.s) { Juego.elegir(i); cambiar(); } lcd(); }
  async function empezar() {
    const que = asomo.get('mono'); if (que) abrir(que);
    if (!si) return; const d = await leer(); registro().then(r => r.periodicSync.register('mono-dia', { minInterval: 12 * 36e5 })).catch(() => {}); await anotar();
    if (asomo.has('aviso')) { const x = asomo.get('aviso'); setTimeout(() => probar(x === 'adios' ? 'adios' : 'hoy'), 1500); }
    if (d?.van >= 4) setTimeout(() => { const sano = e => e.nacida && !e.tun, i = sano(Juego.s) ? 0 : Juego.todas.findIndex(sano); if (ocupado() || i < 0) return; if (!sano(Juego.s)) abrir(Juego.todas[i].id); Juego.despertar(); decirVoz(uno(['ya volvimos', 'era broma, eh', 'andábamos en la esquina', '¿sí nos extrañaste?']), true, 'mimo'); window.anotarDiario?.(Juego.s.id, 'Nos fuimos. Llegamos a la esquina y nos regresamos.'); }, 2500);
  }
  if (sirve) { navigator.serviceWorker.addEventListener('message', e => { if (e.data?.abrir) abrir(e.data.abrir); }); addEventListener('visibilitychange', anotar); setInterval(anotar, 3e5); const espera = setInterval(() => { if (!window.escenarioListo) return; clearInterval(espera); empezar(); }, 400); }
  return { armarDias, probar, get si() { return si; } };
})();
