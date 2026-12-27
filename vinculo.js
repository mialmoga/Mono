// El vínculo: se asoma a buscarte cuando vuelves, se pone sentido si lo dejaste, te cuenta su día y se acuerda de lo que hacen juntos.
(() => {
  const RATO = 0.5, IDA = 'mono-ida'; // horas fuera para que salga a buscarte
  const alguno = l => l[Math.floor(Math.random() * l.length)];
  let toque = Date.now(), asomo = null, regreso = null, cola = [];
  addEventListener('pointerdown', () => { toque = Date.now(); Juego.presente(); if (!pedido) { pedido = true; try { navigator.storage?.persist?.(); } catch {} } }, true);
  let pedido = false;
  window.atento = () => !document.hidden && (ocupado() || !!asomo || Date.now() - toque < 180000);
  window.asomado = () => !!asomo;

  // --- Cariño ---
  const NIVEL = [[90, 'uña y mugre'], [70, 'te adora'], [45, 'te quiere'], [20, 'te conoce'], [0, 'te desconfía']];
  window.nivelCarino = e => { const v = e.cari ?? 40; return '♥'.repeat(Math.max(1, Math.ceil(v / 20))) + ' ' + (e.sent ? 'está sentido' : NIVEL.find(n => v >= n[0])[1]); };
  const VALE = { mimo: 1.2, comer: 1, dulce: 0.8, jugar: 2, banar: 1, entrenar: 1, explorar: 2.5, pescar: 1.5, favor: 1, ganar: 2, torneo: 2, cosechar: 0.5, lluvia: 1, practicar: 1 };
  const ultimos = {}; // repetir lo mismo muchas veces seguidas ya no suma
  const RECUERDO = { explorar: 'fuimos a explorar', pescar: 'pescamos juntos', cosechar: 'cosechamos el huerto', favor: 'ayudamos a un vecino', torneo: 'ganamos en la arena', ganar: 'ganamos', cria: 'nació mi bebé', lluvia: 'jugamos en la lluvia', flor: 'dejamos una flor' };
  const eventoAntes = window.evento;
  window.evento = (nombre, ...x) => {
    eventoAntes?.(nombre, ...x);
    const s = Juego.s; if (!s?.nacida || s.muerta) return;
    if (RECUERDO[nombre]) { const l = (s.rec ??= []), i = l.findIndex(r => r[1] === nombre); if (i >= 0) l.splice(i, 1); l.push([Date.now(), nombre]); if (l.length > 8) l.shift(); }
    const k = s.id + nombre; if (!VALE[nombre] || Date.now() - (ultimos[k] || 0) < (nombre === 'mimo' ? 20000 : 90000)) return;
    ultimos[k] = Date.now(); Juego.querer(VALE[nombre]);
    if (s.sent) { s.sent--; if (!s.sent) { delete s.sent; Juego.querer(4); setTimeout(perdona, 900); } else if (nombre === 'mimo') setTimeout(() => decirVoz(alguno(['hmpf…', 'todavía no', 'bueno… sigue']), true, 'decepcion'), 500); }
  };
  function perdona() { if (ocupado() || Juego.s.durmiendo) return; corazones(5); hacerGesto('saludar'); decirVoz(alguno(['ya, te perdono', 'ven acá, tonto', 'no te vuelvas a ir']), true, 'euforia'); }

  // --- Qué siente cuando vuelves ---
  const PACIENCIA = { jugueton: 14, tragon: 18, dormilon: 24, tranquilo: 26 };
  function sentir(e, despierto) {
    if (e.durmiendo) return 'dormido';
    const p = Juego.perso(e), bebe = Juego.fase(e) === 'bebé', falta = despierto / (bebe ? 12 : PACIENCIA[p]) + (Math.min(...Object.values(e.n)) <= 0 ? 0.7 : 0);
    if (falta < 1 && e.enfermo) return 'malo';
    if (falta < 1 || e.muerta) return e.cari >= 60 && !e.sent ? 'euforia' : 'feliz';
    if (falta < 2.2) return 'decepcion';
    return bebe || e.cari >= 80 ? 'triste' : e.cari < 40 || p === 'jugueton' || p === 'tragon' ? 'enojo' : 'triste';
  }
  const DICE = {
    euforia: ['¡VOLVISTE!', '¡eres tú, eres tú!', '¡te estaba esperando!'], feliz: ['¿hola? ¿hay alguien?', '¡ahí estás!', '¡ábreme, soy yo!'],
    decepcion: ['ah… ya te acordaste', 'creí que ya no venías', 'mmm… hola, supongo'], enojo: ['¡¿DÓNDE ANDABAS?!', '¡YA ERA HORA!', '¡¿Y YO QUÉ?!'],
    triste: ['pensé que me dejaste', 'te extrañé mucho…'], malo: ['no me siento bien…', 'ayúdame…'], bebe: ['¿gugu?', '¡aba ba!'], fantasma: ['buuu… te vi primero', 'sigo aquí…']
  };
  const LUZ = ['¡ay, mis ojos!', '¡la luz, la luz!', '¡ah, sí estabas!', '¿quién prendió?'];
  const TRAS = { euforia: ['¡te quiero!', '¡abrazo!'], feliz: ['¡qué bueno que viniste!', '¡vamos a jugar!'], decepcion: ['bueno… pero quédate', 'está bien…'], enojo: ['¡hmpf!', 'no te hablo'], triste: ['no te vayas otra vez'], malo: ['cúrame, porfa'] };

  // Lo que hizo mientras no estabas: de lo que de verdad pasó, y de su carácter
  function relato(e, horas, despierto) {
    const l = [], n = e.n, p = Juego.perso(e), otros = Juego.todas.filter(x => x !== e && x.nacida && !x.muerta);
    if (horas - despierto > 5) l.push(alguno(['dormí bien rico', 'soñé contigo', 'ronqué toda la noche']));
    if (e.enfermo) l.push('y me siento mal…'); else if (n.comida < 20) l.push('me gruñe la panza'); else if ((e.popos || 0) >= 2) l.push('no mires el piso…'); else if (n.limpieza < 25) l.push(Tardi.es(e) ? 'ya casi no tengo agua' : 'ya huelo feo');
    const f = Juego.todas.find(x => x.muerta); if (f && Math.random() < 0.4) l.push(`${nombreDe(f)} me cuidó desde arriba`);
    if (despierto > 1) {
      if (otros.length && Math.random() < 0.6) { const o = nombreDe(alguno(otros)); l.push(alguno([`jugué con ${o}`, `${o} me contó un chisme`, `le gané a ${o} a las carreritas`])); }
      else l.push(alguno({ dormilon: ['me eché tres siestas', 'conté tus pasos y me dormí'], tragon: ['busqué migajas', 'olí la despensa toda la tarde'], jugueton: ['practiqué mis maromas', 'perseguí una mariposa'], tranquilo: ['vi pasar las nubes', 'escuché el viento'] }[p]));
    }
    const K = Ridiculo.activo(e); if (K) l.push(alguno(['todos se rieron de mí', `odio a ${K.de || 'ese'}`, `me faltan ${Ridiculo.falta(e)} con esto`]));
    const R = Rivales.peor(e); if (R && Math.random() < 0.45) l.push(alguno([`soñé que le ganaba a ${R.n}`, `estoy entrenando para ${R.n}`, `${R.n} me las va a pagar`]));
    const r = (e.rec || []).filter(x => RECUERDO[x[1]] && Date.now() - x[0] < 12 * 864e5).at(-1 - (Math.random() < 0.35 && e.rec?.length > 1 ? 1 : 0));
    if (r && Math.random() < 0.75) { const d = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(r[0]).setHours(0, 0, 0, 0)) / 864e5); l.push(`¿te acuerdas? ${d < 1 ? 'hoy' : d < 2 ? 'ayer' : `hace ${d} días`} ${RECUERDO[r[1]]}`); }
    return l.slice(0, 3);
  }

  // --- La salida y el regreso ---
  const irse = () => { try { localStorage.setItem(IDA, Date.now()); } catch {} };
  function llegar() {
    let ida = 0; try { ida = +localStorage.getItem(IDA) || 0; } catch {} irse();
    const horas = ida ? (Date.now() - ida) / 3.6e6 : 0, s = Juego.s;
    if (!s.nacida || horas < 0.03 || ocupado()) return;
    Travesuras.llegada(horas); regreso = { horas, despierto: Juego.despiertas(s, ida, Date.now()), de: t + 0.7 };
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { irse(); terminar(); } else llegar(); });
  addEventListener('pagehide', irse); setInterval(() => { if (!document.hidden) irse(); }, 5000);

  // --- Asomarse ---
  const mano = new THREE.Group(); mano.visible = false; escena.add(mano);
  const cejas = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.2, 0.2), new THREE.MeshBasicMaterial({ color: 0x1a1420 })); m.visible = false; return m; });
  const vaho = Object.assign(document.createElement('div'), { id: 'vaho' }); caja.append(vaho);
  const v3 = new THREE.Vector3(), dir = new THREE.Vector3(), CASA = new THREE.Vector3(0, 2.1, 6.4), HACIA = new THREE.Vector3(0, 1, 0);
  function empezar(ex, r = { horas: 1, despierto: 1 }, modo = 'frente') {
    const s = Juego.s; if (!c || !s.nacida) return;
    const g = c.grupo; g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.setScalar(1); c.testa?.rotation.set(0, 0, 0); g.updateMatrixWorld(true);
    // dónde trae la cara y qué tan ancha es
    const b = new THREE.Box3(), cara = new THREE.Vector3(); let n = 0, x0 = 9, x1 = -9;
    c.ojos.forEach(o => { o.getWorldPosition(v3); cara.add(v3); n++; const r = o.userData.r || 0.15; x0 = Math.min(x0, v3.x - r); x1 = Math.max(x1, v3.x + r); });
    if (n) cara.divideScalar(n); else cara.set(0, 0.9, 0.5);
    b.setFromObject(c.testa || g); const ancho = Math.min(1.75, Math.max(0.95, (x1 - x0) * 1.5, Math.min(b.max.x - b.min.x, 1.6) * 0.86));
    mano.clear(); const M = new Set(Object.values(Facciones.MANO)); let pieza = null; c.brazos[c.brazos.length - 1]?.g.traverse(o => { if (o.isMesh && M.has(o.geometry)) pieza ??= o; });
    if (pieza) { const k = pieza.clone(); k.position.set(0, 0, 0); k.rotation.set(0, 0, 0); mano.scale.setScalar(1); mano.position.set(0, 0, 0); mano.rotation.set(0, 0, 0); mano.add(k); mano.updateMatrixWorld(true); const q = new THREE.Box3().setFromObject(k), m = Math.max(q.max.x - q.min.x, (q.max.y - q.min.y) * 0.8); q.getCenter(v3); k.scale.multiplyScalar(0.2 / m); k.position.copy(v3).multiplyScalar(-0.2 / m); }
    cejas.forEach((m, i) => { m.removeFromParent(); const o = c.ojos[i]; if (!o || !['enojo', 'decepcion', 'triste'].includes(ex)) return; const r = o.userData.r || 0.15; o.parent.add(m); m.scale.set(r * 1.9, r * 1.4, r * 1.4); m.position.copy(o.position).add(v3.set(0, r * (ex === 'enojo' ? 1.25 : 1.5), r * 0.55)); const lado = o.position.x < -0.02 ? 1 : o.position.x > 0.02 ? -1 : 0; m.rotation.z = lado * (ex === 'enojo' ? -0.42 : 0.38); m.visible = true; });
    paseo.x = paseo.meta = 0; paseo.espera = 6; accion = null; gesto = null;
    asomo = { ex, r, modo, t0: t, cara, lejos: ancho / 0.63 / 0.94, hecho: {}, golpe: -9, ultimo: 0, sale: 0, toques: 0 }; caja.classList.add('asomado');
    try { audio ??= new AudioContext(); audio.resume?.(); } catch {}
    window.quitarGlobo?.();
  }
  const voz = (e, f = 1) => { if (!mudo && audio?.state === 'running') Voces.decir(audio, Juego.s, e, f); };
  function toc(duro) {
    const A = asomo; A.golpe = t; if (!mudo && audio?.state === 'running') Voces.toc(audio, duro);
    if (navigator.userActivation?.hasBeenActive) try { navigator.vibrate?.(duro ? 45 : 18); } catch {}
    const e = document.createElement('div'); e.className = 'toc' + (duro ? ' duro' : ''); e.textContent = duro ? '¡TOC!' : 'toc'; e.style.left = 78 + Math.random() * 9 + '%'; e.style.top = 34 + (A.toques++ % 3) * 8 + '%'; caja.append(e); setTimeout(() => e.remove(), 800);
    if (duro) { caja.classList.remove('zangoloteo'); void caja.offsetWidth; caja.classList.add('zangoloteo'); }
  }
  function terminar() { if (!asomo) return; asomo = null; window.Espera?.soltar(); mano.visible = false; cejas.forEach(m => { m.visible = false; m.removeFromParent(); }); vaho.style.opacity = 0; caja.classList.remove('asomado', 'zangoloteo'); if (c) c.grupo.position.z = 0; }
  function atender() { // tocaste el vidrio
    const A = asomo, s = Juego.s; if (!A || A.sale) return;
    A.sale = t + 1.5; A.toco = true; A.cad = 0; Espera.soltar(); globito(); if (s.durmiendo && A.ex !== 'dormido') Juego.despertar();
    if (!mudo && audio) audio.resume().then(() => { if (audio.state === 'running') Voces.toc(audio, false); }).catch(() => {});
    if (A.modo === 'orilla') { A.sale = 0; if (A.susto) return; A.susto = t; voz('sorpresa'); return; }
    if (A.r.ya) { A.sale = t + 1; setTimeout(() => { decirVoz(Juego.fase(s) === 'bebé' ? 'gugu!' : alguno(A.luz ? LUZ : ['¡por fin!', '¡hasta que me pelas!', '¡sí estabas ahí!']), true, 'euforia'); corazones(2); }, 250); return; }
    if (A.ex === 'dormido') { Juego.despertar(); A.ex = s.cari >= 30 ? 'feliz' : 'decepcion'; A.desperto = t; A.sale = t + 2.6; setTimeout(() => decirVoz(alguno(['¿mmm? ¡eres tú!', 'aaaum… hola', '¿ya es de día?']), true, 'sueno'), 250); }
    else setTimeout(() => decirVoz(s.muerta ? 'buuu…' : Juego.fase(s) === 'bebé' ? 'gugu!' : alguno(A.luz ? LUZ : TRAS[A.ex] || TRAS.feliz), true, A.ex), 250);
    if (s.muerta) return;
    premiar(A.ex, A.r, A.desperto); A.cuento = true;
  }
  // lo que pasa cuando le contestas, sea cual sea la manera en que te llamó
  function premiar(ex, r, desperto) {
    const s = Juego.s, A = { ex, r, desperto };
    if (['feliz', 'euforia'].includes(A.ex)) { setTimeout(() => corazones(A.ex === 'euforia' ? 6 : 3), 1500); Juego.querer(r.horas < 0.5 ? 1 : 3); }
    else if (A.ex === 'triste') Juego.querer(2);
    if (A.r.horas > 1 && !A.desperto && ['enojo', 'decepcion'].includes(A.ex)) s.sent = A.ex === 'enojo' ? 4 : 2;
    cola = Juego.fase(s) === 'bebé' || r.horas < 0.3 ? [] : relato(s, A.r.horas, A.r.despierto);
    const hoy = new Date().toDateString();
    if (s.cari >= 70 && A.r.despierto > 3 && ['feliz', 'euforia'].includes(A.ex) && bolsa.guardadito !== hoy) { bolsa.guardadito = hoy; bolsa.monedas += 5; guardarBolsa(); cola.push('¡te guardé 5 monedas!'); }
    proximo = t + 2.6; Juego.guardar();
  }
  const globito = () => document.querySelectorAll('#pantalla .globo').forEach(e => e.remove());
  // mientras se asoma, el dedo toca el vidrio; dormido, hacen falta dos toques para despertarlo
  let medio = 0;
  addEventListener('click', e => {
    if (!caja.contains(e.target) || ocupado()) return; const s = Juego.s;
    if (asomo) { e.stopImmediatePropagation(); e.preventDefault(); atender(); return; }
    if (!s.nacida || !s.durmiendo || s.muerta) return;
    if (s.tun) { e.stopImmediatePropagation(); Gotita.regar(); return lcd(); }
    e.stopImmediatePropagation();
    if (Date.now() - medio < 5000) { medio = 0; Juego.despertar(); hacerGesto('bostezo'); decirVoz(alguno(['¿mmm? ¿qué pasó?', 'aaaum… ya voy']), true, 'sueno'); lcd(); }
    else { medio = Date.now(); emitir('z', 0.4, 2); voz('dormido'); decir('Shhh… toca otra vez para despertarlo.'); lcd(); }
  }, true);

  const suave = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  let proximo = 0;
  // Se asoma de ladito: medio ojo por una orilla, se esconde y sale por la otra
  const VUELTAS = [[0.2, -1, 2.5], [3.3, 1, 2.3], [6.3, -1, 3.2]];
  function cuadroOrilla(A) {
    const s = Juego.s, d = t - A.t0, g = c.grupo, una = (k, f) => { if (!A.hecho[k]) { A.hecho[k] = 1; f(); } }, i = VUELTAS.findLastIndex(v => d >= v[0]), [de, lado, dura] = VUELTAS[Math.max(0, i)], u = d - de, ts = A.susto ? t - A.susto : 0;
    if (A.susto) A.k ??= Math.max(0.25, A.va || 0); const k = A.susto ? A.k * (1 + 0.12 * Math.sin(Math.min(1, ts * 5) * Math.PI)) * (1 - suave((ts - 0.45) / 0.22)) : i < 0 ? 0 : suave(u / 0.5) * suave((dura - u) / 0.28) * (i === 2 ? 1.15 : 1); A.va = k;
    if (i >= 0 && !A.susto) { una('v' + i, () => voz('curioso', 0.6)); if (u > dura - 0.1 && i < 2) una('j' + i, () => decirVoz(alguno(['ji ji', 'shhh', '…']), true, 'mimo')); if (i === 2 && u > 0.7) una('m', () => decirVoz(Juego.fase(s) === 'bebé' ? '¿ta?' : alguno(['¿me ves?', 'psst… psst', 'aquí no hay nadie']), true, 'curioso')); }
    sombra.visible = false; camara.position.copy(CASA); camara.lookAt(HACIA); dir.copy(HACIA).sub(CASA).normalize();
    const L = A.lejos * 1.12, W = 0.63 * L * camara.aspect, ancho = A.lejos * 0.6, giro = 0.17, rz = lado * 0.2; v3.copy(CASA).addScaledVector(dir, L + Math.max(0.25, A.cara.z) * 0.55);
    g.rotation.set(giro, -lado * 0.3 + Math.sin(t * 1.7) * 0.06, rz); g.scale.setScalar(1);
    g.position.set(lado * (W / 2 + ancho * (0.72 - 0.74 * k)) - A.cara.x + Math.sin(rz) * A.cara.y + (A.susto && ts < 0.4 ? Math.sin(t * 60) * 0.012 : 0), v3.y - A.cara.y * Math.cos(giro) - 0.02 * L + Math.sin(t * 2.4) * 0.012, v3.z - A.cara.z - A.cara.y * Math.sin(giro));
    c.ojos.forEach(o => o.scale.y = A.susto ? 1.35 : u > 1.2 && u < 1.33 ? 0.1 : 1.08); Facciones.mirar(c.ojos, A.susto ? 0.36 : 1.3);
    const boca = A.susto ? 'open' : window.hablaMono?.() ? (Math.sin(t * 28) > 0 ? 'open' : 'smile') : 'smile'; for (const q in c.boca) c.boca[q].visible = q === boca; articula(c, pose(), false); mano.visible = false;
    if (A.susto ? ts > 0.75 : d > 10) { const susto = A.susto, r = A.r, ex = A.ex; terminar(); sombra.visible = true; paseo.espera = 5; proximo = t + 2.6; proximaVoz = Math.max(proximaVoz, t + 7); proximoGesto = Math.max(proximoGesto, t + 5); if (susto) { hacerGesto('sorpresa'); decirVoz(Juego.fase(s) === 'bebé' ? '¡gugu!' : alguno(['¡ay! ¡me viste!', '¡me espantaste!', 'no te estaba espiando, eh']), true, 'sorpresa'); if (r.ya) corazones(2); else premiar(ex, r); } lcd(); }
  }
  window.cuadroVinculo = () => {
    const s = Juego.s; if (asomo?.porAtender) { asomo.porAtender = false; atender(); }
    if (asomo && (ocupado() || !c || !s.nacida || !$('panel').hidden || accion && accion.id !== 'mimo')) terminar();
    if (regreso && !s.adios && t > regreso.de && c && !ocupado() && $('panel').hidden) {
      const r = regreso; regreso = null;
      const ex = sentir(s, r.despierto); if (r.horas >= 0.03 && Espera.llegada(ex, r)) return; if (r.horas >= RATO) empezar(ex, r); else if (!s.durmiendo && !s.muerta) { hacerGesto('saludar'); decirVoz('¡volviste!', true, 'curioso'); }
    }
    if (!asomo) {
      Ridiculo.cuadro(c, s);
      if (cola.length && t > proximo && !ocupado() && !s.durmiendo) { proximo = t + 2.7; decirVoz(cola.shift(), true, s.sent ? 'decepcion' : 'curioso'); if (!cola.length) setTimeout(pedirRespaldo, 3200); }
      if (s.sent && c && s.nacida && !s.muerta && !s.durmiendo && !ocupado() && !accion && paseo.brio < 0.2) { // te da la espalda y se asoma de reojo
        const k = t % 9; c.grupo.rotation.y = k < 5.5 ? 2.55 * suave(k / 0.7) : 2.55 - 1.7 * suave((k - 5.5) / 0.6) + 1.7 * suave((k - 8.3) / 0.6);
      }
      return;
    }
    if (asomo.modo === 'orilla') return cuadroOrilla(asomo);
    const A = asomo, d = t - A.t0, g = c.grupo, ex = A.ex, dormido = ex === 'dormido', una = (k, cuando, f) => { if (d > cuando && !A.hecho[k]) { A.hecho[k] = 1; f(); } };
    const p = pose(), callado = ex === 'decepcion' || ex === 'triste' || ex === 'malo', furia = ex === 'enojo';
    // entra desde abajo: primero los ojos, luego toda la cara
    let sube = dormido ? suave(d / 1.2) : furia ? suave(d / 0.45) : 0.72 * suave(d / 0.8) + 0.28 * suave((d - (callado ? 2.2 : 2)) / 0.5);
    let gira = 0, cerca = 0;
    if (!dormido && !furia) gira = d < 0.9 ? 0 : d < 1.45 ? -0.5 * suave((d - 0.9) / 0.25) : d < 2 ? -0.5 + suave((d - 1.45) / 0.3) : 0.5 - 0.5 * suave((d - 2) / 0.4);
    const llega = furia ? 0.6 : 2.7;
    if (d > llega && !dormido && !A.sale) { gira += Math.sin((d - llega) * 0.9) * (callado ? 0.1 : 0.2); p.ladea = callado ? 0.2 : Math.sin((d - llega) * 1.3) * 0.12; }
    if (!dormido && !furia) una('eh', 1.0, () => voz(callado ? ex : 'curioso', 0.8));
    if (furia) una('grr', 0.35, () => voz('enojo'));
    if (!dormido) { // toc toc toc
      const vez = callado ? [[0, 1]] : furia ? [[0, 1], [0.2, 1], [0.4, 1], [0.6, 1]] : [[0, 1], [0.24, 1], [0.48, 1]], ciclo = callado ? 7 : furia ? 3.2 : 4.6, q = Math.floor((d - llega) / ciclo);
      if (d > llega && !A.sale && !A.cad && !A.r.sinToc) vez.forEach(([x], i) => una(`t${q}-${i}`, llega + q * ciclo + x, () => toc(furia)));
      if (d > llega && !A.sale && !A.cad) una('h' + q, llega + q * ciclo + (furia ? 1.1 : 0.95), () => { const l = s.muerta ? DICE.fantasma : Juego.fase(s) === 'bebé' ? DICE.bebe : A.r.crac && !q ? ['yo no fui', 'ya estaba así', '…ups'] : A.r.sinToc && !q ? ['¿sí la oíste?', '¡tengo más piedritas!', '¿te di?'] : A.r.ya ? ['¿hola?', '¿sigues ahí?', '¡te estoy viendo!', '¿se te durmió el dedo?'] : q % 2 && !furia ? ['¿hola?', '¿me oyes?', 'aquí estoy'] : DICE[ex]; decirVoz(alguno(l), true, ex); });
    } else una('ron' + Math.floor(d / 3.4), Math.floor(d / 3.4) * 3.4 + 0.6, () => { voz('dormido', 1.4); emitir('z', 0.8, 2.2); });
    // cinco segundos sin que le contestes: jala la cadenita y apaga la luz
    if (!A.cad && !A.sale && !dormido && ex !== 'malo' && !A.r.sinToc && d > llega + 5 && Espera.puedeApagar()) { A.cad = t; setTimeout(() => { if (asomo === A && A.cad) decirVoz(Espera.adios(), true, 'osh'); }, 120); }
    const jala = A.cad ? Espera.cadena(t - A.cad, !!mano.children.length) : 0; if (A.cad) { p.cabeceo = -0.2 * suave((t - A.cad) / 0.4) + 0.38 * jala; p.ladea = 0.08; if (t - A.cad > 1.75) { A.cad = 0; A.sale = 0; return Espera.apagar(); } }
    const pega = Math.exp(-(t - A.golpe) * 13) * (t >= A.golpe ? 1 : 0);
    if (!mano.children.length && !callado) cerca += pega * 0.14; // sin manos, toca con la frente
    if (d > (dormido ? 9 : A.r.ya ? 11 : A.r.sinToc ? 16 : 26) && !A.sale && !A.cad) A.sale = t + 0.1; // si no contestas, se regresa a lo suyo
    const vuelve = A.sale ? suave((t - A.sale) / 0.8) : 0;
    if (A.sale && !A.toco && vuelve > 0 && ['enojo', 'decepcion'].includes(ex) && A.r.horas > 1) s.sent = ex === 'enojo' ? 4 : 2;
    // la cara queda justo frente a la cámara
    sombra.visible = vuelve > 0.6; camara.position.copy(CASA); camara.lookAt(HACIA); dir.copy(HACIA).sub(CASA).normalize();
    const L = A.lejos * (1 + (dormido ? 0.12 : 0)) - cerca, baja = (1 - sube) * L * 0.62 - 0.1 * L, resp = Math.sin(t * (dormido ? 1.3 : furia ? 6 : 2.6)) * 0.015;
    v3.copy(CASA).addScaledVector(dir, L + Math.max(0.25, A.cara.z) * 0.55); const giro = 0.17, y = v3.y - A.cara.y * Math.cos(giro) - baja - 0.06 * L, z = v3.z - A.cara.z - A.cara.y * Math.sin(giro);
    p.x = 0; g.rotation.set(giro * (1 - vuelve) + (A.toco && ex === 'enojo' ? 0 : 0), gira * (1 - vuelve) + (A.toco && furia ? 2.4 * suave((t - A.sale + 0.7) / 0.5) * (1 - vuelve) : 0), (dormido ? 0.16 : callado ? 0.07 : 0) * (1 - vuelve));
    const px = furia ? Math.sin(t * 45) * 0.008 : 0;
    g.position.set(px * (1 - vuelve) - A.cara.x * (1 - vuelve), (y + resp) * (1 - vuelve) + Math.sin(vuelve * Math.PI) * 0.5, z * (1 - vuelve)); g.scale.set(1 - resp, 1 + resp, 1 - resp);
    const feliz = A.toco && !furia && !callado, despierta = A.desperto ? suave((t - A.desperto - 0.4) / 0.8) : 1, ojos = dormido ? 0.1 : A.desperto && despierta < 1 ? 0.1 + 0.9 * despierta : t % 3.1 < 0.12 ? 0.1 : furia ? 0.72 : callado ? 0.62 : feliz ? 1.05 : d < llega ? 1.15 : 1;
    c.ojos.forEach(o => o.scale.y = ojos); if (A.luz > t) c.ojos.forEach((o, i) => o.scale.y = 0.35 + 0.1 * Math.sin(t * 30 + i)); Facciones.mirar(c.ojos, A.luz ? 0.36 : furia ? 0.62 : callado ? 1.15 : 1.35);
    const boca = window.hablaMono?.() ? (Math.sin(t * 28) > 0 ? 'open' : furia || callado ? 'sad' : 'smile') : dormido ? 'flat' : furia || callado ? 'sad' : d < llega ? 'flat' : 'smile'; for (const k in c.boca) c.boca[k].visible = k === boca;
    articula(c, p, false); if (c.testa) c.testa.rotation.y = gira * 0.4;
    mano.visible = !!mano.children.length && !dormido && !A.r.sinToc && vuelve < 0.05 && !A.sale && d > llega - 0.35;
    if (mano.visible) { const entra = suave((d - llega + 0.35) / 0.3), alto = Math.sin(0.55) * 0.2, cz = 1.05 + (1 - pega) * 0.28; v3.copy(CASA).addScaledVector(dir, cz); mano.position.set(v3.x + 0.225, v3.y - 0.105 - (1 - entra) * 0.35, v3.z); mano.rotation.set(0.17 - (1 - pega) * 0.35, -0.12, -0.1); mano.scale.setScalar(0.85 + pega * 0.06); if (A.cad) { const m = suave((t - A.cad - 0.45) / 0.45); mano.position.y += (v3.y + 0.05 - 0.085 * jala - mano.position.y) * m; mano.rotation.x += 0.5 * m; } }
    if (dormido || callado || d > llega) { const q = dormido ? 0.5 + 0.5 * Math.sin(t * 1.3) : 0.35 + 0.35 * Math.sin(t * 2.6); vaho.style.opacity = (dormido ? 0.75 : 0.4) * q * (1 - vuelve) * sube; } else vaho.style.opacity = 0;
    if (vuelve >= 1) { const cuento = A.cuento; terminar(); paseo.espera = 5; proximo = t + 0.8; proximaVoz = Math.max(proximaVoz, t + 6); if (cuento) toque = Date.now(); if (ex === 'euforia' || ex === 'feliz' && A.toco) hacerGesto('saludar'); if (cuento && !cola.length) setTimeout(pedirRespaldo, 2500); lcd(); }
  };

  // --- Que no se pierda la partida ---
  const DIA = 864e5, tira = Object.assign(document.createElement('div'), { id: 'guardame', hidden: true }); $('pantalla').after(tira);
  bolsa.respDesde ??= Date.now();
  const hace = ms => { const d = Math.floor((Date.now() - ms) / DIA); return d < 1 ? 'hoy' : d < 2 ? 'ayer' : `hace ${d} días`; };
  const cuando = Object.assign(document.createElement('p'), { id: 'ultimorespaldo' }); $('cuales').after(cuando);
  const pintarRespaldo = () => { cuando.textContent = bolsa.respaldo ? `Último respaldo: ${hace(bolsa.respaldo)}.` : 'Todavía no hay respaldo.'; window.pintarRecordar?.(); };
  const descargarAntes = descargar; descargar = tipo => { descargarAntes(tipo); if (tipo === 'respaldo') { bolsa.respaldo = Date.now(); guardarBolsa(); pintarRespaldo(); } };
  function pedirRespaldo() {
    const hoy = new Date().toDateString(); pintarRespaldo();
    if (bolsa.respRec === false || ocupado() || Guiado.paso >= 0 || !$('panel').hidden || bolsa.respAviso === hoy || !Juego.todas.some(e => e.nacida && e.edad > 48) || Date.now() - (bolsa.respaldo || bolsa.respDesde) < 4 * DIA) return;
    bolsa.respAviso = hoy; guardarBolsa();
    const d = Math.floor((Date.now() - (bolsa.respaldo || bolsa.respDesde)) / DIA), b = (txt, f) => Object.assign(document.createElement('button'), { textContent: txt, onclick: () => { tira.hidden = true; f?.(); } }), c = document.createElement('label'), m = Object.assign(document.createElement('input'), { type: 'checkbox', checked: true });
    m.onchange = () => { bolsa.respRec = m.checked; guardarBolsa(); window.pintarRecordar?.(); }; c.className = 'recordar'; c.append(m, 'Recordarme en 4 días');
    tira.replaceChildren(Object.assign(document.createElement('p'), { textContent: bolsa.respaldo ? `Hace ${d} días que no guardas a tus Monos.` : 'Todavía no has guardado a tus Monos.' }), b('Crear respaldo ahora', () => descargar('respaldo')), c, b('Luego'));
    tira.hidden = false; setTimeout(() => tira.hidden = true, 20000);
  }
  pintarRespaldo();
  pedirRespaldo.pintar = pintarRespaldo;
  Object.assign(window, { probarAsomo: empezar, asomarMono: empezar, premiarMono: premiar, prenderAsomo: () => { if (asomo) { const ya = performance.now() / 1000; asomo.t0 += ya - t; asomo.golpe = -9; asomo.luz = ya + 1; asomo.porAtender = true; } }, sentirMono: sentir, relatoMono: relato, pedirRespaldo });
  llegar();
})();
