// El tardígrado: cuerpo de gelatina, su huevo que se divide y la gotita en la que sale de paseo.
// Lo que pasa en casa (algas, microscopio, la lluvia) vive en gotita.js
const Tardi = (() => {
  const TAU = Math.PI * 2, es = e => e?.tipo === 'tardi';
  // casi incoloro, con un tintecito que depende de la semilla
  const TINTES = [['#6cc8ea', '#5fbf9a'], ['#93a4f2', '#7f8be0'], ['#f59ac4', '#d9719f'], ['#f2c169', '#d99a3c']];
  const genes = semilla => { const [c1, c2] = TINTES[(semilla >>> 7) % 4]; return { forma: 'tardi', c1, c2, c3: '#f2fdff', ojos: 2, tamOjo: 1, sepOjo: 1, estiloOjo: 'big', orejas: 'none', cuernos: 'none', cola: 'none', brazos: true, pies: true, antena: 'none', manchas: 'none', mejillas: false, alas: 'none', raro: null, m1: 'gomita', m2: 'gomita', m3: 'gomita' }; };

  const VERT = 'varying vec3 vN, vV; void main(){ vec4 p = modelViewMatrix*vec4(position, 1.0); vN = normalMatrix*normal; vV = -p.xyz; gl_Position = projectionMatrix*p; }';
  // gelatina: el centro casi no se ve y la orilla sí, en escalones para que siga siendo de caricatura
  const gelatina = (color, lleno = 0.2) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uColor: { value: new THREE.Color(color) }, uLleno: { value: lleno }, uOsc: { value: 0 } }, vertexShader: VERT,
    fragmentShader: `varying vec3 vN, vV; uniform vec3 uColor; uniform float uLleno, uOsc;
      void main(){ vec3 n = normalize(vN), v = normalize(vV); float f = 1.0 - abs(dot(n, v)), k = floor(f*5.0 + 0.5)/5.0, l = floor((0.5 + 0.5*dot(n, normalize(vec3(-0.45, 0.8, 0.5))))*4.0 + 0.5)/4.0;
        vec3 c = mix(uColor*0.62, mix(uColor, vec3(1.0), 0.45), l); float a = uLleno + k*0.5; float o = smoothstep(0.66, 0.78, f); c = mix(c, uColor*uColor*0.22, o); a = mix(a, 0.92, o);
        float b = step(0.965, dot(n, normalize(vec3(-0.35, 0.62, 0.7)))); c = mix(c, vec3(1.0), b); a = max(a, b*0.9); { float g = smoothstep(0.25, 0.85, f); c = mix(c, mix(uColor*0.35, mix(uColor, vec3(1.0), 0.45), g), uOsc); a = mix(a, 0.16 + 0.80*g, uOsc); } // a oscuras le brilla la orilla
        gl_FragColor = vec4(c, a);
        #include <colorspace_fragment>
      }` });
  const plana = g => { const x = g.index ? g.toNonIndexed() : g; x.computeVertexNormals(); return x; };
  const PERFIL = [[0, 0.05], [0.33, 0.12], [0.49, 0.29], [0.47, 0.42], [0.58, 0.58], [0.53, 0.75], [0.57, 0.92], [0.46, 1.07], [0.47, 1.22], [0.42, 1.42], [0.28, 1.6], [0, 1.68]];
  let G = null; const geos = () => G ??= {
    cuerpo: plana(new THREE.LatheGeometry(PERFIL.map(p => new THREE.Vector2(...p)), 11).scale(1, 1, 0.88)), bola: plana(new THREE.IcosahedronGeometry(1, 1)), pata: plana(new THREE.SphereGeometry(1, 7, 5)), gara: new THREE.ConeGeometry(1, 1, 4),
    panza: new THREE.LatheGeometry([[0, 0.24], [0.17, 0.3], [0.26, 0.46], [0.24, 0.62], [0.29, 0.78], [0.2, 0.96], [0.07, 1.04], [0.055, 1.16], [0, 1.18]].map(p => new THREE.Vector2(...p)), 9), aro: new THREE.TorusGeometry(1, 0.26, 5, 10) };
  const VACIA = '#efe0bd', LLENA = '#3f9a2c';

  // k: herramientas de criatura.js (part, toon, zde, F)
  function cuerpo(semilla, { part, toon, zde, F }) {
    const g = genes(semilla), q = geos(), inner = new THREE.Group(), piel = gelatina(g.c1, 0.34), dedo = gelatina(g.c1, 0.55), sin = { o: 0 };
    const col = { piel: g.c1, panza: g.c3, acento: g.c2, tardi: true }, cabeza = { cy: 1.3, W: 0.46, H: 0.38, D: 0.4, cuello: { W: 0.6, D: 0.54 }, hocico: [1.3, 0.6] };
    const piezas = { ojos: [], brazos: [], orejas: [], alas: [], antenas: [], cola: null, nino: [], adulto: [], crecen: [] };
    // lo de adentro, que se ve a través
    piezas.tripa = part(inner, q.panza, toon(VACIA), { s: [1, 1, 0.85], o: 0 }); piezas.tripa.userData.tripa = true;
    part(inner, q.bola, toon('#f0a98e'), { p: [0, 1.2, 0.16], s: [0.085, 0.085, 0.1], ...sin });
    for (let i = 0; i < 11; i++) { const a = i * 2.4 + semilla % 7, y = 0.36 + i * 0.07; part(inner, q.bola, toon(i % 3 ? '#ffffff' : g.c2), { p: [Math.sin(a) * 0.37, y, Math.cos(a) * 0.31], s: [0.035, 0.035, 0.035], ...sin }); }
    piezas.piel = part(inner, q.cuerpo, piel, sin); piezas.piel.userData.piel = 1; // la gelatina no es de caricatura: con esta marca la reconocen la cinta, la pintura y las medidas
    const pata = (x, y, z, k, cae) => { // con sus garritas
      const p = new THREE.Group(); p.position.set(x, y, z); inner.add(p); const s = Math.sign(x);
      part(p, q.pata, dedo, { p: [s * 0.13 * k, -0.07 * k, 0.05], s: [0.2 * k, 0.12 * k, 0.13 * k], r: [0, 0, -s * cae], ...sin }).userData.piel = 2;
      for (const w of [-1, 0, 1]) part(p, q.gara, toon('#4f6d63'), { p: [s * (0.3 - 0.03 * Math.abs(w)) * k, (-0.07 - Math.tan(cae) * 0.17) * k, 0.05 + w * 0.06], s: [0.026, 0.11 * k, 0.026], r: [0, w * 0.5, -s * (Math.PI / 2 + cae + 0.25)], ...sin });
      return p;
    };
    for (const [y, x, z, k, c] of [[0.98, 0.45, 0.14, 1, 0.35], [0.7, 0.49, 0.12, 1.05, 0.45], [0.41, 0.46, 0.12, 1, 0.55]]) for (const s of [-1, 1]) piezas.brazos.push({ g: pata(s * x, y, z, k, c), base: 0, ph: s });
    for (const s of [-1, 1]) pata(s * 0.24, 0.17, 0.2, 0.95, 0.75);
    // trompita redonda con la boca en la punta
    part(inner, q.bola, dedo, { p: [0, 1.2, 0.42], s: [0.21, 0.17, 0.18], ...sin });
    const mg = new THREE.Group(); mg.position.set(0, 1.21, 0.6); mg.scale.setScalar(0.72); inner.add(mg); piezas.boca = Facciones.boca(part, mg, 'sonrisa', toon); piezas.labios = mg;
    for (const s of [-1, 1]) {
      const o = new THREE.Group(), x = s * 0.21, y = 1.43; o.position.set(x, y, zde(cabeza, x, y) + 0.02); inner.add(o);
      Facciones.ojo(part, o, F, { rx: 0.135, ry: 0.155, rz: 0.07, blanco: true, lado: s, piel: g.c1 }); o.userData.r = 0.145; piezas.ojos.push(o);
    }
    return { inner, piezas, col, cabeza };
  }
  // la panza se pinta con lo que comió
  const verde = new THREE.Color(LLENA), claro = new THREE.Color(VACIA);
  function pintarPanza(m, lleno) { if (m?.tripa?.material.color) m.tripa.material.color.copy(claro).lerp(verde, Math.max(0, Math.min(1, lleno))); }

  // fuera de su casa anda en su propia gotita
  function engotar(cuerpo, tam) {
    const g = new THREE.Mesh(new THREE.IcosahedronGeometry(tam.y * 0.6, 2), Brillos.burbuja('#9fe4ff', 0.13, 0.75)); g.position.set(0, tam.y * 0.52, 0.05); g.scale.set(1.04, 1, 1); g.renderOrder = 3; cuerpo.add(g);
  }

  // --- El huevo: liso, transparente, y adentro la célula partiéndose en 2, 4, 8, 16 ---
  const PUNTOS = [[[0, 0, 0]], [[-1, 0, 0], [1, 0, 0]], [[-1, 0.7, 0.35], [-1, -0.7, -0.35], [1, 0.7, -0.35], [1, -0.7, 0.35]], [], []];
  for (const p of PUNTOS[2]) for (const s of [-1, 1]) PUNTOS[3].push([p[0], p[1] + s * 0.12, p[2] + s * 0.85]);
  for (const p of PUNTOS[3]) for (const s of [-1, 1]) PUNTOS[4].push([p[0] + s * 0.55, p[1] - s * 0.35, p[2] + s * 0.22]);
  const RADIO = [0.5, 0.385, 0.315, 0.255, 0.215];
  PUNTOS.forEach((l, k) => l.forEach(p => { const m = Math.hypot(...p) || 1, d = [0, 0.27, 0.35, 0.4, 0.45][k]; p.forEach((v, i) => p[i] = v / m * d); }));
  function huevo(col) {
    const g = new THREE.Group(), centro = new THREE.Group(), lisa = new THREE.IcosahedronGeometry(1, 4), nodo = new THREE.IcosahedronGeometry(1, 1); centro.position.y = 0.92; g.add(centro);
    const carne = Criaturas.toon('#ffe2b8'); carne.flatShading = false; const nucleo = new THREE.MeshBasicMaterial({ color: '#b5653f' }), piel = Brillos.burbuja('#ffdca6', 0.42, 0.25), celulas = [];
    for (let i = 0; i < 16; i++) { const c = new THREE.Group(), n = new THREE.Mesh(nodo, nucleo), m = new THREE.Mesh(lisa, piel); n.scale.setScalar(0.3); c.add(n, m); centro.add(c); celulas.push(c); }
    const cuerpito = new THREE.Mesh(lisa, Brillos.burbuja('#ffffff', 0.05, 0.5)), cascara = new THREE.Mesh(lisa, Brillos.burbuja(col.piel, 0.1, 1)); cuerpito.scale.setScalar(0.76); cascara.scale.setScalar(0.92); centro.add(cuerpito, cascara); cuerpito.renderOrder = 1; cascara.renderOrder = 2;
    let toques = 0, v = 0, t0 = null, antes = 0;
    cascara.onBeforeRender = () => {}; // las células las mueve cuadro(), desde gotita.js
    g.userData.grieta = n => toques = n;
    g.userData.cuadro = t => {
      t0 ??= t; const meta = Math.max(Math.min(2, Math.floor((t - t0) / 6)), [0, 3, 4][Math.min(2, toques)]), dt = Math.min(0.1, t - antes); antes = t; v = Math.min(meta, v + dt * (toques ? 3 : 0.7));
      const k = Math.min(3, Math.floor(v)), u = v - k, w = u * u * (3 - 2 * u), paso = 16 >> (w > 0 ? k + 1 : k);
      celulas.forEach((c, i) => {
        c.visible = i % paso === 0; if (!c.visible) return; const a = PUNTOS[k][i >> (4 - k)], b = PUNTOS[k + 1][i >> (3 - k)], r = RADIO[k] + (RADIO[k + 1] - RADIO[k]) * w, m = 1 + Math.sin(t * 1.7 + i) * 0.02;
        c.position.set(a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, a[2] + (b[2] - a[2]) * w); c.scale.setScalar(r * m);
      });
      centro.rotation.y = t * 0.35; centro.rotation.x = Math.sin(t * 0.5) * 0.2; centro.position.y = 0.94 + Math.sin(t * 1.3) * 0.03; cascara.scale.setScalar(0.92 + Math.sin(t * 2.1) * 0.006);
    };
    g.userData.cuadro(0); t0 = null; return g;
  }
  // al nacer la membrana se hincha y truena como burbuja
  let P = null;
  function tronar(escena, col, t) {
    quitarTrueno(); const g = new THREE.Group(), m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.92, 3), Brillos.burbuja(col.piel, 0.1, 1)), gotas = []; g.position.y = 0.92; g.add(m); escena.add(g);
    const gota = Brillos.burbuja('#c9f3ff', 0.4, 0.6), bola = new THREE.IcosahedronGeometry(1, 1);
    for (let i = 0; i < 16; i++) { const o = new THREE.Mesh(bola, gota), y = 1 - 2 * (i + 0.5) / 16, a = i * 2.4, r = Math.sqrt(1 - y * y), d = new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r); o.visible = false; o.scale.setScalar(0.04 + (i % 4) * 0.02); g.add(o); gotas.push([o, d]); }
    P = { g, m, gotas, t0: t };
  }
  const quitarTrueno = () => { if (P) { P.g.removeFromParent(); P.g.traverse(o => o.geometry?.dispose()); P = null; } };
  function truena(t, mono, ocupado) {
    if (!P) return; const d = t - P.t0; if (ocupado || !mono || d < 0 || d > 1.7) return quitarTrueno();
    const hincha = Math.min(1, d / 0.8); P.m.visible = d < 0.8; P.m.scale.setScalar(1 + hincha * hincha * 0.35 + Math.sin(d * 40) * 0.015);
    for (const [o, v] of P.gotas) { const u = d - 0.8; o.visible = u > 0; if (u > 0) { o.position.copy(v).multiplyScalar(1.25 + u * 1.3); o.position.y -= u * u * 1.6; } }
    mono.grupo.scale.multiplyScalar(d < 0.8 ? 0.6 + 0.3 * hincha : 1); mono.grupo.position.y += d < 0.8 ? 0.35 : Math.max(0, 0.35 - (d - 0.8) * 0.5);
  }

  // --- La bolita seca (criptobiosis) ---
  function bolita() {
    const g = new THREE.Group(), q = plana(new THREE.LatheGeometry([[0, 0], [0.3, 0.03], [0.43, 0.14], [0.36, 0.22], [0.47, 0.32], [0.38, 0.41], [0.44, 0.5], [0.33, 0.58], [0.36, 0.66], [0.16, 0.77], [0, 0.78]].map(p => new THREE.Vector2(...p)), 9)), m = new THREE.Mesh(q, Criaturas.toon('#c08a4e')), k = new THREE.Mesh(q, new THREE.MeshBasicMaterial({ color: 0x1d2614, side: THREE.BackSide })); k.scale.set(1.09, 1.06, 1.09); k.position.y = -0.02; g.add(m, k);
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.3, o = new THREE.Mesh(geos().bola, Criaturas.toon('#a87440')); o.position.set(Math.sin(a) * 0.4, 0.2 + (i % 2) * 0.22, Math.cos(a) * 0.4); o.scale.set(0.09, 0.07, 0.09); g.add(o); }
    return g;
  }
  const agua = e => es(e) && !e.tun ? Math.min(1, (e.n?.limpieza ?? 100) / 75) : 1; // qué tan grande está su gota
  const oscuro = e => es(e) && !!e.nacida && !!(e.oscuro || e.durmiendo && !e.tun);
  return { es, oscuro, agua, genes, cuerpo, pintarPanza, engotar, huevo, tronar, truena, bolita, gelatina };
})();
