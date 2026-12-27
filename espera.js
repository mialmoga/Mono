// La espera: lo que hace tu Mono para que le hagas caso. Cuando vuelves, y cuando llevas rato sin tocarlo.
// Avienta piedritas al vidrio, se asoma por las orillas, deja notitas, dice «osh»… o de plano se duerme. Cada carácter tiene su paciencia.
window.Espera = (() => {
  const alguno = l => l[Math.floor(Math.random() * l.length)], suave = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  // de: a los cuántos segundos empieza; paso: cada cuánto sigue; hace: en qué orden se va desesperando
  const GENIO = {
    jugueton: { de: 13, paso: 11, hace: ['osh', 'piedras', 'osh', 'orilla', 'toc', 'berrinche'] },
    tragon: { de: 19, paso: 15, hace: ['panza', 'osh', 'piedras', 'nota', 'toc'] },
    tranquilo: { de: 30, paso: 24, hace: ['suspiro', 'orilla', 'nota', 'toc'] },
    dormilon: { de: 17, paso: 11, hace: ['bostezo', 'osh', 'siesta'] },
    bebe: { de: 17, paso: 14, hace: ['balbuceo', 'orilla', 'puchero', 'siesta'] }
  };
  const OSH = {
    jugueton: ['¡osh!', '¡osh, ya!', '¿jugamos o qué?', 'me aburrooo', '¿y yo qué, soy adorno?'], tragon: ['osh… y sin botana', '¿mínimo una galletita?', 'osh, qué servicio'],
    tranquilo: ['osh… con todo respeto', 'no hay prisa. bueno, poquita', '¿todo bien allá afuera?'], dormilon: ['osh… qué flojera esperar', 'osh, mejor me duermo'], bebe: ['¡bu!', '¡ñe!']
  };
  const DICE = { panza: ['mi panza ya hizo osh', 'me gruñe la panza…', '¿oíste? fue mi panza'], suspiro: ['ay…', 'mmm… qué silencio'], bostezo: ['aaaum…', 'ya me dio sueño'], balbuceo: ['¿gu?', '¿ba ba?'], puchero: ['¡buaaa!', 'mmm… ¡ñaaa!'], berrinche: ['¡HAZME CASO!', '¡OSH OSH OSH!'] };
  const POR_FIN = { jugueton: ['¡por fin!', '¡hasta que me pelas!', '¡creí que ya eras estatua!'], tragon: ['¡por fin! ¿trajiste algo?', '¿ya es hora de comer?'], tranquilo: ['ah, ahí estás', 'qué bueno que sigues ahí'], dormilon: ['mmm… hola', '¿ya nos vamos a dormir?'], bebe: ['¡gugu!', '¡ta ta!'] };
  const DESPIERTA = ['¡no estaba dormido!', '¿mmm? estaba pensando', 'nomás cerré los ojos tantito'];
  const NOTAS = { // las que deja cuando te fuiste
    jugueton: ['Fui por mi pelota. ¡No te muevas!', 'Si lees esto, me debes un juego', 'Te estuve buscando debajo de la cama'], tragon: ['Fui por migajas. Ahorita vengo', '¿Trajiste algo de comer?', 'Esta nota sabe rico. Ya la probé'],
    tranquilo: ['No toqué porque me dio pena', 'Te guardé un cachito de tarde', 'Pasó una nube con tu cara'], dormilon: ['Escribí esto dormido zzz', 'Despiértame en 5 minutos. O en 50', 'Te esperé acostado'], bebe: ['aba gu bu', 'ta ta ta', '●●  ~~~  ♥']
  };
  const NOTAS_YA = ['¿Sigues ahí?', 'Se busca humano. Recompensa: 1 abrazo', 'Osh. Atentamente: yo', 'Toca aquí. No muerdo', 'Parpadea dos veces si me ves'];
  const tipo = e => Juego.fase(e) === 'bebé' ? 'bebe' : Juego.perso(e), escribe = (e, x) => e.clon?.gar ? Clones.chafa(x) : x;
  const di = (x, emo) => decirVoz(escribe(Juego.s, x), true, emo), suena = (...x) => { if (!mudo && audio?.state === 'running') nota(...x); };

  // --- Notitas pegadas en la pantalla. Se quedan ahí hasta que las despegas ---
  const papel = Object.assign(document.createElement('button'), { id: 'notita', hidden: true }); caja.append(papel); let alLeer = null;
  function pegar(x, luego = null) {
    const s = Juego.s; if (bolsa.notita) return false; bolsa.notita = { e: s.id, x: escribe(s, x).slice(0, 90) }; guardarBolsa(); alLeer = luego; suena(420, 260, 0.05); suena(900, 1300, 0.04, 0.07); return true;
  }
  function pintarNota() {
    const n = bolsa.notita, e = n && [...Juego.todas, ...Juego.caja].find(q => q.id === n.e); if (n && !e) { delete bolsa.notita; guardarBolsa(); }
    const ver = !!e && libre(); if (papel.hidden === ver) papel.hidden = !ver; if (!ver || papel.dataset.x === n.x) return;
    papel.dataset.x = n.x; papel.getAnimations().forEach(a => a.cancel()); const k = e.semilla % 7; papel.style.setProperty('--giro', `${k - 3.5}deg`); papel.style.setProperty('--tinta-n', ['#7a3fb0', '#1f6fb8', '#b8324a', '#2c7a45'][e.semilla % 4]); papel.style.setProperty('--hoja', ['#fff27a', '#ffc6dd', '#bdf2cf', '#c4e4ff'][(e.semilla >>> 2) % 4]);
    papel.replaceChildren(Object.assign(document.createElement('span'), { textContent: n.x }), Object.assign(document.createElement('small'), { textContent: `— ${nombreDe(e)}` })); papel.ariaLabel = `Notita de ${nombreDe(e)}: ${n.x}. Tócala para despegarla`;
  }
  papel.onclick = () => {
    const n = bolsa.notita; if (!n || papel.dataset.va) return; papel.dataset.va = 1; const suya = n.e === Juego.s.id, luego = alLeer; alLeer = null; suena(700, 1500, 0.09, 0, 'sawtooth');
    const fin = () => { delete papel.dataset.va; delete papel.dataset.x; delete bolsa.notita; guardarBolsa(); papel.hidden = true; if (luego) luego(); else if (suya && !Juego.s.durmiendo && !Juego.s.muerta) { hacerGesto('saludar'); di(tipo(Juego.s) === 'bebe' ? '¡ta ta!' : alguno(['¡la leíste!', 'tengo bonita letra, ¿no?', '¿sí se entendió?']), 'feliz'); } };
    papel.animate([{}, { transform: 'rotate(8deg) translate(6px,-10px)', offset: 0.25 }, { transform: 'rotate(38deg) translate(60px,260px)', opacity: 0 }], { duration: 650, easing: 'ease-in' }).onfinish = fin;
  };

  // --- Piedritas ---
  let tiro = null;
  const tic = duro => { suena(2900, 2100, 0.035, 0, 'triangle'); suena(4300, 3600, 0.08, 0.008, 'sine'); if (duro) for (let i = 0; i < 5; i++) suena(1800 + Math.random() * 2400, 700, 0.05, i * 0.035, 'sawtooth'); };
  function piedra(duro) {
    const o = document.createElement('i'), w = caja.clientWidth, h = caja.clientHeight, x = w * (0.28 + Math.random() * 0.44), y = h * (0.3 + Math.random() * 0.25), x0 = tiro.volver ? w * (0.3 + Math.random() * 0.4) : w * (0.5 + c.grupo.position.x * 0.2), y0 = h * (tiro.volver ? 0.86 : 0.62), lado = x < w / 2 ? -1 : 1, en = (a, b, s, g) => `translate(${a}px,${b}px) translate(-50%,-50%) scale(${s}) rotate(${g}deg)`;
    o.className = 'piedrita'; caja.append(o); suena(300, 620, 0.12, 0, 'sine');
    o.animate([{ transform: en(x0, y0, 0.15, 0) }, { transform: en((x0 + x) / 2, Math.min(y0, y) - h * 0.1, 0.5, 200), offset: 0.55 }, { transform: en(x, y, 1, 420) }], { duration: 420, fill: 'forwards' }).onfinish = () => {
      tic(duro); const q = document.createElement('div'); q.className = 'toc'; q.textContent = duro ? '¡crac!' : 'tic'; q.style.left = x + 'px'; q.style.top = y + 'px'; caja.append(q); setTimeout(() => q.remove(), 800); if (duro) grieta(x, y);
      o.animate([{ transform: en(x, y, 1, 420) }, { transform: en(x + lado * w * 0.08, y - h * 0.05, 1.05, 500), offset: 0.3 }, { transform: en(x + lado * w * 0.2, h * 1.1, 1.1, 800) }], { duration: 620, easing: 'ease-in', fill: 'forwards' }).onfinish = () => o.remove();
    };
  }
  function grieta(x, y) { // de mentiras: al ratito la borra
    const p = []; for (let i = 0; i < 8; i++) { let a = i / 8 * 6.283 + Math.random() * 0.5, r = 0, s = `M${x} ${y}`; const l = 26 + Math.random() * 46; while (r < l) { r += 8 + Math.random() * 12; a += (Math.random() - 0.5) * 0.6; s += `L${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r).toFixed(1)}`; } p.push(s); }
    const d = document.createElement('div'); d.className = 'grieta'; d.innerHTML = `<svg width="100%" height="100%"><path d="${p.join('')}" stroke="#1d2b3a" stroke-width="3.4"/><path d="${p.join('')}" stroke="#f4fbff" stroke-width="1.7"/></svg>`; caja.append(d);
    setTimeout(() => { for (let i = 0; i < 3; i++) suena(700, 1500, 0.11, i * 0.2, 'sine'); d.style.opacity = 0; setTimeout(() => d.remove(), 900); }, 4600);
  }
  function piedras(volver = null) { tiro = { t0: t, va: 0, cuantas: 2 + Math.floor(Math.random() * 2), volver, crac: Math.random() < 0.2 }; }
  function cuadroPiedras() {
    const T = tiro, d = t - T.t0; if (!libre()) return tiro = null;
    if (T.volver) { c.grupo.visible = sombra.visible = false; proximaVoz = Math.max(proximaVoz, t + 3); proximoGesto = Math.max(proximoGesto, t + 3); } // todavía no lo ves: nomás se oye
    const cada = 1.05; if (T.va < T.cuantas && d > 0.4 + T.va * cada) { if (!T.volver) hacerGesto('lanzar'); const duro = T.crac && T.va === T.cuantas - 1; T.va++; setTimeout(() => { if (tiro === T) piedra(duro); }, T.volver ? 0 : 260); }
    if (d > 0.4 + T.cuantas * cada + 0.75) { tiro = null; proximoGesto = t + 3;
      if (T.volver) { sombra.visible = c.grupo.visible = true; asomarMono(T.volver.ex, { ...T.volver.r, sinToc: true, crac: T.crac }); }
      else if (T.crac) { hacerGesto('sorpresa'); di(tipo(Juego.s) === 'bebe' ? '¿oh oh?' : alguno(['yo no fui', 'ya estaba así', '…ups. ahorita lo limpio']), 'sorpresa'); }
      else di(tipo(Juego.s) === 'bebe' ? '¡ta!' : alguno(['¿le di?', 'toc toc, versión piedra', '¡eeey, acá!']), 'curioso'); }
  }

  // --- La luz: si toca y nadie contesta, jala la cadenita del foco y se queda todo negro ---
  const hilo = Object.assign(document.createElement('div'), { id: 'cadenita', hidden: true }); hilo.innerHTML = '<i></i><b></b>'; caja.append(hilo);
  const apagon = Object.assign(document.createElement('button'), { id: 'apagon', hidden: true, ariaLabel: 'La luz está apagada. Toca para prenderla' }); document.body.append(apagon); let oscuro = false;
  const BUENAS = { jugueton: ['¿no? pues apago', '¡osh! buenas noches'], tragon: ['la luz cuesta, eh', 'osh. la cocina está cerrada'], tranquilo: ['bueno, cuidemos la luz', 'el último apaga la luz'], dormilon: ['por fin, a dormir'], bebe: ['¡ñe!'] };
  const adios = () => escribe(Juego.s, alguno(BUENAS[tipo(Juego.s)])), soltar = () => { hilo.hidden = true; }, clic = () => { suena(2300, 900, 0.025); suena(420, 160, 0.06, 0.03, 'triangle'); };
  const puedeApagar = () => !conectados() && !Red.rol && !algoEncima(); // con otro teléfono conectado no se apaga nada
  function cadena(u, conMano) { // u: segundos desde que se le ocurrió. Regresa qué tan jalada está
    const baja = suave(u / 0.5), jala = suave((u - 1.2) / 0.22) * (1 - 0.8 * suave((u - 1.5) / 0.15)); hilo.hidden = false; hilo.style.left = conMano ? '84%' : '50%'; hilo.style.transform = `translate(-50%,${(baja - 1) * 100 + jala * 16}%) rotate(${Math.sin(u * 9) * 5 * (1 - suave(u))}deg)`; return jala;
  }
  function apagar() {
    clic(); oscuro = true; window.quitarGlobo?.(); soltar(); dormirPantalla(); const n = Math.max(1, Math.min(3, c?.ojos.length || 2));
    apagon.replaceChildren(Object.assign(document.createElement('div'), { className: 'ojitos', innerHTML: '<i></i>'.repeat(n) }), Object.assign(document.createElement('small'), { textContent: 'toca para prender la luz' })); apagon.hidden = false;
  }
  function prender(toque = true) { if (!oscuro) return; oscuro = false; apagon.hidden = true; if (!toque) return; try { audio?.resume?.(); } catch {} clic(); prenderAsomo(); }
  apagon.onclick = () => prender(); document.addEventListener('visibilitychange', () => { if (document.hidden) prender(false); });
  setInterval(() => { if (oscuro && (conectados() || Red.rol)) prender(); }, 700);

  // --- Que el teléfono no se duerma antes que él: uno o dos minutos desde tu último toque, nunca igual ---
  let foco = null, pidiendo = false, intento = 0, ultimo = Date.now(), aguanta = 60 + Math.random() * 60;
  function dormirPantalla() { const f = foco; foco = null; f?.release?.().catch(() => {}); }
  async function velar() {
    const q = (Date.now() - ultimo) / 1000, falta = !oscuro && q < 175 && (window.asomado?.() || tiro || GENIO[tipo(Juego.s)].hace[nivel] === 'toc' && sigue - (t - base) < 30), quiere = window.escenarioListo && !document.hidden && !oscuro && Juego.s.nacida && !ocupado() && (q < aguanta || falta);
    if (!quiere) return dormirPantalla(); if (foco || pidiendo || !navigator.wakeLock || Date.now() < intento) return;
    pidiendo = true; try { const f = await navigator.wakeLock.request('screen'); foco = f; f.addEventListener('release', () => { if (foco === f) foco = null; }); } catch { intento = Date.now() + 30000; } pidiendo = false;
  }
  setInterval(velar, 1000); addEventListener('pointerdown', () => { ultimo = Date.now(); aguanta = 60 + Math.random() * 60; }, true);

  // --- Al volver: cada vez llega distinto. Regresa false si le toca llegar tocando el vidrio, como siempre ---
  function llegada(ex, r) {
    const s = Juego.s, corto = r.horas < 0.5; if (s.muerta || ['dormido', 'enojo', 'malo'].includes(ex)) return corto && ex !== 'enojo';
    const alegre = ex === 'feliz' || ex === 'euforia', l = [['toc', r.horas > 3 ? 3 : 2], ['piedras', 2], ['orilla', alegre ? 2 : 0], ['nota', bolsa.notita ? 0 : 2]].filter(x => x[1] && x[0] !== bolsa.llego); let n = Math.random() * l.reduce((a, x) => a + x[1], 0); const cual = l.find(x => (n -= x[1]) < 0)?.[0] || 'toc';
    bolsa.llego = cual; guardarBolsa(); reiniciar(); if (cual === 'toc') return false;
    if (cual === 'piedras') piedras({ ex, r }); else if (cual === 'orilla') asomarMono(ex, r, 'orilla');
    else { const g = tipo(s), l = [...NOTAS[g]]; if (g !== 'bebe') { if (r.horas > 1.5) l.push(`Te esperé ${Math.round(r.horas)} horas. Nomás digo`, 'Te extrañé. No le digas a nadie'); const h = relatoMono(s, r.horas, r.despierto)[0]; if (h) l.push(`Hoy: ${h}`, `Hoy: ${h}`); }
      pegar(alguno(l), () => { if (Juego.s === s && !s.durmiendo) { hacerGesto('saludar'); di(g === 'bebe' ? '¡gugu!' : alguno(ex === 'decepcion' || ex === 'triste' ? ['sí la leíste…', 'ah… ya viste'] : ['¡la leíste!', '¡volviste!']), ex); premiarMono(ex, r); } }); }
    return true;
  }

  // --- Con el juego abierto y sin que lo toques ---
  let base = 0, antes = 0, nivel = 0, vuelta = 0, sigue = 0, siesta = null, reclamo = null;
  const azar = x => x * (0.75 + Math.random() * 0.5);
  const reiniciar = () => { base = t; nivel = vuelta = 0; siesta = null; sigue = azar(GENIO[Juego.s?.nacida ? tipo(Juego.s) : 'tranquilo'].de); };
  function libre() { return !!c && Juego.s.nacida && !document.hidden && !ocupado() && $('panel').hidden && $('comidas').hidden && !window.asomado?.(); }
  let mirado = 0, tapado = false; // ¿hay algo encima de la pantalla? (cartas, tarjetas, invitaciones…)
  function algoEncima() { if (t - mirado < 1) return tapado; mirado = t; const b = caja.getBoundingClientRect(), o = document.elementFromPoint(b.left + b.width / 2, b.top + b.height * 0.55); return tapado = !!o && !caja.contains(o) && !o.contains(caja); }
  function hacer(que) {
    const s = Juego.s, g = tipo(s);
    if (que === 'osh') { hacerGesto('impaciente'); di(alguno(OSH[g]), 'osh'); }
    else if (que === 'piedras') piedras(); else if (que === 'orilla') asomarMono('feliz', { horas: 0, despierto: 0, ya: true }, 'orilla');
    else if (que === 'toc') asomarMono('feliz', { horas: 0, despierto: 0, ya: true }); else if (que === 'nota') { if (pegar(alguno(NOTAS_YA))) hacerGesto('saludar'); else hacer('osh'); }
    else if (que === 'siesta') siesta = { t0: t, z: 2.5, ron: 3 };
    else { hacerGesto({ panza: 'rascarse', suspiro: 'mirar', bostezo: 'bostezo', balbuceo: 'curioso', puchero: 'berrinche', berrinche: 'berrinche' }[que]); di(alguno(DICE[que]), { panza: 'hambre', suspiro: 'suspiro', bostezo: 'sueno', balbuceo: 'curioso', puchero: 'triste', berrinche: 'enojo' }[que]); }
    proximoGesto = Math.max(proximoGesto, t + 5); proximaVoz = Math.max(proximaVoz, t + 6);
  }
  function dormita() { // siesta de mentiritas: no gasta ni descansa, nomás se cansó de esperarte
    const z = siesta, d = t - z.t0, k = suave(d / 2.2), g = c.grupo; paseo.meta = paseo.x; paseo.espera = 4; gesto = null; proximoGesto = t + 3; proximaVoz = t + 6;
    const cabe = d < 5 ? Math.max(0, Math.sin(d * 2.4)) * 0.5 + 0.5 * suave((d - 3) / 2) : 1; // cabecea antes de rendirse
    c.ojos.forEach(o => o.scale.y = Math.max(0.1, 1 - k * (0.5 + cabe * 0.4))); if (c.testa) { c.testa.rotation.x = 0.32 * k * cabe; c.testa.rotation.z = 0.14 * k; c.testa.rotation.y = 0; } else g.rotation.x += 0.13 * k * cabe;
    g.rotation.y *= 1 - k; g.rotation.z += 0.07 * k + Math.sin(t * 1.2) * 0.02 * k; g.scale.y *= 1 - 0.05 * k; if (!(t < hablando)) for (const b in c.boca) c.boca[b].visible = b === 'flat';
    if (d > z.z) { z.z = d + 1.9; emitir('z', g.position.x + 0.5, 1.8); } if (d > z.ron) { z.ron = d + 5.5; if (!mudo && audio?.state === 'running') Voces.decir(audio, Juego.s, 'dormido', 0.8); }
  }
  addEventListener('pointerdown', e => {
    const harto = nivel + vuelta * 3; reclamo = (harto || siesta) && !tiro?.volver && caja.contains(e.target) && !papel.contains(e.target) && !window.asomado?.() ? { siesta: !!siesta, harto } : null; reiniciar();
  }, true);
  addEventListener('click', e => { // el primer toque después de esperarte: te lo reclama
    if (!caja.contains(e.target) || papel.contains(e.target) || ocupado()) return;
    if (tiro?.volver) { const v = tiro.volver; tiro = null; e.stopImmediatePropagation(); c.grupo.visible = sombra.visible = true; return asomarMono(v.ex, { ...v.r, sinToc: true }); }
    const R = reclamo; reclamo = null; if (!R || !libre() || Juego.s.durmiendo || Juego.s.muerta) return; e.stopImmediatePropagation(); tiro = null; const g = tipo(Juego.s);
    if (R.siesta) { hacerGesto('sorpresa'); di(g === 'bebe' ? '¿gu?' : alguno(DESPIERTA), 'sorpresa'); } else { hacerGesto(R.harto > 2 && g === 'jugueton' ? 'brinquitos' : 'saludar'); di(alguno(POR_FIN[g]), R.harto > 3 ? 'euforia' : 'feliz'); corazones(2); }
  }, true);

  const cuadroAntes = window.cuadroVinculo;
  window.cuadroVinculo = () => {
    cuadroAntes(); const dt = Math.min(0.2, Math.max(0, t - antes)), s = Juego.s; antes = t; if (!sigue) reiniciar(); pintarNota();
    if (tiro) { base += dt; return cuadroPiedras(); }
    if (window.asomado?.() || accion) { base += dt; siesta = null; return; } // mientras hace algo, el reloj se detiene
    if (!libre() || algoEncima() || s.durmiendo || s.muerta || s.enfermo || s.sent || Guiado.paso >= 0) return reiniciar();
    if (siesta) return dormita(); if (t - base < sigue) return;
    const G = GENIO[tipo(s)]; hacer(G.hace[nivel++]); sigue = t - base + azar(G.paso) * (1 + vuelta * 0.6);
    if (nivel >= G.hace.length) { nivel = 0; vuelta++; sigue += 25; if (vuelta >= 3) G.hace.includes('siesta') || (sigue = t - base + 8, siesta = siesta || { t0: t + 3, z: 3, ron: 4 }); } // a la tercera se rinde hasta el más necio
  };
  return { puedeApagar, adios, cadena, soltar, apagar, prender, get oscuro() { return oscuro; }, get velando() { return !!foco; }, llegada, piedras, pegar, hacer, GENIO, get estado() { return { q: t - base, sigue, nivel, vuelta, siesta: !!siesta, tiro: !!tiro }; } };
})();
