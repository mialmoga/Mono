// Exploración: cuatro mundos por casillas, con niebla, monedas, regalos, huevos, salvajes y un cofre escondido
const { LADO } = Mundo, PASOS = 40, COSTO = 20, CENTRO = 5 * LADO + 5;
let enPausa = null; // el mapa mientras hay una pelea
const azarEntero = n => Math.floor(Math.random() * n), revuelve = l => l.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]);

function crearCosa(tipo, D) {
  const g = new THREE.Group(), G = Mundo.G, pon = (geo, c, p, s, r, padre = g) => { const m = poner(padre, geo, c, ...p); Array.isArray(s) ? m.scale.set(...s) : m.scale.setScalar(s); if (r) m.rotation.set(...r); return m; };
  const metal = m => { Brillos.hacerDe(m, 'metal'); return m; };
  if (tipo === 'moneda') { const c = new THREE.Group(); c.position.y = 0.36; g.add(c); pon(new THREE.CylinderGeometry(0.21, 0.21, 0.06, 18), '#ffc21a', [0, 0, 0], 1, [Math.PI / 2, 0, 0], c); pon(new THREE.TorusGeometry(0.2, 0.034, 6, 20), '#ffe06a', [0, 0, 0], 1, null, c); for (const z of [0.035, -0.035]) pon(G.cristal, '#fff0a0', [0, 0, z], [0.075, 0.1, 0.02], null, c); g.userData.gira = c; }
  if (tipo === 'sorpresa') {
    const c = ['#e0457b', '#4d8df0', '#8a5cf0', '#2fae7a'][azarEntero(4)], tapa = new THREE.Group(); tapa.position.y = 0.32; g.add(tapa);
    pon(G.caja, c, [0, 0.17, 0], [0.36, 0.3, 0.36]); pon(G.caja, '#ffe03d', [0, 0.17, 0], [0.09, 0.305, 0.37]); pon(G.caja, '#ffe03d', [0, 0.17, 0], [0.37, 0.305, 0.09]);
    pon(G.caja, c, [0, 0.03, 0], [0.42, 0.09, 0.42], null, tapa); pon(G.caja, '#ffe03d', [0, 0.032, 0], [0.095, 0.095, 0.43], null, tapa); pon(G.caja, '#ffe03d', [0, 0.032, 0], [0.43, 0.095, 0.095], null, tapa);
    for (const s of [-1, 1]) pon(new THREE.TorusGeometry(0.065, 0.024, 5, 10), '#ffe03d', [s * 0.065, 0.12, 0], 1, [0, 0, s * 0.5], tapa); g.userData.tapa = tapa;
  }
  if (tipo === 'huevo') { const h = Criaturas.huevo({ piel: ['#7ad1ff', '#ff9bd2', '#9dff7a', '#ffc04d'][azarEntero(4)] }); h.scale.setScalar(0.34); g.add(h); }
  if (tipo === 'cofre') {
    const tapa = new THREE.Group(); tapa.position.set(0, 0.26, -0.17); g.add(tapa);
    const madera = m => { Brillos.hacerDe(m, 'madera'); return m; };
    madera(pon(G.caja, '#8a5a3b', [0, 0.13, 0], [0.54, 0.26, 0.36])); for (const x of [-0.2, 0.2]) metal(pon(G.caja, '#ffc21a', [x, 0.13, 0], [0.06, 0.27, 0.375])); pon(G.caja, '#ffd84a', [0, 0.25, 0], [0.46, 0.03, 0.28]);
    const c = new THREE.CylinderGeometry(0.18, 0.18, 0.54, 12, 1, false, 0, Math.PI); madera(pon(c, '#a8714a', [0, 0, 0.17], [1, 1, 1], [0, 0, Math.PI / 2], tapa)); for (const x of [-0.2, 0.2]) metal(pon(new THREE.CylinderGeometry(0.19, 0.19, 0.06, 12, 1, false, 0, Math.PI), '#ffc21a', [x, 0, 0.17], 1, [0, 0, Math.PI / 2], tapa)); metal(pon(G.caja, '#ffdb57', [0, 0, 0.36], [0.1, 0.13, 0.04], null, tapa)); g.userData.tapa = tapa;
  }
  if (tipo === 'arbusto') { const c = { bosque: ['#4f9f4a', '#68bb58'], playa: ['#8aa84a', '#a7c25c'], cueva: ['#7a4fc0', '#a070e8'], nieve: ['#dfeefa', '#ffffff'] }[D]; [[0, 0.2, 0, 0.27, 0], [0.22, 0.15, 0.05, 0.2, 1], [-0.22, 0.16, 0.03, 0.2, 1], [0.05, 0.16, 0.2, 0.18, 1]].forEach(([x, y, z, r, i]) => pon(G.bola, c[i], [x, y, z], r)); }
  if (tipo === 'tunel') { // un tronco hueco; en la cueva y la nieve, una madriguera de piedra o de hielo
    const c = { bosque: ['#8a5a35', '#d9a86c'], playa: ['#a9825a', '#e2c79a'], cueva: ['#5d4c78', '#8672a6'], nieve: ['#9ccfe8', '#e6f8ff'] }[D];
    pon(new THREE.CylinderGeometry(0.33, 0.36, 0.5, 10, 1, true), c[0], [0, 0.25, 0], 1).material.side = THREE.DoubleSide; pon(new THREE.TorusGeometry(0.33, 0.045, 5, 12), c[1], [0, 0.5, 0], 1, [Math.PI / 2, 0, 0]);
    const n = new THREE.Mesh(new THREE.CircleGeometry(0.33, 12), new THREE.MeshBasicMaterial({ color: 0x120c18 })); n.rotation.x = -Math.PI / 2; n.position.y = 0.4; g.add(n); pon(G.bola, c[1], [0.33, 0.1, 0.12], 0.1);
  }
  return g;
}
const signo = new THREE.Group(); // el ! de los salvajes
for (const [c, k, z] of [[0x2a1420, 1.5, 0], [0xffe03d, 1, 0.03]]) { const m = new THREE.MeshBasicMaterial({ color: c, transparent: true }); const a = new THREE.Mesh(new THREE.BoxGeometry(0.07 * k, 0.2 + 0.05 * k, 0.02), m), b = new THREE.Mesh(new THREE.BoxGeometry(0.07 * k, 0.045 + 0.03 * k, 0.02), m); a.position.set(0, 0.2, z); b.position.set(0, 0, z); a.renderOrder = b.renderOrder = 950 + z; signo.add(a, b); }

// un salvaje; casi siempre del elemento del lugar
function salvajeDe(D) { let e = salvaje(); if (Math.random() < 0.7) for (let i = 0; i < 40 && !D.elementos.includes(Magia.elemento(e).id); i++) e = salvaje(); return e; }
function ponerSalvaje(M, i, visible) {
  const datos = salvajeDe(M.mundo.D), m = Criaturas.crear(datos.semilla, null); vestir(m, datos); m.grupo.scale.multiplyScalar(0.42);
  const [x, z] = M.mundo.casilla(i), c = { tipo: 'salvaje', datos, m, nombre: m.nombre, o: m.grupo, x, z, px: x, pz: z, gira: Math.random() * 6, fase: 0, brio: 0, mueve: 1 + Math.random() * 3, brota: visible ? 1 : 0, sorprende: 0 };
  escena.add(m.grupo); M.cosas.set(i, c); return c;
}

function empezarMapa(lugar) {
  Juego.avanzar(); const s = Juego.s;
  const no = !s.nacida || s.muerta ? 'Necesitas una criatura viva.' : s.durmiendo ? 'Está dormido. Tócalo dos veces para despertarlo.' : s.enfermo ? 'Se siente mal. Cúralo primero.' : s.n.energia < COSTO ? `Necesita energía para salir (${COSTO}).` : null;
  if (no) { decir(no); sonar('no'); return lcd(); }
  Juego.cansar(COSTO); window.evento?.('explorar'); irA(null); cerrar(); accion = null;
  const ids = Object.keys(Mundo.LUGARES), id = ids.includes(lugar) ? lugar : revuelve(ids.filter(x => x !== empezarMapa.antes))[0]; empezarMapa.antes = id; if (id === 'playa') window.Visita?.recuerda(3); // no se repite dos veces seguidas
  const mundo = Mundo.crear(id, $('lcd').dataset.hora), m = Criaturas.crear(s.semilla, s.tipo, s.genes); vestir(m, s); m.grupo.scale.multiplyScalar(0.48);
  mapa = { mundo, libre: mundo.libre, m, e: s, x: 5, z: 5, px: 0, pz: 0, cx: 0, cz: 0, gira: 0, mira: 0, fase: 0, brio: 0, pasos: PASOS, cosas: new Map(), monedas: 0, espera: 0, encuentro: null, animos: [], tunel: null, antes: t, aviso: `${mundo.D.nombre}. Hay un cofre enterrado…`, hasta: t + 3.5 };
  escena.add(mundo.g, m.grupo, signo); signo.visible = false; mundo.g.updateMatrixWorld(true);
  // reparto: el cofre lejos, los demás donde caigan
  const lugares = revuelve([...mundo.alcanzables].filter(i => mundo.lejos.get(i) > 1)), lejos = lugares.filter(i => mundo.lejos.get(i) >= 5 && mundo.lejos.get(i) <= 13), saca = i => { lugares.splice(lugares.indexOf(i), 1); return i; };
  const tesoro = saca(lejos[0] ?? lugares[0]); mapa.tesoro = tesoro; mapa.calor = Mundo.distancias(mundo.libre, tesoro);
  const [tx, tz] = mundo.casilla(tesoro); mundo.u.uTesoro.value.set(tx, tz, 0);
  const sueltos = lugares.filter(i => { const [x, z] = mundo.casilla(i); return Math.max(Math.abs(x - tx), Math.abs(z - tz)) > 1; }), tunel = [sueltos.find(i => mundo.lejos.get(i) <= 4), [...sueltos].sort((a, b) => mundo.lejos.get(b) - mundo.lejos.get(a))[0]];
  if (tunel[0] !== undefined && tunel[1] !== undefined && tunel[0] !== tunel[1]) tunel.forEach((i, k) => { saca(i); mapa.cosas.set(i, { tipo: 'tunel', a: tunel[1 - k], o: crearCosa('tunel', id), brota: 0 }); });
  const lista = ['salvaje', 'salvaje', 'moneda', 'moneda', 'moneda', 'moneda', 'sorpresa', 'arbusto', 'arbusto', 'arbusto', Math.random() < 0.6 ? 'huevo' : 'moneda'];
  for (const tipo of lista) { const i = lugares.pop(); if (i === undefined) break; if (tipo === 'salvaje') ponerSalvaje(mapa, i); else mapa.cosas.set(i, { tipo, o: crearCosa(tipo, id), brota: 0 }); }
  mapa.cosas.forEach((c, i) => { if (c.tipo === 'salvaje') return; const [x, z] = mundo.casilla(i); c.o.position.set(x, 0, z); escena.add(c.o); });
  huellas(mapa);
  mundo.descubrir(5, 5, 1.9); mostrarMapa(true); moverCamara(mapa, 1);
}
// rastro que termina donde anda un salvaje
function huellas(M) {
  const h = [...M.cosas].find(([, c]) => c.tipo === 'salvaje'); if (!h) return;
  const d = Mundo.distancias(M.libre, h[0]); let i = [...d].filter(([k, v]) => v === 5 || v === 4).map(v => v[0]).sort((a, b) => M.mundo.lejos.get(a) - M.mundo.lejos.get(b))[0]; if (i === undefined) return;
  const g = new THREE.Group(), geo = new THREE.CircleGeometry(0.06, 7).rotateX(-Math.PI / 2), mat = new THREE.MeshBasicMaterial({ color: M.mundo.id === 'nieve' ? 0x7fa3c4 : M.mundo.id === 'cueva' ? 0x2e2242 : 0x5b4a2e, transparent: true, opacity: 0.55, depthWrite: false }); M.rastro = [];
  while (d.get(i) > 0) { const s = Mundo.vecinas(i).find(k => d.get(k) === d.get(i) - 1), [x, z] = M.mundo.casilla(i), [a, b] = M.mundo.casilla(s), dx = a - x, dz = b - z;
    for (let k = 0; k < 4; k++) { const u = k / 4, l = k % 2 ? 0.1 : -0.1, p = new THREE.Mesh(geo, mat); p.position.set(x + dx * u - dz * l, 0.015, z + dz * u + dx * l); p.scale.set(dx ? 1.35 : 0.9, 1, dx ? 0.9 : 1.35); p.visible = false; g.add(p); M.rastro.push([p, i]); } i = s; }
  M.mundo.g.add(g);
}
function mostrarMapa(si) {
  document.body.classList.toggle('peleando', si); document.body.classList.toggle('explorando', si);
  $('mando').hidden = !si; $('volver').hidden = !si; $('encuentro').hidden = !(si && mapa.encuentro !== null);
  $('btns').style.visibility = si ? 'hidden' : ''; suelo.visible = !si;
  if (!si) { camara.position.set(0, 2.1, 6.4); camara.lookAt(0, 1, 0); }
}
function ocultarEscena(si) { mapa.mundo.g.visible = mapa.m.grupo.visible = !si; mapa.cosas.forEach(c => c.o.visible = !si); if (si) signo.visible = false; }
function salirMapa() {
  if (!mapa) return;
  const n = mapa.monedas;
  mapa.mundo.soltar(); soltar(mapa.m.grupo); mapa.cosas.forEach(c => soltar(c.o)); mapa.animos.forEach(a => a.o && soltar(a.o)); escena.remove(signo);
  limpiarEfectos(); mostrarMapa(false); mapa = null; cambiar();
  decir(`De vuelta en casa. Traes ${n} monedas.`); lcd();
}
const avisar = (texto, dura = 3) => { mapa.aviso = texto; mapa.hasta = t + dura; };
const ganar = n => { bolsa.monedas += n; mapa.monedas += n; guardarBolsa(); };
function accesorioRaro(p) { const faltan = ARTICULOS.filter(a => a[2] && !bolsa.comprados.includes(a[0])); if (!faltan.length || Math.random() >= p) return null; const a = faltan[azarEntero(faltan.length)]; bolsa.comprados.push(a[0]); guardarBolsa(); return a[1]; }
// una animación corta: f recibe de 0 a 1; al final se va el objeto
const animar = (dura, f, o) => mapa.animos.push({ t0: t, dura, f, o });
function abrirTapa(o, alto) { let ya = false; animar(1.5, k => { const a = Math.min(1, k * 4); o.userData.tapa.rotation.x = -a * 1.9; o.userData.tapa.position.y = alto + Math.sin(a * Math.PI) * 0.12; if (!ya && k > 0.12) { ya = true; explotar(o.position.x, 0.5, o.position.z, ['#fff27a', '#ffc21a', '#ffffff', '#ff8ab0'], 22, 3.4); } o.scale.setScalar(k > 0.8 ? Math.max(0.001, (1 - k) * 5) : 1); }, o); }

const TERMO = [[1, '¡Quema!'], [2, 'Muy caliente'], [4, 'Caliente'], [6, 'Tibio'], [9, 'Frío'], [99, 'Helado']];
const termo = M => M.tesoro === null ? '¡hallado!' : TERMO.find(([d]) => (M.calor.get(M.z * LADO + M.x) ?? 99) <= d)[1];

function pisar(i) {
  const M = mapa;
  if (i === M.tesoro) { // ¡el cofre!
    M.tesoro = null; M.mundo.u.uTesoro.value.z = 0; const o = crearCosa('cofre'); o.position.set(M.px, 0, M.pz + 0.46); escena.add(o); M.gira = 0; M.espera = 1.6; sonar('nace'); [523, 659, 784, 1047, 1319].forEach((f, k) => nota(f, f, 0.12, 0.35 + k * 0.1));
    explotar(M.px, 0.2, M.pz + 0.46, ['#8a6242', '#c9a26a'], 14, 2.4); let ya = false;
    animar(3, k => { o.position.y = -0.4 * (1 - Math.min(1, k * 7)); const a = Math.max(0, Math.min(1, (k - 0.16) * 7)); o.userData.tapa.rotation.x = -a * 1.8; if (a > 0.2 && !ya) { ya = true; for (let j = 0; j < 3; j++) explotar(o.position.x, 0.5 + j * 0.15, o.position.z, ['#fff27a', '#ffc21a', '#ffffff'], 14, 4 + j); } o.scale.setScalar(k > 0.9 ? Math.max(0.001, (1 - k) * 10) : 1); }, o);
    const n = 25 + azarEntero(16), raro = accesorioRaro(0.4); ganar(n); if (Math.random() < 0.15 && Combo.dar('tacopastor')) return avisar(`¡El cofre! ${n} monedas y ¡un Taco!`, 5); return avisar(raro ? `¡El cofre! ${n} monedas y: ${raro}.` : `¡El cofre! ${n} monedas.`, 5);
  }
  const c = M.cosas.get(i);
  if (!c) return;
  if (c.tipo === 'salvaje') { M.encuentro = i; $('encuentro').hidden = false; sonar('no'); return avisar(`¡${c.nombre} salvaje apareció!`); }
  if (c.tipo === 'tunel') { M.tunel = { a: c.a, t0: t, ya: false }; nota(500, 120, 0.25); return; }
  M.cosas.delete(i);
  if (c.tipo === 'arbusto') {
    const o = c.o, col = { bosque: ['#68bb58', '#4f9f4a'], playa: ['#a7c25c', '#8aa84a'], cueva: ['#a070e8', '#7a4fc0'], nieve: ['#ffffff', '#dfeefa'] }[M.mundo.id]; explotar(M.px, 0.4, M.pz, col, 16, 3); nota(300, 90, 0.15, 0, 'sawtooth');
    animar(0.45, k => { o.scale.set(1 + k * 0.5, Math.max(0.001, 1 - k), 1 + k * 0.5); }, o);
    const r = Math.random(); if (r < 0.25) { const w = ponerSalvaje(M, i, true); w.salta = t; M.encuentro = i; $('encuentro').hidden = false; sonar('no'); return avisar(`¡${w.nombre} estaba escondido!`); }
    if (r < 0.75) { const n = 2 + azarEntero(4); ganar(n); sonar('nace'); return avisar(`¡Había ${n} monedas!`); }
    return avisar('Solo era el viento.', 2);
  }
  sonar('nace');
  if (c.tipo === 'sorpresa') { c.o.position.z += 0.42; M.gira = 0; M.espera = 0.7; abrirTapa(c.o, 0.32); const raro = accesorioRaro(0.3); if (raro) return avisar(`¡Accesorio raro: ${raro}! Está en la tienda.`, 4); const n = 10 + azarEntero(11); ganar(n); return avisar(`¡Un regalo! ${n} monedas.`); }
  const o = c.o; animar(0.6, k => { o.position.y = k * 1.3; o.rotation.y = k * 14; o.scale.setScalar(Math.max(0.001, 1 - k * k)); }, o); explotar(M.px, 0.6, M.pz, ['#fff27a', '#ffffff'], 10, 2);
  if (c.tipo === 'huevo') {
    const semilla = crypto.getRandomValues(new Uint32Array(1))[0], donde = Juego.hallar({ semilla }, false);
    return avisar(donde ? `¡Un huevo! Se fue a la ${donde}.` : 'No cabe otro huevo.');
  }
  const n = 3 + azarEntero(6); ganar(n); avisar(`¡${n} monedas!`);
}

function moverCamara(M, k) { M.cx += (M.px - M.cx) * k; M.cz += (M.pz - M.cz) * k; camara.position.set(M.cx, 4.5, M.cz + 4.9); camara.lookAt(M.cx, 0.25, M.cz - 0.1); }
const girar = (de, a, k) => de + Math.atan2(Math.sin(a - de), Math.cos(a - de)) * k;

function cuadroMapa() {
  const M = mapa, W = M.mundo, dt = Math.min(0.05, Math.max(0, t - M.antes)); M.antes = t;
  const dx = palanca.x || (teclas.ArrowRight ? 1 : teclas.ArrowLeft ? -1 : 0), dz = dx ? 0 : palanca.y || (teclas.ArrowDown ? 1 : teclas.ArrowUp ? -1 : 0);
  M.espera -= dt;
  const deLado = g => Math.atan2(Math.sin(g), Math.cos(g) + 0.75), falta = () => Math.abs(M.px - (M.x - 5)) + Math.abs(M.pz - (M.z - 5)), radio = esVolador(M.e) ? 2.3 : 1.6; // volando se ve más lejos
  if (falta() < 0.02 && M.espera <= 0 && M.encuentro === null && !M.tunel && M.pasos > 0 && (dx || dz)) {
    const x = M.x + dx, z = M.z + dz; M.gira = Math.atan2(dx, dz);
    if (x >= 0 && x < LADO && z >= 0 && z < LADO && M.libre[z * LADO + x]) {
      const era = M.calor.get(M.z * LADO + M.x) ?? 99; M.x = x; M.z = z; M.pasos--; M.anda = true; W.descubrir(x, z, radio);
      const es = M.calor.get(z * LADO + x) ?? 99; nota(M.tesoro === null ? 200 : Math.max(150, 420 - es * 26), M.tesoro === null ? 260 : es < era ? 520 - es * 26 : 140, 0.04); // sube si te acercas al cofre
    } else M.espera = 0.18;
  }
  const paso = v => Math.sign(v) * Math.min(Math.abs(v), 3.7 * dt);
  M.px += paso(M.x - 5 - M.px); M.pz += paso(M.z - 5 - M.pz);
  M.brio += ((M.anda ? 1 : 0) - M.brio) * Math.min(1, dt * 10); if (M.anda) M.fase += dt * 3.7 * Math.PI;
  if (M.anda && falta() < 0.02) { M.anda = false; pisar(M.z * LADO + M.x); }
  if (!mapa) return;
  // el túnel: se mete por uno y sale por el otro
  let k = 1; if (M.tunel) { const d = t - M.tunel.t0; k = d < 0.35 ? 1 - d / 0.35 : Math.min(1, (d - 0.75) / 0.3); if (d > 0.35 && !M.tunel.ya) { M.tunel.ya = true; const [x, z] = W.casilla(M.tunel.a); M.x = x + 5; M.z = z + 5; M.px = x; M.pz = z; W.descubrir(M.x, M.z, radio + 0.4); } if (d > 0.7 && !M.tunel.sale) { M.tunel.sale = true; nota(150, 600, 0.25); } if (d > 1.1) { M.tunel = null; avisar('¡Salió por el otro lado!', 2); } }
  M.mira = girar(M.mira, M.encuentro === null ? M.gira : deLado(M.gira), Math.min(1, dt * 14));
  const pelea = M.encuentro !== null ? M.cosas.get(M.encuentro) : null, ax = pelea ? Math.sin(M.gira) * 0.3 : 0, az = pelea ? Math.cos(M.gira) * 0.3 : 0; // frente a frente, sin encimarse
  andarFuera(M.m, M.e, M.px - ax, M.pz - az, M.fase, M.brio, M.mira, Math.max(0.001, k)); const S = W.sombras; let n = 0; S.forEach(s => s.z = 0); S[n++].set(M.px - ax, M.pz - az, 0.27 * k);

  signo.visible = false;
  for (const [i, c] of [...M.cosas]) {
    const ve = W.visto[i] > 0.5; c.brota = Math.max(0, Math.min(1, c.brota + (ve ? dt * 3 : 0))); const b = c.brota, e = b * (1 + 0.9 * (1 - b) * b * 2), o = c.o; o.visible = b > 0.01;
    if (c.tipo === 'salvaje') {
      const dx = M.px - c.px, dz = M.pz - c.pz, cerca = Math.abs(dx) + Math.abs(dz) < 2.6, suyo = pelea === c;
      if (suyo) c.gira = deLado(M.gira + Math.PI); else if (cerca && b > 0.5) c.gira = Math.atan2(dx, dz);
      else if ((c.mueve -= dt) < 0) { c.mueve = 1.6 + Math.random() * 3; const l = Mundo.vecinas(i).filter(j => M.libre[j] && !M.cosas.has(j) && j !== M.z * LADO + M.x && j !== M.tesoro); if (l.length) { const j = l[azarEntero(l.length)], [x, z] = W.casilla(j); c.gira = Math.atan2(x - c.x, z - c.z); c.x = x; c.z = z; M.cosas.delete(i); M.cosas.set(j, c); } }
      const fx = c.x - c.px, fz = c.z - c.pz, va = Math.abs(fx) + Math.abs(fz) > 0.01, v = dt * 1.1; c.px += Math.sign(fx) * Math.min(Math.abs(fx), v); c.pz += Math.sign(fz) * Math.min(Math.abs(fz), v); c.fase += va ? v * Math.PI * 2 : 0; c.brio += ((va ? 1 : 0) - c.brio) * Math.min(1, dt * 8); c.ve = girar(c.ve ?? c.gira, c.gira, Math.min(1, dt * 8));
      const x = c.px + (suyo ? Math.sin(M.gira) * 0.38 : 0), z = c.pz + (suyo ? Math.cos(M.gira) * 0.38 : 0); andarFuera(c.m, c.datos, x, z, c.fase, c.brio, c.ve, Math.max(0.001, e)); if (c.salta) o.position.y += Math.max(0, Math.sin(Math.min(1, (t - c.salta) / 0.5) * Math.PI)) * 0.7;
      if (cerca && b > 0.9) { if (!c.vio) { c.vio = t; nota(700, 1100, 0.09); } signo.visible = true; signo.position.set(x, 0.92 + Math.max(0, 0.3 - (t - c.vio)) + Math.abs(Math.sin(t * 5)) * 0.05, z); signo.scale.setScalar(1.1); signo.quaternion.copy(camara.quaternion); if (t - c.vio < 0.3) o.position.y += Math.sin((t - c.vio) / 0.3 * Math.PI) * 0.25; } else if (!cerca) c.vio = 0;
      if (ve && n < 12) S[n++].set(x, z, 0.25 * e);
    } else {
      const [x, z] = W.casilla(i); o.scale.setScalar(Math.max(0.001, e)); if (ve && n < 12) S[n++].set(x, z, ({ tunel: 0.42, arbusto: 0.38, sorpresa: 0.28 }[c.tipo] || 0.2) * e);
      if (c.tipo === 'moneda') { o.userData.gira.rotation.y = t * 2.6 + x; o.position.y = Math.sin(t * 2.4 + z) * 0.05; }
      if (c.tipo === 'huevo') { const w = (t + x) % 2.6; o.rotation.z = w < 0.5 ? Math.sin(w * 38) * 0.12 : 0; }
      if (c.tipo === 'sorpresa') { const w = (t + z) % 2; o.position.y = w < 0.3 ? Math.sin(w / 0.3 * Math.PI) * 0.12 : 0; o.userData.tapa.rotation.z = w < 0.3 ? Math.sin(w * 40) * 0.08 : 0; }
      if (c.tipo === 'arbusto') { const w = (t * 0.9 + x * 1.7) % 2.4; o.rotation.z = w < 0.6 ? Math.sin(w * 45) * 0.1 * (1 - w / 0.6) : 0; o.scale.y *= w < 0.6 ? 1 + Math.sin(w * 30) * 0.06 : 1; }
    }
  }
  M.animos = M.animos.filter(a => { const k = Math.min(1, (t - a.t0) / a.dura); a.f(k); if (k < 1) return true; if (a.o) soltar(a.o); return false; });
  M.rastro?.forEach(([p, i]) => p.visible = W.visto[i] > 0.9);
  if (M.tesoro !== null) { const d = Math.hypot(M.px - W.u.uTesoro.value.x, M.pz - W.u.uTesoro.value.y); W.u.uTesoro.value.z = d < 1.9 ? 1 : 0; }
  W.u.uYo.value.set(M.x - 5, M.z - 5); W.u.uMarca.value = M.encuentro === null && M.pasos ? 1 : 0;
  moverCamara(M, Math.min(1, dt * 7)); W.cuadro(dt, M.cx, M.cz); moverChispas(dt);
  $('info').textContent = t < M.hasta ? M.aviso : M.pasos ? `Pasos ${M.pasos} · Monedas ${M.monedas} · Cofre: ${termo(M)}` : 'Se cansó. Vuelve a casa.';
}

$('explorar').onclick = () => empezarMapa();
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
  empezarLucha(Juego.s, datos); lucha.lugar = M.mundo.id;
  lucha.alTerminar = gane => {
    if (!gane) return 'Se escapó.';
    const { salvaje: _, id: __, ...limpio } = datos;
    return Juego.hallar({ ...limpio, nacida: true, edad: 150, tipo: lucha.p[1].m.tipoId }, true) ? '¡Atrapado! Está en la Caja.' : 'La Caja está llena.';
  };
  lucha_despues = () => { mapa = enPausa; enPausa = null; mapa.antes = t; mapa.hasta = 0; ocultarEscena(false); mostrarMapa(true); moverCamara(mapa, 1); };
};
