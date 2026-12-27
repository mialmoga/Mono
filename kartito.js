// Los karts: carrocería redondeada, llantas gordas con rin, escapes cromados y alerón. Hay tres modelos; a cada Mono le toca siempre el mismo.
// Va fundido en pocas mallas (pintura, hule, cromo, luces y contorno) para que cuatro karts no pesen.
window.Kartito = (() => {
  const PI = Math.PI, J = new THREE.Object3D(), K = new THREE.Color();
  const BOLA = new THREE.SphereGeometry(1, 10, 7), TUBO = new THREE.CylinderGeometry(1, 1, 1, 10), DONA = new THREE.TorusGeometry(1, 0.2, 5, 12), CONO = new THREE.CylinderGeometry(0.72, 1, 1, 10), DADO = new THREE.BoxGeometry(1, 1, 1);
  // caja con las orillas boleadas
  const CAJA = (() => { const s = new THREE.Shape(), r = 0.16, a = 0.5 - 0.06; s.moveTo(-a + r, -a); s.lineTo(a - r, -a); s.quadraticCurveTo(a, -a, a, -a + r); s.lineTo(a, a - r); s.quadraticCurveTo(a, a, a - r, a); s.lineTo(-a + r, a); s.quadraticCurveTo(-a, a, -a, a - r); s.lineTo(-a, -a + r); s.quadraticCurveTo(-a, -a, -a + r, -a); const g = new THREE.ExtrudeGeometry(s, { depth: 0.88, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 1, curveSegments: 2 }); g.translate(0, 0, -0.44); return g; })();
  // casco por rebanadas: [z, medio ancho, medio alto, altura, qué tan cuadrado]
  function casco(sec, M = 14) {
    const p = [], ix = [], q = v => v < 0 ? -1 : 1; for (const [z, w, h, y, e] of sec) for (let k = 0; k <= M; k++) { const a = k / M * PI * 2, c = Math.cos(a), s = Math.sin(a); p.push(q(c) * Math.abs(c) ** e * w, y + q(s) * Math.abs(s) ** e * h, z); }
    for (let r = 0; r < sec.length - 1; r++) for (let k = 0; k < M; k++) { const a = r * (M + 1) + k, b = a + M + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const n = g.attributes.normal, v = new THREE.Vector3();
    for (let r = 0; r < sec.length; r++) { const a = r * (M + 1), b = a + M; v.set(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } return g;
  }
  class Junta {
    constructor() { this.p = []; this.n = []; this.c = []; this.i = []; }
    pon(geo, color, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0]) {
      J.position.set(...p); J.rotation.set(...r); J.scale.set(...s); J.updateMatrix(); const g = geo.clone().applyMatrix4(J.matrix), a = g.attributes.position, b = g.attributes.normal, base = this.p.length / 3; K.set(color);
      for (let i = 0; i < a.count; i++) { this.p.push(a.getX(i), a.getY(i), a.getZ(i)); this.n.push(b.getX(i), b.getY(i), b.getZ(i)); this.c.push(K.r, K.g, K.b); }
      if (g.index) for (const i of g.index.array) this.i.push(i + base); else for (let i = 0; i < a.count; i++) this.i.push(i + base); g.dispose(); return this;
    }
    geo(infla = 0) { const g = new THREE.BufferGeometry(), f = (n, a) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, 3)); f('position', infla ? this.p.map((v, i) => v + this.n[i] * infla) : this.p); f('normal', this.n); f('color', this.c); g.setIndex(this.i); return g; }
  }
  const linea = new THREE.MeshBasicMaterial({ color: 0x1b1428, side: THREE.BackSide }), foco = new THREE.MeshBasicMaterial({ vertexColors: true });
  const mate = nombre => { const m = Criaturas.toon('#ffffff'); m.vertexColors = true; m.flatShading = false; return [m, nombre]; };
  function malla(par, j, [m, nombre], borde = 0.022) { const o = new THREE.Mesh(j.geo(), m); par.add(o); if (nombre) Brillos.hacerDe(o, nombre); if (borde) par.add(new THREE.Mesh(j.geo(borde), linea)); return o; }

  // rines: [nombre, precio, cómo se arma]. s: de qué lado de la llanta
  const RINES = {
    estrella: ['Estrella', 0, (R, r, w, s, c) => { for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; R.pon(DADO, c, [s * w * 0.55, Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3], [w * 0.12, r * 0.5, r * 0.17], [a, 0, 0]); } R.pon(BOLA, '#ffd84a', [s * w * 0.57, 0, 0], [w * 0.12, r * 0.15, r * 0.15]); }],
    plato: ['Plato', 20, (R, r, w, s, c) => { R.pon(BOLA, c, [s * w * 0.5, 0, 0], [w * 0.16, r * 0.5, r * 0.5]); R.pon(BOLA, '#ffffff', [s * w * 0.6, 0, 0], [w * 0.1, r * 0.2, r * 0.2]); }],
    rayos: ['De rayos', 30, (R, r, w, s, c) => { for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; R.pon(DADO, i % 2 ? c : '#ffd84a', [s * w * 0.55, Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3], [w * 0.1, r * 0.54, r * 0.055], [a, 0, 0]); } R.pon(BOLA, c, [s * w * 0.57, 0, 0], [w * 0.14, r * 0.17, r * 0.17]); }],
    flor: ['Florecita', 35, (R, r, w, s, c) => { for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; R.pon(BOLA, c, [s * w * 0.53, Math.cos(a) * r * 0.32, Math.sin(a) * r * 0.32], [w * 0.09, r * 0.23, r * 0.2], [a, 0, 0]); } R.pon(BOLA, '#ffd84a', [s * w * 0.58, 0, 0], [w * 0.12, r * 0.2, r * 0.2]); }],
    cara: ['Carita', 45, (R, r, w, s) => { R.pon(BOLA, '#ffd84a', [s * w * 0.5, 0, 0], [w * 0.12, r * 0.56, r * 0.56]); for (const z of [-1, 1]) R.pon(BOLA, '#1b1428', [s * w * 0.6, r * 0.17, z * r * 0.2], [w * 0.06, r * 0.12, r * 0.08]); for (let i = -2; i < 3; i++) R.pon(BOLA, '#1b1428', [s * w * 0.6, -r * (0.27 - Math.abs(i) * 0.055), i * r * 0.12], [w * 0.05, r * 0.05, r * 0.075]); }],
    dona: ['Dona', 50, (R, r, w, s) => { R.pon(DONA, '#e0a35c', [s * w * 0.5, 0, 0], [r * 0.4, r * 0.4, w * 0.6], [0, PI / 2, 0]); R.pon(DONA, '#ff8fc4', [s * w * 0.56, 0, 0], [r * 0.4, r * 0.4, w * 0.5], [0, PI / 2, 0]); for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; R.pon(DADO, ['#fff27a', '#7fe0ff', '#ffffff'][i % 3], [s * w * 0.67, Math.cos(a) * r * 0.4, Math.sin(a) * r * 0.4], [w * 0.05, r * 0.13, r * 0.05], [a * 3, 0, 0]); } }]
  };
  // pinturas: [nombre, precio, color, segundo color, material]
  const PINTURAS = {
    suya: ['La suya', 0], roja: ['Roja', 20, '#e8293f', '#ffd23f'], azul: ['Azul', 20, '#2f6bff', '#bfe0ff'], rosa: ['Rosa', 20, '#ff6fb5', '#ffffff'], verde: ['Limón', 20, '#8fd62f', '#1f7a4a'], naranja: ['Naranja', 20, '#ff8a2b', '#2b2733'], morada: ['Morada', 20, '#8a4bff', '#ffd23f'], negra: ['Negra', 25, '#2a2734', '#ff3148'], blanca: ['Blanca', 25, '#f4f4fa', '#e8293f'],
    gomita: ['De gomita', 60, '#ff5d8f', '#6ee7ff', 'gomita'], cromo: ['Cromada', 90, '#dfe6f2', '#9fb0c8', 'metal'], oro: ['De oro', 120, '#ffab00', '#ffe27a', 'metal'], perla: ['Perla', 130, '#f0e2ff', '#ffd6ec', 'perla'], cristal: ['De cristal', 150, '#9fe8ff', '#d9b8ff', 'cristal']
  };
  // --- Llanta con su rin. Rueda sobre x ---
  const guardadas = new Map();
  function llanta(r, ancho, color, tipo = 'estrella') {
    const k = [r, ancho, color, tipo].join(); let L = guardadas.get(k); if (!L) {
      const hule = new Junta(), rin = hule; hule.pon(TUBO, '#2b2733', [0, 0, 0], [r * 0.94, ancho, r * 0.94], [0, 0, PI / 2]); for (const s of [-1, 1]) hule.pon(DONA, '#38333f', [s * ancho * 0.34, 0, 0], [r * 0.84, r * 0.84, ancho * 0.9], [0, PI / 2, 0]);
      for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; hule.pon(DADO, '#1d1a24', [0, Math.cos(a) * r * 0.97, Math.sin(a) * r * 0.97], [ancho * 0.72, r * 0.1, r * 0.26], [a, 0, 0]); } // los taquitos
      for (const s of [-1, 1]) { rin.pon(TUBO, '#e9edf5', [s * ancho * 0.47, 0, 0], [r * 0.58, ancho * 0.14, r * 0.58], [0, 0, PI / 2]); RINES[tipo][2](rin, r, ancho, s, color); }
      guardadas.set(k, L = hule.geo());
    }
    const [m, n] = mate('mate'), o = new THREE.Mesh(L, m); Brillos.hacerDe(o, n); return o; // las cuatro comparten figura
  }

  const oscuro = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
  // qué trae cada modelo. P: pintura, H: negro, C: cromo, L: luces
  const MODELOS = [
    { // bala: nariz de carrera, alerón adelante y atrás
      llantas: [[0.7, 0.27, 0.72, 0.25, 0.23], [0.72, 0.35, -0.66, 0.34, 0.34]],
      arma({ P, H, C, L, a, b }) {
        P.pon(casco([[-1.0, 0.002, 0.002, 0.5, 1], [-0.98, 0.3, 0.15, 0.5, 0.7], [-0.7, 0.44, 0.2, 0.48, 0.7], [-0.2, 0.5, 0.2, 0.43, 0.65], [0.3, 0.42, 0.18, 0.42, 0.7], [0.75, 0.27, 0.14, 0.38, 0.8], [1.2, 0.15, 0.08, 0.31, 0.9], [1.3, 0.002, 0.002, 0.3, 1]]), a);
        for (const s of [-1, 1]) { P.pon(casco([[-0.5, 0.05, 0.05, 0, 1], [-0.42, 0.16, 0.13, 0, 0.7], [0.2, 0.17, 0.14, 0, 0.7], [0.42, 0.1, 0.09, -0.02, 0.8], [0.5, 0.02, 0.02, -0.02, 1]], 10), b, [s * 0.52, 0.4, 0.02]); H.pon(BOLA, '#17131f', [s * 0.53, 0.41, 0.42], [0.09, 0.075, 0.05]); P.pon(CAJA, b, [s * 0.34, 0.24, 1.2], [0.42, 0.05, 0.26], [0, s * -0.12, 0]); P.pon(CAJA, a, [s * 0.56, 0.31, 1.18], [0.05, 0.2, 0.32]); }
        P.pon(casco([[0.32, 0.075, 0.02, 0.585, 1], [0.75, 0.07, 0.02, 0.51, 1], [1.2, 0.04, 0.02, 0.385, 1]], 8), '#ffffff');
        aleron({ P, H, a, b, y: 1.02, z: -0.98, w: 1.34 });
      }
    },
    { // bocho: redondito, con salpicaderas y ojotes
      llantas: [[0.66, 0.28, 0.64, 0.27, 0.26], [0.68, 0.32, -0.64, 0.31, 0.3]],
      arma({ P, H, C, L, a, b }) {
        P.pon(casco([[-1.05, 0.002, 0.002, 0.46, 1], [-1.02, 0.34, 0.2, 0.46, 0.85], [-0.75, 0.5, 0.27, 0.46, 0.8], [-0.3, 0.55, 0.24, 0.42, 0.75], [0.3, 0.52, 0.23, 0.42, 0.75], [0.75, 0.44, 0.24, 0.42, 0.85], [1.03, 0.27, 0.16, 0.38, 0.95], [1.08, 0.002, 0.002, 0.37, 1]]), a);
        for (const s of [-1, 1]) { P.pon(BOLA, b, [s * 0.65, 0.5, 0.64], [0.23, 0.17, 0.4]); P.pon(BOLA, b, [s * 0.67, 0.56, -0.64], [0.25, 0.19, 0.44]); C.pon(TUBO, '#f2f5fb', [s * 0.33, 0.5, 0.98], [0.135, 0.1, 0.135], [PI / 2, 0, 0]); L.pon(BOLA, '#fff6c8', [s * 0.33, 0.5, 1.03], [0.105, 0.105, 0.05]); }
        P.pon(casco([[0.35, 0.09, 0.03, 0.645, 1], [0.75, 0.085, 0.03, 0.645, 1], [1.0, 0.05, 0.03, 0.52, 1]], 8), '#ffffff'); C.pon(CAJA, '#dfe5f0', [0, 0.25, 1.1], [0.86, 0.09, 0.09]); C.pon(CAJA, '#dfe5f0', [0, 0.27, -1.08], [0.9, 0.09, 0.09]);
        P.pon(casco([[-1.12, 0.02, 0.02, 0.72, 1], [-1.02, 0.36, 0.035, 0.76, 0.8], [-0.8, 0.4, 0.04, 0.72, 0.8]], 10), b);
      }
    },
    { // hot rod: cofre largo, motorzote al aire y escapes de lado
      llantas: [[0.66, 0.25, 0.82, 0.24, 0.2], [0.74, 0.4, -0.6, 0.39, 0.38]],
      arma({ P, H, C, L, a, b }) {
        P.pon(casco([[-0.95, 0.002, 0.002, 0.5, 1], [-0.93, 0.4, 0.22, 0.5, 0.6], [-0.5, 0.46, 0.24, 0.48, 0.55], [0, 0.44, 0.2, 0.44, 0.55], [0.4, 0.34, 0.17, 0.42, 0.55], [1.0, 0.27, 0.16, 0.41, 0.55], [1.03, 0.002, 0.002, 0.41, 1]]), a);
        C.pon(CAJA, '#dfe5f0', [0, 0.42, 1.07], [0.5, 0.3, 0.07]); for (let i = -2; i < 3; i++) H.pon(CAJA, '#17131f', [i * 0.085, 0.42, 1.11], [0.03, 0.22, 0.03]);
        C.pon(CAJA, '#c3cbd9', [0, 0.62, 0.66], [0.3, 0.16, 0.42]); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { C.pon(TUBO, '#f2f5fb', [s * 0.25, 0.63, 0.52 + i * 0.15], [0.04, 0.2, 0.04], [0, 0, s * 0.9]); C.pon(TUBO, '#f2f5fb', [s * 0.4, 0.5, 0.42 + i * 0.13], [0.045, 0.3, 0.045], [0.9, 0, s * 0.35]); }
        C.pon(CONO, '#f2f5fb', [0, 0.79, 0.68], [0.16, 0.16, 0.16]); H.pon(TUBO, '#17131f', [0, 0.875, 0.68], [0.1, 0.02, 0.1]);
        for (const s of [-1, 1]) { P.pon(casco([[-0.42, 0.02, 0.05, 0, 1], [-0.3, 0.02, 0.1, 0.02, 1], [0.1, 0.02, 0.07, 0, 1], [0.5, 0.02, 0.015, -0.03, 1]], 10), b, [s * 0.455, 0.5, -0.1]); L.pon(BOLA, '#fff6c8', [s * 0.36, 0.52, 0.98], [0.09, 0.09, 0.07]); C.pon(BOLA, '#dfe5f0', [s * 0.36, 0.52, 0.94], [0.105, 0.105, 0.09]); }
        aleron({ P, H, a: b, b: a, y: 0.86, z: -0.98, w: 1.0 });
      }
    }
  ];
  function aleron({ P, H, a, b, y, z, w }) { for (const s of [-1, 1]) { H.pon(CAJA, '#2b2733', [s * w * 0.27, y - 0.18, z + 0.06], [0.05, 0.36, 0.1], [-0.2, 0, 0]); P.pon(CAJA, b, [s * w / 2, y + 0.02, z], [0.05, 0.24, 0.34]); } P.pon(CAJA, a, [0, y, z], [w, 0.06, 0.32], [0.2, 0, 0]); }

  const deFabrica = e => (e.semilla >>> 4) % MODELOS.length;
  function crear(e, como = e.kart) { // como = { m: modelo, p: pintura, r: rin }
    const q = como || {}, el = Magia.elemento(e).colores, pin = PINTURAS[q.p] || PINTURAS.suya, rin = RINES[q.r] ? q.r : 'estrella', a = pin[2] || el[0], b = pin[3] || (el[1] && el[1] !== el[0] ? el[1] : oscuro(el[0], 0.45)), M = MODELOS[q.m] || MODELOS[deFabrica(e)], g = new THREE.Group(), P = new Junta(), H = new Junta(), C = new Junta(), L = new Junta();
    M.arma({ P, H, C, L, a, b });
    // lo que traen todos: asiento, volante, escapes, calaveras y ejes
    H.pon(casco([[-0.52, 0.32, 0.05, 0.66, 0.7], [-0.45, 0.35, 0.07, 0.66, 0.7], [0.18, 0.33, 0.06, 0.63, 0.7], [0.24, 0.3, 0.03, 0.62, 0.7]], 10), '#221d2b'); P.pon(CAJA, b, [0, 0.8, -0.6], [0.62, 0.42, 0.12], [-0.18, 0, 0]);
    H.pon(DONA, '#221d2b', [0, 0.84, 0.36], [0.15, 0.15, 0.13], [-0.55, 0, 0]); H.pon(TUBO, '#221d2b', [0, 0.72, 0.44], [0.025, 0.3, 0.025], [0.95, 0, 0]);
    for (const s of [-1, 1]) { C.pon(TUBO, '#e6ebf4', [s * 0.21, 0.36, -1.08], [0.085, 0.34, 0.085], [PI / 2 - 0.12, 0, 0]); H.pon(TUBO, '#120e18', [s * 0.21, 0.382, -1.252], [0.06, 0.02, 0.06], [PI / 2 - 0.12, 0, 0]); L.pon(CAJA, '#ff3040', [s * 0.33, 0.56, -1.0], [0.15, 0.085, 0.06]); }
    for (const [, y, z] of M.llantas) H.pon(TUBO, '#2b2733', [0, y, z], [0.05, 1.3, 0.05], [0, 0, PI / 2]);
    malla(g, P, mate(pin[4] || 'plastico')); malla(g, H, mate('mate'), 0); malla(g, C, mate('metal'), 0.014); malla(g, L, [foco], 0);
    const ruedas = [], guia = []; M.llantas.forEach(([x, y, z, r, w], i) => { for (const s of [-1, 1]) { const q = new THREE.Group(), l = llanta(r, w, i ? a : b, rin); q.position.set(s * x, r, z); q.add(l); g.add(q); ruedas.push(l); if (!i) guia.push(q); } });
    return { g, ruedas, guia, radio: M.llantas[1][3], asiento: 0.6 };
  }
  return { crear, deFabrica, MODELOS, PINTURAS, RINES, NOMBRES: ['Bala', 'Bocho', 'Hot rod'] };
})();
