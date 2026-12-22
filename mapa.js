// Exploración: un mapa por casillas con monedas, huevos, sorpresas y criaturas salvajes
const LADO = 9, PASOS = 40, COSTO = 20;
let enPausa = null; // el mapa mientras hay una pelea
const azarEntero = n => Math.floor(Math.random() * n);

function crearTerreno() {
  const suelo = new THREE.Group(), libre = [];
  for (let z = 0; z < LADO; z++) for (let x = 0; x < LADO; x++) {
    const inicio = x === 4 && z === 4, r = Math.random();
    const tipo = inicio ? 0 : r < 0.09 ? 1 : r < 0.15 ? 2 : r < 0.2 ? 3 : 0; // árbol, roca, agua
    libre[z * LADO + x] = tipo === 0;
    poner(suelo, new THREE.BoxGeometry(1, 0.2, 1), tipo === 3 ? '#5bb7e8' : (x + z) % 2 ? '#a8c878' : '#9bbd6d', x - 4, tipo === 3 ? -0.16 : -0.1, z - 4);
    if (tipo === 1) { poner(suelo, new THREE.CylinderGeometry(0.1, 0.13, 0.35, 6), '#8a5a2b', x - 4, 0.17, z - 4); poner(suelo, new THREE.ConeGeometry(0.42, 0.75, 7), '#3f8f52', x - 4, 0.7, z - 4); }
    if (tipo === 2) poner(suelo, new THREE.IcosahedronGeometry(0.34, 0), '#a9a6b8', x - 4, 0.15, z - 4);
    if (tipo === 0 && Math.random() < 0.12) poner(suelo, new THREE.IcosahedronGeometry(0.07, 0), ['#ff8ab0', '#fff27a', '#ffffff'][azarEntero(3)], x - 4 + 0.3, 0.06, z - 4 - 0.25);
  }
  // casillas a las que sí se puede llegar
  const vistas = new Set([40]), cola = [40];
  while (cola.length) {
    const i = cola.shift(), x = i % LADO, z = Math.floor(i / LADO);
    for (const [a, b] of [[x + 1, z], [x - 1, z], [x, z + 1], [x, z - 1]]) {
      const j = b * LADO + a;
      if (a >= 0 && a < LADO && b >= 0 && b < LADO && libre[j] && !vistas.has(j)) { vistas.add(j); cola.push(j); }
    }
  }
  return { suelo, libre, alcanzables: [...vistas].filter(i => i !== 40) };
}

function crearCosa(tipo) {
  const g = new THREE.Group();
  if (tipo === 'moneda') { poner(g, new THREE.CylinderGeometry(0.22, 0.22, 0.07, 12), '#ffcc22', 0, 0.35, 0).rotation.x = Math.PI / 2; }
  if (tipo === 'sorpresa') { poner(g, new THREE.BoxGeometry(0.34, 0.34, 0.34), '#e0457b', 0, 0.3, 0); poner(g, new THREE.BoxGeometry(0.37, 0.07, 0.37), '#ffe03d', 0, 0.3, 0); }
  if (tipo === 'huevo') { const h = Criaturas.huevo({ piel: ['#7ad1ff', '#ff9bd2', '#9dff7a', '#ffc04d'][azarEntero(4)] }); h.scale.setScalar(0.35); g.add(h); }
  return g;
}

function empezarMapa() {
  Juego.avanzar(); const s = Juego.s;
  const no = !s.nacida || s.muerta ? 'Necesitas una criatura viva.' : s.durmiendo ? 'Shh, está durmiendo.' : s.enfermo ? 'Se siente mal. Cúralo primero.' : s.n.energia < COSTO ? `Necesita energía para salir (${COSTO}).` : null;
  if (no) { decir(no); sonar('no'); return lcd(); }
  Juego.cansar(COSTO); window.evento?.('explorar'); irA(null); cerrar(); accion = null;
  const t0 = crearTerreno(), m = Criaturas.crear(s.semilla, s.tipo, s.genes); vestir(m, s); m.grupo.scale.multiplyScalar(0.48);
  mapa = { ...t0, m, x: 4, z: 4, px: 0, pz: 0, pasos: PASOS, cosas: new Map(), monedas: 0, espera: 0, encuentro: null, aviso: 'Usa la palanca.', hasta: 0 };
  escena.add(mapa.suelo, m.grupo);
  const lugares = [...mapa.alcanzables].sort(() => Math.random() - 0.5);
  const lista = ['moneda', 'moneda', 'moneda', 'sorpresa', 'salvaje', 'salvaje', Math.random() < 0.6 ? 'huevo' : 'moneda'];
  for (const tipo of lista) {
    const i = lugares.pop(); if (i === undefined) break;
    const cosa = { tipo };
    if (tipo === 'salvaje') {
      cosa.datos = salvaje(); const w = Criaturas.crear(cosa.datos.semilla, null); vestir(w, cosa.datos); w.grupo.scale.multiplyScalar(0.42);
      cosa.o = w.grupo; cosa.nombre = w.nombre;
    } else cosa.o = crearCosa(tipo);
    cosa.o.position.set(i % LADO - 4, 0, Math.floor(i / LADO) - 4); escena.add(cosa.o); mapa.cosas.set(i, cosa);
  }
  mostrarMapa(true);
}
function mostrarMapa(si) {
  document.body.classList.toggle('peleando', si); document.body.classList.toggle('explorando', si);
  $('mando').hidden = !si; $('volver').hidden = !si; $('encuentro').hidden = !(si && mapa.encuentro);
  $('btns').style.visibility = si ? 'hidden' : '';
  if (!si) { camara.position.set(0, 2.1, 6.4); camara.lookAt(0, 1, 0); }
}
function ocultarEscena(si) { mapa.suelo.visible = mapa.m.grupo.visible = !si; mapa.cosas.forEach(c => c.o.visible = !si); }
function salirMapa() {
  if (!mapa) return;
  const n = mapa.monedas;
  soltar(mapa.suelo); soltar(mapa.m.grupo); mapa.cosas.forEach(c => soltar(c.o));
  mostrarMapa(false); mapa = null; cambiar();
  decir(`De vuelta en casa. Traes ${n} monedas.`); lcd();
}
const avisar = texto => { mapa.aviso = texto; mapa.hasta = t + 3; };

function pisar(i) {
  const c = mapa.cosas.get(i);
  if (!c) return;
  if (c.tipo === 'salvaje') { mapa.encuentro = i; $('encuentro').hidden = false; sonar('no'); return avisar(`¡${c.nombre} salvaje apareció!`); }
  soltar(c.o); mapa.cosas.delete(i); sonar('nace');
  explotar(mapa.px, 0.6, mapa.pz, ['#fff27a', '#ffffff'], 10, 2);
  if (c.tipo === 'huevo') {
    const semilla = crypto.getRandomValues(new Uint32Array(1))[0], donde = Juego.hallar({ semilla }, false);
    return avisar(donde ? `¡Un huevo! Se fue a la ${donde}.` : 'No cabe otro huevo.');
  }
  let n = 3 + azarEntero(6);
  if (c.tipo === 'sorpresa') {
    const faltan = ARTICULOS.filter(a => a[2] && !bolsa.comprados.includes(a[0]));
    if (faltan.length && Math.random() < 0.3) { const a = faltan[azarEntero(faltan.length)]; bolsa.comprados.push(a[0]); guardarBolsa(); return avisar(`¡Accesorio raro: ${a[1]}! Está en la tienda.`); }
    n = 10 + azarEntero(11);
  }
  bolsa.monedas += n; mapa.monedas += n; guardarBolsa(); avisar(`¡${n} monedas!`);
}

function cuadroMapa() {
  const M = mapa, dt = 1 / 60, g = M.m.grupo;
  const dx = palanca.x || (teclas.ArrowRight ? 1 : teclas.ArrowLeft ? -1 : 0), dz = dx ? 0 : palanca.y || (teclas.ArrowDown ? 1 : teclas.ArrowUp ? -1 : 0);
  M.espera -= dt;
  const llego = Math.abs(M.px - (M.x - 4)) + Math.abs(M.pz - (M.z - 4)) < 0.02;
  if (llego && M.espera <= 0 && M.encuentro === null && M.pasos > 0 && (dx || dz)) {
    const x = M.x + dx, z = M.z + dz;
    g.rotation.y = Math.atan2(dx, dz);
    if (x >= 0 && x < LADO && z >= 0 && z < LADO && M.libre[z * LADO + x]) { M.x = x; M.z = z; M.pasos--; M.anda = true; nota(200, 260, 0.03); }
    M.espera = 0.18;
  }
  const paso = v => Math.sign(v) * Math.min(Math.abs(v), 4.5 * dt);
  M.px += paso(M.x - 4 - M.px); M.pz += paso(M.z - 4 - M.pz);
  if (M.anda && Math.abs(M.px - (M.x - 4)) + Math.abs(M.pz - (M.z - 4)) < 0.02) { M.anda = false; pisar(M.z * LADO + M.x); }
  if (!mapa) return;
  g.position.set(M.px, M.anda ? Math.abs(Math.sin(t * 14)) * 0.14 : 0, M.pz);
  M.cosas.forEach(c => { if (c.tipo === 'salvaje') c.o.position.y = Math.abs(Math.sin(t * 3 + c.o.position.x)) * 0.1; else c.o.rotation.y = t * 2; });
  camara.position.set(M.px, 4.6, M.pz + 4.4); camara.lookAt(M.px, 0.2, M.pz);
  moverChispas(dt);
  $('info').textContent = t < M.hasta ? M.aviso : M.pasos ? `Pasos ${M.pasos} · Monedas ${M.monedas}` : 'Se cansó. Vuelve a casa.';
}

$('explorar').onclick = empezarMapa;
$('regresar').onclick = salirMapa;
$('huir').onclick = () => {
  const c = mapa.cosas.get(mapa.encuentro); soltar(c.o); mapa.cosas.delete(mapa.encuentro);
  mapa.encuentro = null; $('encuentro').hidden = true; avisar('Escapaste.'); sonar('mimo');
};
$('retar2').onclick = () => {
  const M = mapa, c = M.cosas.get(M.encuentro), datos = c.datos;
  soltar(c.o); M.cosas.delete(M.encuentro); M.encuentro = null;
  mostrarMapa(false); ocultarEscena(true); enPausa = M; mapa = null;
  camara.position.set(0, 2.1, 6.4); camara.lookAt(0, 1, 0);
  empezarLucha(Juego.s, datos);
  lucha.alTerminar = gane => {
    if (!gane) return 'Se escapó.';
    const { salvaje: _, id: __, ...limpio } = datos;
    return Juego.hallar({ ...limpio, nacida: true, edad: 150, tipo: lucha.p[1].m.tipoId }, true) ? '¡Atrapado! Está en la Caja.' : 'La Caja está llena.';
  };
  lucha_despues = () => { mapa = enPausa; enPausa = null; ocultarEscena(false); mostrarMapa(true); };
};
