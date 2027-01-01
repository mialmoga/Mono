// Las licencias: los juegos con volante se ganan. Manejar pide examen, volar pide ganar una carrera (o terminar tres) y surfear ondas, ganar la primera ruta del Escuadrón (o volar tres veces).
// Con amigos nadie pide papeles, y quien ya jugaba antes de esto las tiene todas.
window.Licencias = (() => {
  const T = {
    m: { titulo: 'LICENCIA DE MANEJO', corto: 'Manejo', juego: 'Carreritas', boton: 'carreras', c: ['#e8432e', '#ffd23f'], clase: 'Kart particular', pide: 'Pasa el examen de manejo. Dura un minuto y el inspector es nervioso.', diario: 'Sacó su licencia de manejo. Salió horrible en la foto.', restringe: ['No tocar el claxon con hambre', 'Usar banquito para alcanzar el pedal', 'No sacar la lengua en las curvas', 'Ceder el paso a los patos, siempre', 'Prohibido manejar dormido otra vez'] },
    v: { titulo: 'LICENCIA DE VUELO', corto: 'Vuelo', juego: 'Escuadrón Panza', boton: 'aviones', c: ['#2f6bff', '#8ff4ff'], clase: 'Avioncito, con panza', pide: 'Gana una carrera en karts. O termina tres, en el lugar que sea.', diario: 'Ya tiene licencia de vuelo. La foto no mejoró.', restringe: ['No saludar a los pájaros con las dos manos', 'Eructar solo en caso de emergencia', 'No aterrizar en la ropa tendida', 'Las nubes no son de algodón: no morder'] },
    s: { titulo: 'SURFEADOR DE ONDAS', corto: 'Ondas', juego: 'Wavesurfer', boton: 'surfbtn', c: ['#7a2bd6', '#ff5db1'], clase: 'Nave espacial, con música', pide: 'Gana la primera ruta del Escuadrón Panza. O vuela tres veces, como te vaya.', diario: 'Lo nombraron surfeador de ondas. En el espacio tampoco sale bien en las fotos.', restringe: ['No sacar la mano por la ventana', 'Cantar solo si se sabe la letra', 'En el espacio nadie oye tu claxon', 'Regresar antes de cenar'] }
  }, META = 3;
  const nuevo = () => window.Estreno || bolsa.historia && !bolsa.vuelo && !bolsa.surf && !bolsa.carreras;
  const L = () => bolsa.lic ??= nuevo() ? {} : { viejo: 1 }, suya = k => !!(L().viejo || L()[k]), tiene = k => !!Juego.huesped && Juego.s === Juego.huesped || suya(k); // la visita trae pase de turista
  const el = (tag, clase, texto) => { const o = document.createElement(tag); if (clase) o.className = clase; if (texto) o.textContent = texto; return o; }, btn = (texto, f, clase) => { const b = el('button', clase, texto); b.onclick = f; return b; };
  const una = l => l[Math.floor(Math.random() * l.length)];

  // --- La foto horrible ---
  function foto(e, cual) {
    const N = 340, c = Object.assign(document.createElement('canvas'), { width: N, height: N }), x = c.getContext('2d'), G = Drama.gestos, m = Criaturas.crear(e.semilla, e.tipo, e.genes); vestir(m, { ...e, durmiendo: false, enfermo: false }); if (e.muerta) m.fantasma();
    const S = new THREE.Scene(), a = new THREE.AmbientLight('#dfe8ff', 2.3), f = new THREE.DirectionalLight('#ffffff', 3.4); f.position.set(0, 0.6, 6); S.add(a, f, m.grupo); m.grupo.updateMatrixWorld(true); const B = new THREE.Box3().setFromObject(m.grupo), v = new THREE.Vector3(); let y = 0, z = 0; m.ojos.forEach(o => { o.getWorldPosition(v); y = Math.max(y, v.y); z = Math.max(z, v.z); }); y ||= B.max.y * 0.7;
    const k = cual % 5, cam = new THREE.PerspectiveCamera(38, 1, 0.05, 40), H = Math.max(0.7, B.max.y - B.min.y); let d = H * 1.75, ax = 0, ay = 0, giro = 0;
    if (k === 0) { m.ojos.forEach((o, i) => o.scale.y *= i ? 0.12 : 0.55); G.boca(m, 'open'); giro = 0.1; } // parpadeó a medias
    else if (k === 1) { G.ojitos(m, '><'); G.boca(m, 'open'); m.grupo.rotation.x = 0.26; giro = -0.16; } // iba a estornudar
    else if (k === 2) { d = H * 0.92; ax = 0.24 * H; ay = -0.10 * H; Facciones.mirar(m.ojos, 1.35); G.boca(m, 'flat'); } // demasiado cerca
    else if (k === 3) { m.grupo.rotation.y = 0.7; m.grupo.rotation.z = 0.2; G.parpado(m, 1.3); G.boca(m, 'open'); } // lo agarraron volteando
    else { ay = 0.42 * H; G.parpado(m, 0.5); G.cejas(m, 0.6); G.boca(m, 'sad'); } // salió cortado
    cam.position.set(ax, y + ay * 0.4, z + d); cam.lookAt(ax, y + ay, 0); cam.rotateZ(giro); const t = render.getSize(new THREE.Vector2()), pr = render.getPixelRatio(); render.setPixelRatio(1); render.setSize(N, N, false); render.render(S, cam);
    const g = x.createLinearGradient(0, 0, 0, N); g.addColorStop(0, '#cfe0ee'); g.addColorStop(1, '#9fb8cc'); x.fillStyle = g; x.fillRect(0, 0, N, N); if (k === 3) { x.globalAlpha = 0.3; for (let i = 5; i > 0; i--) x.drawImage(render.domElement, i * 9, i * 2); x.globalAlpha = 0.85; } x.drawImage(render.domElement, 0, 0); x.globalAlpha = 1;
    const q = x.createRadialGradient(N * 0.62, N * 0.3, 4, N * 0.62, N * 0.3, N * 0.5); q.addColorStop(0, 'rgba(255,255,255,.75)'); q.addColorStop(0.4, 'rgba(255,255,255,.12)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, N, N); // el flashazo
    G.cejas(m, null); G.ojitos(m, null); soltar(m.grupo); render.setPixelRatio(pr); render.setSize(t.x, t.y, false); return c;
  }
  const quien = e => ({ semilla: e.semilla, tipo: e.tipo ?? null, genes: e.genes, forma: e.forma ?? null, edad: Math.round(e.edad || 0), acc: e.acc, nombre: nombreDe(e), ...(e.clon && { clon: e.clon }), ...(e.muerta && { muerta: true }) });

  // --- La credencial ---
  function credencial(k, d) {
    const K = T[k], W = 760, H = 480, c = Object.assign(document.createElement('canvas'), { width: W, height: H }), x = c.getContext('2d'), R = (a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); }, txt = (t, a, b, tam, color = '#2a1b3e', ancho = 400, lado = 'left') => { do x.font = `${tam}px 'Press Start 2P', monospace`; while (x.measureText(t).width > ancho && --tam > 8); x.fillStyle = color; x.textAlign = lado; x.textBaseline = 'middle'; x.fillText(t, a, b); }, n = d.q.semilla;
    R(0, 0, W, H, 34); x.clip(); x.fillStyle = '#fff8e8'; x.fillRect(0, 0, W, H); x.save(); x.globalAlpha = 0.16; x.strokeStyle = K.c[0]; x.lineWidth = 2; for (let i = 0; i < 26; i++) { x.beginPath(); for (let a = 0; a <= W; a += 12) x.lineTo(a, 90 + i * 16 + Math.sin(a * 0.018 + i * 0.5) * 16); x.stroke(); } x.restore(); // el grabado contra falsificaciones
    const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, K.c[0]); g.addColorStop(1, K.c[1]); x.fillStyle = g; x.fillRect(0, 0, W, 86); x.fillRect(0, H - 26, W, 26); txt('República de la MoNomanía', 28, 25, 14, '#ffffff', 520); txt(K.titulo, 28, 58, 28, '#ffffff', 700);
    x.save(); R(28, 108, 236, 252, 14); x.clip(); x.drawImage(foto(d.q, d.f), 28, 108, 252, 252); x.restore(); R(28, 108, 236, 252, 14); x.lineWidth = 6; x.strokeStyle = '#2a1b3e'; x.stroke();
    const fila = (t, v, y) => { txt(t, 292, y, 11, K.c[0], 430); txt(v, 292, y + 21, 17, '#2a1b3e', 436); }; fila('NOMBRE', d.q.nombre, 122); fila('CLASE', K.clase, 176); fila('EXPEDIDA', new Date(d.t).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }), 230); fila('VENCE', 'Nunca. Se nos olvidó ponerle.', 284); fila('RESTRICCIONES', K.restringe[n % K.restringe.length], 338);
    (d.n ? [`Faltas en el examen: ${d.n}.`, d.p ? 'Los patos ya lo perdonaron.' : d.n > 2 ? 'Pasó de panzazo.' : 'Pudo ser peor.'] : k === 'm' ? ['Examen sin una sola falta.', 'Nadie lo puede creer.'] : [`No. ${String(n % 1e7).padStart(7, '0')}`]).forEach((t, i) => txt(t, 292, 396 + i * 22, 12, '#6a4f8a', 312));
    x.save(); x.strokeStyle = '#1f3a8a'; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); let s = n; for (let i = 0; i < 13; i++) { s = s * 16807 % 2147483647; x.lineTo(56 + i * 14, 398 + (s % 34) - 17); } x.stroke(); x.restore(); txt('Firma (más o menos)', 146, 432, 9, '#6a4f8a', 230, 'center'); // la firma
    x.save(); x.translate(664, 418); x.rotate(-0.28); x.globalAlpha = 0.75; x.strokeStyle = K.c[0]; x.lineWidth = 5; x.beginPath(); x.arc(0, 0, 44, 0, 7); x.stroke(); txt('Ya', 0, -8, 17, K.c[0], 70, 'center'); txt('qué', 0, 13, 17, K.c[0], 70, 'center'); x.restore(); return c;
  }

  // --- La hoja donde sale todo ---
  let hoja = null; const quitar = () => { hoja?.remove(); hoja = null; };
  function abrir(...x) { quitar(); hoja = el('div'); hoja.id = 'licencias'; const c = el('div', 'lhoja'); c.append(...x); hoja.append(c); document.body.append(hoja); return c; }
  const datos = k => { const l = L()[k]; return l?.q ? l : null; };
  async function compartir(c, k) { const b = await new Promise(r => c.toBlob(r, 'image/png')), f = new File([b], `licencia ${T[k].corto.toLowerCase()}.png`, { type: 'image/png' }); if (navigator.canShare?.({ files: [f] })) return navigator.share({ files: [f] }).catch(() => {}); const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(b), download: f.name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9e3); }
  const jugar = k => { quitar(); if (k === 'm') { irA('jugar'); if ($('karsel').hidden) $('carreras').click(); return; } (k === 'v' ? Aviones : Surf).entrar(); };
  function ver(k) { const c = credencial(k, datos(k)), pie = el('div', 'lpie'); pie.append(btn('Compartir', () => compartir(c, k), 'lsi'), btn('Actualizar foto', () => otraFoto(k)), btn('Listo', quitar)); abrir(el('h2', '', 'Mira nada más'), c, pie); }

  // la entrega: el fotógrafo dice «a las tres» y dispara a las dos
  function entregar(k, d = {}) {
    const s = Juego.s, l = L(), antes = datos(k); if (!s.nacida || s === Juego.huesped) return; l[k] = { t: Date.now(), f: Math.floor(Math.random() * 5), q: quien(s), ...(d.faltas && { n: d.faltas }), ...(d.patos && { p: 1 }) }; guardarBolsa(); if (!antes) window.anotarDiario?.(s.id, T[k].diario);
    posar(s, c => { const x = credencial(k, l[k]), pie = el('div', 'lpie'); pie.append(btn('Compartir', () => compartir(x, k), 'lsi'), btn(k === 'm' ? '¡A correr!' : k === 'v' ? '¡A volar!' : '¡Al espacio!', () => jugar(k), 'lsi'), btn('Listo', quitar)); c.replaceChildren(el('h2', '', una(['Así se queda.', 'No hay repetición.', 'Salió… salió.', 'Siguiente.'])), x, pie); SONIDOS.gana(); pintar(); });
  }
  function posar(s, listo) {
    const p = el('p', 'lcuenta', 'Ponte guapo.'), r = el('div', 'lpose'); r.append(retrato({ ...s, durmiendo: false })); const c = abrir(el('h2', '', 'La foto'), r, p), esta = hoja; const di = (ms, f) => setTimeout(() => { if (hoja === esta) f(); }, ms);
    di(1300, () => p.textContent = 'A las tres sonríes.'); di(2900, () => { p.textContent = 'Uno…'; nota(520, 520, 0.08); }); di(3700, () => { p.textContent = 'Dos…'; nota(520, 520, 0.08); });
    di(4050, () => { esta.classList.add('flash'); nota(2400, 300, 0.12, 0, 'square'); if (!mudo && audio?.state === 'running') Voces.decir(audio, s, 'susto', 0.9); listo(c); });
  }
  // otra foto, con el Mono que quieras: cambia quién sale y la pose; la fecha y las faltas del examen se quedan
  function otraFoto(k) {
    const deCaja = Juego.caja.filter(e => e.nacida), g = el('div', 'lquien'), pie = el('div', 'lpie'), uno = e => { const b = btn('', () => tomar(k, e)); b.append(retrato({ ...e, durmiendo: false }), el('span', '', nombreDe(e))); g.append(b); };
    Juego.todas.filter(e => e.nacida).forEach(uno); if (deCaja.length) { const b = btn('También los de la Caja', () => { b.remove(); const esta = hoja; let i = 0; (function sigue() { if (hoja !== esta || i >= deCaja.length) return; uno(deCaja[i++]); setTimeout(sigue, 16); })(); }); pie.append(b); }
    pie.append(btn('Mejor no', () => ver(k))); abrir(el('h2', '', '¿Quién sale en la foto?'), g, pie);
  }
  function tomar(k, e) {
    const antes = datos(k), d = { ...antes, q: quien(e), f: (antes.f + 1 + Math.floor(Math.random() * 4)) % 5 };
    posar(e, c => { const x = credencial(k, d), pie = el('div', 'lpie'); pie.append(btn('Me quedo con esta', () => { L()[k] = d; guardarBolsa(); SONIDOS.gana(); ver(k); }, 'lsi'), btn('Otra toma', () => tomar(k, e)), btn('Dejar la de antes', () => ver(k))); c.replaceChildren(el('h2', '', una(['Bueno, sí hay repetición.', 'Esta salió peor. Me gusta.', 'Parpadeó. Siempre parpadean.', 'El fotógrafo ya se quiere ir.'])), x, pie); });
  }

  // lo que falta
  const carreras = () => L().g ? META : Math.min(META, L().c || 0); // g: ganadas, c: terminadas
  const vuelos = () => bolsa.vuelo?.abre || bolsa.vuelo?.gano ? META : Math.min(META, L().a || 0), lleva = k => k === 'v' ? carreras() : vuelos();
  function pide(k) {
    const K = T[k], pasos = el('div', 'lpuntos'); if (k !== 'm') for (let i = 0; i < META; i++) pasos.append(el('i', i < lleva(k) ? 'si' : ''));
    const pie = el('div', 'lpie'), dormido = !Juego.s.muerta && Juego.s.durmiendo && !Juego.s.enfermo && Juego.s.n.energia >= 15, no = !dormido && Carreras.puede('pueblo'); if (k === 'm') { const b = btn(dormido ? 'Despertarlo y hacer el examen' : 'Hacer el examen', () => { if (dormido) Juego.despertar(); quitar(); Examen.empezar(); }, 'lsi'); if (no) { b.disabled = true; pie.append(el('p', '', no)); } pie.append(b); } else if (k === 'v') pie.append(tiene('m') ? btn('Ir a correr', () => jugar('m'), 'lsi') : btn('Primero, la de manejo', () => pide('m'), 'lsi')); else pie.append(tiene('v') ? btn('Ir a volar', () => jugar('v'), 'lsi') : btn('Primero, la de vuelo', () => pide('v'), 'lsi'));
    pie.append(btn('Luego', quitar)); const v = el('div', 'lvacia'); v.style.setProperty('--a', K.c[0]); v.style.setProperty('--b', K.c[1]); v.append(el('b', '', K.titulo), el('span', '', '?'), el('small', '', 'Aquí va tu peor foto')); sonar('no'); abrir(el('h2', '', `${K.juego} pide licencia`), v, el('p', '', K.pide), pasos, el('p', 'lchico', 'Con un amigo conectado pueden jugar sin papeles.'), pie);
  }
  function cartera() {
    const l = el('div', 'lcartera'); for (const k of 'mvs') { const d = datos(k), K = T[k]; if (d) { const c = credencial(k, d); c.onclick = () => ver(k); l.append(c); } else if (tiene(k)) { const b = btn(`${K.titulo}: ya la tienes, pero sin foto.${k === 'm' ? ' Haz el examen para tomártela.' : ' Tómatela.'}`, () => { if (k !== 'm') return entregar(k); const no = Carreras.puede('pueblo'); if (no) return brindis(no); quitar(); Examen.empezar(); }, 'lfila'); l.append(b); } else l.append(btn(`${K.titulo}: ${K.pide}`, () => pide(k), 'lfila lcerrada')); }
    const pie = el('div', 'lpie'); if (datos('m')) pie.append(btn('Otra vez el examen', () => { const no = Carreras.puede('pueblo'); if (no) return brindis(no); quitar(); Examen.empezar(); })); pie.append(btn('Cerrar', quitar)); irA(null); abrir(el('h2', '', 'Licencias'), ...([...'mvs'].some(datos) ? [el('p', 'lchico', 'Toca una para compartirla o cambiarle la foto.')] : []), l, pie);
  }

  // --- Los candados ---
  function pintar() { for (const k of 'mvs') { const b = $(T[k].boton); tiene(k) ? delete b.dataset.cerrada : b.dataset.cerrada = 1; } }
  document.addEventListener('click', e => { if (!e.isTrusted || document.body.classList.contains('conamigos')) return; for (const k of 'mvs') if (!tiene(k) && $(T[k].boton).contains(e.target)) { e.stopPropagation(); e.preventDefault(); return pide(k); } }, true);
  // cuentan las carreras ganadas; la credencial se entrega al volver a casa
  const volo = () => { if (Juego.s === Juego.huesped) return; const l = L(); l.a = Math.min(999, (l.a || 0) + 1); guardarBolsa(); }, avanceV = () => L().viejo || L().s ? '' : vuelos() >= META ? '¡Ya te toca ser surfeador de ondas!' : `Surfeador de ondas: gana la ruta, o vuela ${META - vuelos()} más.`;
  const corrio = gano => { if (Juego.s === Juego.huesped) return; const l = L(), k = gano ? 'g' : 'c'; l[k] = Math.min(999, (l[k] || 0) + 1); guardarBolsa(); };
  setInterval(() => { if (hoja || !Mudanza.quieto() || !Juego.s.nacida || Juego.s === Juego.huesped || Guiado.paso >= 0) return; if (L().viejo) return; if (!L().v && L().m && carreras() >= META) entregar('v'); else if (!L().s && L().v && vuelos() >= META) entregar('s'); }, 1500);
  const avance = () => L().viejo || L().v ? '' : carreras() >= META ? '¡Ya te toca tu licencia de vuelo!' : `Licencia de vuelo: gana una, o termina ${META - carreras()} más.`;
  function restaurar(b) { const x = b.lic; if (!x || typeof x !== 'object') { if (b.monedas !== undefined) bolsa.lic = { ...L(), viejo: 1 }; return pintar(); } const l = L(); if (x.viejo) l.viejo = 1; for (const k of ['g', 'c', 'a']) if (Number.isInteger(x[k]) && x[k] > 0) l[k] = Math.max(l[k] || 0, Math.min(999, x[k]));
    for (const k of 'mvs') { const d = x[k]; if (!d || l[k] || !Number.isFinite(d.t)) continue; let q; try { [q] = Juego.leer(JSON.stringify({ app: 'mono', v: 1, criaturas: [{ forma: null, tipo: null, edad: 0, ...d.q, v: 1, cuidadoSum: 0, cuidadoT: 0, entrenos: 0, sobrecomidas: 0, criticoT: 0, visto: Date.now(), modo: 'eterno', id: 1, nacida: true, n: { comida: 80, energia: 80, animo: 80, limpieza: 80 } }] })); } catch {} l[k] = { t: d.t, f: Number.isInteger(d.f) ? Math.abs(d.f) % 5 : 0, q: { ...quien(q || Juego.s), edad: Math.max(0, Math.min(1e5, Math.round(d.q?.edad) || 0)), nombre: String(d.q?.nombre || 'Mono').slice(0, 24) }, ...(Number.isInteger(d.n) && { n: Math.min(9, d.n) }), ...(d.p && { p: 1 }) }; } pintar(); }
  $('verlicencias').onclick = cartera; addEventListener('load', pintar); pintar();
  return { tiene, pide, corrio, volo, avanceV, entregar, cartera, avance, restaurar, credencial, pintar, quitar, get abierta() { return !!hoja; } };
})();

// --- El examen: una vuelta al pueblo con el inspector en el sidecar ---
window.Examen = (() => {
  const TOPE = 3, toon = c => Criaturas.toon(c), pon = (p, g, c, x, y, z, sx = 1, sy = sx, sz = sx) => { const o = new THREE.Mesh(g, typeof c === 'string' ? toon(c) : c); o.position.set(x, y, z); o.scale.set(sx, sy, sz); p.add(o); return o; }, bola = new THREE.SphereGeometry(1, 12, 9), cono = new THREE.ConeGeometry(1, 1, 10), palo = new THREE.CylinderGeometry(1, 1, 1, 12), dado = new THREE.BoxGeometry(1, 1, 1);
  const una = l => l[Math.floor(Math.random() * l.length)]; let X = null;
  function pato(k) { const g = new THREE.Group(), c = k > 0.8 ? '#ffffff' : '#ffe04d'; pon(g, bola, c, 0, 0.3, 0, 0.3, 0.24, 0.4); pon(g, bola, c, 0, 0.66, 0.26, 0.19); pon(g, cono, '#ff8a2b', 0, 0.63, 0.5, 0.09, 0.2, 0.06).rotation.x = Math.PI / 2; for (const s of [-1, 1]) { pon(g, bola, '#1b1428', s * 0.1, 0.72, 0.4, 0.035); g['ala' + s] = pon(g, bola, c, s * 0.28, 0.34, -0.03, 0.07, 0.16, 0.26); } pon(g, cono, c, 0, 0.42, -0.4, 0.12, 0.25, 0.12).rotation.x = -0.9; g.scale.setScalar(k); return g; }
  function empezar() {
    X = { faltas: 0, patos: 0, max: 9.2, dice: '', hasta: 0, conos: [], patitos: [], paso: 'sale', fuera: 0, claxon, cuadro, info: () => `Examen · Faltas: ${X.faltas} de ${TOPE}` }; const x = X; Carreras.empezar('pueblo', null, x); if (!carrera?.X) return; const C = carrera, P = C.pista, k = C.k[0], g = new THREE.Group(); P.g.add(g); x.g = g;
    const en = (i, lat, y = 0) => new THREE.Vector3(P.pts[i].x + P.lados[i].x * lat, y, P.pts[i].z + P.lados[i].z * lat), rumbo = i => Math.atan2(P.tan[i].x, P.tan[i].z); x.en = en;
    // conos en puertas: hay que pasar entre los dos
    [[34, -1.2], [52, 1.3], [70, -1.3], [88, 1.2], [258, 1.4], [278, -1.4], [298, 1.3]].forEach(([i, c]) => { for (const s of [-1, 1]) { const o = new THREE.Group(); pon(o, dado, '#2b2733', 0, 0.05, 0, 0.62, 0.1, 0.62); pon(o, cono, '#ff6a1f', 0, 0.5, 0, 0.27, 0.9, 0.27); pon(o, new THREE.CylinderGeometry(0.6, 0.78, 1, 10), '#ffffff', 0, 0.45, 0, 0.23, 0.17, 0.23); o.position.copy(en(i, c + s * 1.55)); g.add(o); x.conos.push({ o, ok: true }); } });
    // semáforo, con su raya
    const S = new THREE.Group(); S.position.copy(en(150, -4.1)); S.rotation.y = rumbo(146) + Math.PI; pon(S, palo, '#4a4560', 0, 0.7, 0, 0.12, 1.4, 0.12); pon(S, dado, '#2b2733', 0, 2.05, 0, 0.95, 1.8, 0.5); x.luces = ['#ff3b30', '#4cff6a'].map((c, i) => { const m = new THREE.MeshBasicMaterial({ color: c }), o = pon(S, bola, m, 0, 2.46 - i * 0.82, 0.22, 0.34, 0.34, 0.2); o.c = new THREE.Color(c); return o; }); g.add(S);
    const raya = (i, c, a = 0.6) => { const o = pon(g, new THREE.PlaneGeometry(6.8, a).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: c }), 0, 0, 0); o.position.copy(en(i, 0, 0.07)); o.rotation.y = rumbo(i); return o; }; raya(149, '#ffffff'); for (let q = 0; q < 5; q++) raya(215 + q * 2, '#ffffff', 0.55);
    for (let i = 0; i < 6; i++) { const o = pato(i ? 0.72 : 1.25); g.add(o); x.patitos.push({ o, lat: 5 + i * 1.05 + (i ? 0.5 : 0), vuela: 0, i }); }
    // el cajón para estacionarse
    const cj = x.cajon = 356, lat = x.clat = 1.9, a = en(cj, lat), r = rumbo(cj), caj = new THREE.Group(); caj.position.copy(a); caj.position.y = 0.075; caj.rotation.y = r; const bl = new THREE.MeshBasicMaterial({ color: '#ffe14d' }); for (const [px, pz, w, l] of [[-1.35, 0, 0.16, 4.2], [1.35, 0, 0.16, 4.2], [0, 2.1, 2.86, 0.16], [0, -2.1, 2.86, 0.16]]) pon(caj, dado, bl, px, 0, pz, w, 0.02, l); g.add(caj); x.flecha = pon(g, new THREE.ConeGeometry(0.6, 1.1, 4), new THREE.MeshBasicMaterial({ color: '#ffe14d' }), a.x, 3, a.z); x.flecha.rotation.x = Math.PI; x.lugar = a;
    // el inspector
    const e = { semilla: 7654321, tipo: null, genes: undefined, nacida: true, edad: 150, forma: null, acc: 'lentes', perso: 'tranquilo' }, m = Criaturas.crear(e.semilla, null); vestir(m, e); m.grupo.scale.multiplyScalar(0.4); const sc = new THREE.Group(); sc.position.set(1.12, 0.12, -0.1); pon(sc, bola, '#4c7bd9', 0, 0.28, 0.05, 0.42, 0.34, 0.78); pon(sc, palo, '#2b2733', 0.36, 0.14, -0.1, 0.24, 0.16, 0.24).rotation.z = Math.PI / 2; pon(sc, dado, '#9fb0c8', -0.45, 0.16, 0, 0.6, 0.07, 0.1); m.grupo.position.set(0, 0.42, -0.05); sc.add(m.grupo); k.cuerpo.add(sc); x.ins = { m, e, sc };
    x.globo = Object.assign(document.createElement('div'), { id: 'inspector' }); $('lcd').append(x.globo); di('Buenas. Soy Don Musgo, el inspector. Suave, por favor.', 'serio', 4); $('salir').textContent = 'Salir del examen';
  }
  function di(texto, voz = 'serio', dura = 2.8) { if (!X) return; X.globo.textContent = texto; X.globo.hidden = false; X.hasta = performance.now() + dura * 1000; if (!mudo && audio?.state === 'running') Voces.decir(audio, X.ins.e, voz, 0.8, 0); }
  function falta(texto, voz = 'susto', n = 1) { X.faltas += n; sonar('no'); navigator.vibrate?.(70); Magia.grito('¡FALTA!', { colores: ['#e8432e'] }); di(texto, voz); }
  const claxon = () => { nota(420, 420, 0.13, 0, 'square'); nota(530, 530, 0.13, 0, 'square'); nota(420, 420, 0.2, 0.18, 'square'); nota(530, 530, 0.2, 0.18, 'square'); if (X.paso === 'patos') { X.prisa = true; if (!X.pito) { X.pito = 1; di(una(['A los patos no se les pita, joven.', 'Los va a poner nerviosos.']), 'enojo'); } } else if (!X.pito2) { X.pito2 = 1; di('Sí, ese es el claxon.', 'grave', 1.8); } };
  function cuadro(C, dt) {
    const x = X, k = C.k[0], i = k.vuelta < 0 ? -1 : k.i, ya = performance.now(); if (ya > x.hasta) x.globo.hidden = true; x.ins.m.grupo.rotation.z = Math.sin(ya * 0.02) * 0.04 * k.v / 9; x.ins.m.grupo.position.y = 0.42 + Math.abs(Math.sin(ya * 0.011)) * 0.05 * k.v / 9; const P = C.pista;
    if (x.paso === 'sale' && i >= 8) { x.paso = 'conos'; di('Pase entre los conos. Entre. No encima.', 'serio'); }
    for (const c of x.conos) if (c.ok) { if (k.y < 0.6 && Math.hypot(c.o.position.x - k.x, c.o.position.z - k.z) < 0.92) { c.ok = false; c.v = [Math.sin(k.h) * k.v * 0.7 + (Math.random() - 0.5) * 3, 5.5, Math.cos(k.h) * k.v * 0.7 + (Math.random() - 0.5) * 3]; k.v *= 0.8; if (ya - (x.ucono || 0) > 900) { x.ucono = ya; falta(una(['Ese cono tenía familia.', 'El cono estaba quieto.', 'Dije entre. ENTRE.', 'Anoto: odia los conos.']), 'dolor'); } } } else if (c.v) { c.v[1] -= 14 * dt; c.o.position.x += c.v[0] * dt; c.o.position.y += c.v[1] * dt; c.o.position.z += c.v[2] * dt; c.o.rotation.x += dt * 9; c.o.rotation.z += dt * 6; if (c.o.position.y < 0.1) { c.o.position.y = 0.2; c.o.rotation.set(Math.PI / 2, 0, c.o.rotation.z); c.v = null; } }
    // luz roja
    if (x.paso === 'conos' && i >= 112 && i < 200) { x.paso = 'rojo'; x.luz = 0; di('Semáforo. Se frena con el pedal.', 'susto', 3.2); $('pedal').classList.add('aqui'); }
    if (x.paso === 'rojo') { x.luz += dt; const verde = x.verde || (x.verde = x.quieto > 1.4 || x.luz > 11), dist = 149 - i; if (k.v < 0.6 && dist > -2 && dist < 26) x.quieto = (x.quieto || 0) + dt; if (verde && !x.dijo) { x.dijo = 1; nota(660, 990, 0.18, 0, 'triangle'); di(una(['Verde. Sale con cuidado.', 'Verde. Respiramos y seguimos.']), 'feliz'); $('pedal').classList.remove('aqui'); }
      if (i >= 151) { if (!verde) { falta('¡Estaba en ROJO! Esa vale por dos.', 'susto', 2); $('pedal').classList.remove('aqui'); } x.paso = 'vapatos'; } }
    x.luces.forEach((o, n) => { const si = n === (x.verde ? 1 : 0); o.material.color.copy(o.c).multiplyScalar(si ? 1 : 0.16); });
    // los patos
    if (x.paso === 'vapatos' && i >= 178) { x.paso = 'patos'; di('¡Cuidado! Familia cruzando.', 'susto', 3); $('pedal').classList.add('aqui'); nota(520, 380, 0.09, 0.1, 'sawtooth'); nota(520, 380, 0.12, 0.26, 'sawtooth'); }
    const va = ['patos', 'cajonva', 'cajon', 'fin'].includes(x.paso); for (const p of x.patitos) { if (va && !p.vuela) p.lat -= dt * (x.prisa ? 3.4 : 2.3); const q = P.pts[219], l = P.lados[219], a = ya * 0.012 + p.i; if (p.vuela) { p.vuela += dt; p.o.position.y = p.vuela * 4.2; p.o.position.x += p.vx * dt; p.o.position.z += p.vz * dt; p.o.rotation.y += dt * 5; for (const s of [-1, 1]) p.o['ala' + s].rotation.z = s * Math.sin(ya * 0.05) * 1.3; p.o.visible = p.vuela < 3; continue; }
      p.o.visible = p.lat > -7; p.o.position.set(q.x + l.x * p.lat, Math.abs(Math.sin(a)) * 0.1, q.z + l.z * p.lat); p.o.rotation.y = Math.atan2(-l.x, -l.z); p.o.rotation.z = Math.sin(a) * 0.12;
      if (p.o.visible && Math.abs(p.lat) < 5 && k.y < 0.8 && Math.hypot(p.o.position.x - k.x, p.o.position.z - k.z) < 1.35) { p.vuela = 0.01; p.vx = (Math.random() - 0.5) * 5; p.vz = (Math.random() - 0.5) * 5; nota(700, 420, 0.1, 0, 'sawtooth'); nota(760, 430, 0.14, 0.12, 'sawtooth'); explotar(p.o.position.x, 0.8, p.o.position.z, ['#ffffff', '#ffe04d'], 10, 2); k.v *= 0.5; x.patos++; if (x.patos === 1 || x.patos === 4) falta(x.patos === 1 ? '¡LOS PATOS! Están bien. Yo no.' : 'Ya nada más faltaba el papá.', 'susto'); } }
    if (x.paso === 'patos' && i >= 226) { x.paso = 'cajonva'; $('pedal').classList.remove('aqui'); di(x.patos ? 'Siga. No volteemos.' : 'Muy bien. La mamá pato le hizo una seña.', x.patos ? 'triste' : 'feliz'); }
    if (x.paso === 'cajonva' && i >= 308) { x.paso = 'cajon'; di('Y ahora estaciónese en el cajón amarillo.', 'serio', 4); $('pedal').classList.add('aqui'); }
    x.flecha.position.y = 3 + Math.sin(ya * 0.006) * 0.3; x.flecha.rotation.y = ya * 0.002; x.flecha.visible = x.paso === 'cajon';
    if (x.paso === 'cajon') { const d = Math.hypot(x.lugar.x - k.x, x.lugar.z - k.z); if (k.v < 0.5 && d < 2.3) { x.paso = 'fin'; acabar(d < 0.9 ? 'Quedó derechito. No me lo esperaba.' : 'Más o menos adentro. Cuenta.'); } else if (i >= x.cajon + 14 || i < 60) { falta('El cajón era allá atrás.', 'decepcion'); x.paso = 'fin'; setTimeout(() => { if (X === x) acabar('Aquí está bien. Aquí me bajo.'); }, 1800); } }
    // salirse del camino
    const lat = Math.abs((k.x - P.pts[k.i].x) * P.lados[k.i].x + (k.z - P.pts[k.i].z) * P.lados[k.i].z); x.fuera = lat > 4 && x.paso !== 'fin' ? x.fuera + dt : 0; if (x.fuera > 0.9 && ya - (x.upasto || 0) > 6000) { x.upasto = ya; falta(una(['Eso es pasto, joven.', 'Por ahí no hay calle.', 'Ahí vive gente.']), 'susto'); }
  }
  function acabar(texto) {
    const x = X, C = carrera; if (!C || x.listo) return; x.listo = true; C.fin = 1; $('pedal').classList.remove('aqui'); const pasa = x.faltas <= TOPE; di(texto, 'grave', 9); const s = C.k[0].e; if (!s.muerta) { s.n.energia = Math.max(0, s.n.energia - 5); s.n.animo = Math.min(100, s.n.animo + (pasa ? 14 : 4)); Juego.guardar(); }
    setTimeout(() => { if (X !== x || carrera !== C) return; const p = $('podio'), b = (t_, f) => Object.assign(document.createElement('button'), { textContent: t_, onclick: f }), l = t_ => Object.assign(document.createElement('p'), { textContent: t_ }); if (pasa) { Magia.grito('¡APROBADO!', { colores: ['#1fa84a'] }); SONIDOS.gana(); } else sonar('no');
      p.replaceChildren(l(pasa ? 'Aprobado' : 'Reprobado'), l(x.faltas ? `${x.faltas} ${x.faltas === 1 ? 'falta' : 'faltas'}. Se permiten ${TOPE}.` : '¡Sin una sola falta!'), l(pasa ? 'Don Musgo firma con la mano temblando.' : 'Don Musgo pide un vaso de agua.'), ...(pasa ? [b('Tomarme la foto', () => { const d = { faltas: x.faltas, patos: x.patos }; Carreras.salir(); Licencias.entregar('m', d); })] : [b('Otra vez', () => { Carreras.salir(); empezar(); }), b('Salir', () => Carreras.salir())])); setTimeout(() => { if (X === x && carrera === C) p.hidden = false; }, pasa ? 1500 : 300); }, 2300);
  }
  const quitar = () => { X?.globo?.remove(); $('pedal').classList.remove('aqui'); X = null; };
  return { empezar, quitar, get de() { return X; } };
})();
