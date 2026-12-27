// El ridículo: accesorios que nadie quiere traer puestos, y los favores: el que pierde los trae 24 horas.
const Ridiculo = (() => {
  const PI = Math.PI, DIA = 864e5, alguno = l => l[Math.floor(Math.random() * l.length)];
  const vive = (m, f) => { m.frustumCulled = false; m.onBeforeRender = () => f(Brillos.uT.value); };
  const grupo = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
  // el dibujo del letrero: a crayón, como lo haría un niño
  let dibujo = null;
  function popo() {
    if (dibujo) return dibujo; const l = document.createElement('canvas'); l.width = 128; l.height = 144; const x = l.getContext('2d');
    x.fillStyle = '#fffdf2'; x.fillRect(0, 0, 128, 144); x.strokeStyle = '#bcd6ee'; x.lineWidth = 1.5; for (let y = 20; y < 144; y += 14) { x.beginPath(); x.moveTo(0, y); x.lineTo(128, y); x.stroke(); }
    x.lineJoin = x.lineCap = 'round'; x.strokeStyle = '#4a2a12'; x.lineWidth = 6; x.fillStyle = '#9a5f2c';
    for (const [cx, cy, rx, ry] of [[64, 106, 45, 19], [65, 82, 33, 17], [63, 61, 21, 14]]) { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill(); x.stroke(); }
    x.beginPath(); x.moveTo(48, 54); x.quadraticCurveTo(60, 44, 58, 28); x.quadraticCurveTo(80, 36, 78, 55); x.closePath(); x.fill(); x.stroke(); x.fillRect(50, 53, 27, 8);
    x.strokeStyle = '#c48a4e'; x.lineWidth = 4; for (const [a, b, c] of [[30, 100, 46], [42, 76, 54]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(c, b - 4); x.stroke(); }
    for (const e of [52, 78]) { x.fillStyle = '#ffffff'; x.beginPath(); x.arc(e, 84, 9, 0, 7); x.fill(); x.fillStyle = '#1b1030'; x.beginPath(); x.arc(e + 1, 86, 5, 0, 7); x.fill(); }
    x.strokeStyle = '#1b1030'; x.lineWidth = 5; x.beginPath(); x.arc(65, 98, 13, 0.25, PI - 0.25); x.stroke();
    x.strokeStyle = '#5fa046'; x.lineWidth = 4; for (const [a, s] of [[20, 1], [108, -1]]) { x.beginPath(); x.moveTo(a, 58); x.quadraticCurveTo(a - 9 * s, 48, a, 40); x.quadraticCurveTo(a + 9 * s, 32, a, 22); x.stroke(); }
    x.fillStyle = '#c8283c'; for (const [a, b] of [[34, 34], [96, 14]]) { x.beginPath(); x.arc(a, b, 3.5, 0, 7); x.fill(); }
    dibujo = new THREE.CanvasTexture(l); dibujo.colorSpace = THREE.SRGBColorSpace; return dibujo;
  }
  const PONER = {
    tubos: o => Pelucas.poner('tubos', o),
    burro({ g, k, top, part, toon, G }) {
      part(g, new THREE.TorusGeometry(0.4 * k, 0.045, 6, 18), toon('#c8283c'), { p: [0, top - 0.1 * k, 0], r: [PI / 2, 0, 0], o: 0 });
      for (let i = 0; i < 5; i++) part(g, G.sph, toon('#4f4653'), { p: [Math.sin(i * 2.4) * 0.05, top + 0.05 + (i % 2) * 0.05, 0.14 - i * 0.07], s: [0.07 * k, 0.13 * k, 0.06 * k], r: [0.5, 0, Math.sin(i * 3) * 0.4], o: 0.02 });
      for (const s of [-1, 1]) {
        const q = grupo(g, s * 0.26 * k, top - 0.03, 0), base = s * -0.62; q.rotation.z = base;
        const o = part(q, G.sph, toon('#8d8494'), { p: [0, 0.36 * k, 0], s: [0.175 * k, 0.4 * k, 0.1 * k], o: 0.035 }); part(q, G.sph, toon('#e7d3c4'), { p: [0, 0.33 * k, 0.07 * k], s: [0.1 * k, 0.28 * k, 0.05 * k], o: 0 });
        const punta = grupo(q, 0, 0.68 * k, 0); part(punta, G.sph, toon('#4f4653'), { p: [s > 0 ? 0.09 * k : 0, s > 0 ? -0.02 : 0.05 * k, 0], s: s > 0 ? [0.17 * k, 0.09 * k, 0.08 * k] : [0.09 * k, 0.13 * k, 0.07 * k], r: [0, 0, s > 0 ? -0.6 : 0], o: 0.03 }); // una va doblada
        vive(o, t => { const e = (t * 0.55 + (s > 0 ? 0.37 : 0)) % 1; q.rotation.z = base + Math.sin(t * 1.7 + s) * 0.05 + (e < 0.09 ? Math.sin(e / 0.09 * PI * 3) * 0.28 * s : 0); punta.rotation.z = Math.sin(t * 2.3 + s) * 0.12; });
      }
    },
    letrero({ g, f, part, toon, G }) {
      const an = Math.max(0.95, f.W * 1.75), al = an * 1.13, q = grupo(g, 0, f.cy - f.H * 0.05, -f.D - 0.1); q.rotation.x = 0.1;
      part(q, G.box, toon('#efe6cf'), { s: [an, al, 0.035], o: 0.03 }); const h = new THREE.Mesh(new THREE.PlaneGeometry(an * 0.95, al * 0.95), new THREE.MeshBasicMaterial({ map: popo() })); h.rotation.y = PI; h.position.z = -0.05; q.add(h);
      for (const s of [-1, 1]) part(q, G.box, toon('#8fd3ff'), { p: [s * an * 0.42, al * 0.47, -0.05], s: [0.24, 0.1, 0.02], r: [0, 0, s * 0.7], o: 0 });
      vive(h, t => { q.rotation.z = Math.sin(t * 1.8) * 0.045; });
    },
    calzon({ g, k, top, part, toon, G }) {
      part(g, G.sph, toon('#ffffff'), { p: [0, top - 0.02, 0], s: [0.54 * k, 0.33 * k, 0.52 * k], o: 0.035 }); const e = part(g, new THREE.TorusGeometry(0.53 * k, 0.05, 6, 22), toon('#e8325f'), { p: [0, top - 0.06, 0], r: [PI / 2, 0, 0], o: 0 });
      for (const s of [-1, 1]) { part(g, new THREE.TorusGeometry(0.19 * k, 0.04, 6, 16), toon('#e8325f'), { p: [s * 0.39 * k, top + 0.17 * k, 0.04], r: [0, PI / 2 - s * 0.05, 0], o: 0 }).rotation.z = 0; part(g, G.sph, toon('#3a2c4a'), { p: [s * 0.37 * k, top + 0.17 * k, 0.04], s: [0.05 * k, 0.17 * k, 0.17 * k], r: [0, 0, s * 0.5], o: 0 }); }
      for (const [a, y] of [[0, 0.13], [-0.5, 0.05], [0.5, 0.05], [2.6, 0.12], [3.6, 0.1]]) { const c = grupo(g, Math.sin(a) * 0.47 * k, top + y * k, Math.cos(a) * 0.46 * k); c.rotation.y = a; for (const s of [-1, 1]) part(c, G.sph, toon('#ff4d7d'), { p: [s * 0.035, 0.02, 0.02], s: [0.048, 0.045, 0.02], o: 0 }); part(c, new THREE.ConeGeometry(0.075, 0.1, 6), toon('#ff4d7d'), { p: [0, -0.04, 0.02], s: [1, 1, 0.3], r: [PI, 0, 0], o: 0 }); }
      part(g, G.sph, toon('#e8325f'), { p: [0.035, top - 0.07, 0.56 * k], s: [0.075, 0.045, 0.03], r: [0, 0, 0.5], o: 0 }); part(g, G.sph, toon('#e8325f'), { p: [-0.035, top - 0.07, 0.56 * k], s: [0.075, 0.045, 0.03], r: [0, 0, -0.5], o: 0 });
    },
    cono({ g, f, part, toon }) { // el de la vergüenza, como el de los perritos
      const r = Math.max(f.W, f.D) + 0.1, y0 = f.cy - f.H * 0.72, h = f.H * 1.25, c = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.75, r * 0.98, h, 22, 1, true), new THREE.MeshBasicMaterial({ color: '#e4f3ff', transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false }));
      c.position.y = y0 + h / 2; c.renderOrder = 4; g.add(c);
      const orilla = part(g, new THREE.TorusGeometry(r * 1.75, 0.035, 6, 26), toon('#ffffff'), { p: [0, y0 + h, 0], r: [PI / 2, 0, 0], o: 0 }); part(g, new THREE.TorusGeometry(r * 0.99, 0.06, 6, 22), toon('#3d7bff'), { p: [0, y0, 0], r: [PI / 2, 0, 0], o: 0 });
      vive(orilla, t => { g.rotation.z = Math.sin(t * 1.5) * 0.035; });
    },
    payaso({ g, f, k, top, part, toon, G, ojos, testa }) {
      const C = ['#ff4d5e', '#ffb52e', '#ffe14d', '#5fd068', '#4da3ff', '#b06bff'];
      for (let i = 0; i < 13; i++) { const a = -2.1 + i * 0.35, y = top - 0.16 - Math.abs(a) * 0.14; part(g, G.sph, toon(C[i % 6]), { p: [Math.sin(a) * (f.W * 0.92 + 0.04), y + 0.2 * Math.cos(a), -0.12 - Math.cos(a) * 0.05], s: [0.2 * k, 0.2 * k, 0.2 * k], o: 0.03 }); }
      for (let i = 0; i < 5; i++) part(g, G.sph, toon(C[(i + 2) % 6]), { p: [(i - 2) * 0.2 * k, top + 0.1 * k - Math.abs(i - 2) * 0.06, -0.04], s: [0.19 * k, 0.18 * k, 0.19 * k], o: 0.03 });
      if (!ojos.length) return; const a = ojos[0], b = ojos[1] || a, r = a.userData.r, y = a.position.y - r * (ojos[1] ? 1 : 1.75) + (testa ? testa.position.y : 0), n = part(g, G.sph, toon('#ff2d3f'), { p: [(a.position.x + b.position.x) / 2, y, a.position.z + r * 1.15], s: [r * 0.8, r * 0.8, r * 0.8], o: 0.03 });
      vive(n, t => { const e = t % 5; const z = e < 0.5 ? 1 + Math.sin(e * 25) * 0.18 : 1; n.scale.set(r * 0.8 * z, r * 0.8 / z, r * 0.8 * z); });
    }
  };
  const IDS = Object.keys(PONER), es = id => IDS.includes(id), nombre = id => ARTICULOS.find(a => a[0] === id)?.[1] || '';

  // --- Castigos: e.cast = { a: accesorio, h: hasta cuándo, de: quién lo puso } ---
  const activo = e => { const c = e?.cast; return c && es(c.a) && c.h > Date.now() && c.h < Date.now() + 2 * DIA ? c : null; };
  const trae = e => activo(e)?.a || e.acc;
  const falta = e => { const m = Math.max(1, Math.ceil((activo(e).h - Date.now()) / 6e4)); return m < 60 ? `${m} min` : `${Math.round(m / 60)} h`; };
  function castigar(e, a, de) {
    e.cast = { a: es(a) ? a : alguno(IDS), h: Date.now() + DIA, de: String(de || '').slice(0, 40) }; window.anotarDiario?.(e.id, `Perdió un favor contra ${e.cast.de}. Un día entero con: ${nombre(e.cast.a)}.`.slice(0, 90));
    window.Chismes?.anotar('castigo', e, e.cast.de, nombre(e.cast.a).toLowerCase()); Juego.guardar(); armar();
    return `A traer 24 horas: ${nombre(e.cast.a)}.`;
  }
  const no = e => { const c = activo(e); if (!c) return false; decir(`Está cumpliendo su castigo. Le faltan ${falta(e)}.`); sonar('no'); lcd(); return true; };
  function revisar() {
    for (const e of [...Juego.todas, ...Juego.caja]) {
      if (!e.cast || activo(e)) continue; const de = e.cast.de; delete e.cast; if (!e.muerta) Secretas.suma(e, 'c'); window.anotarDiario?.(e.id, `Cumplió su castigo${de ? ` contra ${de}` : ''}. ¡Libre al fin!`); Juego.guardar();
      if (e === Juego.s) { armar(); if (!ocupado() && !e.durmiendo) { hacerGesto('festejo'); corazones(5); decirVoz('¡libre al fin!', true, 'euforia'); } }
    }
  }
  setInterval(revisar, 2000);
  // en casa: se voltea a ver qué trae pegado en la espalda, y de vez en cuando se queja
  let queja = 0;
  function cuadro(c, s) {
    if (!c || !s.nacida || ocupado() || s.durmiendo || accion || paseo.brio > 0.2) return;
    if (trae(s) === 'letrero') { const k = t % 13, u = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }; if (k > 7) c.grupo.rotation.y += PI * u((k - 7) / 0.7) + Math.sin(k * 5) * 0.12 * u((k - 7.7) * 3) * u((11.6 - k) * 3) + PI * u((k - 11.8) / 0.8); }
    if (!queja) queja = t + 6; const a = activo(s);
    if (a && t > queja && $('panel').hidden) { queja = t + 45 + Math.random() * 30; decirVoz(alguno({ burro: ['hiaaa… digo, hola', 'no me jales la oreja'], letrero: ['¿qué traigo atrás?', '¿por qué se ríen?'], calzon: ['no es mío, eh', 'mínimo está limpio…'], cono: ['no alcanzo a rascarme', 'oigo el mar aquí'], payaso: ['honk honk…', 'no le veo la gracia'], tubos: ['ya casi estoy, cinco minutos', '¡se me zafó un tubo!'] }[a.a].concat(['no me veas…', `me faltan ${falta(s)}…`, `${a.de || 'ese'} me las paga`])), true, 'decepcion'); }
  }

  // --- Un favor en un solo teléfono: en el arcade, el que pierda hace el ridículo ---
  window.addEventListener('load', () => {
    const f = Object.assign(document.createElement('div'), { className: 'fila' }), s = Object.assign(document.createElement('select'), { id: 'ridarcade', ariaLabel: 'Qué pasa si pierdes' });
    s.append(new Option('Sin castigo', ''), new Option('Con castigo', 'si')); f.append(s); $('aya').parentElement.before(f);
  });
  function local(mio, rival) { // devuelve qué hacer al terminar la pelea
    if ($('ridarcade')?.value !== 'si') return null;
    return gane => {
      const real = x => [...Juego.todas, ...Juego.caja].find(e => e.id === x.id), pierde = gane ? rival : mio, otro = gane ? mio : rival, e = !pierde.salvaje && real(pierde);
      if (e) return `${gane ? nombreDe(e) + ': a' : 'A'}${castigar(e, null, nombreDe(otro)).slice(1)}`;
      bolsa.monedas += 10; guardarBolsa(); return '+10 por arriesgarte.';
    };
  }
  return { poner: (id, o) => PONER[id](o), es, IDS, nombre, activo, trae, falta, castigar, no, cuadro, local, revisar };
})();
