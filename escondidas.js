// Escondidas: en primera persona por la plaza del pueblo. Tres Monos se disfrazan de cosas y hay dos minutos para hallarlos.
// Se juega con el teléfono acostado: si la pantalla sigue parada, el juego se gira solo (sirve igual en iPhone o con el giro bloqueado).
window.Escondidas = (() => {
  const DURA = 120, CUANTOS = 3, COSAS_REALES = 15, OJOS = 0.92, PASO = 2.5, ALCANCE = 9, TAU = Math.PI * 2;
  const LIM = [-0.6, -4.7, 13.2, 6]; // la plaza y sus orillas: x1, z1, x2, z2
  const azar = (a = 1, b = 0) => b + Math.random() * (a - b), entre = (v, a, b) => Math.max(a, Math.min(b, v)), una = l => l[Math.floor(Math.random() * l.length)];
  let caja, hud, tapa, dedo, casaLienzo;
  const el = (tag, clase, texto = '', padre) => { const o = document.createElement(tag); if (clase) o.className = clase; if (texto !== '') o.textContent = texto; padre?.append(o); return o; };
  const btn = (texto, f, clase = '') => { const b = el('button', clase, texto); b.onclick = f; return b; };

  // --- Las cosas: un disfraz es exactamente igual a la cosa de verdad ---
  const mide = { maceta: [0.36, 0.95], bote: [0.33, 0.95], barril: [0.38, 0.95], cajas: [0.42, 0.85] };
  const NOMBRE = { maceta: 'una maceta', bote: 'un bote de basura', barril: 'un barril', cajas: 'una caja de fruta' };
  function cosa(tipo) {
    const g = new THREE.Group(), cil = (c, a, b, h, y, n = 14) => poner(g, new THREE.CylinderGeometry(a, b, h, n), c, 0, y, 0), bol = (c, r, x, y, z) => poner(g, new THREE.IcosahedronGeometry(r, 1), c, x, y, z);
    if (tipo === 'maceta') { cil('#c9623a', 0.33, 0.23, 0.44, 0.22); cil('#d9774c', 0.37, 0.37, 0.1, 0.44); cil('#5a3a22', 0.31, 0.31, 0.03, 0.49); for (let i = 0; i < 6; i++) { const a = i * 1.05; bol(i % 2 ? '#4f9f4a' : '#63b356', 0.17, Math.cos(a) * 0.17, 0.62 + (i % 3) * 0.06, Math.sin(a) * 0.17); } for (let i = 0; i < 5; i++) { const a = i * 1.26; bol(['#ff5d8f', '#ffc93c', '#ffffff'][i % 3], 0.075, Math.cos(a) * 0.22, 0.82 + (i % 2) * 0.07, Math.sin(a) * 0.22); } }
    if (tipo === 'bote') { cil('#5f7f92', 0.3, 0.25, 0.72, 0.36); for (const y of [0.18, 0.4, 0.6]) cil('#48687a', 0.305 - (0.72 - y) * 0.03, 0.3 - (0.72 - y) * 0.03, 0.035, y); cil('#7f9fb0', 0.34, 0.34, 0.07, 0.75); poner(g, new THREE.SphereGeometry(0.32, 14, 6, 0, TAU, 0, Math.PI / 2), '#7f9fb0', 0, 0.78, 0).scale.y = 0.35; cil('#3c5563', 0.06, 0.06, 0.07, 0.92, 8); }
    if (tipo === 'barril') { cil('#a8713c', 0.29, 0.355, 0.32, 0.74); cil('#b57c44', 0.355, 0.355, 0.28, 0.46); cil('#a8713c', 0.355, 0.29, 0.32, 0.16); for (const y of [0.13, 0.32, 0.6, 0.79]) cil('#5d6470', y < 0.2 || y > 0.7 ? 0.335 : 0.367, y < 0.2 || y > 0.7 ? 0.335 : 0.367, 0.05, y); cil('#8a5a2e', 0.26, 0.26, 0.02, 0.905); }
    if (tipo === 'cajas') { const t = (c, w, h, d, x, y, z) => poner(g, new THREE.BoxGeometry(w, h, d), c, x, y, z); t('#8a5a2e', 0.7, 0.5, 0.52, 0, 0.27, 0); for (const z of [-0.27, 0.27]) for (const y of [0.1, 0.28, 0.46]) t('#c98d50', 0.76, 0.12, 0.035, 0, y, z); for (const x of [-0.37, 0.37]) for (const y of [0.1, 0.28, 0.46]) t('#c98d50', 0.035, 0.12, 0.54, x, y, 0); for (let i = 0; i < 11; i++) bol(['#ff9a2e', '#e8432e', '#8fce4a'][i % 3], 0.105, -0.25 + (i % 4) * 0.165, 0.56 + (i > 7 ? 0.12 : 0), -0.15 + (i / 4 | 0) * 0.15); }
    return g;
  }
  const ojitos = () => { const g = new THREE.Group(), b = new THREE.MeshBasicMaterial({ color: '#ffffff' }), n = new THREE.MeshBasicMaterial({ color: '#1c1424' }), e = new THREE.SphereGeometry(1, 10, 8); for (const s of [-1, 1]) { const o = new THREE.Mesh(e, b), p = new THREE.Mesh(e, n); o.scale.set(0.085, 0.1, 0.05); o.position.set(s * 0.1, 0, 0); p.scale.set(0.04, 0.055, 0.03); p.position.set(s * 0.1, -0.01, 0.045); g.add(o, p); } g.visible = false; return g; };
  const enojo = () => { const g = new THREE.Group(), n = new THREE.MeshBasicMaterial({ color: '#2a1b3a' }), c = new THREE.BoxGeometry(1, 1, 1); for (const [x, y, w, r] of [[-0.1, 0.07, 0.14, -0.5], [0.1, 0.07, 0.14, 0.5], [-0.1, -0.01, 0.05, 0], [0.1, -0.01, 0.05, 0], [0, -0.12, 0.13, 0]]) { const m = new THREE.Mesh(c, n); m.position.set(x, y, 0); m.scale.set(w, x && y < 0 ? 0.06 : 0.032, 0.03); m.rotation.z = r; g.add(m); } g.visible = false; return g; };

  // --- Ruiditos con lugar: se oyen del lado donde están y más quedito si están lejos ---
  function salida(x, z, fuerza = 1) {
    if (mudo || !audio) return null; const E = escondite, dx = x - E.x, dz = z - E.z, d = Math.hypot(dx, dz), a = audio.createGain(), p = audio.createStereoPanner?.();
    a.gain.value = fuerza * entre(1.15 - d / 11, 0.05, 1); if (p) { p.pan.value = entre((dx * Math.cos(E.gira) - dz * Math.sin(E.gira)) / Math.max(d, 0.5), -1, 1) * 0.95; a.connect(p); p.connect(audio.destination); } else a.connect(audio.destination); return a;
  }
  function tono(s, f0, f1, t0, dur, vol, onda = 'triangle') { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + t0; o.type = onda; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(s); o.start(t); o.stop(t + dur + 0.02); }
  function aire(s, t0, dur, vol, f) { const n = Math.ceil(audio.sampleRate * dur), b = audio.createBuffer(1, n, audio.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const o = audio.createBufferSource(), q = audio.createBiquadFilter(), g = audio.createGain(); o.buffer = b; q.type = 'bandpass'; q.frequency.value = f; q.Q.value = 0.8; g.gain.value = vol; o.connect(q); q.connect(g); g.connect(s); o.start(audio.currentTime + t0); }
  const SONAR = {
    risa: s => [0, 0.11, 0.22, 0.33].forEach((t, i) => tono(s, 900 - i * 70, 620 - i * 40, t, 0.09, 0.16)),
    achu: s => { tono(s, 420, 760, 0, 0.22, 0.1); aire(s, 0.24, 0.26, 0.55, 2600); tono(s, 900, 300, 0.24, 0.16, 0.16, 'sawtooth'); },
    tiembla: s => [0, 0.07, 0.14, 0.21].forEach(t => aire(s, t, 0.05, 0.3, 1300)),
    pasitos: s => [0, 0.12, 0.24, 0.36, 0.48].forEach((t, i) => aire(s, t, 0.05, 0.35, i % 2 ? 500 : 700)),
    oye: s => { tono(s, 300, 190, 0, 0.16, 0.22, 'sawtooth'); tono(s, 240, 140, 0.17, 0.24, 0.22, 'sawtooth'); }
  };
  const suena = (que, c, f) => { const s = salida(c.x, c.z, f); if (s) SONAR[que](s); };

  // --- Armar la plaza ---
  const PARED = (x, z, r) => escondite.muros.some(m => x > m[0] - r && x < m[2] + r && z > m[1] - r && z < m[3] + r);
  function lugar(aparte = 1.15) { // un hueco libre, sin tapar el paso ni pegarse a donde estás
    const E = escondite; for (let i = 0; i < 400; i++) { const x = azar(LIM[2] - 0.6, LIM[0] + 0.6), z = azar(LIM[3] - 0.6, LIM[1] + 0.6); if (PARED(x, z, 0.5) || Math.hypot(x - E.x, z - E.z) < 2.6 || E.cosas.some(c => Math.hypot(c.x - x, c.z - z) < aparte)) continue; return [x, z]; }
    return null;
  }
  function meterCosa(tipo, mono = null) {
    const E = escondite, p = lugar(); if (!p) return; const g = new THREE.Group(), m = cosa(tipo), c = { tipo, mono, g, m, x: p[0], z: p[1], golpe: 0, hallado: false, pista: azar(9, 4), ojea: azar(6, 2), abre: 0, muda: azar(34, 18), brinca: 0 };
    m.rotation.y = azar(TAU); g.add(m); g.position.set(c.x, 0, c.z); c.enojo = enojo(); g.add(c.enojo); if (mono) { c.ojos = ojitos(); g.add(c.ojos); } E.S.add(g); E.cosas.push(c);
  }
  function cerca_(S) { // un lacito alrededor, para que se entienda hasta dónde llega el juego
    const [x1, z1, x2, z2] = LIM, poste = new THREE.CylinderGeometry(0.05, 0.06, 0.62, 6), lazo = new THREE.BoxGeometry(1, 0.035, 0.035), P = [];
    for (let i = 0; i <= 8; i++) { const x = x1 + (x2 - x1) * i / 8; P.push([x, z1 - 0.35], [x, z2 + 0.35]); } for (let i = 1; i < 6; i++) { const z = z1 + (z2 - z1) * i / 6; P.push([x1 - 0.35, z], [x2 + 0.35, z]); }
    const libres = P.filter(([x, z]) => !PARED(x, z, 0.1)); libres.forEach(([x, z], i) => { poner(S, poste, i % 2 ? '#ff5d8f' : '#fff6e0', x, 0.31, z); }); for (const [w, x, z, r] of [[x2 - x1 + 0.7, (x1 + x2) / 2, z1 - 0.35, 0], [x2 - x1 + 0.7, (x1 + x2) / 2, z2 + 0.35, 0], [z2 - z1 + 0.7, x1 - 0.35, (z1 + z2) / 2, 1], [z2 - z1 + 0.7, x2 + 0.35, (z1 + z2) / 2, 1]]) { const m = poner(S, lazo, '#ffd23f', x, 0.52, z); m.scale.x = w; if (r) m.rotation.y = Math.PI / 2; }
  }
  function quienes() { // tu guardería primero; si faltan, entran vecinos
    const l = Juego.todas.filter(e => e !== Juego.s && e.nacida && !e.muerta).sort(() => Math.random() - 0.5).map(e => ({ e, nombre: nombreDe(e) }));
    for (const [, nombre, semilla] of VECINOS) l.push({ nombre, e: { semilla, tipo: null, nacida: true, edad: 150, muerta: false, forma: null } }); return l.slice(0, CUANTOS);
  }
  function armarMundo() {
    const E = escondite, hora = $('lcd').dataset.hora, noche = hora === 'noche'; E.S = new THREE.Scene(); E.S.add(new THREE.AmbientLight(0xffffff, 0.42)); const sol_ = new THREE.DirectionalLight(0xffffff, 0.68); sol_.position.set(2.5, 5, 4); E.S.add(sol_);
    E.P = Pueblito.hacer({ hora, navidad: temporada(), fiesta: fiestaAhora(), muertos: diaDeMuertos() || fiestaAhora()?.[0] === 'muertos', abierta: () => true }); E.S.add(E.P.g); E.muros = E.P.muros;
    const cielo = Brillos.cielo('pueblo', noche ? ['#141a44', '#5a4f8f'] : hora === 'tarde' ? ['#5a62b8', '#ffc08a'] : ['#3f9fe0', '#d8f2f4']); cielo.frustumCulled = false; cielo.renderOrder = -10; E.S.add(cielo);
    E.cam = new THREE.PerspectiveCamera(58, 2, 0.06, 60); E.cam.rotation.order = 'YXZ'; cerca_(E.S);
    const [c1, c2] = Magia.elemento(Juego.s).colores; E.colores = [c1, c2]; E.bolaGeo = new THREE.IcosahedronGeometry(0.11, 1); E.bolaMat = new THREE.MeshBasicMaterial({ color: c2 }); E.auraMat = new THREE.MeshBasicMaterial({ color: c1, transparent: true, opacity: 0.45, depthWrite: false });
    const tipos = Object.keys(mide); quienes().forEach(q => meterCosa(una(tipos), q)); for (let i = 0; i < COSAS_REALES; i++) meterCosa(tipos[i % 4]); E.total = E.cosas.filter(c => c.mono).length;
  }

  // --- Entrar y salir ---
  function pantalla() {
    caja = el('div'); caja.id = 'escondite'; hud = { tiempo: el('div', 'etiempo', '', caja), van: el('div', 'evan', '', caja), dice: el('div', 'edice', '', caja), mira: el('i', 'emira', '', caja), palo: el('div', 'epalo', '', caja), tira: el('button', 'etira', '¡PUM!', caja), pausa: el('button', 'epausa', 'II', caja), ojos: el('div', 'eojos', '', caja) }; el('i', '', '', hud.palo); hud.dice.setAttribute('role', 'status'); hud.pausa.setAttribute('aria-label', 'Pausa');
    tapa = el('div', 'etapa', '', caja); document.body.append(caja); hud.pausa.onclick = pausar;
    hud.tira.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); tirar(); });
    caja.addEventListener('pointerdown', e => { if (!escondite || escondite.fase !== 'busca' || e.target.closest('button')) return; const [x, y] = local(e); const d = dedo; try { caja.setPointerCapture(e.pointerId); } catch {} if (x < ancho() * 0.45 && !d.palo) { d.palo = { id: e.pointerId, x, y, dx: 0, dy: 0 }; hud.palo.style.left = x + 'px'; hud.palo.style.top = y + 'px'; hud.palo.classList.add('ya'); } else if (!d.ve) d.ve = { id: e.pointerId, x, y }; });
    caja.addEventListener('pointermove', e => { const E = escondite, d = dedo; if (!E) return; const [x, y] = local(e);
      if (d.palo?.id === e.pointerId) { let dx = x - d.palo.x, dy = y - d.palo.y; const l = Math.hypot(dx, dy), k = l > 46 ? 46 / l : 1; dx *= k; dy *= k; d.palo.dx = dx / 46; d.palo.dy = dy / 46; hud.palo.firstChild.style.transform = `translate(${dx}px,${dy}px)`; }
      else if (d.ve?.id === e.pointerId) { E.gira -= (x - d.ve.x) * 0.0062; E.sube = entre(E.sube - (y - d.ve.y) * 0.0045, -0.75, 0.5); d.ve.x = x; d.ve.y = y; } });
    const suelta = e => { if (dedo.palo?.id === e.pointerId) { dedo.palo = null; hud.palo.classList.remove('ya'); hud.palo.firstChild.style.transform = ''; } if (dedo.ve?.id === e.pointerId) dedo.ve = null; }; for (const n of ['pointerup', 'pointercancel']) caja.addEventListener(n, suelta);
  }
  const parado = () => innerHeight > innerWidth, ancho = () => parado() ? innerHeight : innerWidth, alto_ = () => parado() ? innerWidth : innerHeight;
  const local = e => parado() ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY];
  function medir() {
    const E = escondite; if (!E) return; const w = ancho(), h = alto_(); caja.classList.toggle('girada', parado()); caja.style.width = w + 'px'; caja.style.height = h + 'px'; const px = Math.round(Math.min(w * Math.min(devicePixelRatio || 1, 1.5), limpio ? 860 : 380) * E.finura); render.setSize(px, Math.round(px * h / w), false); caja.classList.toggle('retro', !limpio); E.cam.aspect = w / h; E.cam.updateProjectionMatrix();
  }
  function entrar() {
    if (ocupado()) return; const s = Juego.s, no = !s.nacida ? 'Primero tiene que nacer.' : !s.muerta && s.durmiendo ? 'Está dormido. Tócalo dos veces para despertarlo.' : !s.muerta && s.enfermo ? 'Está enfermito. Cuídalo primero.' : !s.muerta && s.n.energia < 15 ? 'Está cansado. Que duerma un rato.' : null;
    if (no) { sonar('no'); decir(no); irA(null); return lcd(); }
    irA(null); cerrar(); accion = null; if (!caja) pantalla(); escondite = { fase: 'portada', finura: 1, lentos: 0, vistos: 0, x: 9.9, z: 4.4, gira: 0.9, sube: -0.05, vx: 0, vz: 0, cosas: [], balas: [], fx: [], halla: 0, queda: DURA, frio: 0, multa: 0, antes: 0 };
    dedo = { palo: null, ve: null, teclas: {} }; caja.hidden = false; hud.ojos.hidden = true; hud.ojos.textContent = ''; casaLienzo = render.domElement.parentNode; caja.prepend(render.domElement); armarMundo(); medir(); portada();
  }
  function limpiar() { const E = escondite; if (!E.S) return; E.P.soltar(); E.S.traverse(o => { o.geometry?.dispose(); }); E.bolaMat.dispose(); E.auraMat.dispose(); E.S = null; }
  function salir() { if (!escondite) return; limpiar(); escondite = null; caja.hidden = true; casaLienzo.append(render.domElement); pintarLook(); ajustar(); lcd(); }
  function mostrarTapa(...hijos) { tapa.hidden = !hijos.length; tapa.replaceChildren(...hijos); caja.classList.toggle('quieta', !!hijos.length); if (hijos.length) soltarDedos(); }
  const soltarDedos = () => { dedo.palo = dedo.ve = null; hud.palo.classList.remove('ya'); hud.palo.firstChild.style.transform = ''; };
  function portada() {
    const r = bolsa.escondidas, l = el('ul'); for (const x of ['Dedo izquierdo: caminas', 'Dedo derecho: volteas', '¡PUM! le tiras a lo sospechoso']) el('li', '', x, l);
    mostrarTapa(el('h1', '', 'ESCONDIDAS'), el('p', '', `Tres Monos se disfrazaron de cosas. Tienes ${DURA / 60} minutos.`), l, el('p', '', 'Tiemblan, estornudan y se ríen. Con audífonos se oye de qué lado.'), ...(r?.mejor ? [el('p', 'erec', `Récord: los tres en ${r.mejor} s`)] : []), btn('¡A contar!', contar, 'egrande'), btn('Salir', salir));
  }
  function contar() {
    const E = escondite; if (!Juego.s.muerta) { Juego.s.n.energia = Math.max(0, Juego.s.n.energia - 5); Juego.guardar(); } mostrarTapa(); E.fase = 'cuenta'; E.cuenta = 0; hud.ojos.hidden = false; decirle('');
  }
  function pausar() { const E = escondite; if (!E || E.fase !== 'busca') return; E.fase = 'pausa'; mostrarTapa(el('h1', '', 'PAUSA'), btn('Seguir', () => { mostrarTapa(); E.fase = 'busca'; E.antes = 0; }, 'egrande'), btn('Rendirme', () => acabar(false))); }
  function decirle(texto, s = 2.4) { if (hud.dice.textContent !== texto) hud.dice.textContent = texto; hud.dice.hidden = !texto; escondite.calla = s; }
  function acabar(gano) {
    const E = escondite, r = bolsa.escondidas ??= { n: 0, mejor: 0 }, tardo = Math.round(DURA - E.queda); E.fase = 'final'; r.n++; const record = gano && (!r.mejor || tardo < r.mejor); if (record) r.mejor = tardo;
    const cup = E.halla * 12 + (gano ? Math.round(Math.max(0, E.queda) / 5) : 0), da = Aviones.cobrar(cup); guardarBolsa(); if (!Juego.s.muerta) Juego.s.n.animo = Math.min(100, Juego.s.n.animo + 4 + E.halla * 3); Juego.guardar(); gano ? SONIDOS.gana() : SONIDOS.falla(); if (gano) window.evento?.('ganar');
    const faltan = E.cosas.filter(c => c.mono && !c.hallado); for (const c of faltan) revelar(c, false);
    mostrarTapa(el('h1', '', gano ? '¡LOS HALLASTE!' : E.halla ? `HALLASTE ${E.halla} DE ${E.total}` : 'TE GANARON'), el('p', record ? 'erec' : '', gano ? `En ${tardo} segundos.${record ? ' ¡Nuevo récord!' : ` Récord: ${r.mejor} s.`}` : `${faltan.map(c => `${c.mono.nombre} era ${NOMBRE[c.tipo]}`).join('. ')}.`), el('p', 'erec', da ? `+${da} cupones` : cup ? 'Ya juntaste los cupones de hoy.' : 'Sin cupones esta vez.'), btn('Otra vez', otra, 'egrande'), btn('Salir', salir));
  }
  function otra() { salir(); entrar(); if (escondite) contar(); }

  // --- Tirar el poder ---
  function tirar() {
    const E = escondite; if (!E || E.fase !== 'busca' || E.frio > 0) return; E.frio = 0.45; const d = new THREE.Vector3(0, 0, -1).applyQuaternion(E.cam.quaternion), g = new THREE.Group(), a = new THREE.Mesh(E.bolaGeo, E.auraMat); a.scale.setScalar(1.8); g.add(new THREE.Mesh(E.bolaGeo, E.bolaMat), a);
    // sale de la mano pero va derechito a la mira
    const ojo = E.cam.position, sale = new THREE.Vector3(0.22, -0.2, -0.35).applyQuaternion(E.cam.quaternion).add(ojo), va = ojo.clone().addScaledVector(d, 6).sub(sale).normalize(); g.position.copy(sale); E.S.add(g); E.balas.push({ g, va, d: 0 }); nota(900, 240, 0.13, 0, 'square'); nota(1500, 500, 0.08, 0.02, 'triangle'); navigator.vibrate?.(15);
  }
  function polvo(x, y, z, colores, n) { const E = escondite; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(E.bolaGeo, new THREE.MeshBasicMaterial({ color: una(colores), transparent: true })); m.position.set(x, y, z); m.scale.setScalar(azar(0.9, 0.35)); E.S.add(m); E.fx.push({ m, v: [azar(2.2, -2.2), azar(3, 0.6), azar(2.2, -2.2)], t: 0, dura: azar(0.8, 0.45) }); } }
  function golpear(c) {
    const E = escondite; if (c.hallado) return;
    if (c.mono) { revelar(c, true); E.halla++; pintarHud(); decirle(`¡${c.mono.nombre} era ${NOMBRE[c.tipo]}!`, 2.6); SONIDOS.gana(); navigator.vibrate?.([30, 40, 60]); if (E.halla >= E.total) { E.fase = 'gana'; E.fin = 2; } return; }
    c.golpe = 1.6; E.queda = Math.max(0.1, E.queda - 5); E.multa = 1; suena('oye', c); decirle(una(['¡Oye! Yo sí soy de verdad. −5 s', '¡Respeta a las cosas! −5 s', '¿Y yo qué te hice? −5 s']), 2); pintarHud();
  }
  function revelar(c, festeja) { const E = escondite; c.hallado = true; c.m.visible = false; if (c.ojos) c.ojos.visible = false; polvo(c.x, 0.5, c.z, ['#ffffff', '#fff0c8', ...E.colores], festeja ? 16 : 8); c.v = habitante(c.mono.e); c.g.add(c.v.grupo); c.t = 0; }

  // --- Cada cuadro ---
  function pintarHud() { const E = escondite, q = Math.max(0, Math.ceil(E.queda)), a = `${Math.floor(q / 60)}:${String(q % 60).padStart(2, '0')}`; if (hud.tiempo.textContent !== a) hud.tiempo.textContent = a; const v = `${E.halla} de ${E.total}`; if (hud.van.textContent !== v) hud.van.textContent = v; hud.tiempo.classList.toggle('poco', E.queda < 20 || E.multa > 0); }
  function visible(c) { const E = escondite, a = Math.atan2(-(c.x - E.x), -(c.z - E.z)) - E.gira; return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.95; }
  function pistas(c, dt) {
    const E = escondite, d = Math.hypot(c.x - E.x, c.z - E.z), ve = visible(c);
    // tiemblan, estornudan o se ríen; de cerca les gana más la risa
    if ((c.pista -= dt * (d < 2.4 ? 2 : 1)) < 0) { c.que = d < 2.4 ? una(['risa', 'tiembla']) : una(['tiembla', 'achu', 'risa']); c.pista = azar(10, 5.5); c.temblor = c.que === 'achu' ? 0.5 : 0.7; suena(c.que, c, 1.1); if (c.que === 'achu') c.salto = 0.3; }
    // si no están tan cerca, se asoman a verte
    if (c.abre > 0) c.abre -= dt; else if ((c.ojea -= dt) < 0) { c.ojea = azar(7, 3.5); if (d > 2.6) c.abre = 0.9; }
    c.ojos.visible = c.abre > 0 && !(c.abre > 0.42 && c.abre < 0.5); if (c.ojos.visible) { const a = Math.atan2(E.x - c.x, E.z - c.z), R = mide[c.tipo][0] + 0.02; c.ojos.position.set(Math.sin(a) * R, mide[c.tipo][1] * 0.42, Math.cos(a) * R); c.ojos.rotation.y = a; }
    // y cuando no los ves, se cambian de lugar
    if ((c.muda -= dt) < 0) { if (ve || d < 3.5) c.muda = 1.5; else { const p = lugar(); if (p) { suena('pasitos', c, 1.2); c.x = p[0]; c.z = p[1]; c.g.position.set(c.x, 0, c.z); } c.muda = azar(40, 24); } }
  }
  function cuadro(tt) {
    const E = escondite, dt = E.antes ? entre(tt - E.antes, 0, 0.08) : 0.016, crudo = E.antes ? tt - E.antes : 0.016; E.antes = tt; if (!E.S) return;
    if (E.fase === 'cuenta') { const n = Math.floor(E.cuenta / 0.5) + 1; E.cuenta += dt; const m = Math.floor(E.cuenta / 0.5) + 1; if (n !== m || !hud.ojos.textContent) { hud.ojos.textContent = m > 10 ? '¡Ahí voy!' : m; if (m <= 10) nota(330 + m * 22, 330 + m * 22, 0.09, 0, 'triangle'); else SONIDOS.entrada(); } if (E.cuenta > 5.6) { hud.ojos.hidden = true; hud.ojos.textContent = ''; E.fase = 'busca'; pintarHud(); decirle('Busca lo que se mueva solito…', 3); } }
    const juega = E.fase === 'busca', T = dedo.teclas; let mx = dedo.palo?.dx || (T.d ? 1 : 0) - (T.a ? 1 : 0), mz = dedo.palo?.dy || (T.s ? 1 : 0) - (T.w ? 1 : 0); if (!juega) mx = mz = 0; const l = Math.hypot(mx, mz); if (l > 1) { mx /= l; mz /= l; }
    { const s = Math.sin(E.gira), c = Math.cos(E.gira), k = Math.min(1, dt * 11); E.vx += ((mx * c + mz * s) * PASO - E.vx) * k; E.vz += ((mz * c - mx * s) * PASO - E.vz) * k; const libre = (x, z) => x > LIM[0] && x < LIM[2] && z > LIM[1] && z < LIM[3] && !PARED(x, z, 0.24) && !E.cosas.some(q => !q.hallado && Math.hypot(q.x - x, q.z - z) < mide[q.tipo][0] + 0.2 && Math.hypot(q.x - x, q.z - z) < Math.hypot(q.x - E.x, q.z - E.z)); if (libre(E.x + E.vx * dt, E.z)) E.x += E.vx * dt; if (libre(E.x, E.z + E.vz * dt)) E.z += E.vz * dt; }
    if (juega) { E.queda -= dt; E.multa -= dt; E.frio -= dt; if (E.calla > 0 && (E.calla -= dt) <= 0) decirle(''); pintarHud(); if (E.queda <= 0) acabar(false); }
    if (E.fase === 'gana' && (E.fin -= dt) < 0) acabar(true);
    if (E.fase === 'final' || E.fase === 'portada') E.gira += dt * 0.12;
    E.cam.position.set(E.x, OJOS, E.z); E.cam.rotation.set(E.sube, E.gira, 0); E.cam.updateMatrixWorld();
    for (const c of E.cosas) {
      if (c.mono && !c.hallado && juega) pistas(c, dt);
      if (c.temblor > 0) c.temblor -= dt; if (c.salto > 0) c.salto -= dt; if (c.golpe > 0) c.golpe -= dt; const tiembla = c.temblor > 0 || c.golpe > 1.1; c.m.rotation.z = tiembla ? Math.sin(tt * 46) * 0.05 : 0; c.m.position.y = c.salto > 0 ? Math.sin(c.salto / 0.3 * Math.PI) * 0.14 : 0;
      c.enojo.visible = c.golpe > 0; if (c.enojo.visible) { const a = Math.atan2(E.x - c.x, E.z - c.z), R = mide[c.tipo][0] + 0.03; c.enojo.position.set(Math.sin(a) * R, mide[c.tipo][1] * 0.45, Math.cos(a) * R); c.enojo.rotation.y = a; }
      if (c.v) { c.t += dt; c.v.grupo.position.y = Math.abs(Math.sin(c.t * 7)) * 0.28 * Math.max(0.25, 1 - c.t * 0.25); c.v.grupo.rotation.y = Math.atan2(E.x - c.x, E.z - c.z); c.v.brazos.forEach(x => x.g.rotation.z = x.base + Math.sin(tt * 12) * 0.5); for (const b in c.v.boca) c.v.boca[b].visible = b === 'open'; }
    }
    for (const b of E.balas) { const pasos = 4, k = 15 * dt / pasos; for (let i = 0; i < pasos && !b.fin; i++) { b.g.position.addScaledVector(b.va, k); b.d += k; const p = b.g.position, c = E.cosas.find(c => !c.hallado && p.y < mide[c.tipo][1] + 0.12 && Math.hypot(c.x - p.x, c.z - p.z) < mide[c.tipo][0] + 0.1); if (c) { b.fin = true; polvo(p.x, p.y, p.z, E.colores, 7); golpear(c); } else if (b.d > ALCANCE || p.y < 0.03 || p.y < 1.5 && PARED(p.x, p.z, 0)) { b.fin = true; polvo(p.x, Math.max(0.05, p.y), p.z, E.colores, 5); } } if (b.fin) E.S.remove(b.g); } E.balas = E.balas.filter(b => !b.fin);
    for (const f of E.fx) { f.t += dt; f.v[1] -= 6 * dt; f.m.position.x += f.v[0] * dt; f.m.position.y += f.v[1] * dt; f.m.position.z += f.v[2] * dt; f.m.material.opacity = 1 - f.t / f.dura; if (f.t >= f.dura) { E.S.remove(f.m); f.m.material.dispose(); f.fuera = true; } } E.fx = E.fx.filter(f => !f.fuera);
    E.P.cuadro(tt, dt, E.x, E.z, E.cosas.slice(0, 14).map(c => [c.x, c.z, mide[c.tipo][0] * 1.15]));
    render.render(E.S, E.cam);
    // si el teléfono va apurado, se baja tantito la finura
    if (juega && crudo < 0.4) { E.vistos++; if (crudo > 0.036) E.lentos++; if (E.vistos >= 80) { if (E.lentos > 44 && E.finura > 0.5) { E.finura *= 0.8; medir(); } E.vistos = E.lentos = 0; } }
  }
  addEventListener('resize', () => { if (escondite) setTimeout(medir, 90); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pausar(); });
  const tecla = si => e => { if (!escondite) return; const k = { ArrowUp: 'w', ArrowDown: 's', ArrowLeft: 'a', ArrowRight: 'd' }[e.key] || e.key.toLowerCase(); if ('wasd'.includes(k)) dedo.teclas[k] = si; if (si && e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); tirar(); } };
  addEventListener('keydown', tecla(true)); addEventListener('keyup', tecla(false));
  $('escondidasbtn').onclick = entrar;
  return { entrar, salir, cuadro, tirar };
})();
