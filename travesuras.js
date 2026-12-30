// Travesuras: alguien te deja una broma en casa y hay que averiguar quién fue.
// bolsa.broma = { k: cuál, de: quién, at: desde cuándo se ve }
const Travesuras = (() => {
  const PI = Math.PI, alguno = l => l[Math.floor(Math.random() * l.length)], { G, Pila } = Mundo, asoma = new URLSearchParams(location.search).get('broma'); // ?broma=calcetin para verla
  const NOTAS = ['Aquí estuve', 'Debes 1 galleta', 'Mira atrás', 'Vale 1 abrazo', 'Hueles a queso', 'Yo volveré', 'Eres tú, eh'];
  const BROMAS = { // [qué fue, qué dice tu Mono si le da risa, si se enoja]
    calcetin: ['dejó colgada su ropa sucia', 'jajaja, ¡huele a queso!', '¡guácala! ¿de quién es?'], lodo: ['entró con las patas llenas de lodo', 'jajaja, ¡yo también quiero!', '¡acababan de limpiar!'], nota: ['dejó una nota', 'jajaja, ¡qué menso!', '¿eso soy yo?'],
    garabato: ['te pintó la cara', 'jajaja, ¡me veo guapo!', '¡me rayaron la cara!'], papel: ['aventó papel de baño por todos lados', 'jajaja, ¡es fiesta!', '¿y ahora con qué me limpio?'], cojin: ['puso un cojín de pedos', 'jajajaja, ¡otra vez!', '¡yo no fui!']
  };
  const g = new THREE.Group(); g.visible = false; escena.add(g); let puesto = '', cojin = null, cara = null, caraDe = null, ruido = 0, asomada = !!BROMAS[asoma];
  const malla = (P, p = g) => { const m = Criaturas.toon('#ffffff'); m.vertexColors = true; const o = new THREE.Mesh(P.geo(), m); p.add(o); return o; }, pila = () => { const P = new Pila(); P.base = [0, 0]; return P; };
  const vive = (m, f) => { m.frustumCulled = false; m.onBeforeRender = () => f(t); return m; }, gr = (p, x = 0, y = 0, z = 0) => { const q = new THREE.Group(); q.position.set(x, y, z); p.add(q); return q; };
  const cuerda = (p, pts, c) => p.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts.map(q => new THREE.Vector3(...q))), new THREE.LineBasicMaterial({ color: c })));
  const pedo = (e = 0) => { for (let i = 0; i < 6; i++) nota(150 - i * 13 + Math.random() * 20, 85 - i * 5, 0.075, e + i * 0.06, 'sawtooth'); };
  const suNota = de => [...de].reduce((a, c) => a + c.charCodeAt(0), 0) % NOTAS.length;
  function dibujoNota(de) {
    const l = document.createElement('canvas'); l.width = 192; l.height = 192; const x = l.getContext('2d'); x.fillStyle = '#fff27a'; x.fillRect(0, 0, 192, 192); x.fillStyle = '#ffe14d'; x.fillRect(0, 0, 192, 26); x.lineCap = x.lineJoin = 'round';
    x.strokeStyle = '#7a3fb0'; x.lineWidth = 6; x.beginPath(); x.ellipse(96, 76, 40, 34, 0.05, 0, 7); x.stroke(); for (const s of [-1, 1]) { x.beginPath(); x.moveTo(96 + s * 30, 58); x.lineTo(96 + s * 40, 34); x.lineTo(96 + s * 14, 50); x.stroke(); } // tu Mono, según él
    x.fillStyle = '#7a3fb0'; x.beginPath(); x.arc(80, 76, 5, 0, 7); x.fill(); x.beginPath(); x.moveTo(106, 70); x.lineTo(118, 82); x.moveTo(118, 70); x.lineTo(106, 82); x.stroke(); x.beginPath(); x.moveTo(78, 96); x.quadraticCurveTo(96, 108, 116, 94); x.stroke(); x.strokeStyle = x.fillStyle = '#ff4d7d'; x.beginPath(); x.ellipse(103, 108, 8, 11, 0, 0, 7); x.fill();
    x.fillStyle = '#3a2470'; x.textAlign = 'center'; let n = 19; x.font = `${n}px 'Press Start 2P', monospace`; const f = Idioma.t(NOTAS[suNota(de)]).split(' '), r = ['']; for (const w of f) { const j = `${r.at(-1)} ${w}`.trim(); if (x.measureText(j).width > 172 && r.at(-1)) r.push(w); else r[r.length - 1] = j; } r.forEach((q, i) => x.fillText(q, 96, 136 + i * 24));
    const T = new THREE.CanvasTexture(l); T.colorSpace = THREE.SRGBColorSpace; return T;
  }
  const ARMA = {
    calcetin() {
      const y = x => 2.3 - 0.16 * (1 - (x / 1.9) ** 2); cuerda(g, Array.from({ length: 15 }, (_, i) => { const x = -1.9 + i * 0.27; return [x, y(x), -0.75]; }), '#f3ead2');
      [[-0.95, '#ffffff', '#e2384d'], [-0.5, '#ffffff', '#e2384d'], [0.62, '#6fc3ff', '#ffd23f']].forEach(([x, a, b], i) => { const q = gr(g, x, y(x), -0.75), P = pila(); for (let k = 0; k < 5; k++) P.pon(G.tubo, k % 2 ? b : a, [0, -0.1 - k * 0.1, 0], [0.1, 0.105, 0.075]); P.pon(G.bola, a, [0.05, -0.56, 0], [0.14, 0.095, 0.085]); P.pon(G.bola, b, [0.17, -0.57, 0], [0.09, 0.08, 0.08]); if (i !== 2) P.pon(G.hoja, '#5a4632', [0.2, -0.53, 0.07], [0.045, 0.03, 0.02]); P.pon(G.caja, '#d9a05a', [0, 0, 0.05], [0.05, 0.14, 0.05]); const m = malla(P, q); vive(m, t => { q.rotation.z = Math.sin(t * 1.7 + i) * 0.14; }); });
      for (let i = 0; i < 5; i++) { const pts = []; for (let k = 0; k < 9; k++) pts.push(new THREE.Vector3(Math.sin(k * 0.95) * 0.04, k * 0.045, 0)); const o = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#7fbf3f', transparent: true })); g.add(o); vive(o, t => { const k = (t * 0.4 + i * 0.2) % 1; o.position.set(-1 + i * 0.16, 1.75 + k * 0.42, -0.6); o.material.opacity = Math.sin(k * PI) * 0.9; }); } // peste
    },
    lodo() {
      const P = pila(); for (let i = 0; i < 13; i++) { const k = i / 12, x = -2.3 + k * 4.4, z = 1.0 - Math.sin(k * PI) * 0.5, a = Math.atan2(4.4, -Math.cos(k * PI) * 2.35) , s = i % 2 ? 1 : -1, cx = x + Math.cos(a) * s * 0.1, cz = z - Math.sin(a) * s * 0.1, en = (u, v) => [cx + Math.cos(a) * u + Math.sin(a) * v, 0.016 + i * 0.0006, cz - Math.sin(a) * u + Math.cos(a) * v]; P.pon(G.disco, i % 3 ? '#6b4526' : '#5a3a20', en(0, 0), [0.14, 0.006, 0.17], [0, a, 0]); for (let q = -1; q < 2; q++) P.pon(G.disco, '#6b4526', en(q * 0.105, 0.21 - Math.abs(q) * 0.04), [0.055, 0.006, 0.065], [0, a, 0]); if (i % 3 === 1) P.pon(G.disco, '#7a5230', en(0.24, -0.1), [0.05, 0.005, 0.04]); }
      P.pon(G.disco, '#5a3a20', [2.15, 0.02, 0.95], [0.36, 0.01, 0.22]); P.pon(G.disco, '#7a5230', [2.1, 0.028, 0.93], [0.2, 0.01, 0.11]); malla(P);
    },
    nota(de) {
      const q = gr(g, -0.98, 1.95, 1.0), h = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.86, 1, 5), new THREE.MeshBasicMaterial({ map: dibujoNota(de), side: THREE.DoubleSide })), a = h.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const v = 0.43 - a.getY(i); a.setZ(i, v * v * 0.22); } q.add(h); const c = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.12), new THREE.MeshBasicMaterial({ color: '#bfe6ff', transparent: true, opacity: 0.75 })); c.position.set(0, 0.43, 0.02); c.rotation.z = 0.12; q.add(c); q.rotation.z = 0.09; vive(h, t => { h.rotation.x = Math.sin(t * 1.6) * 0.05; });
    },
    papel() {
      const M = new THREE.MeshBasicMaterial({ color: '#fdfdf6', side: THREE.DoubleSide }), S = new THREE.MeshBasicMaterial({ color: '#d8dce8', side: THREE.DoubleSide });
      [[-1.75, 1.5, -0.6], [-0.95, 1.0, -1.1], [0.15, 0.75, -1.2], [0.95, 1.25, -0.5], [1.85, 1.7, -0.3], [-1.3, 0.7, 0.8]].forEach(([x, l, z], i) => { const ge = new THREE.PlaneGeometry(0.2, l, 1, 12), m = new THREE.Mesh(ge, i % 2 ? M : S), a = ge.attributes.position, b = a.array.slice(); m.position.set(x, 2.75 - l / 2, z); g.add(m); vive(m, t => { for (let k = 0; k < a.count; k++) { const v = (l / 2 - b[k * 3 + 1]) / l; a.setXYZ(k, b[k * 3] + Math.sin(t * 1.5 + v * 5 + i) * 0.13 * v, b[k * 3 + 1], Math.cos(t * 1.2 + v * 6 + i) * 0.13 * v); } a.needsUpdate = true; }); });
      const P = pila(); P.pon(G.tubo, '#fdfdf6', [-0.95, 0.14, 0.7], [0.15, 0.24, 0.15], [PI / 2, 0, 0.5]); P.pon(G.tubo, '#c9a063', [-0.95, 0.14, 0.7], [0.055, 0.25, 0.055], [PI / 2, 0, 0.5]); for (let i = 0; i < 7; i++) P.pon(G.caja, i % 2 ? '#fdfdf6' : '#e2e6f0', [-0.65 + i * 0.18, 0.02 + (i % 2) * 0.012, 0.8 + Math.sin(i) * 0.05], [0.19, 0.012, 0.2], [0, Math.sin(i) * 0.15, 0]); malla(P);
    },
    cojin() { cojin = gr(g, -0.8, 0, 0.8); const P = pila(); P.pon(G.bola, '#e2384d', [0, 0.11, 0], [0.3, 0.115, 0.27]); P.pon(G.bola, '#ff6f7f', [-0.06, 0.17, 0.02], [0.17, 0.06, 0.14]); P.pon(G.caja, '#c22a3e', [0.36, 0.1, 0], [0.18, 0.05, 0.13]); P.pon(G.caja, '#a82034', [0.46, 0.1, 0], [0.05, 0.065, 0.17]); const m = malla(P, cojin); cojin.userData.f = -9; vive(m, t => { const d = t - cojin.userData.f, k = d < 0.5 ? Math.sin(d / 0.5 * PI) : 0; cojin.scale.set(1 + k * 0.25, 1 - k * 0.6 + (d < 0.5 ? Math.sin(d * 80) * 0.06 : 0), 1 + k * 0.25); }); },
    garabato() {} // va pegado a la cara
  };
  // bigotes y lentes de plumón, en la cara que sea
  function rayar(m) {
    const q = [], M = new THREE.MeshBasicMaterial({ color: '#1c1230' }), o = m.ojos; if (!o.length) return q; const a = o[0], b = o[1] || a, r = a.userData.r || 0.15, padre = a.parent, mete = x => { padre.add(x); q.push(x); return x; }, x0 = (a.position.x + b.position.x) / 2, z = a.position.z + r * 0.85, y = a.position.y;
    const aro = mete(new THREE.Mesh(new THREE.TorusGeometry(r * 1.45, r * 0.11, 5, 16), M)); aro.position.set(b.position.x, y, z - r * 0.3); if (b !== a) { const v = Math.abs(b.position.x - a.position.x), p = mete(new THREE.Mesh(new THREE.TorusGeometry(r * 1.45, r * 0.11, 5, 16), M)); p.position.set(a.position.x, y, z - r * 0.3); const n = mete(new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.03, v - r * 2.8), r * 0.13, r * 0.1), M)); n.position.set(x0, y, z - r * 0.2); }
    for (const s of [-1, 1]) { const c = mete(new THREE.Mesh(new THREE.TorusGeometry(r * 0.7, r * 0.17, 5, 12, PI * 1.15), M)); c.position.set(x0 + s * r * 0.95, y - r * 1.6, z + r * 0.12); c.rotation.z = s > 0 ? PI * 0.98 : PI * 0.87; const e = mete(new THREE.Mesh(new THREE.TorusGeometry(r * 0.2, r * 0.1, 5, 10, PI * 1.6), M)); e.position.set(x0 + s * r * 1.75, y - r * 1.38, z); }
    return q;
  }
  const despintar = () => { cara?.forEach(x => { x.removeFromParent(); x.geometry.dispose(); }); cara = caraDe = null; };
  function vaciar() { [...g.children].forEach(o => { g.remove(o); o.traverse(x => { x.geometry?.dispose(); x.material?.map?.dispose(); }); }); cojin = null; puesto = ''; despintar(); }

  const activa = () => asomada ? { k: asoma, de: 'Luku', at: 0 } : bolsa.broma && BROMAS[bolsa.broma.k] && Date.now() >= bolsa.broma.at ? bolsa.broma : null;
  function poner(de, minutos = 0, k) { if (bolsa.broma && BROMAS[bolsa.broma.k] || !de) return; const l = Object.keys(BROMAS).filter(x => x !== bolsa.bromaAntes); bolsa.broma = { k: k || alguno(l), de: String(de).slice(0, 40), at: Date.now() + minutos * 6e4 }; guardarBolsa(); }
  function descubrir() {
    const b = activa(); if (!b) return; const [que, risa, coraje] = BROMAS[b.k], s = Juego.s, rie = Math.random() < 0.6; asomada = false;
    if (b.k === 'cojin') { pedo(); if (cojin) cojin.userData.f = t; } else if (b.k === 'garabato' || b.k === 'lodo') nota(900, 1500, 0.18); else nota(300, 700, 0.12);
    const n = 5 + Math.floor(Math.random() * 5); if (b === bolsa.broma) { bolsa.monedas += n; bolsa.bromaAntes = b.k; delete bolsa.broma; guardarBolsa(); window.anotarDiario?.(s.id, `${b.de} ${b.k === 'garabato' ? 'le pintó la cara' : que}. ${rie ? 'Le dio risa.' : 'No le hizo gracia.'}`.slice(0, 90)); Chismes.anotar('broma', s, b.de); }
    explotar(b.k === 'garabato' ? c.grupo.position.x : 0, 1.3, 0.8, b.k === 'lodo' || b.k === 'garabato' ? ['#bfe6ff', '#ffffff'] : ['#ffd93d', '#ff5d8f', '#6ee7ff'], 22, 2.6);
    brindis(`¡Fue ${b.de}! ${que[0].toUpperCase() + que.slice(1)}. ${b.k === 'nota' ? `Dice: «${NOTAS[suNota(b.de)]}». ` : ''}Se le cayeron ${n} monedas.`); if (!s.muerta && !s.durmiendo) setTimeout(() => { hacerGesto(rie ? 'festejo' : 'berrinche'); decirVoz(Juego.fase(s) === 'bebé' ? '¡ji ji ji!' : rie ? risa : coraje, true, rie ? 'euforia' : 'enojo'); }, b.k === 'cojin' ? 700 : 250);
    setTimeout(vaciar, b.k === 'cojin' ? 650 : 0);
  }
  const boton = Object.assign(document.createElement('button'), { id: 'broma', textContent: '¿Quién fue?', hidden: true, onclick: descubrir }); $('lcd').append(boton);
  const eventoAntes = window.evento; window.evento = (n, ...x) => { eventoAntes?.(n, ...x); if (n === 'banar' && ['garabato', 'lodo'].includes(activa()?.k)) setTimeout(descubrir, 1800); }; // el baño también lo quita

  let antes = 0;
  function cuadro() {
    if (!ocupado()) moverChispas(Math.min(0.05, Math.max(0, t - antes))); antes = t; // en casa nadie las movía y se quedaban colgadas
    const s = Juego.s, b = !ocupado() && s.nacida && activa(); g.visible = !!b; boton.hidden = !b || !$('panel').hidden || !!window.asomado?.(); if (!b) { if (puesto && !activa()) vaciar(); return; }
    const k = b.k === 'garabato' && s.muerta ? 'nota' : b.k; if (puesto !== k) { vaciar(); ARMA[k](b.de); puesto = k; }
    if (k === 'garabato' && c && caraDe !== c) { despintar(); cara = rayar(c); caraDe = c; }
    if (k === 'cojin' && cojin && t > ruido && c && Math.abs(c.grupo.position.x + 0.6) < 0.35 && !s.muerta && paseo.brio > 0.1) { ruido = t + 7; cojin.userData.f = t; pedo(); setTimeout(() => decirVoz(Juego.fase(s) === 'bebé' ? '¡ooh!' : '¡yo no fui!', true, 'sorpresa'), 500); } // si lo pisa…
  }
  // al volver: a veces fue alguien de la casa
  function llegada(horas) { if (horas < 3 || Math.random() > 0.3) return; const s = Juego.s, l = Juego.todas.filter(e => e !== s && e.nacida && Juego.fase(e) !== 'bebé'); if (!l.length) return; const p = l.filter(e => Juego.perso(e) === 'jugueton' || e.muerta), e = alguno(p.length ? p : l); poner(nombreDe(e) + (e.muerta ? ' (sí, el fantasma)' : '')); }
  return { poner, cuadro, descubrir, llegada, activa, BROMAS };
})();
