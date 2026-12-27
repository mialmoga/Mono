// Retos por tarjeta: una imagen con tu Mono y un QR. Se manda como foto normal; el QR aguanta aunque WhatsApp la aplaste.
// Sin servidor: el que la recibe pelea contra tu copia, y su tarjeta de regreso repite la misma pelea en tu teléfono.
const Reto = (() => {
  const H = 36e5, VIGE = 48 * H, REGRESO = 7 * 24 * H, CLAVE = 'mono-retos', CASA = location.hostname.endsWith('.github.io') ? location.origin + location.pathname : 'https://mialmoga.github.io/Mono/', TIPO = "'Press Start 2P', monospace";
  const EST = Object.keys(Peleas.ESTRATEGIAS), alguno = l => l[Math.floor(Math.random() * l.length)];
  let libro = { mios: {}, vistos: {} };
  try { const l = JSON.parse(localStorage.getItem(CLAVE)); if (l?.mios && l?.vistos) libro = l; } catch {}
  const guardar = () => {
    for (const k in libro.mios) if (Date.now() - libro.mios[k].t > VIGE + REGRESO) delete libro.mios[k];
    for (const k in libro.vistos) if (Date.now() - libro.vistos[k].t > 2 * REGRESO) delete libro.vistos[k]; // para entonces ya caducó
    try { localStorage.setItem(CLAVE, JSON.stringify(libro)); } catch {}
  };
  const huella = txt => { let a = 2166136261, b = 5381; for (const c of txt) { const n = c.charCodeAt(0); a = Math.imul(a ^ n, 16777619) >>> 0; b = (Math.imul(b, 33) ^ n) >>> 0; } return [a, b]; };
  const sello = txt => huella('mono·' + txt + '·reto').map(n => n.toString(36)).join('').slice(0, 10);

  // --- El Mono en chiquito: solo lo que se ve y lo que pelea ---
  const corto = v => typeof v === 'number' ? +v.toFixed(3) : v;
  // lo que le salió raro a un clon, en unas cuantas letras: copia, rarezas, material, color y si ya es garabato
  const RAREZAS = { o: 'ojo', t: 'tuerto', b: 'brazo', a: 'unala', c: 'cabezon', h: 'chueca', d: 'dispar' }, MATES = { m: 'metal', c: 'cristal', p: 'perla' }, letraDe = (T, x) => Object.keys(T).find(k => T[k] === x) || '';
  const rareza = C => [C.g, C.m.map(x => letraDe(RAREZAS, x)).join(''), letraDe(MATES, C.mat), C.tono || 0, C.gar ? 1 : 0].join('|');
  function rarezaDe(x) { const [g, m, mat, tono, gar] = String(x).slice(0, 40).split('|'); if (!(+g >= 1)) return null; return { g: Math.min(99, Math.round(+g)), o: 0, de: '', m: [...new Set(m || '')].map(k => RAREZAS[k]).filter(Boolean).slice(0, 6), ...(MATES[mat] && { mat: MATES[mat] }), ...(+tono && { tono: Math.max(-1, Math.min(1, +tono)) }), ...(gar === '1' && { gar: 1 }) }; }
  function encoger(e) {
    const g = e.genes ? Object.fromEntries(Object.entries(e.genes).map(([k, v]) => [k, corto(v)])) : 0;
    return [e.id, e.semilla, e.tipo || 0, g, e.forma || 0, Ridiculo.trae(e) || 0, Math.round(e.edad), e.rango || 0, (e.brote ? 1 : 0) + (e.aletas ? 2 : 0) + (e.muerta ? 4 : 0) + (e.salvaje ? 8 : 0), Juego.STATS.map(k => Math.round(e[k] || 5)), ['comida', 'energia', 'animo', 'limpieza'].map(k => Math.round(e.n?.[k] ?? 80)), e.victorias || 0, ...(e.muerta && e.esp || e.clon ? [Math.round(e.muerta && e.esp || 0)] : []), ...(e.clon ? [rareza(e.clon)] : [])];
  }
  function crecer(a) { // y de regreso, pasando por la misma revisión que un respaldo
    const [id, semilla, tipo, genes, forma, acc, edad, rango, b, st, n, victorias, esp, raro] = a, clon = raro && rarezaDe(raro), num = (v, m) => Math.max(0, Math.min(m, Math.round(+v) || 0));
    const e = { v: 1, id: +id, semilla: +semilla, tipo: tipo || null, ...(genes && { genes }), forma: forma || null, acc: acc ? String(acc) : null, edad: num(edad, 1e5), rango: num(rango, 3), modo: 'eterno', nacida: true, muerta: !!(b & 4), etapas: 2, durmiendo: false, cuidadoSum: 0, cuidadoT: 0, entrenos: 0, sobrecomidas: 0, criticoT: 0, visto: 0, victorias: num(victorias, 9999), cari: 50, n: {}, ...(clon && { clon }) };
    Juego.STATS.forEach((k, i) => e[k] = num(st[i], 99)); ['comida', 'energia', 'animo', 'limpieza'].forEach((k, i) => e.n[k] = num(n[i], 100)); if (esp && b & 4) e.esp = num(esp, 99999); if (b & 1) e.brote = true; if (b & 2) e.aletas = true;
    const x = Juego.leer(JSON.stringify({ app: 'mono', v: 1, criaturas: [e] }))[0]; soltar(Criaturas.crear(x.semilla, x.tipo, x.genes).grupo); if (b & 8) x.salvaje = true; return x;
  }
  const pasar = async (b, s) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(s)).arrayBuffer());
  async function escribir(d) { const b = await pasar(new TextEncoder().encode(JSON.stringify(d)), new CompressionStream('deflate-raw')), c = btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); return `${CASA}#reto=${c}.${sello(c)}`; }
  async function leer(url) {
    const m = /#reto=([\w-]{20,4000})\.(\w{6,10})$/.exec(url || ''); if (!m) return null; if (sello(m[1]) !== m[2]) throw new Error('sello');
    const d = JSON.parse(new TextDecoder().decode(await pasar(Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), new DecompressionStream('deflate-raw'))));
    if (!/^[a-z0-9]{6,12}$/.test(d.i) || !['r', 'v'].includes(d.k) || !Number.isFinite(d.t) || !(d.e in EST)) throw new Error('datos');
    return { ...d, m: crecer(d.m), e: EST[d.e], p: PODERES.some(p => p[0] === d.p && p[4] === 'pelea') ? d.p : '', c: Ridiculo.es(d.c) ? d.c : '' };
  }

  // --- La imagen ---
  const lienzo = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  function letra(x, t_, a, b, tam, color, ancho = 940, orilla) { do { x.font = `${tam}px ${TIPO}`; } while (x.measureText(t_).width > ancho && --tam > 12); x.textAlign = 'center'; x.textBaseline = 'middle'; if (orilla) { x.lineJoin = 'round'; x.lineWidth = tam * 0.34; x.strokeStyle = orilla; x.strokeText(t_, a, b); } x.fillStyle = color; x.fillText(t_, a, b); }
  const caja = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };
  function qr(x, url, a, b, lado) {
    const q = qrcode(0, 'L'); q.addData(url); q.make(); const n = q.getModuleCount(), m = Math.floor(lado / (n + 8)), s = m * n, o = (lado - s) / 2; // los cuadritos caen en pixeles enteros
    x.fillStyle = '#ffffff'; caja(x, a, b, lado, lado, 18); x.fill(); x.fillStyle = '#000000'; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (q.isDark(i, j)) x.fillRect(Math.round(a + o) + j * m, Math.round(b + o) + i * m, m, m);
  }
  // actores: [{ e, x, y, z, giro, cae, escala, cara }]
  function escenita(actores, w, h) {
    const r = Carta.dibujante(), es = new THREE.Scene(); Carta.luces(es); const cam = new THREE.PerspectiveCamera(28, w / h, 0.1, 60), sueltos = [];
    for (const A of actores) {
      const m = Criaturas.crear(A.e.semilla, A.e.tipo, A.e.genes); vestir(m, A.e); if (A.e.muerta) m.fantasma(); if (A.cara) Rivales.cejas(m, A.cara);
      for (const k in m.boca || {}) m.boca[k].visible = k === (A.boca || 'smile'); if (A.brazos) m.brazos.forEach(q => q.g.rotation.z = q.base + q.ph * A.brazos); if (A.ko) m.ojos.forEach(o => o.scale.y = 0.1);
      m.grupo.position.set(0, 0, 0); m.grupo.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(m.grupo), t_ = b.getSize(new THREE.Vector3()), q = b.getCenter(new THREE.Vector3()), k = A.alto / Math.max(t_.y, t_.x * 0.8), eje = new THREE.Group(), g = new THREE.Group();
      m.grupo.position.set(-q.x, -q.y, -q.z); eje.add(m.grupo); eje.rotation.y = A.giro || 0; g.add(eje); g.scale.multiplyScalar(k); g.rotation.z = A.cae || 0; g.updateMatrixWorld(true); const c = new THREE.Box3().setFromObject(g); g.position.set(A.x, (A.y || 0) - c.min.y, A.z || 0); es.add(g); sueltos.push(g);
    }
    cam.position.set(0, 2.1, 8.6); cam.lookAt(0, 1.45, 0); r.setPixelRatio(1); r.setSize(w, h, false); r.setClearColor(0, 0); r.render(es, cam);
    const c = lienzo(w, h); c.getContext('2d').drawImage(r.domElement, 0, 0, w, h); sueltos.forEach(soltar); return c;
  }
  function fondo(x, c1, c2, cy) {
    const d = x.createLinearGradient(0, 0, 0, 1350); d.addColorStop(0, c1); d.addColorStop(1, c2); x.fillStyle = d; x.fillRect(0, 0, 1080, 1350); x.fillStyle = 'rgba(255,255,255,.1)'; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; x.beginPath(); x.moveTo(540, cy); x.arc(540, cy, 1300, a, a + 0.2); x.fill(); }
    x.strokeStyle = '#241038'; x.lineWidth = 22; x.strokeRect(11, 11, 1058, 1328); x.strokeStyle = '#ffd23f'; x.lineWidth = 7; x.strokeRect(27, 27, 1026, 1296);
  }
  const cuando = ms => new Date(ms).toLocaleString('es-MX', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  async function tarjetaReto(e, d, url) {
    await document.fonts.load(`20px ${TIPO}`).catch(() => {}); const c = lienzo(1080, 1350), x = c.getContext('2d'), el = Magia.elemento(e), n = nombreDe(e);
    fondo(x, el.colores[0], '#2a1450', 480); letra(x, '¡TE RETO!', 540, 118, 84, '#fff3b0', 960, '#241038');
    x.fillStyle = 'rgba(20,8,40,.35)'; x.beginPath(); x.ellipse(540, 742, 270, 40, 0, 0, 7); x.fill(); x.drawImage(escenita([{ e, x: 0, alto: 2.75, giro: -0.12, cara: 'furia', boca: 'open' }], 1000, 640), 40, 172);
    letra(x, n, 540, 812, 50, '#ffffff', 900, '#241038'); letra(x, `F ${e.fuerza}   V ${e.velocidad}   D ${e.defensa}   ${e.victorias} victorias`, 540, 868, 20, '#ffe9a8', 900);
    qr(x, url, 56, 910, 384); const T = [d.c ? ['El que pierda trae', 20, '#ffffff'] : ['Pelea amistosa', 22, '#ffffff'], ...(d.c ? [[`${Ridiculo.nombre(d.c)}`, 24, '#ff9bc8'], ['24 horas', 20, '#ffffff']] : [['(por el puro orgullo)', 18, '#ff9bc8']]), ['Un solo intento', 22, '#fff27a'], ['Caduca:', 18, '#ffffff'], [cuando(d.t + VIGE), 22, '#fff27a']];
    T.forEach(([t_, s, col], i) => letra(x, t_, 744, 936 + i * 46, s, col, 570)); caja(x, 470, 1210, 552, 84, 14); x.fillStyle = 'rgba(20,8,40,.55)'; x.fill(); letra(x, 'En Mono: Pelear, Abrir tarjeta', 746, 1236, 17, '#ffffff', 520); letra(x, 'o escanéala con la cámara', 746, 1268, 17, '#ffffff', 520);
    return c;
  }
  const TIRADO = ['{p} quedó por ahí tirado', '{p} dice que se resbaló', 'Alguien recoja a {p}', '{p} está descansando los ojos', '{p} pide que no le tomen foto', '{p} ya quería acostarse'];
  async function tarjetaFin(gana, pierde, d, url, n) {
    await document.fonts.load(`20px ${TIPO}`).catch(() => {}); const c = lienzo(1080, 1350), x = c.getContext('2d'), G = nombreDe(gana), P = nombreDe(pierde), azar = k => { const v = Math.sin(k * 91.7 + n % 1000) * 43758.5; return v - Math.floor(v); };
    fondo(x, '#ff9a3c', '#6a2a8c', 470); for (let i = 0; i < 90; i++) { x.save(); x.translate(40 + azar(i) * 1000, 40 + azar(i + 200) * 760); x.rotate(azar(i + 400) * 6); x.fillStyle = ['#ff4d8d', '#ffe14d', '#5fe3ff', '#9dff7a', '#ffffff'][i % 5]; x.fillRect(-7, -11, 14, 22); x.restore(); }
    letra(x, `¡GANA ${G.toUpperCase()}!`, 540, 118, 74, '#fff3b0', 960, '#241038');
    x.fillStyle = '#3b1a52'; x.beginPath(); x.ellipse(540, 800, 500, 62, 0, 0, 7); x.fill(); const D = x.createLinearGradient(0, 640, 0, 800); D.addColorStop(0, '#ffe27a'); D.addColorStop(1, '#d98a1a'); x.fillStyle = D; caja(x, 170, 668, 420, 128, 14); x.fill(); x.lineWidth = 8; x.strokeStyle = '#3b1a52'; x.stroke(); letra(x, '1', 380, 738, 62, '#7a4208');
    const k = 640 / (2 * Math.tan(14 * Math.PI / 180) * 8.6); // pixeles por unidad
    x.drawImage(escenita([{ e: gana, x: -160 / k, y: 0.3, alto: 2.45, giro: 0.12, boca: 'open', brazos: 2.1 }, { e: pierde, x: 292 / k, y: -0.42, z: 0.6, alto: 1.8, giro: 0.35, cae: -1.45, ko: true, boca: 'sad' }], 1080, 640), 0, 172);
    for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.4, X = 890 + Math.cos(a) * 92, Y = 590 + Math.sin(a) * 26; x.fillStyle = '#ffe14d'; x.strokeStyle = '#3b1a52'; x.lineWidth = 5; x.beginPath(); for (let j = 0; j < 10; j++) { const b = j * Math.PI / 5 - 1.57, r = j % 2 ? 9 : 21; x.lineTo(X + Math.cos(b) * r, Y + Math.sin(b) * r); } x.closePath(); x.stroke(); x.fill(); }
    letra(x, TIRADO[n % TIRADO.length].replace('{p}', P), 540, 872, 26, '#ffffff', 940, '#3b1a52');
    qr(x, url, 56, 910, 384); [[`${G} contra ${P}`, 24, '#ffe9a8'], ...(d.c ? [[`${P} trae 24 horas:`, 19, '#ffffff'], [Ridiculo.nombre(d.c), 24, '#ff9bc8']] : [['Y todo quedó', 20, '#ffffff'], ['en familia.', 20, '#ffffff']]), ['Ábrela en Mono', 22, '#fff27a'], ['y mira la pelea.', 20, '#fff27a']].forEach(([t_, s, col], i) => letra(x, t_, 744, 944 + i * 50, s, col, 570));
    caja(x, 470, 1210, 552, 84, 14); x.fillStyle = 'rgba(20,8,40,.55)'; x.fill(); letra(x, 'En Mono: Pelear, Abrir tarjeta', 746, 1236, 17, '#ffffff', 520); letra(x, 'o escanéala con la cámara', 746, 1268, 17, '#ffffff', 520);
    return c;
  }
  const mostrar = async (c, archivo, texto, nota) => mostrarImagen(await new Promise(ok => c.toBlob(ok, 'image/png')), archivo, 'Tarjeta de Mono', texto, nota);

  // --- Mandar un reto ---
  async function mandar(e, est, poder, castigo) {
    const i = [...crypto.getRandomValues(new Uint8Array(8))].map(n => 'abcdefghijkmnpqrstuvwxyz23456789'[n % 32]).join(''), d = { k: 'r', i, t: Date.now(), m: encoger(e), e: EST.indexOf(est), p: usarPoder(poder), c: castigo };
    libro.mios[i] = { t: d.t, d, de: e.id, r: [] }; guardar(); await ensenar(i);
  }
  async function ensenar(i) { const { d } = libro.mios[i], m = crecer(d.m); await mostrar(await tarjetaReto(m, d, await escribir(d)), `reto-${nombreDe(m).toLowerCase()}.png`, `¡${nombreDe(m)} te reta! Abre esta imagen en Mono (Pelear, Abrir tarjeta). Tienes hasta el ${cuando(d.t + VIGE)} ${CASA}`, 'Mándala como foto, así nomás. Sirve una vez por persona y caduca en 2 días.'); }

  // --- Abrir una tarjeta, de ida o de regreso ---
  const semillaDe = (i, id) => huella(i + '|' + id)[0], nota_ = txt => { decir(txt); avisoHasta = Date.now() + 6000; sonar('no'); lcd(); };
  async function abrir(url) {
    let d; try { d = await leer(url); } catch (err) { console.log('RETO', err.message); nota_('Esa tarjeta está dañada o alguien le movió.'); return true; }
    if (!d) return false; if (ocupado() || window.hayMesa?.()) { nota_('Termina lo que estás haciendo y ábrela otra vez.'); return true; }
    d.k === 'r' ? recibir(d) : regresar(d); return true;
  }
  function recibir(d) {
    if (libro.mios[d.i]) return nota_('Ese reto es tuyo. Mándaselo a alguien.'); if (libro.vistos[d.i]) return nota_('Ese reto ya lo peleaste. Era un solo intento.');
    if (Date.now() > d.t + VIGE) return nota_('Ese reto ya caducó. Pídele otro.'); if (d.t > Date.now() + 2 * H) return nota_('Ese reto viene del futuro. Revisa la hora del teléfono.');
    Juego.avanzar(); const mios = Juego.todas.filter(e => Juego.puedePelear(e) && e.id !== d.m.id); let presta = null; // quien apenas llega pelea con uno prestado
    if (!mios.length) { if (Juego.todas.some(e => e.nacida)) return nota_('Necesitas un Mono despierto y con energía. El reto te espera.'); presta = crecer(encoger({ ...salvaje.nuevo(semillaDe(d.i, 'prestado')), victorias: 0 })); }
    const n = nombreDe(d.m), sel = (l, id) => { const s = Object.assign(document.createElement('select'), { id }); s.append(...l.map(([t_, v]) => new Option(t_, v))); return s; }, quedan = Math.max(1, Math.round((d.t + VIGE - Date.now()) / H));
    const quien = sel(presta ? [[`${nombreDe(presta)} (prestado)`, 'p']] : mios.map(e => [nombreDe(e), e.id]), 'rquien'), como = sel(EST.map(k => [Peleas.ESTRATEGIAS[k].nombre, k]), 'rcomo'), pod = sel([['Sin power-up', ''], ...PODERES.filter(p => p[4] === 'pelea' && tengo(p[0])).map(p => [`${p[1]} (${tengo(p[0])})`, p[0]])], 'rpod');
    if ([...quien.options].some(o => o.value === String(Juego.s.id))) quien.value = Juego.s.id;
    const P = t_ => Object.assign(document.createElement('p'), { textContent: t_ }), B = (t_, f) => Object.assign(document.createElement('button'), { textContent: t_, onclick: f }), cierra = () => { hoja.hidden = true; hoja.replaceChildren(); };
    const cara = escenita([{ e: d.m, x: 0, alto: 2.6, giro: -0.12, cara: 'furia', boca: 'open' }], 360, 280);
    hoja.replaceChildren(Object.assign(document.createElement('h3'), { textContent: `¡${n} te reta!` }), cara, P(`Fuerza ${d.m.fuerza} · Velocidad ${d.m.velocidad} · Defensa ${d.m.defensa}`), P(`${d.c ? `El que pierda trae 24 horas: ${Ridiculo.nombre(d.c)}.` : 'Pelea amistosa.'} Es un solo intento. Quedan ${quedan} h.`), quien, como, ...(pod.options.length > 1 ? [pod] : []),
      Object.assign(document.createElement('div'), {}), P('')); hoja.querySelector('div').append(B('¡Acepto!', () => { const e = presta || mios.find(x => String(x.id) === quien.value); cierra(); pelear(d, e, como.value, usarPoder(pod.value), !!presta); }), B('Ahora no', cierra)); hoja.lastChild.remove(); hoja.hidden = false; sonar('nace');
  }
  const pagar = n => { const p = bolsa.retos?.f === hoy() ? bolsa.retos.n : 0; if (p >= 5) return ''; bolsa.retos = { f: hoy(), n: p + 1 }; bolsa.monedas += n; guardarBolsa(); return ` +${n} monedas.`; };
  function pelear(d, e, est, poder, presta) {
    const yo = encoger(e), datos = [{ ...d.m, poder: d.p }, { ...crecer(yo), poder }], semilla = semillaDe(d.i, yo[0]), g = Peleas.simular(datos, [d.e, est], semilla).ganador, V = { k: 'v', i: d.i, t: Date.now(), m: yo, e: EST.indexOf(est), p: poder, c: d.c };
    libro.vistos[d.i] = { t: d.t, V, el: encoger(d.m), g }; guardar(); // se gasta al empezar: cerrar a media pelea no da otra oportunidad
    irA(null); arrancar(datos, [d.m, e], [d.e, est], semilla); pelea.nota = (g ? pagar(15).trim() : presta ? '' : d.c ? Ridiculo.castigar(e, d.c, nombreDe(d.m)) : '') + (g && d.c ? ` ${nombreDe(d.m)} va a traer: ${Ridiculo.nombre(d.c)}.` : '');
    if (!g && !presta) Travesuras.poner(nombreDe(d.m), 10); // el que gana deja su recuerdito
    pelea.alSalir = () => ensenarFin(d.i);
  }
  async function ensenarFin(i) { const { V, el, g } = libro.vistos[i], a = crecer(el), b = crecer(V.m), n = [nombreDe(a), nombreDe(b)]; await mostrar(await tarjetaFin(g ? b : a, g ? a : b, V, await escribir(V), semillaDe(i, V.m[0])), `resultado-${n[1].toLowerCase()}.png`, `${g ? `¡${n[1]} le ganó a ${n[0]}!` : `${n[0]} le ganó a ${n[1]}.`} Abre esta imagen en Mono (Pelear, Abrir tarjeta) y mira la pelea. ${CASA}`, `Mándasela de regreso a quien te retó, para que vea la pelea.`); }
  function regresar(d) {
    const R = libro.mios[d.i]; if (!R) return nota_(libro.vistos[d.i] ? 'Esa es para mandársela a quien te retó.' : 'Esa respuesta es de un reto que no salió de aquí, o ya es muy vieja.');
    if (R.r.some(x => x[0] === d.m.id)) return nota_(`La pelea contra ${nombreDe(d.m)} ya la viste.`); if (R.r.length >= 20) return nota_('Ese reto ya tuvo demasiadas respuestas.');
    const yo = crecer(R.d.m), datos = [{ ...yo, poder: R.d.p }, { ...d.m, poder: d.p }], est = [EST[R.d.e], d.e], semilla = semillaDe(d.i, d.m.id), g = Peleas.simular(datos, est, semilla).ganador, real = [...Juego.todas, ...Juego.caja].find(e => e.id === R.de);
    R.r.push([d.m.id, g]); guardar(); if (g) Travesuras.poner(nombreDe(d.m), 10); irA(null); arrancar(datos, [real || yo, d.m], est, semilla); const c = R.d.c;
    pelea.nota = (g ? real && c ? Ridiculo.castigar(real, c, nombreDe(d.m)) : '' : pagar(10).trim() + (c ? ` ${nombreDe(d.m)} trae: ${Ridiculo.nombre(c)}.` : ''));
  }

  // --- Leer el QR de una imagen, aunque venga aplastada ---
  async function deImagen(archivo) {
    let b; try { b = await createImageBitmap(archivo); } catch { return null; }
    const c = lienzo(1, 1), x = c.getContext('2d', { willReadFrequently: true });
    for (const [lado, y0] of [[1350, 0], [1350, 0.62], [2000, 0.62], [900, 0], [1800, 0], [650, 0.6]]) { // completa, y luego nada más el pedazo del QR
      const k = lado / Math.max(b.width, b.height), w = c.width = Math.round(b.width * k), h = c.height = Math.round(b.height * (1 - y0) * k); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.imageSmoothingQuality = 'high'; x.drawImage(b, 0, b.height * y0, b.width, b.height * (1 - y0), 0, 0, w, h);
      const r = jsQR(x.getImageData(0, 0, w, h).data, w, h); if (r?.data) return r.data;
    }
    return null;
  }
  async function cargar(archivo) { decir('Leyendo la tarjeta…'); lcd(); const u = await deImagen(archivo); if (u && await abrir(u)) return true; nota_('No encontré un reto en esa imagen. Que se vea completo el cuadrito.'); return false; }

  // --- Pantallas ---
  const hoja = Object.assign(document.createElement('div'), { id: 'retohoja', hidden: true }); document.body.append(hoja);
  const zona_ = document.createElement('section'); zona_.dataset.tab = 'pelear';
  zona_.innerHTML = '<div class="fila"><button id="retotar">Retar por tarjeta</button><button id="retoabrir">Abrir tarjeta</button></div><div id="retosel" hidden><div class="fila"><select id="tq" aria-label="Tu peleador"></select><select id="te" aria-label="Estrategia"></select></div><div class="fila"><select id="tp" class="poder" data-para="pelea" aria-label="Power-up" hidden></select><select id="tc" aria-label="Qué se juega"></select></div><div class="fila"><button id="tya">Hacer tarjeta</button></div><div id="retolista"></div></div><input id="retoarchivo" type="file" accept="image/*" hidden>';
  $('otrotel').closest('section').before(zona_);
  $('te').append(...EST.map(k => new Option(Peleas.ESTRATEGIAS[k].nombre, k))); $('tc').append(new Option('Amistoso', ''), ...Ridiculo.IDS.map(id => new Option(`Pierde y trae: ${Ridiculo.nombre(id)}`, id)));
  function lista() {
    const f = (t_, b, fn) => { const d = document.createElement('p'); d.append(t_ + ' ', Object.assign(document.createElement('button'), { textContent: b, onclick: fn })); return d; }, l = [];
    for (const [i, R] of Object.entries(libro.mios).sort((a, b) => b[1].t - a[1].t).slice(0, 4)) { const n = nombreDe(crecer(R.d.m)), g = R.r.filter(x => !x[1]).length, q = R.t + VIGE - Date.now(), r = R.r.length ? ` Ganó ${g} de ${R.r.length}.` : ''; if (q > 0) l.push(f(`${n}: quedan ${Math.ceil(q / H)} h.${r}`, 'Ver', () => ensenar(i))); else if (r) l.push(Object.assign(document.createElement('p'), { textContent: `${n}: ya caducó.${r}` })); }
    for (const [i, R] of Object.entries(libro.vistos).sort((a, b) => b[1].V.t - a[1].V.t).slice(0, 3)) l.push(f(`Contra ${nombreDe(crecer(R.el))}: ${R.g ? 'ganaste' : 'perdiste'}.`, 'Resultado', () => ensenarFin(i)));
    $('retolista').replaceChildren(...l);
  }
  $('retotar').onclick = () => {
    if (!$('retosel').hidden) { $('retosel').hidden = true; return; } Juego.avanzar(); cerrar(); $('retar').hidden = $('red').hidden = $('arcadesel').hidden = true;
    const l = Juego.todas.filter(e => e.nacida); if (!l.length) { decir('Primero tiene que nacer.'); return lcd(); }
    $('tq').replaceChildren(...l.map(e => new Option(nombreDe(e), e.id))); if (l.includes(Juego.s)) $('tq').value = Juego.s.id; llenarPoderes(); lista(); $('retosel').hidden = false;
  };
  $('tya').onclick = () => { const e = Juego.todas.find(x => String(x.id) === $('tq').value); if (!e) return; $('retosel').hidden = true; mandar(e, $('te').value, $('tp').hidden ? '' : $('tp').value, $('tc').value); };
  $('retoabrir').onclick = () => $('retoarchivo').click(); $('retoarchivo').onchange = async ev => { const a = ev.target.files[0]; ev.target.value = ''; if (a) await cargar(a); };
  for (const x of document.querySelectorAll('nav button, #pelear, #arcade, #otrotel')) x.addEventListener('click', () => $('retosel').hidden = true);

  // llegó por la cámara (el QR es un enlace) o compartida desde otra app
  async function llegada() {
    const u = location.href; if (/#reto=/.test(u)) { history.replaceState(null, '', location.pathname + location.search); return abrir(u); }
    if (new URLSearchParams(location.search).has('llego')) { history.replaceState(null, '', location.pathname); try { const c = await caches.open('mono-llego'), r = await c.match('llego'); await c.delete('llego'); if (r) await cargar(await r.blob()); } catch {} }
  }
  addEventListener('hashchange', llegada); addEventListener('load', () => setTimeout(llegada, 900));
  return { abrir, cargar, deImagen, mandar, encoger, crecer, escribir, leer, ensenar, ensenarFin, tarjetaReto, tarjetaFin, get libro() { return libro; } };
})();
