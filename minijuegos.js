// El arte de los juegos de mesa: el mar de la batalla naval, el tablero del gato y los personajes de piedra, papel o tijera.
// Las reglas viven en mesa.js y juegos.js; aquí solo se ve bonito.
const Minis = (() => {
  const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), suave = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const pon = (g, geo, col, x = 0, y = 0, z = 0) => poner(g, geo, col, x, y, z), basico = (geo, col, op = 1) => new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col, transparent: op < 1, opacity: op, depthWrite: op >= 1 }));
  const tirar = g => { g.removeFromParent(); g.traverse(o => { o.geometry?.dispose(); if (o.material && !Array.isArray(o.material)) o.material.dispose?.(); }); };
  const colorDe = m => m?.col?.piel ? '#' + new THREE.Color(m.col.piel).getHexString() : '#ffcf3a';

  // ================= Batalla naval =================
  const N = 7, LADO = [0, 15]; // el mar rival y el tuyo
  let mar = null;
  const AGUA = { vertexShader: 'varying vec3 vP; void main(){ vP = (modelMatrix*vec4(position,1.0)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(vP,1.0); }',
    fragmentShader: `varying vec3 vP; uniform float uT, uNoche;
      vec2 h2(vec2 p){ p = vec2(dot(p,vec2(127.1,311.7)), dot(p,vec2(269.5,183.3))); return fract(sin(p)*43758.5453); }
      float celdas(vec2 p){ vec2 i = floor(p), f = fract(p); float a = 8.0, b = 8.0; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g = vec2(float(x),float(y)), o = 0.5 + 0.42*sin(uT*0.7 + 6.283*h2(i+g)); float d = length(g+o-f); if(d<a){ b = a; a = d; } else if(d<b) b = d; } return b - a; }
      void main(){
        float lado = step(7.5, vP.x); vec2 q = vec2(vP.x - lado*15.0, vP.z); float borde = max(abs(q.x), abs(q.y));
        float red = celdas(vP.xz*0.85 + sin(vP.zx*0.6 + uT*0.4)*0.18), dentro = 1.0 - smoothstep(3.46, 3.54, borde);
        vec3 hondo = vec3(0.05,0.30,0.55), claro = mix(vec3(0.10,0.62,0.80), vec3(0.16,0.74,0.72), lado);
        float cuadro = mod(floor(q.x+0.5) + floor(q.y+0.5), 2.0);
        vec3 c = mix(hondo + 0.05*sin(vP.x*0.5 + vP.z*0.9 + uT*0.6), claro + (cuadro-0.5)*0.055, dentro);
        c = mix(c, vec3(0.80,0.97,1.0), (1.0 - smoothstep(0.02, 0.075, red))*mix(0.16, 0.34, dentro));
        vec2 l = abs(fract(q) - 0.5); float raya = max(1.0 - smoothstep(0.0, 0.035, l.x), 1.0 - smoothstep(0.0, 0.035, l.y));
        c = mix(c, vec3(1.0), raya*dentro*0.30);
        float ola = abs(borde - 3.72 - 0.07*sin(atan(q.y,q.x)*18.0 + uT*1.7)); c = mix(c, vec3(1.0), (1.0 - smoothstep(0.03, 0.09, ola))*0.75);
        float brillo = step(0.965, h2(floor(vP.xz*4.0) + floor(uT*1.6)).x)*step(0.6, sin(uT*5.0 + vP.x*9.0)); c += brillo*0.35;
        c = mix(c, c*vec3(0.42,0.48,0.80), uNoche);
        gl_FragColor = vec4(c, 1.0);
      }` };
  const centro = (i, lado) => V(i % N - 3 + LADO[lado], 0, (i / N | 0) - 3);
  function balsa(celdas, col, hundida) {
    const g = new THREE.Group(), n = celdas.length, a = centro(celdas[0], 0), b = centro(celdas[n - 1], 0), vertical = n > 1 && celdas[1] - celdas[0] === N; g.position.set((a.x + b.x) / 2, 0, (a.z + b.z) / 2); const d = new THREE.Group(); g.add(d); if (vertical) d.rotation.y = -PI / 2;
    const maderas = hundida ? ['#4a3a3a', '#584444', '#41332f'] : ['#b9793f', '#cf9150', '#a86a35'];
    for (let k = 0; k < 4; k++) { const m = pon(d, new THREE.CylinderGeometry(0.105, 0.105, n - 0.2 - (k % 2) * 0.12, 7), maderas[k % 3], 0, 0.1, (k - 1.5) * 0.2); m.rotation.z = PI / 2; for (const s of [-1, 1]) { const t = pon(d, new THREE.CylinderGeometry(0.08, 0.08, 0.02, 7), hundida ? '#6b5650' : '#f0cf96', s * (n - 0.2 - (k % 2) * 0.12) / 2, 0.1, (k - 1.5) * 0.2); t.rotation.z = PI / 2; } }
    for (let k = 0; k < n; k++) pon(d, new THREE.BoxGeometry(0.07, 0.07, 0.84), hundida ? '#6e6458' : '#efe2bd', k - (n - 1) / 2, 0.21, 0);
    if (n > 2) { const x = n > 3 ? -1.0 : -0.75; pon(d, new THREE.CylinderGeometry(0.04, 0.05, 1.15, 6), maderas[2], x, 0.75, 0); const f = new THREE.Shape(); f.moveTo(0, 0); f.quadraticCurveTo(0.75, 0.2, 0.05, 0.95); f.lineTo(0, 0); const v = pon(d, new THREE.ExtrudeGeometry(f, { depth: 0.035, bevelEnabled: false, curveSegments: 5 }), hundida ? '#7a6d70' : col, x + 0.05, 0.36, -0.02); d.userData.vela = v; }
    else { const s = pon(d, new THREE.BoxGeometry(0.34, 0.3, 0.34), hundida ? '#5a4a44' : '#e2a95c', n > 1 ? -0.4 : 0, 0.34, 0); s.rotation.y = 0.3; pon(d, new THREE.CylinderGeometry(0.03, 0.03, 0.55, 5), maderas[2], 0.42, 0.45, 0); pon(d, new THREE.BoxGeometry(0.26, 0.17, 0.03), hundida ? '#7a6d70' : col, 0.55, 0.66, 0); }
    if (hundida) { d.rotation.x = 0.35; d.rotation.z = 0.16; d.position.y = -0.2; }
    g.userData = { d, fase: celdas[0] * 1.7, hundida }; return g;
  }
  function fuego(i, lado, chico) {
    const g = new THREE.Group(); g.position.copy(centro(i, lado)); g.position.x -= LADO[lado]; g.userData.fuego = i;
    if (chico) { const h = basico(new THREE.IcosahedronGeometry(0.17, 0), '#4b4656', 0.8); h.position.y = 0.5; g.add(h); return g; }
    const a = basico(new THREE.ConeGeometry(0.27, 0.85, 7), '#ff5a1f'), b = basico(new THREE.ConeGeometry(0.17, 0.55, 7), '#ffd23f'); a.position.y = 0.62; b.position.set(0, 0.52, 0.13); g.add(a, b);
    const p = pon(g, new THREE.CylinderGeometry(0.33, 0.33, 0.05, 9), '#3a2a2a', 0, 0.22, 0); p.scale.z = 0.9; return g;
  }
  function boya(i, lado) { const g = new THREE.Group(); g.position.copy(centro(i, lado)); g.position.x -= LADO[lado]; const r = basico(new THREE.RingGeometry(0.24, 0.31, 18), '#eafcff', 0.85); r.rotation.x = -PI / 2; r.position.y = 0.03; g.add(r); pon(g, new THREE.SphereGeometry(0.14, 8, 6), '#ffffff', 0, 0.07, 0); pon(g, new THREE.CylinderGeometry(0.145, 0.145, 0.06, 8), '#ff5d6c', 0, 0.07, 0); g.userData.boya = i; return g; }
  function palmera(g, x, z, e = 1) { const p = new THREE.Group(); p.position.set(x, 0, z); p.scale.setScalar(e); g.add(p); pon(p, new THREE.SphereGeometry(0.95, 10, 6), '#f1d791', 0, -0.62, 0); let o = p; for (let k = 0; k < 4; k++) pon(p, new THREE.CylinderGeometry(0.075, 0.1, 0.36, 6), k % 2 ? '#a8713d' : '#925f30', Math.sin(k * 0.45) * 0.22, 0.42 + k * 0.32, 0).rotation.z = -k * 0.12; const c = new THREE.Group(); c.position.set(0.27, 1.62, 0); p.add(c); for (let k = 0; k < 6; k++) { const h = new THREE.Group(); h.rotation.y = k * PI / 3; c.add(h); const f = pon(h, new THREE.ConeGeometry(0.17, 0.95, 4), k % 2 ? '#3fae52' : '#57c767', 0.42, -0.08, 0); f.rotation.z = -PI / 2 - 0.42; f.scale.z = 0.35; } for (const s of [-1, 1]) pon(c, new THREE.SphereGeometry(0.1, 7, 5), '#7a4a28', s * 0.1, -0.12, 0.1); c.userData.hojas = true; return p; }
  function sentarMono(e) { const m = Criaturas.crear(e.semilla, e.tipo, e.genes); vestir(m, { ...e, edad: e.edad ?? 200, forma: e.forma ?? null }); m.grupo.scale.multiplyScalar(0.62); m.tam = m.grupo.scale.clone(); return m; }
  function abrirMar(yo, rival) {
    cerrarMar(); const E = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 0.1, 80); const s = new THREE.DirectionalLight(0xffffff, 0.7); s.position.set(3, 7, 4); E.add(new THREE.AmbientLight(0xffffff, 0.42), s);
    const agua = new THREE.Mesh(new THREE.PlaneGeometry(60, 40).rotateX(-PI / 2), new THREE.ShaderMaterial({ ...AGUA, uniforms: { uT: { value: 0 }, uNoche: { value: 0 } } })); agua.position.set(7.5, 0, 0); E.add(agua);
    const lados = LADO.map((x, k) => { const g = new THREE.Group(); g.position.x = x; E.add(g); const fijo = new THREE.Group(), vivo = new THREE.Group(); g.add(fijo, vivo);
      for (const [a, b, l, r] of [[0, -3.62, 7.2, 0], [0, 3.62, 7.2, 0], [-3.62, 0, 7.2, 1], [3.62, 0, 7.2, 1]]) { const c = pon(fijo, new THREE.CylinderGeometry(0.045, 0.045, l, 6), '#fff3d6', a, 0.08, b); if (r) c.rotation.x = PI / 2; else c.rotation.z = PI / 2; }
      for (let i = 0; i < 16; i++) { const q = i % 4, w = i / 4 | 0, u = -3.62 + q * 1.81, p = [[u, -3.62], [3.62, u], [-u, 3.62], [-3.62, -u]][w], o = pon(fijo, new THREE.SphereGeometry(q ? 0.13 : 0.2, 8, 6), i % 2 ? '#ffffff' : k ? '#ffb02e' : '#ff4d5e', p[0], 0.1, p[1]); o.userData.flota = i; }
      palmera(fijo, k ? 4.9 : -4.4, -4.9, 1); palmera(fijo, k ? -4.6 : 4.5, -5.2, 0.8); return { g, fijo, vivo }; });
    // el rival mira desde su isla
    const isla = new THREE.Group(); isla.position.set(0, 0, -4.75); lados[0].g.add(isla); const ar = pon(isla, new THREE.SphereGeometry(1.35, 12, 7), '#f1d791', 0, -0.95, 0); ar.scale.set(1.15, 1, 0.8);
    const R = sentarMono(rival || { semilla: 424242, tipo: null, acc: 'corona' }); R.grupo.position.set(0, 0.32, 0); isla.add(R.grupo);
    const Y = sentarMono(yo); Y.grupo.scale.multiplyScalar(0.82); Y.tam = Y.grupo.scale.clone();
    const coco = new THREE.Group(); pon(coco, new THREE.IcosahedronGeometry(0.21, 1), '#7a4a28'); for (const [x, y] of [[-0.07, 0.05], [0.07, 0.05], [0, -0.05]]) pon(coco, new THREE.SphereGeometry(0.035, 6, 5), '#2c1a10', x, y, 0.19); coco.visible = false; E.add(coco);
    const sombraC = basico(new THREE.CircleGeometry(0.3, 14).rotateX(-PI / 2), '#06213d', 0.35); sombraC.visible = false; E.add(sombraC);
    const gotas = Array.from({ length: 26 }, () => { const m = basico(new THREE.IcosahedronGeometry(0.1, 0), '#ffffff'); m.visible = false; E.add(m); return m; });
    mar = { E, cam, agua, lados, R, Y, coco, sombraC, gotas, tiros: [], chispa: [], ver: 1, x: LADO[1], tiembla: 0, firma: '', caen: t, gesto: [{}, {}], enRival: 0 };
    $('lcd').classList.add('en3d'); return mar;
  }
  function cerrarMar() { if (!mar) return; const { E, tiros } = mar; mar = null; tiros.length = 0; [...E.children].forEach(tirar); $('lcd').classList.remove('en3d'); }
  function sincroniza(m) { // rehace lo que cambió
    const yaV = i => m.tiros[i], firma = [m.fase, m.flota.join(';'), [...m.tocadas], JSON.stringify(m.tiros)].join('|'); if (firma === mar.firma) return; mar.firma = firma;
    const [ri, mi] = mar.lados.map(l => l.vivo); const nuevoAcomodo = mar.flotaDe !== m.flota.join(';'); if (nuevoAcomodo) { mar.flotaDe = m.flota.join(';'); mar.caen = t; }
    mar.Y.grupo.removeFromParent(); for (const v of [ri, mi]) [...v.children].forEach(tirar);
    const colY = '#ffb02e', colR = '#e0435c'; m.flota.forEach(b => { const h = b.every(c => m.tocadas.has(c)), g = balsa(b, colY, h); mi.add(g); if (b.length === 4) { g.userData.d.add(mar.Y.grupo); mar.Y.grupo.position.set(0.55, 0.24, 0); mar.Y.grupo.rotation.set(0, g.userData.d.rotation.y ? PI / 2 : 0, 0); mar.Y.grupo.scale.copy(mar.Y.tam); } });
    const de = i => m.flota.find(b => b.includes(i)); for (const i of m.tocadas) { const b = de(i); mi.add(!b ? boya(i, 1) : fuego(i, 1, b.every(c => m.tocadas.has(c)))); }
    (m.hundidas || []).forEach(b => ri.add(balsa(b, colR, true))); if (m.fase === 'fin' && m.cpu) m.cpu.flota.forEach(b => { if (!(m.hundidas || []).some(h => h.includes(b[0]))) ri.add(balsa(b, colR, false)); });
    for (const k in m.tiros) ri.add(m.tiros[k] === 'agua' ? boya(+k, 0) : fuego(+k, 0, m.tiros[k] === 'hundido'));
  }
  // lanza un coco; al caer avisa. lado 0: tú le tiras; lado 1: te tiran
  function lanzar(lado, i, pego, alCaer) { if (!mar) return alCaer?.(); mar.ver = lado; mar.tiros.push({ lado, i, pego, alCaer, t0: t + (lado ? Math.max(0, 0.55 - Math.abs(mar.x - LADO[1]) * 0 - (mar.enRival > 0.5 ? 0 : 0.4)) : 0), pasado: false }); if (!lado) nota(300, 760, 0.18, 0, 'triangle'); }
  function salpica(p, pego) { let n = 0; for (const g of mar.gotas) { if (n++ > (pego ? 25 : 16)) break; const a = Math.random() * 6.28, f = 1 + Math.random() * 1.8; g.visible = true; g.position.copy(p); g.material.color.set(pego ? ['#ff5a1f', '#ffd23f', '#8a5a34', '#ffffff'][n % 4] : ['#ffffff', '#bff2ff', '#7fdcf5'][n % 3]); g.userData = { vx: Math.cos(a) * f * 0.8, vy: 2.6 + Math.random() * 2.6, vz: Math.sin(a) * f * 0.8, v: 0.75 + Math.random() * 0.3 }; } mar.tiembla = pego ? 0.22 : 0.04; if (pego) SONIDOS.golpe(); else { nota(520, 140, 0.16, 0, 'triangle'); nota(900, 420, 0.1, 0.07, 'sine'); } }
  const camaraDe = (x, C = mar.cam) => { C.position.set(x, 16.6, 13.2); C.lookAt(x, 0, -0.45); C.updateMatrixWorld(true); C.updateProjectionMatrix(); };
  // dónde cae cada casilla en la pantalla, para poner su botón encima
  let lugares = null; function casillas() { if (lugares) return lugares; const C = new THREE.PerspectiveCamera(24, 1, 0.1, 80), p = V(0, 0, 0); camaraDe(0, C); const pr = (x, z) => { p.set(x, 0, z).project(C); return [(p.x + 1) * 50, (1 - p.y) * 50]; }; return lugares = Array.from({ length: N * N }, (_, i) => { const x = i % N - 3, z = (i / N | 0) - 3, a = pr(x - 0.5, z - 0.5), b = pr(x + 0.5, z + 0.5), c = pr(x - 0.5, z + 0.5), d = pr(x + 0.5, z - 0.5); return { l: (a[0] + c[0]) / 2, t: a[1], w: (b[0] + d[0] - a[0] - c[0]) / 2, h: b[1] - a[1] }; }); }
  function gestos(m, k, ya) { // salta si está feliz, se encoge si le pegaron
    const G = mar.gesto[k], d = ya - (G.t0 ?? -9), g = m.grupo; m.ojos.forEach(o => o.scale.y = (ya + k) % 3.3 < 0.12 ? 0.1 : G.n === 'ay' && d < 1 ? 0.25 : 1); const s = Math.sin(ya * 2.4 + k) * 0.03; g.scale.set(m.tam.x * (1 - s / 2), m.tam.y * (1 + s), m.tam.z * (1 - s / 2)); g.rotation.z = 0; g.position.y = k ? 0.24 : 0.32; const boca = G.n === 'ay' && d < 1.4 ? 'sad' : 'smile'; for (const b in m.boca) m.boca[b].visible = b === boca;
    if (d < 1.1) { if (G.n === 'ay') g.rotation.z = Math.sin(d * 30) * 0.16 * (1 - d / 1.1); else g.position.y += Math.abs(Math.sin(d * 8.5)) * 0.45 * (1 - d / 1.4); }
    if (mesa?.fase === 'fin' && mesa.gano !== undefined) { if (mesa.gano === !!k) g.position.y += Math.abs(Math.sin(ya * 6)) * 0.45; else g.rotation.z = 0.35; }
  }
  function cuadroMar(ya) {
    const m = mesa; if (!m || m.j !== 'naval' || !m.flota) return cerrarMar(), false; sincroniza(m); const M = mar, dt = Math.min(0.05, ya - (M.antes ?? ya)); M.antes = ya;
    if (m.fase === 'acomodo' || m.fase === 'espera') M.ver = 1; else if (!M.tiros.length) { if (m.fase === 'fin') M.ver = m.gano ? 0 : 1; else if (m.miTurno) M.ver = 0; }
    M.x += (LADO[M.ver] - M.x) * (1 - Math.exp(-dt * 6)); M.enRival = 1 - Math.abs(M.x - LADO[M.ver]) / 15; M.tiembla *= Math.exp(-dt * 7); camaraDe(M.x + (Math.random() - 0.5) * M.tiembla); const cerca = m.fase === 'acomodo' ? 0 : 0; M.cam.position.y += cerca + (Math.random() - 0.5) * M.tiembla;
    M.lados[0].g.visible = M.x < 12; M.lados[1].g.visible = M.x > 3; M.agua.material.uniforms.uT.value = ya; M.agua.material.uniforms.uNoche.value = $('lcd').dataset.hora === 'noche' ? 0.55 : 0;
    const listo = M.ver === 0 && Math.abs(M.x - LADO[0]) < 0.6; if (listo !== M.listo) { M.listo = listo; vista.classList.toggle('apunta', listo); }
    M.lados.forEach((l, k) => { l.fijo.children.forEach(o => { if (o.userData.flota !== undefined) o.position.y = 0.1 + Math.sin(ya * 2 + o.userData.flota) * 0.05; });
      l.vivo.children.forEach((g, j) => { const u = g.userData; if (u.d) { const c = k && !u.hundida ? 1 - suave((ya - M.caen - j * 0.09) / 0.35) : 0, r = Math.max(0, 1 - Math.abs(ya - M.caen - j * 0.09 - 0.42) / 0.12) * 0.12; g.position.y = c * 5 - (k ? r : 0) + Math.sin(ya * 1.7 + u.fase) * 0.035; g.rotation.x = Math.sin(ya * 1.3 + u.fase) * 0.035; g.rotation.z = Math.cos(ya * 1.1 + u.fase) * 0.03; if (u.d.userData.vela) u.d.userData.vela.rotation.y = Math.sin(ya * 2 + u.fase) * 0.12; }
        else if (u.fuego !== undefined) g.children.forEach((o, q) => { if (o.material.isMeshBasicMaterial) { const f = ya * (9 + q * 3) + u.fuego * 2; if (g.children.length > 1) { o.scale.set(1 + Math.sin(f) * 0.12, 1 + Math.sin(f * 1.3) * 0.2, 1); o.rotation.z = Math.sin(f * 0.8) * 0.14; } else { const s = (ya * 0.5 + u.fuego * 0.37) % 1; o.position.y = 0.3 + s * 1.3; o.scale.setScalar(0.6 + s); o.material.opacity = 0.75 * (1 - s); } } });
        else if (u.boya !== undefined) { g.children[1].position.y = 0.07 + Math.sin(ya * 2.2 + u.boya) * 0.04; const s = (ya * 0.35 + u.boya * 0.21) % 1; g.children[0].scale.setScalar(0.9 + s * 0.35); g.children[0].material.opacity = 0.8 * (1 - s); } }); });
    const T = M.tiros[0]; M.coco.visible = M.sombraC.visible = false;
    if (T) { if (!T.ya) { T.ya = true; T.t0 = Math.max(T.t0, ya); } const k = (ya - T.t0) / 0.62, f = centro(T.i, T.lado), a = T.lado ? V(f.x * 0.4 + LADO[1] * 0.6, 1.2, -7.5) : V(0.4, 3.5, 7.2);
      if (k >= 0 && k < 1) { M.coco.visible = M.sombraC.visible = true; M.coco.position.lerpVectors(a, f, k); M.coco.position.y = a.y * (1 - k) + Math.sin(k * PI) * 3.4 + 0.1; M.coco.rotation.set(ya * 13, ya * 5, 0); M.sombraC.position.set(M.coco.position.x, 0.05, M.coco.position.z); M.sombraC.scale.setScalar(0.5 + k * 0.7); }
      if (k >= 1) { M.tiros.shift(); f.y = 0.2; salpica(f, T.pego); const duele = T.lado ? 1 : 0; M.gesto[duele] = { n: T.pego ? 'ay' : 'yei', t0: ya }; M.gesto[1 - duele] = { n: T.pego ? 'yei' : '', t0: T.pego ? ya : -9 }; if (T.pego && !mudo && audio?.state === 'running') Voces.decir(audio, duele ? Juego.s : M.eRival, 'dolor', 0.6, 0.06); T.alCaer?.(); if (!mar) return false; } }
    for (const g of M.gotas) if (g.visible) { const u = g.userData; u.v -= dt; u.vy -= dt * 9.5; g.position.x += u.vx * dt; g.position.y += u.vy * dt; g.position.z += u.vz * dt; g.scale.setScalar(Math.max(0.01, u.v * 1.2)); if (u.v <= 0 || g.position.y < -0.2) g.visible = false; }
    gestos(M.R, 0, ya); gestos(M.Y, 1, ya); render.render(M.E, M.cam); return true;
  }

  // ================= Gato =================
  let tab = null; const D = 3, ALTO = 2 * D * Math.tan(PI * 35 / 360);
  function hueso(col) { const g = new THREE.Group(), claro = '#' + new THREE.Color(col).lerp(new THREE.Color('#ffffff'), 0.72).getHexString(); for (const s of [-1, 1]) { const h = new THREE.Group(); h.rotation.z = s * PI / 4; h.position.z = s * 0.018; g.add(h); pon(h, new THREE.CylinderGeometry(0.026, 0.026, 0.2, 8), claro); for (const y of [-1, 1]) for (const x of [-1, 1]) pon(h, new THREE.SphereGeometry(0.031, 9, 7), claro, x * 0.024, y * 0.108, 0); } return g; }
  function rosca(col) { const g = new THREE.Group(); pon(g, new THREE.TorusGeometry(0.083, 0.04, 9, 20), '#d99a55'); const c = pon(g, new THREE.TorusGeometry(0.083, 0.038, 9, 20), col, 0, 0, 0.011); c.scale.z = 0.95; for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.083 + Math.sin(i * 5) * 0.016, m = basico(new THREE.BoxGeometry(0.022, 0.008, 0.008), ['#ffffff', '#ffe14d', '#6ee7ff', '#ff5d8f'][i % 4]); m.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.047); m.rotation.z = a * 3; g.add(m); } return g; }
  function abrirGato() {
    const g = new THREE.Group(); escena.add(g); const marco = new THREE.Group(); g.add(marco); const b = pon(marco, new THREE.BoxGeometry(1.1, 1.1, 0.07), '#8d5a33', 0, 0, -0.05); Brillos.hacerDe(b, 'madera');
    for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pon(marco, new THREE.SphereGeometry(0.052, 9, 7), '#ffcf3a', x * 0.535, y * 0.535, -0.01);
    for (let i = 0; i < 9; i++) { const q = pon(marco, new THREE.BoxGeometry(0.312, 0.312, 0.03), (i % 2) ? '#f0d6a0' : '#e3bf80', (i % 3 - 1) * 0.333, (1 - (i / 3 | 0)) * 0.333, -0.014); Brillos.hacerDe(q, 'madera'); q.userData.casa = i; }
    tab = { g, marco, piezas: Array(9).fill(null), de: partida }; return tab;
  }
  function cerrarGato() { if (tab) { tirar(tab.g); tab = null; } }
  const LINEAS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const altura = m => { const g = m.grupo, p = new THREE.Vector3(); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.updateMatrixWorld(true); let y = 0, n = 0; m.ojos.forEach(o => { y += o.getWorldPosition(p).y; n++; }); return 2.16 - (n ? y / n : 0.9); }; // que se le vean los ojos sobre el tablero
  function cuadroGato(ya) {
    const p = partida, e = p.e; if (!tab || tab.de !== p) { cerrarGato(); abrirGato(); } const T = tab;
    const f = new THREE.Vector3(0, 0, -1).applyQuaternion(camara.quaternion), u = new THREE.Vector3(0, 1, 0).applyQuaternion(camara.quaternion);
    T.g.quaternion.copy(camara.quaternion); T.g.position.copy(camara.position).addScaledVector(f, D).addScaledVector(u, -0.064 * ALTO);
    const linea = e.fin >= 0 && e.fin !== null ? LINEAS.find(l => l.every(i => e.t[i] === e.fin)) : null;
    e.t.forEach((v, i) => { let q = T.piezas[i]; if (q && q.v !== v) { tirar(q.o); q = T.piezas[i] = null; } if (v === null) return;
      if (!q) { const col = [0, 1].map(k => colorDe(p.modelos[k])); if (col[0] === col[1]) col[0] = '#5ab8ff'; q = T.piezas[i] = { v, o: v ? rosca(col[1]) : hueso(col[0]), t0: ya, giro: Math.random() * 6 }; T.g.add(q.o); }
      const d = ya - q.t0, k = Math.min(1, d / 0.24), x = (i % 3 - 1) * 0.333, y = (1 - (i / 3 | 0)) * 0.333; if (k >= 1 && !q.cayo) { q.cayo = true; nota(v ? 260 : 340, 120, 0.09, 0, 'triangle'); T.golpe = ya; }
      const bota = k >= 1 ? Math.abs(Math.sin(Math.min(1, (d - 0.24) / 0.3) * PI)) * 0.1 : 0, gana = linea?.includes(i), g = gana ? linea.indexOf(i) : 0, h = gana && d > 0.6 ? Math.abs(Math.sin(ya * 5 - g * 0.7)) : 0;
      q.o.position.set(x, y + h * 0.03, 0.04 + (1 - k * k) * 1.2 + bota + h * 0.13); q.o.rotation.set((1 - k) * 2, gana && d > 0.6 ? Math.sin(ya * 3 - g * 0.6) * 0.5 : 0, (1 - k) * q.giro + Math.sin(ya * 1.5 + i) * 0.03); q.o.scale.setScalar(e.fin !== null && !gana && linea ? 0.8 : 1 + h * 0.12);
      if (gana && !q.fiesta && d > 0.4) { q.fiesta = true; const w = q.o.getWorldPosition(new THREE.Vector3()); explotar(w.x, w.y, w.z + 0.1, ['#ffd93d', '#ffffff', '#ff5d8f'], 5, 1.1); } });
    T.marco.children.forEach(o => { if (o.userData.casa !== undefined && linea) o.position.z = linea.includes(o.userData.casa) ? 0.0 : -0.014; }); T.marco.position.z = -Math.max(0, 0.03 - (ya - (T.golpe ?? -9)) * 0.2);
    // los Monos se asoman detrás del tablero
    const solo = !p.modelos[0].boca, turno = e.fin === null ? e.turno : -1; p.modelos.forEach((m, k) => { if (!m.boca) return; const g = m.grupo, gana = e.fin === k, pierde = e.fin === 1 - k, piensa = turno === k; g.position.set(solo || !p.modelos[1].boca ? 0 : k ? 0.95 : -0.95, (m.sube ??= altura(m)) + (gana ? Math.abs(Math.sin(ya * 7)) * 0.35 : 0) + (piensa ? Math.sin(ya * 3) * 0.03 : 0), -0.2); g.rotation.set(gana ? 0 : 0.32, piensa ? Math.sin(ya * 1.6) * 0.3 : k ? -0.12 : 0.12, pierde ? 0.22 : gana ? Math.sin(ya * 8) * 0.12 : 0); if (m.testa) m.testa.rotation.z = piensa ? 0.2 : 0; const b = pierde ? 'sad' : piensa ? 'flat' : 'smile'; for (const q in m.boca) m.boca[q].visible = q === b; });
  }

  // ================= Piedra, papel o tijera =================
  const carita = (g, y, z, e = 1, enojo) => { for (const s of [-1, 1]) { const o = basico(new THREE.SphereGeometry(0.05 * e, 9, 7), '#1c1424'); o.position.set(s * 0.115 * e, y, z); o.scale.set(1, 1.35, 0.5); g.add(o); const b = basico(new THREE.SphereGeometry(0.018 * e, 6, 5), '#ffffff'); b.position.set(s * 0.115 * e + 0.015, y + 0.03 * e, z + 0.026 * e); g.add(b); if (enojo) { const c = basico(new THREE.BoxGeometry(0.12 * e, 0.028 * e, 0.03), '#1c1424'); c.position.set(s * 0.115 * e, y + 0.105 * e, z); c.rotation.z = s * 0.4; g.add(c); } } const m = basico(new THREE.TorusGeometry(0.04 * e, 0.012 * e, 5, 9, PI), '#1c1424'); m.rotation.z = PI; m.position.set(0, y - 0.07 * e, z + 0.005); g.add(m); };
  function mano(v) {
    const g = new THREE.Group();
    if (v === 0) { const q = new THREE.IcosahedronGeometry(0.36, 1), a = q.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), r = 1 + 0.10 * Math.sin(x * 13 + y * 7) * Math.cos(z * 11 - y * 5); a.setXYZ(i, x * r * 1.08, y * r * 0.92, z * r * 0.9); } q.computeVertexNormals(); pon(g, q, '#9d9ab3'); const mu = pon(g, new THREE.SphereGeometry(0.27, 9, 5, 0, PI * 2, 0, PI / 2.3), '#6dbb57', -0.04, 0.13, -0.02); mu.scale.set(1.1, 0.8, 0.95); pon(g, new THREE.SphereGeometry(0.035, 7, 5), '#ffffff', 0.05, 0.35, 0.08); pon(g, new THREE.SphereGeometry(0.02, 6, 5), '#ffcf3a', 0.05, 0.375, 0.1); carita(g, 0, 0.33, 1.05, true); }
    else if (v === 1) for (const s of [-1, 1]) { const m = new THREE.Group(); g.add(m); const q = new THREE.BoxGeometry(0.29, 0.74, 0.03, 3, 7, 1), a = q.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i), x = a.getX(i) + s * 0.145; a.setXYZ(i, x, y, a.getZ(i) + Math.sin(y * 4.5) * 0.05 + (y > 0.3 && x > 0.2 ? 0.07 : 0)); } q.computeVertexNormals(); pon(m, q, '#fffaf0'); for (let i = -3; i <= 3; i++) if (i < -1 || i > 1) { const l = basico(new THREE.BoxGeometry(0.21, 0.018, 0.012), '#8fb4f0'); l.position.set(s * 0.13, i * 0.1, 0.025 + Math.sin(i * 0.45) * 0.05); m.add(l); } if (s < 0) { const l = basico(new THREE.BoxGeometry(0.012, 0.72, 0.012), '#ff8fa3'); l.position.set(-0.22, 0, 0.03); m.add(l); } const o = basico(new THREE.SphereGeometry(0.048, 9, 7), '#1c1424'); o.position.set(s * 0.1, 0.03, 0.045); o.scale.set(1, 1.35, 0.5); m.add(o); const c = pon(m, new THREE.SphereGeometry(0.035, 7, 5), '#ffb3c4', s * 0.18, -0.04, 0.03); c.scale.z = 0.3; const b = basico(new THREE.BoxGeometry(0.045, 0.016, 0.015), '#1c1424'); b.position.set(s * 0.022, -0.045, 0.045); m.add(b); }
    else { for (const s of [-1, 1]) { const m = new THREE.Group(); g.add(m); m.rotation.z = s * 0.36; const f = new THREE.Shape(); f.moveTo(-0.055, 0); f.lineTo(0.055, 0); f.lineTo(s * -0.045, 0.56); f.closePath(); pon(m, new THREE.ExtrudeGeometry(f, { depth: 0.035, bevelEnabled: false }), s > 0 ? '#e6edf8' : '#c3cfe2', 0, -0.03, s * 0.02 - 0.02); const a = pon(m, new THREE.TorusGeometry(0.135, 0.05, 8, 16), '#ff4d6d', s * 0.03, -0.235, 0); a.scale.y = 1.15; const o = basico(new THREE.SphereGeometry(0.045, 9, 7), '#ffffff'); o.position.set(s * 0.03, -0.235, 0.02); o.scale.z = 0.5; m.add(o); const p = basico(new THREE.SphereGeometry(0.025, 7, 6), '#1c1424'); p.position.set(s * 0.03, -0.235, 0.05); m.add(p); } pon(g, new THREE.CylinderGeometry(0.045, 0.045, 0.1, 9).rotateX(PI / 2), '#ffcf3a', 0, -0.03, 0.02); }
    return g;
  }
  function puno(col) { const g = new THREE.Group(), a = pon(g, new THREE.SphereGeometry(0.3, 11, 8), col); a.scale.set(1, 0.9, 0.9); for (let i = 0; i < 4; i++) pon(g, new THREE.SphereGeometry(0.095, 8, 6), col, -0.2 + i * 0.133, 0.03, 0.24).scale.set(1, 1.4, 1); pon(g, new THREE.SphereGeometry(0.1, 8, 6), col, -0.17, -0.14, 0.24).scale.set(1.6, 0.9, 1); pon(g, new THREE.TorusGeometry(0.17, 0.06, 7, 12).rotateX(PI / 2), '#ffffff', 0, -0.27, 0); return g; }
  crearMano = v => { const g = mano(v); escena.add(g); return g; };
  const PREVIA = 0.72; let tiro = null;
  const quita = () => { if (tiro) { [...tiro.p, ...tiro.o].forEach(tirar); tiro = null; } }; quitarManos = quita;
  animarManos = e => {
    if (!e.ultima) return quita(); const p = partida, corto = p.replay;
    if (tiro?.de !== e.ultima) { quita(); const [a, b, gana] = e.ultima; tiro = { de: e.ultima, v: [a, b], gana, t0: t, p: corto ? [] : [0, 1].map(k => { const g = puno(p.modelos[k]?.boca ? colorDe(p.modelos[k]) : '#ffcf3a'); escena.add(g); return g; }), o: [a, b].map(crearMano), beat: 0 }; }
    const T = tiro, d0 = t - T.t0, d = d0 - (corto ? 0 : PREVIA), sola = !p.modelos[0].boca, X = 0.88, Y = 1.78;
    if (d < 0) { const k = d0 / PREVIA * 3, b = Math.floor(k); if (b !== T.beat) { T.beat = b; nota(300 + b * 90, 220, 0.07, 0, 'triangle'); } T.p.forEach((m, i) => { m.visible = true; m.position.set(i ? X : -X, Y - 0.25 + Math.abs(Math.cos(k * PI)) * 0.42, 1); m.rotation.set(-0.3 + Math.sin(k * PI * 2) * 0.35, i ? -0.35 : 0.35, 0); m.scale.setScalar(Math.min(1, d0 * 9) * 1.05); }); T.o.forEach(m => m.visible = false); return; }
    T.p.forEach(m => m.visible = false); if (!T.salio) { T.salio = true; explotar(-X, Y, 1.1, ['#ffffff', '#ffd93d'], 7, 1.7); explotar(X, Y, 1.1, ['#ffffff', '#ffd93d'], 7, 1.7); }
    const pop = 1 + Math.exp(-d * 9) * Math.cos(d * 26) * 0.55; T.o.forEach((m, i) => { m.visible = true; m.position.set(i ? X : -X, Y + Math.sin(t * 2.6 + i * 2) * 0.05, 1); m.rotation.set(0, (i ? -0.32 : 0.32) + Math.sin(t * 2 + i) * 0.1, Math.sin(t * 2.2 + i) * 0.06); m.scale.setScalar(1.22 * pop); if (T.v[i] === 2) m.children.slice(0, 2).forEach((h, q) => h.rotation.z = (q ? 1 : -1) * (0.27 + Math.sin(t * 7) * 0.12)); });
    const [A, B] = T.o; if (T.gana < 0) { const c = Math.max(0, d - 0.35), k = Math.abs(Math.sin(Math.min(c * 5, PI))); A.position.x += k * 0.45; B.position.x -= k * 0.45; if (c > 0.3 && !T.choco) { T.choco = true; nota(200, 120, 0.12, 0, 'square'); explotar(0, Y, 1.2, ['#ffffff', '#cfd1ff'], 8, 1.8); } if (c > 0.6) [A, B].forEach((m, i) => m.rotation.z = Math.sin(t * 9 + i * PI) * 0.12); return; }
    if (d < 0.38) return; const w = T.o[T.gana], l = T.o[1 - T.gana], s = T.gana ? 1 : -1, k = Math.min(1, (d - 0.38) / 0.26), q = suave((d - 0.64) / 0.4), v = T.v[T.gana];
    w.position.x = s * X * (1 - 1.55 * k * k); w.position.z = 1.25; w.position.y = Y + Math.sin(k * PI) * 0.35 + (v === 0 ? (1 - q) * k * 0.25 : 0); w.scale.setScalar(1.22 + k * 0.3);
    if (k >= 1 && !T.choco) { T.choco = true; explotar(-s * X * 0.7, Y, 1.3, ['#fff27a', '#ffffff', '#ff5d8f'], 24, 3.4); SONIDOS.golpe(); destello(); if (!mudo && audio?.state === 'running') p.modelos.forEach((m, i) => { const e2 = p.criaturas[sola ? 0 : i]; if (m.boca && e2) Voces.decir(audio, e2, i === T.gana ? 'feliz' : 'decepcion', 0.6, 0.15); }); }
    if (v === 0) { l.scale.set(1.22 * (1 + q * 0.7), 1.22 * Math.max(0.1, 1 - q), 1.22); l.position.y -= q * 0.42; } // piedra aplasta tijera
    else if (v === 2) l.children.forEach((m, i) => { m.position.set((i ? 1 : -1) * q * 0.3, -q * q * 0.75, 0); m.rotation.z = (i ? -1 : 1) * q * 1.0; }); // tijera corta papel
    else { w.rotation.y += q * PI * 2; w.scale.set(1.52 + q * 0.2, 1.52 - q * 0.25, 1.5); l.scale.setScalar(1.22 * (1 - q * 0.55)); l.position.z = 0.85; } // papel envuelve piedra
  };
  const iconos = []; function icono(v) { return iconos[v] ??= (() => { const w = render.domElement.width, chico = w < 200; if (chico) render.setSize(256, 256, false); const g = mano(v), E = new THREE.Scene(), c = new THREE.PerspectiveCamera(26, 1, 0.1, 20), s = new THREE.DirectionalLight(0xffffff, 0.7); s.position.set(2.5, 5, 4); E.add(new THREE.AmbientLight(0xffffff, 0.4), s, g); g.rotation.y = 0.2; c.position.set(0, 0.02, 2.35); render.render(E, c); const l = document.createElement('canvas'); l.width = l.height = 128; l.getContext('2d').drawImage(render.domElement, 0, 0, 128, 128); tirar(g); if (chico) render.setSize(w, w, false); return l.toDataURL(); })(); }
  const pintarAntes = pintar; let callado = 0, antes = 0;
  pintar = () => {
    pintarAntes(); const p = partida, id = p.juego.id, e = p.e; $('partida').dataset.juego = id; $('lcd').dataset.partida = id; $('fin').textContent = 'Salir';
    if (id === 'ppt') {
      const j = [...$('jugadas').children].filter(b => !b.classList.contains('otra')); j.forEach((b, v) => { b.className = 'ficha'; b.prepend(Object.assign(new Image(), { src: icono(v), alt: '' })); });
      let m = $('marcador'); if (!m) $('lcd').append(m = Object.assign(document.createElement('div'), { id: 'marcador' })); const meta = Math.min(5, e.meta || 2);
      const nueva = e.ultima && tiro?.de !== e.ultima && !p.replay, pts = nueva && e.ultima[2] >= 0 ? e.pts.map((x, i) => x - (i === e.ultima[2] ? 1 : 0)) : e.pts;
      const pinta = q => m.replaceChildren(...[0, 1].map(i => { const d = document.createElement('div'), n = document.createElement('b'), s = document.createElement('span'); n.textContent = p.nombres[i]; s.textContent = e.meta > 5 ? q[i] : '★'.repeat(q[i]) + '☆'.repeat(Math.max(0, meta - q[i])); d.append(n, s); return d; })); pinta(pts);
      if (nueva) { const mio = ++callado, texto = $('info').textContent; $('info').textContent = '¡Piedra, papel o…!'; if (e.fin !== null) $('jugadas').style.visibility = 'hidden'; setTimeout(() => { if (mio !== callado || partida !== p) return; $('info').textContent = texto; $('jugadas').style.visibility = ''; pinta(e.pts); }, PREVIA * 1000 + 450); } else $('jugadas').style.visibility = '';
    }
  };
  const terminarAntes = terminar; terminar = seguir => { terminarAntes(seguir); if (!partida) { delete $('lcd').dataset.partida; $('marcador')?.remove(); $('jugadas').style.visibility = ''; } };

  return {
    cuadro(ya) { // regresa verdadero si ya dibujó todo por su cuenta
      const dt = Math.min(0.05, Math.max(0, ya - antes)); antes = ya; if (partida) moverChispas(dt);
      if (partida?.juego.id === 'gato') cuadroGato(ya); else cerrarGato();
      if (partida?.juego.id === 'ppt') partida.modelos.forEach(m => { m.grupo.position.z = -1.7; m.grupo.position.y += 0.12; });
      return mar ? cuadroMar(ya) : false;
    },
    abrirMar(yo, rival) { const M = abrirMar(yo, rival); M.eRival = rival || { semilla: 424242, tipo: null, edad: 200, nacida: true }; M.eRival = { edad: 200, nacida: true, ...M.eRival }; }, cerrarMar, lanzar, casillas, icono, get mar() { return mar; }
  };
})();
