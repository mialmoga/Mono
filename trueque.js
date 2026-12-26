// Recaditos (mensaje y dibujo que entrega el Mono del otro) e intercambio entre dos teléfonos.
// Todo viaja como { t: 'amigo', k, ... }. Envuelto para no chocar con nombres de otros archivos.
(() => {
  const TINTAS = ['transparent', '#1b1030', '#e8432e', '#3f9b45', '#3b7ddd', '#ffd21f'], LADO_D = 12, VACIO = '0'.repeat(LADO_D * LADO_D);
  const crea = (tag, props, ...h) => { const e = Object.assign(document.createElement(tag), props); e.append(...h); return e; };
  const boton = (t, f, clase) => crea('button', { textContent: t, onclick: f, className: clase || '' });
  const renglon = (...h) => crea('div', { className: 'fila' }, ...h);
  const letrero = texto => crea('p', { textContent: texto });
  const panel = crea('div', { id: 'carta', hidden: true }); $('lcd').append(panel);
  const mostrar = (...h) => { panel.replaceChildren(...h); panel.hidden = false; };
  const cerrarPanel = () => { panel.hidden = true; panel.replaceChildren(); };
  const libre = () => !ocupado() && !window.hayMesa?.();
  const quien = () => window.amigoActual?.() || 'tu amigo';
  const enviar = (k, o) => Red.enviar({ t: 'amigo', k, ...o });

  // --- Dibujos ---
  function lienzoDe(dibujo) {
    const c = crea('canvas', { width: LADO_D, height: LADO_D, className: 'dibujo' }), g = c.getContext('2d');
    [...dibujo].forEach((n, i) => { if (n !== '0') { g.fillStyle = TINTAS[n]; g.fillRect(i % LADO_D, i / LADO_D | 0, 1, 1); } });
    return c;
  }

  // --- Recaditos ---
  function escribir() {
    if ($('duelo').hidden) return;
    let tinta = 1;
    const puntos = [...VACIO], texto = crea('textarea', { maxLength: 80, rows: 2, placeholder: 'Escribe algo…' });
    texto.setAttribute('aria-label', 'Tu recado');
    const celdas = puntos.map((_, i) => boton('', () => { puntos[i] = +puntos[i] === tinta ? '0' : String(tinta); celdas[i].style.background = TINTAS[puntos[i]]; }));
    celdas.forEach((c, i) => c.setAttribute('aria-label', `Punto ${i + 1}`));
    const colores = TINTAS.slice(1).map((color, i) => { const b = boton('', () => { tinta = i + 1; colores.forEach(x => x.classList.toggle('elegida', x === b)); }, i ? '' : 'elegida'); b.style.background = color; b.setAttribute('aria-label', `Tinta ${i + 1}`); return b; });
    mostrar(letrero(`Recado para ${quien()}`), texto, crea('div', { className: 'pizarra' }, ...celdas), crea('div', { className: 'tintas' }, ...colores),
      renglon(boton('Enviar', () => {
        const t = texto.value.trim(), d = puntos.join('');
        if (!t && d === VACIO) return sonar('no');
        enviar('recado', { texto: t, dibujo: d }); cerrarPanel(); sonar('nace'); redDice('Recadito entregado.');
      }), boton('Cancelar', cerrarPanel)));
  }
  const sano = r => r && typeof r.texto === 'string' && typeof r.dibujo === 'string' && /^[0-5]{144}$/.test(r.dibujo) && typeof r.de === 'string';
  const limpio = r => ({ de: r.de.slice(0, 16), texto: r.texto.slice(0, 80), dibujo: r.dibujo, f: String(r.f || '').slice(0, 20) });
  function ver(r, alCerrar) {
    mostrar(letrero(`${r.de} te dejó un recadito`), ...r.dibujo === VACIO ? [] : [lienzoDe(r.dibujo)], ...r.texto ? [crea('p', { textContent: r.texto, className: 'recado' })] : [], renglon(boton('Cerrar', cerrarPanel), ...alCerrar ? [boton('Tirar', alCerrar)] : []));
  }
  function llego(m) {
    const r = { de: quien(), texto: m.texto, dibujo: m.dibujo, f: hoy() };
    if (!sano(r)) return;
    bolsa.recados = [limpio(r), ...bolsa.recados || []].slice(0, 12); guardarBolsa(); sonar('nace');
    if (libre() && panel.hidden) { irA(null); ver(limpio(r)); } else brindis(`Recadito de ${r.de}. Está en Mis cosas.`);
  }
  const cosasAntes = pintarCosas;
  pintarCosas = function () {
    cosasAntes();
    const l = (bolsa.recados || []).map(r => boton(`${r.de}: ${r.texto || 'un dibujo'}`, () => ver(r, () => { bolsa.recados = bolsa.recados.filter(x => x !== r); guardarBolsa(); cerrarPanel(); pintarCosas(); }), 'recadito'));
    $('cosas').append(crea('p', { textContent: 'Recaditos', className: 'titulo' }), ...l.length ? l : [letrero('Todavía ninguno.')]);
  };
  const restaurarAntes = window.restaurarFinca;
  window.restaurarFinca = b => { restaurarAntes?.(b); if (!bolsa.recados?.length && Array.isArray(b.recados)) bolsa.recados = b.recados.filter(sano).slice(0, 12).map(limpio); };

  // --- Intercambio ---
  // Accesorios de la tienda cambian de dueño; los ganados y regalos (precio 0) no. Los cromos se comparten.
  let T = null, pendiente = null;
  const cambiable = id => ARTICULOS.some(a => a[0] === id && a[2] > 0);
  const esCromo = k => typeof k === 'string' && /^[fre]:[a-z]+$/.test(k);
  const nombreAcc = id => ARTICULOS.find(a => a[0] === id)?.[1];
  const nombreCromo = k => k[0] === 'f' ? FORMAS[k.slice(2)] : k[0] === 'r' ? RAROS[k.slice(2)] : EVOLUCIONES.find(x => x.id === k.slice(2))?.nombre;
  function cromoSano(d) {
    const genes = d?.genes === undefined || ['c1', 'c2', 'c3'].every(c => /^#[0-9a-f]{6}$/i.test(d.genes?.[c]));
    if (!Number.isFinite(d?.semilla) || !genes || !(d.tipo == null || typeof d.tipo === 'string')) return null;
    return { semilla: d.semilla, tipo: d.tipo ?? null, genes: d.genes, forma: EVOLUCIONES.some(x => x.id === d.forma) ? d.forma : null };
  }
  const miInventario = () => ({ acc: bolsa.comprados, album: Object.keys(album) });
  const nuevoTrato = m => ({ suyos: { acc: new Set(Array.isArray(m.acc) ? m.acc : []), album: new Set(Array.isArray(m.album) ? m.album : []) }, mio: { acc: '', cromo: '' }, suyo: { acc: '', cromo: '', d: null }, yo: false, el: false });
  const firma = () => { const a = host ? T.mio : T.suyo, b = host ? T.suyo : T.mio; return [a.acc, a.cromo, b.acc, b.cromo].join('|'); };
  function abrir() {
    if ($('duelo').hidden) return;
    T = null; pendiente = null; enviar('tabrir', miInventario()); redDice('Invitaste a intercambiar. Esperando…');
  }
  function cerrarTrato(avisar) { if (avisar) enviar('tcerrar'); T = null; cerrarPanel(); }
  function opciones(lista, elegido, nombre, alElegir) {
    const s = crea('select', { disabled: T.yo, onchange: () => alElegir(s.value) }, new Option('Nada', ''), ...lista.map(x => new Option(nombre(x), x)));
    s.value = elegido; return s;
  }
  function ofrecer(cambio) {
    Object.assign(T.mio, cambio); T.yo = T.el = false; pendiente = null;
    enviar('toferta', { ...T.mio, d: T.mio.cromo ? album[T.mio.cromo] : null }); pintarTrato();
  }
  function pintarTrato() {
    const accs = bolsa.comprados.filter(id => cambiable(id) && !Desgaste.gastado(id) && !T.suyos.acc.has(id)), cromos = Object.keys(album).filter(k => !T.suyos.album.has(k) && nombreCromo(k));
    const s = T.suyo, recibe = [s.acc && nombreAcc(s.acc), s.cromo && `cromo ${nombreCromo(s.cromo)}`].filter(Boolean).join(' y ');
    const si = boton(T.yo ? 'Esperando…' : 'Aceptar', aceptar);
    si.disabled = T.yo || !(T.mio.acc || T.mio.cromo || s.acc || s.cromo);
    const selA = opciones(accs, T.mio.acc, nombreAcc, v => ofrecer({ acc: v })), selC = opciones(cromos, T.mio.cromo, nombreCromo, v => ofrecer({ cromo: v }));
    selA.setAttribute('aria-label', 'Accesorio que das'); selC.setAttribute('aria-label', 'Cromo que compartes');
    mostrar(letrero(`Intercambio con ${quien()}`), letrero('Das un accesorio:'), renglon(selA), letrero('Compartes un cromo:'), renglon(selC),
      crea('p', { textContent: `Te ofrece: ${recibe || 'nada todavía'}.`, className: 'recado' }), ...T.el && !T.yo ? [letrero('Ya aceptó. ¿Y tú?')] : [],
      renglon(si, boton('Salir', () => cerrarTrato(true))));
  }
  function aceptar() {
    T.yo = true;
    if (!host) { pendiente = { firma: firma(), mio: { ...T.mio }, suyo: { ...T.suyo } }; enviar('tok', { v: firma() }); }
    else if (T.el) return cerrarSiListo();
    else enviar('tok', { v: firma() });
    pintarTrato();
  }
  // el que creó la sala es quien da el visto bueno, para que los dos teléfonos hagan lo mismo
  function cerrarSiListo() {
    if (!T.yo || !T.el) return pintarTrato();
    if (T.mio.acc && !bolsa.comprados.includes(T.mio.acc)) return ofrecer({ acc: '' });
    enviar('thecho', { v: firma() }); aplicar(T.mio, T.suyo);
  }
  function aplicar(mio, suyo) {
    if (mio.acc) {
      bolsa.comprados = bolsa.comprados.filter(x => x !== mio.acc);
      for (const e of [...Juego.todas, ...Juego.caja]) if (e.acc === mio.acc) e.acc = null;
    }
    if (suyo.acc && !bolsa.comprados.includes(suyo.acc)) bolsa.comprados.push(suyo.acc);
    if (suyo.cromo && suyo.d && !album[suyo.cromo]) { album[suyo.cromo] = suyo.d; try { localStorage.setItem(CLAVE_ALBUM, JSON.stringify(album)); } catch {} }
    guardarBolsa(); Juego.guardar(); armar(); lcd();
    T = null; pendiente = null; sonar('nace'); corazones(5);
    mostrar(letrero('¡Trato hecho!'), letrero(`Recibiste: ${[suyo.acc && nombreAcc(suyo.acc), suyo.cromo && `cromo ${nombreCromo(suyo.cromo)}`].filter(Boolean).join(' y ') || 'las gracias'}.`), renglon(boton('Cerrar', cerrarPanel)));
  }

  // --- Mensajes ---
  const mensajeAntes = window.mensajeAmigo;
  window.mensajeAmigo = m => {
    if (m.k === 'recado') return llego(m);
    if (m.k === 'tabrir') {
      if (!libre()) return enviar('tno');
      T = nuevoTrato(m); pendiente = null; irA(null); sonar('nace'); enviar('tva', miInventario()); return pintarTrato();
    }
    if (m.k === 'tva') { T = nuevoTrato(m); irA(null); return pintarTrato(); }
    if (m.k === 'tno') { redDice('Ahora no puede intercambiar.'); return brindis('Ahora no puede intercambiar.'); }
    if (m.k === 'thecho') { const p = pendiente; if (p && m.v === p.firma) aplicar(p.mio, p.suyo); return; }
    if (m.k === 'tcerrar') { if (T) { cerrarTrato(); brindis('Se canceló el intercambio.'); } return; }
    if (m.k === 'toferta') {
      if (!T) return;
      const d = esCromo(m.cromo) && nombreCromo(m.cromo) ? cromoSano(m.d) : null;
      T.suyo = { acc: cambiable(m.acc) ? m.acc : '', cromo: d ? m.cromo : '', d };
      T.yo = T.el = false; pendiente = null; return pintarTrato();
    }
    if (m.k === 'tok') {
      if (!T || m.v !== firma()) return;
      T.el = true; return host ? cerrarSiListo() : pintarTrato();
    }
    return mensajeAntes(m);
  };
  const cerradoAntes = window.amigoCerrado;
  window.amigoCerrado = () => { if (T || !panel.hidden) cerrarTrato(); cerradoAntes(); };
  $('recado').onclick = escribir; $('trueque').onclick = abrir;
})();
