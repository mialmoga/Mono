// El garage: escoges modelo, pintura y rines del kart. Lo que se compra es de todos tus Monos; lo que trae puesto es de cada quien (e.kart).
window.Garage = (() => {
  const el = (t, c = '', x = '', p = null) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; p?.append(e); return e; }, PRECIO = 60;
  const { PINTURAS, RINES, NOMBRES, deFabrica } = Kartito, mio = id => (bolsa.garage || []).includes(id);
  let hoja = null, prueba = null, vista = null;
  const costo = q => { const s = Juego.s, l = []; if (q.m !== deFabrica(s) && !mio('m' + q.m)) l.push(['m' + q.m, PRECIO, NOMBRES[q.m]]); if (PINTURAS[q.p][1] && !mio('p' + q.p)) l.push(['p' + q.p, PINTURAS[q.p][1], `pintura ${PINTURAS[q.p][0].toLowerCase()}`]); if (RINES[q.r][1] && !mio('r' + q.r)) l.push(['r' + q.r, RINES[q.r][1], `rines ${RINES[q.r][0].toLowerCase()}`]); return l; };
  const puesto = () => { const k = Juego.s.kart || {}; return { m: NOMBRES[k.m] ? k.m : deFabrica(Juego.s), p: PINTURAS[k.p] ? k.p : 'suya', r: RINES[k.r] ? k.r : 'estrella' }; };
  function abrir() {
    if (!Juego.s.nacida) { sonar('no'); decir('El huevo todavía no maneja.'); return lcd(); } if (hoja) return;
    prueba = puesto(); hoja = el('div'); hoja.id = 'garage'; const h = el('header', '', '', hoja); el('h1', '', 'EL GARAGE', h); el('span', 'monedas', '', h); el('button', '', 'Salir', h).onclick = cerrarG;
    const lz = el('canvas', '', '', hoja), info = el('p', 'cuesta', '', hoja), listo = el('button', 'listo', '', hoja), cajon = el('div', 'cajon', '', hoja); document.body.append(hoja); vista = { lz, info, listo, cajon, g: null, gira: 0.6, dedo: null, n: 0, m: null };
    lz.onpointerdown = e => { vista.dedo = e.clientX; lz.setPointerCapture(e.pointerId); }; lz.onpointermove = e => { if (vista.dedo !== null) { vista.gira += (e.clientX - vista.dedo) * 0.012; vista.dedo = e.clientX; } }; lz.onpointerup = lz.onpointercancel = () => vista.dedo = null;
    listo.onclick = pagarlo; const s = Juego.s, m = Criaturas.crear(s.semilla, s.tipo, s.genes); vestir(m, { ...s, durmiendo: false }); if (s.muerta) m.fantasma(); Mar.pecera(m, s); m.grupo.scale.multiplyScalar(0.55); vista.m = m;
    vista.E = new THREE.Scene(); Carta.luces(vista.E); vista.cam = new THREE.PerspectiveCamera(30, 1.35, 0.1, 40); vista.cam.position.set(0, 2.2, 5.4); vista.cam.lookAt(0, 0.82, 0); vista.piso = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.85, 0.14, 32), Criaturas.toon('#5b4b8a')); vista.piso.position.y = -0.08; vista.E.add(vista.piso); armarK(); pintarG(); dibuja(performance.now());
  }
  const suelta = g => g?.traverse(o => { o.geometry?.dispose(); [o.material].flat().forEach(m => m?.dispose?.()); });
  function armarK() { const V = vista; if (V.k) { V.g.remove(V.m.grupo); V.E.remove(V.g); suelta(V.k.g); } V.k = Kartito.crear(Juego.s, prueba); V.g = new THREE.Group(); V.m.grupo.position.set(0, V.k.asiento, -0.16); V.g.add(V.k.g, V.m.grupo); V.E.add(V.g); }
  function dibuja(ya) {
    const V = vista; if (!V) return; requestAnimationFrame(dibuja); if (document.hidden || ya - (V.antes || 0) < 30) return; const dt = Math.min(0.1, (ya - (V.antes || ya)) / 1000); V.antes = ya; if (V.dedo === null) V.gira += dt * 0.55;
    V.g.rotation.y = V.gira; V.k.ruedas.forEach(r => r.rotation.x += dt * 2.5); V.k.guia.forEach(r => r.rotation.y = Math.sin(ya / 900) * 0.35); V.g.position.y = Math.abs(Math.sin(ya / 90)) * 0.008;
    const w = Math.round(Math.min(720, V.lz.clientWidth * Math.min(2, devicePixelRatio || 1))), h = Math.round(w / 1.35); if (!w) return; if (V.lz.width !== w) { V.lz.width = w; V.lz.height = h; } const r = Carta.dibujante(); r.setPixelRatio(1); r.setSize(w, h, false); r.render(V.E, V.cam); const x = V.lz.getContext('2d'); x.clearRect(0, 0, w, h); x.drawImage(r.domElement, 0, 0, w, h);
  }
  function pintarG() {
    const V = vista, l = costo(prueba), n = l.reduce((a, x) => a + x[1], 0), ya = JSON.stringify(prueba) === JSON.stringify(puesto()); hoja.querySelector('.monedas').textContent = `$${bolsa.monedas}`;
    V.info.textContent = n ? `Te falta: ${l.map(x => x[2]).join(', ')}.` : ya ? `Así anda el kart de ${nombreDe(Juego.s)}.` : 'Todo esto ya es tuyo.'; V.listo.textContent = n ? `Comprar y poner $${n}` : ya ? 'Puesto' : 'Ponérselo'; V.listo.disabled = ya;
    const arriba = V.cajon.scrollTop; V.cajon.replaceChildren(); const fila = (t, ops) => { el('h2', '', t, V.cajon); const f = el('div', 'opciones', '', V.cajon); for (const [k, v, nombre, precio, tuyo, fondo] of ops) { const b = el('button', '', '', f); if (fondo) { const m = el('i', '', '', b); m.style.background = fondo; } el('b', '', nombre, b); el('small', '', tuyo ? (precio ? 'tuyo' : 'gratis') : `$${precio}`, b); b.setAttribute('aria-pressed', prueba[k] === v); b.onclick = () => { if (prueba[k] === v) return; prueba = { ...prueba, [k]: v }; sonar('mimo'); armarK(); pintarG(); }; } };
    const suyo = Magia.elemento(Juego.s).colores; fila('Modelo', NOMBRES.map((x, i) => ['m', i, x, i === deFabrica(Juego.s) ? 0 : PRECIO, i === deFabrica(Juego.s) || mio('m' + i)]));
    fila('Pintura', Object.entries(PINTURAS).map(([id, [x, p, a, b, mat]]) => ['p', id, x, p, !p || mio('p' + id), `linear-gradient(135deg,${mat ? '#fff -10%,' : ''}${a || suyo[0]} ${mat ? '35%' : '55%'},${b || suyo[1] || suyo[0]} ${mat ? '90%' : '56%'})`])); fila('Rines', Object.entries(RINES).map(([id, [x, p]]) => ['r', id, x, p, !p || mio('r' + id)])); V.cajon.scrollTop = arriba;
  }
  function pagarlo() {
    const l = costo(prueba), n = l.reduce((a, x) => a + x[1], 0); if (bolsa.monedas < n) { sonar('no'); vista.info.textContent = `Te faltan ${n - bolsa.monedas} monedas.`; return; }
    if (n) { bolsa.monedas -= n; bolsa.garage = [...new Set([...(bolsa.garage || []), ...l.map(x => x[0])])]; guardarBolsa(); } Juego.s.kart = { ...prueba }; Juego.guardar(); sonar('nace'); pintarG();
  }
  function cerrarG() { if (!hoja) return; const V = vista; vista = null; hoja.remove(); hoja = null; suelta(V.k.g); suelta(V.m.grupo); suelta(V.piso); lcd(); }
  $('kgarage').onclick = abrir; addEventListener('keydown', e => { if (e.key === 'Escape') cerrarG(); });
  return { abrir, cerrar: cerrarG };
})();
