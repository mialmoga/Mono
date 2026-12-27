// Desierto Neón: la quinta pista. El brillo va pintado en los shaders, sin efectos de pantalla completa,
// y casi todo es un solo dibujo: suelo, camino, montañas y cactus.
window.Neon = (() => {
  const PISTA = { nombre: 'Desierto Neón', pasto: '#0b0a1c', camino: '#0c0a18', cielo: ['#12082e', '#ff4f7d'], niebla: '#4a1450',
    pts: [[-14, -44], [24, -44], [50, -28], [48, 0], [26, 4], [8, -16], [-8, -8], [2, 14], [32, 24], [36, 44], [4, 50], [-22, 36], [-26, 8], [-46, -8], [-42, -36]] };
  const LUCES = [{ i: 20, l: 1.5 }, { i: 262, l: -1.4 }], LARGO = 7, RAMPAS = [196, 372], CRUCES = [78, 236, 344];
  const TEMBLOR = 'float az_(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)))*43758.5453); }';
  const lineaS = 'float raya(float x, float w){ float a = max(fwidth(x), 0.0001); return (1.0 - smoothstep(w, w + a*1.5, abs(x)))*min(1.0, w*2.4/a + 0.12); }'; // de lejos se apaga en vez de parpadear
  const malla = (g, geo, mat) => { const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; g.add(m); return m; };
  const uT = Brillos.uT;

  // une cuerpos chicos en una sola geometría
  function unir(partes) {
    const P = [], N = [], K = []; const n3 = new THREE.Matrix3();
    for (const [geo, m, k = 0] of partes) { const q = geo.index ? geo.toNonIndexed() : geo; q.applyMatrix4(m); const p = q.attributes.position.array, n = q.attributes.normal.array; for (let i = 0; i < p.length; i++) { P.push(p[i]); N.push(n[i]); } for (let i = 0; i < p.length / 3; i++) K.push(k); }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.setAttribute('aK', new THREE.Float32BufferAttribute(K, 1)); return G;
  }
  const lugar = (x, y, z, rx = 0, ry = 0, rz = 0, s = [1, 1, 1]) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(...s));
  const tubo = (r, h) => new THREE.CapsuleGeometry(r, h, 2, 8);
  // brazo: sale de lado y sube. Los lentes van con k = 1 (marco) y 2 (vidrio)
  const brazo = (s, y, sale, sube) => [[tubo(0.2, sale), lugar(s * (0.3 + sale / 2), y, 0, 0, 0, Math.PI / 2)], [tubo(0.2, sube), lugar(s * (0.35 + sale), y + sube / 2 + 0.05, 0)]];
  const LENTES = [[new THREE.BoxGeometry(0.4, 0.27, 0.08), lugar(-0.24, 2.45, 0.36), 2], [new THREE.BoxGeometry(0.4, 0.27, 0.08), lugar(0.24, 2.45, 0.36), 2], [new THREE.BoxGeometry(1.0, 0.07, 0.1), lugar(0, 2.6, 0.35), 1], [new THREE.BoxGeometry(0.06, 0.07, 0.42), lugar(-0.47, 2.6, 0.16), 1], [new THREE.BoxGeometry(0.06, 0.07, 0.42), lugar(0.47, 2.6, 0.16), 1]];
  const copia = l => l.map(([g, m, k]) => [g.clone(), m, k]);
  const CUERPOS = () => [
    unir([[tubo(0.36, 2.6), lugar(0, 1.55, 0)], ...brazo(-1, 1.2, 0.42, 0.85), ...brazo(1, 1.65, 0.36, 0.7)]),
    unir([[tubo(0.32, 1.7), lugar(0, 1.1, 0)], ...brazo(1, 0.95, 0.36, 0.75)]),
    unir([[new THREE.SphereGeometry(0.62, 9, 6), lugar(0, 0.5, 0, 0, 0, 0, [1, 0.95, 1])], [new THREE.SphereGeometry(0.34, 8, 5), lugar(0.62, 0.3, 0.2)]]),
    unir([[tubo(0.36, 2.6), lugar(0, 1.55, 0)], ...brazo(-1, 1.2, 0.42, 0.85), ...brazo(1, 1.65, 0.36, 0.7), ...copia(LENTES)])];

  function armar(g, pts, tan, lados, ANCHO, N) {
    // el suelo cuadriculado
    const piso = malla(g, new THREE.PlaneGeometry(300, 300).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { uT }, vertexShader: 'varying vec2 vP; varying float vD; void main(){ vP = position.xz; vec4 p = modelViewMatrix*vec4(position, 1.0); vD = -p.z; gl_Position = projectionMatrix*p; }',
      fragmentShader: `varying vec2 vP; varying float vD; uniform float uT; ${lineaS}
        void main(){ vec2 q = vP/3.2, f = abs(fract(q) - 0.5) - 0.5; float l = max(raya(f.x, 0.022), raya(f.y, 0.022)), h = exp(-min(-f.x, -f.y)*9.0); // f = 0 en la raya
          float lejos = smoothstep(25.0, 120.0, vD), ola = 0.5 + 0.5*sin(length(vP)*0.16 - uT*1.6); vec3 c = mix(vec3(0.030, 0.026, 0.085), vec3(0.16, 0.03, 0.17), lejos); vec3 k = mix(vec3(1.0, 0.16, 0.56), vec3(0.62, 0.24, 1.0), ola*0.7);
          c += k*(l*(0.95 - lejos*0.35) + h*0.13); c = mix(c, vec3(0.62, 0.10, 0.36), smoothstep(70.0, 150.0, vD)*0.75); gl_FragColor = vec4(c, 1.0); }` })); piso.position.y = -0.05;
    // el camino: negro, orillas encendidas, y ahí mismo van pintadas las flechas de turbo
    const V = [], U = [], I = [], M = ANCHO / 2 + 0.75; let s = 0;
    for (let i = 0; i <= N; i++) { const p = pts[i % N], l = lados[i % N]; if (i) s += p.distanceTo(pts[i - 1]); V.push(p.x - l.x * M, 0.012, p.z - l.z * M, p.x + l.x * M, 0.012, p.z + l.z * M); U.push(-M, i, s, M, i, s); if (i < N) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); G.setAttribute('aU', new THREE.Float32BufferAttribute(U, 3)); G.setIndex(I);
    malla(g, G, new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: { uT, uL: { value: LUCES.map(l => new THREE.Vector2(l.i, l.l)) } }, vertexShader: 'attribute vec3 aU; varying vec3 vU; varying float vD; void main(){ vU = aU; vec4 p = modelViewMatrix*vec4(position, 1.0); vD = -p.z; gl_Position = projectionMatrix*p; }',
      fragmentShader: `varying vec3 vU; varying float vD; uniform float uT; uniform vec2 uL[${LUCES.length}]; ${lineaS} ${TEMBLOR}
        void main(){ float x = vU.x, o = abs(x) - ${(ANCHO / 2).toFixed(2)}; vec3 lado = x > 0.0 ? vec3(0.16, 0.95, 1.0) : vec3(1.0, 0.20, 0.62); float dentro = 1.0 - smoothstep(-0.05, 0.12, o);
          vec3 c = vec3(0.040, 0.034, 0.075) + 0.018*az_(floor(vU.xz*3.0)); c += lado*exp(-max(0.0, -o)*1.5)*0.20; // la luz de la orilla cae en el asfalto
          float n = raya(o, 0.10), h = exp(-abs(o)*5.5); vec3 e = mix(lado, vec3(1.0), 0.65)*n + lado*h*0.55;
          float d = raya(x, 0.055)*step(fract(vU.z/4.0), 0.45); c += vec3(1.0, 0.85, 0.35)*d*0.85;
          for(int i=0;i<${LUCES.length};i++){ vec2 q = vec2(x - uL[i].y, vU.y - uL[i].x); if(q.y > 0.0 && q.y < ${LARGO.toFixed(1)} && abs(q.x) < 1.6){ float f = fract((q.y + abs(q.x)*0.95)/1.75 - uT*1.9), b = smoothstep(0.0, 0.08, f)*(1.0 - smoothstep(0.42, 0.55, f)), m = 1.0 - smoothstep(1.35, 1.6, abs(q.x)); c = mix(c, vec3(0.05, 0.10, 0.16), m); c += mix(vec3(0.10, 0.95, 1.0), vec3(1.0, 0.95, 0.4), q.y/${LARGO.toFixed(1)})*b*m; c += vec3(0.2, 0.9, 1.0)*exp(-abs(abs(q.x) - 1.5)*14.0)*0.8; } }
          float a = max(dentro, clamp(n + h*0.7, 0.0, 1.0)*(1.0 - smoothstep(0.45, 0.75, o))); c = c*dentro + e; c = mix(c, vec3(0.42, 0.09, 0.34), smoothstep(70.0, 150.0, vD)*0.6); gl_FragColor = vec4(c, a); }` })).renderOrder = -3;
    // las montañas de alambre: un aro con sus tríangulos oscuros y su malla encima
    const A = 120, B = 7, W = [], ix = [], ln = [], al = (a, b) => { const u = Math.cos(a), v = Math.sin(a), r = Math.sin(u * 5 + 1) * Math.cos(v * 6 + 2) * 0.5 + Math.sin(u * 13 + v * 9) * 0.28 + Math.sin(u * 23 - v * 27 + b) * 0.17; const sol = 1 - 0.72 * Math.exp(-(((Math.atan2(v, u) + 0.1) / 0.3) ** 2)); return Math.max(0, (6.5 + r * 9) * Math.sin(Math.PI * Math.min(1, b / (B - 1) * 0.62)) * sol); };
    for (let b = 0; b < B; b++) for (let a = 0; a < A; a++) { const an = a / A * Math.PI * 2, r = 78 + b * 7.5; W.push(Math.cos(an) * r, b ? al(an, b) : -0.06, Math.sin(an) * r); const p = b * A + a, q = b * A + (a + 1) % A; ln.push(p, q); if (b < B - 1) { ln.push(p, p + A); ix.push(p, q, p + A, q, q + A, p + A); } }
    const at = new THREE.Float32BufferAttribute(W, 3), S = new THREE.BufferGeometry(), L = new THREE.BufferGeometry(); S.setAttribute('position', at); S.setIndex(ix); L.setAttribute('position', at); L.setIndex(ln);
    malla(g, S, new THREE.MeshBasicMaterial({ color: '#150a2b', side: THREE.DoubleSide, fog: false, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 }));
    const hilos = new THREE.LineSegments(L, new THREE.ShaderMaterial({ uniforms: { uT }, vertexShader: 'varying float vY; varying float vR; void main(){ vY = position.y; vR = length(position.xz); gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.0); }', fragmentShader: 'varying float vY; varying float vR; uniform float uT; void main(){ vec3 c = mix(vec3(0.95, 0.16, 0.60), vec3(0.46, 0.34, 1.0), smoothstep(0.0, 11.0, vY)); c *= 0.75 + 0.35*sin(vR*0.35 - uT*1.3); gl_FragColor = vec4(c, 1.0); }' })); hilos.frustumCulled = false; g.add(hilos);
    // los cactus
    const piel = new THREE.ShaderMaterial({ uniforms: { uT }, vertexShader: 'attribute float aK; attribute vec3 aC; varying vec3 vN, vV, vC; varying float vK, vY; void main(){ vec4 w = instanceMatrix*vec4(position, 1.0), p = modelViewMatrix*w; vN = normalMatrix*mat3(instanceMatrix)*normal; vV = -p.xyz; vC = aC; vK = aK; vY = position.y; gl_Position = projectionMatrix*p; }',
      fragmentShader: `varying vec3 vN, vV, vC; varying float vK, vY; uniform float uT; void main(){ vec3 n = normalize(vN); float f = 1.0 - abs(dot(n, normalize(vV))), r = smoothstep(0.30, 0.66, f); vec3 c = mix(vec3(0.03, 0.04, 0.09) + vC*0.20, vC, r); c = mix(c, mix(vC, vec3(1.0), 0.7), smoothstep(0.68, 0.90, f)); c += vC*0.55*exp(-vY*2.2);
        if(vK > 1.5) c = mix(vec3(0.10, 0.02, 0.16), vec3(1.0, 0.45, 0.30), smoothstep(2.32, 2.58, vY)) + step(0.5, fract(vY*17.0))*vec3(0.12, 0.0, 0.10); else if(vK > 0.5) c = vec3(1.0, 0.92, 0.45);
        gl_FragColor = vec4(mix(c, vec3(0.42, 0.09, 0.34), smoothstep(70.0, 160.0, length(vV))*0.4), 1.0); }` });
    const grupos = [[], [], [], []], C = ['#ff3f9e', '#22f0e0', '#ff3f9e', '#a06bff'].map(x => { const n = parseInt(x.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }); let kk = 0;
    const libre = (x, z, d) => pts.every(p => (p.x - x) ** 2 + (p.z - z) ** 2 > (ANCHO / 2 + d) ** 2);
    const planta = (i, lado, d, cual) => { const p = pts[i], l = lados[i], x = p.x + l.x * lado * d, z = p.z + l.z * lado * d; if (!libre(x, z, 2.1)) return; const k = kk++, t = cual ?? (k % 11 === 4 ? 3 : [0, 1, 2, 0, 1][k % 5]), e = 0.95 + (k * 37 % 10) / 22; grupos[t].push([x, z, t === 3 ? Math.atan2(p.x - x - tan[i].x * 9, p.z - z - tan[i].z * 9) : k * 2.1, t === 3 ? 1.35 : e, C[k % 4]]); };
    for (let i = 4; i < N; i += 9) for (const l of [-1, 1]) planta(i, l, ANCHO / 2 + 3.4 + ((i * 7 + l * 3) % 6 + 6) % 6 * 0.9);
    for (let i = 134; i < 184; i += 4) for (const l of [-1, 1]) planta(i, l, ANCHO / 2 + 2.7); // la curva cerrada, entre cactus
    const o3 = new THREE.Object3D(); CUERPOS().forEach((geo, t) => { const l = grupos[t]; if (!l.length) return geo.dispose(); const m = new THREE.InstancedMesh(geo, piel, l.length), c = []; l.forEach(([x, z, r, e, col], j) => { o3.position.set(x, 0, z); o3.rotation.y = r; o3.scale.setScalar(e); o3.updateMatrix(); m.setMatrixAt(j, o3.matrix); c.push(...col); }); geo.setAttribute('aC', new THREE.InstancedBufferAttribute(new Float32Array(c), 3)); m.frustumCulled = false; g.add(m); });
    // las rodadoras
    const bola = new THREE.IcosahedronGeometry(0.62, 1), rod = CRUCES.map((i, n) => { const r = new THREE.Group(), giro = new THREE.Group(); r.add(giro); giro.add(new THREE.LineSegments(new THREE.WireframeGeometry(bola), new THREE.LineBasicMaterial({ color: '#ffd27a', fog: false })), new THREE.Mesh(bola, new THREE.MeshBasicMaterial({ color: '#1c0b1e' }))); giro.children[1].scale.setScalar(0.9);
      const som = new THREE.Mesh(new THREE.CircleGeometry(0.8, 10), new THREE.MeshBasicMaterial({ color: '#ff9a3c', transparent: true, opacity: 0.22, depthWrite: false })); som.rotation.x = -Math.PI / 2; som.position.y = 0.03; r.add(som); g.add(r); return { r, giro, i, n }; });
    return { rod, estelas: [] };
  }

  // Todo sale del reloj de la carrera, para que en dos teléfonos crucen igual
  function rodar(C, golpear) {
    for (const o of C.pista.neon.rod) {
      const P = C.pista, T = 6.4 + o.n * 0.9, f = (C.reloj / T + o.n * 0.37) % 1, ida = Math.floor(C.reloj / T + o.n * 0.37) % 2 ? -1 : 1, lat = ida * (f * 34 - 17), p = P.pts[o.i], l = P.lados[o.i], salto = Math.abs(Math.sin(f * 22)) * 0.75;
      o.r.position.set(p.x + l.x * lat, 0, p.z + l.z * lat); o.giro.position.y = 0.6 + salto; o.giro.rotation.set(0, Math.atan2(l.x, l.z), 0); o.giro.rotateX(ida * f * 40); o.r.visible = true;
      if (C.intro > 0 || C.fin !== null) continue;
      for (const k of C.k) if (!k.remoto && !(k.libreRod > C.reloj) && Math.abs(k.y - salto) < 1.1 && Math.hypot(k.x - o.r.position.x, k.z - o.r.position.z) < 1.25) { k.libreRod = C.reloj + 2; golpear(k); }
    }
  }
  // ¿va sobre una flecha de luz?
  function luz(k, lat) { return k.y === 0 && LUCES.some(q => k.i >= q.i && k.i <= q.i + LARGO && Math.abs(lat - q.l) < 1.7); }

  // la estela: dos listones que siguen a las llantas de atrás
  const LISTON = 26;
  function estela(C, k) {
    const n = LISTON * 4, G = new THREE.BufferGeometry(), pos = new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage), a = new Float32Array(n), I = [];
    for (let b = 0; b < 2; b++) for (let i = 0; i < LISTON; i++) { const v = (b * LISTON + i) * 2; a[v] = a[v + 1] = i / (LISTON - 1); if (i < LISTON - 1) I.push(v, v + 1, v + 2, v + 1, v + 3, v + 2); }
    G.setAttribute('position', pos); G.setAttribute('aA', new THREE.BufferAttribute(a, 1)); G.setIndex(I); const col = new THREE.Color(k.m.col.piel).convertLinearToSRGB(), h = {}; col.getHSL(h); col.setHSL(h.h, Math.max(0.95, h.s), 0.55);
    const m = new THREE.Mesh(G, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uC: { value: new THREE.Vector3(col.r, col.g, col.b) }, uF: { value: 0 } }, vertexShader: 'attribute float aA; varying float vA; void main(){ vA = aA; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.0); }', fragmentShader: 'varying float vA; uniform vec3 uC; uniform float uF; void main(){ float a = (1.0 - vA)*(1.0 - vA); gl_FragColor = vec4(mix(uC, vec3(1.0), 0.04 + uF*0.4)*a*(0.85 + uF*0.5), a); }' }));
    m.frustumCulled = false; C.pista.g.add(m); return { m, puntos: [], k, queda: 0 };
  }
  function estelas(C, dt) {
    const E = C.pista.neon.estelas; if (!E.length) for (const k of C.k) E.push(estela(C, k));
    for (const e of E) {
      const k = e.k, sx = Math.cos(k.h), sz = -Math.sin(k.h), ax = k.x - Math.sin(k.h) * 0.75, az = k.z - Math.cos(k.h) * 0.75, ya = [ax, az, sx, sz, k.y + 0.06], p = e.puntos; e.queda -= dt;
      if (!p.length || e.queda <= 0) { p.unshift(ya); e.queda = 0.032; if (p.length > LISTON) p.pop(); } else p[0] = ya;
      const v = e.m.geometry.attributes.position; for (let b = 0; b < 2; b++) for (let i = 0; i < LISTON; i++) { const q = p[Math.min(i, p.length - 1)], c = (b ? 0.58 : -0.58), w = 0.11 * (1 - i / LISTON * 0.6), j = (b * LISTON + i) * 2; v.setXYZ(j, q[0] + q[2] * (c - w), q[4], q[1] + q[3] * (c - w)); v.setXYZ(j + 1, q[0] + q[2] * (c + w), q[4], q[1] + q[3] * (c + w)); }
      v.needsUpdate = true; e.m.material.uniforms.uF.value = k.turbo > 0 ? 1 : 0; e.m.visible = p.length > 2;
    }
  }
  return { PISTA, RAMPAS, armar, rodar, luz, estelas };
})();
