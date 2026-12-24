// Combo Taquero: un taco y una MoNo-Cola con menos de 10 minutos de diferencia y toda la guardería aguanta 3 días.
// No se venden: el taco lo suelta el Pulpo Taquero (o el cofre de Explorar) y la botella cruza volando en Avioncitos.
// juego.js es quien frena las necesidades, leyendo bolsa.combo.
window.Combo = (() => {
  const TAU_ = Math.PI * 2, DIAS = 3 * 864e5, JUNTOS = 10 * 6e4, TOPE = 3;
  // id, nombre, precio, comida, energía, ánimo, limpieza, empalaga, «es tuyo»
  const COSAS = { tacopastor: ['tacopastor', 'Taco', 0, 35, 0, 16, -4, 0, true], monocola: ['monocola', 'MoNo-Cola', 0, 5, 22, 16, 0, 0, true] };
  const puedeLlegar = id => cuantos(id) < TOPE && bolsa.comboDia?.[id] !== hoy(); // uno por día y hasta tres guardados
  function dar(id) { if (!puedeLlegar(id)) return false; bolsa.comboDia = { ...bolsa.comboDia, [id]: hoy() }; darCosa(id, 1); return true; }
  const queda = () => Math.max(0, Math.min(DIAS, (bolsa.combo || 0) - Date.now()));

  function modelo(id) {
    const g = new THREE.Group(), p = (geo, c, x, y, z) => poner(g, geo, c, x, y, z);
    if (id === 'tacopastor') { // tortilla doblada con su pastor, piña y cilantro
      const media = new THREE.Shape(); media.absarc(0, 0.1, 0.36, Math.PI, TAU_, false); media.closePath(); const tapa = new THREE.ExtrudeGeometry(media, { depth: 0.035, bevelEnabled: false, curveSegments: 18 });
      for (const s of [-1, 1]) { const m = p(tapa, s > 0 ? '#ffd27a' : '#f0b95a', 0, 0, s * 0.055 - 0.018); m.rotation.x = s * 0.2; }
      for (let i = 0; i < 7; i++) p(new THREE.IcosahedronGeometry(0.075, 0), i % 2 ? '#c8452a' : '#e2683a', -0.24 + i * 0.08, 0.1 + Math.sin(i / 6 * Math.PI) * 0.1, (i % 3 - 1) * 0.03);
      for (const x of [-0.13, 0.05, 0.19]) p(new THREE.BoxGeometry(0.08, 0.06, 0.06), '#ffe14d', x, 0.2 - Math.abs(x) * 0.25, 0.05); for (const x of [-0.18, -0.03, 0.12]) p(new THREE.IcosahedronGeometry(0.032, 0), '#4fae3f', x, 0.23 - Math.abs(x) * 0.25, -0.02);
    } else { // botella de vidrio con su corcholata
      const perfil = [[0, -0.36], [0.13, -0.36], [0.145, -0.3], [0.12, -0.14], [0.145, 0.02], [0.13, 0.12], [0.055, 0.26], [0.05, 0.36], [0, 0.36]].map(([x, y]) => new THREE.Vector2(x, y));
      p(new THREE.LatheGeometry(perfil, 18), '#5a2415', 0, 0, 0); p(new THREE.CylinderGeometry(0.139, 0.139, 0.13, 18, 1, true), '#e23a3a', 0, -0.06, 0); p(new THREE.CylinderGeometry(0.142, 0.142, 0.022, 18, 1, true), '#ffffff', 0, -0.06, 0);
      p(new THREE.CylinderGeometry(0.068, 0.075, 0.05, 12), '#e23a3a', 0, 0.385, 0); p(new THREE.BoxGeometry(0.018, 0.3, 0.01), '#ffffff', -0.075, -0.2, 0.115).rotation.z = 0.04; for (const [x, y] of [[0.03, 0.42], [-0.03, 0.47], [0.01, 0.53]]) p(new THREE.IcosahedronGeometry(0.018, 0), '#fff4d8', x, y, 0);
    }
    return g;
  }
  { const extra = window.despensaExtra, plato = window.platilloExtra; window.despensaExtra = () => [...Object.values(COSAS).filter(c => cuantos(c[0])), ...extra?.() || []]; window.platilloExtra = id => COSAS[id] ? modelo(id) : plato?.(id); }

  // Lo llama la despensa después de cada bocado
  function toma(id) {
    if (!COSAS[id]) return; const otro = id === 'monocola' ? 'tacopastor' : 'monocola', ya = Date.now();
    if (id === 'monocola') setTimeout(() => Aviones.ruge(35, 1.25), 1500);
    if (bolsa.comboVa?.id === otro && ya - bolsa.comboVa.t < JUNTOS && ya >= bolsa.comboVa.t) { Juego.avanzar(); delete bolsa.comboVa; bolsa.combo = ya + DIAS; bolsa.combos = (bolsa.combos || 0) + 1; guardarBolsa(); decir('¡Se viene, se viene…!'); lcd(); return setTimeout(fiesta, 1900); }
    bolsa.comboVa = { id, t: ya }; guardarBolsa(); decir(id === 'monocola' ? '¡Ahhh! Con un taco en menos de 10 minutos…' : '¡Con todo! Y una MoNo-Cola en menos de 10 minutos…'); avisoHasta = Date.now() + 6000; lcd();
  }
  // El eructo en coro de toda la guardería
  function fiesta() {
    const coro = Juego.todas.filter(e => e.nacida && !e.muerta).slice(0, 8), d = Object.assign(document.createElement('div'), { id: 'comboya' }), fila = document.createElement('div');
    coro.forEach((e, i) => { const r = retrato({ semilla: e.semilla, tipo: e.tipo, genes: e.genes, forma: e.forma, acc: e.acc }); r.style.animationDelay = i * 0.13 + 's'; fila.append(r); setTimeout(() => Aviones.ruge(45 + (e.semilla % 5) * 12, 0.75 + (e.semilla >>> 3) % 7 * 0.14), 350 + i * 150); });
    d.append(Object.assign(document.createElement('b'), { textContent: '¡COMBO TAQUERO!' }), fila, Object.assign(document.createElement('p'), { textContent: 'Toda la guardería aguanta 3 días con la panza contenta.' }));
    $('lcd').append(d); sonar('nace'); destello(); corazones(8); explotar(0, 1.4, 0.6, ['#e23a3a', '#ffe14d', '#4fae3f', '#ffffff'], 26, 4.5); setTimeout(() => d.remove(), 5200); d.onclick = () => d.remove();
    window.anotarDiario?.(Juego.s.id, 'Armó un Combo Taquero para toda la guardería.'); pintar();
  }
  // En Estado, cuánto le queda
  const linea = Object.assign(document.createElement('p'), { id: 'combo', hidden: true }); $('barras').after(linea);
  function pintar() { const q = queda(), h = Math.floor(q / 36e5), texto = q ? `Combo Taquero: ${h >= 24 ? `${Math.floor(h / 24)} d ${h % 24} h` : h ? `${h} h` : 'menos de 1 h'}. Las necesidades bajan más lento.` : ''; linea.hidden = !q; if (linea.textContent !== texto) linea.textContent = texto; }
  setInterval(pintar, 2000); pintar();
  return { dar, toma, puedeLlegar, queda, modelo, fiesta, COSAS };
})();
