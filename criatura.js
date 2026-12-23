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

  function cuerpo(semilla, g) {
    const T = { shape: g.forma, eyes: g.ojos, eyeSize: g.tamOjo, eyeGap: g.sepOjo, eyeStyle: g.estiloOjo, ears: g.orejas, horns: g.cuernos,
      tail: g.cola, arms: g.brazos, feet: g.pies, antenna: g.antena, spots: g.manchas, cheeks: g.mejillas, wings: g.alas,
      hue: new THREE.Color(g.c1).getHSL({}).h };
    const R = azar(semilla ^ 0x1234567), inner = new THREE.Group();
    const piezas = { ojos: [], brazos: [], orejas: [], alas: [], antenas: [], cola: null, boca: null, nino: [], adulto: [] };
    const hsl = (h, s, l) => new THREE.Color().setHSL(h, s, l);
    const mM = toon(g.c1), mS = toon(g.c2), mL = toon(g.c3);
    let core, f, hocico = 0;
    switch (T.shape) {
      case 'tall': core = f = { cy: 1.1, W: 0.72, H: 1.1, D: 0.7 }; part(inner, G.sph, mM, { p: [0, 1.1, 0], s: [0.72, 1.1, 0.7] }); break;
      case 'wide': core = f = { cy: 0.68, W: 1.15, H: 0.68, D: 0.9 }; part(inner, G.sph, mM, { p: [0, 0.68, 0], s: [1.15, 0.68, 0.9] }); break;
      case 'pear': core = { cy: 0.62, W: 0.95, H: 0.62, D: 0.85 }; f = { cy: 1.57, W: 0.7, H: 0.6, D: 0.62 };
        part(inner, G.sph, mS, { p: [0, 0.62, 0], s: [0.95, 0.62, 0.85] }); part(inner, G.sph, mM, { p: [0, 1.57, 0], s: [0.7, 0.6, 0.62] }); break;
      case 'gem': core = f = { cy: 1, W: 0.85, H: 1, D: 0.85, k: 0.92 }; part(inner, G.ico, mM, { p: [0, 1, 0], s: [0.85, 1, 0.85] }); break;
      case 'cube': core = f = { cy: 0.8, W: 0.85, H: 0.8, D: 0.8, box: true }; part(inner, G.box, mM, { p: [0, 0.8, 0], s: [1.7, 1.6, 1.6] }); break;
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
    if (T.feet) [-1, 1].forEach(x => part(inner, G.sph, mS, { p: [x * 0.4 * core.W, 0.1, 0.2 * core.D], s: [0.17, 0.11, 0.22] }));
    const er = 0.11 * T.eyeSize + 0.01;
    const ep = T.eyes === 1 ? [[0, 0.1]] : T.eyes === 2 ? [[-0.38 * T.eyeGap, 0.12], [0.38 * T.eyeGap, 0.12]] : [[-0.42, 0.05], [0.42, 0.05], [0, 0.42]];
    for (const [nx, ny] of ep) {
      const x = nx * f.W, y = f.cy + ny * f.H, g = new THREE.Group();
      g.position.set(x, y, zde(f, x, y) + er * 0.1); inner.add(g);
      if (T.eyeStyle === 'big') { part(g, G.sph, BL, { s: [er * 1.5, er * 1.7, er * 0.6], o: 0.015 }); part(g, G.sph, Brillos.ojo, { p: [0, 0, er * 0.3], s: [er * 0.85, er, er * 0.4], o: 0 }); }
      else part(g, G.sph, Brillos.ojo, { s: [er, er * 1.1, er * 0.7], o: 0 });
      part(g, G.sph, BL, { p: [er * 0.28, er * 0.34, er * 0.75], s: S3(er * 0.24), o: 0 });
      g.userData.r = er * (T.eyeStyle === 'big' ? 1.6 : 1.15);
      piezas.ojos.push(g);
    }
    const my = hocico ? 1.11 : f.cy - (g.forma === 'gota' ? 0.12 : 0.3) * f.H, mg = new THREE.Group(); mg.position.set(0, my, hocico || zde(f, 0, my) + (g.forma === 'gota' ? 0.08 : 0.02)); inner.add(mg);
    piezas.boca = {
      smile: part(mg, G.tor, NE, { r: [0, 0, Math.PI], p: [0, 0.05, 0], o: 0 }), sad: part(mg, G.tor, NE, { p: [0, -0.03, 0], o: 0 }),
      open: part(mg, G.sph, NE, { s: [0.09, 0.07, 0.04], o: 0 }), flat: part(mg, G.box, NE, { s: [0.12, 0.025, 0.03], o: 0 })
    };
    if (T.cheeks) [-1, 1].forEach(s => { const x = s * 0.62 * f.W, y = f.cy - 0.12 * f.H; part(inner, G.sph, RS, { p: [x, y, zde(f, x, y) - 0.02], s: [0.1, 0.07, 0.03], r: [0, s * 0.35, 0], o: 0 }); });

    // Rasgos de joven (nino) y de adulto
    const N = new THREE.Group(), A = new THREE.Group(); inner.add(N, A); piezas.nino.push(N); piezas.adulto.push(A);
    if (T.arms) [-1, 1].forEach(s => {
      const g = new THREE.Group(); g.position.set(s * core.W * 0.95, core.cy + core.H * 0.1, 0.05); N.add(g);
      part(g, G.sph, mS, { p: [s * 0.1, -0.05, 0], s: S3(0.14) }); g.rotation.z = -s * 0.3; piezas.brazos.push({ g, base: -s * 0.3, ph: s });
    });
    [-1, 1].forEach(s => {
      let m = null;
      if (T.ears === 'cone') m = part(N, G.cone5, mS, { p: [s * 0.55 * f.W, top - 0.02, 0], s: [0.17, 0.4, 0.17], r: [0, 0, -s * 0.4] });
      else if (T.ears === 'ball') m = part(N, G.sph, mS, { p: [s * 0.68 * f.W, f.cy + f.H * 0.75, 0], s: S3(0.2) });
      else if (T.ears === 'bunny') m = part(N, G.cap, mS, { p: [s * 0.38 * f.W, top + 0.2, 0], r: [0, 0, -s * 0.15], o: 0.04 });
      else if (T.ears === 'fin') m = part(N, G.cone3, mS, { p: [s * f.W * 0.98, f.cy + 0.2 * f.H, 0], s: [0.2, 0.45, 0.07], r: [0, 0, -s * 1.2] });
      if (m) piezas.orejas.push({ m, base: m.rotation.z, ph: s });
    });
    if (T.tail !== 'none') {
      const ty = core.cy - 0.25 * core.H, tz = -core.D * 0.98;
      piezas.cola = T.tail === 'ball' ? part(N, G.sph, mL, { p: [0, ty, tz], s: S3(0.17) })
        : T.tail === 'cone' ? part(N, G.cone5, mL, { p: [0, ty + 0.1, tz - 0.1], s: [0.13, 0.45, 0.13], r: [-1.6, 0, 0] })
        : part(N, G.curl, mL, { p: [0, ty, tz], r: [0, Math.PI / 2, 0], o: 0.03 });
    }
    if (T.spots === 'belly') part(N, G.sph, mL, { p: [0, core.cy - 0.38 * core.H, core.box ? core.D : core.D * 0.86], s: [core.W * 0.55, core.H * 0.5, 0.2 * core.D], o: 0 });
    if (T.spots === 'dots' && !f.box) for (let i = 0; i < 7; i++) {
      const arriba = R() < 0.6, th = arriba ? (R() * 2 - 1) * 1.5 : (R() < 0.5 ? -1 : 1) * (1.1 + R() * 0.5), ph = arriba ? 0.35 + R() * 0.5 : 1 + R() * 0.9;
      const e = sobre(f, th, ph), m = part(N, G.sph, mS, { p: e.p.toArray(), s: [0.1, 0.1, 0.04], o: 0 });
      m.lookAt(e.p.clone().add(e.n));
    }
    if (T.horns !== 'none') (T.horns === 'one' ? [0] : [-1, 1]).forEach(s => part(A, G.cone5, mL, { p: [s * 0.3 * f.W, top - 0.06, 0], s: [0.09, 0.32, 0.09], r: [0, 0, -s * 0.25] }));
    if (T.antenna !== 'none') (T.antenna === 'one' ? [0] : [-1, 1]).forEach(s => {
      const g = new THREE.Group(); g.position.set(s * 0.3 * f.W, top - 0.04, 0); A.add(g);
      part(g, G.cyl, NE, { p: [0, 0.2, 0], s: [0.025, 0.4, 0.025], o: 0 });
      part(g, G.sph, new THREE.MeshBasicMaterial({ color: hsl((T.hue + 0.5) % 1, 0.9, 0.6) }), { p: [0, 0.42, 0], s: S3(0.08) });
      piezas.antenas.push({ g, base: s * 0.15, ph: s });
    });
    if (T.wings !== 'none') [-1, 1].forEach(s => {
      const g = new THREE.Group(); g.position.set(s * core.W * 0.8, core.cy + 0.2 * core.H, -core.D * 0.5); A.add(g);
      part(g, G.cone3, mL, { p: [s * 0.3, 0.15, 0], s: [0.3, 0.6, 0.07], r: [0, 0, -s * 1.2] }); piezas.alas.push({ g, sx: s });
    });
    if (g.raro === 'brillante') [[-0.95, 0.5], [0.95, 1.2], [-0.7, 1.7], [0.6, 0.2]].forEach(([x, y]) =>
      part(inner, new THREE.OctahedronGeometry(1), new THREE.MeshBasicMaterial({ color: '#fff27a' }), { p: [x, y, 0.3], s: S3(0.09), o: 0.03 }));
    return { inner, piezas, cabeza: { ...f }, col: { piel: g.c1 } };
  }

  // Formas clásicas (las de tipos.js) con el acabado low-poly toon
  const bolaG = new THREE.SphereGeometry(1, 12, 9);
  function clasica(tipo, al, uno, col) {
    const inner = new THREE.Group(), ojos = [];
    let cabeza = { cy: 1, W: 0.6, H: 0.5, D: 0.5 }, cima = 0;
    tipo.armar({
      al, uno, col,
      bola: (c, p, s, contorno = true) => {
        if (s[0] > 0.45 && p[1] + s[1] > cima) { cima = p[1] + s[1]; cabeza = { cy: p[1], W: s[0], H: s[1], D: s[2] }; }
        return part(inner, bolaG, toon(c), { p, s, o: contorno ? 0.04 : 0 });
      },
      cono: (c, p, radio, alto, r) => part(inner, new THREE.ConeGeometry(radio, alto, 8), toon(c), { p, r, o: 0 })
        .add(new THREE.Mesh(new THREE.ConeGeometry(radio + 0.035, alto + 0.08, 8), borde)),
      ojos(y, z, sep, t) {
        for (const x of [-1, 1]) {
          const g = new THREE.Group(); g.position.set(x * sep, y, z); inner.add(g);
          part(g, bolaG, BL, { s: [t, t * 1.2, t * 0.6], o: 0.025 });
          part(g, bolaG, Brillos.ojo, { p: [0, 0, t * 0.52], s: [t * 0.6, t * 0.75, t * 0.3], o: 0 });
          part(g, bolaG, BL, { p: [t * 0.22, t * 0.3, t * 0.83], s: [t * 0.18, t * 0.18, t * 0.1], o: 0 });
          g.userData.r = t * 1.2; ojos.push(g);
        }
      }
    });
    return { inner, cabeza, piezas: { ojos, brazos: [], orejas: [], alas: [], antenas: [], cola: null, boca: {}, nino: [], adulto: [] } };
  }

  // Accesorios: se acomodan según la cabeza y los ojos de cada criatura
  // de qué está hecho cada accesorio: { color: material, '*': lo demás }
  const HECHOS = {
    corona: { '#ffcc22': 'metal', '#e0457b': 'cristal' }, casco: { '*': 'metal' }, vikingo: { '#f7f3e3': 'mate', '*': 'metal' }, laurel: { '#ffd93d': 'metal', '*': 'mate' }, halo: { '*': 'perla' },
    collar: { '#ffcc22': 'metal', '#ffe14d': 'metal', '#3df0c0': 'cristal' }, santa: { '*': 'peluche' }, bufanda: { '*': 'peluche' }, orejas: { '*': 'peluche' }, conejo: { '*': 'peluche' }, alas: { '*': 'peluche' }, tutu: { '*': 'peluche' },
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
    if (testa && !['bufanda', 'collar', 'capa', 'alas', 'corbata', 'mochila', 'tutu'].includes(id)) { testa.add(g); g.position.y = -testa.position.y; }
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
    if (id === 'bigote' && ojos.length) { const a = ojos[0], b = ojos[1] || a, r = a.userData.r, y = a.position.y - r * 2 + (testa ? testa.position.y : 0), z = a.position.z + r * 0.7, x = (a.position.x + b.position.x) / 2;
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
    // Misma secuencia de azar que en fase 9: cada criatura conserva nombre, familia y colores
    const r = azar(semilla), al = (a, b) => a + r() * (b - a), uno = l => l[Math.floor(r() * l.length)];
    const sorteo = uno(tipos), tipo = tipos.find(x => x.id === tipoId) || sorteo, h = r();
    const color = (dh, s, l) => '#' + new THREE.Color().setHSL((h + dh) % 1, s, l, THREE.SRGBColorSpace).getHexString();
    const colClasico = { piel: color(0, 0.7, 0.66), panza: color(0.06, 0.8, 0.86), acento: color(uno([0.1, 0.5, 0.85]), 0.75, 0.57) };

    let hecho;
    if (!genes && esClasica(semilla)) hecho = { ...clasica(tipo, al, uno, colClasico), col: colClasico };
    else {
      tipo.armar({ al, uno, col: {}, bola() {}, cono() {}, ojos() {} });
      hecho = cuerpo(semilla, genes || genesNuevos(semilla));
    }
    const silaba = () => uno(['mo', 'pi', 'ku', 'za', 'lu', 'ne', 'bo', 'ti', 'ra', 'chi']);
    const nombre = silaba() + silaba() + (r() < 0.3 ? silaba() : '');

    const { inner, piezas, col, cabeza } = hecho;
    const forma = genes?.forma || (esClasica(semilla) ? tipo.id : rasgos(semilla).shape);
    // Normaliza tamaño para que todas quepan en pantalla y en la arena
    inner.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(inner);
    inner.scale.setScalar(Math.min(1, 1.75 / bb.max.y, 0.9 / Math.max(bb.max.x, -bb.min.x)));
    const grupo = new THREE.Group(); grupo.add(inner);
    articular(inner, piezas, forma);
    const mats = materiales(semilla, genes); forrar(inner, piezas.testa, col.piel, mats); col.material = mats.m1;
    for (const k in piezas.boca) piezas.boca[k].visible = k === 'smile';
    return { grupo, ...piezas, ponerAcc: id => accesorio(inner, piezas, cabeza, id), forma, semilla, tipo: tipo.nombre, tipoId: tipo.id, col, nombre: nombre[0].toUpperCase() + nombre.slice(1),
      brotar() { // alas que salen al evolucionar
        const piel = toon('#' + new THREE.Color(col.piel).lerp(new THREE.Color('#ffffff'), 0.35).getHexString()), f = cabeza;
        for (const s of [-1, 1]) {
          const g = new THREE.Group(); g.position.set(s * f.W * 1.02, f.cy + 0.18, -f.D * 0.45); inner.add(g);
          part(g, G.cone3, piel, { p: [s * 0.3, 0.15, 0], s: [0.3, 0.65, 0.07], r: [0, 0, -s * 1.2] }); piezas.alas.push({ g, sx: s });
        }
      },
      aletear() { // aleta en el lomo y a los lados, para los acuáticos
        const piel = toon('#' + new THREE.Color(col.piel).lerp(new THREE.Color('#38c8e8'), 0.45).getHexString()), f = cabeza;
        part(inner, G.cone3, piel, { p: [0, f.cy + f.H * 0.95, -f.D * 0.25], s: [0.08, 0.6, 0.38], r: [-0.35, 0, 0] });
        for (const s of [-1, 1]) part(inner, G.cone3, piel, { p: [s * f.W * 1.08, f.cy * 0.75, 0], s: [0.3, 0.5, 0.07], r: [0, 0, -s * 1.95] });
      },
      etapa(fase) { piezas.nino.forEach(g => g.visible = fase !== 'bebé'); piezas.adulto.forEach(g => g.visible = !['bebé', 'niño'].includes(fase)); },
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
      const grande = o.scale.x > 0.5 && o.scale.y > 0.45 && o.scale.z > 0.4, m = grande || o.material.color.getHex() === tinta ? enCabeza ? M.m2 : M.m1 : M.m3;
      Brillos.hacerDe(o, m);
      const linea = o.children.find(x => x.material === borde);
      if (m === 'peluche' && linea) { linea.material = Brillos.contornoPeludo(o.material.color); linea.scale.multiplyScalar(1.035); }
    }
  }

  const genesDe = (semilla, tipoId, genes) => { const g = genesBase(semilla, tipoId, genes); return { ...g, ...materiales(semilla, g) }; };
  function genesBase(semilla, tipoId, genes) {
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
    for (const k of Object.keys(a)) if (!/^m[123]$/.test(k)) h[k] = r() < 0.5 ? a[k] : b[k];
    for (const k of ['c1', 'c2', 'c3']) if (r() < 0.25) h[k] = '#' + new THREE.Color(a[k]).lerp(new THREE.Color(b[k]), 0.5).getHexString();
    if (r() < 0.2) {
      const [k, l] = uno([['orejas', ['cone', 'ball', 'bunny', 'fin']], ['cuernos', ['one', 'two']], ['cola', ['ball', 'cone', 'curl']],
        ['antena', ['one', 'two']], ['manchas', ['dots', 'belly']], ['alas', ['small']], ['ojos', [1, 3]]]);
      h[k] = uno(l);
    }
    // el material de cada parte viene de un papá; de vez en cuando sale uno nuevo
    const rm = azar(semilla ^ 0x68696a6f); for (const k of ['m1', 'm2', 'm3']) h[k] = rm() < 0.1 ? sortearMat(rm) : (rm() < 0.5 ? a : b)[k] || 'plastico';
    h.raro = null;
    if (r() < 0.1) {
      h.raro = uno(['dorado', 'sombra', 'brillante']);
      if (h.raro === 'dorado') Object.assign(h, { c1: '#ffc928', c2: '#e88f12', c3: '#fff0a8' });
      if (h.raro === 'sombra') Object.assign(h, { c1: '#5b4b86', c2: '#362b59', c3: '#b9a8e6' });
    }
    return h;
  }

  function huevo(col) {
    const g = new THREE.Group(), r = azar(parseInt(col.piel.slice(1), 16));
    const f = { cy: 0.9, W: 0.7, H: 0.9, D: 0.7 }, base = toon(new THREE.Color().setHSL(r(), 0.55, 0.82)), mancha = toon(col.piel);
    part(g, G.sph, base, { p: [0, 0.9, 0], s: [0.7, 0.9, 0.7] });
    for (let i = 0; i < 8; i++) {
      const e = sobre(f, (r() * 2 - 1) * 1.6, 0.5 + r() * 1.8), m = part(g, G.sph, mancha, { p: e.p.toArray(), s: [0.12, 0.12, 0.05], o: 0 });
      m.lookAt(e.p.clone().add(e.n)); Brillos.hacerDe(m, col.material); // las manchas dan una pista de lo que viene
    }
    return g;
  }

  return { tipo: t => tipos.push(t), crear, genesDe, deQue, cruzar, huevo, toon };
})();
