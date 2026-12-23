// El huevo: cascarón blanco con manchas del material de quien viene adentro. Se cuartea con cada toque y se rompe al nacer.
const Huevo = (() => {
  const TAU = Math.PI * 2, diente = x => Math.abs((x - Math.floor(x)) * 2 - 1) * 2 - 1;
  const raya = a => 1 + 0.10 * diente(a * 11 / TAU) * (0.75 + 0.35 * Math.sin(a * 3 + 1)); // altura de la grieta; igual en GRIETA
  const punto = (x, y, z, h = 0) => { const n = new THREE.Vector3(x, y, z).normalize(), w = 1 - 0.14 * n.y; return new THREE.Vector3(n.x * (0.7 * w + h), 0.9 + n.y * (0.9 + h), n.z * (0.7 * w + h)); };
  function malla(filas, cols, f, alReves) { // rejilla de (cols+1) x (filas+1) puntos
    const P = [], I = []; for (let i = 0; i <= filas; i++) for (let j = 0; j <= cols; j++) P.push(...f(i / filas, j / cols).toArray());
    for (let i = 0; i < filas; i++) for (let j = 0; j < cols; j++) { const a = i * (cols + 1) + j, b = a + cols + 1; alReves ? I.push(a, a + 1, b, a + 1, b + 1, b) : I.push(a, b, a + 1, a + 1, b, b + 1); }
    return { P, I };
  }
  const geo = l => { const P = [], I = []; for (const m of l) { const n = P.length / 3; P.push(...m.P); I.push(...m.I.map(i => i + n)); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
  // pedazo de cascarón entre dos ángulos, de la grieta para arriba o para abajo
  const pedazo = (a0, a1, arriba, cols) => geo([malla(5, cols, (v, u) => { const a = a0 + (a1 - a0) * u, y = (raya(a) - 0.9) / 0.9, t0 = Math.acos(y), th = arriba ? t0 * v : t0 + (Math.PI - t0) * v; return punto(Math.sin(th) * Math.sin(a), Math.cos(th), Math.sin(th) * Math.cos(a)); })]);

  // --- Manchas: figuritas acolchadas que siguen la curva del cascarón ---
  const FIGURAS = {
    lunar: (a, f) => { const r = 1 + 0.07 * Math.sin(2 * a + f) + 0.05 * Math.sin(3 * a + f * 2); return [Math.sin(a) * r, Math.cos(a) * r]; },
    estrella: a => { const w = Math.abs((a + TAU / 10) % (TAU / 5) - TAU / 10), r = 1.12 / (Math.cos(w) + 1.1 * Math.sin(w)); return [Math.sin(a) * r, Math.cos(a) * r]; },
    corazon: a => [Math.sin(a) ** 3, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 15 + 0.12],
    flor: a => { const r = 0.84 + 0.22 * Math.cos(5 * a); return [Math.sin(a) * r, Math.cos(a) * r]; },
    gota: a => [Math.sin(a) * Math.sin(a / 2) ** 1.4 * 1.05, Math.cos(a) * 1.1]
  };
  function manchas(piel) {
    let s = parseInt(piel.slice(1), 16) || 1; const r = () => (s = Math.imul(s ^ (s >>> 15), 0x2c1b3c6d) + 0x9e3779b9 | 0, ((s ^ (s >>> 13)) >>> 0) / 4294967296); r(); r();
    const nombres = Object.keys(FIGURAS), fig = FIGURAS[nombres[Math.floor(r() * nombres.length)]], l = [], giro = r() * TAU;
    const poner = (y, a, tam, f, chica) => {
      const ce = Math.sqrt(1 - y * y), d = new THREE.Vector3(Math.sin(a) * ce, y, Math.cos(a) * ce), T = new THREE.Vector3(Math.cos(a), 0, -Math.sin(a)), B = new THREE.Vector3().crossVectors(d, T), k = (r() - 0.5) * 0.7, fase = r() * 6, c = Math.cos(k), q = Math.sin(k);
      l.push({ a: Math.atan2(d.x, d.z), y: punto(d.x, d.y, d.z).y, chica, m: malla(4, chica ? 12 : 30, (v, u) => {
        const [x, z] = f(u * TAU, fase), e = tam * v, X = (x * c - z * q) * e / 0.72, Y = (x * q + z * c) * e / 0.9; return punto(d.x + T.x * X + B.x * Y, d.y + T.y * X + B.y * Y, d.z + T.z * X + B.z * Y, -0.02 + 0.06 * Math.sqrt(1 - v * v)); }, true) });
    };
    const frente = (y, a) => Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.55 && Math.abs(0.9 * y - 0.02) < 0.3; // ahí se asoma
    for (let i = 0; i < 17; i++) { const y = 0.86 - 1.6 * (i + 0.5) / 17, a = giro + i * 2.39996; if (!frente(y, a)) poner(y, a, 0.15 + r() * 0.06, fig, false); }
    for (let i = 0; i < 40; i++) {
      const y = r() * 1.7 - 0.85, a = r() * TAU, p = punto(Math.sin(a) * Math.sqrt(1 - y * y), y, Math.cos(a) * Math.sqrt(1 - y * y));
      if (!frente(y, a) && l.every(m => punto(Math.sin(m.a) * Math.sqrt(1 - ((m.y - 0.9) / 0.9) ** 2), (m.y - 0.9) / 0.9, Math.cos(m.a) * Math.sqrt(1 - ((m.y - 0.9) / 0.9) ** 2)).distanceTo(p) > (m.chica ? 0.14 : 0.27))) poner(y, a, 0.04 + r() * 0.02, FIGURAS.lunar, true);
    }
    return l;
  }

  // --- Cascarón: la grieta y quien se asoma los dibuja el shader ---
  const GRIETA = `#include <color_fragment>
  { float a = atan(vLoc.x, vLoc.z), y = vLoc.y, x = a*11.0/6.283185; float z = 1.0 + 0.10*(abs(fract(x)*2.0 - 1.0)*2.0 - 1.0)*(0.75 + 0.35*sin(a*3.0 + 1.0));
    diffuseColor.rgb *= 0.97 + 0.03*bRuido(vec2(a*9.0, y*12.0)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.80, 0.70, 0.60), step(0.91, bRuido(vec2(a*17.0, y*24.0)))*0.35); // pequitas
    if(uGrieta > 0.5){ float E = uGrieta > 1.5 ? 1.75 : 0.62, w = (0.010 + 0.007*uGrieta)*max(0.0, 1.0 - abs(a)/E); float d = abs(y - z)*0.7;
      for(int i=0;i<4;i++){ float f = float(i), a0 = (f - 1.5)*0.36 + 0.05, s = mod(f, 2.0) < 0.5 ? 1.0 : -1.0, h = (y - 1.0)*s, l = (0.16 + 0.05*f)*(uGrieta - 0.4); // ramitas
        if(h > 0.0 && h < l && abs(a0) < E*0.8){ float r = abs(a - a0 - 0.05*(abs(fract(h*7.0)*2.0 - 1.0) - 0.5))*0.7; if(r < w*(1.0 - h/l)) d = min(d, r); } }
      vec3 tinta = vec3(0.09, 0.05, 0.07); diffuseColor.rgb = mix(diffuseColor.rgb, tinta, 1.0 - smoothstep(w*0.7, w + 0.002, d));
      if(uGrieta > 1.5){ float b = z - 0.27*(1.0 - abs(a)/0.40); if(abs(a) < 0.40 && y < z && y > b){ diffuseColor.rgb = tinta*0.6; // un hoyito, y alguien viendo
          float ab = step(0.06, fract(uT*0.31))*0.9 + 0.1; vec2 o = vec2((abs(a) - 0.115)*0.7, (y - 0.90)/ab); float e = length(o);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), 1.0 - smoothstep(0.040, 0.046, e)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.02), 1.0 - smoothstep(0.022, 0.027, length(o - vec2(0.004*sin(uT*1.3), 0.0)))); } } }
  }`;
  const BLANCO = '#fff6ea';
  function pinta(grieta) {
    const m = Criaturas.toon(BLANCO), base = THREE.MeshToonMaterial.prototype.onBeforeCompile;
    m.flatShading = false; if (grieta) m.onBeforeCompile = function (s) { base.call(this, s); s.uniforms.uGrieta = grieta; s.fragmentShader = s.fragmentShader.replace('uniform float uT,', 'uniform float uGrieta, uT,').replace('#include <color_fragment>', GRIETA); };
    else m.side = THREE.DoubleSide;
    return m;
  }
  const linea = new THREE.MeshBasicMaterial({ color: 0x1d2614, side: THREE.BackSide });
  function vestir(g, lista, col) { // dos mallas: figuras y puntitos
    for (const chica of [false, true]) {
      const l = lista.filter(m => m.chica === chica); if (!l.length) continue;
      const mat = Criaturas.toon(chica ? '#' + new THREE.Color(col.piel).lerp(new THREE.Color('#ffffff'), 0.3).getHexString() : col.piel); mat.flatShading = false;
      const o = new THREE.Mesh(geo(l.map(x => x.m)), mat); Brillos.hacerDe(o, col.material); g.add(o);
    }
  }
  const entero = geo([malla(11, 16, (v, u) => { const th = Math.PI * v, a = TAU * u; return punto(Math.sin(th) * Math.sin(a), Math.cos(th), Math.sin(th) * Math.cos(a)); })]);
  function hacer(col) {
    const g = new THREE.Group(), grieta = { value: 0 }, o = new THREE.Mesh(entero, pinta(grieta)), k = new THREE.Mesh(entero, linea);
    k.scale.set(1.06, 1.05, 1.06); k.position.y = -0.045; g.add(o, k); vestir(g, manchas(col.piel), col);
    g.userData.grieta = n => grieta.value = n; return g;
  }

  // --- Nacer: la tapa vuela en pedazos, se asoma y sale de un brinco ---
  let N = null;
  const limpiar = () => { if (N) { N.g.removeFromParent(); N.g.traverse(o => o.geometry?.dispose()); N = null; } };
  function romper(escena, col, t) {
    limpiar(); const g = new THREE.Group(), l = manchas(col.piel), mat = pinta(), trozos = [];
    const abajo = new THREE.Group(); abajo.add(new THREE.Mesh(pedazo(0, TAU, false, 44), mat)); vestir(abajo, l.filter(m => m.y < 0.88), col); g.add(abajo);
    for (let i = 0; i < 6; i++) {
      const a0 = (i - 0.5) * TAU / 6, a = a0 + TAU / 12, p = new THREE.Group(), dentro = new THREE.Group(); p.add(dentro);
      dentro.add(new THREE.Mesh(pedazo(a0, a0 + TAU / 6, true, 8), mat)); vestir(dentro, l.filter(m => m.y >= 0.98 && Math.floor(((m.a - a0) % TAU + TAU) % TAU / (TAU / 6)) === i * 0), col);
      const c = new THREE.Vector3(Math.sin(a) * 0.4, 1.35, Math.cos(a) * 0.4); dentro.position.copy(c).negate(); p.position.copy(c); g.add(p);
      trozos.push({ p, v: new THREE.Vector3(Math.sin(a) * 1.5, 2.6 + (i * 37 % 10) / 9, Math.cos(a) * 0.9), w: [(i % 3 - 1) * 5 + 2, i % 2 ? 4 : -4] });
    }
    escena.add(g); N = { g, abajo, trozos, t0: t, t };
  }
  const SALE = 2.7, FIN = 3.5;
  // mueve al recién nacido; se llama después de las animaciones de casa
  function cuadro(t, mono, ocupado) {
    if (!N) return; const d = t - N.t0, dt = Math.min(0.05, t - N.t); N.t = t;
    if (ocupado || !mono || d > FIN || d < 0) return limpiar();
    for (const { p, v, w } of N.trozos) { v.y -= 7 * dt; p.position.addScaledVector(v, dt); p.rotation.x += w[0] * dt; p.rotation.z += w[1] * dt; if (p.position.y < 0.12 && v.y < 0) { p.position.y = 0.12; v.multiplyScalar(0.45); v.y *= -1; w[0] *= 0.5; w[1] *= 0.5; } p.scale.setScalar(Math.max(0.001, Math.min(1, (2.6 - d) * 2.5))); }
    const g = mono.grupo, k = Math.min(1, Math.max(0, (d - 0.25) / 0.5)), sube = 1 - (1 - k) ** 2 * (1 + 1.6 * k);
    g.position.set(0, 0.84 * sube, 0); g.rotation.set(0, d < 1 ? 0 : Math.sin((d - 1) * 3.7) * 0.55, 0);
    N.abajo.rotation.z = d < SALE ? Math.sin(d * 9) * 0.05 : 0;
    if (d > SALE) { const b = (d - SALE) / (FIN - SALE); g.position.y = 0.84 * (1 - b) + Math.sin(b * Math.PI) * 0.55; g.rotation.y = 0; N.abajo.position.y = -b * 0.2; N.abajo.scale.setScalar(Math.max(0.001, 1 - b * 1.15)); }
    const e = d < 0.9 ? 0.12 : d < 1.3 ? 1.35 : null; if (e) mono.ojos.forEach(o => o.scale.y = e);
    for (const x in mono.boca) mono.boca[x].visible = x === (d > 0.9 && d < 1.5 ? 'open' : 'smile');
  }
  return { hacer, romper, cuadro };
})();
