// Facciones: ojos, bocas, chapitas, orejas, cuernos, alas y patitas.
// Salen de un sorteo aparte (o de los papás), para no mover nada de lo que ya tenía cada Mono.
const Facciones = (() => {
  const IRIS = ['#8a4f1d', '#e0920f', '#2fae48', '#0fae9e', '#2a7fe8', '#7d4fe8', '#e64f9b', '#5b6b8c'];
  const OPCIONES = {
    iris: IRIS.map(c => [c, 1]),
    mirada: [['redonda', 36], ['almendra', 25], ['pestanas', 26], ['sonolienta', 13]],
    pupila: [['redonda', 82], ['rasgada', 12], ['corazon', 3], ['estrella', 3]],
    boca: [['sonrisa', 24], ['abierta', 26], ['colmillo', 20], ['gato', 18], ['pico', 12]],
    cuerno: [['curvo', 50], ['anillado', 30], ['recto', 20]],
    ala: [['murcielago', 36], ['pluma', 34], ['hada', 30]],
    pata: [['deditos', 45], ['cojincitos', 40], ['lisa', 15]],
    chapa: [[true, 60], [false, 40]]
  };
  const CLAVES = Object.keys(OPCIONES);
  const sortear = (r, k) => { const l = OPCIONES[k]; let n = r() * l.reduce((a, x) => a + x[1], 0); for (const [v, p] of l) if ((n -= p) < 0) return v; return l[0][0]; };
  const sirve = (k, v) => OPCIONES[k].some(x => x[0] === v);
  // lo que diga la semilla, y encima lo que traiga heredado
  function de(r, genes) { const F = {}; for (const k of CLAVES) { const v = sortear(r, k); F[k] = genes && sirve(k, genes[k]) ? genes[k] : v; } return F; }
  const heredar = (r, a, b, h) => { for (const k of CLAVES) { const nuevo = sortear(r, k), muta = r() < 0.1, p = r() < 0.5 ? a : b; h[k] = muta || !sirve(k, p[k]) ? nuevo : p[k]; } };

  // --- Geometrías: varias piezas pegadas en una sola malla, para no cargar al teléfono ---
  function junta(lista) {
    const P = [], N = [], C = [];
    for (const [geo, { p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0], c = '#ffffff' } = {}] of lista) {
      const g = (geo.index ? geo.toNonIndexed() : geo.clone()).applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...s)));
      const k = new THREE.Color(c).convertSRGBToLinear(); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) C.push(k.r, k.g, k.b);
    }
    const g = new THREE.BufferGeometry(), poner = (n, a) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, 3)); poner('position', P); poner('normal', N); poner('color', C);
    return g;
  }
  const bola = new THREE.SphereGeometry(1, 8, 6), bolita = new THREE.SphereGeometry(1, 6, 4), lisa = new THREE.SphereGeometry(1, 18, 12);
  const PINTADO = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), TINTA = '#1b1b2a';

  // cubo de esquinas redondas, de lado 1
  const cubo = (() => {
    const g = new THREE.BoxGeometry(1, 1, 1, 5, 5, 5), p = g.attributes.position, R = 0.2, H = 0.5 - R, v = new THREE.Vector3(), c = new THREE.Vector3(), N = [];
    const paso = x => { const i = Math.round((x + 0.5) * 5); return i <= 2 ? -0.5 + R * i / 2 : 0.5 - R * (5 - i) / 2; }, tope = x => Math.max(-H, Math.min(H, x));
    for (let i = 0; i < p.count; i++) { v.set(paso(p.getX(i)), paso(p.getY(i)), paso(p.getZ(i))); c.set(tope(v.x), tope(v.y), tope(v.z)); v.sub(c).normalize(); N.push(v.x, v.y, v.z); v.multiplyScalar(R).add(c); p.setXYZ(i, v.x, v.y, v.z); }
    g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return g;
  })();

  // cuerno: tubo que adelgaza; base de radio 1 y alto 1, como un cono
  function tubo(curva, anillos) {
    const F = 7, L = 6, P = [], I = [];
    for (let i = 0; i <= F; i++) { const t = i / F, a = (1 - t * 0.96) * (anillos && i % 2 ? 0.74 : 1); for (let j = 0; j < L; j++) { const w = j / L * 6.2832; P.push(curva * t * t + Math.cos(w) * a, t - 0.5, Math.sin(w) * a); } }
    for (let i = 0; i < F; i++) for (let j = 0; j < L; j++) { const a = i * L + j, b = i * L + (j + 1) % L; I.push(a, a + L, b, b, a + L, b + L); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
  }
  const CUERNOS = { curvo: tubo(-1.7), anillado: tubo(-0.5, true), recto: tubo(0) };

  // alas: crecen desde la raíz (0,0) hacia +x; se guardan de lado 2 con su medida aparte
  const medir = g => { g.computeBoundingBox(); const c = g.boundingBox.getCenter(new THREE.Vector3()), d = g.boundingBox.getSize(new THREE.Vector3()).multiplyScalar(0.5); g.translate(-c.x, -c.y, -c.z); g.scale(1 / d.x, 1 / d.y, 1 / d.z); return { g, c, d }; };
  const petalo = (ang, largo, ancho, z = 0) => [bola, { p: [Math.cos(ang) * largo / 2, Math.sin(ang) * largo / 2, z], s: [largo / 2, ancho, 0.05], r: [0, 0, ang] }];
  const ALAS = {
    murcielago: (() => { const s = new THREE.Shape(); s.moveTo(0, 0.05); s.lineTo(0.3, 0.62); s.lineTo(1, 0.72); s.quadraticCurveTo(0.72, 0.48, 0.8, 0.12); s.quadraticCurveTo(0.55, 0.24, 0.45, -0.14); s.quadraticCurveTo(0.28, 0.06, 0, -0.2);
      return medir(new THREE.ExtrudeGeometry(s, { depth: 0.09, bevelEnabled: false, curveSegments: 4 })); })(),
    pluma: medir(junta([petalo(0.75, 1.05, 0.15), petalo(0.34, 0.95, 0.14, 0.05), petalo(-0.1, 0.74, 0.12, 0.1)])),
    hada: medir(junta([petalo(0.62, 1.1, 0.27), petalo(-0.38, 0.7, 0.19, 0.03)]))
  };
  // cuelga un ala en su bisagra g; k = tamaño
  function ala(part, g, tipo, s, mat, k) {
    const { g: geo, c, d } = ALAS[tipo], m = part(g, geo, mat, { p: [s * c.x * k, c.y * k, 0], s: [d.x * k, d.y * k, d.z * k], r: [0, s < 0 ? Math.PI : 0, 0], o: 0.035 });
    m.userData.entera = true; return m;
  }

  const PIE = { lisa: bola, cojincitos: bola, deditos: junta([[bola], ...[-0.56, 0, 0.56].map(x => [bolita, { p: [x, -0.12, x ? 0.72 : 0.86], s: [0.36, 0.66, 0.38] }])]) };
  const MANO = { lisa: bola, cojincitos: bola, deditos: junta([[bola], ...[-0.56, 0, 0.56].map(x => [bolita, { p: [x, x ? -0.66 : -0.84, 0.1], s: [0.36, 0.42, 0.4] }])]) };
  const HUELLA = junta([[bolita, { p: [0, -0.12, 0.93], s: [0.4, 0.34, 0.12], c: '#ff9dba' }], ...[[-0.5, 0.36, 0.76], [0, 0.6, 0.76], [0.5, 0.36, 0.76]].map(p => [bolita, { p, s: [0.17, 0.2, 0.12], c: '#ff9dba' }])]);
  // cojincitos rosas en la planta
  const huella = (part, pie, tipo) => { if (tipo === 'cojincitos') part(pie, HUELLA, PINTADO, { o: 0 }); };

  // --- Bocas: cada gesto es una sola malla ---
  const arco = (r, x = 0, y = 0, boca = 1, g = 0.019) => { const q = [0, 0, boca > 0 ? Math.PI : 0]; return [[new THREE.TorusGeometry(r, g, 5, 10, Math.PI), { p: [x, y, 0], r: q, c: TINTA }], ...[-1, 1].map(l => [bolita, { p: [x + l * r, y, 0], s: [g, g, g], c: TINTA }])]; };
  const plano = (c, z, pinta) => { const s = new THREE.Shape(); pinta(s); return [new THREE.ShapeGeometry(s, 8), { p: [0, 0, z], c }]; };
  const risa = (w, h) => s => { s.moveTo(-w, 0.035); s.quadraticCurveTo(0, 0.005, w, 0.035); s.bezierCurveTo(w * 0.95, -h, -w * 0.95, -h, -w, 0.035); };
  const disco = (x, y, a, b) => s => s.absellipse(x, y, a, b, 0, Math.PI * 2);
  const diente = (x, y, a, h) => s => { s.moveTo(x - a, y); s.lineTo(x + a, y); s.lineTo(x, y - h); };
  const ABRE = junta([plano(TINTA, 0, disco(0, -0.02, 0.095, 0.088)), plano('#7a2340', 0.006, disco(0, -0.02, 0.075, 0.068)), plano('#ff7f9f', 0.012, disco(0, -0.053, 0.048, 0.03))]);
  const BOCAS = {
    sonrisa: { smile: junta(arco(0.1, 0, 0.045)), open: ABRE },
    abierta: { smile: junta([plano(TINTA, 0, risa(0.15, 0.185)), plano('#7a2340', 0.006, s => { s.moveTo(-0.118, 0.012); s.quadraticCurveTo(0, -0.012, 0.118, 0.012); s.bezierCurveTo(0.105, -0.145, -0.105, -0.145, -0.118, 0.012); }), plano('#ff7f9f', 0.012, disco(0, -0.072, 0.056, 0.028))]), open: ABRE },
    colmillo: { smile: junta([...arco(0.12, 0, 0.055, 1, 0.018), plano('#ffffff', 0.004, diente(-0.062, -0.04, 0.032, 0.085)), plano('#ffffff', 0.004, diente(0.062, -0.04, 0.032, 0.085))]),
      open: junta([plano(TINTA, 0, disco(0, -0.02, 0.11, 0.09)), plano('#7a2340', 0.006, disco(0, -0.02, 0.09, 0.07)), plano('#ffffff', 0.012, diente(-0.045, 0.036, 0.022, 0.05)), plano('#ffffff', 0.012, diente(0.045, 0.036, 0.022, 0.05))]) },
    gato: { smile: junta([...arco(0.058, -0.058, 0.03, 1, 0.017), ...arco(0.058, 0.058, 0.03, 1, 0.017)]), open: junta([...arco(0.058, -0.058, 0.05, 1, 0.016), ...arco(0.058, 0.058, 0.05, 1, 0.016), plano('#7a2340', 0.004, disco(0, -0.045, 0.042, 0.052)), plano('#ff7f9f', 0.01, disco(0, -0.066, 0.028, 0.025))]) },
    pico: {}
  };
  const TRISTE = junta(arco(0.085, 0, -0.045, -1)), SERIA = junta([[new THREE.CylinderGeometry(0.018, 0.018, 0.13, 5), { r: [0, 0, Math.PI / 2], c: TINTA }], ...[-1, 1].map(l => [bolita, { p: [l * 0.065, 0, 0], s: [0.018, 0.018, 0.018], c: TINTA }])]);
  const rombo = new THREE.OctahedronGeometry(1, 1), PICO = ['smile', 'open', 'sad', 'flat'].reduce((o, k) => { const a = { smile: 0.028, open: 0.06, sad: 0.034, flat: 0.022 }[k]; o[k] = junta([[rombo, { p: [0, 0.012, 0.03], s: [0.115, 0.055, 0.13], r: [k === 'sad' ? 0.25 : -0.05, 0, 0] }], [rombo, { p: [0, -a - 0.006, 0.02], s: [0.085, 0.036, 0.095], r: [a * 4, 0, 0] }]]); return o; }, {});
  function boca(part, mg, tipo, toon) {
    if (tipo === 'pico') { const m = toon('#ffae2b'), o = {}; for (const k in PICO) o[k] = part(mg, PICO[k], m, { o: 0.12 }); return o; }
    const B = BOCAS[tipo]; return { smile: part(mg, B.smile, PINTADO, { o: 0 }), sad: part(mg, TRISTE, PINTADO, { o: 0 }), open: part(mg, B.open, PINTADO, { o: 0 }), flat: part(mg, SERIA, PINTADO, { o: 0 }) };
  }

  // --- Ojos: el shader los dibuja enteros (blanco, iris, pupila, brillos y párpado) en una sola malla ---
  const VERT = 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.0); }';
  const hechos = new Map();
  function pintaOjo(iris, blanco, sueno, pupila, piel, lado) {
    const clave = [iris, blanco, sueno, pupila, sueno ? piel + lado : ''].join(); let m = hechos.get(clave); if (m) return m;
    if (hechos.size > 300) hechos.clear();
    m = new THREE.ShaderMaterial({ vertexShader: VERT.replace('vP;', 'vP; varying float vCierre;').replace('vP = position;', 'vP = position; vCierre = length(modelViewMatrix[1].xyz)/length(modelViewMatrix[0].xyz);'), uniforms: { uDil: { value: 1 }, uIris: { value: new THREE.Color(iris) }, uParpado: { value: new THREE.Color(piel).multiplyScalar(0.86) }, uBlanco: { value: +blanco }, uSueno: { value: sueno ? 0.5 : 9 }, uLado: { value: lado }, uPupila: { value: ['redonda', 'rasgada', 'corazon', 'estrella', 'vredonda', 'vflor', 'vestrella'].indexOf(pupila) } },
      fragmentShader: `varying vec3 vP; varying float vCierre; uniform vec3 uIris, uParpado; uniform float uBlanco, uSueno, uPupila, uLado, uDil;
      float en(float d, float r){ return 1.0 - smoothstep(r - 0.035, r + 0.035, d); }
      void main(){ vec2 p = vP.xy; float R = mix(1.0, 0.70, uBlanco); vec2 q = (p - vec2(0.0, -0.03*uBlanco))/R; float k = length(q);
        vec3 ir = mix(uIris*0.22, uIris*1.15 + 0.04, smoothstep(0.55, -0.75, q.y)); ir += uIris*0.55*en(length((q - vec2(0.0, -0.62))*vec2(0.75, 1.5)), 0.30); // luz de abajo
        float an = atan(q.y, q.x); ir *= 0.90 + 0.30*smoothstep(0.35, 0.8, k)*(0.5 + 0.5*sin(an*17.0 + sin(an*5.0)*2.0)); ir += (uIris*0.5 + 0.06)*en(abs(k - 0.70), 0.03)*smoothstep(0.35, -0.6, q.y); // rayitos y aro de luz
        bool vil = uPupila > 3.5; // los ojos de los Vilanos: claros, con su pupila oscura y chica
        if(vil) ir = mix(uIris*0.8, uIris*1.45 + 0.05, smoothstep(0.7, -0.5, q.y))*(0.86 + 0.2*sin(an*23.0 + sin(an*7.0)*2.0)*smoothstep(0.4, 0.8, k)) + vec3(0.30, 0.22, 0.06)*en(abs(k - 0.58), 0.05);
        ir = mix(ir, uIris*0.07, smoothstep(0.80, 0.93, k));
        float t = min((vil ? 0.5 : mix(0.60, 0.50, uBlanco))*uDil, 0.78), pu; vec2 a = q/t;
        if(uPupila < 0.5 || vil && uPupila < 4.5) pu = en(k, t);
        else if(uPupila < 1.5) pu = en(length(q*vec2(2.3/uDil, 0.95)), mix(0.60, 0.50, uBlanco)*1.15);
        else if(uPupila < 2.5){ a = a*0.95 + vec2(0.0, 0.12); float b = a.y - 0.62*sqrt(abs(a.x)); pu = en(sqrt(a.x*a.x + b*b), 0.86); }
        else if(vil && uPupila < 5.5) pu = en(length(a)/(0.62 + 0.62*pow(abs(cos(atan(a.x, a.y)*2.5)), 0.7)), 1.0);
        else { float w = abs(mod(atan(a.x, a.y) + 0.6283, 1.2566) - 0.6283); pu = en(length(a)*(cos(w) + 1.35*sin(w))*0.86, 1.0); }
        ir = mix(ir, uPupila > 1.5 && !vil ? mix(uIris, vec3(1.0), 0.72) : vec3(0.008, 0.007, 0.016), pu);
        vec3 bl = vec3(0.98, 0.98, 1.0)*mix(1.0, 0.62, smoothstep(0.3, 1.0, p.y));
        vec3 c = mix(ir, mix(bl, ir, en(k*R, R)), uBlanco);
        c = mix(c, vec3(1.0), en(length((q - vec2(0.30, 0.38))*vec2(1.0, 0.9)), uPupila > 1.5 ? vil ? 0.2 : 0.15 : mix(0.27, 0.29, uBlanco))); // brillo grande
        c = mix(c, vec3(1.0), 0.92*en(length(q - vec2(-0.34, -0.36)), uPupila > 1.5 ? 0.07 : 0.13)); // brillo chico
        float l = uSueno + 0.10*(1.0 - p.x*p.x) - 0.16*p.x*uLado; c = mix(c, uIris*0.03, smoothstep(l - 0.11, l - 0.07, p.y)); c = mix(c, uParpado, smoothstep(l - 0.01, l + 0.03, p.y)); // párpado
        c = mix(vec3(0.011, 0.011, 0.023), c, smoothstep(0.16, 0.24, vCierre)); // cerrado es una rayita
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }` });
    hechos.set(clave, m); return m;
  }
  const rayitas = l => [0.32, 0.72, 1.12].map((a, i) => [new THREE.ConeGeometry(0.13, 0.62 - i * 0.07, 5), { p: [l * Math.cos(a) * 1.2, Math.sin(a) * 1.2, 0.03], r: [0, 0, l * (a - Math.PI / 2 + (i - 1) * -0.1)], c: TINTA }]);
  const PESTANAS = { 1: junta(rayitas(1)), '-1': junta(rayitas(-1)), 0: junta([...rayitas(1), ...rayitas(-1)]) };
  // La pupila de cada Mono: g.userData.pup (1 = normal). El material se comparte entre Monos, así que se avisa justo antes de dibujar
  const viva = (m, g) => { m.onBeforeRender = () => { const u = m.material.uniforms?.uDil, v = g.userData.pup ?? 1; if (u && u.value !== v) { u.value = v; m.material.uniformsNeedUpdate = true; } }; };
  // chueca: a las copias de copias les quedó una de cada tamaño
  function mirar(ojos, v = 1) { ojos.forEach(g => g.userData.pup = v*(g.userData.chueca || 1)); }
  function revivir(ojos, chueca) { ojos.forEach((g, i) => { g.traverse(o => { if (o.material?.uniforms?.uDil) viva(o, g); }); if (chueca) g.userData.chueca = i % 2 ? 0.55 : 1.3; }); mirar(ojos); }
  // rx, ry: medio ancho y medio alto; lado: -1, 0 o 1
  function ojo(part, g, F, { rx, ry, rz, blanco, lado, piel, solo }) {
    const almendra = F.mirada === 'almendra'; if (almendra) { rx *= 1.1; ry *= 0.84; }
    const m = part(g, lisa, pintaOjo(F.iris, blanco, F.mirada === 'sonolienta', F.pupila, piel, lado), { s: [rx, ry, rz], r: [0, 0, almendra ? lado * 0.24 : 0], o: blanco ? 0.018 : 0 }); viva(m, g);
    if (F.mirada === 'pestanas' && (lado || solo)) part(g, PESTANAS[lado], PINTADO, { s: [rx, ry, Math.max(rx, 0.1)], o: 0 });
  }

  // chapitas que se difuminan
  const rubor = c => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: VERT, uniforms: { uC: { value: new THREE.Color(c) } },
    fragmentShader: 'varying vec3 vP; uniform vec3 uC; void main(){ gl_FragColor = vec4(uC, 0.85*(1.0 - smoothstep(0.35, 1.0, length(vP.xy))));\n#include <colorspace_fragment>\n}' });
  const ROSA = rubor('#ff6f9c'), ROJA = rubor('#d42a5c');
  function chapitas(part, par, piel, sitios) { const h = new THREE.Color(piel).getHSL({}, THREE.SRGBColorSpace), m = (h.h > 0.86 || h.h < 0.06) && h.s > 0.3 ? ROJA : ROSA; return sitios.map(([x, y, z, k]) => part(par, lisa, m, { p: [x, y, z], s: [0.13 * k, 0.085 * k, 0.035], r: [0, Math.sign(x) * 0.4, 0], o: 0 })); }

  return { de, heredar, CLAVES, cubo, CUERNOS, ala, PIE, MANO, huella, boca, ojo, chapitas, mirar, revivir };
})();
