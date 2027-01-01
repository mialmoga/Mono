// Generador low-poly toon: la misma semilla produce la misma criatura.
// tipos.js sigue decidiendo nombre y familia (ataques); aquí se dibuja el cuerpo.
const Criaturas = (() => {
  const tipos = [];
  function azar(semilla) { // mulberry32
    let a = semilla >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const tonos = new THREE.DataTexture(new Uint8Array([77, 77, 77, 255, 166, 166, 166, 255, 255, 255, 255, 255]), 3, 1);
  tonos.minFilter = tonos.magFilter = THREE.NearestFilter; tonos.generateMipmaps = false; tonos.needsUpdate = true;
  const toon = color => { const m = new THREE.MeshToonMaterial({ color, gradientMap: tonos }); m.flatShading = true; return m; };
  const borde = new THREE.MeshBasicMaterial({ color: 0x1d2614, side: THREE.BackSide });
  const NE = new THREE.MeshBasicMaterial({ color: 0x1b1b2a }), BL = new THREE.MeshBasicMaterial({ color: 0xffffff }), RS = new THREE.MeshBasicMaterial({ color: 0xff8fb0 });
  const G = {
    sph: new THREE.SphereGeometry(1, 8, 6), ico: new THREE.IcosahedronGeometry(1, 1), box: new THREE.BoxGeometry(1, 1, 1),
    cone3: new THREE.ConeGeometry(1, 1, 3), cone5: new THREE.ConeGeometry(1, 1, 5), cap: new THREE.CapsuleGeometry(0.1, 0.42, 2, 6),
    tor: new THREE.TorusGeometry(0.1, 0.03, 4, 8, Math.PI), curl: new THREE.TorusGeometry(0.2, 0.05, 4, 8, Math.PI * 1.5),
    cyl: new THREE.CylinderGeometry(1, 1, 1, 6)
  };
  const S3 = n => [n, n, n];
  function part(par, geo, mat, { p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0], o = 0.045 } = {}) {
    const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.scale.set(...s); m.rotation.set(...r);
    if (o > 0) { const k = new THREE.Mesh(geo, borde); k.scale.set(1 + o / s[0], 1 + o / s[1], 1 + o / s[2]); m.add(k); }
    par.add(m); return m;
  }
  function sobre(f, th, ph) {
    const x = f.W * Math.sin(ph) * Math.sin(th), y = f.cy + f.H * Math.cos(ph), z = f.D * Math.sin(ph) * Math.cos(th);
    const n = new THREE.Vector3(x / (f.W * f.W), (y - f.cy) / (f.H * f.H), z / (f.D * f.D)).normalize();
    return { p: new THREE.Vector3(x, y, z), n };
  }
  const zde = (f, x, y) => f.box ? f.D : f.D * (f.k || 1) * Math.sqrt(Math.max(0.08, 1 - (x / f.W) ** 2 - ((y - f.cy) / f.H) ** 2));

  function rasgos(semilla) {
    const r = azar(semilla ^ 0x9e3779b9), pick = a => a[Math.floor(r() * a.length)], T = {};
    T.shape = pick(['blob', 'blob', 'tall', 'wide', 'pear', 'gem', 'cube']);
    T.hue = r(); T.sat = 0.5 + r() * 0.35; T.lig = 0.52 + r() * 0.12; T.hue2 = (T.hue + 0.08 + r() * 0.5) % 1;
    T.eyes = pick([2, 2, 2, 2, 1, 3]); T.eyeSize = 0.75 + r() * 0.55; T.eyeGap = 0.75 + r() * 0.5; T.eyeStyle = pick(['dot', 'dot', 'big']);
    T.ears = pick(['none', 'cone', 'ball', 'bunny', 'fin', 'cone', 'ball']); T.horns = pick(['none', 'none', 'one', 'two']);
    T.tail = pick(['none', 'ball', 'cone', 'curl', 'ball']); T.arms = r() < 0.7; T.feet = r() < 0.85;
    T.antenna = pick(['none', 'none', 'one', 'two']); T.spots = pick(['none', 'none', 'dots', 'belly', 'belly']);
    T.cheeks = r() < 0.6; T.wings = pick(['none', 'none', 'none', 'small']);
    return T;
  }

  const aHex = (h, s, l) => '#' + new THREE.Color().setHSL(h, s, l).getHexString();
  function genesNuevos(semilla) {
    const T = rasgos(semilla);
    return { forma: T.shape, c1: aHex(T.hue, T.sat, T.lig), c2: aHex(T.hue2, T.sat, T.lig - 0.06), c3: aHex(T.hue, T.sat * 0.6, Math.min(0.9, T.lig + 0.26)),
      ojos: T.eyes, tamOjo: T.eyeSize, sepOjo: T.eyeGap, estiloOjo: T.eyeStyle, orejas: T.ears, cuernos: T.horns, cola: T.tail,
      brazos: T.arms, pies: T.feet, antena: T.antenna, manchas: T.spots, mejillas: T.cheeks, alas: T.wings, raro: null };
  }

  // Traduce una criatura clásica a genes, para que pueda heredarlos
  function genesClasicos(tipo, al, uno, col) {
    let oreja = null, conos = 0;
    tipo.armar({ al, col, bola() {}, ojos() {}, cono() { conos++; },
      uno(l) { const v = uno(l); if (l.includes('redonda')) oreja = v; return v; } });
    const g = { forma: tipo.id, c1: col.piel, c2: col.acento, c3: col.panza, ojos: 2, tamOjo: 1.15, sepOjo: 1, estiloOjo: 'big',
      orejas: 'none', cuernos: 'none', cola: 'none', brazos: false, pies: false, antena: 'none', manchas: 'none', mejillas: false, alas: 'none', raro: null };
    if (tipo.id === 'peludo') Object.assign(g, { orejas: { pico: 'cone', redonda: 'ball', larga: 'bunny' }[oreja] || 'cone', cola: 'ball', brazos: true, pies: true });
    if (tipo.id === 'gota') Object.assign(g, conos ? { cuernos: 'one' } : { antena: 'one' });
    if (tipo.id === 'dino') Object.assign(g, { cuernos: 'two', alas: 'small', cola: 'cone', brazos: true, pies: true });
    return g;
  }

  function cuerpo(semilla, g, F) {
    const T = { shape: g.forma, eyes: g.ojos, eyeSize: g.tamOjo, eyeGap: g.sepOjo, eyeStyle: g.estiloOjo, ears: g.orejas, horns: g.cuernos,
      tail: g.cola, arms: g.brazos, feet: g.pies, antenna: g.antena, spots: g.manchas, cheeks: g.mejillas, wings: g.alas,
      hue: new THREE.Color(g.c1).getHSL({}).h };
    const R = azar(semilla ^ 0x1234567), inner = new THREE.Group();
    const piezas = { ojos: [], brazos: [], orejas: [], alas: [], antenas: [], cola: null, boca: null, nino: [], adulto: [], crecen: [] };
    const hsl = (h, s, l) => new THREE.Color().setHSL(h, s, l);
    const mM = toon(g.c1), mS = toon(g.c2), mL = toon(g.c3);
    let core, f, hocico = 0; const piel1 = g.c1;
    switch (T.shape) {
      case 'tall': core = f = { cy: 1.1, W: 0.72, H: 1.1, D: 0.7 }; part(inner, G.sph, mM, { p: [0, 1.1, 0], s: [0.72, 1.1, 0.7] }); break;
      case 'wide': core = f = { cy: 0.68, W: 1.15, H: 0.68, D: 0.9 }; part(inner, G.sph, mM, { p: [0, 0.68, 0], s: [1.15, 0.68, 0.9] }); break;
      case 'pear': core = { cy: 0.62, W: 0.95, H: 0.62, D: 0.85 }; f = { cy: 1.57, W: 0.7, H: 0.6, D: 0.62 };
        part(inner, G.sph, mS, { p: [0, 0.62, 0], s: [0.95, 0.62, 0.85] }); part(inner, G.sph, mM, { p: [0, 1.57, 0], s: [0.7, 0.6, 0.62] }); break;
      case 'gem': core = f = { cy: 1, W: 0.85, H: 1, D: 0.85, k: 0.92 }; part(inner, G.ico, mM, { p: [0, 1, 0], s: [0.85, 1, 0.85] }); break;
      case 'cube': core = f = { cy: 0.8, W: 0.85, H: 0.8, D: 0.8, box: true }; mM.flatShading = false; part(inner, Facciones.cubo, mM, { p: [0, 0.8, 0], s: [1.7, 1.6, 1.6] }); break;
      case 'peludo': core = { cy: 0.55, W: 0.55, H: 0.5, D: 0.47 }; f = { cy: 1.3, W: 0.66, H: 0.56, D: 0.56 };
        part(inner, G.sph, mM, { p: [0, 0.55, 0], s: [0.55, 0.5, 0.47] }); part(inner, G.sph, mL, { p: [0, 0.48, 0.3], s: [0.36, 0.33, 0.22], o: 0 });
        part(inner, G.sph, mM, { p: [0, 1.3, 0], s: [0.66, 0.56, 0.56] }); part(inner, G.sph, mS, { p: [0, 1.2, 0.56], s: [0.09, 0.07, 0.07], o: 0 }); break;
      case 'dino': core = { cy: 0.65, W: 0.55, H: 0.6, D: 0.5 }; f = { cy: 1.38, W: 0.55, H: 0.48, D: 0.5 }; hocico = 0.82;
        part(inner, G.sph, mM, { p: [0, 0.65, 0], s: [0.55, 0.6, 0.5] }); part(inner, G.sph, mL, { p: [0, 0.57, 0.33], s: [0.37, 0.42, 0.22], o: 0 });
        part(inner, G.sph, mM, { p: [0, 1.38, 0.05], s: [0.55, 0.48, 0.5] }); part(inner, G.sph, mM, { p: [0, 1.2, 0.48], s: [0.32, 0.22, 0.27] });
        [-1, 1].forEach(x => part(inner, G.sph, NE, { p: [x * 0.1, 1.27, 0.74], s: S3(0.03), o: 0 })); break;
      case 'gota': core = f = { cy: 0.8, W: 0.85, H: 0.8, D: 0.72 }; part(inner, G.sph, mM, { p: [0, 0.8, 0], s: [0.85, 0.8, 0.72] });
        part(inner, G.sph, mL, { p: [0, 0.45, 0.47], s: [0.48, 0.32, 0.3], o: 0 }); break;
      default: core = f = { cy: 0.82, W: 0.95, H: 0.82, D: 0.85 }; part(inner, G.sph, mM, { p: [0, 0.82, 0], s: [0.95, 0.82, 0.85] });
    }
    const top = f.cy + f.H;
    if (T.feet) [-1, 1].forEach(x => { const alto = F.pata === 'cojincitos' ? 0.14 : 0.11, pie = part(inner, Facciones.PIE[F.pata], mS, { p: [x * 0.4 * core.W, alto - 0.01, (core.box ? 0.92 : 0.42) * core.D], s: [0.18, alto, 0.22] }); Facciones.huella(part, pie, F.pata); });
    const grande = T.eyeStyle === 'big', ep = T.eyes === 1 ? [[0, 0.1]] : T.eyes === 2 ? [[-0.38 * T.eyeGap, 0.12], [0.38 * T.eyeGap, 0.12]] : [[-0.42, 0.05], [0.42, 0.05], [0, 0.42]];
    // ojos grandes, sin que se encimen
    const tope = T.eyes === 1 ? 0.3 : T.eyes === 2 ? 0.9 * 0.38 * T.eyeGap * f.W : 0.5 * Math.hypot(0.42 * f.W, 0.37 * f.H) * 0.94;
    const rx = Math.min(tope, grande ? Math.max(0.17, 0.165 * T.eyeSize + 0.015) : Math.max(0.135, 0.15 * T.eyeSize + 0.01) * (T.eyes === 1 ? 1.35 : 1)), ry = rx * 1.14, sitios = [];
    for (const [nx, ny] of ep) {
      const x = nx * f.W, y = f.cy + ny * f.H, g = new THREE.Group();
      g.position.set(x, y, zde(f, x, y) + (f.box ? 0.01 : 0)); inner.add(g);
      Facciones.ojo(part, g, F, { rx, ry, rz: rx * 0.42, blanco: grande, lado: Math.sign(x), piel: piel1, solo: T.eyes === 1 });
      g.userData.r = rx * 1.06; piezas.ojos.push(g);
      if (x) sitios.push([x, y]);
    }
    // con pancita la boca sube tantito para que no la tape
    const conPanza = T.spots === 'belly' && core === f, my = hocico ? 1.11 : f.cy - (g.forma === 'gota' ? 0.12 : g.forma === 'peludo' ? 0.5 : conPanza ? 0.24 : 0.3) * f.H, mg = new THREE.Group();
    mg.position.set(0, my, hocico || zde(f, 0, my) + (g.forma === 'gota' ? 0.08 : 0.02)); mg.scale.setScalar(hocico ? 0.85 : Math.max(0.9, Math.min(1.2, f.W * 1.25))); inner.add(mg);
    piezas.boca = Facciones.boca(part, mg, bocaPara(g.forma, F.boca), toon); piezas.labios = mg;
    if (T.cheeks || F.chapa) piezas.chapas = Facciones.chapitas(part, inner, piel1, (sitios.length ? sitios : [[-0.45 * f.W, f.cy + 0.1 * f.H], [0.45 * f.W, f.cy + 0.1 * f.H]]).map(([x, y]) => {
      const cx = Math.sign(x) * Math.min(f.W * (f.box ? 0.8 : 0.74), Math.abs(x) + rx * 0.55), cy = y - ry * 1.02 - 0.05; return [cx, cy, zde(f, cx, cy) + (f.box ? 0 : -0.01), f.W < 0.7 ? 0.85 : 1]; }));

    // Rasgos de joven (nino) y de adulto
    const N = new THREE.Group(), A = new THREE.Group(); inner.add(N, A); piezas.nino.push(N); piezas.adulto.push(A);
    if (T.arms) [-1, 1].forEach(s => {
      const g = new THREE.Group(); g.position.set(s * core.W * 0.95, core.cy + core.H * 0.1, 0.05); N.add(g);
      part(g, Facciones.MANO[F.pata], mS, { p: [s * 0.1, -0.05, 0], s: S3(0.14), r: [0, 0, s * 0.95] }); g.rotation.z = -s * 0.3; piezas.brazos.push({ g, base: -s * 0.3, ph: s }); crece(piezas, g, 'brazo');
    });
    [-1, 1].forEach(s => {
      let m = null;
      if (T.ears === 'cone') m = part(N, G.cone5, mS, { p: [s * 0.55 * f.W, top - 0.02, 0], s: [0.17, 0.4, 0.17], r: [0, 0, -s * 0.4] });
      else if (T.ears === 'ball') m = part(N, G.sph, mS, { p: [s * 0.68 * f.W, f.box ? top + 0.06 : f.cy + f.H * 0.75, 0], s: S3(0.2) });
      else if (T.ears === 'bunny') m = part(N, G.cap, mS, { p: [s * 0.38 * f.W, top + 0.2, 0], r: [0, 0, -s * 0.15], o: 0.04 });
      else if (T.ears === 'fin') m = part(N, G.cone3, mS, { p: [s * f.W * 0.98, f.cy + 0.2 * f.H, 0], s: [0.2, 0.45, 0.07], r: [0, 0, -s * 1.2] });
      if (m && T.ears !== 'fin') dentroOreja(m, T.ears === 'bunny', g.c3);
      if (m) crece(piezas, m, 'oreja', T.ears === 'fin' ? 0 : 1);
      if (m) piezas.orejas.push({ m, base: m.rotation.z, ph: s });
    });
    if (T.tail !== 'none') {
      const ty = core.cy - 0.25 * core.H, tz = -core.D * 0.98;
      piezas.cola = T.tail === 'ball' ? part(N, G.sph, mL, { p: [0, ty, tz], s: S3(0.17) })
        : T.tail === 'cone' ? part(N, G.cone5, mL, { p: [0, ty + 0.1, tz - 0.1], s: [0.13, 0.45, 0.13], r: [-1.6, 0, 0] })
        : part(N, G.curl, mL, { p: [0, ty, tz], r: [0, Math.PI / 2, 0], o: 0.03 });
      crece(piezas, piezas.cola, 'cola');
    }
    if (T.spots === 'belly') part(N, G.sph, mL, core.box ? { p: [0, core.cy - 0.6 * core.H, core.D], s: [core.W * 0.5, core.H * 0.3, 0.05], o: 0 } : { p: [0, core.cy - 0.5 * core.H, 0.22 * core.D], s: [core.W * 0.6, core.H * 0.4, 0.75 * core.D], o: 0 });
    if (T.spots === 'dots' && !f.box) for (let i = 0; i < 7; i++) {
      const arriba = R() < 0.6, th = arriba ? (R() * 2 - 1) * 1.5 : (R() < 0.5 ? -1 : 1) * (1.1 + R() * 0.5), ph = arriba ? 0.35 + R() * 0.5 : 1 + R() * 0.9;
      const e = sobre(f, th, ph), m = part(N, G.sph, mS, { p: e.p.toArray(), s: [0.1, 0.1, 0.04], o: 0 });
      m.lookAt(e.p.clone().add(e.n));
    }
    if (T.horns !== 'none') (T.horns === 'one' ? [0] : [-1, 1]).forEach(s => crece(piezas, part(A, Facciones.CUERNOS[s ? F.cuerno : F.cuerno === 'curvo' ? 'recto' : F.cuerno], mL, { p: [s * 0.34 * f.W, top + (f.box ? 0.1 : 0.03), 0], s: [0.1, 0.36, 0.1], r: [0, s < 0 ? Math.PI : 0, -Math.abs(s) * 0.5] }), 'cuerno', 1));
    if (T.antenna !== 'none') (T.antenna === 'one' ? [0] : [-1, 1]).forEach(s => {
      const g = new THREE.Group(); g.position.set(s * 0.3 * f.W, top - 0.04, 0); A.add(g);
      part(g, G.cyl, NE, { p: [0, 0.2, 0], s: [0.025, 0.4, 0.025], o: 0 });
      part(g, G.sph, new THREE.MeshBasicMaterial({ color: hsl((T.hue + 0.5) % 1, 0.9, 0.6) }), { p: [0, 0.42, 0], s: S3(0.08) });
      crece(piezas, g, 'antena'); piezas.antenas.push({ g, base: s * 0.15, ph: s });
    });
    if (T.wings !== 'none') [-1, 1].forEach(s => {
      const g = new THREE.Group(); g.position.set(s * core.W * 0.8, core.cy + 0.2 * core.H, -core.D * 0.5); A.add(g);
      Facciones.ala(part, g, F.ala, s, mL, 0.62); piezas.alas.push({ g, sx: s }); crece(piezas, g, 'ala');
    });
    if (g.raro === 'brillante') [[-0.95, 0.5], [0.95, 1.2], [-0.7, 1.7], [0.6, 0.2]].forEach(([x, y]) =>
      part(inner, new THREE.OctahedronGeometry(1), new THREE.MeshBasicMaterial({ color: '#fff27a' }), { p: [x, y, 0.3], s: S3(0.09), o: 0.03 }));
    return { inner, piezas, cabeza: { ...f }, col: { piel: g.c1 } };
  }

  // Los que ya tienen nariz u hocico no usan pico
  const bocaPara = (forma, b) => b === 'pico' && (forma === 'peludo' || forma === 'dino') ? 'gato' : b;
  const interior = c => '#' + new THREE.Color(c).lerp(new THREE.Color('#ff8fb0'), 0.5).getHexString();
  const dentroOreja = (m, larga, c) => part(m, m.geometry, toon(interior(c)), larga ? { p: [0, 0.01, 0.055], s: [0.6, 0.78, 0.6], o: 0 } : m.geometry === G.cone5 ? { p: [0, -0.12, 0.42], s: [0.62, 0.68, 0.62], o: 0 } : { p: [0, -0.04, 0.5], s: [0.62, 0.66, 0.6], o: 0 });

  // Lo que crece con la edad: guarda de dónde nace la pieza, para que brote desde ahí. lado: 1 nace abajo, -1 nace arriba, 0 en su bisagra
  function crece(piezas, o, de, lado = 0) {
    let base = new THREE.Vector3();
    if (lado) { o.geometry.boundingBox || o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; base.set(0, lado * (b.max.y - b.min.y) / 2 * o.scale.y, 0).applyEuler(o.rotation); }
    piezas.crecen.push({ o, de, base }); return o;
  }

  // Formas clásicas (las de tipos.js) con el acabado low-poly toon
  const bolaG = new THREE.SphereGeometry(1, 12, 9);
  function clasica(tipo, al, uno, col, F) {
    const inner = new THREE.Group(), ojos = [], alas = [], sitios = [], id = tipo.id, pz = { crecen: [] };
    let cabeza = { cy: 1, W: 0.6, H: 0.5, D: 0.5 }, cima = 0, cz = 0, rOjo = 0;
    tipo.armar({
      al, uno, col,
      bola: (c, p, s, contorno = true) => {
        if (id === 'gota' && c === '#4a2035') return; // la boca se pone abajo
        if (s[0] > 0.45 && p[1] + s[1] > cima) { cima = p[1] + s[1]; cz = p[2]; cabeza = { cy: p[1], W: s[0], H: s[1], D: s[2] }; }
        const lado = Math.abs(p[0]) > 0.2, pie = lado && id !== 'gota' && p[1] < 0.2, mano = lado && id !== 'gota' && p[1] > 0.5 && p[1] < 0.9;
        const m = part(inner, pie && F.pata === 'deditos' ? Facciones.PIE.deditos : mano ? F.pata === 'deditos' ? Facciones.MANO.deditos : bolaG : bolaG, toon(c), { p, s, o: contorno ? 0.04 : 0 });
        if (pie) Facciones.huella(part, m, F.pata);
        if (id === 'peludo' && lado && p[1] > 1.5) { dentroOreja(m, false, col.panza); crece(pz, m, 'oreja', 1); }
        if (mano) crece(pz, m, 'brazo', -1);
        if (id === 'gota' && s[0] < 0.2) { crece(pz, m, 'antena', 1); if (s[0] > 0.1) pz.crecen.at(-1).base.y = 0.48; } // bolita y palito nacen del mismo lugar
        return m;
      },
      cono: (c, p, radio, alto, r) => {
        const s = Math.sign(p[0]);
        if (id === 'dino' && s && p[1] < 1.5) { // alas con bisagra, para que aleteen
          const g = new THREE.Group(); g.position.set(s * 0.42, 0.9, -0.3); inner.add(g); alas.push({ g, sx: s }); crece(pz, g, 'ala'); return Facciones.ala(part, g, F.ala, s, toon(c), 0.3 + alto * 0.62);
        }
        if (id === 'dino' && s || id === 'gota') return crece(pz, part(inner, Facciones.CUERNOS[s || F.cuerno !== 'curvo' ? F.cuerno : 'recto'], toon(c), { p, s: [radio * 0.92, alto, radio * 0.92], r: [r[0] * (s < 0 ? -1 : 1), (id === 'dino' ? s < 0 : s >= 0) ? Math.PI : 0, id === 'dino' ? -Math.abs(r[2]) - 0.2 : Math.abs(r[2])], o: 0.035 }), 'cuerno', 1);
        const m = part(inner, new THREE.ConeGeometry(radio, alto, 8), toon(c), { p, r, o: 0 });
        m.add(new THREE.Mesh(new THREE.ConeGeometry(radio + 0.035, alto + 0.08, 8), borde));
        if (id === 'peludo') part(m, new THREE.ConeGeometry(radio * 0.62, alto * 0.66, 8), toon(interior(col.panza)), { p: [0, -alto * 0.1, radio * 0.45], o: 0 });
        return id === 'peludo' ? crece(pz, m, 'oreja', 1) : m;
      },
      ojos(y, z, sep, t) {
        const rx = Math.min(sep * 0.93, t * 1.12); rOjo = rx;
        for (const x of [-1, 1]) {
          const g = new THREE.Group(); g.position.set(x * sep, y, z); inner.add(g);
          Facciones.ojo(part, g, F, { rx, ry: rx * 1.18, rz: t * 0.62, blanco: true, lado: x, piel: col.piel });
          g.userData.r = rx * 1.08; ojos.push(g); sitios.push([x * sep, y]);
        }
      }
    });
    const f = cabeza, my = { peludo: 1, dino: 1.13 }[id] || f.cy * 0.9, mg = new THREE.Group();
    mg.position.set(0, my, (id === 'dino' ? 0.775 : zde(f, 0, my) + 0.03)); mg.scale.setScalar(id === 'gota' ? 1.05 : 0.85); inner.add(mg);
    const boca = Facciones.boca(part, mg, bocaPara(id, F.boca), toon);
    pz.labios = mg; if (F.chapa) pz.chapas = Facciones.chapitas(part, inner, col.piel, sitios.map(([x, y]) => { const cx = Math.sign(x) * Math.min(f.W * 0.74, Math.abs(x) + rOjo * 0.7), cy = y - rOjo * 1.2 - 0.05; return [cx, cy, cz + zde(f, cx, cy) - 0.005, 0.85]; }));
    return { inner, cabeza, piezas: { ojos, brazos: [], orejas: [], alas, antenas: [], cola: null, boca, nino: [], adulto: [], ...pz } };
  }

  // Accesorios: se acomodan según la cabeza y los ojos de cada criatura
  // de qué está hecho cada accesorio: { color: material, '*': lo demás }
  const HECHOS = {
    corona: { '#ffcc22': 'metal', '#e0457b': 'cristal' }, casco: { '*': 'metal' }, vikingo: { '#f7f3e3': 'mate', '*': 'metal' }, laurel: { '#ffd93d': 'metal', '*': 'mate' }, halo: { '*': 'perla' },
    collar: { '#ffcc22': 'metal', '#ffe14d': 'metal', '#3df0c0': 'cristal' }, santa: { '*': 'peluche' }, bufanda: { '*': 'peluche' }, orejas: { '*': 'peluche' }, conejo: { '*': 'peluche' }, alas: { '*': 'peluche' }, tutu: { '*': 'peluche' },
    burro: { '*': 'peluche' }, calzon: { '*': 'mate' }, payaso: { '#ff2d3f': 'gomita', '*': 'peluche' }, letrero: { '*': 'mate' },
    copete: { '*': 'gomita' }, bob: { '#ffcc22': 'metal', '#3df0c0': 'cristal', '*': 'mate' }, melena: { '*': 'mate' }, condesa: { '#ff7fb0': 'gomita', '*': 'mate' }, tubos: { '#6b3f2a': 'mate', '*': 'gomita' },
    boina: { '*': 'mate' }, gorra: { '*': 'mate' }, chistera: { '*': 'mate' }, chef: { '*': 'mate' }, paja: { '*': 'mate' }, pescador: { '*': 'mate' }, charro: { '#ffcc22': 'metal', '*': 'mate' }, pirata: { '*': 'mate' }, bruja: { '#ffcc22': 'metal', '*': 'mate' }, catrina: { '*': 'mate' },
    capa: { '#ffcc22': 'metal', '*': 'mate' }, mochila: { '*': 'mate' }, parche: { '*': 'mate' }, bigote: { '*': 'peluche' }, brote: { '*': 'mate' }, flor: { '*': 'mate' }, guirnalda: { '*': 'mate' }, mono: { '*': 'perla' }, corbata: { '*': 'perla' },
    hongo: { '*': 'gomita' }, antenitas: { '#44405a': 'metal', '*': 'gomita' }, diadema: { '#c9c6d8': 'metal', '*': 'gomita' }, rana: { '#62bf5a': 'gomita' }, mariposa: { '#241838': 'mate', '*': 'cristal' }, unicornio: { '*': 'perla' }, cuernos: { '*': 'mate' }, audifonos: { '#c9c6d8': 'metal' }
  };
  function accesorio(inner, piezas, f, id) {
    const antes = new Set(); inner.traverse(o => antes.add(o)); ponerAccesorio(inner, piezas, f, id);
    const nuevos = []; inner.traverse(o => { if (!antes.has(o) && antes.has(o.parent)) nuevos.push(o); }); nuevos.forEach(g => Brillos.vestirDe(g, HECHOS[id]));
  }
  function ponerAccesorio(inner, piezas, f, id) {
    const ojos = piezas.ojos, testa = piezas.testa;
    if (!id) return;
    const top = f.cy + f.H, k = Math.max(0.75, Math.min(1.15, f.W / 0.7));
    const g = new THREE.Group(); inner.add(g);
    // gorros y lentes siguen a la cabeza
    if (testa && !['bufanda', 'collar', 'capa', 'alas', 'corbata', 'mochila', 'tutu', 'letrero', ...Pro.CUERPO].includes(id)) { testa.add(g); g.position.y = -testa.position.y; }
    else if (testa?.scale.x > 1) g.scale.set(testa.scale.x * 0.96, 1, testa.scale.x * 0.96); // lo del cuello se ensancha con la cabezota
    if (Pelucas.es(id)) return Pelucas.poner(id, { g, f, k, top, toon, ojos, testa });
    if (Ridiculo.es(id)) return Ridiculo.poner(id, { g, f, k, top, part, toon, G, ojos, testa });
    if (Pro.es(id)) return Pro.poner(id, { g, f, k, top, part, toon, borde, G, ojos });
    if (f.cuello && ['bufanda', 'collar', 'tutu'].includes(id)) f = { ...f, ...f.cuello, cy: id === 'tutu' ? 0.8 : f.cy }; // el tardígrado no tiene cuello: le quedan por fuera de la gelatina
    const cono = (r, h, c, x, y, z, rz = 0) => part(g, new THREE.ConeGeometry(r, h, 8), toon(c), { p: [x, y, z], r: [0, 0, rz], o: 0 })
      .add(new THREE.Mesh(new THREE.ConeGeometry(r + 0.03, h + 0.07, 8), borde));
    const cil = (r, h, c, y) => part(g, G.cyl, toon(c), { p: [0, y, 0], s: [r, h, r], o: 0.04 });
    const bola = (r, c, x, y, z, s = [r, r, r]) => part(g, G.sph, toon(c), { p: [x, y, z], s, o: 0.03 });
    if (id === 'fiesta') { cono(0.3 * k, 0.62 * k, '#ff4d8d', 0, top + 0.24 * k, 0); bola(0.09, '#ffe03d', 0, top + 0.58 * k, 0); }
    if (id === 'gorra') { bola(0, '#3d7bff', 0, top - 0.03, 0, [0.46 * k, 0.24 * k, 0.46 * k]); part(g, G.box, toon('#2b57c4'), { p: [0, top - 0.04, 0.48 * k], s: [0.46 * k, 0.07, 0.34 * k], o: 0.035 }); }
    if (id === 'mono') { const x = f.W * 0.45, y = top + 0.02; for (const s of [-1, 1]) cono(0.17, 0.3, '#ff3d6e', x + s * 0.15, y, f.D * 0.35, s * Math.PI / 2); bola(0.08, '#ffd1dd', x, y, f.D * 0.35 + 0.02); }
    if (id === 'bufanda') {
      const y = f.cy - 0.62 * f.H, a = 0.8;
      part(g, new THREE.TorusGeometry(1, 0.13, 6, 16), toon('#e8432e'), { p: [0, y, 0], s: [f.W * a + 0.04, f.D * a + 0.04, 1], r: [Math.PI / 2, 0, 0], o: 0 });
      part(g, G.box, toon('#e8432e'), { p: [f.W * 0.35, y - 0.2, f.D * a + 0.08], s: [0.17, 0.4, 0.08], r: [0, 0, 0.2], o: 0.035 });
    }
    if (id === 'corona') { cil(0.3 * k, 0.14, '#ffcc22', top + 0.04); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; cono(0.09, 0.22, '#ffcc22', Math.sin(a) * 0.23 * k, top + 0.2, Math.cos(a) * 0.23 * k); } bola(0.06, '#e0457b', 0, top + 0.05, 0.31 * k); }
    if (id === 'chistera') { cil(0.46 * k, 0.06, '#2a1b3e', top); cil(0.29 * k, 0.48 * k, '#2a1b3e', top + 0.26 * k); cil(0.3 * k, 0.1, '#e0457b', top + 0.09); }
    if (id === 'santa') { cil(0.36 * k, 0.13, '#ffffff', top); cono(0.31 * k, 0.6 * k, '#e8432e', 0.08 * k, top + 0.32 * k, 0, -0.3); bola(0.1, '#ffffff', 0.19 * k, top + 0.62 * k, 0); }
    if (id === 'laurel') for (let i = 0; i < 12; i++) { const a = 0.5 + i / 11 * 5.3; bola(0, i % 2 ? '#ffd93d' : '#62bf5a', Math.sin(a) * 0.42 * k, top - 0.02 + Math.cos(a) * 0.03, Math.cos(a) * 0.42 * k, [0.1, 0.07, 0.1]); }
    if (id === 'orejas') for (const s of [-1, 1]) { cono(0.2 * k, 0.4 * k, '#3a2c4a', s * 0.33 * k, top + 0.12 * k, 0, -s * 0.35); bola(0, '#ff9bc2', s * 0.32 * k, top + 0.09 * k, 0.14 * k, [0.07 * k, 0.12 * k, 0.04]); }
    if (id === 'chef') { cil(0.3 * k, 0.3 * k, '#ffffff', top + 0.12 * k); for (const [x, y] of [[-0.22, 0.34], [0.22, 0.34], [0, 0.44]]) bola(0, '#ffffff', x * k, top + y * k, 0, [0.23 * k, 0.19 * k, 0.23 * k]); }
    if (id === 'cuernos') for (const s of [-1, 1]) cono(0.12 * k, 0.34 * k, '#e8432e', s * 0.3 * k, top + 0.11 * k, 0.05, -s * 0.55);
    if (id === 'paja') { cil(0.68 * k, 0.05, '#f0cf6a', top); cil(0.33 * k, 0.24 * k, '#f0cf6a', top + 0.13 * k); cil(0.345 * k, 0.07, '#e8432e', top + 0.07); }
    if (id === 'pescador') { cil(0.56 * k, 0.07, '#4f8a5b', top - 0.02); cil(0.36 * k, 0.26 * k, '#5fa06c', top + 0.11 * k); bola(0.06, '#ffd93d', 0.22 * k, top + 0.14 * k, 0.3 * k); }
    if (id === 'catrina') { cil(0.82 * k, 0.05, '#241838', top); cil(0.32 * k, 0.22 * k, '#241838', top + 0.12 * k); for (let i = 0; i < 7; i++) { const a = -1.5 + i * 0.5; bola(0.11 * k, ['#ffb000', '#ff4d8d', '#ffffff'][i % 3], Math.sin(a) * 0.46 * k, top + 0.1, Math.cos(a) * 0.46 * k); } cono(0.09, 0.55 * k, '#c08bff', 0.45 * k, top + 0.35 * k, -0.2, -0.7); }
    if (id === 'collar') { const y = f.cy - 0.6 * f.H, a = 0.82; part(g, new THREE.TorusGeometry(1, 0.06, 6, 18), toon('#ffcc22'), { p: [0, y, 0], s: [f.W * a + 0.04, f.D * a + 0.04, 1], r: [Math.PI / 2, 0, 0], o: 0 }); bola(0.14, '#ffe14d', 0, y - 0.12, f.D * a + 0.09); bola(0.06, '#3df0c0', 0, y - 0.12, f.D * a + 0.22); }
    if (id === 'capa') { part(g, G.box, toon('#c8283c'), { p: [0, f.cy - f.H * 0.42, -f.D * 0.95], s: [f.W * 2.35, f.H * 1.35, 0.07], r: [0.22, 0, 0], o: 0.035 }); for (const s of [-1, 1]) bola(0.11, '#ffcc22', s * f.W * 0.78, f.cy + f.H * 0.2, f.D * 0.3); }
    if (id === 'alas') for (const s of [-1, 1]) for (const [dx, dy, l] of [[0.3, 0.28, 0.5], [0.24, -0.02, 0.38], [0.14, -0.27, 0.27]]) part(g, G.sph, toon('#f4f8ff'), { p: [s * (f.W + dx), f.cy + dy, -f.D * 0.45], s: [l, 0.14, 0.08], r: [0, 0, s * (0.5 + dy)], o: 0.035 });
    if (id === 'diadema') for (const s of [-1, 1]) { cil(0.025, 0.3, '#c9c6d8', top).position.x = s * 0.22 * k; const x = s * 0.22 * k, y = top + 0.24; for (const d of [-1, 1]) bola(0.09, '#e8325f', x + d * 0.065, y, 0); cono(0.13, 0.15, '#e8325f', x, y - 0.1, 0, Math.PI); }
    if (id === 'guirnalda') for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; bola(0.09 * k, ['#ff9bd2', '#fff27a', '#ffffff', '#62bf5a'][i % 4], Math.sin(a) * 0.42 * k, top - 0.02, Math.cos(a) * 0.42 * k); }
    if (id === 'brote') { cil(0.03, 0.22, '#3f9b45', top + 0.1); for (const s of [-1, 1]) part(g, G.sph, toon('#62bf5a'), { p: [s * 0.13, top + 0.24, 0], s: [0.15, 0.05, 0.09], r: [0, 0, s * 0.45], o: 0.025 }); }
    if (id === 'mariposa') { const x = f.W * 0.4, y = top + 0.08, z = f.D * 0.3; for (const s of [-1, 1]) { bola(0, '#ffb000', x + s * 0.13, y + 0.07, z, [0.13, 0.11, 0.04]); bola(0, '#ff4d8d', x + s * 0.1, y - 0.07, z, [0.09, 0.08, 0.04]); } bola(0, '#241838', x, y, z + 0.02, [0.035, 0.14, 0.035]); }
    if (id === 'boina') { part(g, G.sph, toon('#c8283c'), { p: [0.08 * k, top + 0.02, 0], s: [0.5 * k, 0.17 * k, 0.5 * k], r: [0, 0, -0.18], o: 0.035 }); bola(0.06, '#c8283c', 0.12 * k, top + 0.2 * k, 0); }
    if (id === 'casco') { bola(0, '#ffd21f', 0, top - 0.02, 0, [0.47 * k, 0.3 * k, 0.47 * k]); cil(0.58 * k, 0.05, '#ffd21f', top - 0.03); part(g, G.box, toon('#f2a31b'), { p: [0, top + 0.19 * k, 0], s: [0.1, 0.14, 0.6 * k], o: 0.02 }); }
    if (id === 'antenitas') for (const s of [-1, 1]) { part(g, G.cyl, toon('#44405a'), { p: [s * 0.26 * k, top + 0.18, 0], s: [0.025, 0.42, 0.025], r: [0, 0, -s * 0.3], o: 0 }); bola(0.11, s > 0 ? '#3df0c0' : '#ff4d8d', s * 0.34 * k, top + 0.4, 0); }
    if (id === 'conejo') for (const s of [-1, 1]) { part(g, G.sph, toon('#f7f3e3'), { p: [s * 0.22 * k, top + 0.36 * k, 0], s: [0.13 * k, 0.42 * k, 0.09 * k], r: [0, 0, -s * 0.22], o: 0.035 }); part(g, G.sph, toon('#ff9bc2'), { p: [s * 0.22 * k, top + 0.36 * k, 0.08 * k], s: [0.06 * k, 0.29 * k, 0.03], r: [0, 0, -s * 0.22], o: 0 }); }
    if (id === 'helice') { bola(0, '#e8432e', 0, top - 0.03, 0, [0.45 * k, 0.24 * k, 0.45 * k]); cil(0.03, 0.2, '#44405a', top + 0.26 * k); for (const s of [-1, 1]) part(g, G.sph, toon(s > 0 ? '#ffd21f' : '#3d7bff'), { p: [s * 0.2, top + 0.26 * k + 0.1, 0], s: [0.2, 0.035, 0.08], o: 0.02 }); }
    if (id === 'rana') { bola(0, '#62bf5a', 0, top - 0.02, 0, [0.52 * k, 0.24 * k, 0.5 * k]); for (const s of [-1, 1]) { bola(0.16 * k, '#62bf5a', s * 0.27 * k, top + 0.22 * k, 0.08); bola(0.1 * k, '#ffffff', s * 0.27 * k, top + 0.24 * k, 0.19 * k); bola(0.045 * k, '#1b1030', s * 0.27 * k, top + 0.24 * k, 0.29 * k); } }
    if (id === 'hongo') { bola(0, '#e8432e', 0, top + 0.06, 0, [0.6 * k, 0.34 * k, 0.6 * k]); for (const [x, y, z] of [[0, 0.4, 0], [-0.38, 0.2, 0.3], [0.38, 0.2, 0.3], [0.45, 0.22, -0.25], [-0.45, 0.22, -0.25], [0, 0.22, 0.54]]) bola(0.09 * k, '#ffffff', x * k, top + y * k, z * k); }
    if (id === 'pirata') { part(g, G.sph, toon('#241838'), { p: [0, top + 0.08, 0], s: [0.62 * k, 0.26 * k, 0.34 * k], o: 0.04 }); cil(0.5 * k, 0.08, '#241838', top - 0.01); bola(0.09 * k, '#f7f3e3', 0, top + 0.12 * k, 0.34 * k); for (const s of [-1, 1]) part(g, G.box, toon('#f7f3e3'), { p: [0, top + 0.04, 0.37 * k], s: [0.26 * k, 0.045, 0.03], r: [0, 0, s * 0.45], o: 0 }); }
    if (id === 'unicornio') { for (let i = 0; i < 4; i++) cil(0.13 - i * 0.027, 0.13, i % 2 ? '#ff9bd2' : '#fff27a', top + 0.06 + i * 0.13); cono(0.04, 0.14, '#ff9bd2', 0, top + 0.62, 0); }
    if (id === 'corbata') { const y = f.cy - 0.62 * f.H, z = f.D + 0.14; for (const s of [-1, 1]) cono(0.13, 0.22, '#3d7bff', s * 0.11, y, z, s * Math.PI / 2); bola(0.06, '#2b57c4', 0, y, z + 0.03); }
    if (id === 'mochila') { const y = f.cy - f.H * 0.3; part(g, G.box, toon('#f28a1b'), { p: [0, y, -f.D - 0.12], s: [f.W * 2.3, f.H * 1.05, 0.34], o: 0.04 }); for (const s of [-1, 1]) bola(0, '#8a5a2b', s * f.W * 0.78, y + f.H * 0.2, f.D * 0.3, [0.07, 0.3, 0.07]); }
    if (id === 'tutu') { const y = f.cy - f.H * 0.62; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; bola(0, i % 2 ? '#ff9bd2' : '#ffd1e8', Math.sin(a) * (f.W + 0.05), y, Math.cos(a) * (f.D + 0.05), [0.19, 0.07, 0.19]); } }
    if (id === 'bruja') { cil(0.62 * k, 0.05, '#2a1b3e', top); cono(0.34 * k, 0.72 * k, '#2a1b3e', 0, top + 0.37 * k, 0, 0.12); cil(0.3 * k, 0.08, '#ff8a2b', top + 0.09); }
    if (id === 'bigote' && ojos.length) { const a = ojos[0], b = ojos[1] || a, r = a.userData.r, y = f.hocico?.[0] ?? a.position.y - r * 2 + (testa ? testa.position.y : 0), z = f.hocico?.[1] ?? a.position.z + r * 0.7, x = (a.position.x + b.position.x) / 2;
      for (const s of [-1, 1]) { part(g, G.sph, NE, { p: [x + s * r * 0.8, y, z], s: [r * 0.95, r * 0.36, r * 0.4], r: [0, 0, s * -0.25], o: 0 }); part(g, G.sph, NE, { p: [x + s * r * 1.65, y + r * 0.25, z], s: [r * 0.22, r * 0.22, r * 0.22], o: 0 }); } }
    if (id === 'flor') { const x = -f.W * 0.45, z = f.D * 0.4; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; bola(0.1, '#ff8ad1', x + Math.cos(a) * 0.13, top + Math.sin(a) * 0.13, z); } bola(0.08, '#ffe03d', x, top, z + 0.07); }
    if (id === 'charro') { cil(0.78 * k, 0.06, '#8a5a2b', top); cil(0.74 * k, 0.03, '#ffcc22', top + 0.05); cono(0.33 * k, 0.55 * k, '#8a5a2b', 0, top + 0.28 * k, 0); cil(0.3 * k, 0.07, '#ffcc22', top + 0.1); }
    if (id === 'audifonos') { const y = f.cy + f.H * 0.35; for (const s of [-1, 1]) { bola(0, '#2a1b3e', s * (f.W + 0.05), y, 0, [0.13, 0.23, 0.2]); bola(0, '#3df0c0', s * (f.W + 0.15), y, 0, [0.05, 0.12, 0.1]); }
      part(g, new THREE.TorusGeometry(1, 0.07, 6, 16, Math.PI), toon('#2a1b3e'), { p: [0, y, 0], s: [f.W + 0.05, top + 0.1 - y, 1], o: 0 }); }
    if (id === 'vikingo') { bola(0, '#9a97ad', 0, top - 0.04, 0, [0.48 * k, 0.3 * k, 0.48 * k]); cil(0.49 * k, 0.09, '#8a5a2b', top - 0.05); for (const s of [-1, 1]) cono(0.12 * k, 0.46 * k, '#f7f3e3', s * 0.55 * k, top + 0.18 * k, 0, -s * 0.75); }
    if (id === 'halo') part(g, new THREE.TorusGeometry(0.36 * k, 0.055, 6, 18), toon('#ffe14d'), { p: [0, top + 0.34, 0], r: [Math.PI / 2.25, 0, 0], o: 0 });
    if (id === 'parche' && ojos.length) {
      const o = ojos[0], r = o.userData.r, y = o.position.y + (testa ? testa.position.y : 0);
      part(g, G.sph, NE, { p: [o.position.x, y, o.position.z + r * 0.6], s: [r * 1.35, r * 1.35, r * 0.6], o: 0 });
      part(g, G.box, NE, { p: [o.position.x, y + r * 1.3, o.position.z + r * 0.3], s: [r * 4, 0.05, 0.05], r: [0, 0, -0.35], o: 0 });
    }
    if (id === 'lentes') {
      const par = ojos.slice(0, 2).map(o => ({ userData: o.userData, position: o.position.clone().setY(o.position.y + (testa ? testa.position.y : 0)) }));
      for (const o of par) { const r = o.userData.r; part(g, new THREE.TorusGeometry(r * 1.15, 0.035, 5, 14), NE, { p: [o.position.x, o.position.y, o.position.z + r * 0.75], o: 0 }); }
      if (par.length === 2) { const [a, b] = par; part(g, G.box, NE, { p: [(a.position.x + b.position.x) / 2, a.position.y, a.position.z + a.userData.r * 0.75], s: [Math.max(0.05, Math.abs(b.position.x - a.position.x) - a.userData.r * 2.2), 0.04, 0.04], o: 0 }); }
    }
  }

  // Parte el modelo en piezas móviles: cabeza (si el cuerpo tiene cuello), patas y brazos
  function articular(inner, piezas, forma) {
    piezas.patas = inner.children.filter(o => o.position.y < 0.2 && Math.abs(o.position.x) > 0.1)
      .map(o => ({ o, y: o.position.y, z: o.position.z, ph: Math.sign(o.position.x) }));
    if (!piezas.brazos.length && (forma === 'peludo' || forma === 'dino'))
      inner.children.filter(o => Math.abs(o.position.x) > 0.4 && o.position.y > 0.55 && o.position.y < 0.85 && o.position.z > 0.05)
        .forEach(g => piezas.brazos.push({ g, base: g.rotation.z, ph: Math.sign(g.position.x) }));
    const cuello = { peludo: 0.9, dino: 0.98, pear: 1.1 }[forma];
    if (!cuello) return;
    const testa = new THREE.Group(); testa.position.y = cuello;
    const mover = (de, a) => [...de.children].filter(o => o !== testa && o.position.y > cuello).forEach(o => { o.position.y -= cuello; a.add(o); });
    for (const [grupos, lista] of [[piezas.nino, 'nino'], [piezas.adulto, 'adulto']])
      for (const G0 of [...grupos]) { const sub = new THREE.Group(); mover(G0, sub); testa.add(sub); piezas[lista].push(sub); }
    mover(inner, testa); inner.add(testa); piezas.testa = testa;
  }

  // La semilla decide la familia de formas, así se ve igual en cualquier teléfono
  const esClasica = semilla => azar(semilla ^ 0x51ED270B)() < 0.5;

  function crear(semilla, tipoId, genes) {
    if (tipoId === 'vilano' && !Vilano.leer(genes?.adn || '')) { tipoId = null; genes = undefined; }
    // Misma secuencia de azar que en fase 9: cada criatura conserva nombre, familia y colores
    const r = azar(semilla), al = (a, b) => a + r() * (b - a), uno = l => l[Math.floor(r() * l.length)];
    const sorteo = uno(tipos), tipo = tipos.find(x => x.id === tipoId) || sorteo, h = r();
    const color = (dh, s, l) => '#' + new THREE.Color().setHSL((h + dh) % 1, s, l, THREE.SRGBColorSpace).getHexString();
    const colClasico = { piel: color(0, 0.7, 0.66), panza: color(0.06, 0.8, 0.86), acento: color(uno([0.1, 0.5, 0.85]), 0.75, 0.57) };

    let hecho; const F = finos(semilla, genes);
    if (tipoId === 'tardi') hecho = Tardi.cuerpo(semilla, { part, toon, zde, F });
    else if (tipoId === 'vilano') hecho = Vilano.cuerpo(genes, { part, toon });
    else if (!genes && esClasica(semilla)) hecho = { ...clasica(tipo, al, uno, colClasico, F), col: colClasico };
    else {
      tipo.armar({ al, uno, col: {}, bola() {}, cono() {}, ojos() {} });
      hecho = cuerpo(semilla, genes || genesNuevos(semilla), F);
    }
    const silaba = () => uno(['mo', 'pi', 'ku', 'za', 'lu', 'ne', 'bo', 'ti', 'ra', 'chi']);
    const nombre = tipoId === 'vilano' ? Vilano.nombre(genes) : silaba() + silaba() + (r() < 0.3 ? silaba() : '');

    const { inner, piezas, col, cabeza } = hecho;
    const forma = tipoId === 'tardi' ? 'tardi' : genes?.forma || (esClasica(semilla) ? tipo.id : rasgos(semilla).shape);
    // Normaliza tamaño para que todas quepan en pantalla y en la arena
    inner.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(inner);
    if (!piezas.escala) inner.scale.setScalar(Math.min(1, 1.75 / bb.max.y, 0.9 / Math.max(bb.max.x, -bb.min.x)));
    const grupo = new THREE.Group(); grupo.add(inner);
    articular(inner, piezas, forma);
    const mats = materiales(semilla, genes); if (tipoId !== 'vilano') forrar(inner, piezas.testa, col.piel, mats); col.material = mats.m1;
    for (const k in piezas.boca) piezas.boca[k].visible = k === 'smile';
    return { grupo, ...piezas, ponerAcc: id => accesorio(inner, piezas, cabeza, id), forma, semilla, tipo: forma === 'tardi' ? 'Tardígrado' : forma === 'vilano' ? 'Vilano' : tipo.nombre, tipoId: ['tardi', 'vilano'].includes(forma) ? forma : tipo.id, col, nombre: nombre[0].toUpperCase() + nombre.slice(1),
      brotar() { // alas que salen al evolucionar
        const piel = toon('#' + new THREE.Color(col.piel).lerp(new THREE.Color('#ffffff'), 0.35).getHexString()), f = cabeza;
        for (const s of [-1, 1]) {
          const g = new THREE.Group(); g.position.set(s * f.W * 1.02, f.cy + 0.18, -f.D * 0.45); inner.add(g);
          Facciones.ala(part, g, F.ala, s, piel, 0.62); piezas.alas.push({ g, sx: s });
        }
      },
      aletear() { // aleta en el lomo y a los lados, para los acuáticos
        const piel = toon('#' + new THREE.Color(col.piel).lerp(new THREE.Color('#38c8e8'), 0.45).getHexString()), f = cabeza;
        const testa = piezas.testa; part(testa || inner, G.cone3, piel, { p: [0, f.cy + f.H * 0.95 - (testa?.position.y || 0), -f.D * 0.25], s: [0.08, 0.6, 0.38], r: [-0.35, 0, 0] });
        for (const s of [-1, 1]) part(inner, G.cone3, piel, { p: [s * f.W * 1.08, f.cy * 0.75, 0], s: [0.3, 0.5, 0.07], r: [0, 0, -s * 1.95] });
      },
      banda(color, adorno) { // cinta en la frente: mide su propia cabeza y se amolda a ella
        const casa = piezas.testa || inner; let nucleo = null, mayor = 0; inner.updateWorldMatrix(true, true); const alaCasa = casa.matrixWorld.clone().invert(), caja = new THREE.Box3(), q = new THREE.Vector3();
        casa.traverse(o => { if (!o.isMesh || !o.visible || !o.material.isMeshToonMaterial) return; o.geometry.computeBoundingBox(); caja.copy(o.geometry.boundingBox).applyMatrix4(new THREE.Matrix4().multiplyMatrices(alaCasa, o.matrixWorld)); caja.getSize(q); const v = q.x * q.y * q.z; if (v > mayor && (!piezas.brazos.some(b => b.g === o.parent))) { mayor = v; nucleo = o; } });
        if (piezas.piel) nucleo = piezas.piel; if (!nucleo) return; caja.copy(nucleo.geometry.boundingBox).applyMatrix4(new THREE.Matrix4().multiplyMatrices(alaCasa, nucleo.matrixWorld));
        const eje = caja.getCenter(new THREE.Vector3()), techo = caja.max.y, alta = piezas.piel ? cabeza.H * 2.4 : caja.max.y - caja.min.y, h = Math.min(0.15, alta * 0.1); let ojo = -9; for (const o of piezas.ojos) ojo = Math.max(ojo, o.position.y + o.userData.r * 1.15);
        const y = Math.min(ojo + h * 0.75, techo - alta * 0.12), N = 36, rayo = new THREE.Raycaster(), lado = nucleo.material.side; nucleo.material.side = THREE.DoubleSide;
        const radio = (a, alto) => { const de = new THREE.Vector3(eje.x + Math.sin(a) * 4, alto, eje.z + Math.cos(a) * 4), al = new THREE.Vector3(eje.x, alto, eje.z); casa.localToWorld(de); casa.localToWorld(al); rayo.set(de, al.clone().sub(de).normalize()); const t = rayo.intersectObject(nucleo, false)[0]; return t ? casa.worldToLocal(t.point).setY(0).distanceTo(new THREE.Vector3(eje.x, 0, eje.z)) : 0; };
        const R = Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, s = y + (1 - Math.cos(a)) * h * -0.12; return [a, s, radio(a, s - h / 2), radio(a, s + h / 2)]; }); nucleo.material.side = lado; if (R.some(r => !r[2])) return;
        const aro = (gordo, m) => { const p = [], ix = []; R.forEach(([a, s, r0, r1]) => { const S = Math.sin(a), K = Math.cos(a), pon = (r, dy) => p.push(eje.x + S * r, s + dy, eje.z + K * r), k = h / 2 + gordo; r1 = r1 || r0 * 0.8; pon(r0 - 0.03, -k); pon(r0 + 0.028 + gordo, -k); pon((r0 + r1) / 2 + 0.05 + gordo, 0); pon(r1 + 0.028 + gordo, k); pon(r1 - 0.03, k); });
          for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) { const A = i * 5 + j, B = (i + 1) % N * 5 + j; ix.push(A, B, A + 1, B, B + 1, A + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const o = new THREE.Mesh(g, m); casa.add(o); return o; };
        const tela = toon(color), claro = toon('#ffffff'); aro(0, tela); aro(0.022, borde);
        // el nudo con sus dos puntas, atrás a un lado, y el adorno al frente
        const [a, s, r] = R[Math.round(N * 0.36)], X = eje.x + Math.sin(a) * (r + 0.07), Z = eje.z + Math.cos(a) * (r + 0.07); part(casa, G.ball || new THREE.SphereGeometry(1, 10, 8), tela, { p: [X, s, Z], s: [0.085, 0.085, 0.085], o: 0.022 });
        for (const k of [0, 1]) part(casa, G.box, tela, { p: [X + 0.12 + k * 0.02, s - 0.13 - k * 0.05, Z - 0.05 - k * 0.09], s: [0.09, 0.3, 0.035], r: [k * 0.3, 0.5, 0.5 + k * 0.25], o: 0.02 });
        const [, s0, f0, f1] = R[0], fz = eje.z + (f0 + (f1 || f0)) / 2 + 0.055; if (adorno === 'estrella') { const f = new THREE.Shape(); for (let i = 0; i < 10; i++) { const g = i * Math.PI / 5, l = i % 2 ? 0.055 : 0.125; f[i ? 'lineTo' : 'moveTo'](Math.sin(g) * l, Math.cos(g) * l); } part(casa, new THREE.ExtrudeGeometry(f, { depth: 0.03, bevelEnabled: false }), toon('#ffd93d'), { p: [eje.x, s0, fz], s: [1, 1, 1], o: 0.018 }); }
        else part(casa, G.box, claro, { p: [eje.x, s0, fz - 0.01], s: [0.2, h * 0.55, 0.03], o: 0 });
      },
      // Lo que le pasó al clonarse. Va antes de etapa(), para que lo nuevo también crezca con la edad
      mutar(C) {
        const tiene = q => C.m.includes(q), y0 = piezas.testa?.position.y || 0, f = cabeza, O = piezas.ojos, M = new Set(), gris = new THREE.Color('#efe9dc');
        if (tiene('ojo') && O.length) { const a = O[0], k = a.clone(), alto = Math.max(...O.map(o => o.position.y)), y = Math.min(alto + a.userData.r * 2.25, f.cy + f.H * 0.86 - y0); k.position.set(0, y, zde(f, 0, y + y0) + (f.box ? 0.01 : 0)); k.userData = { ...a.userData }; a.parent.add(k); O.push(k); }
        if (tiene('dispar') && O.length > 1) O.slice(0, 2).forEach((o, i) => { const k = i ? 0.66 : 1.3; for (const h of o.children) { h.scale.multiplyScalar(k); h.position.multiplyScalar(k); } });
        if (tiene('tuerto') && O.length > 1) { const o = O[0], r = o.userData.r; for (const h of o.children) h.visible = false; for (const s of [-1, 1]) part(o, G.box, NE, { p: [0, 0, r * 0.3], s: [r * 1.9, 0.055, 0.05], r: [0, 0, s * 0.75], o: 0 }); }
        if (tiene('chueca') && piezas.labios) piezas.labios.rotation.z = 0.42;
        if (tiene('brazo')) {
          const b = piezas.brazos.at(-1); if (b) { const k = b.g.clone(), q = piezas.crecen.find(x => x.o === b.g); k.position.y += 0.3; k.position.x *= 1.08; k.rotation.z += b.ph * 1.5; b.g.parent.add(k); piezas.brazos.push({ ...b, g: k, base: b.base + b.ph * 1.5 }); if (q) piezas.crecen.push({ ...q, o: k }); }
          else { const g = new THREE.Group(), a = piezas.testa ? { W: 0.9, cy: 0.66 } : f; g.position.set(a.W * 0.95, a.cy, 0.05); inner.add(g); part(g, Facciones.MANO[F.pata], toon(col.piel), { p: [0.1, -0.05, 0], s: S3(0.16), r: [0, 0, 0.95] }); g.rotation.z = -0.3; piezas.brazos.push({ g, base: -0.3, ph: 1 }); crece(piezas, g, 'brazo'); }
        }
        const pieles = []; inner.traverse(o => { if (o.material?.isMeshToonMaterial) { pieles.push(o); M.add(o.material); } });
        for (const m of M) { if (C.tono) m.color.offsetHSL(C.tono, 0, 0); if (C.g > 1 && !C.gar) m.color.lerp(gris, Math.min(0.42, 0.14 * C.g)); } // copia de copia: ya casi no hay tinta
        if (C.mat && !C.gar) for (const o of pieles) { const linea = o.children.find(x => x.material?.userData?.borde); if (linea) { linea.material = borde; linea.scale.multiplyScalar(1 / 1.035); } Brillos.hacerDe(o, C.mat); }
      },
      // esto va después de etapa() y de que le broten las alas
      deforme(C) {
        if (C.m.includes('cabezon')) { if (piezas.testa) piezas.testa.scale.multiplyScalar(1.38); else { inner.scale.x *= 1.24; inner.scale.y *= 0.8; } }
        if (C.m.includes('unala')) { if (!piezas.alas.length) this.brotar(); if (piezas.alas[0]) piezas.alas[0].g.visible = false; }
      },
      etapa(fase) { crecer(inner, piezas, cabeza, forma, fase); },
      secreto(id) { Secretas.vestir(id, { inner, piezas, testa: piezas.testa, f: cabeza, part, toon, G, borde, col, semilla }); },
      anciano() { // cejas y bigote blancos, colores apagados
        inner.traverse(o => { const m = o.material; if (m?.isMeshToonMaterial) m.color.lerp(new THREE.Color('#b9b6c4'), 0.25); });
        const canas = new THREE.Group(), testa = piezas.testa; (testa || inner).add(canas); if (testa) canas.position.y = -testa.position.y;
        const base = testa ? testa.position.y : 0, blanco = toon('#f4f2ff');
        for (const o of piezas.ojos.slice(0, 2)) {
          const r = o.userData.r, x = o.position.x, lado = Math.sign(x) || 1;
          part(canas, G.box, blanco, { p: [x, o.position.y + base + r * 1.3, o.position.z + r * 0.7], s: [r * 1.8, 0.07, 0.08], r: [0, 0, -lado * 0.25], o: 0.025 });
        }
        const boca = cabeza.cy - 0.22 * cabeza.H;
        for (const s of [-1, 1]) part(canas, G.cone5, blanco, { p: [s * 0.14, boca, cabeza.D * 0.98 + 0.06], s: [0.08, 0.3, 0.06], r: [0, 0, s * 2], o: 0.025 });
      },
      fantasma() { // translúcido, azulado y con colita
        inner.traverse(o => {
          if (!o.material) return;
          if (o.material === borde || o.material.userData.borde) return void (o.visible = false);
          const de = o.material.defines, m = o.material = o.material.clone(); if (de && m.isMeshToonMaterial) { m.defines = { ...de }; m.flatShading = true; }
          if (m.gradientMap) { m.gradientMap = tonos; m.color.lerp(new THREE.Color('#cfe4ff'), 0.7); }
          m.transparent = true; m.opacity = m.gradientMap ? 0.6 : 0.85;
        });
        const cola = toon('#cfe4ff'); cola.transparent = true; cola.opacity = 0.5;
        part(inner, G.cone5, cola, { p: [0, 0.05, 0], s: [0.42, 0.55, 0.35], r: [Math.PI, 0, 0], o: 0 });
      } };
  }

  // --- Proporciones por edad. De bebé: cabezota, ojotes y todo lo demás apenas asomando ---
  const EDADES = {
    'bebé': { cabeza: 1.34, ojos: 1.32, baja: 0.13, bola: 0.5, oreja: 0.62, brazo: 0.72, cola: 0.6, cuerno: 0, antena: 0, ala: 0.45 },
    'niño': { cabeza: 1.2, ojos: 1.17, baja: 0.07, bola: 0.28, oreja: 0.85, brazo: 0.86, cola: 0.8, cuerno: 0.45, antena: 0.55, ala: 0.62 },
    joven: { cabeza: 1.08, ojos: 1.06, baja: 0.02, bola: 0.1, oreja: 0.96, brazo: 0.95, cola: 0.92, cuerno: 0.78, antena: 0.82, ala: 0.84 }
  };
  function crecer(inner, piezas, f, forma, fase) {
    const E = EDADES[fase]; if (!E || piezas.edad) return; piezas.edad = fase;
    for (const { o, de, base } of piezas.crecen) { const k = E[de]; if (!k) { o.visible = false; continue; } o.position.addScaledVector(base, k - 1); o.scale.multiplyScalar(k); }
    const testa = piezas.testa, y0 = testa ? testa.position.y : 0;
    let sx = 1, sy = 1;
    if (testa) testa.scale.setScalar(E.cabeza); // la cabeza crece aparte del cuerpo
    else { sy = Math.min(1.3, (f.W / f.H) ** E.bola); sx = sy ** -0.5; inner.scale.x *= sx; inner.scale.y *= sy; inner.scale.z *= sx; } // los de una pieza se hacen bolita
    // la cara baja y los ojos se separan tantito para caber más grandes; todo sigue pegado a la superficie
    const baja = E.baja * f.H, mover = (o, x, y) => { const X = o.position.x, Y = o.position.y + y0; o.position.z += zde(f, x, y) - zde(f, X, Y); o.position.x = x; o.position.y = y - y0; };
    const O = piezas.ojos, abre = 1 + (E.ojos - 1) * 0.55; let cabe = E.ojos;
    for (const a of O) for (const b of O) if (a !== b) cabe = Math.min(cabe, a.position.distanceTo(b.position) * abre / (a.userData.r + b.userData.r) * 1.02);
    cabe = Math.max(1, cabe);
    for (const o of O) { mover(o, o.position.x * abre, o.position.y + y0 - baja); for (const h of o.children) { h.scale.x *= cabe; h.scale.y *= cabe * sx / sy; h.scale.z *= cabe; h.position.multiplyScalar(cabe); } o.userData.r *= cabe; }
    for (const o of piezas.chapas || []) mover(o, Math.sign(o.position.x) * Math.min(f.W * 0.8, Math.abs(o.position.x) * abre), o.position.y + y0 - baja - (cabe - 1) * 0.12);
    if (piezas.labios) { const m = piezas.labios; m.scale.multiplyScalar(0.55 + 0.45 / E.ojos); m.scale.y *= sx / sy; if (forma !== 'dino') mover(m, 0, m.position.y + y0 - (forma === 'peludo' ? 0 : baja * 0.55)); }
  }

  // --- De qué está hecho: cuerpo (m1), cabeza (m2) y detalles (m3). Sale de la semilla, o de sus papás ---
  const NOMBRE_MAT = { plastico: 'plástico', mate: 'plastilina', peluche: 'peluche', gomita: 'gomita', metal: 'metal', cristal: 'cristal', perla: 'perla' };
  const RAREZA = [['plastico', 22], ['mate', 20], ['peluche', 19], ['gomita', 16], ['metal', 11], ['cristal', 8], ['perla', 4]];
  const sortearMat = r => { let n = r() * 100; for (const [m, p] of RAREZA) if ((n -= p) < 0) return m; return 'plastico'; };
  function materiales(semilla, genes) {
    const r = azar(semilla ^ 0x6d617465), uno = sortearMat(r), solo = r() < 0.5, cabeza = r() < 0.65 ? sortearMat(r) : uno, detalle = r() < 0.65 ? sortearMat(r) : uno;
    const M = { m1: uno, m2: solo ? uno : cabeza, m3: solo ? uno : detalle };
    for (const k in M) if (genes?.[k] in NOMBRE_MAT) M[k] = genes[k];
    return M;
  }
  // «metal» o «cabeza de metal, cuerpo de gomita»
  function deQue(e, corto) {
    if (e.tipo === 'vilano') return corto ? 'plumón' : 'plumón y diente de león';
    if (e.tipo === 'tardi') return corto ? 'gelatina' : 'agua y puro aguante'; if (e.clon?.gar) return 'garabato'; if (e.clon?.mat) return NOMBRE_MAT[e.clon.mat];
    const g = genesDe(e.semilla, e.tipo, e.genes), n = k => NOMBRE_MAT[g[k]], dos = ['peludo', 'dino', 'pear'].includes(g.forma);
    if (corto) return [...new Set([dos && n('m2'), n('m1'), n('m3')].filter(Boolean))].join(' + ');
    const l = [dos && g.m2 !== g.m1 ? `cabeza de ${n('m2')}, cuerpo de ${n('m1')}` : `cuerpo de ${n('m1')}`, g.m3 !== g.m1 && `detalles de ${n('m3')}`].filter(Boolean);
    return l.length === 1 && l[0].startsWith('cuerpo') ? n('m1') : l.join(', ');
  }
  function forrar(inner, testa, piel, M) {
    const tinta = new THREE.Color(piel).getHex(), piezas = [];
    inner.traverse(o => { if (o.material?.isMeshToonMaterial) piezas.push(o); });
    for (const o of piezas) {
      let enCabeza = false; for (let p = o.parent; p; p = p.parent) if (p === testa) enCabeza = true;
      const grande = !o.parent.isMesh && o.scale.x > 0.5 && o.scale.y > 0.45 && o.scale.z > 0.4, m = grande || o.material.color.getHex() === tinta ? enCabeza ? M.m2 : M.m1 : M.m3;
      Brillos.hacerDe(o, m);
      const linea = o.children.find(x => x.material === borde);
      if (m === 'peluche' && linea && o.geometry !== Facciones.cubo) { linea.material = Brillos.contornoPeludo(o.material.color); linea.scale.multiplyScalar(1.035); }
    }
  }

  const finos = (semilla, genes) => Facciones.de(azar(semilla ^ 0x63617261), genes), DE_FINOS = new Set(Facciones.CLAVES);
  const genesDe = (semilla, tipoId, genes) => { const g = genesBase(semilla, tipoId, genes); return { ...g, ...materiales(semilla, g), ...finos(semilla, g) }; };
  function genesBase(semilla, tipoId, genes) {
    if (tipoId === 'tardi') return Tardi.genes(semilla);
    if (genes) return genes;
    if (!esClasica(semilla)) return genesNuevos(semilla);
    const r = azar(semilla), al = (a, b) => a + r() * (b - a), uno = l => l[Math.floor(r() * l.length)];
    const sorteo = uno(tipos), tipo = tipos.find(x => x.id === tipoId) || sorteo, h = r();
    const color = (dh, s, l) => '#' + new THREE.Color().setHSL((h + dh) % 1, s, l, THREE.SRGBColorSpace).getHexString();
    const col = { piel: color(0, 0.7, 0.66), panza: color(0.06, 0.8, 0.86), acento: color(uno([0.1, 0.5, 0.85]), 0.75, 0.57) };
    return genesClasicos(tipo, al, uno, col);
  }

  // Hijo: cada gen viene de un padre; a veces muta
  function cruzar(a, b, semilla) {
    const r = azar(semilla), uno = l => l[Math.floor(r() * l.length)], h = {};
    for (const k of Object.keys(a)) if (!/^m[123]$/.test(k) && !DE_FINOS.has(k)) h[k] = r() < 0.5 ? a[k] : b[k];
    for (const k of ['c1', 'c2', 'c3']) if (r() < 0.25) h[k] = '#' + new THREE.Color(a[k]).lerp(new THREE.Color(b[k]), 0.5).getHexString();
    if (r() < 0.2) {
      const [k, l] = uno([['orejas', ['cone', 'ball', 'bunny', 'fin']], ['cuernos', ['one', 'two']], ['cola', ['ball', 'cone', 'curl']],
        ['antena', ['one', 'two']], ['manchas', ['dots', 'belly']], ['alas', ['small']], ['ojos', [1, 3]]]);
      h[k] = uno(l);
    }
    // el material de cada parte viene de un papá; de vez en cuando sale uno nuevo
    const rm = azar(semilla ^ 0x68696a6f); for (const k of ['m1', 'm2', 'm3']) h[k] = rm() < 0.1 ? sortearMat(rm) : (rm() < 0.5 ? a : b)[k] || 'plastico';
    Facciones.heredar(azar(semilla ^ 0x6e6172), a, b, h); // y las facciones, igual
    h.raro = null;
    if (r() < 0.1) {
      h.raro = uno(['dorado', 'sombra', 'brillante']);
      if (h.raro === 'dorado') Object.assign(h, { c1: '#ffc928', c2: '#e88f12', c3: '#fff0a8' });
      if (h.raro === 'sombra') Object.assign(h, { c1: '#5b4b86', c2: '#362b59', c3: '#b9a8e6' });
    }
    return h;
  }

  return { tipo: t => tipos.push(t), crear, genesDe, deQue, cruzar, huevo: col => col.tardi ? Tardi.huevo(col) : Huevo.hacer(col), toon };
})();
