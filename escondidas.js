// Escondidas: en primera persona por la plaza del pueblo. Tres Monos se disfrazan de cosas y hay dos minutos para hallarlos.
// Entre dos teléfonos se turnan: uno busca y el otro escoge disfraz y se esconde; gana quien aguante más (mensajes { t: 'escon', k, ... }).
// Se juega con el teléfono acostado: si la pantalla sigue parada, el juego se gira solo (sirve igual en iPhone o con el giro bloqueado).
window.Escondidas = (() => {
  const DURA = 120, CUANTOS = 3, COSAS_REALES = 15, OJOS = 0.92, PASO = 2.5, ALCANCE = 9, TAU = Math.PI * 2;
  const TIPOS = ['maceta', 'bote', 'barril', 'cajas'], CUENTA = 20, RUIDO = 20, INICIO = [9.9, 4.4]; // entre dos: segundos para esconderse y cada cuánto se te sale un ruidito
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
    if (mudo || !audio) return null; const E = escondite, dx = x - E.x, dz = z - E.z, d = Math.hypot(dx, dz), a = audio.createGain(), p = audio.createStereoPanner?.(); setTimeout(() => { a.disconnect(); p?.disconnect(); }, 1500);
    a.gain.value = fuerza * entre(1.15 - d / 11, 0.05, 1); if (p) { p.pan.value = entre((dx * Math.cos(E.gira) - dz * Math.sin(E.gira)) / Math.max(d, 0.5), -1, 1) * 0.95; a.connect(p); p.connect(audio.destination); } else a.connect(audio.destination); return a;
  }
  function tono(s, f0, f1, t0, dur, vol, onda = 'triangle') { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + t0; o.type = onda; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(s); o.start(t); o.stop(t + dur + 0.02); }
  function aire(s, t0, dur, vol, f) { const n = Math.ceil(audio.sampleRate * dur), b = audio.createBuffer(1, n, audio.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const o = audio.createBufferSource(), q = audio.createBiquadFilter(), g = audio.createGain(); o.buffer = b; q.type = 'bandpass'; q.frequency.value = f; q.Q.value = 0.8; g.gain.value = vol; o.connect(q); q.connect(g); g.connect(s); o.start(audio.currentTime + t0); }
  const SONAR = {
    risa: s => [0, 0.11, 0.22, 0.33].forEach((t, i) => tono(s, 900 - i * 70, 620 - i * 40, t, 0.09, 0.16)),
    achu: s => { tono(s, 420, 760, 0, 0.22, 0.1); aire(s, 0.24, 0.26, 0.55, 2600); tono(s, 900, 300, 0.24, 0.16, 0.16, 'sawtooth'); },
    tiembla: s => [0, 0.07, 0.14, 0.21].forEach(t => aire(s, t, 0.05, 0.3, 1300)),
    pasitos: s => [0, 0.12, 0.24, 0.36, 0.48].forEach((t, i) => aire(s, t, 0.05, 0.35, i % 2 ? 500 : 700)),
    uhah: (s, k = 1) => [[300, 430, 0, 0.1], [300, 430, 0.15, 0.1], [430, 820, 0.31, 0.2], [820, 480, 0.52, 0.16]].forEach(([a, b, t, d]) => { tono(s, a * k, b * k, t, d, 0.2, 'sawtooth'); tono(s, a * k * 0.5, b * k * 0.5, t, d, 0.16); }), // cada Mono con su tono
    oye: s => { tono(s, 300, 190, 0, 0.16, 0.22, 'sawtooth'); tono(s, 240, 140, 0.17, 0.24, 0.22, 'sawtooth'); }
  };
  const suena = (que, c, f) => { const s = salida(c.x, c.z, f); if (s) SONAR[que](s, c.mono ? 0.8 + (c.mono.e.semilla >>> 0) % 7 * 0.09 : 1); };

  // --- Armar la plaza ---
  const PARED = (x, z, r) => escondite.muros.some(m => x > m[0] - r && x < m[2] + r && z > m[1] - r && z < m[3] + r);
  function lugar(aparte = 1.15) { // un hueco libre, sin tapar el paso ni pegarse a donde estás
    const E = escondite; for (let i = 0; i < 400; i++) { const x = azar(LIM[2] - 0.6, LIM[0] + 0.6), z = azar(LIM[3] - 0.6, LIM[1] + 0.6); if (PARED(x, z, 0.5) || Math.hypot(x - E.x, z - E.z) < 2.6 || E.cosas.some(c => Math.hypot(c.x - x, c.z - z) < aparte)) continue; return [x, z]; }
    return null;
  }
  function meterCosa(tipo, mono = null) { const p = lugar(); if (p) ponerCosa(tipo, p[0], p[1], azar(TAU), mono); }
  function ponerCosa(tipo, x, z, giro, mono = null) {
    const E = escondite, p = [x, z], g = new THREE.Group(), m = cosa(tipo), c = { tipo, mono, g, m, x: p[0], z: p[1], golpe: 0, hallado: false, pista: azar(9, 4), ojea: azar(6, 2), abre: 0, muda: azar(34, 18), brinca: 0 };
    m.rotation.y = giro; g.add(m); g.position.set(c.x, 0, c.z); c.enojo = enojo(); g.add(c.enojo); if (mono) { c.ojos = ojitos(); g.add(c.ojos); } E.S.add(g); E.cosas.push(c); return c;
  }
  function cerca_(S) { // un lacito alrededor, para que se entienda hasta dónde llega el juego
    const [x1, z1, x2, z2] = LIM, poste = new THREE.CylinderGeometry(0.05, 0.06, 0.62, 6), lazo = new THREE.BoxGeometry(1, 0.035, 0.035), P = [];
    for (let i = 0; i <= 8; i++) { const x = x1 + (x2 - x1) * i / 8; P.push([x, z1 - 0.35], [x, z2 + 0.35]); } for (let i = 1; i < 6; i++) { const z = z1 + (z2 - z1) * i / 6; P.push([x1 - 0.35, z], [x2 + 0.35, z]); }
    const libres = P.filter(([x, z]) => !PARED(x, z, 0.1)); libres.forEach(([x, z], i) => { poner(S, poste, i % 2 ? '#ff5d8f' : '#fff6e0', x, 0.31, z); }); for (const [w, x, z, r] of [[x2 - x1 + 0.7, (x1 + x2) / 2, z1 - 0.35, 0], [x2 - x1 + 0.7, (x1 + x2) / 2, z2 + 0.35, 0], [z2 - z1 + 0.7, x1 - 0.35, (z1 + z2) / 2, 1], [z2 - z1 + 0.7, x2 + 0.35, (z1 + z2) / 2, 1]]) { const m = poner(S, lazo, '#ffd23f', x, 0.52, z); m.scale.x = w; if (r) m.rotation.y = Math.PI / 2; }
  }
  function quienes() { // tu guardería primero; si faltan, entran vecinos
    const l = Juego.presentes.filter(e => e !== Juego.s && e.nacida && !e.muerta).sort(() => Math.random() - 0.5).map(e => ({ e, nombre: nombreDe(e) }));
    for (const [, nombre, semilla] of VECINOS) l.push({ nombre, e: { semilla, tipo: null, nacida: true, edad: 150, muerta: false, forma: null } }); return l.slice(0, CUANTOS);
  }
  function armarMundo() {
    const E = escondite, hora = $('lcd').dataset.hora, noche = hora === 'noche'; E.S = new THREE.Scene(); E.S.add(new THREE.AmbientLight(0xffffff, 0.42 * Math.PI)); const sol_ = new THREE.DirectionalLight(0xffffff, 0.68 * Math.PI); sol_.position.set(2.5, 5, 4); E.S.add(sol_);
    E.P = Pueblito.hacer({ hora, navidad: temporada(), fiesta: fiestaAhora(), muertos: diaDeMuertos() || fiestaAhora()?.[0] === 'muertos', abierta: () => true }); E.S.add(E.P.g); E.muros = E.P.muros;
    const cielo = Brillos.cielo('pueblo', noche ? ['#141a44', '#5a4f8f'] : hora === 'tarde' ? ['#5a62b8', '#ffc08a'] : ['#3f9fe0', '#d8f2f4']); cielo.frustumCulled = false; cielo.renderOrder = -10; E.S.add(cielo);
    E.cam = new THREE.PerspectiveCamera(58, 2, 0.06, 60); E.cam.rotation.order = 'YXZ'; cerca_(E.S);
    const [c1, c2] = Magia.elemento(Juego.s).colores; E.colores = [c1, c2]; E.bolaGeo = new THREE.IcosahedronGeometry(0.11, 1); E.bolaMat = new THREE.MeshBasicMaterial({ color: c2 }); E.auraMat = new THREE.MeshBasicMaterial({ color: c1, transparent: true, opacity: 0.45, depthWrite: false });
    if (E.red) return; const tipos = Object.keys(mide); quienes().forEach(q => meterCosa(una(tipos), q)); for (let i = 0; i < COSAS_REALES; i++) meterCosa(tipos[i % 4]); E.total = E.cosas.filter(c => c.mono).length;
  }

  // --- Entrar y salir ---
  function pantalla() {
    caja = el('div'); caja.id = 'escondite'; hud = { tiempo: el('div', 'etiempo', '', caja), van: el('div', 'evan', '', caja), dice: el('div', 'edice', '', caja), mira: el('i', 'emira', '', caja), palo: el('div', 'epalo', '', caja), tira: el('button', 'etira', '¡PUM!', caja), pausa: el('button', 'epausa', 'II', caja), ojos: el('div', 'eojos', '', caja), ropa: el('div', 'eropa', '', caja), shh: el('div', 'eshh', '¡Shhh! ¡Te van a escuchar!', caja), nivel: el('div', 'enivel', '', caja) }; el('i', '', '', hud.nivel); hud.shh.hidden = hud.nivel.hidden = true; for (const [t_, n] of [['maceta', 'Maceta'], ['bote', 'Bote'], ['barril', 'Barril'], ['cajas', 'Fruta']]) { const b = el('button', '', n, hud.ropa); b.dataset.t = t_; b.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); disfrazar(t_); }); } el('i', '', '', hud.palo); hud.dice.setAttribute('role', 'status'); hud.pausa.setAttribute('aria-label', 'Pausa');
    tapa = el('div', 'etapa', '', caja); document.body.append(caja); hud.pausa.onclick = pausar;
    hud.tira.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); tirar(); });
    caja.addEventListener('pointerdown', e => { if (!escondite || !puedeMover() || e.target.closest('button')) return; const [x, y] = local(e); const d = dedo; try { caja.setPointerCapture(e.pointerId); } catch {} if (x < ancho() * 0.45 && !d.palo) { d.palo = { id: e.pointerId, x, y, dx: 0, dy: 0 }; hud.palo.style.left = x + 'px'; hud.palo.style.top = y + 'px'; hud.palo.classList.add('ya'); } else if (!d.ve) d.ve = { id: e.pointerId, x, y }; });
    caja.addEventListener('pointermove', e => { const E = escondite, d = dedo; if (!E) return; const [x, y] = local(e);
      if (d.palo?.id === e.pointerId) { let dx = x - d.palo.x, dy = y - d.palo.y; const l = Math.hypot(dx, dy), k = l > 46 ? 46 / l : 1; dx *= k; dy *= k; d.palo.dx = dx / 46; d.palo.dy = dy / 46; hud.palo.firstChild.style.transform = `translate(${dx}px,${dy}px)`; }
      else if (d.ve?.id === e.pointerId) { E.gira -= (x - d.ve.x) * 0.0062; E.sube = entre(E.sube - (y - d.ve.y) * 0.0045, -0.75, E.red && !E.busco ? 0.1 : 0.5); d.ve.x = x; d.ve.y = y; } });
    const suelta = e => { if (dedo.palo?.id === e.pointerId) { dedo.palo = null; hud.palo.classList.remove('ya'); hud.palo.firstChild.style.transform = ''; } if (dedo.ve?.id === e.pointerId) dedo.ve = null; }; for (const n of ['pointerup', 'pointercancel']) caja.addEventListener(n, suelta);
  }
  const puedeMover = () => { const E = escondite; return E.fase === 'busca' || !!E.red && !E.busco && E.fase === 'cuenta'; };
  const parado = () => innerHeight > innerWidth, ancho = () => parado() ? innerHeight : innerWidth, alto_ = () => parado() ? innerWidth : innerHeight;
  const local = e => parado() ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY];
  function medir() {
    const E = escondite; if (!E) return; const w = ancho(), h = alto_(); caja.classList.toggle('girada', parado()); caja.style.width = w + 'px'; caja.style.height = h + 'px'; const px = Math.round(Math.min(w * Math.min(devicePixelRatio || 1, 1.5), limpio ? 860 : 380) * (Graficos.fija ?? E.finura)); render.setSize(px, Math.round(px * h / w), false); caja.classList.toggle('retro', !limpio); E.cam.aspect = w / h; E.cam.updateProjectionMatrix();
  }
  const impide = () => { const s = Juego.s; return !s.nacida ? 'Primero tiene que nacer.' : !s.muerta && s.durmiendo ? 'Está dormido. Tócalo dos veces para despertarlo.' : !s.muerta && s.enfermo ? 'Está enfermito. Cuídalo primero.' : !s.muerta && s.n.energia < 15 ? 'Está cansado. Que duerma un rato.' : null; };
  function entrar() { if (ocupado()) return; const no = impide(); if (no) { sonar('no'); decir(no); irA(null); return lcd(); } abrir(null); portada(); }
  function abrir(red) {
    irA(null); cerrar(); accion = null; if (!caja) pantalla(); escondite = { red, busco: true, fase: 'portada', finura: 1, vigila: Graficos.vigia(36), x: INICIO[0], z: INICIO[1], gira: 0.9, sube: -0.05, vx: 0, vz: 0, cosas: [], balas: [], fx: [], halla: 0, queda: DURA, frio: 0, multa: 0, antes: 0 };
    dedo = { palo: null, ve: null, teclas: {} }; caja.hidden = false; hud.ojos.hidden = true; hud.ojos.textContent = ''; casaLienzo = render.domElement.parentNode; caja.prepend(render.domElement); hud.ropa.hidden = true; hud.tira.textContent = '¡PUM!'; caja.classList.remove('escondido'); armarMundo(); medir();
  }
  function limpiar() { const E = escondite; if (!E.S) return; E.P.soltar(); E.S.traverse(o => { o.geometry?.dispose(); }); E.bolaMat.dispose(); E.auraMat.dispose(); E.S = null; }
  function salir() { if (!escondite) return; soltarMic(); hud.shh.hidden = hud.nivel.hidden = true; limpiar(); escondite = null; caja.hidden = true; casaLienzo.append(render.domElement); pintarLook(); ajustar(); lcd(); }
  function mostrarTapa(...hijos) { tapa.hidden = !hijos.length; tapa.replaceChildren(...hijos); caja.classList.toggle('quieta', !!hijos.length); if (hijos.length) soltarDedos(); }
  const soltarDedos = () => { dedo.palo = dedo.ve = null; hud.palo.classList.remove('ya'); hud.palo.firstChild.style.transform = ''; };
  function portada() {
    const r = bolsa.escondidas, l = el('ul'); for (const x of ['Dedo izquierdo: caminas', 'Dedo derecho: volteas', '¡PUM! le tiras a lo sospechoso']) el('li', '', x, l);
    mostrarTapa(el('h1', '', 'ESCONDIDAS'), el('p', '', `Tres Monos se disfrazaron de cosas. Tienes ${DURA / 60} minutos.`), l, el('p', '', 'Tiemblan, estornudan y se ríen. Con audífonos se oye de qué lado.'), ...(r?.mejor ? [el('p', 'erec', `Récord: los tres en ${r.mejor} s`)] : []), btn('¡A contar!', contar, 'egrande'), btn('Con otro teléfono', () => { salir(); if (hayRed()) return invitarMesa('escondidas'); irA('jugar'); $('otrotel').click(); redDice('Conéctense y vuelvan a tocar Escondidas.'); }), btn('Salir', salir));
  }
  function contar() {
    const E = escondite; if (!Juego.s.muerta) { Juego.s.n.energia = Math.max(0, Juego.s.n.energia - 5); Juego.guardar(); } mostrarTapa(); E.fase = 'cuenta'; E.cuenta = 0; hud.ojos.hidden = false; decirle('');
  }
  const btnGraficos = () => { const b = btn(Graficos.texto, () => { Graficos.sigue(); b.textContent = Graficos.texto; }); return b; };
  function pausar() { const E = escondite; if (!E) return; if (E.red) { if (!document.hidden) irse(); return; } if (E.fase !== 'busca') return; E.fase = 'pausa'; mostrarTapa(el('h1', '', 'PAUSA'), btn('Seguir', () => { mostrarTapa(); E.fase = 'busca'; E.antes = 0; }, 'egrande'), btnGraficos(), btn('Rendirme', () => acabar(false))); }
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
    const E = escondite; if (E?.red && !E.busco) return burlar(); if (!E || E.fase !== 'busca' || E.frio > 0) return; E.frio = 0.45; const d = new THREE.Vector3(0, 0, -1).applyQuaternion(E.cam.quaternion), g = new THREE.Group(), a = new THREE.Mesh(E.bolaGeo, E.auraMat); a.scale.setScalar(1.8); g.add(new THREE.Mesh(E.bolaGeo, E.bolaMat), a);
    // sale de la mano pero va derechito a la mira
    const ojo = E.cam.position, sale = new THREE.Vector3(0.22, -0.2, -0.35).applyQuaternion(E.cam.quaternion).add(ojo), va = ojo.clone().addScaledVector(d, 6).sub(sale).normalize(); g.position.copy(sale); E.S.add(g); E.balas.push({ g, va, d: 0 }); if (E.red) mandar({ k: 'tiro', p: sale.toArray(), v: va.toArray() }); nota(900, 240, 0.13, 0, 'square'); nota(1500, 500, 0.08, 0.02, 'triangle'); navigator.vibrate?.(15);
  }
  function polvo(x, y, z, colores, n) { const E = escondite; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(E.bolaGeo, new THREE.MeshBasicMaterial({ color: una(colores), transparent: true })); m.position.set(x, y, z); m.scale.setScalar(azar(0.9, 0.35)); E.S.add(m); E.fx.push({ m, v: [azar(2.2, -2.2), azar(3, 0.6), azar(2.2, -2.2)], t: 0, dura: azar(0.8, 0.45) }); } }
  function golpear(c) {
    const E = escondite; if (c.hallado) return;
    if (c.yo) return pillado(c);
    if (E.red) mandar({ k: c.mono ? 'bh' : 'oye', i: E.cosas.indexOf(c) }); // el otro también lo ve
    if (E.red && c.mono) { revelar(c, true); decirle(`Era ${c.mono.nombre}. Sigue buscando.`, 2.6); return sonar('nace'); }
    if (c.mono) { revelar(c, true); E.halla++; pintarHud(); decirle(`¡${c.mono.nombre} era ${NOMBRE[c.tipo]}!`, 2.6); SONIDOS.gana(); navigator.vibrate?.([30, 40, 60]); if (E.halla >= E.total) { E.fase = 'gana'; E.fin = 2; } return; }
    c.golpe = 1.6; E.queda = Math.max(0.1, E.queda - 5); E.multa = 1; suena('oye', c); decirle(una(['¡Oye! Yo sí soy de verdad. −5 s', '¡Respeta a las cosas! −5 s', '¿Y yo qué te hice? −5 s']), 2); pintarHud();
  }
  function revelar(c, festeja) { const E = escondite; c.hallado = true; c.m.visible = false; if (c.ojos) c.ojos.visible = false; polvo(c.x, 0.5, c.z, ['#ffffff', '#fff0c8', ...E.colores], festeja ? 16 : 8); c.v = habitante(c.mono.e); c.g.add(c.v.grupo); c.t = 0; }

  // --- Entre dos teléfonos ---
  // El que creó la sala reparte las cosas; el que busca lleva el reloj, los tiros y a los dos de relleno; el que se esconde, solo su lugar.
  // El micrófono es opcional y los dos tienen que querer. Solo mide qué tan fuerte suena: no graba ni manda tu voz, nomás avisa «hizo ruido».
  let quiereMic = false, oreja = null;
  async function pedirMic() {
    soltarMic(); let f; try { f = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: false } }); } catch { return false; }
    try { const s = audio.createMediaStreamSource(f), b = audio.createBiquadFilter(), a = audio.createAnalyser(), z = audio.createGain(); b.type = 'bandpass'; b.frequency.value = 900; b.Q.value = 0.4; a.fftSize = 2048; z.gain.value = 0; s.connect(b); b.connect(a); a.connect(z); z.connect(audio.destination); oreja = { f, s, z, a, d: new Float32Array(2048), ruido: 0.012, sordo: 1, nivel: 0 }; return true; }
    catch { f.getTracks().forEach(p => p.stop()); return false; }
  }
  function soltarMic() { if (!oreja) return; oreja.f.getTracks().forEach(p => p.stop()); oreja.s.disconnect(); oreja.z.disconnect(); oreja = null; }
  const tapaOreja = s => { if (oreja) oreja.sordo = Math.max(oreja.sordo, s); }; // que no se delate con lo que suena en los teléfonos
  function escuchar(dt) {
    const o = oreja, E = escondite; o.sordo -= dt; o.a.getFloatTimeDomainData(o.d); let s = 0; for (const v of o.d) s += v * v; const n = Math.sqrt(s / o.d.length), tope = Math.max(0.028, o.ruido * 3.4);
    o.ruido += (n - o.ruido) * Math.min(1, dt * (n < o.ruido * 2 ? 1.6 : 0.3)); o.nivel += (entre(n / tope, 0, 1) - o.nivel) * Math.min(1, dt * 14); hud.nivel.firstChild.style.transform = `scaleX(${o.nivel.toFixed(2)})`;
    if (n > tope && o.sordo <= 0) { const f = entre(n / tope, 1, 3); o.sordo = 2.4; E.el.temblor = 0.7; E.shh = 1.7; suena('uhah', E.el, 0.35); mandar({ k: 'r', q: 'uhah', f: r2(0.7 + f * 0.45) }); navigator.vibrate?.([40, 40, 40]); }
  }
  const mandar = o => Red.enviar({ t: 'escon', s: escondite.red.semilla, ...o });
  const num = (v, a, b) => Number.isFinite(v) ? entre(v, a, b) : 0, r2 = v => Math.round(v * 100) / 100;
  function empezarRed(semilla, x, puesta) {
    let e; try { [e] = Juego.leer(JSON.stringify({ app: 'mono', v: 1, criaturas: [x.mono] })); } catch {} if (!e?.nacida) { decir('No llegó bien el Mono de tu rival. ¿Tienen la misma versión?'); return lcd(); }
    abrir({ semilla, puesta, rival: { e, nombre: nombreDe(e) }, ronda: 0, puntos: [0, 0], oido: 0, llama: 0, burlas: 0, pide: quiereMic, mic: false }); const E = escondite; E.fase = 'espera';
    E.riv = { m: habitante(e), x: INICIO[0], z: INICIO[1], g: 0.9, tx: INICIO[0], tz: INICIO[1], tg: 0.9 }; if (e.muerta) E.riv.m.fantasma(); E.S.add(E.riv.m.grupo);
    if (!Juego.s.muerta) { Juego.s.n.energia = Math.max(0, Juego.s.n.energia - 5); Juego.guardar(); }
    mostrarTapa(el('h1', '', 'ESCONDIDAS'), el('p', 'erec', `Contra ${E.red.rival.nombre}${puesta ? `, por ${puesta} monedas` : ''}`), el('p', '', host ? 'Primero buscas tú y luego te escondes.' : 'Primero te escondes tú y luego buscas.'), el('p', '', 'Gana quien aguante más tiempo escondido.'), ...(quiereMic ? [el('p', 'erec', 'Con micrófono: si haces ruido de verdad, tu Mono también. Solo mide el volumen; tu voz no se graba ni se manda.')] : []));
    if (quiereMic) pedirMic().then(si => { if (escondite !== E) return soltarMic(); E.red.mic = si; E.red.pide = false; });
  }
  function repartir(ronda) { // solo quien creó la sala
    const E = escondite; quitarCosas(); [E.x, E.z] = INICIO; for (let i = 0; i < 15; i++) meterCosa(TIPOS[i < 2 ? Math.floor(azar(4)) : i % 4]);
    const h = lugar() || [4, 2.6], c = E.cosas.map(c => [TIPOS.indexOf(c.tipo), r2(c.x), r2(c.z), r2(c.m.rotation.y)]); mandar({ k: 'mundo', r: ronda, c, h: h.map(r2), m: E.red.mic ? 1 : 0 }); montar(ronda, c, h);
  }
  function quitarCosas() { const E = escondite; for (const c of E.cosas) { E.S.remove(c.g); c.g.traverse(o => o.geometry?.dispose()); } E.cosas = []; }
  function montar(ronda, lista, h) {
    const E = escondite, R = E.red; quitarCosas(); for (const b of E.balas) E.S.remove(b.g); E.balas = []; R.ronda = ronda; E.busco = (ronda === 0) === host;
    lista.forEach(([t_, x, z, a], i) => ponerCosa(TIPOS[t_], x, z, a, i < 2 ? { nombre: VECINOS[i][1], e: { semilla: VECINOS[i][2], tipo: null, nacida: true, edad: 150, muerta: false, forma: null } } : null));
    E.el = ponerCosa('maceta', h[0], h[1], 0, E.busco ? R.rival : { e: Juego.s, nombre: nombreDe(Juego.s) }); E.el.yo = true; E.el.tx = h[0]; E.el.tz = h[1];
    [E.x, E.z] = E.busco ? INICIO : h; Object.assign(E.riv, { x: INICIO[0], z: INICIO[1], tx: INICIO[0], tz: INICIO[1], g: 0.9, tg: 0.9 }); E.vx = E.vz = 0; E.gira = 0.9; E.sube = E.busco ? -0.05 : -0.1;
    Object.assign(E, { fase: 'cuenta', cuenta: 0, queda: DURA, frio: 0, multa: 0, ruido: RUIDO, dijo: 0 }); R.quieta = false; if (!R.mic) soltarMic(); else { oreja?.f.getAudioTracks().forEach(p => p.enabled = !E.busco); tapaOreja(1); } E.shh = 0; hud.nivel.hidden = E.busco || !R.mic; mostrarTapa(); caja.classList.toggle('escondido', !E.busco); hud.ojos.hidden = !E.busco; hud.ojos.textContent = ''; hud.ropa.hidden = E.busco; hud.tira.textContent = E.busco ? '¡PUM!' : 'JEJE'; marcarRopa(); pintarHud();
    decirle(E.busco ? '' : quiereMic && !R.mic && !ronda ? 'Sin micrófono: a uno le faltó dar permiso. Escoge tu disfraz.' : 'Escoge tu disfraz y busca dónde quedarte.', 5);
  }
  const marcarRopa = () => { for (const b of hud.ropa.children) b.setAttribute('aria-pressed', b.dataset.t === escondite.el?.tipo); };
  function vestirCosa(c, tipo) { if (c.tipo === tipo) return; const E = escondite; c.g.remove(c.m); c.m.traverse(o => o.geometry?.dispose()); c.tipo = tipo; c.m = cosa(tipo); c.g.add(c.m); }
  function disfrazar(tipo) { const E = escondite; if (!E?.red || E.busco || E.fase !== 'cuenta') return; vestirCosa(E.el, tipo); polvo(E.x, 0.5, E.z, ['#ffffff', ...E.colores], 8); nota(500, 900, 0.09, 0, 'triangle'); marcarRopa(); }
  function burlar() {
    const E = escondite; if (E.fase !== 'busca' || E.frio > 0) return; E.frio = 5; if (E.red.burlas < 8) E.red.burlas++; ruidito('risa', true); decirle('¡Jeje! Te oyó más fuerte. +5 cupones', 2);
  }
  function ruidito(q, fuerte) { const E = escondite, c = E.el; c.temblor = 0.6; if (q === 'achu') c.salto = 0.3; tapaOreja(1.4); suena(q, c, 0.8); mandar({ k: 'r', q, f: fuerte ? 1 : 0 }); }
  function pillado(c) { const E = escondite; mandar({ k: 'fin', q: r2(E.queda), p: 1 }); finRonda(E.queda, true); }
  function finRonda(queda, atrapado) {
    const E = escondite, R = E.red, aguanto = Math.round(DURA - entre(queda, 0, DURA)); if (E.fase !== 'busca') return; E.fase = 'entre'; E.fin = 4.2; const quien = E.busco === host ? 1 : 0; R.puntos[quien] = atrapado ? Math.min(DURA - 1, aguanto) : DURA; // 0: quien creó la sala
    revelar(E.el, true); E.el.anda = false; hud.dice.hidden = false; soltarDedos(); atrapado === E.busco ? SONIDOS.gana() : SONIDOS.falla(); navigator.vibrate?.([30, 40, 60]);
    decirle(atrapado ? E.busco ? `¡${R.rival.nombre} era ${NOMBRE[E.el.tipo]}! Aguantó ${R.puntos[quien]} s.` : `¡Te hallaron! Aguantaste ${R.puntos[quien]} s.` : E.busco ? `¡${R.rival.nombre} aguantó los dos minutos!` : '¡Aguantaste los dos minutos!', 6);
  }
  function terminarRed() {
    const E = escondite, R = E.red, mio = R.puntos[host ? 0 : 1], suyo = R.puntos[host ? 1 : 0], gane = mio > suyo, par = mio === suyo; E.fase = 'final'; if (R.puesta && !par) pagar(gane ? R.puesta : -R.puesta);
    const da = Aviones.cobrar((gane ? 25 : 12) + R.burlas * 5); guardarBolsa(); if (!Juego.s.muerta) Juego.s.n.animo = Math.min(100, Juego.s.n.animo + (gane ? 15 : 8)); Juego.guardar(); if (gane) { SONIDOS.gana(); window.evento?.('ganar'); window.anotarDiario?.(Juego.s.id, `Le ganó a las escondidas a ${R.rival.nombre}.`.slice(0, 90)); } else if (!par) SONIDOS.falla();
    mostrarTapa(el('h1', '', par ? '¡EMPATE!' : gane ? '¡GANASTE!' : `GANÓ ${R.rival.nombre.toUpperCase()}`), el('p', '', `Tú aguantaste ${mio} s. ${R.rival.nombre}, ${suyo} s.`), ...(R.puesta ? [el('p', 'erec', par ? 'Nadie paga.' : `${gane ? '+' : '-'}${R.puesta} monedas`)] : []), el('p', 'erec', da ? `+${da} cupones` : 'Ya juntaste los cupones de hoy.'), btn('Revancha', () => { salir(); if (hayRed()) invitarMesa('escondidas'); }, 'egrande'), btn('Salir', salir));
  }
  function irse() { // a media partida, irse es rendirse
    const E = escondite, R = E.red; if (E.fase === 'final') return; const solo = R.quieta, n = solo ? 0 : R.puesta;
    mostrarTapa(el('h1', '', '¿TE VAS?'), el('p', '', solo ? 'Tu amigo no contesta. Puedes salir sin perder nada.' : 'El juego sigue corriendo mientras decides.'), btn('Seguir', () => mostrarTapa(), 'egrande'), btn(n ? `Rendirme: -${n}` : 'Salir', () => { mandar({ k: 'salgo', n }); if (n) pagar(-n); salir(); if (n) { decir(`Te rendiste: -${n} monedas.`); lcd(); } }));
  }
  function mensaje(m) {
    const E = escondite, R = E?.red; if (!R || m.s !== R.semilla) return; R.oido = 0; const en = i => Number.isInteger(i) ? E.cosas[i] : null;
    if (m.k === 'listo') { if (host && E.fase === 'espera' && !R.va && !R.pide) { R.va = true; R.mic = R.mic && !!m.m; setTimeout(() => { if (escondite === E) repartir(0); }, 1600); } return; }
    if (m.k === 'mundo') { const c = Array.isArray(m.c) ? m.c.slice(0, 20).filter(x => Array.isArray(x) && TIPOS[x[0]]).map(x => [x[0], num(x[1], LIM[0], LIM[2]), num(x[2], LIM[1], LIM[3]), num(x[3], 0, 7)]) : []; if (!host && c.length > 2 && [0, 1].includes(m.r)) R.mic = R.mic && !!m.m, montar(m.r, c, [num(m.h?.[0], LIM[0], LIM[2]), num(m.h?.[1], LIM[1], LIM[3])]); return; }
    if (m.k === 'salgo') { const n = m.n && E.fase !== 'final' ? R.puesta : 0; if (E.fase === 'final') return; if (n) pagar(n); salir(); sonar('nace'); decir(n ? `Tu rival se rindió: +${n} monedas.` : 'Tu rival salió del juego.'); return lcd(); }
    if (m.k === 'final' && !host) { R.puntos = [num(m.p?.[0], 0, DURA), num(m.p?.[1], 0, DURA)]; return E.fase === 'entre' && terminarRed(); }
    if (m.k === 'p' && E.busco && E.el) { E.el.tx = num(m.x, LIM[0], LIM[2]); E.el.tz = num(m.z, LIM[1], LIM[3]); if (TIPOS.includes(m.d) && E.fase === 'cuenta') vestirCosa(E.el, m.d); return; }
    if (m.k === 'p' && !E.busco) { Object.assign(E.riv, { tx: num(m.x, LIM[0], LIM[2]), tz: num(m.z, LIM[1], LIM[3]), tg: num(m.g, -1e4, 1e4) }); if (E.fase === 'busca') E.queda = num(m.q, 0, DURA); return; }
    if (E.fase !== 'busca') return;
    if (E.busco) { if (m.k === 'r' && SONAR[m.q]) { E.el.temblor = 0.7; if (m.q === 'achu') E.el.salto = 0.3; suena(m.q, E.el, m.q === 'uhah' ? num(m.f, 0.7, 2.2) : m.f ? 1.9 : 1.1); } return; }
    tapaOreja(0.7);
    if (m.k === 'tiro') { const v = (l, a) => [0, 1, 2].map(i => num(l?.[i], -a, a)), g = new THREE.Group(); g.add(new THREE.Mesh(E.bolaGeo, E.bolaMat)); g.position.set(...v(m.p, 40)); E.S.add(g); E.balas.push({ g, va: new THREE.Vector3(...v(m.v, 1)), d: 0, ajena: true }); const s = salida(E.riv.x, E.riv.z, 1); if (s) tono(s, 900, 240, 0, 0.13, 0.12, 'square'); return; }
    if (m.k === 'fin') return finRonda(num(m.q, 0, DURA), !!m.p);
    const c = en(m.i); if (!c || c.yo) return;
    if (m.k === 'bh') { if (c.mono && !c.hallado) revelar(c, true); } else if (m.k === 'oye') { c.golpe = 1.6; suena('oye', c); decirle('¡Le tiró a una de verdad! −5 s para él', 2); }
    else if (m.k === 'b' && !c.hallado) { if (SONAR[m.q]) { c.temblor = 0.6; if (m.q === 'achu') c.salto = 0.3; suena(m.q, c, 0.8); } else { c.x = num(m.x, LIM[0], LIM[2]); c.z = num(m.z, LIM[1], LIM[3]); c.g.position.set(c.x, 0, c.z); } }
  }
  function cuadroRed(E, tt, dt) {
    const R = E.red; R.oido += dt; if ((R.llama -= dt) < 0) { R.llama = E.fase === 'espera' ? 1 : 0.09; if (E.fase === 'espera') R.pide || mandar({ k: 'listo', m: R.mic ? 1 : 0 }); else if (E.fase === 'cuenta' || E.fase === 'busca') mandar(E.busco ? { k: 'p', x: r2(E.x), z: r2(E.z), g: r2(E.gira), q: r2(E.queda) } : { k: 'p', x: r2(E.x), z: r2(E.z), d: E.el.tipo }); }
    // si el otro se quedó callado (cambió de app, se le fue la red), se avisa
    const quieta = R.oido > 6 && E.fase !== 'final'; if (quieta !== !!R.quieta) { R.quieta = quieta; if (quieta) decirle('Tu amigo no contesta. Esperándolo…', 1e6); else decirle(''); }
    if (E.fase === 'cuenta') { const n = Math.floor(E.cuenta); E.cuenta += dt; const m = Math.floor(E.cuenta), quedan = Math.max(0, CUENTA - m); if (E.busco) hud.ojos.textContent = m < CUENTA ? m + 1 : '¡Ahí voy!'; else { hud.tiempo.textContent = quedan; hud.tiempo.classList.toggle('poco', quedan < 6); } if (n !== m) nota(E.busco || quedan < 6 ? 420 + m * 14 : 260, 420 + m * 14, 0.07, 0, 'triangle');
      if (E.cuenta >= CUENTA + (E.busco ? 0.5 : 0)) { E.fase = 'busca'; hud.ojos.hidden = hud.ropa.hidden = true; SONIDOS.entrada(); pintarHud(); decirle(E.busco ? `${R.rival.nombre} se disfrazó de algo. ¡Hállalo!` : '¡Ahí viene! Quietecito…', 3); } }
    const f = Math.min(1, dt * 10); if (!E.el) return;
    if (E.busco) { const c = E.el, dx = c.tx - c.x, dz = c.tz - c.z, l = Math.hypot(dx, dz); if (!c.hallado) { c.x += dx * f; c.z += dz * f; c.g.position.set(c.x, 0, c.z); c.anda = l > 0.05; if (c.anda && E.fase === 'busca' && (c.pisa = (c.pisa || 0) - dt) < 0) { c.pisa = 0.5; suena('pasitos', c, 0.6); } } if (E.fase === 'busca' && E.queda <= 0) { mandar({ k: 'fin', q: 0, p: 0 }); finRonda(0, false); } }
    else { const c = E.el, r = E.riv; if (!c.hallado) { c.x = E.x; c.z = E.z; c.g.position.set(c.x, 0, c.z); c.anda = Math.hypot(E.vx, E.vz) > 0.35; } r.anda = Math.hypot(r.tx - r.x, r.tz - r.z) > 0.05; r.x += (r.tx - r.x) * f; r.z += (r.tz - r.z) * f; r.g += (r.tg - r.g) * f; E.queda = Math.max(0.1, E.queda);
      if (E.fase === 'busca' && (E.ruido -= dt) < 0) { E.ruido = RUIDO; ruidito(una(['achu', 'tiembla']), false); decirle('¡Se te salió un ruidito!', 1.8); } }
    if (R.mic && oreja && !E.busco && E.fase === 'busca') escuchar(dt); E.shh = (E.shh || 0) - dt; { const no = E.shh <= 0 || E.fase !== 'busca'; if (hud.shh.hidden !== no) hud.shh.hidden = no; }
    if (E.fase === 'entre' && (E.fin -= dt) < 0) { E.fin = 1e9; if (host) { if (R.ronda === 0) repartir(1); else { mandar({ k: 'final', p: R.puntos }); terminarRed(); } } }
  }

  // --- Cada cuadro ---
  function pintarHud() { const E = escondite, q = Math.max(0, Math.ceil(E.queda)), a = `${Math.floor(q / 60)}:${String(q % 60).padStart(2, '0')}`; if (hud.tiempo.textContent !== a) hud.tiempo.textContent = a; const v = E.red ? `Ronda ${E.red.ronda + 1} de 2` : `${E.halla} de ${E.total}`; if (hud.van.textContent !== v) hud.van.textContent = v; hud.tiempo.classList.toggle('poco', E.queda < 20 || E.multa > 0); }
  function visible(c) { const E = escondite, a = Math.atan2(-(c.x - E.x), -(c.z - E.z)) - E.gira; return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.95; }
  function pistas(c, dt) {
    const E = escondite, d = Math.hypot(c.x - E.x, c.z - E.z), ve = visible(c);
    // tiemblan, estornudan o se ríen; de cerca les gana más la risa
    if ((c.pista -= dt * (d < 2.4 ? 2 : 1)) < 0) { c.que = d < 2.4 ? una(['risa', 'tiembla']) : una(['tiembla', 'achu', 'risa']); c.pista = azar(10, 5.5); c.temblor = c.que === 'achu' ? 0.5 : 0.7; suena(c.que, c, 1.1); if (c.que === 'achu') c.salto = 0.3; if (E.red) mandar({ k: 'b', i: E.cosas.indexOf(c), q: c.que }); }
    // si no están tan cerca, se asoman a verte
    if (c.abre > 0) c.abre -= dt; else if ((c.ojea -= dt) < 0) { c.ojea = azar(7, 3.5); if (d > 2.6) c.abre = 0.9; }
    c.ojos.visible = c.abre > 0 && !(c.abre > 0.42 && c.abre < 0.5); if (c.ojos.visible) { const a = Math.atan2(E.x - c.x, E.z - c.z), R = mide[c.tipo][0] + 0.02; c.ojos.position.set(Math.sin(a) * R, mide[c.tipo][1] * 0.42, Math.cos(a) * R); c.ojos.rotation.y = a; }
    // y cuando no los ves, se cambian de lugar
    if ((c.muda -= dt) < 0) { if (ve || d < 3.5) c.muda = 1.5; else { const p = lugar(); if (p) { suena('pasitos', c, 1.2); c.x = p[0]; c.z = p[1]; c.g.position.set(c.x, 0, c.z); if (E.red) mandar({ k: 'b', i: E.cosas.indexOf(c), x: c.x, z: c.z }); } c.muda = azar(40, 24); } }
  }
  function cuadro(tt) {
    const E = escondite, dt = E.antes ? entre(tt - E.antes, 0, 0.08) : 0.016, crudo = E.antes ? tt - E.antes : 0.016; E.antes = tt; if (!E.S) return;
    if (E.red) cuadroRed(E, tt, dt);
    if (E.fase === 'cuenta' && !E.red) { const n = Math.floor(E.cuenta / 0.5) + 1; E.cuenta += dt; const m = Math.floor(E.cuenta / 0.5) + 1; if (n !== m || !hud.ojos.textContent) { hud.ojos.textContent = m > 10 ? '¡Ahí voy!' : m; if (m <= 10) nota(330 + m * 22, 330 + m * 22, 0.09, 0, 'triangle'); else SONIDOS.entrada(); } if (E.cuenta > 5.6) { hud.ojos.hidden = true; hud.ojos.textContent = ''; E.fase = 'busca'; pintarHud(); decirle('Busca lo que se mueva solito…', 3); } }
    const juega = E.fase === 'busca', T = dedo.teclas; let mx = dedo.palo?.dx || (T.d ? 1 : 0) - (T.a ? 1 : 0), mz = dedo.palo?.dy || (T.s ? 1 : 0) - (T.w ? 1 : 0); if (!puedeMover()) mx = mz = 0; const l = Math.hypot(mx, mz); if (l > 1) { mx /= l; mz /= l; }
    { const s = Math.sin(E.gira), c = Math.cos(E.gira), k = Math.min(1, dt * 11); E.vx += ((mx * c + mz * s) * PASO - E.vx) * k; E.vz += ((mz * c - mx * s) * PASO - E.vz) * k; const libre = (x, z) => x > LIM[0] && x < LIM[2] && z > LIM[1] && z < LIM[3] && !PARED(x, z, 0.24) && !E.cosas.some(q => !q.hallado && !(q.yo && !E.busco) && Math.hypot(q.x - x, q.z - z) < mide[q.tipo][0] + 0.2 && Math.hypot(q.x - x, q.z - z) < Math.hypot(q.x - E.x, q.z - E.z)); if (libre(E.x + E.vx * dt, E.z)) E.x += E.vx * dt; if (libre(E.x, E.z + E.vz * dt)) E.z += E.vz * dt; }
    if (juega) { E.queda -= dt; E.multa -= dt; E.frio -= dt; if (E.calla > 0 && (E.calla -= dt) <= 0) decirle(''); pintarHud(); if (E.queda <= 0 && !E.red) acabar(false); }
    if (E.fase === 'gana' && (E.fin -= dt) < 0) acabar(true);
    if (E.fase === 'final' || E.fase === 'portada' || E.fase === 'espera') E.gira += dt * 0.12;
    if (E.red && !E.busco && E.fase !== 'espera') { // el que se esconde se ve por fuera
      let d = 2.9; const s = Math.sin(E.gira), c = Math.cos(E.gira), a = Math.cos(E.sube - 0.3); while (d > 1 && PARED(E.x + s * d * a, E.z + c * d * a, 0.12)) d -= 0.15; E.cam.position.set(E.x + s * d * a, 0.55 - Math.sin(E.sube - 0.3) * d, E.z + c * d * a); E.cam.lookAt(E.x, 0.6, E.z);
    } else { E.cam.position.set(E.x, OJOS, E.z); E.cam.rotation.set(E.sube, E.gira, 0); } E.cam.updateMatrixWorld();
    for (const c of E.cosas) {
      if (c.mono && !c.yo && !c.hallado && juega && E.busco) pistas(c, dt);
      if (c.temblor > 0) c.temblor -= dt; if (c.salto > 0) c.salto -= dt; if (c.golpe > 0) c.golpe -= dt; const tiembla = c.temblor > 0 || c.golpe > 1.1; c.m.rotation.z = tiembla ? Math.sin(tt * 46) * 0.05 : 0; c.m.position.y = c.salto > 0 ? Math.sin(c.salto / 0.3 * Math.PI) * 0.14 : c.anda ? Math.abs(Math.sin(tt * 11)) * 0.07 : 0; if (c.anda) c.m.rotation.z = Math.sin(tt * 11) * 0.06;
      c.enojo.visible = c.golpe > 0; if (c.enojo.visible) { const a = Math.atan2(E.x - c.x, E.z - c.z), R = mide[c.tipo][0] + 0.03; c.enojo.position.set(Math.sin(a) * R, mide[c.tipo][1] * 0.45, Math.cos(a) * R); c.enojo.rotation.y = a; }
      if (c.v) { c.t += dt; c.v.grupo.position.y = Math.abs(Math.sin(c.t * 7)) * 0.28 * Math.max(0.25, 1 - c.t * 0.25); c.v.grupo.rotation.y = Math.atan2(E.x - c.x, E.z - c.z); c.v.brazos.forEach(x => x.g.rotation.z = x.base + Math.sin(tt * 12) * 0.5); for (const b in c.v.boca) c.v.boca[b].visible = b === 'open'; }
    }
    for (const b of E.balas) { const pasos = 4, k = 15 * dt / pasos; for (let i = 0; i < pasos && !b.fin; i++) { b.g.position.addScaledVector(b.va, k); b.d += k; const p = b.g.position, c = E.cosas.find(c => !c.hallado && p.y < mide[c.tipo][1] + 0.12 && Math.hypot(c.x - p.x, c.z - p.z) < mide[c.tipo][0] + 0.1); if (c) { b.fin = true; polvo(p.x, p.y, p.z, E.colores, 7); if (!b.ajena) golpear(c); } else if (b.d > ALCANCE || p.y < 0.03 || p.y < 1.5 && PARED(p.x, p.z, 0)) { b.fin = true; polvo(p.x, Math.max(0.05, p.y), p.z, E.colores, 5); } } if (b.fin) E.S.remove(b.g); } E.balas = E.balas.filter(b => !b.fin);
    for (const f of E.fx) { f.t += dt; f.v[1] -= 6 * dt; f.m.position.x += f.v[0] * dt; f.m.position.y += f.v[1] * dt; f.m.position.z += f.v[2] * dt; f.m.material.opacity = 1 - f.t / f.dura; if (f.t >= f.dura) { E.S.remove(f.m); f.m.material.dispose(); f.fuera = true; } } E.fx = E.fx.filter(f => !f.fuera);
    E.P.cuadro(tt, dt, E.x, E.z, E.cosas.slice(0, 14).map(c => [c.x, c.z, mide[c.tipo][0] * 1.15]));
    if (E.riv) { const r = E.riv; r.m.grupo.visible = E.red && !E.busco && E.fase !== 'espera'; r.m.grupo.position.set(r.x, r.anda ? Math.abs(Math.sin(tt * 10)) * 0.08 : 0, r.z); r.m.grupo.rotation.y = r.g + Math.PI; r.m.ojos.forEach(o => o.scale.y = E.fase === 'cuenta' ? 0.1 : 1); }
    render.render(E.S, E.cam);
    // si el teléfono va apurado, se baja tantito la finura
    if (juega) { const q = E.vigila(crudo * 1000); if (q < 0 && E.finura > 0.5 || q > 0 && E.finura < 1) { E.finura = Math.min(1, q < 0 ? E.finura * 0.8 : E.finura * 1.25); medir(); } }
  }
  Graficos.al(() => { if (escondite) { escondite.finura = 1; medir(); } });
  addEventListener('resize', () => { if (escondite) setTimeout(medir, 90); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pausar(); });
  const tecla = si => e => { if (!escondite) return; const k = { ArrowUp: 'w', ArrowDown: 's', ArrowLeft: 'a', ArrowRight: 'd' }[e.key] || e.key.toLowerCase(); if ('wasd'.includes(k)) dedo.teclas[k] = si; if (si && e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); tirar(); } };
  addEventListener('keydown', tecla(true)); addEventListener('keyup', tecla(false));
  $('escondidasbtn').onclick = entrar;
  return { entrar, salir, cuadro, tirar, conMic: si => { quiereMic = !!si; }, get oreja() { return oreja; }, empezarRed, mensaje, disfrazar, puede: () => impide() || '', paquete: () => ({ mono: Juego.s, mic: quiereMic }), libre: () => { if (escondite?.fase === 'final') salir(); }, cortado: () => { if (escondite?.red && escondite.fase !== 'final') { salir(); decir('Se cerró la conexión.'); lcd(); } } };
})();
