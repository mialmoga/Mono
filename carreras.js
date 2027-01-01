// Carreritas: karts de Monos. Acelera solo; palanca para girar, derrape con turbo y objetos.
(() => {
  const ANCHO = 7, VUELTAS = 3, N = 400;
  const PISTAS = {
    pueblo: { nombre: 'Pueblo', pasto: '#a8c878', camino: '#8d8799', cielo: ['#8fd4ff', '#d9f2ff'], pts: [[0, -34], [30, -32], [44, -8], [28, 8], [42, 30], [12, 40], [-8, 22], [-34, 34], [-46, 8], [-32, -26]] },
    bosque: { nombre: 'Bosque', pasto: '#4f8a52', camino: '#b08a5e', cielo: ['#6fb6a8', '#d6f0c8'], pts: [[0, -40], [34, -30], [20, -6], [44, 14], [30, 40], [2, 24], [-20, 44], [-44, 26], [-24, 2], [-42, -24]] },
    playa: { nombre: 'Playa', pasto: '#e8d49a', camino: '#c79a6b', cielo: ['#54c4f0', '#ffe9c2'], pts: [[-10, -36], [28, -38], [46, -14], [40, 16], [16, 20], [8, 42], [-24, 40], [-28, 14], [-46, -4], [-38, -28]] },
    mar: { nombre: 'Fondo del mar', pasto: '#7ea59a', camino: '#d9c28a', cielo: ['#1d5c8f', '#63c7e6'], pts: [[0, -38], [36, -28], [36, 4], [14, 8], [30, 36], [-4, 42], [-18, 18], [-42, 28], [-46, -10], [-22, -32]] },
    neon: Neon.PISTA };
  const OBJETOS = { popo: 'Popó', turbo: 'Manzana turbo', burbuja: 'Burbuja', disparo: 'Disparo' };
  const VECINOS_K = [['Doña Pico', 1234567], ['Don Musgo', 7654321], ['Tita', 24681357]];

  const corre = e => e.nacida && (e.muerta || !e.durmiendo && !e.enfermo && e.n.energia >= 15);
  const impide = () => { const s = Juego.s; return !s.nacida ? 'El huevo todavía no maneja.' : corre(s) ? '' : s.durmiendo ? 'Está dormido.' : s.enfermo ? 'Está enfermo.' : 'Le falta energía para correr.'; };

  // --- Los que corren ---
  function corredores(pista, retador) {
    const s = Juego.s, agua = pista === 'mar';
    const mios = Juego.presentes.filter(e => e !== s && corre(e) && (!agua || esAcuatico(e))).sort(() => Math.random() - 0.5).slice(0, 3);
    const l = [{ e: s, yo: true }, ...(retador ? [{ e: retador }] : []), ...mios.map(e => ({ e }))].slice(0, 4);
    for (const [nombre, base] of VECINOS_K) {
      if (l.length >= 4) break;
      let semilla = base;
      if (agua) while (!esAcuatico({ semilla, tipo: null })) semilla++;
      l.push({ nombre, e: { semilla, tipo: null, nacida: true, edad: 150, fuerza: 8 + semilla % 20, velocidad: 8 + (semilla >>> 5) % 20, defensa: 8 + (semilla >>> 9) % 20, forma: null, vecino: true } });
    }
    return l;
  }

  // --- La pista ---
  const liso = color => new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
  const toon = color => new THREE.MeshToonMaterial({ color });
  const pon = (g, geo, mat, x, y, z) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); g.add(o); return o; };
  function cinta(g, pts, lados, desde, hasta, y, color) {
    const v = [], idx = [];
    pts.forEach((p, i) => { const l = lados[i]; v.push(p.x + l.x * desde, y, p.z + l.z * desde, p.x + l.x * hasta, y, p.z + l.z * hasta); });
    for (let i = 0; i < N; i++) { const a = i * 2, b = (i + 1) % N * 2; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.setIndex(idx);
    const o = new THREE.Mesh(geo, liso(color)); g.add(o); return o;
  }
  function adorno(g, id, i, x, z) {
    if (id === 'pueblo') {
      if (i % 3) { pon(g, new THREE.CylinderGeometry(0.25, 0.3, 1.2, 6), toon('#8a5a3b'), x, 0.6, z); pon(g, new THREE.IcosahedronGeometry(1.1, 0), toon('#3f9b45'), x, 1.9, z); return; }
      pon(g, new THREE.BoxGeometry(2.6, 1.8, 2.2), toon(['#ffe0b5', '#c9e4ff', '#ffd1dc'][i % 9 / 3 | 0]), x, 0.9, z); pon(g, new THREE.ConeGeometry(2.1, 1.2, 4), toon('#d9503f'), x, 2.4, z).rotation.y = Math.PI / 4;
    } else if (id === 'bosque') {
      pon(g, new THREE.CylinderGeometry(0.22, 0.3, 1, 6), toon('#6b4a2b'), x, 0.5, z);
      for (let k = 0; k < 2; k++) pon(g, new THREE.ConeGeometry(1.3 - k * 0.35, 1.7, 7), toon(i % 2 ? '#2f7a45' : '#256338'), x, 1.6 + k * 0.9, z);
    } else if (id === 'playa') {
      if (i % 3 === 0) { pon(g, new THREE.ConeGeometry(1.1, 0.5, 8), toon(i % 2 ? '#ff5d8f' : '#3d7bff'), x, 1.7, z); pon(g, new THREE.CylinderGeometry(0.05, 0.05, 1.6, 5), toon('#ffffff'), x, 0.8, z); return; }
      pon(g, new THREE.CylinderGeometry(0.16, 0.28, 2.6, 6), toon('#a8774a'), x, 1.3, z).rotation.z = i % 2 ? 0.14 : -0.14;
      for (let k = 0; k < 5; k++) { const h = pon(g, new THREE.ConeGeometry(0.32, 1.7, 4), toon('#2fae58'), x + Math.cos(k * 1.26) * 0.7, 2.55, z + Math.sin(k * 1.26) * 0.7); h.rotation.set(Math.sin(k * 1.26) * 1.9, 0, -Math.cos(k * 1.26) * 1.9); }
    } else {
      if (i % 2) { for (let k = 0; k < 4; k++) pon(g, new THREE.ConeGeometry(0.34 - k * 0.05, 0.8, 5), toon('#2f9e62'), x + Math.sin(k * 1.7) * 0.2, 0.4 + k * 0.6, z); return; }
      const c = toon(['#ff6f91', '#ffa23e', '#c08bff'][i % 3]);
      for (const [dx, h, giro] of [[0, 1.6, 0], [-0.5, 1, 0.6], [0.5, 1.1, -0.6]]) pon(g, new THREE.CylinderGeometry(0.12, 0.2, h, 6), c, x + dx, h / 2, z).rotation.z = giro;
    }
  }
  function armarPista(id) {
    const P = PISTAS[id], g = new THREE.Group(), neon = id === 'neon'; escena.add(g);
    const curva = new THREE.CatmullRomCurve3(P.pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal');
    const pts = Array.from({ length: N }, (_, i) => curva.getPointAt(i / N)), tan = Array.from({ length: N }, (_, i) => curva.getTangentAt(i / N));
    const lados = tan.map(t_ => new THREE.Vector3(-t_.z, 0, t_.x)); // a la derecha de quien avanza
    g.add(Brillos.cielo(id, P.cielo));
    const luces = neon && Neon.armar(g, pts, tan, lados, ANCHO, N);
    if (!neon) {
    Brillos.piso(pon(g, new THREE.PlaneGeometry(220, 220), liso(P.pasto), 0, -0.05, 0), { playa: 'arena', mar: 'fondo' }[id] || 'pasto').rotation.x = -Math.PI / 2;
    Brillos.piso(cinta(g, pts, lados, -ANCHO / 2, ANCHO / 2, 0.01, P.camino), { pueblo: 'pavimento', mar: 'fondo' }[id] || 'tierra');
    // bordillos a rayas y línea del centro
    for (let i = 0; i < N; i += 4) for (const s of [-1, 1]) {
      const a = pts[i], b = pts[(i + 3) % N], l = lados[i];
      const o = pon(g, new THREE.BoxGeometry(0.4, 0.14, a.distanceTo(b)), liso(i % 8 ? '#ffffff' : '#e8432e'), (a.x + b.x) / 2 + l.x * s * (ANCHO / 2 + 0.2), 0.07, (a.z + b.z) / 2 + l.z * s * (ANCHO / 2 + 0.2));
      o.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
    }
    for (let i = 0; i < N; i += 10) pon(g, new THREE.BoxGeometry(0.16, 0.02, 1.1), liso('#ffffff'), pts[i].x, 0.03, pts[i].z).rotation.y = Math.atan2(tan[i].x, tan[i].z);
    }
    // meta a cuadros
    for (let a = 0; a < 8; a++) for (let b = 0; b < 2; b++) {
      const lat = -ANCHO / 2 + (a + 0.5) * ANCHO / 8, p = pts[0], l = lados[0], t_ = tan[0];
      pon(g, new THREE.BoxGeometry(ANCHO / 8, 0.02, 0.6), liso((a + b) % 2 ? '#1b1030' : '#ffffff'), p.x + l.x * lat + t_.x * b * 0.6, 0.035, p.z + l.z * lat + t_.z * b * 0.6).rotation.y = Math.atan2(t_.x, t_.z);
    }
    for (const s of [-1, 1]) pon(g, new THREE.CylinderGeometry(0.18, 0.18, 3.6, 6), neon ? liso('#35f0ff') : toon('#ffcf3a'), pts[0].x + lados[0].x * s * (ANCHO / 2 + 0.6), 1.8, pts[0].z + lados[0].z * s * (ANCHO / 2 + 0.6));
    if (neon) pon(g, new THREE.BoxGeometry(ANCHO + 1.6, 0.22, 0.22), liso('#ff3f9e'), pts[0].x, 3.6, pts[0].z).rotation.y = Math.atan2(lados[0].x, lados[0].z) + Math.PI / 2;
    if (!neon) for (let k = 0, i = 6; i < N; i += 9, k++) for (const s of [-1, 1]) {
      const d = ANCHO / 2 + 4.5 + ((k * 7 + s + 3) % 5), x = pts[i].x + lados[i].x * s * d, z = pts[i].z + lados[i].z * s * d;
      if (pts.every(p => (p.x - x) ** 2 + (p.z - z) ** 2 > (ANCHO / 2 + 2.5) ** 2)) adorno(g, id, k * 2 + (s > 0 ? 1 : 0), x, z);
    }
    // cajas de objetos y rampas
    const cajas = [];
    for (const i of [55, 175, 300]) for (const lat of [-2.1, 0, 2.1]) {
      const o = pon(g, new THREE.BoxGeometry(0.8, 0.8, 0.8), new THREE.MeshToonMaterial({ color: '#ffcf3a', transparent: true, opacity: 0.85 }), pts[i].x + lados[i].x * lat, 0.8, pts[i].z + lados[i].z * lat);
      pon(o, new THREE.OctahedronGeometry(0.28), liso('#ffffff'), 0, 0, 0.42);
      cajas.push({ o, vuelve: 0 });
    }
    const rampas = (neon ? Neon.RAMPAS : [120, 250]).map(i => {
      const r = new THREE.Group(); r.position.set(pts[i].x, 0, pts[i].z); r.rotation.y = Math.atan2(tan[i].x, tan[i].z); g.add(r);
      pon(r, new THREE.BoxGeometry(ANCHO * 0.8, 0.12, 2), neon ? liso('#c22a86') : toon('#ff8a2b'), 0, 0.22, 0).rotation.x = -0.22;
      for (const x of [-1.6, 0, 1.6]) pon(r, new THREE.ConeGeometry(0.3, 0.7, 3), liso(neon ? '#7dfbff' : '#ffffff'), x, 0.34, 0).rotation.x = Math.PI / 2 - 0.22;
      return i;
    });
    return { g, pts, tan, lados, cajas, rampas, P, neon: luces };
  }

  // --- El kart ---
  function kart(c, pista) {
    const e = c.e, m = Criaturas.crear(e.semilla, e.tipo, e.genes); vestir(m, e); m.grupo.scale.multiplyScalar(0.55);
    if (e.muerta) m.fantasma();
    if (pista !== 'mar') Mar.pecera(m, e);
    const g = new THREE.Group(), cuerpo = new THREE.Group(); g.add(cuerpo); escena.add(g);
    const coche = Kartito.crear(e); cuerpo.add(coche.g);
    m.grupo.position.set(0, coche.asiento, -0.16); cuerpo.add(m.grupo);
    const burbuja = pon(cuerpo, new THREE.IcosahedronGeometry(1.25, 1), Brillos.burbuja('#bfefff', 0.18), 0, 0.85, 0);
    burbuja.visible = false;
    const sombrita = pon(g, new THREE.CircleGeometry(0.95, 10), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.22 }), 0, 0.04, 0); sombrita.rotation.x = -Math.PI / 2;
    return { m, g, cuerpo, ruedas: coche.ruedas, guia: coche.guia, burbuja, sombrita };
  }

  // --- La carrera ---
  const giro = { x: 0 };
  let derrapando = false;
  // La cabina va fuera de la carcasa: volante, pedal de derrape y botón de objeto
  const cabina = Object.assign(document.createElement('div'), { id: 'cabina', hidden: true });
  const volante = Object.assign(document.createElement('div'), { id: 'volante' }), aro = document.createElement('div');
  volante.setAttribute('aria-label', 'Volante'); aro.className = 'aro'; aro.append(...[0, 1, 2].map(() => document.createElement('i')), document.createElement('b')); 
  const [radios, fijo] = ['radios', 'fijo'].map(n => Object.assign(document.createElement('div'), { className: n })); volante.append(radios, fijo, aro); // rayos y marcas giran; el aro no, para que la luz no se mueva
  const bDerrape = Object.assign(document.createElement('button'), { id: 'pedal', textContent: 'Derrape' }), bObjeto = Object.assign(document.createElement('button'), { id: 'kobjeto', textContent: 'Objeto' });
  cabina.append(volante, bObjeto, bDerrape); $('device').after(cabina);
  cabina.addEventListener('contextmenu', ev => ev.preventDefault());

  const girar = v => { giro.x = v; aro.style.transform = radios.style.transform = `rotate(${v * 80}deg)`; };
  let agarre = null; // se gira arrastrando de lado, agarres de donde agarres
  volante.addEventListener('pointerdown', ev => { ev.preventDefault(); volante.setPointerCapture(ev.pointerId); agarre = ev.clientX; });
  volante.addEventListener('pointermove', ev => { if (agarre !== null) girar(Math.max(-1, Math.min(1, (ev.clientX - agarre) / (volante.getBoundingClientRect().width * 0.28)))); });
  for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) volante.addEventListener(k, () => { agarre = null; girar(0); });
  const pisar = si => { derrapando = si; bDerrape.classList.toggle('pisado', si); };
  bDerrape.addEventListener('pointerdown', ev => { ev.preventDefault(); bDerrape.setPointerCapture(ev.pointerId); pisar(true); });
  for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) bDerrape.addEventListener(k, () => pisar(false));
  bObjeto.addEventListener('pointerdown', ev => { ev.preventDefault(); carrera?.X ? carrera.X.claxon() : usar(carrera?.k[0]); });
  addEventListener('keydown', ev => { if (carrera && ev.key === 'x') carrera.X ? carrera.X.claxon() : usar(carrera.k[0]); });

  const podio = Object.assign(document.createElement('div'), { id: 'podio', hidden: true }); $('lcd').append(podio);
  const grito = (texto, color = '#e0457b') => Magia.grito(texto, { colores: [color] });

  // red = { semilla, puesta, e (Mono rival) } cuando se corre entre dos teléfonos
  function empezar(id, red, X, retador) { // X: el examen de manejo. retador: un salvaje que vino a buscarte
    const no = impide(); if (no) { sonar('no'); decir(no); return lcd(); }
    irA(null); cerrar(); accion = null;
    const pista = armarPista(id);
    const lista = red ? [{ e: Juego.s, yo: true }, { e: red.e, remoto: true }] : X ? [{ e: Juego.s, yo: true }] : corredores(id, retador);
    if (X) { pista.cajas.forEach(c => c.o.removeFromParent()); pista.cajas.length = 0; }
    const k = lista.map((c, m) => {
      const n = red && !host ? 1 - m : m; // en red, quien creó la sala sale a la izquierda en los dos teléfonos
      const v = kart(c, id), i = N - 6 - (n >> 1) * 6, lat = X ? 0 : n % 2 ? 1.7 : -1.7, t_ = pista.tan[i];
      const k = { ...c, ...v, x: pista.pts[i].x + pista.lados[i].x * lat, z: pista.pts[i].z + pista.lados[i].z * lat, h: Math.atan2(t_.x, t_.z), v: 0, y: 0, vy: 0, i, vuelta: -1, turbo: 0, trompo: 0, escudo: 0, carga: 0, obj: null, espera: 0, meta: 0, gusto: (n - 1.5) * 1.1, volador: esVolador(c.e) };
      k.nombre = c.nombre || v.m.nombre;
      return k;
    });
    carrera = { id, pista, k, X, red: red && { ...red, envio: 0, n: 0, metas: {} }, cosas: [], intro: 3.4, cuenta: 4, reloj: 0, fin: null, antes: performance.now(), cam: null };
    camara.fov = 55; camara.far = 160; escena.fog = new THREE.Fog(id === 'mar' ? pista.P.cielo[0] : pista.P.cielo[1], 30, id === 'mar' ? 95 : 135); if (pista.neon) { escena.fog.color.set(pista.P.niebla); escena.fog.near = 45; escena.fog.far = 170; luz.color.set('#cbb4ff'); sol.color.set('#ffb0c8'); } else escena.fog.color.convertLinearToSRGB(); camara.updateProjectionMatrix(); suelo.visible = false;
    $('lcd').classList.add('corriendo'); $('lcd').classList.toggle('carrera-mar', id === 'mar'); $('lcd').style.setProperty('--cielo', `linear-gradient(${pista.P.cielo[0]},${pista.P.cielo[1]} 55%)`);
    document.body.classList.add('corriendo', 'peleando'); cabina.hidden = $('salida').hidden = false; $('salir').textContent = 'Salir de la carrera'; bDerrape.textContent = X ? 'Freno' : 'Derrape'; cabina.classList.toggle('examen', !!X);
    girar(0); pisar(false); ajustar(); SONIDOS.entrada();
  }
  function salir() {
    const C = carrera; if (!C) return; if (C.X) Examen.quitar();
    C.k.forEach(k => soltar(k.g)); C.cosas.forEach(o => soltar(o.o)); soltar(C.pista.g); carrera = null; limpiarEfectos();
    escena.fog = null; luz.color.set('#ffffff'); sol.color.set('#ffffff'); camara.fov = 35; camara.far = 50; camara.position.set(0, 2.1, 6.4); camara.lookAt(0, 1, 0); camara.updateProjectionMatrix(); suelo.visible = true;
    $('lcd').classList.remove('corriendo', 'carrera-mar'); document.body.classList.remove('corriendo', 'peleando');
    cabina.hidden = $('salida').hidden = podio.hidden = true; $('salir').textContent = 'Salir de la arena'; ajustar();
    cambiar();
  }
  $('salir').addEventListener('click', () => {
    const C = carrera; if (!C) return;
    if (!C.red || C.fin !== null) return salir();
    const n = C.red.puesta;
    if (n && !C.red.rindiendo) { C.red.rindiendo = Date.now(); $('salir').textContent = `¿Rendirte? -${n}`; return; }
    if (n && Date.now() - C.red.rindiendo < 400) return;
    mandarK({ k: 'salgo' }); if (n) pagar(-n);
    salir(); if (n) { decir(`Te rendiste: -${n} monedas.`); lcd(); }
  });

  const avance = k => k.vuelta * N + k.i;
  const lugares = () => [...carrera.k].sort((a, b) => a.meta && b.meta ? a.meta - b.meta : a.meta ? -1 : b.meta ? 1 : avance(b) - avance(a));

  function golpear(k) {
    if (k.escudo > 0) { k.escudo = 0; return; }
    if (k.trompo > 0) return;
    k.trompo = Math.max(0.6, 1.4 - (k.e.defensa || 5) * 0.008); k.v *= 0.3; k.turbo = 0; k.carga = 0;
    explotar(k.x, 1.2, k.z, ['#ffffff', '#ffd93d'], 14, 3);
    if (k.yo) { sonar('no'); navigator.vibrate?.(120); }
  }
  function usar(k) {
    const C = carrera;
    if (!C || !k?.obj || C.intro > 0 || C.fin !== null || k.trompo > 0) return;
    const fx = Math.sin(k.h), fz = Math.cos(k.h);
    const num = C.red ? (k.yo ? ++C.red.n : k.num) : 0;
    if (C.red && k.yo) mandarK({ k: 'usa', o: k.obj, n: num, x: k.x, z: k.z, h: k.h, i: k.i });
    if (k.obj === 'turbo') { k.turbo = 1.6; if (k.yo) nota(200, 900, 0.3); }
    else if (k.obj === 'burbuja') { k.escudo = 6; if (k.yo) nota(500, 900, 0.2, 0, 'sine'); }
    else if (k.obj === 'popo') {
      const o = new THREE.Group(); [[0.42, 0.18], [0.3, 0.42], [0.17, 0.62]].forEach(([r, y]) => pon(o, new THREE.IcosahedronGeometry(r, 0), toon('#7a4a24'), 0, y, 0));
      o.position.set(k.x - fx * 1.6, 0, k.z - fz * 1.6); escena.add(o); C.cosas.push({ tipo: 'popo', o, de: k, n: num, vida: 25 }); if (k.yo) nota(160, 80, 0.2);
    } else {
      const color = Magia.elemento(k.e).colores[1], o = new THREE.Group(); pon(o, new THREE.IcosahedronGeometry(0.36, 0), liso(color), 0, 0, 0); pon(o, new THREE.IcosahedronGeometry(0.55, 0), new THREE.MeshBasicMaterial({ color, wireframe: true }), 0, 0, 0);
      o.position.set(k.x + fx * 1.4, 0.8, k.z + fz * 1.4); escena.add(o);
      const lat = (k.x - C.pista.pts[k.i].x) * C.pista.lados[k.i].x + (k.z - C.pista.pts[k.i].z) * C.pista.lados[k.i].z;
      C.cosas.push({ tipo: 'disparo', o, de: k, n: num, vida: 2.6, s: k.i + 2, lat }); if (k.yo) nota(900, 300, 0.25);
    }
    k.obj = null;
  }

  function mover_(k, dt) {
    const C = carrera, P = C.pista;
    k.turbo -= dt; k.trompo -= dt; k.escudo -= dt;
    let g = 0, derrape = false, frena = false;
    if (k.yo && !k.meta) {
      g = giro.x || (teclas.ArrowRight ? 1 : teclas.ArrowLeft ? -1 : 0);
      derrape = derrapando || !!teclas.z; if (C.X) { frena = derrape || C.fin !== null || C.X.paso === 'fin'; derrape = false; }
    } else { // piloto automático: apunta un poco adelante, en su carril
      const j = (k.i + (P.neon ? 8 : 12)) % N, c = k.gusto + Math.sin(C.reloj * 0.7 + k.gusto * 3) * 0.8;
      const quiere = Math.atan2(P.pts[j].x + P.lados[j].x * c - k.x, P.pts[j].z + P.lados[j].z * c - k.z);
      let d = quiere - k.h; d = Math.atan2(Math.sin(d), Math.cos(d));
      g = Math.max(-1, Math.min(1, -d * 3));
    }
    const lat = (k.x - P.pts[k.i].x) * P.lados[k.i].x + (k.z - P.pts[k.i].z) * P.lados[k.i].z;
    const fuera = Math.abs(lat) > ANCHO / 2 + 0.3 && k.y === 0;
    let max = 12.5 + Math.min(99, k.e.velocidad || 5) * 0.035;
    if (!k.yo) max *= 0.94 + Math.max(-0.07, Math.min(0.09, (avance(C.k[0]) - avance(k)) / 300)); // nadie se va solo ni se queda atrás
    if (k.meta) max *= 0.6;
    if (fuera) max *= 0.55;
    if (k.turbo > 0) max *= 1.45;
    if (k.trompo > 0) max *= 0.25;
    if (C.X) max = frena ? 0 : Math.min(max, C.X.max);
    // derrape: gira más cerrado y junta turbo
    if (derrape && k.v > 6 && k.y === 0 && Math.abs(g) > 0.2) {
      k.carga += dt;
      if (Math.random() < 0.5) explotar(k.x - Math.sin(k.h) * 0.9, 0.2, k.z - Math.cos(k.h) * 0.9, k.carga > 1.4 ? ['#ff5d8f', '#c08bff'] : k.carga > 0.6 ? ['#ffd93d', '#ff8a2b'] : ['#ffffff'], 2, 1.2);
    } else if (!derrape && k.carga > 0) {
      if (k.carga > 0.6) { k.turbo = Math.max(k.turbo, k.carga > 1.4 ? 1.4 : 0.7); nota(300, 1000, 0.2); }
      k.carga = 0;
    }
    if (P.neon && Neon.luz(k, lat)) { if (k.yo && k.turbo < 0.4) nota(320, 1300, 0.28, 0.16, 'sawtooth'); k.turbo = Math.max(k.turbo, 1.1); }
    k.v += (max - k.v) * Math.min(1, dt * (frena ? 4.5 : k.turbo > 0 ? 5 : 1.6));
    if (k.trompo <= 0) k.h -= g * (derrape ? 2.9 : 2.1) * dt * Math.min(1, k.v / 6);
    k.x += Math.sin(k.h) * k.v * dt; k.z += Math.cos(k.h) * k.v * dt;
    // ¿en qué parte de la pista va?
    let mejor = k.i, d2 = Infinity;
    for (let j = -8; j <= 20; j++) { const n = (k.i + j + N) % N, d = (P.pts[n].x - k.x) ** 2 + (P.pts[n].z - k.z) ** 2; if (d < d2) { d2 = d; mejor = n; } }
    if (k.i > N * 0.8 && mejor < N * 0.2) k.vuelta++;
    else if (k.i < N * 0.2 && mejor > N * 0.8) k.vuelta--;
    const rampa = k.y === 0 && P.rampas.some(r => k.i < r && mejor >= r);
    k.i = mejor;
    const borde = ANCHO / 2 + 3, l2 = (k.x - P.pts[k.i].x) * P.lados[k.i].x + (k.z - P.pts[k.i].z) * P.lados[k.i].z;
    if (Math.abs(l2) > borde) { const s = Math.sign(l2) * borde - l2; k.x += P.lados[k.i].x * s; k.z += P.lados[k.i].z * s; k.v *= 0.97;
      const d = Math.atan2(P.tan[k.i].x, P.tan[k.i].z) - k.h; k.h += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 3); } // contra la orilla se endereza solito
    if (rampa && Math.abs(l2) < ANCHO * 0.45) { k.vy = 5.5; if (k.yo) nota(300, 800, 0.2); }
    k.vy -= (k.volador && k.vy < 0 ? 5 : C.id === 'mar' ? 8 : 15) * dt; k.y = Math.max(0, k.y + k.vy * dt); if (k.y === 0) k.vy = 0;
    // cajas
    for (const c of P.cajas) if (c.o.visible && Math.hypot(c.o.position.x - k.x, c.o.position.z - k.z) < 1 && k.y < 1) {
      c.o.visible = false; c.vuelve = C.reloj + 3;
      if (!k.obj) {
        const atras = lugares().indexOf(k) >= 2, bolsa_ = atras ? ['turbo', 'turbo', 'disparo', 'disparo', 'burbuja'] : ['popo', 'popo', 'burbuja', 'disparo', 'turbo'];
        k.obj = bolsa_[Math.floor(Math.random() * bolsa_.length)]; k.espera = C.reloj + 0.8 + Math.random() * 2.5;
        if (k.yo) nota(700, 1200, 0.15);
      }
    }
    if (!k.yo && k.obj && C.reloj > k.espera) usar(k);
    if (C.X) return g;
    if (!k.meta && k.vuelta >= VUELTAS) { k.meta = C.reloj; if (k.yo) { if (!C.red) terminar(); else { mandarK({ k: 'meta', t: C.reloj }); llego(true, C.reloj); grito('¡META!', '#e8a81a'); } } }
    else if (k.yo && k.vuelta === VUELTAS - 1 && !k.avisado) { k.avisado = true; grito('¡ÚLTIMA VUELTA!'); }
    return g;
  }

  // --- Entre dos teléfonos: cada quien mueve su kart y avisa; quien creó la sala decide quién ganó ---
  const mandarK = o => Red.enviar({ t: 'kart', s: carrera.red.semilla, ...o });
  function llego(yo, tiempo) {
    const C = carrera; C.red.metas[yo ? 'yo' : 'el'] = tiempo;
    if (!host || C.red.juez) return;
    C.red.juez = setTimeout(() => {
      if (carrera !== C || C.fin !== null) return;
      const { yo = Infinity, el = Infinity } = C.red.metas, gane = yo <= el;
      mandarK({ k: 'gana', tu: !gane }); terminar(gane);
    }, 700);
  }
  function mensaje(m) {
    const C = carrera;
    if (!C?.red || m.s !== C.red.semilla) return;
    const r = C.k[1], num = v => Number.isFinite(v) ? v : 0, en = i => ((Math.floor(num(i)) % N) + N) % N;
    if (m.k === 'st') { r.st = { x: num(m.x), z: num(m.z), h: num(m.h), v: num(m.v), y: num(m.y), i: en(m.i), vuelta: num(m.vu), trompo: num(m.tr), escudo: num(m.es), carga: num(m.ca), turbo: num(m.tu), g: num(m.g), cuando: C.reloj }; return; }
    if (m.k === 'usa' && OBJETOS[m.o]) { Object.assign(r, { obj: m.o, num: num(m.n), x: num(m.x), z: num(m.z), h: num(m.h), i: en(m.i), trompo: 0 }); return usar(r); }
    if (m.k === 'pego') { const n = C.cosas.findIndex(c => c.n === m.n && !!c.de.yo === !m.mio); if (n >= 0) { soltar(C.cosas[n].o); C.cosas.splice(n, 1); } return; }
    if (m.k === 'meta') { r.meta = num(m.t); return llego(false, num(m.t)); }
    if (m.k === 'gana' && !host && C.fin === null) return terminar(!!m.tu);
    if (m.k === 'salgo' && C.fin === null) {
      const n = C.red.puesta; if (n) pagar(n);
      salir(); sonar('nace'); decir(n ? `Tu rival se rindió: +${n} monedas.` : 'Tu rival salió de la carrera.'); lcd();
    }
  }
  function seguir(r, dt) { // el kart del otro, suavizado entre mensaje y mensaje
    const C = carrera, st = r.st;
    if (!st) return 0;
    const edad = Math.min(0.3, C.reloj - st.cuando), tx = st.x + Math.sin(st.h) * st.v * edad, tz = st.z + Math.cos(st.h) * st.v * edad, f = Math.min(1, dt * 12);
    r.x += (tx - r.x) * f; r.z += (tz - r.z) * f; r.h += Math.atan2(Math.sin(st.h - r.h), Math.cos(st.h - r.h)) * f;
    for (const p of ['v', 'y', 'i', 'vuelta', 'trompo', 'escudo', 'carga', 'turbo']) r[p] = st[p];
    r.vy = 0;
    for (const c of C.pista.cajas) if (c.o.visible && Math.hypot(c.o.position.x - r.x, c.o.position.z - r.z) < 1 && r.y < 1) { c.o.visible = false; c.vuelve = C.reloj + 3; }
    return st.g;
  }

  function terminar(gane) {
    const C = carrera, orden = lugares(), puesto = C.red ? (gane ? 1 : 2) : orden.indexOf(C.k[0]) + 1;
    if (C.red && gane !== (orden[0] === C.k[0])) orden.reverse();
    C.fin = puesto; window.Licencias?.corrio(puesto === 1); window.Visita?.recuerda(2);
    let premio = 0;
    const n = bolsa.carreras?.f === hoy() ? bolsa.carreras.n : 0;
    if (C.red) { premio = gane ? C.red.puesta : -C.red.puesta; if (premio) pagar(premio); }
    else if (puesto <= 2 && n < 5) { premio = puesto === 1 ? 10 : 5; bolsa.monedas += premio; bolsa.carreras = { f: hoy(), n: n + 1 }; guardarBolsa(); }
    for (const k of C.k) if (!k.remoto && !k.e.vecino && !k.e.muerta && k.e.n) { k.e.n.energia = Math.max(0, k.e.n.energia - 8); k.e.n.animo = Math.min(100, k.e.n.animo + (k === orden[0] ? 15 : 8)); }
    Juego.guardar();
    if (puesto === 1) { SONIDOS.gana(); window.anotarDiario?.(Juego.s.id, `Ganó una carrera en ${C.pista.P.nombre.toLowerCase()}.`); window.evento?.('ganar'); }
    grito(puesto === 1 ? '¡GANASTE!' : `¡${puesto}º LUGAR!`, '#e8a81a');
    setTimeout(() => {
      if (carrera !== C) return;
      const boton = (t_, f) => Object.assign(document.createElement('button'), { textContent: t_, onclick: f });
      podio.replaceChildren(...orden.map((k, i) => Object.assign(document.createElement('p'), { textContent: `${i + 1}º ${k.nombre}`, className: k.yo ? 'yo' : '' })),
        Object.assign(document.createElement('p'), { textContent: premio ? `${premio > 0 ? '+' : ''}${premio} monedas` : '' }), ...(!C.red && window.Licencias?.avance() ? [Object.assign(document.createElement('p'), { textContent: Licencias.avance() })] : []),
        boton(C.red ? 'Revancha' : 'Otra vez', () => { salir(); C.red ? invitarMesa('karts') : empezar(C.id); }), boton('Salir', salir));
      podio.hidden = false;
    }, 1800);
  }

  window.cuadroCarrera = () => {
    const C = carrera, ahora = performance.now(), dt = Math.min(0.05, (ahora - C.antes) / 1000); C.antes = ahora;
    const yo = C.k[0];
    let giros = [];
    if (C.intro > 0) {
      C.intro -= dt;
      const n = Math.ceil(C.intro - 0.4);
      if (n !== C.cuenta) { C.cuenta = n; if (n >= 0) { grito(n ? String(n) : '¡YA!'); nota(n ? 440 : 880, n ? 440 : 880, 0.2); } }
    } else {
      C.reloj += dt;
      giros = C.k.map(k => k.remoto ? seguir(k, dt) : mover_(k, dt));
      if (C.red && (C.red.envio -= dt) <= 0) { C.red.envio = 0.05; const k = C.k[0]; mandarK({ k: 'st', x: k.x, z: k.z, h: k.h, v: k.v, y: k.y, i: k.i, vu: k.vuelta, tr: k.trompo, es: k.escudo, ca: k.carga, tu: k.turbo, g: giros[0] }); }
      // empujones: gana el más fuerte
      for (let a = 0; a < C.k.length; a++) for (let b = a + 1; b < C.k.length; b++) {
        const p = C.k[a], q = C.k[b], dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz) || 0.01;
        if (d > 1.4 || Math.abs(p.y - q.y) > 1) continue;
        const m = 1.4 - d, fp = 10 + (p.e.fuerza || 5), fq = 10 + (q.e.fuerza || 5), tp = fq / (fp + fq);
        if (!p.remoto) { p.x -= dx / d * m * tp; p.z -= dz / d * m * tp; }
        if (!q.remoto) { q.x += dx / d * m * (1 - tp); q.z += dz / d * m * (1 - tp); }
      }
      for (let n = C.cosas.length - 1; n >= 0; n--) {
        const c = C.cosas[n]; c.vida -= dt;
        if (c.tipo === 'disparo') {
          c.s += dt * 75; const j = Math.floor(c.s) % N, P = C.pista;
          const meta = C.k.filter(k => k !== c.de && (k.i - j + N) % N < 40).sort((a, b) => (a.i - j + N) % N - (b.i - j + N) % N)[0];
          if (meta) { const ql = (meta.x - P.pts[meta.i].x) * P.lados[meta.i].x + (meta.z - P.pts[meta.i].z) * P.lados[meta.i].z; c.lat += (ql - c.lat) * Math.min(1, dt * 6); }
          c.o.position.set(P.pts[j].x + P.lados[j].x * c.lat, 0.8, P.pts[j].z + P.lados[j].z * c.lat); c.o.rotation.y += dt * 12; c.o.rotation.x += dt * 9;
        }
        const toca = C.k.find(k => !k.remoto && (k !== c.de || c.tipo === 'popo' && c.vida < 24) && k.y < 0.8 && Math.hypot(k.x - c.o.position.x, k.z - c.o.position.z) < 1.1);
        if (toca) golpear(toca);
        if (toca && C.red) mandarK({ k: 'pego', n: c.n, mio: !!c.de.yo });
        if (toca || c.vida <= 0) { soltar(c.o); C.cosas.splice(n, 1); }
      }
    }
    if (C.X && C.intro <= 0) { C.X.cuadro(C, dt); if (carrera !== C) return; }
    for (const c of C.pista.cajas) { c.o.rotation.y = t * 2; c.o.position.y = 0.8 + Math.sin(t * 3 + c.o.position.x) * 0.1; if (!c.o.visible && C.reloj > c.vuelve) c.o.visible = true; }
    C.k.forEach((k, n) => {
      k.g.position.set(k.x, 0, k.z); k.g.rotation.y = k.h;
      const g = giros[n] || 0;
      k.cuerpo.position.y = k.y + (C.intro > 0 ? Math.sin(t * 30 + n) * 0.015 : 0);
      k.cuerpo.rotation.y = k.trompo > 0 ? k.trompo * 14 : k.carga > 0 ? -g * 0.45 : -g * 0.12;
      k.cuerpo.rotation.z = -g * 0.08; k.cuerpo.rotation.x = k.y > 0 ? -k.vy * 0.04 : 0;
      k.ruedas.forEach(r => r.rotation.x += k.v * dt * 3); k.guia.forEach(r => r.rotation.y += (-g * 0.45 - r.rotation.y) * Math.min(1, dt * 12)); // las de adelante voltean con el volante
      k.burbuja.visible = k.escudo > 0;
      if (k.volador) k.m.alas.forEach(a => a.g.rotation.y = a.sx * (0.5 + Math.sin(t * (k.y > 0 ? 28 : 10)) * 0.6));
      if (k.turbo > 0 && Math.random() < 0.6) explotar(k.x - Math.sin(k.h) * 1.1, 0.5 + k.y, k.z - Math.cos(k.h) * 1.1, ['#ff8a2b', '#ffd93d'], 2, 1);
    });
    if (C.pista.neon) { Neon.rodar(C, golpear); Neon.estelas(C, dt); }
    // cámara detrás, siguiendo con suavidad
    if (C.cam === null) C.cam = yo.h;
    C.cam += Math.atan2(Math.sin(yo.h - C.cam), Math.cos(yo.h - C.cam)) * Math.min(1, dt * 6);
    const lejos = yo.turbo > 0 ? 6.4 : 5.6;
    camara.position.set(yo.x - Math.sin(C.cam) * lejos, 3.3 + yo.y * 0.6, yo.z - Math.cos(C.cam) * lejos);
    camara.lookAt(yo.x + Math.sin(C.cam) * 3, 0.9 + yo.y * 0.6, yo.z + Math.cos(C.cam) * 3);
    bObjeto.textContent = C.X ? 'Claxon' : yo.obj ? OBJETOS[yo.obj] : 'Objeto'; bObjeto.classList.toggle('lista', !!yo.obj);
    $('info').textContent = C.X ? C.X.info() : C.intro > 0.4 ? C.pista.P.nombre : `Vuelta ${Math.max(1, Math.min(VUELTAS, yo.vuelta + 1))}/${VUELTAS} · ${lugares().indexOf(yo) + 1}º de ${C.k.length}`;
    moverChispas(dt);
  };

  // --- El menú ---
  $('carreras').onclick = () => {
    const sel = $('karsel'); sel.hidden = !sel.hidden;
    if (sel.hidden) return;
    const elige = $('kpista'), antes = elige.value;
    elige.replaceChildren(...Object.entries(PISTAS).filter(([id]) => id !== 'mar' || Juego.s.nacida && esAcuatico(Juego.s)).map(([id, p]) => new Option(p.nombre, id)));
    if ([...elige.options].some(o => o.value === antes)) elige.value = antes;
  };
  $('karya').onclick = () => empezar($('kpista').value);
  const puede = pista => impide() || (pista === 'mar' && !esAcuatico(Juego.s) ? 'Esa pista es en el fondo del mar y tu Mono no sabe nadar.' : '');
  const paquete = pista => ({ pista: PISTAS[pista] ? pista : 'pueblo', mono: Juego.s });
  function empezarRed(semilla, pista, x, puesta) {
    let rival;
    try { [rival] = Juego.leer(JSON.stringify({ app: 'mono', v: 1, criaturas: [x.mono] })); } catch {}
    if (!rival) { decir('No llegó bien el Mono de tu rival. ¿Tienen la misma versión?'); return lcd(); }
    if (!PISTAS[pista] || pista === 'mar' && !(esAcuatico(Juego.s) && esAcuatico(rival))) pista = 'pueblo';
    empezar(pista, { semilla, puesta, e: rival });
  }

  window.Carreras = { empezar, salir, usar, puede, paquete, empezarRed, mensaje, pistaNombre: p => PISTAS[p]?.nombre || 'Pueblo',
    libre: () => { if (carrera && carrera.fin !== null) salir(); }, cortado: () => { if (carrera?.red) { salir(); decir('Se cerró la conexión.'); lcd(); } }, derrapar: v => derrapando = v, girar };
})();
