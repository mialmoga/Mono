// La primera vez: «Elige tu experiencia». En Aventura se ve la película del Maestro, que huye con un huevo y te lo deja encargado.
// Está hecha de tomas. Cada una acomoda todo desde cero, para que saltarse una no descomponga la que sigue.
// El huevo que entrega es el tuyo, y hereda algo del Maestro. Nadie lo dice.
window.Prologo = (() => {
  const TAU = Math.PI * 2, suave = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, entre = (x, a, b) => Math.max(a, Math.min(b, x)), mezcla = (a, b, k) => a + (b - a) * k;
  const G = Drama.gestos, el = (tag, clase, texto) => { const o = document.createElement(tag); if (clase) o.className = clase; if (texto) o.textContent = texto; return o; };
  let P = null, hoja = null, H = {}, musica = null;

  // --- La hoja: tapa todo el teléfono ---
  function pantalla() {
    hoja = el('div'); hoja.id = 'prologo'; hoja.hidden = true; H = { cine: el('div', 'pcine'), tapa: el('div', 'pvelo'), texto: el('p', 'ptexto'), salta: el('button', 'psalta', 'Saltar'), panel: el('div', 'ppanel') };
    H.salta.onclick = e => { e.stopPropagation(); if (P) acabar(); }; hoja.append(H.cine, H.tapa, H.texto, H.salta, H.panel); document.body.append(hoja);
    hoja.addEventListener('click', () => { if (P?.S && P.d > 0.5 && !P.tomas[P.i][3]) sigue(); });
    // el dedo, para las tomas donde se juega
    const mueve = e => { const D = P?.dedo; if (!D || !P.S) return; if (e.type === 'pointerdown') { if (e.target.closest('button')) return; D.abajo = true; D.id = e.pointerId; D.x0 = e.clientX; D.y0 = e.clientY; D.toque = true; } else if (D.id !== e.pointerId) return; D.x = e.clientX; D.y = e.clientY; if (['pointerup', 'pointercancel'].includes(e.type)) { D.abajo = false; D.id = null; } }; for (const n of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) hoja.addEventListener(n, mueve);
  }
  const velo = (color, a) => { H.tapa.style.background = color; H.tapa.style.opacity = a; };

  // --- El reparto ---
  const persona = (semilla, x = {}) => ({ id: semilla, semilla, tipo: null, edad: 200, nacida: true, modo: 'eterno', perso: 'tranquilo', victorias: 0, n: { comida: 80, energia: 90, animo: 80, limpieza: 100 }, visto: Date.now(), ...x });
  function buscar(r, sirve, x) { let e; for (let i = 0; i < 900; i++) { e = persona(Math.floor(r() * 4294967295), x); const g = Criaturas.genesDe(e.semilla, null); if (g.ojos === 2 && !g.raro && sirve(e, g, Magia.elemento(e).id)) return e; } return e; }
  const azar = s => () => { s = s + 0x6D2B79F5 | 0; let x = Math.imul(s ^ s >>> 15, 1 | s); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
  const conBrazos = g => g.brazos && !['none', 'nada', false].includes(g.brazos);
  const PIELES = ['luchador', 'nahual', 'alebrije', 'medium', 'lobo', 'sabio', 'rockstar', 'ridiculo'], elMaestro = semilla => persona(semilla, { forma: PIELES[semilla % PIELES.length], perso: 'jugueton' }); // siempre trae una de las pieles secretas
  const maestroDe = semilla => elMaestro(buscar(azar(semilla ^ 0x4d4f4e4f), (e, g) => conBrazos(g) && !conAlas(e) && !conAletas(e)).semilla);
  function heredar(s, m) { // los ojos siempre, y además el color o de qué está hecho
    if (s.genes || s.nacida || Tardi.es(s)) return; const g = { ...Criaturas.genesDe(s.semilla, s.tipo) }, de = Criaturas.genesDe(m.semilla, null); g.iris = de.iris; g.mirada = de.mirada; if (s.semilla % 2) g.c1 = de.c1; else { g.m1 = de.m1; g.c3 = de.c3; }
    s.genes = g; s.maestro = { s: m.semilla }; Juego.guardar(); clave = ''; cambiar();
  }

  // --- El bosque ---
  const NOCHE = { niebla: '#141a3c', hoja: '#1f3f4a', tronco: '#2a2438', luz: '#8fa6ff', fuerza: 0.95, sol: '#b8c8ff', solF: 1.5 }, DIA = { niebla: '#ffcfa6', hoja: '#5fa35a', tronco: '#7a4f3a', luz: '#ffe3c4', fuerza: 1.5, sol: '#fff0cf', solF: 2.3 };
  const ruido = 'float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1)))*43758.5); } float ru(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); } float fb(vec2 p){ return ru(p)*0.55 + ru(p*2.1+7.0)*0.3 + ru(p*4.3+3.0)*0.15; }';
  const brillo = (() => { let x; return () => { if (x) return x; const c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }), g = c.getContext('2d'), d = g.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, '#fff'); d.addColorStop(0.25, 'rgba(255,255,255,.75)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 64, 64); return x = new THREE.CanvasTexture(c); }; })();
  const luzota = (color, k) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: brillo(), color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.scale.setScalar(k); return s; };

  function bosque(S) {
    const u = { uT: { value: 0 }, uDia: { value: 0 }, uZ: { value: 0 }, uRayo: { value: 0 }, uNiebla: { value: new THREE.Color() }, uFoco: { value: new THREE.Vector3(0, 0, 0) }, uFocoC: { value: new THREE.Color(0) } };
    const cielo = new THREE.Mesh(new THREE.SphereGeometry(44, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: u, vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.0); }',
      fragmentShader: `varying vec3 vD; uniform float uT, uDia, uRayo; uniform vec3 uNiebla; ${ruido}
        void main(){ vec3 d = normalize(vD); float e = d.y, az = atan(d.x, d.z); vec2 n = normalize(d.xz), q = d.xz/(max(e, 0.0)+0.32)*1.5;
          vec3 no = mix(vec3(0.075, 0.10, 0.27), vec3(0.012, 0.014, 0.06), smoothstep(0.0, 0.75, e)), di = mix(vec3(1.0, 0.70, 0.46), mix(vec3(0.98, 0.52, 0.55), vec3(0.36, 0.50, 0.86), smoothstep(0.22, 0.8, e)), smoothstep(0.0, 0.3, e));
          vec3 c = mix(no, di, uDia); vec2 s = vec2(az*38.0, e*40.0), k = floor(s); float es = step(0.965, h(k))*smoothstep(0.22, 0.0, length(fract(s)-0.5))*(0.6+0.4*sin(uT*3.0+h(k+3.0)*40.0)); c += es*(1.0-uDia)*smoothstep(0.05, 0.3, e);
          float nu = smoothstep(0.42, 0.78, fb(q+vec2(uT*0.05, 0.0))); c = mix(c, mix(vec3(0.05, 0.06, 0.15), vec3(1.0, 0.80, 0.70), uDia), nu*0.75*smoothstep(-0.05, 0.2, e)); c += uRayo*(0.25+nu)*vec3(0.55, 0.62, 1.0);
          vec3 lu = normalize(vec3(-0.30, 0.42, 1.0)); float m = distance(d, lu); c = mix(c, vec3(1.0, 0.96, 0.82)*(0.86+0.14*ru(d.xy*26.0)), smoothstep(0.125, 0.118, m)*(1.0-uDia)); c += vec3(0.45, 0.5, 0.8)*exp(-m*5.0)*(1.0-uDia)*0.6;
          vec3 so = normalize(vec3(0.0, 0.10, -1.0)); float g = distance(d, so); c = mix(c, vec3(1.0, 0.97, 0.85), smoothstep(0.17, 0.155, g)*uDia); c += vec3(1.0, 0.62, 0.30)*exp(-g*2.6)*uDia*0.75;
          float mo = 0.05+0.12*fb(n*2.6+5.0)+0.03*ru(n*9.0+20.0); c = mix(mix(uNiebla*1.0, mix(vec3(0.05, 0.07, 0.18), vec3(0.80, 0.48, 0.52), uDia), smoothstep(0.0, 0.1, e)), c, smoothstep(mo, mo+0.006, e)); c = mix(uNiebla, c, smoothstep(-0.02, 0.05, e));
          gl_FragColor = vec4(c, 1.0); }` })); cielo.renderOrder = -20; cielo.frustumCulled = false;
    const piso = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec3 vP; varying float vZ; void main(){ vec4 w = modelMatrix*vec4(position, 1.0); vP = w.xyz; vec4 v = viewMatrix*w; vZ = -v.z; gl_Position = projectionMatrix*v; }',
      fragmentShader: `varying vec3 vP; varying float vZ; uniform float uZ, uDia, uRayo, uT; uniform vec3 uNiebla, uFoco, uFocoC; ${ruido}
        void main(){ vec2 p = vec2(vP.x, vP.z - uZ); float ca = 1.0-smoothstep(1.0, 1.9, abs(p.x + 0.5*sin(p.y*0.35)) + 0.5*(ru(p*2.0)-0.5)), g = fb(p*3.0), mo = step(0.80, ru(p*7.0))*0.5;
          vec3 pa = mix(vec3(0.075, 0.15, 0.17), vec3(0.42, 0.58, 0.27), uDia), ti = mix(vec3(0.15, 0.13, 0.20), vec3(0.80, 0.58, 0.40), uDia); vec3 c = mix(pa*(0.7+0.6*g+mo*0.6), ti*(0.75+0.5*g), ca);
          float ch = smoothstep(0.62, 0.70, ru(p*1.1+9.0))*ca*(1.0-uDia); c = mix(c, vec3(0.10, 0.13, 0.30)+0.10*sin(p.y*9.0+uT*9.0), ch*0.8); c += uRayo*vec3(0.25, 0.3, 0.5)*(0.5+g+ch);
          float f = length(vP.xz-uFoco.xz); c += uFocoC*exp(-f*0.75)*(0.35+0.5*g); c = mix(c, uNiebla, smoothstep(9.0, 27.0, vZ)); gl_FragColor = vec4(c, 1.0); }` })); piso.rotation.x = -Math.PI / 2;
    S.add(cielo, piso);
    // árboles, piedras y matas: instanciados, y cuando el Maestro corre se van quedando atrás
    const mt = new THREE.MeshLambertMaterial({ flatShading: true }), mh = new THREE.MeshLambertMaterial({ flatShading: true }), N = 34, tr = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.13, 0.27, 2.2, 6).translate(0, 1.1, 0), mt, N), copas = [0, 1, 2].map(i => new THREE.InstancedMesh(new THREE.ConeGeometry(1.25 - i * 0.3, 1.7 - i * 0.15, 7).translate(0, 2.1 + i * 0.95, 0), mh, N)), pasto = new THREE.InstancedMesh(new THREE.ConeGeometry(0.07, 0.42, 3).translate(0, 0.18, 0), mh, 150), rocas = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.34), mt, 16);
    const r = azar(77), arb = Array.from({ length: N }, (_, i) => ({ x: (i % 2 ? 1 : -1) * (3.1 + r() * 6.5), z: -30 + i / N * 42, k: 0.85 + r() * 0.8, g: r() * 6, l: (r() - 0.5) * 0.16 })), mat = Array.from({ length: 150 }, () => ({ x: (r() < 0.5 ? 1 : -1) * (1.6 + r() * 6), z: -30 + r() * 42, k: 0.6 + r() * 1.1, g: r() * 6, l: (r() - 0.5) * 0.7 })), pie = Array.from({ length: 16 }, () => ({ x: (r() < 0.5 ? 1 : -1) * (1.7 + r() * 4), z: -30 + r() * 42, k: 0.4 + r() * 1.1, g: r() * 6, l: r() }));
    const estorba = (x, z, k) => { const cx = camara.position.x, cz = camara.position.z, dx = ojo.x - cx, dz = ojo.z - cz, q = entre(((x - cx) * dx + (z - cz) * dz) / (dx * dx + dz * dz || 1), 0, 1.05); return Math.hypot(x - cx - dx * q, z - cz - dz * q) < 1.3 * k + 0.75; };
    const o = new THREE.Object3D(), pon = (l, z, ...ms) => { l.forEach((a, i) => { let d = ((a.z + z + 30) % 42 + 42) % 42 - 30; o.position.set(a.x, 0, d); o.rotation.set(0, a.g, a.l); o.scale.setScalar(l === arb && estorba(a.x, d, a.k) ? 0 : a.k); o.updateMatrix(); ms.forEach(m => m.setMatrixAt(i, o.matrix)); }); ms.forEach(m => { m.instanceMatrix.needsUpdate = true; m.frustumCulled = false; }); };
    S.add(tr, ...copas, pasto, rocas);
    // lluvia
    const n = 420, pos = new Float32Array(n * 6), fa = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const x = (r() - 0.5) * 16, z = (r() - 0.5) * 16, f = r(); pos.set([x, 0, z, x + 0.03, 0.42, z], i * 6); fa.set([f, f], i * 2); }
    const gl = new THREE.BufferGeometry(); gl.setAttribute('position', new THREE.BufferAttribute(pos, 3)); gl.setAttribute('f', new THREE.BufferAttribute(fa, 1)); const ul = { uT: u.uT, uC: { value: new THREE.Vector3() }, uA: { value: 0 } };
    const lluvia = new THREE.LineSegments(gl, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: ul, vertexShader: 'attribute float f; uniform float uT; uniform vec3 uC; void main(){ vec3 p = position; p.y += mod(f*9.0 - uT*(11.0+f*4.0), 9.0) - 1.0; p.xz = mod(p.xz - uC.xz + 8.0, 16.0) - 8.0 + uC.xz; gl_Position = projectionMatrix*viewMatrix*vec4(p, 1.0); }', fragmentShader: 'uniform float uA; void main(){ gl_FragColor = vec4(0.62, 0.74, 1.0, uA); }' })); lluvia.frustumCulled = false; S.add(lluvia);
    const flores = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.075), new THREE.MeshBasicMaterial(), 90), cf = ['#ff9ec4', '#fff3a0', '#ffffff', '#c9a4ff'].map(x => new THREE.Color(x)); for (let i = 0; i < 90; i++) { o.position.set((r() < 0.5 ? 1 : -1) * (1.3 + r() * 5), 0.12 + r() * 0.12, 5 - r() * 22); o.rotation.set(r(), r(), r()); o.scale.setScalar(0.7 + r() * 0.8); o.updateMatrix(); flores.setMatrixAt(i, o.matrix); flores.setColorAt(i, cf[i % 4]); } S.add(flores);
    const amb = new THREE.AmbientLight(), so = new THREE.DirectionalLight(), atras = new THREE.DirectionalLight('#7fa0ff', 0); so.position.set(2.5, 5, 4); atras.position.set(-2, 3, -5); S.add(amb, so, atras); S.fog = new THREE.Fog('#141a3c', 9, 27);
    const c1 = new THREE.Color(), c2 = new THREE.Color(), va = (de, a, b, k) => de.copy(c1.set(a)).lerp(c2.set(b), k); let z0 = NaN;
    return { u, lluvia: ul, mover(dt, dia) {
      u.uT.value += dt; u.uDia.value = dia; pon(arb, u.uZ.value, tr, ...copas); if (z0 !== u.uZ.value) { z0 = u.uZ.value; pon(mat, z0, pasto); pon(pie, z0, rocas); } va(u.uNiebla.value, NOCHE.niebla, DIA.niebla, dia); S.fog.color.copy(u.uNiebla.value);
      va(mh.color, NOCHE.hoja, DIA.hoja, dia); va(mt.color, NOCHE.tronco, DIA.tronco, dia); va(amb.color, NOCHE.luz, DIA.luz, dia); amb.intensity = mezcla(NOCHE.fuerza, DIA.fuerza, dia) + u.uRayo.value * 1.6; va(so.color, NOCHE.sol, DIA.sol, dia); so.intensity = mezcla(NOCHE.solF, DIA.solF, dia); atras.color.set(dia > 0.5 ? '#ffb070' : '#7fa0ff'); atras.intensity = dia > 0.5 ? 2.2 : 1.6; flores.visible = dia > 0.5; ul.uA.value = 0.42 * (1 - dia); lluvia.visible = dia < 0.95; ul.uC.value.copy(camara.position); u.uRayo.value *= Math.exp(-dt * 7);
    } };
  }

  // --- Chispas, propias de la película ---
  function chispero(S) {
    const N = 520, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), tam = new Float32Array(N), v = new Float32Array(N * 3), vida = new Float32Array(N), dura = new Float32Array(N), t0 = new Float32Array(N), gr = new Float32Array(N); let i = 0; const c = new THREE.Color(), g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('tam', new THREE.BufferAttribute(tam, 1));
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uH: { value: 800 } }, vertexShader: 'attribute vec3 color; attribute float tam; uniform float uH; varying vec3 vC; void main(){ vC = color; vec4 p = modelViewMatrix*vec4(position, 1.0); gl_Position = projectionMatrix*p; gl_PointSize = tam*uH/max(0.3, -p.z); }', fragmentShader: 'varying vec3 vC; void main(){ vec2 q = abs(gl_PointCoord-0.5); float d = q.x+q.y; if(d > 0.5) discard; gl_FragColor = vec4(vC + smoothstep(0.25, 0.0, d)*0.5, 1.0); }' })); m.frustumCulled = false; S.add(m);
    return { m, echa(x, y, z, colores, n, f = 2, o = {}) { for (let k = 0; k < n; k++) { i = (i + 1) % N; const a = Math.random() * TAU, b = (o.sube ?? 0.6) + Math.random() * 0.8, w = f * (0.4 + Math.random() * 0.8); pos.set([x + (Math.random() - 0.5) * (o.ancho ?? 0.2), y + (Math.random() - 0.5) * (o.ancho ?? 0.2), z + (Math.random() - 0.5) * (o.ancho ?? 0.2)], i * 3); v.set([Math.cos(a) * w, b * w, Math.sin(a) * w + (o.vz || 0)], i * 3); c.set(colores[k % colores.length]); col.set([c.r, c.g, c.b], i * 3); t0[i] = (o.tam ?? 0.09) * (0.6 + Math.random() * 0.8); vida[i] = dura[i] = (o.dura ?? 0.8) * (0.6 + Math.random() * 0.7); gr[i] = o.peso ?? 5; } },
      mover(dt) { for (let k = 0; k < N; k++) { if (vida[k] <= 0) { tam[k] = 0; continue; } vida[k] -= dt; v[k * 3 + 1] -= gr[k] * dt; for (let a = 0; a < 3; a++) pos[k * 3 + a] += v[k * 3 + a] * dt; if (pos[k * 3 + 1] < 0.03) { pos[k * 3 + 1] = 0.03; v[k * 3 + 1] *= -0.35; } tam[k] = vida[k] > 0 ? t0[k] * Math.min(1, vida[k] / dura[k] * 1.6) : 0; } for (const a of ['position', 'color', 'tam']) g.attributes[a].needsUpdate = true; }, limpia() { vida.fill(0); } };
  }

  // --- Los actores ---
  function actor(S, e, esc) {
    const m = Criaturas.crear(e.semilla, e.tipo, e.genes); vestir(m, e); S.add(m.grupo); m.grupo.updateMatrixWorld(true); let y = 0; const v = new THREE.Vector3(); m.ojos.forEach(o => y = Math.max(y, o.getWorldPosition(v).y));
    const r = new THREE.Box3().setFromObject(m.grupo).max.z * esc;
    const s = new THREE.Mesh(new THREE.CircleGeometry(0.62, 18).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.32, depthWrite: false })); S.add(s);
    return { e, m, s, esc, r, h: (y || 0.9) * esc, el: Magia.elemento(e) };
  }
  // cada cuadro el actor empieza limpio y la toma le dice lo que cambia
  function pinta(a, x, y, z, ry, o = {}) {
    const g = a.m.grupo, esc = a.esc * (o.esc ?? 1), h = a.h * 0.75; g.visible = a.s.visible = true; andarFuera(a.m, a.e, x, z, o.paso ?? 0, o.anda ?? 0, ry, esc);
    g.position.y += y; if (o.rx) g.rotation.x += o.rx; if (o.rz) g.rotation.z += o.rz; if (o.sy) g.scale.y *= o.sy;
    if (o.rueda !== undefined) { g.rotation.set(o.rueda, ry, 0); g.position.set(x - Math.sin(ry) * Math.sin(o.rueda) * h, y + h - Math.cos(o.rueda) * h, z - Math.cos(ry) * Math.sin(o.rueda) * h); }
    if (o.ojos !== undefined) G.parpado(a.m, o.ojos); if (o.mira !== undefined) Facciones.mirar(a.m.ojos, o.mira); G.boca(a.m, P.habla === a ? (Math.sin(P.s * 17) > 0 ? 'open' : 'flat') : o.boca || 'flat'); if (o.brazo !== undefined) G.brazos(a.m, null, o.brazo);
    a.s.position.set(x, 0.02, z); a.s.scale.setScalar(entre(1 - y * 0.25, 0.1, 1) * esc * 1.05); a.s.material.opacity = 0.32 * entre(1 - y * 0.3, 0, 1); a.x = x; a.y = y; a.z = z;
  }
  const quita = (...l) => l.forEach(a => { a.m.grupo.visible = a.s.visible = false; });
  const cara = (a, cejas, ojitos) => { G.cejas(a.m, cejas); G.ojitos(a.m, ojitos || null); };

  // el huevo viaja en una cápsula de vidrio
  function capsula(S, col) {
    const g = new THREE.Group(), h = Criaturas.huevo(col), b = new THREE.Box3().setFromObject(h), k = 0.66 / (b.max.y - b.min.y), metal = Criaturas.toon('#5a6690'), aro = new THREE.MeshBasicMaterial({ color: '#8ff4ff' }), nido = new THREE.Group(); h.scale.setScalar(k); h.position.y = -b.min.y * k; nido.add(h); nido.position.y = 0.14;
    const v = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.86, 18, 1, true), Brillos.burbuja('#bff4ff', 0.10, 0.5)); v.position.y = 0.53; g.add(nido, v); for (const y of [0.06, 1.0]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(y > 0.5 ? 0.3 : 0.45, 0.45, 0.13, 18), metal), a = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.03, 6, 22).rotateX(Math.PI / 2), aro); t.position.y = y; a.position.y = y + (y > 0.5 ? -0.07 : 0.07); g.add(t, a); }
    const asa = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.035, 6, 14, Math.PI), metal); asa.position.y = 1.06; g.add(asa); const halo = luzota('#5fb8d8', 1.9); halo.material.opacity = 0.42; halo.position.y = 0.52; g.add(halo); S.add(g); return { g, nido, halo };
  }

  // --- La cámara: se le dice qué tan ancho y alto debe caber, y ella se aleja lo necesario (parado o acostado) ---
  const ojo = new THREE.Vector3(); let sacude = 0;
  function ver(x, y, z, az, elv, ancho, alto, inclina = 0) {
    const tv = Math.tan(camara.fov * Math.PI / 360), d = Math.max(ancho / (tv * camara.aspect), alto / (tv * 0.72)); ojo.set(x, y, z); const c = Math.cos(elv), q = () => (Math.random() - 0.5) * sacude;
    camara.position.set(x + Math.sin(az) * c * d + q(), Math.max(0.16, y + Math.sin(elv) * d + q()), z + Math.cos(az) * c * d); ojo.y -= alto * 0.10; camara.lookAt(ojo); if (inclina) camara.rotateZ(inclina);
  }
  const una = (k, f) => { if (!P.hecho[k]) { P.hecho[k] = 1; f(); } };
  const golpazo = (n, f = 1) => { sacude = Math.max(sacude, n); nota(150 * f, 38, 0.32, 0, 'sine'); nota(90 * f, 30, 0.4, 0.02, 'triangle'); };
  const trueno = () => { P.B.u.uRayo.value = 1; nota(75, 32, 1.3, 0.12, 'sawtooth'); nota(50, 28, 1.6, 0.25, 'triangle'); };
  const foco = (a, color, k) => { if (!P.B?.u) return; P.B.u.uFoco.value.set(a.x, 0, a.z); P.B.u.uFocoC.value.set(color).multiplyScalar(k); };
  function grito(texto, color) { hoja.querySelectorAll('.pgrito').forEach(x => x.remove()); const d = el('div', 'pgrito', texto); d.style.setProperty('--c', color); hoja.append(d); setTimeout(() => d.remove(), 1700); }
  const magia = (el_, modo, f, a, b) => { if (f <= 0 || f >= 1) return Magia.apagar(); Magia.cuadro(el_, modo, f, a, b); const k = modo === 2 ? f - 0.53 : f - 0.5; if (k > 0 && k < 0.05) sacude = Math.max(sacude, 0.16); };
  const EL = i => { const [id, ataque, final, a, b] = Magia.ELEMENTOS[i]; return { n: i, id, ataque, final, colores: [a, b] }; }, FUEGO = 0, AGUA = 1, RAYO = 2, HIELO = 3, PLANTA = 4, COSMICO = 6;

  // --- Las tomas: [segundos, textos [cuándo, quién, qué, voz], lo que pasa] ---
  const correr = (dt, v) => { P.B.u.uZ.value -= v * dt; P.paso += dt * v * 1.75; };
  const cargando = (x, z, ry, k = 1) => { P.C.g.visible = true; P.C.g.position.set(x + Math.sin(ry) * Math.max(0.55, P.M.r + 0.12) * k, P.M.h * 0.07 + Math.abs(Math.sin(P.paso)) * 0.07, z + Math.cos(ry) * Math.max(0.55, P.M.r + 0.12) * k); P.C.g.rotation.set(0, ry, Math.sin(P.paso) * 0.06); P.C.g.scale.setScalar(entre(P.M.h * 0.42, 0.33, 0.5)); };
  const enPiso = (x, z, rz = 0) => { P.C.g.visible = true; P.C.g.position.set(x, 0, z); P.C.g.rotation.set(0, 0.2, rz); P.C.g.scale.setScalar(0.62); };
  const HX = -1.15, HZ = 2.3; // donde deja el huevo mientras pelea
  const TOMAS = [
    [5.4, [[0.3, null, 'Hubo un Mono que aprendió a hablar con todos los elementos.'], [3.3, null, 'Solo queda él.']], (d) => {
      una('pon', () => { musica = null; velo('#05050f', 1); quita(P.M, ...P.E); P.C.g.visible = false; P.orbes.forEach(o => o.visible = true); }); velo('#05050f', d < 0.6 ? 1 - d / 0.6 * 0.0 : 0); P.negro = true; const k = suave((d - 3.4) / 1.8); P.orbes.forEach((o, i) => { const a = d * (1.1 + k * 5) + i * TAU / 4, r = 1.0 * (1 - k); o.position.set(Math.cos(a) * r, 1 + Math.sin(a) * r, 0); o.scale.setScalar((0.2 + 0.9 * suave((d - i * 0.35) / 0.8)) * (1 + 0.1 * Math.sin(d * 7 + i))); una('nota' + i, () => {}); if (d > i * 0.35) una('n' + i, () => nota([262, 330, 392, 523][i], [262, 330, 392, 523][i], 0.5, 0, 'triangle')); });
      ver(0, 1, 0, 0, 0, 1.5, 1.7); if (k > 0) una('sube', () => nota(160, 1300, 1.8, 0, 'sine')); if (d > 5.1) velo('#ffffff', (d - 5.1) / 0.3); }],
    [4.6, [[0.9, 'M', '¡Aguanta, chiquito! Ya casi.', 'susto']], (d, dt) => {
      una('pon', () => { musica = 'apuro'; quita(...P.E); trueno(); cara(P.M, 0.3); }); velo('#ffffff', Math.max(0, 1 - d * 3)); correr(dt, 7); pinta(P.M, Math.sin(d * 2) * 0.18, 0, 0, 0, { paso: P.paso, anda: 1, rx: 0.2, ojos: 1.1, mira: 0.6 }); cargando(P.M.x, 0, 0); if (d > 3) una('t2', trueno);
      P.ojosM.forEach((o, i) => { const k = suave((d - 2.2 - i * 0.35) / 0.3); o.visible = k > 0; o.position.set([-1.5, 1.5, 0.1][i], [1.1, 1.9, 1.5][i] + Math.sin(P.paso * 0.7 + i) * 0.12, -8 + d * 0.5); o.scale.set(1.2, k * (Math.sin(d * 3 + i * 2) > -0.96 ? 1 : 0.1) * 1.2, 1); }); if (d > 2.3) una('ge', () => Voces_('enojo', P.E[2], 0.7)); ver(P.M.x * 0.5, P.M.h * 0.95, 0, 0.32 - d * 0.10, 0.06, 1.15, 1.35, Math.sin(d * 9) * 0.012); }],
    [2.3, [], (d, dt) => { una('pon', () => { quita(...P.E); P.ojosM.forEach(o => o.visible = false); cara(P.M, 0.3); }); correr(dt, 7.5); pinta(P.M, 0, 0, 0, 0, { paso: P.paso, anda: 1, rx: 0.24, ojos: 0.9, mira: 0.6 }); cargando(0, 0, 0); if (Math.sin(P.paso) > 0.9 || Math.sin(P.paso) < -0.9) P.F.echa((Math.random() - 0.5) * 0.4, 0.06, -0.1, ['#9fc4ff', '#5f7fc0'], 2, 1.6, { vz: -4, tam: 0.05, dura: 0.5 }); ver(0, 0.62, 0.25, 1.45, 0.02, 1.0, 1.05); }],
    [4.6, [[0.7, 'M', 'No voltees.', 'serio'], [2.3, 'M', 'Bueno… tú no tienes cuello.', 'grave']], (d, dt) => { una('pon', () => { quita(...P.E); cara(P.M, 0.25); }); correr(dt, 6.5); const v = suave((d - 0.3) / 0.35) - suave((d - 1.5) / 0.35), b = suave((d - 2) / 0.4); pinta(P.M, 0, 0, 0, v * 1.9, { paso: P.paso, anda: 0.9, rx: 0.1 + b * 0.12, ojos: 1 - b * 0.25, mira: 0.7, boca: 'flat' }); cargando(0, 0, 0); if (d > 1.9) una('t', trueno); ver(0, P.M.h * 0.86, 0.3, 0.16, 0.10, 0.82, 0.95); }],
    [3.1, [[0.4, 'J', '¡Que no se escape con el huevo!', 'enojo']], (d, dt) => { una('pon', () => P.E.forEach(a => cara(a, 0.6))); correr(dt, 7.5); pinta(P.M, 0, 0, 4.6, 0, { paso: P.paso, anda: 1, rx: 0.2 }); cargando(0, 4.6, 0); P.E.forEach((a, i) => pinta(a, [-0.95, 1.25, 0.45][i], i === 1 ? 1.5 : 0, [0.5, 0.1, -0.9][i], 0, { paso: P.paso * [1.1, 1, 0.75][i] + i, anda: 1, rx: 0.25 })); ver(0, 1.15, 1.2, Math.PI + 0.28, 0.20, 2.35, 2.0); }],
    [6.4, [[2.6, 'J', 'Se acabó el camino, Maestro. Danos el huevo.', 'enojo']], (d, dt) => {
      una('pon', () => { musica = null; P.E.forEach(a => cara(a, 0.6)); cara(P.M, 0.2); }); const v = 7 * (1 - suave(d / 0.9)); correr(dt, v); pinta(P.M, 0, 0, 0, d > 1.9 ? suave((d - 1.9) / 0.4) * Math.PI : 0, { paso: P.paso, anda: Math.min(1, v / 4), rx: v > 1 ? 0.1 : 0, ojos: 1.15 }); cargando(0, 0, P.M.m.grupo.rotation.y);
      [[-1.25, 2.0, 0.55], [1.7, 1.2, 0.95], [0, -2.7, 1.55]].forEach(([x, z, cae], i) => { const a = P.E[i], k = entre((d - cae + 0.45) / 0.45, 0, 1); if (!k) return quita(a); pinta(a, x, (1 - k * k) * 6 + (i === 1 && k === 1 ? 0.35 : 0), z, i === 2 ? 0 : Math.PI, { sy: k === 1 ? 1 - 0.3 * Math.max(0, 1 - (d - cae) / 0.25) : 1.15, brazo: k < 1 ? 1.6 : 0.4 }); if (k === 1) una('cae' + i, () => { golpazo(i === 2 ? 0.5 : 0.24, i === 2 ? 0.7 : 1.2); P.F.echa(x, 0.1, z, ['#4a4668', '#7a7698', '#2c2a44'], i === 2 ? 34 : 16, i === 2 ? 3.2 : 2.2, { ancho: 0.7 }); }); }); if (d > 2.3) una('t', trueno);
      const g = d > 2.3 ? 1 : 0; if (g) { quita(P.E[0], P.E[1], P.M); P.C.g.visible = false; } ver(0, 0.9 + g * 0.35, mezcla(0.2, -1.6, g), g ? 0.35 : mezcla(0.9, 0.5, suave(d / 2.3)), mezcla(0.42, 0.12, g), g ? 1.25 : 2.3, mezcla(2.1, 1.6, g)); }],
    [5.4, [[0.5, 'M', 'Tienes razón. Se acabó.', 'serio'], [3.0, 'M', 'El de ustedes.', 'grave']], (d) => { una('pon', () => { cara(P.M, 0.55); quita(...P.E.slice(0, 2)); }); pinta(P.E[2], 0.55, 0, 3.4, Math.PI, {}); pinta(P.M, 0, 0, 0, 0.1, { ojos: d < 2.9 ? 0.35 : 0.72, mira: 0.7, sy: 1 + Math.sin(d * 2) * 0.01 }); cargando(0, 0, 0.1); quita(P.E[2]); if (d > 2.9) una('abre', () => { trueno(); musica = 'jefe'; nota(92, 58, 1.4, 0, 'sine'); }); ver(0, P.M.h * 0.94, 0.2, 0.34 - d * 0.05, -0.04, 0.85 - d * 0.03, 1.0 - d * 0.035); }],
    [4.4, [[0.5, 'M', 'Cierra los ojitos. Esto va a hacer ruido.', 'mimo']], (d) => { una('pon', () => { quita(...P.E); cara(P.M, -0.2); }); const k = suave(d / 0.5); pinta(P.M, HX + 0.5, 0, HZ - 0.95, -0.15, { rx: 0.34 * k - 0.34 * suave((d - 3.2) / 0.5), ojos: 0.8, mira: 1, boca: 'smile' }); enPiso(HX, HZ, d > 3.3 ? Math.sin(d * 38) * 0.05 * Math.max(0, 4 - d) : 0); P.C.g.position.y = (1 - k) * 0.5; if (d > 0.45) una('toca', () => nota(420, 160, 0.09, 0, 'triangle')); if (d > 3.3) una('toc', () => { SONIDOS_toc(); }); ver(HX + 0.25, 0.8, HZ - 0.3, 0.3, 0.10, 0.95, 1.15); }],
    // 1: hielo
    [6.6, [[3.5, 'M', 'Abrígate.', 'grave']], (d) => {
      const a = P.E[0], pega = 0.9 + 0.53 * 2.4; una('pon', () => { musica = 'jefe'; cara(P.M, 0.5); cara(a, 0.6); quita(P.E[1], P.E[2]); P.hielo.visible = false; Voces_('rugido', a); }); enPiso(HX, HZ); const k = suave(d / 1.0), roto = d >= 5.0, f = d - 5.0;
      pinta(P.M, -0.1, 0, 1.0, Math.PI - 0.2, { brazo: d > 0.6 && d < 3.2 ? 1.5 : d > 4.6 && d < 5.1 ? 1.2 : 0.1, rx: d > 0.7 && d < 2.2 ? -0.1 : 0 });
      if (!roto) { const c = d >= pega; pinta(a, 0.35, 0, mezcla(-7, -2.2, k), 0, { paso: Math.min(d, pega) * 9, anda: c ? 0 : 1, rx: 0.15, ojos: c ? 1.4 : 0.8, boca: 'open', brazo: 1.4 }); if (c) una('congela', () => { P.hielo.visible = true; P.hielo.position.set(0.35, a.h * 0.72, -2.2); P.F.echa(0.35, 1, -2.2, ['#ffffff', '#9fe4ff', '#5cc8f2'], 50, 3.4); [1400, 1900, 2500].forEach((n, i) => nota(n, n * 0.8, 0.14, i * 0.05, 'triangle')); }); }
      else { una('truena', () => { P.hielo.visible = false; P.F.echa(0.35, 1, -2.2, ['#ffffff', '#9fe4ff', '#d8f6ff'], 90, 5, { tam: 0.13 }); golpazo(0.3, 1.6); [2300, 1700, 1200, 2600].forEach((n, i) => nota(n, n * 0.5, 0.1, i * 0.04, 'triangle')); Voces_('dolor', a, 1.2); cara(a, null, 'xx'); }); alCielo(a, f, 0.35, -2.2, 1.5); }
      if (d > 4.7) una('tic', () => nota(1500, 900, 0.05, 0, 'square')); if (d > 1) una('g', () => grito(EL(HIELO).final, EL(HIELO).colores[0])); foco({ x: 0.35, z: -2.2 }, '#3fb8ff', d > 1.6 && d < 3.6 ? 0.6 : 0.1); magia(EL(HIELO), 2, (d - 0.9) / 2.4, { x: P.M.x, y: 0.3, z: 1 }, { x: 0.35, y: 0.1, z: -2.2 });
      const c = suave((d - 3.3) / 0.3) * (1 - suave((d - 4.7) / 0.3)); ver(mezcla(0.1, -0.1, c), mezcla(1.0, P.M.h, c), mezcla(-0.6, 1.0, c), mezcla(0.15, Math.PI - 0.7, c), mezcla(0.26, 0.02, c), mezcla(1.75, 1.05, c), mezcla(1.9, 1.25, c)); }],
    // 2: rayo, con el tiempo detenido
    [7.4, [[1.7, 'M', 'Muy lento.', 'serio'], [5.7, 'M', 'Tan alto para tan poquito.', 'risa']], (d) => {
      const a = P.E[1], quieto = suave((d - 1.1) / 0.25) - suave((d - 3.3) / 0.25); una('pon', () => { cara(P.M, 0.4); cara(a, 0.6); quita(P.E[0], P.E[2]); P.hielo.visible = false; Voces_('rugido', a, 1.1); }); enPiso(HX, HZ); const sal = d - 3.6, pega = 3.7 + 0.53 * 2.4, cayo = d - pega, ax = 0.5, az = -2.0;
      const esq = suave((d - 0.9) / 0.4) - suave((d - 3.4) / 0.4), br = sal > 0 && sal < 2 ? Math.sin(entre(sal / 1.9, 0, 1) * Math.PI) * 2.5 : 0; pinta(P.M, -0.1, br, 1.0 - (sal > 0 ? suave(sal / 1.9) * 0.7 : 0), Math.PI - 0.25, { rx: -1.0 * esq, brazo: esq * 1.7 + (br ? 1.8 : 0), ojos: esq > 0.5 ? 0.6 : 1, boca: esq > 0.5 ? 'smile' : 'flat' }); if (sal > 0) una('brinca', () => { nota(180, 620, 0.28, 0, 'square'); P.F.echa(-0.1, 0.1, 1, ['#4a4668', '#7a7698'], 14, 2); });
      if (cayo < 0) pinta(a, ax, 1.7 - suave(d / 0.9) * 0.3 + Math.sin(d * 3 * (1 - quieto)) * 0.05, mezcla(-6, az, suave(d / 0.9)), 0, { rx: 0.35, brazo: 1.5, boca: 'open' }); else { una('frie', () => { cara(a, null, 'xx'); golpazo(0.35, 1.5); Voces_('dolor', a, 1.2); P.F.echa(ax, 1.5, az, ['#ffffd0', '#ffcf0a', '#ffffff'], 60, 4.2); }); const y = Math.max(0, 1.4 - 5 * cayo * cayo); pinta(a, ax, y, az, 0.6, y > 0 ? { rueda: cayo * 5 } : { rueda: -1.45, boca: 'open' }); if (y === 0) { una('suelo', () => { golpazo(0.25); P.F.echa(ax, 0.1, az, ['#4a4668', '#7a7698'], 18, 2.2); }); if (Math.random() < 0.3) P.F.echa(ax, 0.5, az, ['#6a6680', '#3c3a55'], 1, 0.5, { peso: -1, dura: 1.2, tam: 0.12 }); } }
      if (d < 3.6) { const f = d < 1.15 ? (d - 0.35) / 0.8 * 0.40 : d < 3.3 ? 0.40 + (d - 1.15) * 0.025 : 0.46 + (d - 3.3) * 1.8; magia(a.el, 1, f, { x: ax, y: 1.2, z: az }, { x: -0.4, y: 1.1, z: 1.6 }); } else magia(EL(RAYO), 2, (d - 3.7) / 2.4, { x: P.M.x, y: br, z: P.M.z }, { x: ax, y: Math.max(0, a.y), z: az }); if (sal > 0) una('g', () => grito(EL(RAYO).final, '#d99a00')); if (d > 1.1) una('para', () => { musica = null; nota(700, 60, 1.1, 0, 'sine'); }); if (d > 3.3) una('sigue', () => { musica = 'jefe'; nota(90, 900, 0.3, 0, 'sawtooth'); }); foco(a, '#ffd24a', cayo > -0.2 && cayo < 0.8 ? 0.8 : 0); P.lento = quieto;
      const v = suave((d - 1.1) / 2.3), c = d > 5.5 ? 1 : 0; if (d < 3.5) ver(0, 1.05, mezcla(-0.5, 0.9, suave((d - 0.9) / 0.4)), 0.17 + v * TAU, 0.22 - quieto * 0.12, mezcla(1.7, 1.45, quieto), mezcla(1.9, 1.6, quieto)); else ver(mezcla(0.15, P.M.x, c), mezcla(1.55, P.M.h, c), mezcla(-0.6, P.M.z, c), c > 0.5 ? Math.PI + 0.75 : 0.15, mezcla(0.14, 0.02, c), mezcla(1.75, 1.05, c), mezcla(2.3, 1.25, c)); }],
    // 3: el jefe le gana
    [7.2, [[0.4, 'J', '¿Eso es todo? Ya estás viejo, Maestro.', 'risa'], [5.6, 'J', 'El huevo es mío.', 'enojo']], (d) => {
      const a = P.E[2], pega = 2.7 + 0.53 * 2.4, w = d - pega; una('pon', () => { cara(P.M, 0.2); cara(a, 0.6); quita(P.E[0], P.E[1]); P.lento = 0; }); enPiso(HX, HZ); pinta(a, 0.35, 0, mezcla(-5.5, -2.1, suave(d / 2.2)), 0, { paso: d * 5, anda: d < 2.2 ? 0.8 : 0, brazo: d > 2.6 && d < 5 ? 1.6 : 0.2 }); if (d < 2.2 && Math.sin(d * 5) > 0.97) sacude = 0.1;
      if (w < 0) pinta(P.M, 0, 0, 0.8, Math.PI - 0.1, { rx: d > 2.7 ? -0.12 : 0, brazo: d > 2.7 ? 1.2 : 0.2 }); else { una('ay', () => { cara(P.M, null, '><'); golpazo(0.6, 0.8); Voces_('dolor', P.M, 1.2); musica = null; }); const k = entre(w / 0.8, 0, 1); pinta(P.M, 0.3 * k, Math.sin(k * Math.PI) * 1.5, 0.8 + k * 1.9, Math.PI, { rueda: k < 1 ? -k * (TAU + 1.4) : -1.4, boca: 'open' }); if (k === 1) una('cae', () => { golpazo(0.35); P.F.echa(0.3, 0.1, 2.7, ['#4a4668', '#7a7698'], 24, 2.4); }); }
      if (d > 2.7) una('g', () => grito(a.el.final, a.el.colores[0])); magia(a.el, 2, (d - 2.7) / 2.4, { x: a.x, y: 0.5, z: a.z }, { x: 0, y: 0.1, z: 0.8 }); foco({ x: 0, z: 0.8 }, a.el.colores[1], w > -0.2 && w < 0.9 ? 0.7 : 0); const c = d > 5.3 ? 1 : 0; if (c) quita(P.M); const i = 1 - suave((d - 2.2) / 0.4); ver(0.2 * (1 - c) + a.x * c, mezcla(mezcla(1.0, a.h * 0.9, i), a.h * 0.95, c), mezcla(mezcla(0, a.z, i), a.z, c), mezcla(0.16, 0.1, Math.max(c, i)), mezcla(0.22, -0.05, Math.max(c, i)), mezcla(1.7, 1.25, Math.max(c, i)), mezcla(2.0, 1.45, Math.max(c, i))); }],
    [6.6, [[3.1, 'M', 'Con él…', 'dolor'], [4.8, 'M', '…no.', 'grave']], (d) => {
      const a = P.E[2], k = suave(d / 3), de = suave((d - 3) / 1.6); una('pon', () => { cara(P.M, -0.2); cara(a, 0.6); quita(P.E[0], P.E[1]); }); pinta(P.M, 1.0, 0, 2.5, -1.9, { rueda: mezcla(1.35, 0.35, de), ojos: d < 2.6 ? 0.12 : 0.7, mira: 0.7 }); pinta(a, mezcla(0.35, HX + 0.25, k), 0, mezcla(-2.1, HZ - 1.5, k), mezcla(0, -0.1, k), { paso: d * 5, anda: d < 3 ? 0.7 : 0, brazo: d > 2.6 ? 1.3 : 0, rx: d > 2.6 ? 0.2 : 0, boca: 'smile' }); enPiso(HX, HZ, Math.sin(d * 40) * 0.05 * (d > 1.6 ? 1 : 0)); if (d < 3 && Math.sin(d * 5) > 0.97) sacude = 0.09; if (d > 1.7) una('toc', SONIDOS_toc); if (d > 2.7) una('toc2', SONIDOS_toc); P.C.halo.scale.setScalar(2 + Math.sin(d * 8) * 0.5); if (d > 4.7) una('ya', () => { cara(P.M, 0.7); trueno(); nota(70, 55, 1.4, 0, 'sine'); });
      const c = suave((d - 2.9) / 0.35); ver(mezcla(-0.1, 0.8, c), mezcla(0.8, 0.62, c), mezcla(2.0, 2.5, c), mezcla(0.15, -1.55, c), mezcla(0.10, 0.03, c), mezcla(1.65, 0.85, c), mezcla(1.6, 1.0, c)); }],
    [6.4, [], (d) => { // junta los cuatro
      const a = P.E[2]; una('pon', () => { cara(P.M, 0.7); cara(a, 0.5); quita(P.E[0], P.E[1]); P.orbes.forEach(o => o.visible = true); nota(90, 1400, 5, 0, 'sawtooth'); }); enPiso(HX, HZ); const n = Math.min(3, Math.floor(d / 1.05)), k = d / 5.2, y = suave(d / 5) * 0.8; pinta(P.M, 0.6, y, 2.0, Math.PI, { ojos: 0.62, mira: 0.7, brazo: suave(d / 1.2) * 1.8, sy: 1 }); pinta(a, HX + 0.4, 0, mezcla(HZ - 1.5, -2.2, suave((d - 3.6) / 0.8)), 0.4, { ojos: 1.3, boca: 'flat', brazo: 0.6 });
      const cu = [FUEGO, AGUA, PLANTA, RAYO]; P.orbes.forEach((o, i) => { const e = suave((d - i * 1.05) / 0.4), g = d * (2.2 + d * 0.5) + i * TAU / 4; o.position.set(0.6 + Math.cos(g) * 1.05, y + P.M.h * 0.8 + Math.sin(g * 0.7 + i) * 0.45, 2 + Math.sin(g) * 1.05); o.scale.setScalar(e * (1.1 + Math.sin(d * 12 + i) * 0.15)); if (e > 0) una('o' + i, () => { const c = EL(cu[i]).colores; P.F.echa(o.position.x, o.position.y, o.position.z, c, 26, 2.6); nota([262, 330, 392, 523][i], [524, 660, 784, 1046][i], 0.4, 0, 'triangle'); sacude = 0.12; foco(P.M, c[0], 0.9); }); }); if (Math.random() < 0.5) P.F.echa(0.6, 0.05, 2, EL(cu[n]).colores, 2, 1.2, { peso: -5, ancho: 1.8, dura: 0.9 });
      if (d < 5) { const f = d % 1.05 / 1.05; magia(EL(cu[n]), 0, 0.2 + f * 0.75, { x: 0.6, y: y + 0.2, z: 2 }, { x: 0.6, y: 0, z: -4 }); } else { Magia.apagar(); una('ay', () => { cara(a, null, '><'); Voces_('susto', a, 1.2); }); } sacude = Math.max(sacude, 0.02 + k * 0.05); if (d < 5) ver(0.6, y + P.M.h * 0.8, 2, Math.PI + 0.7 - d * 0.62, 0.02 + d * 0.02, 1.35 - k * 0.15, 1.55); else ver(a.x, a.h * 0.95, a.z, 0.1, 0, 1.15, 1.25); }],
    [3.4, [], (d) => { const a = P.E[2], pega = 0.53 * 2.4, w = d - pega; una('pon', () => { cara(P.M, 0.7); cara(a, null, '><'); quita(P.E[0], P.E[1]); P.orbes.forEach(o => o.visible = false); musica = null; grito('¡TODOS A LA VEZ!', '#5b4dff'); Voces_('rugido', P.M, 1.3); }); enPiso(HX, HZ); pinta(P.M, 0, 0.6 * (1 - suave((d - 1.6) / 0.6)), 1.6, Math.PI - 0.1, { brazo: 1.8, rx: -0.12 }); if (w < 0) pinta(a, 0.3, 0, -2.2, 0, { ojos: 1, brazo: 1.5, boca: 'open' }); else { una('pum', () => { golpazo(0.9, 0.6); Voces_('dolor', a, 1.3); P.F.echa(0.3, 1.2, -2.2, ['#ff3b0a', '#0a6dff', '#12a83a', '#ffcf0a', '#ffffff'], 160, 6.5, { tam: 0.15 }); cara(a, null, 'xx'); }); alCielo(a, w, 0.3, -2.2, 1.6); }
      magia(EL(COSMICO), 2, d / 2.4, { x: 0, y: 0.7, z: 1.6 }, { x: 0.3, y: 0.3, z: -2.2 }); foco({ x: 0.3, z: -2 }, '#ff9bf0', 1.2); velo('#ffffff', suave((w - 0.9) / 0.6)); ver(0.15, 1.1, -0.5, 0.28, 0.24, 1.75, 2.1); }],
    // --- amanece ---
    [5, [[2, 'M', 'Fiu… ya no estoy para estos trotes.', 'fiu']], (d) => { una('pon', () => { musica = null; quita(...P.E); cara(P.M, -0.25); P.F.limpia(); [0, 0.5, 0.9, 1.7, 2.1].forEach(x => nota(2300 + Math.random() * 700, 3100, 0.07, 0.6 + x, 'sine')); }); P.dia = 1; velo('#ffffff', 1 - suave(d / 1.6)); enPiso(HX, HZ); P.C.halo.scale.setScalar(1.6); pinta(P.M, 0.3, 0, 0.4, 0.15, { sy: 0.94 + Math.sin(d * 5) * 0.03, rx: 0.12, ojos: d > 2.5 ? 0.6 : 0.15, boca: 'open' }); foco(P.M, '#000000', 0); ver(-0.2, 0.95, 0.9, 0.25 - d * 0.03, 0.10, 1.6, 1.6); }],
    [3.6, [], (d) => { una('pon', () => { musica = 'mar'; quita(...P.E); cara(P.M, null); }); P.dia = 1; const k = suave(d / 1.1), a = suave((d - 1.7) / 1.8); if (d < 1.6) { pinta(P.M, mezcla(0.3, HX + 0.1, k), 0, mezcla(0.4, HZ - 0.95, k), mezcla(-0.6, 0, suave((d - 0.8) / 0.4)), { paso: d * 9, anda: 1 - suave((d - 0.8) / 0.3), rx: 0.3 * suave((d - 1) / 0.3), boca: 'smile' }); enPiso(HX, HZ); } else { P.paso = d * 7; pinta(P.M, mezcla(HX, 0, a), 0, mezcla(HZ - 0.95, 3.2, a), 0.35 * (1 - a), { paso: P.paso, anda: 1 - suave((a - 0.9) / 0.1), boca: 'smile' }); cargando(P.M.x, P.M.z, 0); } ver(-0.45 * (1 - a), 0.85, mezcla(1.6, 2.6, a), 0.1, 0.06, 1.35, 1.35); }],
    [5.4, [[0.5, 'M', 'Ah… ahí estás.', 'feliz'], [2.4, 'M', 'Te estaba buscando a ti.', 'grave']], (d) => platica(d, d < 1.8 ? 1.25 : 0.95, -0.1)],
    [6.3, [[0.4, 'M', 'Soy el último Maestro de los elementos.', 'serio'], [3.6, 'M', 'Y van a venir más como esos.', 'grave']], (d) => platica(d, 0.85, -0.2)],
    [6, [[0.4, 'M', 'A mí ya me conocen. A ti no.', 'grave'], [3.1, 'M', 'Eres su única esperanza.', 'honor']], (d) => platica(d, 0.95, -0.25)],
    [7, [[0.4, 'M', 'Cuídalo. Entrénalo. Que sea fuerte.', 'serio'], [3.6, 'M', 'Y que sea bueno. Eso cuesta más.', 'honor']], (d) => platica(d, 0.95, -0.2)],
    [9.4, [[0.6, 'M', 'Come bien. Hazle caso.', 'mimo'], [3.2, 'M', 'Y si truena, no te asustes. Soy yo, saludando.', 'mimo']], (d) => { una('pon', () => { quita(...P.E); cara(P.M, -0.3); }); P.dia = 1; const k = suave(d / 0.6), t_ = suave((d - 6.5) / 0.9) - suave((d - 8.7) / 0.5); pinta(P.M, 0, 0, 3.2, 0.5, { rx: 0.16 * k + 0.16 * t_, ojos: t_ > 0.5 ? 0.1 : 0.8, mira: 1, boca: 'smile' }); cargando(0, 3.2, 0.5, 1 - 0.12 * t_); P.C.g.position.y += k * 0.14 * P.M.h; P.C.g.rotation.z = d > 7.3 && d < 8.1 ? Math.sin(d * 34) * 0.06 : 0; if (d > 7.3) una('toc', SONIDOS_toc); P.C.halo.scale.setScalar(1.8 + t_ * 1.2); if (Math.random() < 0.12) P.F.echa((Math.random() - 0.5) * 1.6, 2.4, 3.2, ['#ffd3e6', '#fff3c0'], 1, 0.3, { peso: 0.5, dura: 3, tam: 0.06 }); ver(0.18, P.M.h * 0.78, 3.4, -0.35, 0.04, 0.95 - d * 0.01, 1.05); }],
    [4.6, [[0.4, 'M', 'Lo dejo en buenas manos.', 'feliz']], (d) => { una('pon', () => { quita(...P.E); cara(P.M, -0.15); }); P.dia = 1; pinta(P.M, 0, 0, 3.2, 0, { ojos: 0.9, brazo: 0.9 * suave((d - 0.6) / 0.5), boca: 'smile' }); cargando(0, 3.2, 0); ver(0, P.M.h * 0.82, 3.2, 0, 0.04, 1.0, 1.1); const k = suave((d - 1) / 2.6); P.C.g.position.lerp(ojo.copy(camara.position).add(new THREE.Vector3(0, -0.52, -1.25)), k * 0.94); P.C.g.rotation.y = d * 0.8; if (d > 1.1) una('va', () => nota(392, 784, 1.6, 0, 'sine')); }],
    [8.2, [], (d) => { una('pon', () => { quita(...P.E); cara(P.M, null); P.C.g.visible = false; }); P.dia = 1; const v = suave((d - 3.6) / 0.5) - suave((d - 5.7) / 0.5), an = d < 3.5 ? d : 3.5 + Math.max(0, d - 6.1); pinta(P.M, 0.12 * Math.sin(an), 0, 2.2 - an * 1.25, Math.PI + v * 2.6, { paso: an * 6, anda: 1 - v, brazo: v > 0.8 ? 1.3 + Math.sin(d * 12) * 0.4 : undefined, boca: 'smile' }); if (d > 4.2) una('adios', () => Voces_('feliz', P.M, 0.6)); velo('#fff6df', suave((d - 6.4) / 1.6)); ver(0, 1.15, 0, 0, 0.05, 1.7, 1.9); }]
  ];
  // de frente, mirándote a ti
  function platica(d, ancho, ce) { una('pon', () => { quita(...P.E); cara(P.M, ce); }); P.dia = 1; velo('#fff', 0); pinta(P.M, 0, 0, 3.2, Math.sin(d * 0.8) * 0.06, { ojos: (d + 1) % 3.1 < 0.12 ? 0.1 : 0.95, mira: 0.95, rx: 0.03 + Math.sin(d * 1.7) * 0.015, boca: 'smile' }); cargando(0, 3.2, 0); if (Math.random() < 0.08) P.F.echa((Math.random() - 0.5) * 2, 2.4, 2.6, ['#ffd3e6', '#fff3c0'], 1, 0.3, { peso: 0.5, dura: 3, tam: 0.05 }); ver(0, P.M.h * 0.84, 3.3, 0.12 - d * 0.02, 0.02, ancho - d * 0.012, ancho + 0.1); }
  // sale volando hasta volverse estrellita
  function alCielo(a, f, x, z, alto) { if (f < 1.15) { const k = f / 1.15; pinta(a, x + k * 0.6, 0.5 + k * 8 * alto, z - k * 17, 0, { rueda: -f * 11, esc: 1 - k * 0.55 }); a.s.visible = false; } else { quita(a); una('ting', () => { P.estrella.visible = true; P.estrella.position.set(x + 0.6, 0.5 + 8 * alto, z - 17); [2093, 3136].forEach((n, i) => nota(n, n, 0.18, i * 0.06, 'sine')); }); const q = Math.max(0, 1 - Math.abs(f - 1.4) / 0.28); P.estrella.scale.setScalar(q * 2.6 + 0.001); P.estrella.material.rotation = f * 3; } }
  const Voces_ = (k, a, f = 1) => { if (!mudo && audio?.state === 'running') Voces.decir(audio, a.e, k, f, 0); }, SONIDOS_toc = () => { nota(320, 140, 0.07, 0, 'triangle'); nota(300, 130, 0.07, 0.16, 'triangle'); };

  // --- Proyección ---
  function medir() {
    if (!P?.S) return; const w = innerWidth, h = innerHeight, px = Math.round(Math.min(w * Math.min(devicePixelRatio || 1, 1.5), limpio ? 900 : 300) * (Graficos.fija ?? P.finura)); render.setSize(px, Math.round(px * h / w), false); hoja.classList.toggle('retro', !limpio); camara.aspect = w / h; camara.fov = w < h ? 46 : 34; camara.near = 0.05; camara.far = 90; camara.updateProjectionMatrix(); P.F.m.material.uniforms.uH.value = Math.round(px * h / w) / (2 * Math.tan(camara.fov * Math.PI / 360));
    const l = Math.max(w, h); Magia.marco(w / l, h / l); const m = document.getElementById('magia'); if (m) { H.cine.append(m); m.style.cssText = `position:absolute;left:50%;top:50%;width:${l}px;height:${l}px;margin:${-l / 2}px 0 0 ${-l / 2}px`; }
  }
  // monta el foro; reparto(S) trae a los actores y la utilería
  function montar(tomas, reparto, alFinal) {
    irA(null); cerrar(); accion = null; if (!hoja) pantalla(); hoja.hidden = false; H.panel.hidden = true; H.salta.hidden = H.texto.hidden = false; H.texto.textContent = ''; velo('#05050f', 1);
    const S = new THREE.Scene(); P = { S, tomas, i: 0, d: 0, s: 0, hecho: {}, paso: 0, dia: 0, lento: 0, finura: 1, vigila: Graficos.vigia(36), alFinal, casa: render.domElement.parentNode, dedo: { abajo: false, x: 0, y: 0 }, voces: {}, actores: [] };
    reparto(S); quita(...P.actores); H.cine.prepend(render.domElement); medir(); toma(0); try { render.compile(S, camara); } catch {} addEventListener('resize', medir);
  }
  function filmar(s, m, alFinal) { montar(TOMAS, S => {
    const r = azar(s.semilla ^ 0x6d616c6f), els = new Set([Magia.elemento(m).id]);
    const malo = (sirve, x, esc) => { const e = buscar(r, (e, g, id) => conBrazos(g) && !els.has(id) && sirve(e, g, id), { forma: 'salvaje', perso: 'jugueton', ...x }); els.add(Magia.elemento(e).id); return actor(S, e, esc); };
    P.B = bosque(S); P.F = chispero(S); P.M = actor(S, m, 0.95); P.E = [malo((e, g, id) => !conAlas(e) && id !== 'hielo', { acc: 'parche' }, 0.9), malo((e, g, id) => !['rayo', 'sombra'].includes(id), { brote: true }, 0.85), malo((e, g, id) => id === (Magia.elemento(m).id === 'sombra' ? 'cristal' : 'sombra') && !conAlas(e), { acc: 'vikingo' }, 1.45)];
    const c_ = Criaturas.crear(s.semilla, s.tipo, s.genes); P.C = capsula(S, c_.col); P.orbes = [FUEGO, AGUA, PLANTA, RAYO].map(i => { const o = new THREE.Group(), a = luzota(EL(i).colores[0], 1), b = luzota('#ffffff', 0.42), b2 = luzota(EL(i).colores[1], 0.62); o.add(a, b2, b); o.visible = false; S.add(o); return o; });
    P.ojosM = [0, 1, 2].map(i => { const g = new THREE.Group(); for (const l of [-1, 1]) { const o = luzota(i === 2 ? '#ff4030' : '#ffd040', 0.42 + (i === 2 ? 0.2 : 0)); o.position.x = l * (0.17 + (i === 2 ? 0.08 : 0)); g.add(o); } g.visible = false; S.add(g); return g; });
    P.hielo = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), Brillos.burbuja('#a8e8ff', 0.42, 0.35)); P.hielo.scale.set(0.95, 1.25, 0.9); P.hielo.visible = false; S.add(P.hielo); P.estrella = luzota('#ffffff', 1); P.estrella.visible = false; S.add(P.estrella);
    P.voces = { M: [P.M, 'pm', 1], J: [P.E[2], 'pj', 1.15] }; P.actores = [P.M, ...P.E]; Magia.calentar(EL(HIELO), EL(RAYO), EL(COSMICO), P.E[1].el, P.E[2].el, EL(FUEGO), EL(AGUA), EL(PLANTA));
    P.alTomar = () => { P.orbes.forEach(o => o.visible = false); P.ojosM.forEach(o => o.visible = false); P.hielo.visible = P.estrella.visible = false; };
    P.alCuadro = () => {
      P.C.nido.rotation.z = Math.sin(P.s * 2) * 0.03; for (const o of P.S.children) if (P.negro && !P.orbes.includes(o)) { if (o.visible) { o.visible = false; (P.tapados ??= []).push(o); } }
      if (!P.negro && P.tapados) { P.tapados.forEach(o => { if (!P.actores.some(a => a.m.grupo === o || a.s === o)) o.visible = true; }); P.tapados = null; P.hielo.visible = P.estrella.visible = false; P.ojosM.forEach(o => o.visible = false); }
    };
  }, alFinal); }
  function toma(i) { hoja.querySelectorAll('.pgrito').forEach(x => x.remove()); P.i = i; P.d = 0; P.hecho = {}; P.habla = null; P.lento = 0; P.negro = false; sacude = 0; Magia.apagar(); foco({ x: 0, z: 0 }, '#000000', 0); velo('#fff', 0); H.texto.textContent = ''; H.texto.classList.remove('dice'); P.dedo.toque = P.dedo.abajo = false; P.hablaFin = 0; P.alTomar?.(i); }
  function sigue() { P.i + 1 < P.tomas.length ? toma(P.i + 1) : acabar(); }
  let antes = 0;
  function cuadro(ahora) {
    const q = P?.S ? P.vigila((ahora - antes) * 1000) : 0; if (q < 0 && P.finura > 0.45) { P.finura *= 0.8; medir(); }
    const dt = Math.min(0.05, Math.max(0, ahora - antes)); antes = ahora; if (!P?.S) return; let T = P.tomas[P.i]; P.d += dt; P.s += dt; if (P.d >= T[0] || P.listo) { P.listo = false; sigue(); if (!P?.S) return; T = P.tomas[P.i]; }
    let dicho = null; for (const x of T[1]) if (P.d >= x[0]) dicho = x; const voz = dicho && P.voces[dicho[1]], quien = voz?.[0], largo = dicho ? 0.5 + dicho[2].length * 0.045 : 0; if (dicho && !P.hecho['t' + dicho[0]]) P.hablaFin = P.s + largo; P.habla = P.s < (P.hablaFin || 0) ? quien || (P.tomas[P.i][3] ? P.habla : null) : null;
    if (dicho) una('t' + dicho[0], () => { H.texto.textContent = dicho[2]; H.texto.className = 'ptexto dice ' + (voz?.[1] || 'pn'); if (quien) Voces_(dicho[3], quien, voz[2]); });
    P.negro = false; P.dia = 0; const S_ = P.S; T[2](P.d, dt); if (P?.S !== S_) return; P.B.mover(dt * (1 - P.lento * 0.97), P.dia); P.F.mover(dt * (1 - P.lento * 0.97)); sacude *= Math.exp(-dt * 6);
    P.alCuadro?.(dt); if (P?.S !== S_) return;
    render.setClearColor(0x05050f, 1); render.render(P.S, camara); render.setClearColor(0, 0);
  }
  function acabar() {
    const p = P; if (!p?.S) return; musica = null; Magia.apagar(); Magia.marco(); const m = document.getElementById('magia'); if (m) { m.style.cssText = ''; caja.append(m); } removeEventListener('resize', medir);
    p.alAcabar?.(); for (const a of p.actores) { G.cejas(a.m, null); G.ojitos(a.m, null); } p.S.traverse(o => { o.geometry?.dispose(); if (o.isSprite) o.material.dispose(); }); p.S = null; hoja.querySelectorAll('.pgrito').forEach(x => x.remove());
    p.casa.prepend(render.domElement); camara.near = 0.1; camara.far = 50; camara.aspect = 1; camara.fov = 35; camara.position.set(0, 2.1, 6.4); camara.rotation.set(0, 0, 0); camara.lookAt(0, 1, 0); camara.updateProjectionMatrix(); acomodarPantalla(); H.salta.hidden = H.texto.hidden = true; p.alFinal();
  }

  // --- Los paneles ---
  function panel(...x) { if (!hoja) pantalla(); hoja.hidden = false; H.panel.hidden = false; H.salta.hidden = H.texto.hidden = true; velo('#1c1530', 0); H.panel.replaceChildren(...x); H.panel.scrollTop = 0; }
  function tarjeta(clase, dibujo, titulo, texto, pie, f) { const b = el('button', 'pcarta ' + clase), c = el('span', 'pfoto'); if (dibujo) c.append(dibujo); const d = el('span', 'pletras'); d.append(el('b', '', titulo), el('span', '', texto), el('small', '', pie)); b.append(c, d); b.onclick = () => { sonar('mimo'); f(); }; return b; }
  const salir = () => { P = null; hoja.hidden = true; lcd(); };
  function elegir() {
    P = { eligiendo: 1 }; const s = Juego.s, m = maestroDe(s.semilla);
    panel(el('h1', '', 'Elige tu experiencia'), tarjeta('pav', retrato({ ...m }), 'Aventura', 'Un Maestro huye con un huevo y tres salvajes lo persiguen. Te toca protegerlo y hacerlo fuerte.', 'Peleas, poderes y retos', () => { heredar(s, m); filmar(s, m, () => modos('aventura')); }),
      tarjeta('pcr', retrato({ semilla: s.semilla ^ 0x5a5a5a, tipo: null, forma: null, edad: 5 }), 'Crianza', 'Hay muchos huevitos buscando casa. Adopta uno y dale una vida feliz.', 'Mimos, paseos y calma', () => { if (s.maestro) { delete s.maestro; delete s.genes; clave = ''; cambiar(); } adoptar(s); }), el('p', 'pnota', 'Es solo el principio. Después puedes jugar a todo.'));
  }
  // al final de Crianza el huevito que escogiste es el tuyo; si no te la saltaste, ya nació
  const adoptar = s => Adopcion.filmar(s, h => { s.semilla = h.semilla; if (h.genes) s.genes = h.genes; else delete s.genes; modos('crianza', h.nacio); });
  // a los más chicos se les recomienda el que no se muere
  function modos(cual, nacio) {
    const s = Juego.s, chico = !!window.Edad?.chico(), av = cual === 'aventura' && !chico; P = { eligiendo: 1 }; s.modo = av ? 'sobreviviente' : 'eterno'; const va = m => { s.modo = m; if (nacio) { s.nacida = true; s.visto = Date.now(); s.vela = 2; } Juego.guardar(); bolsa.historia = cual; guardarBolsa(); salir(); cambiar(); if (nacio) { sonar('nace'); corazones(5); window.evento?.('huevo'); } Guiado.empezar(nacio ? 1 : 0); }, h = () => { const c = Criaturas.crear(s.semilla, s.tipo, s.genes); return fotoHuevo(c.col); };
    const so = tarjeta('pso', null, 'Sobreviviente', `${chico ? 'Un día se va, y da mucha tristeza. ' : ''}Vive hasta 40 días. Si pasa dos días muy mal cuidado, puede irse antes. Cuando se va te deja una carta, y se queda contigo como fantasma.`, av ? 'Recomendado para Aventura' : 'Más emoción, y duele más', () => va('sobreviviente')), et = tarjeta('pet', null, 'Compañero eterno', 'Nunca se muere. Si no lo cuidas se pone triste y se enferma, pero siempre te espera.', av ? 'Para quedárselo siempre' : cual === 'aventura' ? 'Recomendado para empezar' : 'Recomendado para Crianza', () => va('eterno'));
    const f = el('div', 'phuevo'); f.append(nacio ? retrato({ semilla: s.semilla, tipo: s.tipo, genes: s.genes, forma: null, edad: 30 }) : h()); panel(el('h1', '', '¿Cómo será su camino?'), f, ...(av ? [so, et] : [et, so]), el('p', 'pnota', nacio ? 'Piénsalo bien: esto ya no se cambia.' : 'Lo puedes cambiar mientras no haya nacido.'));
  }
  function fotoHuevo(col) { const l = Object.assign(document.createElement('canvas'), { width: 120, height: 120 }), S = new THREE.Scene(), h = Criaturas.huevo(col), a = new THREE.AmbientLight(0xffffff, 1.2), b = new THREE.DirectionalLight(0xffffff, 2.2), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50); b.position.set(2.5, 5, 4); S.add(a, b, h); const x = new THREE.Box3().setFromObject(h), y = (x.max.y + x.min.y) / 2; cam.position.set(0, y + 0.4, (x.max.y - x.min.y) * 2.5); cam.lookAt(0, y, 0); render.render(S, cam); l.getContext('2d').drawImage(render.domElement, 0, 0, 120, 120); soltar(h); return l; }

  // Solo para quien llega por primera vez. Si vino por un reto o una mudanza, eso va primero.
  function estrenar() {
    let calma = location.search.includes('llego') ? 20 : 0; // trae una tarjeta compartida: que abra primero
    const cada = setInterval(() => {
      if (!window.escenarioListo || document.getElementById('carga') || calma-- > 0) return; if (Juego.todas.some(e => e.nacida)) { clearInterval(cada); bolsa.guiado = 'ya'; guardarBolsa(); return; }
      if (location.hash.length > 1 || ocupado() || document.getElementById('mudanza') || !$('panel').hidden) return; clearInterval(cada); window.Edad && !Edad.dicho ? Edad.preguntar(elegir) : elegir();
    }, 200);
  }
  const repetirCrianza = () => { if (ocupado()) return; try { audio?.resume(); } catch {} Adopcion.filmar({ semilla: Math.floor(Math.random() * 4294967295) }, salir); };
  const repetir = () => { if (ocupado()) return; const s = Juego.s, semilla = s.maestro?.s ?? Math.floor(Math.random() * 4294967295), m = s.maestro ? elMaestro(s.maestro.s) : maestroDe(semilla), h = s.maestro ? s : { semilla: semilla ^ 991, tipo: null }; try { audio?.resume(); } catch {} filmar(h, m, salir); };

  // --- Ya que es adulto, llega una carta ---
  setInterval(() => {
    const s = Juego.s; if (!s.maestro || s.maestro.carta || !s.nacida || s.muerta || s.durmiendo || !['adulto', 'viejo'].includes(Juego.fase(s)) || !Mudanza.quieto()) return; s.maestro.carta = Date.now(); Juego.guardar(); sonar('nace'); window.anotarDiario?.(s.id, 'Llegó una carta sin firma. Olía a lluvia.');
    const pie = el('div', 'pie'), b = el('button', '', 'Guardarla'); b.onclick = Mudanza.quitar; pie.append(b);
    Mudanza.abrir('Una carta sin firma', ...['Oí que ya creciste. Me lo contó el viento, que es muy chismoso.', '¿Comes bien? ¿Ya no te asustan los truenos?', 'Yo sigo caminando. Hay días buenos.', 'Dale las gracias a tu humano. Escogí bien.', 'P. D. Me dicen que sacaste unos ojos muy bonitos.'].map(x => el('p', '', x)), pie);
  }, 5000);
  // una frase suelta, para las tomas que se juegan
  function dice(texto, de, voz_ = 'mimo') { const v = P.voces[de]; H.texto.textContent = texto; H.texto.className = 'ptexto'; void H.texto.offsetWidth; H.texto.className = 'ptexto dice ' + (v?.[1] || 'pn'); P.habla = v?.[0] || null; P.hablaFin = P.s + 0.5 + texto.length * 0.045; if (v?.[0]) Voces_(voz_, v[0], v[2]); }
  const taller = { TAU, suave, entre, mezcla, el, persona, buscar, azar, bosque, chispero, actor, pinta, quita, cara, ver, una, velo, foco, luzota, voz: Voces_, toc: SONIDOS_toc, montar, dice, musica: x => musica = x, get hoja() { return hoja; } };
  return { taller, fotoHuevo, estrenar, elegir, repetir, repetirCrianza, cuadro, get activo() { return !!P; }, get filma() { return !!P?.S; }, get musica() { return musica; }, get de() { return P; }, toma, TOMAS };
})();
