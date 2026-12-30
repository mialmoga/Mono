// Tiro al pato: apuntas con la mano frente a la cámara y disparas gritando «¡pium!». También se juega con el dedo.
// La cámara y el micrófono se prenden solo aquí y nada se graba ni sale del teléfono. Los patos caen en paracaídas y se van flotando.
window.Patos = (() => {
  const W = 200, TAU = Math.PI * 2, TINTA = '#2a1b3a', POR_RONDA = 10, TIROS = 3, VIDAS = 5, CADA = 100, PREMIO = 20, TOPE_INF = 300; // en el infinito: monedas por cada tantos patos y tope del día
  const azar = (a = 1, b = 0) => b + Math.random() * (a - b), entre = (v, a, b) => Math.max(a, Math.min(b, v)), una = l => l[Math.floor(Math.random() * l.length)];
  const PATOS = { verde: { puntos: 100, cup: 3, v: 1, r: 17 }, cafe: { puntos: 150, cup: 4, v: 1.18, r: 16 }, dorado: { puntos: 500, cup: 12, v: 1.5, r: 15 } };
  const meta = r => Math.min(9, (patos?.modo === 'dedo' ? 6 : 5) + Math.ceil(r / 2));
  // con el dedo es más fácil atinar: van más rápido, giran más y salen más juntos
  const alDedo = () => patos.modo === 'dedo';
  let H = 310, S = 2, lienzo, g, hud, tapa, gatillo, espejo, aviso, sprites = {}, fondo, frente, mono, antes = 0;

  // --- Dibujos ---
  const lienzoDe = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * S); c.height = Math.ceil(h * S); const x = c.getContext('2d'); x.scale(S, S); x.lineJoin = x.lineCap = 'round'; return [c, x]; };
  const hacer = (n, w, h, pinta) => { const [c, x] = lienzoDe(w, h); x.translate(w / 2, h / 2); pinta(x); sprites[n] = { c, w, h }; };
  const forma = (x, relleno, linea = 1.4) => { if (relleno) { x.fillStyle = relleno; x.fill(); } if (linea) { x.lineWidth = linea; x.strokeStyle = TINTA; x.stroke(); } };
  const ovalo = (x, cx, cy, rx, ry, c, l = 1.4, giro = 0) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, giro, 0, TAU); forma(x, c, l); };
  const poli = (x, p, c, l = 1.4) => { x.beginPath(); p.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.closePath(); forma(x, c, l); };
  const pon = (n, x, y, giro = 0, k = 1, espejo_ = 1) => { const s = sprites[n]; g.save(); g.translate(x, y); g.rotate(giro); g.scale(k * espejo_, k); g.drawImage(s.c, -s.w / 2, -s.h / 2, s.w, s.h); g.restore(); };
  const COLORES = { verde: ['#8a6a4c', '#d9c3a0', '#2f9a5c', '#4fa8e8'], cafe: ['#a5673a', '#e8b98a', '#7a4226', '#ffd8a8'], dorado: ['#f2b41f', '#fff0a8', '#ffd23f', '#ffffff'] };
  function cuerpoPato(x, [lomo, panza, cabeza, pluma], ojo) {
    poli(x, [[-12, -1], [-21, -6], [-19, 0], [-22, 4], [-12, 5]], lomo);
    ovalo(x, -2, 2, 12.5, 8.5, lomo); x.save(); x.beginPath(); x.ellipse(-2, 2, 11.8, 7.8, 0, 0, TAU); x.clip(); ovalo(x, 0, 8, 12, 6, panza, 0); x.restore();
    ovalo(x, 9.5, -1.5, 3.4, 3.6, '#fff', 1); ovalo(x, 12, -7, 7.2, 6.8, cabeza);
    x.beginPath(); x.moveTo(17.5, -8); x.quadraticCurveTo(25, -8, 26, -4.5); x.quadraticCurveTo(22, -2.2, 17, -3.8); x.closePath(); forma(x, '#ff9f2e', 1.2);
    if (ojo === 'm') { ovalo(x, 13.4, -8.2, 3.1, 3.1, '#fff', 1); ovalo(x, 14.6, -7.6, 1.4, 1.5, TINTA, 0); poli(x, [[9.2, -13], [17.6, -9.6], [17.2, -8.2], [9.6, -10.6]], cabeza, 0); x.beginPath(); x.moveTo(9.4, -12.4); x.lineTo(17.4, -9.2); forma(x, null, 1.9); }
    else if (ojo === 'x') { x.beginPath(); for (const d of [-1, 1]) { x.moveTo(13 - 2.4 * d, -10.6); x.lineTo(13 + 2.4 * d, -6.2); } forma(x, null, 1.6); }
    else { ovalo(x, 13.4, -8.6, 3.1, 3.5, '#fff', 1); ovalo(x, 14.4, -8.2, 1.4, 1.8, TINTA, 0); }
    return pluma;
  }
  function pintarSprites() {
    sprites = {};
    for (const [n, c] of Object.entries(COLORES)) {
      for (const k of [0, 1, 2]) hacer(n + k, 58, 58, x => { const p = cuerpoPato(x, c), y = [-19, -4, 15][k]; poli(x, [[-8, -1], [-14, y], [-5, y * 0.92], [5, -1]], c[0]); poli(x, [[-6, 0], [-10, y * 0.55], [-4, y * 0.5], [2, 0]], p, 0.8); });
      hacer(n + 'x', 58, 58, x => { cuerpoPato(x, c, 'x'); poli(x, [[-8, 0], [-15, 9], [-3, 9], [4, 1]], c[0]); });
      hacer(n + 'm', 58, 58, x => { cuerpoPato(x, c, 'm'); poli(x, [[-8, 0], [-15, 9], [-3, 9], [4, 1]], c[0]); });
      hacer(n + 'flota', 60, 40, x => { x.translate(0, -2); cuerpoPato(x, c, 'm'); ovalo(x, -2, 8, 17, 5, '#ff6f91'); x.save(); x.beginPath(); x.ellipse(-2, 8, 17, 5, 0, 0, TAU); x.clip(); x.fillStyle = '#fff'; for (const i of [-15, -3, 9]) x.fillRect(i, 2, 5, 12); x.restore(); ovalo(x, -2, 8, 17, 5, null); });
    }
    hacer('paraca', 44, 40, x => { x.beginPath(); for (const a of [-17, -6, 6, 17]) { x.moveTo(a, -2); x.lineTo(0, 19); } forma(x, null, 0.8); x.beginPath(); x.moveTo(-19, 0); x.bezierCurveTo(-18, -25, 18, -25, 19, 0); x.quadraticCurveTo(13, -5, 6.5, 0); x.quadraticCurveTo(0, -5, -6.5, 0); x.quadraticCurveTo(-13, -5, -19, 0); x.closePath(); forma(x, '#ffd23f'); x.beginPath(); x.moveTo(-6.5, 0); x.quadraticCurveTo(-8, -14, 0, -18.6); x.quadraticCurveTo(8, -14, 6.5, 0); x.quadraticCurveTo(0, -5, -6.5, 0); forma(x, '#ff4f7b', 1); });
    // el pescadito de la pecera, que se burla cuando se te va uno
    for (const k of [0, 1]) hacer('pecera' + k, 60, 62, x => {
      ovalo(x, 0, 6, 24, 22, 'rgba(210,240,255,.55)', 0); x.save(); x.beginPath(); x.ellipse(0, 6, 23, 21, 0, 0, TAU); x.clip(); x.fillStyle = '#4fb8e8'; x.fillRect(-26, -4, 52, 40); x.fillStyle = '#e8cf8a'; x.fillRect(-26, 22, 52, 10); poli(x, [[-17, 24], [-14, 8], [-12, 24]], '#4fae5f', 0); poli(x, [[15, 24], [18, 12], [19, 24]], '#4fae5f', 0); x.restore();
      poli(x, [[-9, 8], [-18, 1], [-16, 8], [-18, 16]], '#ff8a2a', 1.2); ovalo(x, 1, 8, 12, 9.5, '#ff9f3a', 1.3); ovalo(x, 3, 13, 7, 3, '#ffd8a0', 0);
      if (k) { x.beginPath(); for (const a of [-1, 7]) { x.moveTo(a - 2.6, 5); x.quadraticCurveTo(a, 1.5, a + 2.6, 5); } forma(x, null, 1.5); ovalo(x, 4, 11, 4, 4, '#8a1f3a', 1.1); }
      else { for (const a of [-1, 7]) { ovalo(x, a, 4.5, 2.7, 3, '#fff', 0.9); ovalo(x, a + 0.6, 5, 1.2, 1.5, TINTA, 0); } x.beginPath(); x.moveTo(0, 11); x.quadraticCurveTo(4, 15, 8, 10.5); forma(x, null, 1.4); }
      ovalo(x, 0, 6, 24, 22, null, 1.6); ovalo(x, 0, -14, 14, 3.4, '#dff4ff', 1.4); x.globalAlpha = 0.8; ovalo(x, -13, -3, 3, 6, '#fff', 0, 0.5); x.globalAlpha = 1; });
    const [c1, c2] = Magia.elemento(Juego.s).colores;
    hacer('mira', 46, 46, x => { for (const [l, c] of [[5, TINTA], [2.4, c2]]) { x.lineWidth = l; x.strokeStyle = c; x.beginPath(); x.arc(0, 0, 14, 0, TAU); for (let i = 0; i < 4; i++) { const a = i * TAU / 4; x.moveTo(Math.cos(a) * 9, Math.sin(a) * 9); x.lineTo(Math.cos(a) * 19, Math.sin(a) * 19); } x.stroke(); } ovalo(x, 0, 0, 2, 2, '#ff3f5f', 0.8); });
    // dardos de ventosa, de los que se pegan en las ventanas. La punta va en el centro del dibujo y el palito cuelga
    const dardo = (x, gris) => { x.beginPath(); x.moveTo(-1.5, 5); x.lineTo(-1.5, 21); x.lineTo(1.5, 21); x.lineTo(1.5, 5); x.closePath(); forma(x, gris || c1, 1.1); for (const s of [-1, 1]) poli(x, [[s * 1.2, 15], [s * 5.4, 19.5], [s * 5.4, 25], [s * 1.2, 22]], gris || c2, gris ? 0 : 1.1);
      x.beginPath(); x.moveTo(-6.2, 0.6); x.quadraticCurveTo(-5.6, 4.6, -1.9, 6.6); x.lineTo(1.9, 6.6); x.quadraticCurveTo(5.6, 4.6, 6.2, 0.6); x.quadraticCurveTo(0, -1.6, -6.2, 0.6); x.closePath(); forma(x, gris || '#ff4b3a', gris ? 0 : 1.3); if (!gris) { x.beginPath(); x.moveTo(-3.6, 2.4); x.quadraticCurveTo(-3, 4, -1.6, 4.8); x.lineWidth = 1.1; x.strokeStyle = 'rgba(255,255,255,.85)'; x.stroke(); } };
    hacer('dardo', 16, 56, x => dardo(x)); hacer('orbe', 10, 20, x => { x.scale(0.66, 0.66); x.translate(0, -12.5); dardo(x); }); hacer('seco', 10, 20, x => { x.scale(0.66, 0.66); x.translate(0, -12.5); dardo(x, 'rgba(42,27,58,.4)'); });
    for (const [n, c] of [['vida', '#ff4f7b'], ['hueco', 'rgba(255,255,255,.28)']]) hacer(n, 18, 16, x => { x.beginPath(); x.moveTo(0, 6); x.bezierCurveTo(-11, -1, -5, -9, 0, -3.5); x.bezierCurveTo(5, -9, 11, -1, 0, 6); forma(x, c, n === 'vida' ? 1.3 : 0); });
    for (const [n, c] of [['si', '#ffd23f'], ['no', '#ff5d6c'], ['falta', 'rgba(255,255,255,.45)']]) hacer(n, 16, 13, x => { ovalo(x, -1.5, 1.5, 4.6, 3.2, c, n === 'falta' ? 0 : 1); ovalo(x, 2.6, -1.8, 2.5, 2.4, c, n === 'falta' ? 0 : 1); poli(x, [[4.6, -2.6], [7, -1.4], [4.6, -0.6]], c, n === 'falta' ? 0 : 0.7); });
  }

  // --- La laguna ---
  const agua = () => H * 0.8;
  function pintarFondo() {
    const hora = $('lcd').dataset.hora, noche = hora === 'noche', tarde = hora === 'tarde'; let sem = 41; const r = (a = 1, b = 0) => { sem = (Math.imul(sem, 1103515245) + 12345) >>> 0; return b + (sem >>> 8) / 16777216 * (a - b); };
    const [c, x] = lienzoDe(W, H), A = agua(), d = x.createLinearGradient(0, 0, 0, A), cielo_ = noche ? ['#141a44', '#3d3f86', '#7a5fa0'] : tarde ? ['#5a62b8', '#f08a7a', '#ffd08a'] : ['#3fa7e8', '#8fd6f5', '#e6f7e0']; cielo_.forEach((k, i) => d.addColorStop(i / 2, k)); x.fillStyle = d; x.fillRect(0, 0, W, H);
    if (noche) for (let i = 0; i < 60; i++) { x.globalAlpha = r(1, 0.3); x.fillStyle = '#fff'; x.fillRect(r(W), r(A * 0.6), 1, 1); } x.globalAlpha = 1;
    const sx = 158, sy = H * (tarde ? 0.48 : 0.2); for (const [R, a] of [[34, 0.14], [25, 0.2]]) { x.globalAlpha = a; ovalo(x, sx, sy, R, R, noche ? '#dfe6ff' : '#fff3b0', 0); } x.globalAlpha = 1; ovalo(x, sx, sy, 16, 16, noche ? '#f4f1dc' : tarde ? '#ffe08a' : '#fff0a0', 0); if (noche) for (const [a, b, R] of [[-5, -3, 3], [4, 5, 2.4], [5, -6, 1.8]]) ovalo(x, sx + a, sy + b, R, R, '#d9d3b8', 0);
    x.fillStyle = noche ? 'rgba(150,160,220,.3)' : 'rgba(255,255,255,.75)'; for (const [a, b, k] of [[40, H * 0.17, 1], [105, H * 0.31, 0.7], [20, H * 0.43, 0.6]]) { x.beginPath(); for (const [p, q, R] of [[-16, 3, 8], [-5, -2, 11], [8, 0, 9], [18, 4, 6]]) { x.moveTo(a + p * k + R * k, b + q * k); x.arc(a + p * k, b + q * k, R * k, 0, TAU); } x.fill(); }
    const lomas = noche ? ['#2f3a70', '#2a4a5c', '#234a42'] : tarde ? ['#a86f94', '#8f7a58', '#6f8a48'] : ['#86c4b8', '#7cbf6c', '#5aa852'];
    lomas.forEach((k, i) => { const y = A - 62 + i * 21; x.beginPath(); x.moveTo(0, H); for (let a = 0; a <= W; a += 5) x.lineTo(a, y + Math.sin(a / 27 + i * 2.1) * (13 - i * 3) + Math.sin(a / 11 + i) * 2.4); x.lineTo(W, H); x.closePath(); forma(x, k, i === 2 ? 1.2 : 0); });
    for (const [a, k] of [[16, 1.1], [38, 0.8], [182, 1], [163, 0.7]]) { const y = A - 26; x.fillStyle = '#6b4a35'; x.fillRect(a - 2 * k, y - 4, 4 * k, 20); for (const [p, q, R] of [[-7, -8, 9], [7, -9, 9], [0, -17, 11]]) ovalo(x, a + p * k, y + q * k, R * k, R * k, noche ? '#2c5a48' : tarde ? '#7f8a3a' : '#3f9a4c', 1.1); }
    const w = x.createLinearGradient(0, A, 0, H); w.addColorStop(0, noche ? '#4a5aa8' : tarde ? '#f0a07a' : '#6fc8ea'); w.addColorStop(1, noche ? '#1e2860' : tarde ? '#7a5a98' : '#2f86c0'); x.fillStyle = w; x.fillRect(0, A, W, H - A); x.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 22; i++) x.fillRect(r(W), A + 4 + r(H - A), r(18, 6), 1);
    fondo = c;
    // lo de adelante: los tules de donde salen los patos y la orilla donde se para el Mono
    const [f, y] = lienzoDe(W, H), verde = noche ? ['#2c5a48', '#38705a'] : tarde ? ['#6f8a3a', '#8fa04a'] : ['#3f8f45', '#5fb052'];
    for (let i = 0; i < 46; i++) { const a = r(W), alto = r(34, 14), dobla = r(7, -7); y.beginPath(); y.moveTo(a - 2, A + 7); y.quadraticCurveTo(a, A - alto * 0.5, a + dobla, A - alto); y.quadraticCurveTo(a + 2.4, A - alto * 0.4, a + 2.4, A + 7); y.closePath(); forma(y, verde[i % 2], 0.8); if (i % 5 === 0) { y.beginPath(); y.moveTo(a, A + 6); y.lineTo(a + dobla * 0.4, A - alto - 4); forma(y, null, 1.2); ovalo(y, a + dobla * 0.4, A - alto - 5, 2.3, 6, '#8a5230', 1); } }
    y.beginPath(); y.moveTo(0, H); y.lineTo(0, H - 13); y.quadraticCurveTo(W / 2, H - 31, W, H - 13); y.lineTo(W, H); y.closePath(); forma(y, noche ? '#4a7a50' : tarde ? '#a8a050' : '#8fd06a'); for (let i = 0; i < 9; i++) ovalo(y, r(W), H - r(9, 2), 1.7, 1.5, una(['#fff', '#ffd23f', '#ff8fb4']), 0); frente = f;
  }

  // --- La mano: MediaPipe Hands, guardado en la carpeta mano/ ---
  let flujo = null, video, manos = null, viendo = false, turno = 0, oido = null, cargando = null;
  const punto = { x: W / 2, y: 120, visto: -9 }, ahora = () => performance.now() / 1000;
  const conPlazo = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('tardó')), ms))]);
  async function cargarMano() {
    if (manos) return;
    if (!window.Hands) await new Promise((si, no) => { const s = document.createElement('script'); s.src = 'mano/hands.js'; s.onload = si; s.onerror = () => { s.remove(); no(new Error('sin red')); }; document.head.append(s); });
    const m = new Hands({ locateFile: f => 'mano/' + f });
    m.setOptions({ maxNumHands: 1, modelComplexity: 0, selfieMode: true, minDetectionConfidence: 0.55, minTrackingConfidence: 0.5 });
    m.onResults(r => ver(r.multiHandLandmarks?.[0])); await conPlazo(m.initialize(), 120000); manos = m;
  }
  function ver(l) {
    if (!l) return;
    // la punta del índice con su nudillo: si el dedo apunta derechito a la cámara, el nudillo todavía se ve
    const x = (l[8].x + l[5].x) / 2, y = (l[8].y + l[5].y) / 2, nx = entre((x - 0.5) / 0.6 + 0.5, 0, 1) * W, ny = entre((y - 0.46) / 0.52 + 0.5, 0, 1) * agua();
    const nueva = ahora() - punto.visto > 0.6, d = Math.hypot(nx - punto.x, ny - punto.y), k = nueva ? 1 : entre(0.22 + d / 36, 0.22, 0.92); // quieta no tiembla; rápida no se atrasa
    punto.x += (nx - punto.x) * k; punto.y += (ny - punto.y) * k; punto.visto = ahora();
  }
  async function mirar(mio) { // entre foto y foto descansa, para que el juego no se trabe en teléfonos modestos
    while (viendo && mio === turno) {
      const t0 = performance.now(); let tardo = 0;
      if (video.readyState >= 2 && patos && !patos.pausa) { try { await manos.send({ image: video }); } catch (err) { console.warn('mano', err); viendo = false; if (patos) { patos.ciega = true; } return; } tardo = performance.now() - t0; if (patos) patos.tarda = (patos.tarda || tardo) * 0.9 + tardo * 0.1; }
      await new Promise(si => setTimeout(si, Math.max(12, 50 - tardo, Math.min(120, tardo * 0.6))));
    }
  }
  // --- El oído: solo mide qué tan fuerte suena, no reconoce palabras ni graba ---
  function abrirOido() {
    if (!audio || !flujo.getAudioTracks().length) return;
    try { const f = audio.createMediaStreamSource(new MediaStream(flujo.getAudioTracks())), b = audio.createBiquadFilter(), a = audio.createAnalyser(), z = audio.createGain(); b.type = 'bandpass'; b.frequency.value = 1100; b.Q.value = 0.45; a.fftSize = 2048; z.gain.value = 0; f.connect(b); b.connect(a); a.connect(z); z.connect(audio.destination); oido = { f, z, a, d: new Float32Array(2048), ruido: 0.012, listo: false, sordo: ahora() + 0.6, nivel: 0 }; }
    catch (err) { console.warn('oído', err); oido = null; }
  }
  const sordo = s => { if (oido) oido.sordo = Math.max(oido.sordo, ahora() + s); }; // que no se dispare con sus propios ruidos
  function oir(dt) {
    const o = oido; if (!o) return; o.a.getFloatTimeDomainData(o.d); let s = 0; for (const v of o.d) s += v * v; const n = Math.sqrt(s / o.d.length), tope = Math.max(0.022, o.ruido * 3.2);
    o.nivel = entre(n / tope, 0, 1); o.ruido += (n - o.ruido) * Math.min(1, dt * (n < o.ruido * 2 ? 2 : 0.35));
    if (n < tope * 0.6) o.listo = true; else if (n > tope && o.listo && ahora() > o.sordo) { o.listo = false; tirar(); }
  }
  async function pedir() {
    const v = { facingMode: 'user', width: { ideal: 480 }, height: { ideal: 360 }, frameRate: { ideal: 30 } }, a = { echoCancellation: true, noiseSuppression: false, autoGainControl: false }, m = navigator.mediaDevices; if (!m) return null;
    try { return await m.getUserMedia({ video: v, audio: a }); } catch {}
    try { return await m.getUserMedia({ video: v }); } catch { return null; }
  }
  function apagar() { viendo = false; turno++; flujo?.getTracks().forEach(p => p.stop()); flujo = null; if (video) video.srcObject = null; if (oido) { oido.f.disconnect(); oido.z.disconnect(); oido = null; } if (espejo) espejo.hidden = true; punto.visto = -9; }
  async function prender() { // true si ya hay mano
    apagar(); const P = patos, mio = turno; decirle('Pidiendo permiso para la cámara y el micrófono…');
    const f = await pedir(); if (patos !== P || mio !== turno) { f?.getTracks().forEach(p => p.stop()); return false; }
    if (!f) { decirle(''); brindis('Sin cámara. Se juega con el dedo.'); return false; }
    flujo = f; video.srcObject = f; try { await conPlazo(video.play(), 5000); } catch {}
    if (patos !== P || mio !== turno) return false;
    if (!manos) decirle('Preparando la puntería… La primera vez baja unos 13 MB.');
    try { await (cargando ??= cargarMano().finally(() => cargando = null)); } catch (err) { console.warn('mano', err); if (patos === P && mio === turno) { apagar(); decirle(''); brindis('No se pudo preparar la mano. Se juega con el dedo.'); } return false; }
    if (patos !== P || mio !== turno) return false;
    abrirOido(); espejo.hidden = false; viendo = true; mirar(turno); return true;
  }

  // --- La partida ---
  const guardado = () => bolsa.patos ??= { rec: 0, ronda: 0, n: 0 };
  const nuevo = modo => ({ fase: 'portada', modo, inf: !!guardado().sinfin, vidas: VIDAS, limpios: 0, monedas: 0, t: 0, ronda: 1, van: 0, dio: 0, marcas: [], patos: [], tiros: 0, espera: 1, puntos: 0, cupones: 0, corcholatas: 0, racha: 0, mira: { x: W / 2, y: H * 0.4, k: 1, t: 9 }, rayos: [], fx: [], letras: [], burla: 0, cara: 'smile', caraT: 0, ensayo: 0, frio: 0 });
  const letra = (texto, x, y, c = '#fff') => patos.letras.push({ texto, x: entre(x, 26, W - 26), y, c, t: 0 });
  const plumas = (x, y, cs, n) => { for (let i = 0; i < n; i++) patos.fx.push({ x, y, vx: azar(60, -60), vy: azar(20, -70), c: una(cs), g: azar(TAU), t: 0, dura: azar(1.1, 0.6) }); };
  const gesto = (cara, s) => { patos.cara = cara; patos.caraT = s; };
  function cartel(texto) { const d = Object.assign(document.createElement('div'), { className: 'vcartel', textContent: texto }); $('lcd').append(d); setTimeout(() => d.remove(), 1700); }
  function decirle(texto) { if (aviso.textContent !== texto) aviso.textContent = texto; aviso.hidden = !texto; }
  function empezarRonda() { const P = patos; Object.assign(P, { fase: 'juega', van: 0, dio: 0, marcas: [], patos: P.patos.filter(p => p.estado === 'flota'), espera: 1.5, tiros: 0 }); cartel(P.inf ? '¡HASTA DONDE LLEGUES!' : 'RONDA ' + P.ronda); sordo(0.7); SONIDOS.entrada(); marcador(); }
  function soltar() {
    const P = patos, n = P.inf ? P.van < 25 ? 1 : P.van < 90 ? 2 : 3 : Math.min(alDedo() ? P.ronda >= 4 ? 3 : P.ronda >= 2 ? 2 : 1 : P.ronda >= 3 ? 2 : 1, POR_RONDA - P.van); if (P.inf) P.ronda = 1 + Math.floor(P.van / 10); P.tiros = TIROS * n; P.lote = n;
    for (let i = 0; i < n; i++) { const k = Math.random(), tipo = k < 0.07 ? 'dorado' : k < Math.min(0.6, 0.2 + P.ronda * 0.05) ? 'cafe' : 'verde', lado = una([-1, 1]), v = (P.inf ? Math.min(alDedo() ? 290 : 195, 58 + P.van * 0.62) : alDedo() ? Math.min(270, 72 + P.ronda * 15) : Math.min(150, 50 + P.ronda * 10)) * PATOS[tipo].v, a = azar(1.25, 0.7);
      P.patos.push({ tipo, i: P.van + i, x: azar(W - 40, 40), y: agua() - 4, vx: Math.cos(a) * v * lado, vy: -Math.sin(a) * v, v, vida: P.inf ? Math.max(3.6, 7.4 - P.van * 0.018) + (n - 1) * 0.6 : alDedo() ? Math.max(2, 4.6 - P.ronda * 0.32) + (n - 1) * 0.4 : Math.max(4, 7.6 - P.ronda * 0.4), gira: azar(1.6, 0.9), t: azar(3), estado: 'vuela' }); }
    P.van += n; cuac(una([1, 1.15, 0.9]));
  }
  const cuac = (k = 1) => { sordo(0.22); nota(520 * k, 330 * k, 0.09, 0, 'sawtooth'); nota(470 * k, 290 * k, 0.11, 0.12, 'sawtooth'); };
  function tirar(x, y) { // sin punto, sale hacia la mira
    const P = patos; if (!P || P.pausa) return; if (x !== undefined) { P.mira.x = punto.x = x; P.mira.y = punto.y = y; }
    if (P.fase === 'ensayo') { if (P.ensayo === 1) { rayo(); P.ensayo = 2; decirle(''); setTimeout(() => { if (patos === P && P.fase === 'ensayo') empezarRonda(); }, 500); } return; }
    if (P.fase !== 'juega' || P.tiros < 1 || P.frio > 0 || !P.patos.some(p => p.estado === 'vuela')) return;
    P.tiros--; P.frio = 0.16; rayo(); const m = P.mira, ayuda = P.modo === 'mano' ? 9 : P.inf ? 4 : 0; let mejor = null, cerca = 1e9;
    for (const p of P.patos) if (p.estado === 'vuela') { const d = Math.hypot(p.x - m.x, p.y - m.y); if (d < PATOS[p.tipo].r + ayuda && d < cerca) { cerca = d; mejor = p; } }
    const tiro = P.rayos.at(-1); if (mejor) { tiro.dio = true; const [x0, y0] = mano0(), l = mejor.vx < 0 ? -1 : 1; mejor.dardo = { x: entre((m.x - mejor.x) * l, -9, 13), y: entre(m.y - mejor.y, -8, 6), a: Math.atan2(m.x - x0, y0 - m.y) * l }; atinar(mejor); } else { P.racha = 0; if (P.tiros < 1) P.patos.forEach(p => { if (p.estado === 'vuela') huir(p); }); }
    marcador();
  }
  const LLEGA = 0.09, mano0 = () => [W / 2 + entre((patos.mira.x - W / 2) / W, -0.5, 0.5) * 7, H - 56]; // de dónde sale el dardo y cuánto tarda
  const plop = d => { nota(240, 980, 0.05, d, 'sine'); nota(1500, 700, 0.035, d + 0.045, 'triangle'); };
  function rayo() { const P = patos; P.rayos.push({ x: P.mira.x, y: P.mira.y, t: 0 }); P.mira.t = 0; P.mira.k = 0.65; gesto('open', 0.3); sordo(0.3); nota(1100, 240, 0.09, 0, 'triangle'); nota(190, 80, 0.07, 0, 'square'); plop(LLEGA); if (navigator.vibrate) navigator.vibrate(18); }
  function atinar(p) {
    const P = patos, D = PATOS[p.tipo]; p.estado = 'cae'; p.t = 0; p.vy = -34; P.dio++; P.racha++; P.marcas[p.i] = true; const pts = Math.round(D.puntos * (1 + Math.min(10, P.ronda - 1) * 0.1) * (1 + Math.min(5, P.racha - 1) * 0.1) / 10) * 10; P.puntos += pts; pagar(D.cup); if (P.inf) sumarInfinito();
    plumas(p.x, p.y, [COLORES[p.tipo][0], COLORES[p.tipo][1], '#fff'], 12); letra('+' + pts, p.x, p.y - 16, p.tipo === 'dorado' ? '#ffe14d' : '#fff'); if (P.racha > 1 && P.racha % 5 === 0) cartel(`¡${P.racha} SEGUIDOS!`); if (p.tipo === 'dorado') cartel('¡PATO DE ORO!');
    sordo(0.4); nota(700, 1300, 0.1, 0.06, 'triangle'); nota(420, 180, 0.16, 0.16, 'sawtooth'); if (P.tiros < 1) P.patos.forEach(q => { if (q.estado === 'vuela') huir(q); });
  }
  // el camino a las 100 se guarda entre partida y partida
  function sumarInfinito() {
    const P = patos, v = guardado(); v.van = (v.van || 0) + 1; if (++P.limpios % 25 === 0 && P.vidas < VIDAS) { P.vidas++; cartel('¡+1 VIDA!'); nota(660, 1320, 0.2, 0.2, 'triangle'); }
    if (v.van < CADA) return; v.van = 0; const ya = bolsa.infDia?.f === hoy() ? bolsa.infDia.n : 0, da = Math.min(PREMIO, TOPE_INF - ya);
    if (da > 0) { bolsa.infDia = { f: hoy(), n: ya + da }; bolsa.monedas += da; P.monedas += da; cartel(`¡${CADA} PATOS! +$${da}`); sordo(0.9); SONIDOS.gana(); } else cartel(`¡${CADA} PATOS!`); guardarBolsa();
  }
  function pagar(n) { const da = Aviones.cobrar(n); patos.cupones += da; patos.corcholatas += n - da; patos.puntos += (n - da) * 10; }
  function huir(p) { const P = patos; p.estado = 'huye'; p.vy = -170; p.vx *= 0.4; P.marcas[p.i] = false; P.racha = 0; P.fallo = true; if (P.inf) { P.vidas--; P.limpios = 0; } letra('¡Se fue!', p.x, p.y - 14, '#ffb4c0'); }
  function cerrarRonda() {
    const P = patos, pide = meta(P.ronda), bien = P.dio >= pide; P.fase = 'entre'; P.espera = 2.6;
    if (P.dio === POR_RONDA) { P.puntos += 1000; pagar(10); cartel('¡PERFECTO! +1000'); if (!guardado().perfecta) { guardado().perfecta = true; window.anotarDiario?.(Juego.s.id, 'Diez de diez en el tiro al pato.'); } } else cartel(`${P.dio} DE ${POR_RONDA}`);
    P.sigue = bien; sordo(1.2); if (bien) SONIDOS.gana(); else { SONIDOS.falla(); gesto('sad', 3); } guardarBolsa(); marcador();
  }
  function avanzar(dt) {
    const P = patos, m = P.mira; P.t += dt; P.frio -= dt; m.t += dt; m.k += (1 - m.k) * Math.min(1, dt * 9); if ((P.caraT -= dt) < 0) P.cara = 'smile';
    const hayMano = P.modo === 'mano' && ahora() - punto.visto < 1.1; if (P.modo === 'mano') { const k = 1 - Math.exp(-dt * 17); m.x += (punto.x - m.x) * k; m.y += (punto.y - m.y) * k; }
    if (P.ciega && P.modo === 'mano') { P.modo = 'dedo'; apagar(); decirle(''); brindis('Se perdió la mano. Sigue con el dedo.'); gatillo.hidden = true; }
    oir(dt); if (P !== patos) return;
    if (P.fase === 'ensayo') { if (P.ensayo === 0) { decirle('Enseña tu mano a la cámara y apunta con el dedo.'); P.veo = hayMano ? (P.veo || 0) + dt : 0; if (P.veo > 0.9) { P.ensayo = 1; sordo(0.3); nota(660, 990, 0.12, 0, 'triangle'); } } else if (P.ensayo === 1) decirle(oido ? '¡Eso! Ahora grita ¡PIUM!' : 'Sin micrófono: toca el botón para tirar.'); }
    const perdida = P.modo === 'mano' && P.fase === 'juega' && !hayMano; if (P.fase === 'juega') decirle(perdida ? '¿Y tu mano? Acércala a la cámara.' : '');
    for (const p of P.patos) {
      p.t += dt;
      if (p.estado === 'vuela') { // si se pierde la mano, el pato no se escapa
        if (!perdida) p.vida -= dt; if ((p.gira -= dt) < 0) { p.gira = (p.tipo === 'cafe' ? azar(0.9, 0.4) : azar(1.7, 0.8)) * (P.modo === 'dedo' ? 0.75 : 1); const a = azar(TAU); p.vx = Math.cos(a) * p.v; p.vy = Math.sin(a) * p.v * 0.7; if (Math.abs(p.vx) < p.v * 0.35) p.vx = una([-1, 1]) * p.v * 0.6; }
        p.x += p.vx * dt; p.y += p.vy * dt; if (p.x < 22) p.vx = Math.abs(p.vx); if (p.x > W - 22) p.vx = -Math.abs(p.vx); if (p.y < 62) p.vy = Math.abs(p.vy); if (p.y > agua() - 48 && p.t > 0.6) p.vy = -Math.abs(p.vy);
        if (p.vida <= 0) huir(p);
      } else if (p.estado === 'huye') { p.x += p.vx * dt; p.y += p.vy * dt; if (p.y < -40) p.fuera = true; }
      else if (p.estado === 'cae') { p.vy += (p.t < 0.45 ? 150 : (46 - p.vy) * 6) * dt; p.y += p.vy * dt; p.x += Math.sin(p.t * 3) * 14 * dt; if (p.y > agua() + 8) { p.estado = 'flota'; p.t = 0; if (Math.random() < 0.3) letra(una(['¡Oye!', 'Hmpf.', '¿Y esto?', 'Qué falta de respeto']), p.x, agua() - 12, '#ffe9a8'); p.lado = p.x < W / 2 ? -1 : 1; for (let i = 0; i < 9; i++) P.fx.push({ x: p.x, y: agua() + 8, vx: azar(45, -45), vy: azar(-30, -80), c: '#dff6ff', g: 0, t: 0, dura: 0.6 }); nota(300, 700, 0.07, 0, 'sine'); sordo(0.2); } }
      else { p.x += p.lado * 17 * dt; if (p.x < -34 || p.x > W + 34) p.fuera = true; }
    }
    P.patos = P.patos.filter(p => !p.fuera);
    if (P.fase === 'juega' && !P.patos.some(p => p.estado === 'vuela' || p.estado === 'huye' || p.estado === 'cae')) {
      if (P.fallo) { P.fallo = false; P.burla = 1.7; P.espera = Math.max(P.espera, 1.9); gesto('sad', 1.6); sordo(1.1); for (let i = 0; i < 5; i++) nota(980 - i * 60, 700 - i * 50, 0.09, i * 0.15, 'triangle'); }
      else if (P.inf && P.vidas < 1) { if (P.burla <= 0) return terminar(); }
      else if ((P.espera -= dt) < 0) { if (!P.inf && P.van >= POR_RONDA) cerrarRonda(); else if (!perdida) { P.espera = P.inf ? 0.45 : 0.7; soltar(); marcador(); } }
    }
    if (P.fase === 'entre' && (P.espera -= dt) < 0) { if (P.sigue) { P.ronda++; empezarRonda(); } else terminar(); }
    P.burla -= dt; for (const l of ['rayos', 'fx', 'letras']) for (const f of P[l]) f.t += dt;
    for (const f of P.fx) { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 90 * dt; f.vx *= 1 - dt * 1.6; f.g += dt * 5; } P.rayos = P.rayos.filter(r => r.t < (r.dio ? LLEGA : 1.5)); P.fx = P.fx.filter(f => f.t < f.dura); P.letras = P.letras.filter(l => l.t < 1);
  }

  // --- Pintar ---
  function pintar(tt) {
    const P = patos, m = P.mira, A = agua(), k = lienzo.width / W; g.setTransform(k, 0, 0, k, 0, 0); g.imageSmoothingEnabled = limpio; g.drawImage(fondo, 0, 0, W, H);
    for (const p of P.patos) {
      const l = p.vx < 0 ? -1 : 1, clava = (x, y, giro, k, e) => { const d = p.dardo; if (!d || p.estado === 'cae' && p.t < LLEGA) return; const v = p.estado === 'cae' ? p.t - LLEGA : 9; g.save(); g.translate(x, y); g.rotate(giro); g.scale(k * e, k); pon('dardo', d.x, d.y, d.a + Math.sin(v * 48) * 0.5 * Math.exp(-v * 5)); g.restore(); };
      if (p.estado === 'flota') { const y = A + 10 + Math.sin(tt * 3 + p.i) * 1.2, r = Math.sin(tt * 2 + p.i) * 0.06; pon(p.tipo + 'flota', p.x, y, r, 0.85, p.lado); clava(p.x, y - 2, r, 0.85, p.lado); }
      else if (p.estado === 'cae') { if (p.t > 0.45) pon('paraca', p.x, p.y - 27, Math.sin(p.t * 3) * 0.12); { const r = p.t < 0.45 ? p.t * 14 * l : Math.sin(p.t * 3) * 0.16; pon(p.tipo + (p.t < 0.9 ? 'x' : 'm'), p.x, p.y, r, 1, l); clava(p.x, p.y, r, 1, l); } g.fillStyle = '#ffe14d'; for (let i = 0; i < 3; i++) { const a = tt * 6 + i * TAU / 3; g.fillRect(p.x + l * 11 + Math.cos(a) * 10 - 1.5, p.y - 16 + Math.sin(a) * 3 - 1.5, 3, 3); } }
      else pon(p.tipo + [0, 1, 2, 1][Math.floor(p.t * (p.estado === 'huye' ? 18 : 11)) % 4], p.x, p.y, entre(p.vy / 400, -0.35, 0.35) * l, 1, l);
    }
    if (P.burla > 0) { const s = Math.min(1, (1.7 - P.burla) * 5, P.burla * 5), y = A + 26 - s * 74; pon('pecera' + Math.floor(tt * 9) % 2, W / 2, y, Math.sin(tt * 18) * 0.06); if (s > 0.9) letrero('JA JA JA', W / 2 + 4, y - 38 + Math.sin(tt * 20), '#ffe14d', 9); }
    g.drawImage(frente, 0, 0, W, H);
    // el Mono en la orilla
    const f = mono.fotos[P.cara + (mono.solo ? Math.floor(tt * 9) % 3 : 0)] || mono.fotos.smile0, brinca = P.cara === 'open' ? 3 : Math.abs(Math.sin(tt * 2.4)) * 1.4, my = H - 40 - brinca, inclina = entre((m.x - W / 2) / W, -0.5, 0.5) * 0.35;
    g.save(); g.translate(W / 2, my); g.rotate(inclina); g.drawImage(f, -mono.tam / 2, mono.dy * -1 - mono.tam / 2, mono.tam, mono.tam); g.restore();
    // el que falla se queda pegado en el aire, como en una ventana, y luego se despega
    for (const r of P.rayos) {
      const [x0, y0] = mano0(), a = Math.atan2(r.x - x0, y0 - r.y), u = Math.min(1, r.t / LLEGA), v = r.t - LLEGA;
      if (u < 1) { const x = x0 + (r.x - x0) * u, y = y0 + (r.y - y0) * u; g.globalAlpha = 0.55; g.lineWidth = 2; g.lineCap = 'round'; g.strokeStyle = '#fff'; for (const d of [-4, 4]) { g.beginPath(); g.moveTo(x0 + d, y0); g.lineTo(x - Math.sin(a) * 26 + d, y + Math.cos(a) * 26); g.stroke(); } g.globalAlpha = 1; pon('dardo', x, y, a, 1.25 - 0.25 * u); continue; }
      const cae = Math.max(0, v - 0.75); g.globalAlpha = 1 - entre((cae - 0.4) / 0.26, 0, 1); pon('dardo', r.x, r.y + cae * 14 + cae * cae * 330, cae ? a + (Math.PI - a) * Math.min(1, cae * 2.2) : a + Math.sin(v * 46) * 0.45 * Math.exp(-v * 5)); if (v < 0.16) { g.lineWidth = 1.6; g.strokeStyle = '#fff'; g.globalAlpha = 1 - v / 0.16; g.beginPath(); g.arc(r.x, r.y, 6 + v * 60, 0, TAU); g.stroke(); } g.globalAlpha = 1;
    }
    for (const q of P.fx) { g.save(); g.globalAlpha = 1 - q.t / q.dura; g.translate(q.x, q.y); g.rotate(q.g); g.fillStyle = q.c; g.beginPath(); g.ellipse(0, 0, 3.4, 1.7, 0, 0, TAU); g.fill(); g.restore(); }
    for (const l of P.letras) { g.globalAlpha = Math.min(1, (1 - l.t) * 3); letrero(l.texto, l.x, l.y - l.t * 16, l.c); } g.globalAlpha = 1;
    if (P.modo === 'mano' && ['juega', 'ensayo', 'entre'].includes(P.fase) || m.t < 0.2) { g.globalAlpha = P.modo === 'mano' && ahora() - punto.visto > 1.1 ? 0.35 : 1; pon('mira', m.x, m.y, 0, m.k); g.globalAlpha = 1; }
    if (P.fase === 'juega' || P.fase === 'entre') {
      if (P.inf) { for (let i = 0; i < VIDAS; i++) pon(i < P.vidas ? 'vida' : 'hueco', 17 + i * 16, 36); const u = (guardado().van || 0) / CADA; g.fillStyle = 'rgba(27,16,48,.55)'; g.fillRect(9, 47, 80, 6); g.fillStyle = '#ffd23f'; g.fillRect(10, 48, 78 * u, 4); letrero(`${guardado().van || 0}/${CADA}`, 108, 53, '#ffd23f', 5); }
      else { for (let i = 0; i < POR_RONDA; i++) pon(P.marcas[i] === true ? 'si' : P.marcas[i] === false ? 'no' : 'falta', 17 + i * 13.2, 36); g.fillStyle = '#ffe14d'; g.fillRect(17 + (meta(P.ronda) - 1) * 13.2 + 6, 30, 1.4, 13); }
      const n = TIROS * (P.lote || 1); for (let i = 0; i < n; i++) pon(i < P.tiros ? 'orbe' : 'seco', W - 14 - (i % 3) * 11, 38 + Math.floor(i / 3) * 20); }
  }
  function letrero(texto, x, y, c, t = 7) { g.textAlign = 'center'; g.font = t + "px 'Press Start 2P', monospace"; g.lineWidth = 2.6; g.lineJoin = 'round'; g.strokeStyle = TINTA; g.strokeText(texto, x, y); g.fillStyle = c; g.fillText(texto, x, y); }

  // --- Pantallas ---
  const el = (tag, clase, texto = '', padre) => { const o = document.createElement(tag); if (clase) o.className = clase; if (texto !== '') o.textContent = texto; padre?.append(o); return o; };
  const btn = (texto, f, clase = '') => { const b = el('button', clase, texto); b.onclick = f; return b; };
  function armarPantalla() {
    lienzo = el('canvas', 'vlienzo'); g = lienzo.getContext('2d', { alpha: false }); const c = el('div', 'vhud'), f = el('div', 'vfila', '', c); hud = { caja: c, ronda: el('span', 'vpuntos', '', f), puntos: el('span', 'vpuntos', '', f) };
    const p = el('button', 'vsalir', 'II', c); p.setAttribute('aria-label', 'Pausa'); p.onclick = pausar; aviso = el('div', 'paviso'); aviso.setAttribute('role', 'status'); tapa = el('div', 'vtapa'); $('lcd').append(lienzo, c, aviso, tapa);
    lienzo.addEventListener('pointerdown', e => { e.preventDefault(); const r = lienzo.getBoundingClientRect(); if (patos.modo === 'mano') tirar(); else tirar((e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H); });
    video = Object.assign(document.createElement('video'), { muted: true, playsInline: true }); video.setAttribute('playsinline', ''); espejo = el('div', 'pespejo'); espejo.append(video); espejo.hidden = true;
    gatillo = el('button', 'pgatillo', '¡PIUM!'); gatillo.addEventListener('pointerdown', e => { e.preventDefault(); tirar(); }); $('mando').append(espejo, gatillo);
  }
  function medir() {
    if (!patos) return; const w = $('lcd').clientWidth, h = $('lcd').clientHeight, s = limpio ? 3 : 1.5; H = Math.round(W * h / w); lienzo.width = W * s; lienzo.height = Math.round(H * s); lienzo.classList.toggle('retro', !limpio); S = s;
    pintarSprites(); pintarFondo(); mono ??= Aviones.retratar(Juego.s, 58);
  }
  function marcador() { hud.ronda.textContent = patos.inf ? `Patos ${patos.dio}` : 'Ronda ' + patos.ronda; hud.puntos.textContent = patos.puntos.toLocaleString('es-MX'); }
  function portada() {
    apagar(); decirle(''); patos = nuevo('dedo'); hud.caja.hidden = gatillo.hidden = true; tapa.hidden = false; const v = guardado(), cup = bolsa.cupones || 0, inf = !!v.sinfin, dos = el('div', 'pmodos');
    for (const [texto, si] of [['Rondas', false], ['Infinito', true]]) { const b = btn(texto, () => { v.sinfin = si; guardarBolsa(); sonar('mimo'); portada(); }); b.setAttribute('aria-pressed', si === inf); dos.append(b); }
    tapa.replaceChildren(el('h2', '', 'Tiro al'), el('h1', '', 'PATO'), el('div', 'vhueco'), dos, el('p', '', inf ? v.inf ? `Récord: ${v.inf} patos` : 'Cinco vidas. Cada vez más difícil.' : v.rec ? `Récord: ${v.rec.toLocaleString('es-MX')}, ronda ${v.ronda}` : 'Diez patos por ronda. ¡Que no se te vayan!'), ...(inf ? [el('p', 'vcup', `$${PREMIO} cada ${CADA} patos. Llevas ${v.van || 0}. Hoy: $${bolsa.infDia?.f === hoy() ? bolsa.infDia.n : 0} de $${TOPE_INF}`)] : []), btn('Con la mano y ¡PIUM!', () => jugar('mano'), 'vgrande pmano'), btn('Con el dedo', () => jugar('dedo'), 'vcanje'),
      el('p', 'pnota', 'Para jugar con la mano se usan la cámara y el micrófono. Nada se graba ni sale de tu teléfono.'), el('p', 'vcup', `Cupones: ${cup}. Se canjean en Avioncitos.`), btn('Salir', salir, 'vchico'));
  }
  async function jugar(modo) {
    const s = Juego.s; if (!s.muerta && s.n.energia < 15) { sonar('no'); return brindis('Está cansado. Que duerma un rato.'); }
    patos = nuevo(modo); const P = patos; P.fase = 'prende'; tapa.hidden = true; hud.caja.hidden = false; marcador(); sonar('mimo');
    if (modo === 'mano' && !flujo && !await prender()) { if (patos !== P) return; P.modo = 'dedo'; }
    if (patos !== P) return; if (!s.muerta) { s.n.energia = Math.max(0, s.n.energia - 5); Juego.guardar(); }
    P.oye = !!oido; hud.caja.hidden = false; gatillo.hidden = P.modo !== 'mano'; marcador(); if (P.modo === 'mano') P.fase = 'ensayo'; else empezarRonda();
  }
  function pausar() {
    const P = patos; if (!P || P.pausa || !['juega', 'entre', 'ensayo', 'prende'].includes(P.fase)) return; if (P.fase === 'prende') { if (!document.hidden) portada(); return; } // si tarda en bajar, se puede salir; el aviso de permiso no cuenta como irse
    P.pausa = true; decirle(''); guardarBolsa(); apagar(); tapa.hidden = false;
    tapa.replaceChildren(el('h2', '', 'Pausa'), btn('Seguir', async () => { tapa.hidden = true; if (P.modo === 'mano' && !await prender()) { P.modo = 'dedo'; gatillo.hidden = true; } if (patos !== P) return; decirle(''); P.oye = !!oido; P.pausa = false; antes = 0; }, 'vgrande'), btn('Terminar', () => { P.pausa = false; terminar(); }, 'vchico'));
  }
  function terminar() {
    const P = patos, s = Juego.s, v = guardado(), record = P.inf ? P.dio > (v.inf || 0) : P.puntos > v.rec, modo = P.modo; P.fase = 'final'; apagar(); if (P.inf) { v.inf = Math.max(v.inf || 0, P.dio); v.infPts = Math.max(v.infPts || 0, P.puntos); } else { v.rec = Math.max(v.rec, P.puntos); v.ronda = Math.max(v.ronda, P.ronda); } v.n++; if (!s.muerta) s.n.animo = Math.min(100, s.n.animo + Math.min(15, 4 + P.ronda * 2)); guardarBolsa(); Juego.guardar(); decirle(''); hud.caja.hidden = gatillo.hidden = true; tapa.hidden = false;
    tapa.replaceChildren(el('h2', '', P.inf ? `${P.puntos.toLocaleString('es-MX')} puntos` : `Llegaste a la ronda ${P.ronda}`), el('h1', 'vnum', P.inf ? `${P.dio} ${P.dio === 1 ? 'PATO' : 'PATOS'}` : P.puntos.toLocaleString('es-MX')), el('p', record ? 'vrecord' : '', record ? '¡Nuevo récord!' : P.inf ? `Récord: ${v.inf} patos` : `Récord: ${v.rec.toLocaleString('es-MX')}`), el('p', 'pcup', `+${P.cupones} cupones`), ...(P.monedas ? [el('p', 'pcup', `+${P.monedas} monedas`)] : []), ...(P.inf ? [el('p', '', `Te faltan ${CADA - (v.van || 0)} patos para $${PREMIO}.`)] : []), ...(P.corcholatas ? [el('p', '', `Corcholatas: ${P.corcholatas}. Ya juntaste los cupones de hoy.`)] : []), btn('Otra vez', () => jugar(modo), 'vgrande'), btn('Listo', portada, 'vchico'));
  }
  function mostrar(si) { for (const c of ['peleando', 'explorando', 'volando', 'tirando']) document.body.classList.toggle(c, si); $('mando').hidden = !si; $('btns').style.visibility = si ? 'hidden' : ''; }
  function entrar() {
    if (ocupado()) return; const s = Juego.s, no = !s.nacida ? 'Primero tiene que nacer.' : !s.muerta && s.durmiendo ? 'Está dormido. Tócalo dos veces para despertarlo.' : !s.muerta && s.enfermo ? 'Está enfermito. Cuídalo primero.' : null;
    if (no) { sonar('no'); decir(no); irA(null); return lcd(); }
    irA(null); cerrar(); accion = null; if (!lienzo) armarPantalla(); lienzo.hidden = false; mono = null; fondo = null; patos = nuevo('dedo'); antes = 0; mostrar(true); $('info').textContent = ''; setTimeout(() => { if (!patos) return; medir(); portada(); }, 30);
  }
  function salir() { if (!patos) return; apagar(); guardarBolsa(); patos = null; decirle(''); lienzo.hidden = hud.caja.hidden = tapa.hidden = gatillo.hidden = true; mostrar(false); sprites = {}; fondo = frente = mono = null; lienzo.width = lienzo.height = 1; lcd(); }
  function cuadro(tt) {
    const dt = antes ? entre(tt - antes, 0, 0.05) : 0.016; antes = tt; if (!fondo || !mono || !sprites.mira) return; if (patos.pausa) return;
    avanzar(dt); if (!patos) return; pintar(tt); const v = ahora() - punto.visto < 0.5; if (!espejo.hidden) espejo.classList.toggle('vista', v); gatillo.style.setProperty('--p', Math.round((oido?.nivel || 0) * 10) * 10 + '%');
  }
  addEventListener('resize', () => { if (patos) setTimeout(medir, 60); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pausar(); });
  addEventListener('keydown', e => { if (patos && e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); tirar(); } });
  $('patosbtn').onclick = entrar;
  return { entrar, salir, cuadro, tirar, get punto() { return punto; }, get oido() { return oido; } };
})();
