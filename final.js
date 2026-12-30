// El final con peso: cómo se despide un Mono, la carta que deja, lo que hereda, y los fantasmas que se quedan cuidando.
let despide = null;
const Final = (() => {
  const alguno = l => l[Math.floor(Math.random() * l.length)], suave = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const voz = (e, m, f = 0.8) => { if (!mudo && audio?.state === 'running') Voces.decir(audio, e, m, f); };

  // ---------- La carta: sale de lo que de verdad vivieron ----------
  const escribir = (e, causa) => { const l = Frases.carta(e, causa); guardarBolsa(); return l; }; // las frases viven en cartas.js
  const limpia = c => Array.isArray(c) ? c.filter(x => typeof x === 'string').slice(0, 12).map(x => x.slice(0, 160)) : [];
  const hoja = Object.assign(document.createElement('div'), { id: 'cartafinal', hidden: true }); $('lcd').append(hoja);
  function mostrarCarta(d, alCerrar) { // d: { nombre, dias, carta, semilla, tipo, genes, ... }
    const c = limpia(d.carta); if (!c.length) return alCerrar?.();
    const papel = document.createElement('div'), foto = retrato({ semilla: d.semilla, tipo: d.tipo, genes: d.genes, forma: d.forma ?? null, acc: d.acc, muerta: d.muerta, clon: d.clon, edad: d.edad }), pie = Object.assign(document.createElement('p'), { className: 'firma', textContent: `${d.nombre} · ${d.dias} días` });
    papel.className = 'papel'; papel.append(foto, ...c.map(x => Object.assign(document.createElement('p'), { textContent: x })), pie);
    const b = (txt, f) => Object.assign(document.createElement('button'), { textContent: txt, onclick: f }), fila = Object.assign(document.createElement('div'), { className: 'fila' });
    fila.append(b('Guardar', () => bajar(d, c)), b('Cerrar', () => { hoja.hidden = true; alCerrar?.(); })); hoja.replaceChildren(papel, fila); hoja.hidden = false; hoja.scrollTop = 0; papel.scrollTop = 0;
  }
  function bajar(d, c) { // la carta como imagen
    const W = 1080, l = document.createElement('canvas'), x = l.getContext('2d'), F = "'Press Start 2P', monospace", rengl = []; l.width = W; x.font = `28px ${F}`;
    for (const p of c) { let r = ''; for (const w of Idioma.t(p).split(' ')) { if (x.measureText(`${r} ${w}`).width > W - 220 && r) { rengl.push(r); r = w; } else r = `${r} ${w}`.trim(); } rengl.push(r, null); }
    const alto = rengl.reduce((s, r) => s + (r === null ? 26 : 52), 0); l.height = 470 + alto + 170;
    x.fillStyle = '#2a2145'; x.fillRect(0, 0, W, l.height); x.fillStyle = '#fbf0d2'; x.fillRect(48, 48, W - 96, l.height - 96); x.strokeStyle = '#c9a869'; x.lineWidth = 6; x.setLineDash([18, 14]); x.strokeRect(72, 72, W - 144, l.height - 144); x.setLineDash([]);
    x.imageSmoothingEnabled = false; x.drawImage(retrato({ semilla: d.semilla, tipo: d.tipo, genes: d.genes, forma: d.forma ?? null, acc: d.acc, muerta: d.muerta, clon: d.clon, edad: d.edad }), W / 2 - 160, 100, 320, 320);
    x.fillStyle = '#4a3420'; x.font = `28px ${F}`; x.textBaseline = 'top'; let y = 440; for (const r of rengl) { if (r === null) { y += 26; continue; } x.fillText(r, 110, y); y += 52; }
    x.font = `32px ${F}`; x.textAlign = 'right'; x.fillStyle = '#a8542f'; x.fillText(d.nombre, W - 110, y + 20); x.font = `20px ${F}`; x.fillText(`${d.dias} días`, W - 110, y + 68);
    l.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `carta-de-${d.nombre.toLowerCase()}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1500); });
  }
  const datosDe = (e, x) => ({ nombre: nombreDe(e), dias: +(e.edad / 24).toFixed(1), semilla: e.semilla, tipo: e.tipo, genes: e.genes, forma: e.forma, acc: e.acc, carta: e.carta, muerta: e.muerta, clon: e.clon, edad: e.edad, ...x });

  // ---------- La despedida ----------
  const CAUSAS = ['vejez', 'descuido', 'duelo'];
  function empezar(causa) {
    const s = Juego.s; irA(null); cerrar(); accion = null; window.quitarGlobo?.(); const hacer = f => { const e = { ...s, muerta: f, durmiendo: false, enfermo: false }, m = Criaturas.crear(s.semilla, s.tipo, s.genes); vestir(m, e); escena.add(m.grupo); return m; };
    const viaje = causa === 'viaje', luz = viaje && s.muerta, vivo = hacer(luz), alma = viaje ? null : hacer(true); if (alma) alma.grupo.visible = false;
    const velo = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { uK: { value: 0 }, uV: { value: +viaje } }, vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'varying vec2 vP; uniform float uK, uV; void main(){ float f = 1.0 - smoothstep(0.1, 1.05, length(vP*vec2(1.0, 0.9) - vec2(0.0, -0.15))); vec3 n = mix(mix(vec3(0.26,0.32,0.66), vec3(1.0,0.80,0.62), uV), mix(vec3(1.0,0.90,0.78), vec3(1.0,0.93,0.84), uV), f); gl_FragColor = vec4(mix(vec3(1.0), n, uK), 1.0); }' })); velo.frustumCulled = false; velo.renderOrder = 900; escena.add(velo);
    const n = 46, P = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) P[i] = Math.random(); const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.BufferAttribute(P, 3));
    const luces = new THREE.Points(ge, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: Brillos.uT, uK: { value: 0 }, uPx: { get value() { return render.domElement.width * 1.58; } } }, vertexShader: 'uniform float uT, uPx, uK; varying float vA; void main(){ float h = fract(position.y + uT*(0.05 + 0.06*position.x)); vec3 s = vec3((position.x - 0.5)*4.6 + sin(uT*0.8 + position.z*30.0)*0.25, h*3.3, (position.z - 0.5)*3.0); vA = uK*smoothstep(0.0, 0.15, h)*(1.0 - smoothstep(0.7, 1.0, h))*(0.5 + 0.5*sin(uT*3.0 + position.x*40.0)); vec4 p = viewMatrix*vec4(s, 1.0); gl_Position = projectionMatrix*p; gl_PointSize = 0.24*uPx/-p.z; }', fragmentShader: 'varying float vA; void main(){ float d = length(gl_PointCoord - 0.5)*2.0; gl_FragColor = vec4(1.0, 0.86, 0.5, vA*(pow(max(0.0, 1.0 - d), 2.0) + 1.0 - smoothstep(0.16, 0.24, d))); }' })); luces.frustumCulled = false; luces.renderOrder = 901; escena.add(luces);
    let atado = null; if (viaje && !luz) { atado = new THREE.Group(); poner(atado, new THREE.CylinderGeometry(0.03, 0.03, 1.1, 6), '#8a5a34', 0, 0, 0).rotation.z = 1.1; poner(atado, new THREE.IcosahedronGeometry(0.24, 1), '#e8504a', -0.5, 0.2, 0); for (const [a, b] of [[-0.6, 0.3], [-0.42, 0.34], [-0.5, 0.08]]) poner(atado, new THREE.IcosahedronGeometry(0.045, 0), '#ffffff', a, b, 0.2); vivo.grupo.add(atado); atado.position.set(-0.45, 1.15, -0.35); }
    despide = { causa, luz, dichos: Frases.adios(causa, s), s, e: { ...s, muerta: false }, vivo, alma, velo, luces, t0: t, hecho: {}, saltar: 0 }; document.body.classList.add('peleando', 'despidiendo');
    $('info').textContent = '';
  }
  function acabar() {
    const D = despide; if (!D) return; despide = null; for (const o of [D.vivo.grupo, D.alma?.grupo, D.velo, D.luces]) if (o) { soltar(o); o.material?.dispose?.(); } document.body.classList.remove('peleando', 'despidiendo'); limpiarEfectos();
    const s = D.s; s.carta = escribir(s, D.causa); delete s.adios;
    if (D.causa === 'viaje') { window.recordar?.(s); const d = datosDe(s); Juego.liberar(); cambiar(); return mostrarCarta(d); }
    bolsa.herencia = { id: s.id, de: nombreDe(s), st: Juego.STATS.map(k => s[k] || 5), lab: s.lab || null, gato: s.gato || null, riv: Rivales.legado(s) }; guardarBolsa(); window.recordar?.(s); window.anotarDiario?.(s.id, 'Se despidió, dejó una carta y se volvió fantasma.'); Juego.guardar(); cambiar(); mostrarCarta(datosDe(s));
  }
  window.cuadroAdios = () => {
    const D = despide, d = t - D.t0, dt = Math.min(0.05, t - (D.antes ?? t)), una = (k, c, f) => { if (d > c && !D.hecho[k]) { D.hecho[k] = 1; f(); } }, dice = x => $('info').textContent = x; D.antes = t; moverChispas(dt);
    D.velo.material.uniforms.uK.value = suave(d / 1.8) * (D.causa === 'viaje' ? 1 : 1 - 0.35 * suave((d - 11.5) / 1.5)); D.luces.material.uniforms.uK.value = suave((d - 1) / 2);
    const m = D.vivo, g = m.grupo, boca = k => { for (const b in m.boca) m.boca[b].visible = b === k; };
    if (D.causa === 'viaje') {
      const va = Math.max(0, d - 4.4), z = -va * 1.5, giro = d < 4 ? Math.sin(d * 2) * 0.1 : d < 4.4 ? Math.PI * suave((d - 4) / 0.4) : Math.PI, mira = va > 1.6 && va < 2.9 ? Math.PI * 0.75 * (suave((va - 1.6) / 0.3) - suave((va - 2.6) / 0.3)) : 0;
      andarFuera(m, D.e, Math.sin(va * 0.5) * 0.4, z, d * 8, va > 0 && !mira ? 1 : 0, giro - mira); if (d < 3.6 || mira) { const b = m.brazos.at(-1); if (b) b.g.rotation.z = b.base + b.ph * (1.9 + Math.sin(d * 11) * 0.35); }
      una('a', 0.8, () => { dice(D.dichos[0]); voz(D.e, 'curioso'); }); una('b', 3, () => { dice(D.dichos[1]); voz(D.e, 'feliz'); }); una('c', 6, () => { dice(D.dichos[2]); voz(D.e, 'euforia', 0.5); }); una('z', 8.6, () => { D.saltar = 1; });
      // el fantasma no camina: sube girando despacito
      if (D.luz) { g.position.set(Math.sin(d * 1.3) * 0.25, 0.1 + va * va * 0.16 + Math.sin(t * 2) * 0.06, -va * 0.35); g.rotation.set(0, d < 4.4 ? Math.sin(d) * 0.2 : va * 1.1, Math.sin(d * 1.2) * 0.06); }
      g.visible = d < 8.6;
    } else {
      const fin = suave((d - 8) / 1.2), resp = Math.sin(t * 1.5) * 0.02, sienta = suave((d - 0.6) / 1.2), A = D.alma, b = g.userData.b ??= g.scale.clone();
      g.position.set(0, -0.12 * sienta, 0); g.rotation.set(0.05 * sienta, Math.sin(d * 0.5) * 0.12 * (1 - fin), 0.06 * sienta); g.scale.set(b.x * (1 + 0.06 * sienta), b.y * (1 - 0.08 * sienta + resp), b.z * (1 + 0.06 * sienta)); if (m.testa) m.testa.rotation.x = 0.08 + 0.22 * fin;
      m.ojos.forEach(o => o.scale.y = Math.max(0.1, (0.72 - 0.62 * suave((d - 7.4) / 1.4)) * (d % 3.6 < 0.2 ? 0.2 : 1))); boca(d < 5 ? 'flat' : 'smile');
      D.dichos.slice(0, 3).forEach((x, i) => una('l' + i, 1.4 + i * 2.3, () => { dice(x); voz(D.e, ['sueno', 'mimo', 'mimo'][i], 0.6); })); una('v', 8.2, () => { dice('…'); voz(D.e, 'dormido'); });
      una('n', 9.6, () => { [392, 523, 659, 784, 1047].forEach((f, i) => nota(f, f, 0.5, i * 0.16, 'sine')); explotar(0, 0.9, 0.4, ['#fff3c0', '#ffffff', '#ffd76a'], 26, 1.5); destello(); });
      const sale = suave((d - 9.8) / 2); g.visible = d < 9.9; A.grupo.visible = d >= 9.8; const a = A.grupo; a.position.set(Math.sin(d * 1.1) * 0.15 * sale, -0.1 + sale * 0.75 + Math.sin(t * 2) * 0.07 * sale, 0); a.rotation.set(0, (1 - sale) * 6.28 + Math.sin(d) * 0.2, Math.sin(d * 1.4) * 0.08); A.ojos.forEach(o => o.scale.y = d < 11.4 ? 0.1 + 0.9 * suave((d - 10.8) / 0.4) : t % 3 < 0.12 ? 0.1 : 1.1); for (const k in A.boca) A.boca[k].visible = k === (d < 12.6 ? 'open' : 'smile');
      una('e', 11.4, () => { dice(D.dichos[3]); voz(D.s, 'curioso'); }); una('f', 13, () => { dice(D.dichos[4]); voz(D.s, 'euforia'); }); una('z', 15.4, () => { D.saltar = 1; });
    }
    if (D.saltar) acabar();
  };
  addEventListener('click', e => { if (despide && caja.contains(e.target)) { e.stopImmediatePropagation(); if (t - despide.t0 > 1.2) despide.saltar = 1; } }, true);

  // ---------- Lo que hereda el siguiente ----------
  const eventoAntes = window.evento;
  window.evento = (nombre, ...x) => {
    eventoAntes?.(nombre, ...x); const h = bolsa.herencia, s = Juego.s; if (nombre !== 'huevo' || !h || !s.nacida || s.muerta) return;
    delete bolsa.herencia; guardarBolsa(); s.abuelo = String(h.de).slice(0, 40);
    Juego.STATS.forEach((k, i) => { const v = Number(h.st?.[i]) || 5; s[k] = Math.min(99, (s[k] || 5) + Math.max(1, Math.min(6, Math.round((v - 5) * 0.25)))); });
    for (const k of ['lab', 'gato']) if (h[k]?.w && !s[k]) s[k] = { w: h[k].w.map(v => +(v * 0.4).toFixed(4)), n: Math.floor(h[k].n * 0.3) };
    const pleito = Rivales.heredar(s, h.riv, s.abuelo);
    Juego.guardar(); setTimeout(() => { window.anotarDiario?.(s.id, `${s.abuelo} le dejó fuerza y lo que aprendió.${pleito}`.slice(0, 90)); if (!ocupado()) { decir(`${s.abuelo} le dejó un poco de su fuerza y de lo que aprendió.${pleito}`); avisoHasta = Date.now() + 7000; lcd(); corazones(4); } }, 3500);
  };

  // ---------- Los fantasmas se quedan cuidando ----------
  let guarda = null; const quitarGuarda = () => { if (guarda) { soltar(guarda.m.grupo); guarda = null; } };
  function cuadro(ya) {
    const s = Juego.s;
    if (s.nacida && s.muerta && s.adios && c && !ocupado() && !window.asomado?.() && $('panel').hidden && hoja.hidden) empezar(CAUSAS.includes(s.adios) ? s.adios : 'vejez');
    const f = !ocupado() && s.nacida && !s.muerta && !window.asomado?.() && ($('lcd').dataset.hora === 'noche' || diaDeMuertos() || Juego.todas.some(e => Espectros.nivel(e) >= 3)) && Juego.todas.filter(e => e.muerta && !e.adios).sort((a, b) => (b.esp || 0) - (a.esp || 0))[0];
    if (!f) return quitarGuarda(); const nv = Espectros.nivel(f); if (guarda?.id !== f.id || guarda.nv !== nv) { quitarGuarda(); const m = Criaturas.crear(f.semilla, f.tipo, f.genes); vestir(m, f); m.grupo.scale.multiplyScalar(0.62); escena.add(m.grupo); guarda = { id: f.id, nv, m, t0: ya }; }
    const k = ((ya - guarda.t0) % 34) / 34, g = guarda.m.grupo, x = -3.6 + 7.2 * k; g.position.set(x, 1.45 + Math.sin(ya * 1.4) * 0.14, -1.9); g.rotation.set(0, 0.9 - 1.8 * suave((k - 0.35) / 0.3), Math.sin(ya * 1.1) * 0.08); guarda.m.ojos.forEach(o => o.scale.y = ya % 3.7 < 0.14 ? 0.1 : 1); // pasea por atrás y te voltea a ver
  }

  // botones para releerla
  const releer = Object.assign(document.createElement('button'), { id: 'leercarta', textContent: 'Leer su carta', hidden: true }); $('datos').after(releer); releer.onclick = () => mostrarCarta(datosDe(Juego.s));
  const lcdAntes = lcd; lcd = () => { lcdAntes(); releer.hidden = !limpia(Juego.s.carta).length; };
  // liberar: también se despide
  function liberar() { empezar('viaje'); }
  return { cuadro, mostrarCarta, escribir, empezar, liberar, datosDe };
})();
