// El laberinto en 3D: práctica a solas y carreras entre dos
const COLORES = ['#ff5d8f', '#3d7bff'];
let alSalirJuego = null;
const textoSalir = $('salir').textContent;

function levantarMuros(L) {
  const g = new THREE.Group(), n = L.lado, m = (n - 1) / 2;
  poner(g, new THREE.BoxGeometry(n + 0.1, 0.2, n + 0.1), '#b9d68a', 0, -0.11, 0);
  const muro = (x, z, ancho, largo) => poner(g, new THREE.BoxGeometry(ancho, 0.3, largo), '#8a5a3b', x, 0.14, z);
  for (let c = 0; c < n * n; c++) {
    const x = c % n - m, z = Math.floor(c / n) - m;
    if (!L.abre[c][1]) muro(x + 0.5, z, 0.14, 1.14);
    if (!L.abre[c][2]) muro(x, z + 0.5, 1.14, 0.14);
    if (c % n === 0) muro(x - 0.5, z, 0.14, 1.14);
    if (c < n) muro(x, z - 0.5, 1.14, 0.14);
  }
  return g;
}
const lugar = (L, c) => [c % L.lado - (L.lado - 1) / 2, Math.floor(c / L.lado) - (L.lado - 1) / 2];

// corredores: [{ e, ruta, ritmo }]. ritmo: segundos por paso
function abrirLaberinto(L, corredores, fin) {
  irA(null); cerrar(); accion = null;
  const muros = levantarMuros(L); escena.add(muros);
  const meta = new THREE.Group(); poner(meta, new THREE.OctahedronGeometry(0.3), '#ffd93d', 0, 0, 0); escena.add(meta);
  const [mx, mz] = lugar(L, L.meta); meta.position.set(mx, 0.45, mz);
  const todos = corredores.map((r, i) => {
    const m = Criaturas.crear(r.e.semilla, r.e.tipo, r.e.genes); vestir(m, r.e); m.grupo.scale.multiplyScalar(0.62); escena.add(m.grupo); marcarPoder(m.grupo, r.e.poder);
    return { ...r, m, huellas: -1, nombre: m.nombre };
  });
  laber = { L, muros, meta, corredores: todos, marcas: [], t0: t + 1, fin, listo: false };
  suelo.visible = false; // el piso de la casa se encima con el del laberinto
  document.body.classList.add('peleando', 'enlab'); $('salida').hidden = false; $('salir').textContent = 'Salir';
  $('vidas').hidden = todos.length < 2;
  if (todos.length > 1) [...$('vidas').children].forEach((b, i) => { b.firstChild.textContent = todos[i].nombre; b.lastChild.style.setProperty('--v', '0%'); });
  SONIDOS.entrada();
}
function salirLaberinto() {
  const G = laber, alMenu = !$('labsel').hidden;
  soltar(G.muros); soltar(G.meta); G.corredores.forEach(r => soltar(r.m.grupo)); G.marcas.forEach(soltar);
  laber = null; limpiarEfectos(); camara.position.set(0, 2.1, 6.4); camara.lookAt(0, 1, 0);
  suelo.visible = true; $('salir').textContent = textoSalir;
  document.body.classList.remove('peleando', 'enlab'); $('vidas').hidden = $('salida').hidden = true;
  cambiar();
  alSalirJuego?.(); alSalirJuego = null;
  if (alMenu) { irA('jugar'); $('labsel').hidden = true; $('laberinto').onclick(); }
}
function cuadroLab() {
  const G = laber, L = G.L, pasado = Math.max(0, t - G.t0);
  camara.position.set(0, L.lado * 2.1, L.lado * 0.8); camara.lookAt(0, 0, -L.lado * 0.09);
  G.meta.rotation.y = t * 3;
  // la carrera se detiene cuando llega el primero
  const tope = Math.min(...G.corredores.map(r => (r.ruta.length - 1) * r.ritmo)), ahora = Math.min(pasado, tope);
  G.corredores.forEach((r, i) => {
    const avance = Math.min(r.ruta.length - 1, ahora / r.ritmo), k = Math.floor(avance), f = avance - k;
    const [ax, az] = lugar(L, r.ruta[k]), [bx, bz] = lugar(L, r.ruta[Math.min(k + 1, r.ruta.length - 1)]);
    const lado = G.corredores.length > 1 ? (i ? 0.17 : -0.17) : 0, anda = pasado > 0 && !G.listo;
    r.m.grupo.position.set(ax + (bx - ax) * f + lado, anda ? Math.abs(Math.sin(pasado * 12 + i)) * 0.12 : 0, az + (bz - az) * f);
    if (ax !== bx || az !== bz) r.m.grupo.rotation.y = Math.atan2(bx - ax, bz - az);
    while (r.huellas < k) { // rastro de por dónde pasó
      const [x, z] = lugar(L, r.ruta[++r.huellas]);
      const h = poner(escena, new THREE.BoxGeometry(0.13, 0.03, 0.13), G.corredores.length > 1 ? COLORES[i] : '#ffffff', x + lado, 0.01, z);
      G.marcas.push(h);
    }
    if (G.corredores.length > 1) {
      const cerca = 1 - L.dist[r.ruta[k]] / L.dist[L.inicio];
      $('vidas').children[i].lastChild.style.setProperty('--v', Math.round(Math.max(0, Math.min(1, cerca)) * 100) + '%');
    }
  });
  if (!G.listo) {
    $('info').textContent = pasado <= 0 ? '¿Listos?' : `Pasos: ${Math.floor(ahora / G.corredores[0].ritmo)}`;
    if (pasado >= tope && pasado > 0) { G.listo = true; G.fin(G); }
  }
  moverChispas(1 / 60);
}

// --- Práctica ---
const listoParaLab = s => !s.nacida ? 'Primero tiene que nacer.' : s.muerta ? null : s.durmiendo ? 'Está dormido. Tócalo dos veces para despertarlo.' : s.enfermo ? 'Se siente mal. Cúralo primero.' : s.n.energia < 6 ? 'Necesita dormir antes de practicar.' : null;
function practicarLab() {
  Juego.avanzar(); const s = Juego.s, no = listoParaLab(s);
  if (no) { decir(no); sonar('no'); return lcd(); }
  const antes = s.lab || Cerebro.nuevo(), r = Cerebro.practicar(antes, crypto.getRandomValues(new Uint32Array(1))[0]);
  const m0 = Cerebro.maestria(antes), m1 = Cerebro.maestria(r.cerebro);
  Juego.practicar(r.cerebro);
  abrirLaberinto(r.L, [{ e: s, ruta: r.ruta, ritmo: Math.min(0.2, 14 / Math.max(1, r.pasos)) }], () => {
    $('info').textContent = `${r.llego ? `Salió en ${r.pasos} pasos (ideal ${r.L.dist[r.L.inicio]}).` : 'Se perdió.'} Maestría ${m0}% → ${m1}%.`;
    if (r.llego) { SONIDOS.gana(); explotar(laber.meta.position.x, 0.8, laber.meta.position.z, ['#ffd93d', '#ffffff'], 18, 3); } else SONIDOS.falla();
  });
}

// --- Carrera: mismos cerebros y misma semilla dan la misma carrera en los dos teléfonos ---
function carreraLab(criaturas, semilla, alFinal) {
  const L = Cerebro.crear(9, semilla);
  const corridas = criaturas.map((e, i) => {
    const cerebro = e.lab || Cerebro.nuevo(), r = Cerebro.correr(L, cerebro.w, (semilla + i * 991) >>> 0, 600, Cerebro.firmeza(cerebro));
    return { ...r, e, prisa: (1 + (e.velocidad || 5) * 0.004) * (e.poder === 'turbo' ? 1.3 : 1) };
  });
  const [a, b] = corridas, tiempo = r => r.llego ? r.pasos / r.prisa : 1e6 + L.dist[r.ruta[r.ruta.length - 1]];
  const ganador = tiempo(a) === tiempo(b) ? semilla % 2 : tiempo(a) < tiempo(b) ? 0 : 1;
  const base = Math.min(0.24, 22 / Math.max(1, corridas[ganador].pasos));
  abrirLaberinto(L, corridas.map(r => ({ e: r.e, ruta: r.ruta, ritmo: base / r.prisa })), G => {
    const g = G.corredores[ganador];
    $('info').textContent = `${corridas[ganador].llego ? `¡Gana ${g.nombre} en ${corridas[ganador].pasos} pasos!` : `Nadie salió. Gana ${g.nombre} por quedar más cerca.`} ${alFinal(ganador) || ''}`;
    SONIDOS.gana(); explotar(g.m.grupo.position.x, 0.9, g.m.grupo.position.z, ['#ff5d8f', '#ffd93d', '#6ee7ff', '#9dff7a'], 30, 3.5);
  });
  return ganador;
}

$('laberinto').onclick = () => {
  if (!$('labsel').hidden) { $('labsel').hidden = true; return; }
  Juego.avanzar(); cerrar(); $('jugar').hidden = $('red').hidden = true;
  const s = Juego.s;
  if (!s.nacida) { decir('Primero tiene que nacer.'); return lcd(); }
  $('labrival').replaceChildren(new Option('Rival salvaje', 'salvaje'), ...[...Juego.todas, ...Juego.caja].filter(e => e.nacida && e !== s).map(e => new Option(nombreDe(e), e.id)));
  $('labnota').textContent = `${nombreDe(s)}: maestría ${Cerebro.maestria(s.lab || Cerebro.nuevo())}%, ${s.lab?.n || 0} prácticas.`;
  $('labsel').hidden = false; $('labsel').scrollIntoView({ block: 'nearest' });
};
$('labpractica').onclick = () => practicarLab();
$('labcarrera').onclick = () => {
  Juego.avanzar(); const s = Juego.s, no = listoParaLab(s);
  if (no) { decir(no); sonar('no'); return lcd(); }
  let rival = [...Juego.todas, ...Juego.caja].find(e => String(e.id) === $('labrival').value);
  if (!rival) { // el salvaje llega con algo de práctica
    rival = salvaje(); let c = Cerebro.nuevo();
    for (let i = Math.floor(Math.random() * 25); i > 0; i--) c = Cerebro.practicar(c, rival.semilla + i).cerebro;
    rival.lab = c;
  }
  if (!s.muerta) Juego.cansar(6);
  carreraLab([{ ...s, poder: usarPoder($('plab').value) }, rival], crypto.getRandomValues(new Uint32Array(1))[0], g => {
    if (g !== 0) return '';
    if (rival.salvaje) window.evento?.('ganar');
    const n = rival.salvaje ? 5 : 0; if (n) { bolsa.monedas += n; guardarBolsa(); }
    return n ? `+${n} monedas` : '';
  });
};
for (const x of document.querySelectorAll('nav button, #explorar, #abrirjuegos, #lluviaya')) x.addEventListener('click', () => $('labsel').hidden = true);
$('salir').addEventListener('click', () => { if (laber) salirLaberinto(); });
