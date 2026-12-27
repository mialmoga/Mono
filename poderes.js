// Power-ups de un solo uso y fondos para la casa
const PODERES = [['escudo', 'Escudo', 15, 'Recibe menos daño', 'pelea'], ['fuerza', 'Fuerza', 20, 'Pega más fuerte', 'pelea'],
  ['corazon', 'Corazón', 15, 'Más vida', 'pelea'], ['broquel', 'Escudo de hierro', 30, 'Aguanta 3 golpes y se rompe', 'pelea'], ['bazuca', 'Bazuca', 40, '3 cohetes por pelea', 'pelea'], ['turbo', 'Turbo', 15, 'Corre más en el laberinto', 'lab']]; // [id, nombre, precio, efecto, dónde]
const FONDOS = [['pradera', 'Pradera', 0, '#aec582'], ['playa', 'Playa', 30, '#f1d999'], ['bosque', 'Bosque', 30, '#5f9a55'],
  ['nieve', 'Nieve', 40, '#f2f7ff'], ['cuarto', 'Cuarto', 40, '#c98d5a'], ['espacio', 'Espacio', 60, '#8f8aa8'],
  ['azotea', 'Azotea', 70, '#d98a68'], ['cueva', 'Cueva', 80, '#6e5790']];
const nombrePoder = id => PODERES.find(p => p[0] === id)?.[1];
const tengo = id => bolsa.poderes?.[id] || 0;
function usarPoder(id) {
  if (!id || !tengo(id)) return '';
  bolsa.poderes[id]--; guardarBolsa();
  return id;
}
function llenarPoderes() {
  for (const sel of document.querySelectorAll('select.poder')) {
    const antes = sel.value;
    const donde = sel.dataset.para === 'red' ? { arcade: 'pelea', auto: 'pelea', laberinto: 'lab' }[$('forma').value] : sel.dataset.para;
    const l = PODERES.filter(p => p[4] === donde && tengo(p[0]));
    sel.replaceChildren(new Option('Sin power-up', ''), ...l.map(p => new Option(`${p[1]} (${tengo(p[0])})`, p[0])));
    if (l.some(p => p[0] === antes)) sel.value = antes;
    sel.hidden = !l.length;
  }
}
for (const id of ['arcade', 'laberinto', 'otrotel']) $(id).addEventListener('click', llenarPoderes);
$('forma').addEventListener('change', llenarPoderes);

// Seña visible de que alguien trae power-up
function marcarPoder(grupo, poder) {
  if (!poder || Pro.armar(grupo, poder)) return;
  const color = { escudo: '#7ad1ff', fuerza: '#ff5a2b', corazon: '#ff6f9f', turbo: '#ffe14d' }[poder];
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1.05, 1), poder === 'escudo' ? Brillos.burbuja(color, 0.16, 0.7) : new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.28, wireframe: true, depthWrite: false }));
  m.position.y = 0.85; grupo.add(m);
}

function ponerFondo() {
  const f = FONDOS.find(x => x[0] === bolsa.fondo) || FONDOS[0];
  $('lcd').dataset.fondo = f[0]; suelo.material.color.set(f[3]); suelo.userData.piso = { playa: 'arena', nieve: 'arena', espacio: 'tierra' }[f[0]] || 'pasto';
}
// Lo que la tienda ofrece además de accesorios
function extrasTienda() {
  const titulo = texto => Object.assign(document.createElement('p'), { textContent: texto });
  const rejilla = () => Object.assign(document.createElement('div'), { className: 'cromos' });
  const articulo = (nombre, detalle, puesto, alTocar) => {
    const b = document.createElement('button'); b.className = 'articulo'; b.setAttribute('aria-pressed', puesto);
    b.append(Object.assign(document.createElement('span'), { textContent: nombre }), Object.assign(document.createElement('small'), { textContent: detalle }));
    b.onclick = () => { alTocar(); pintarTienda(); lcd(); };
    return b;
  };
  const cobrar = precio => {
    if (bolsa.monedas < precio) { decir(`Te faltan ${precio - bolsa.monedas} monedas.`); sonar('no'); return false; }
    bolsa.monedas -= precio; sonar('nace'); return true;
  };
  const poderes = rejilla(), fondos = rejilla();
  const conDibujo = (id, b) => { if (Pro.ARMA[id]) b.prepend(miniatura(Pro.ARMA[id]())); return b; };
  for (const [id, nombre, precio, efecto] of PODERES) poderes.append(conDibujo(id, articulo(`${nombre} x${tengo(id)}`, `${efecto}. $${precio}`, false, () => {
    if (!cobrar(precio)) return;
    bolsa.poderes = { ...bolsa.poderes, [id]: Math.min(99, tengo(id) + 1) }; guardarBolsa(); decir(`Compraste ${nombre}. Elígelo antes de pelear.`);
  })));
  for (const [id, nombre, precio] of FONDOS) {
    const mio = !precio || bolsa.fondos?.includes(id), puesto = (bolsa.fondo || 'pradera') === id;
    const b = articulo(nombre, puesto ? 'Puesto' : mio ? 'Poner' : `$${precio}`, puesto, () => {
      if (!mio) { if (!cobrar(precio)) return; bolsa.fondos = [...(bolsa.fondos || []), id]; }
      bolsa.fondo = id; guardarBolsa(); ponerFondo();
    }); b.prepend(Escenario.mini(id)); fondos.append(b);
  }
  const tapices = rejilla(); // lo de atrás de la carcasa
  for (const [id, nombre, precio] of Tapices.LISTA) { const puesto = Tapices.puesto() === id, b = articulo(nombre, puesto ? 'Puesto' : Tapices.tiene(id) ? 'Poner' : `$${precio}`, puesto, () => { Tapices.poner(id); }); b.prepend(Tapices.mini(id)); tapices.append(b); }
  return [titulo('Power-ups (un solo uso)'), poderes, titulo('Fondos'), fondos, titulo('Tapices (atrás de la carcasa)'), tapices];
}
function restaurarExtras(b) {
  for (const [id] of PODERES) if (Number.isInteger(b.poderes?.[id]) && b.poderes[id] > 0) bolsa.poderes = { ...bolsa.poderes, [id]: Math.min(99, Math.max(tengo(id), b.poderes[id])) };
  bolsa.fondos = FONDOS.map(f => f[0]).filter(id => bolsa.fondos?.includes(id) || Array.isArray(b.fondos) && b.fondos.includes(id));
  if (FONDOS.some(f => f[0] === b.fondo)) bolsa.fondo = b.fondo;
  Tapices.restaurar(b);
  for (const [k, v] of Object.entries(b.total || {})) if (/^[a-z]+$/.test(k) && Number.isInteger(v) && v > 0) bolsa.total = { ...bolsa.total, [k]: Math.max(v, bolsa.total?.[k] || 0) };
  if (Array.isArray(b.medallas)) bolsa.medallas = [...new Set([...(bolsa.medallas || []), ...b.medallas.filter(x => typeof x === 'string')])];
  const ids = MUEBLES.map(m => m[0]);
  for (const id of ids) { const n = b.muebles?.[id]; if (Number.isInteger(n) && n > 0) bolsa.muebles = { ...bolsa.muebles, [id]: Math.min(14, Math.max(n, bolsa.muebles?.[id] || 0)) }; }
  if (!bolsa.casa?.length && Array.isArray(b.casa)) bolsa.casa = b.casa.filter(p => ids.includes(p?.id) && Number.isFinite(p.x) && Number.isFinite(p.z)).slice(0, 22);
  if (Number.isInteger(b.torneo)) bolsa.torneo = Math.max(bolsa.torneo || 0, Math.min(6, b.torneo));
  window.restaurarFinca?.(b);
  for (const [k, max] of [['acuario', 999], ['buceo', 99]]) for (const [id, n] of Object.entries(b[k] || {})) if (/^[a-z]+$/.test(id) && Number.isInteger(n) && n > 0) bolsa[k] = { ...bolsa[k], [id]: Math.min(max, Math.max(n, bolsa[k]?.[id] || 0)) };
  for (const k of ['perlas', 'peces', 'pulpo', 'carreras']) if (/^\d{4}-\d\d-\d\d$/.test(b[k]?.f) && !(bolsa[k]?.f >= b[k].f)) bolsa[k] = { ...b[k] };
  if (/^\d{4}-\d\d-\d\d$/.test(b.cofre) && !(bolsa.cofre >= b.cofre)) bolsa.cofre = b.cofre;
  if (Array.isArray(b.premios)) bolsa.premios = [...new Set([...(bolsa.premios || []), ...b.premios.filter(x => typeof x === 'string')])];
  // contadores del día, para que importar no reinicie los límites
  const fecha = x => typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x);
  if (fecha(b.regalo) && !(bolsa.regalo >= b.regalo)) bolsa.regalo = b.regalo;
  for (const k of ['recolecta', 'florero', 'pescas']) if (fecha(b[k]?.f) && Number.isInteger(b[k].n) && !(bolsa[k]?.f > b[k].f) && !(bolsa[k]?.f === b[k].f && bolsa[k].n >= b[k].n)) bolsa[k] = { f: b[k].f, n: b[k].n };
  if (fecha(b.favores?.f) && Array.isArray(b.favores.l)) bolsa.favores = { f: b.favores.f, l: b.favores.l.filter(x => typeof x === 'string') };
  if (fecha(b.dia?.f) && Array.isArray(b.dia.hechas) && typeof b.dia.prog === 'object' && b.dia.prog) bolsa.dia = { f: b.dia.f, hechas: b.dia.hechas.filter(x => typeof x === 'string'), prog: Object.fromEntries(Object.entries(b.dia.prog).filter(([, n]) => Number.isInteger(n))) };
  window.revisarPremios?.();
  ponerFondo();
}
ponerFondo();
