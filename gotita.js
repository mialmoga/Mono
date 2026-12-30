// La casa del tardígrado: sus algas, el microscopio, cuando se seca, y la gotita rara que a veces cae con la lluvia.
window.Gotita = (() => {
  // [id, nombre, precio, comida, energía, ánimo, limpieza, cuánto empalaga]
  const ALGAS = [['algabola', 'Bolita verde', 0, 20, 2, 3, 0, 0], ['algatira', 'Tirita de alga', 0, 28, 4, 0, 0, 0], ['algarizo', 'Alga rizada', 0, 14, 10, 6, 0, 0], ['algamusgo', 'Musguito', 0, 10, 0, 12, 4, 0]];
  const favorita_ = s => ALGAS[(s.semilla >>> 5) % 4][0], alguno = l => l[Math.floor(Math.random() * l.length)];
  function platillo_(id) {
    const g = new THREE.Group(), bola = new THREE.IcosahedronGeometry(1, 1), p = (geo, c, x, y, z, s) => { const m = poner(g, geo, c, x, y, z); m.scale.set(...s); return m; };
    if (id === 'algabola') { p(bola, '#4fae3a', 0, 0, 0, [0.25, 0.25, 0.25]); for (let i = 0; i < 9; i++) { const a = i * 2.4, y = 1 - 2 * (i + 0.5) / 9, r = Math.sqrt(1 - y * y); p(bola, i % 2 ? '#8fe05a' : '#2f8a34', Math.sin(a) * r * 0.23, y * 0.23, Math.cos(a) * r * 0.23, [0.06, 0.06, 0.06]); } }
    if (id === 'algatira') for (let i = 0; i < 6; i++) { const m = p(new THREE.BoxGeometry(1, 1, 1), i % 2 ? '#5cc447' : '#3f9a2c', (i - 2.5) * 0.13, Math.sin(i * 1.1) * 0.06, 0, [0.12, 0.15, 0.1]); m.rotation.z = Math.cos(i * 1.1) * 0.4; }
    if (id === 'algarizo') for (let i = 0; i < 14; i++) p(bola, i % 2 ? '#38c48a' : '#2a9a72', Math.sin(i * 0.9) * 0.16, (i - 6.5) * 0.045, Math.cos(i * 0.9) * 0.16, [0.06, 0.06, 0.06]);
    if (id === 'algamusgo') { p(bola, '#6f8f3a', 0, -0.12, 0, [0.3, 0.13, 0.26]); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.055 * Math.sqrt(i); p(new THREE.ConeGeometry(1, 1, 4), i % 2 ? '#8fcf4a' : '#5fa838', Math.sin(a) * r, 0.05, Math.cos(a) * r, [0.045, 0.24, 0.045]); } }
    return g;
  }

  // --- La gota sobre la bolita seca ---
  let seca = null, cae = null;
  function regar() {
    if (cae || !Juego.s.tun) return; const g = new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 2), Brillos.burbuja('#7fd6ff', 0.45, 0.6)); g.position.set(0, 3.2, 0.2); escena.add(g); cae = { g, t0: t, de: Juego.s };
    decir('Ahí va el agua…');
  }
  function mojar() {
    const s = Juego.s, dias = s.seco ? Math.floor((Date.now() - s.seco) / 864e5) : 0; Juego.remojar(); sonar('nace'); corazones(5); hacerGesto('sorpresa');
    setTimeout(() => { if (Juego.s === s && !ocupado()) decirVoz(alguno(['¿ya es mañana?', 'uf, qué siesta', '¿me perdí de algo?', 'estaba esperando el agua']), true, 'sorpresa'); }, 1200);
    window.anotarDiario?.(s.id, dias > 0 ? `Me sequé ${dias} ${dias === 1 ? 'día' : 'días'}. Una gota de agua y ya, como nuevo.` : 'Me hice bolita de seco. Una gota de agua y ya, como nuevo.'); decir(`¡${nombreDe(s)} revivió!`); lcd();
  }
  // --- Una gotita cuando todavía está despierto ---
  let riego = null, antesAc = null;
  function riega(casa) {
    if (accion !== antesAc) { antesAc = accion; if (casa && accion?.id === 'banar') { riego?.g.removeFromParent(); const g = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 2), Brillos.burbuja('#7fd6ff', 0.45, 0.6)); escena.add(g); riego = { g, t0: t }; } }
    if (!riego) return; const d = t - riego.t0, g = riego.g; if (!casa || d > 1.5) { g.removeFromParent(); g.geometry.dispose(); riego = null; return; }
    const alto = 1.9 * ({ bebé: 0.54, niño: 0.68, joven: 0.85 }[Juego.fase()] || 1) + paseo.alto; g.position.x = c.grupo.position.x; g.position.z = 0.1;
    if (d < 0.55) { g.position.y = 3.4 - (3.4 - alto) * (d / 0.55) ** 2; g.scale.set(0.9, 1.15, 0.9); } else { const k = (d - 0.55) / 0.95; if (!riego.son) { riego.son = 1; nota(760, 280, 0.18, 0.2, 'sine'); } g.position.y = alto - k * alto * 0.75; g.scale.set(1 + k * 3.6, 0.9 - k * 0.72, 1 + k * 3.2); }
  }

  // --- Lo que pasa bajo el microscopio le pasa a tu bicho, y al revés ---
  const BOCADO = 14; let lazo = null;
  function enlazar(f) {
    const s = Juego.s; let M = null, comidas = 0, fue = 'agua', luz_ = false; const azar = (a, b) => a + Math.random() * (b - a);
    // una sola luz para los dos: si está dormido o a oscuras aquí, allá también
    const alumbrar = () => {
      M.K.desde = s.seco || Date.now(); // los días secos son los de verdad
      const va = Tardi.oscuro(s), duerme = s.durmiendo && !s.tun && M.K.m === 'agua'; if (!!M.C.oz !== va) f.contentDocument.getElementById('bLuz').click(); luz_ = va;
      if (duerme && !M.K.z) M.duerme(); if (!duerme && M.K.z) M.K.m === 'agua' ? M.despierta() : M.K.z = 0;
    };
    const luces = () => {
      const oz = !!M.C.oz, dormia = s.durmiendo && !s.tun;
      if (oz !== luz_) { if (oz) Juego.apagar(); else { Juego.prender(); if (dormia) lazo.queja = 'luz'; } }
      else if (dormia && M.K.z === 0) { Juego.despertar(); s.oscuro = oz; Juego.guardar(); lazo.queja = 'nadar'; } // lo echaron a nadar dormido
      alumbrar();
    };
    const tic = () => {
      if (!M) {
        try { M = f.contentWindow?.tardi || null; } catch {} if (!M) return; comidas = M.B.comidas; M.viste?.(s.forma); // allá también se le nota su forma
        const n = Math.round(s.n.comida / 100 * 190); while (M.com.length > n) M.com.splice(Math.floor(Math.random() * M.com.length), 1); for (let i = M.com.length; i < n; i++) { const x = azar(-0.58, 0.42); M.traga(x, Math.max(0, Math.min(1, (0.45 - x) * 0.85 + azar(-0.15, 0.15)))); } // llega con la panza que trae
        if (s.tun) { M.K.m = 'tun'; M.K.t = 0; M.B.sec = 1; M.K.ret.fill(1); M.U.uAgua.value = -1; M.botones(); } fue = M.K.m; alumbrar(); return;
      }
      if (Juego.s !== s) return; const m = M.K.m;
      if (M.B.comidas > comidas) { Juego.comio(BOCADO * (M.B.comidas - comidas)); comidas = M.B.comidas; }
      if (m === 'tun') Juego.secar(); else if (m === 'agua' && s.tun) fue === 'agua' ? M.seca() : Juego.remojar(); // si se secó solo mientras lo veías, allá también
      fue = m; luces();
    };
    // si te sales a medias, termina lo que iba
    lazo = { reloj: setInterval(tic, 300), fin() { tic(); clearInterval(this.reloj); lazo = null; if (Juego.s !== s || !M) return; if (M.K.m === 'seca') Juego.secar(); if (M.K.m === 'gota') Juego.remojar(); } };
  }
  function secos(s, casa) {
    const si = casa && s.nacida && !!s.tun; if (seca) seca.visible = si; if (!si) { if (cae) { cae.g.removeFromParent(); cae = null; } return; }
    if (!seca) { seca = Tardi.bolita(); escena.add(seca); } seca.visible = true; c.grupo.visible = false; seca.rotation.z = Math.sin(t * 0.9) * 0.015; seca.scale.setScalar(1);
    if (!cae) return; const d = t - cae.t0; if (cae.de !== s) { cae.g.removeFromParent(); cae = null; return; }
    if (d < 0.7) cae.g.position.y = 3.2 - 2.5 * (d / 0.7) ** 2; else { const k = Math.min(1, (d - 0.7) / 1.5); cae.g.visible = k < 0.25; cae.g.scale.set(1 + k * 4, 1 - k * 2, 1 + k * 4); seca.scale.set(1 + k * 0.25, 1 + k * 0.75, 1 + k * 0.25); seca.rotation.z = Math.sin(t * 26) * 0.09 * k; if (d < 0.74 && !cae.son) { cae.son = 1; nota(700, 260, 0.18, 0.2, 'sine'); } if (k >= 1) { cae.g.removeFromParent(); cae = null; mojar(); } }
  }

  // --- El microscopio: se abre de golpe, en su propia hoja, sin mezclarse con el juego ---
  let mirilla = null;
  function mirar() {
    if (mirilla || ocupado()) return; cerrar(); irA(null); accion = null; mirilla = document.createElement('div'); mirilla.id = 'mirilla';
    const f = Object.assign(document.createElement('iframe'), { ...(window.SUELTO ? { srcdoc: SUELTO.microscopio() } : { src: 'microscopio/' }), title: 'Tardígrado al microscopio' }), b = Object.assign(document.createElement('button'), { textContent: '✕' }); b.setAttribute('aria-label', 'Volver al juego'); b.onclick = dejar; if (Idioma.en) { let visto = null; const ve = setInterval(() => { const d = f.contentDocument; if (!f.isConnected && visto) return clearInterval(ve); if (d && d !== visto && d.body?.children.length) { visto = d; Idioma.mirar(d); } }, 60); }
    mirilla.append(f, b); document.body.append(mirilla); enlazar(f); try { audio?.suspend(); } catch {} const s = Juego.s; if (!s.vioMicro) { s.vioMicro = true; Juego.guardar(); window.anotarDiario?.(s.id, 'Mi humano me vio al microscopio. Qué oso.'); }
  }
  function dejar() { if (!mirilla) return; let queja; try { const l = lazo; l?.fin(); queja = l?.queja; } catch (e) { console.error(e); } mirilla.remove(); mirilla = null; try { audio?.resume(); } catch {} lcd(); setTimeout(() => { if (!ocupado() && !Juego.s.durmiendo) decirVoz(alguno(queja === 'luz' ? ['¡la luz!', '¡apágale!', 'mis ojitos…'] : queja === 'nadar' ? ['¡estaba dormido!', '¿por qué estoy nadando?', 'así no se despierta a nadie'] : ['¿ese era yo?', 'salí muy realista', 'no me veas tan de cerca', 'ay, mis poros']), true, 'sorpresa'); }, 700); }
  addEventListener('keydown', e => { if (e.key === 'Escape') dejar(); });
  const boton = Object.assign(document.createElement('button'), { id: 'micro', hidden: true, onclick: e => { e.stopPropagation(); mirar(); } }); boton.setAttribute('aria-label', 'Microscopio');
  boton.innerHTML = `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="${['..11........', '..111.......', '...111......', '...1111.....', '....111.1...', '.....1...1..', '..........1.', '.111111...1.', '..........1.', '....1....1..', '....11111...', '.1111111111.'].map((f, y) => [...f].map((x, i) => x === '1' ? `M${i} ${y}h1v1h-1z` : '').join('')).join('')}"/></svg>`; $('lcd').append(boton);

  // --- La gotita que cae con la lluvia: solo si no tienes ya uno ---
  const tengo = () => [...Juego.todas, ...Juego.caja].some(Tardi.es); let gota = null, revisa = 0, pedida = asomo.has('tardi');
  function caer() {
    gota = document.createElement('button'); gota.id = 'gotita'; gota.setAttribute('aria-label', 'Una gotita rara'); gota.innerHTML = '<i></i>'; gota.style.left = 38 + Math.random() * 40 + '%'; gota.vence = t + 75; gota.onclick = e => { e.stopPropagation(); hallarla(); }; $('lcd').append(gota); nota(1400, 500, 0.22, 0.12, 'sine');
  }
  const secar = () => { gota?.remove(); gota = null; };
  function hallarla() {
    if (!gota) return; const id = crypto.getRandomValues(new Uint32Array(1))[0], donde = Juego.hallar({ id, tipo: 'tardi', modo: 'eterno' });
    if (!donde) { sonar('no'); decir('Hay algo vivo aquí, pero no te cabe nadie más.'); return lcd(); }
    secar(); sonar('nace'); corazones(6); if (donde === 'guardería') { Juego.elegir(Juego.todas.length - 1); cambiar(); } decir(donde === 'Caja' ? '¡Había un huevito transparente! Te espera en la Caja.' : '¡Había un huevito transparente en la gota!'); avisoHasta = Date.now() + 6000; lcd();
  }
  // a oscuras se apaga la lámpara y a él le brilla la orilla
  let osc = 0, pieles = [], deQuien = null; const L0 = luz.intensity, S0 = sol.intensity;
  function penumbra(si) {
    const va = si ? 1 : 0, antes = osc; osc = si === null ? 0 : Math.abs(va - osc) < 0.01 ? va : osc + (va - osc) * 0.07; if (deQuien !== c) { deQuien = c; pieles = []; c?.grupo.traverse(o => o.material?.uniforms?.uOsc && pieles.push(o.material)); }
    for (const m of pieles) m.uniforms.uOsc.value = osc; if (osc || antes) { luz.intensity = L0 * (1 - 0.62 * osc); sol.intensity = S0 * (1 - 0.62 * osc); }
  }
  function cuadro() {
    const s = Juego.s, casa = !ocupado(), mio = Tardi.es(s); penumbra(casa && mio ? Tardi.oscuro(s) : null);
    boton.hidden = !(casa && mio && s.nacida && $('panel').hidden && !document.querySelector('.asomado')); if (huevo?.userData.cuadro) huevo.userData.cuadro(t);
    if (mio && casa) arbol.visible = false; // en la gota no cabe el pino
    if (mio) Tardi.truena(t, s.nacida && c, !casa); secos(s, casa && mio); riega(casa && mio && s.nacida && !s.tun);
    if (mio && casa && s.nacida && c) { const come = accion?.id === 'comer' ? Math.min(1, (t - accion.t0) / 2) : 1; Tardi.pintarPanza(c, s.n.comida / 100 * (0.55 + 0.45 * come)); }
    if (gota) { gota.hidden = !casa || !$('panel').hidden; if (t > gota.vence && !gota.hidden) secar(); return; }
    if (!casa || t < revisa) return; revisa = t + (pedida ? 2 : 20); if (!Juego.todas.some(e => e.nacida) || tengo()) return;
    if (pedida) { pedida = false; caer(); } else if (lloviendo() && !s.durmiendo && Math.random() < 0.05) caer();
  }
  return { ALGAS, favorita: favorita_, platillo: platillo_, cuadro, regar, mirar, dejar, get osc() { return osc; }, get abierto() { return !!mirilla; } };
})();
