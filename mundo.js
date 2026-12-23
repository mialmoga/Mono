// Los mundos de Explorar: isla, paisaje, nubes que tapan lo que falta por ver, luz del lugar y lo que flota en el aire.
// Casi todo va pegado en una sola malla por capa, para que un teléfono modesto lo mueva sin problema.
const Mundo = (() => {
  const LADO = 11, M = 5, R = 7; // casillas por lado, la de en medio, y medio ancho de la isla
  const LUGARES = {
    bosque: { nombre: 'Bosque', piso: 'pasto', suelo: '#9ccb68', camino: '#d9b983', risco: ['#8a6242', '#6b4a35'], agua: ['#3fa9dd', '#bff0ff'], mar: ['#2f8fc9', '#8fdcf2'], nube: '#f4fbff', borde: '#7fb552', caida: 1.5, nivel: -1.1,
      dia: null, aire: { n: 26, c: '#fff6b0', tam: 0.07, v: [0.25, 0.1, 0.1] }, elementos: ['planta', 'sombra'], alturaArbol: 1 },
    playa: { nombre: 'Playa', piso: 'arena', suelo: '#ffeab2', camino: '#eec07a', risco: ['#e2c388', '#cfa86c'], agua: ['#35c4d6', '#d8fff8'], mar: ['#1fa7cf', '#8ff0ea'], nube: '#ffffff', borde: '#f7e6b4', caida: 0.8, nivel: -0.22,
      dia: null, aire: { n: 22, c: '#ffffff', tam: 0.06, v: [0.6, 0.05, 0.1] }, elementos: ['agua', 'rayo'] },
    cueva: { nombre: 'Cueva de cristales', piso: 'tierra', suelo: '#7a6796', camino: '#a08bbd', risco: ['#54426e', '#3a2c52'], agua: ['#ff6a1a', '#ffe27a'], mar: ['#c9340f', '#ffb52e'], nube: '#8b78ad', borde: '#8f7ab0', caida: 1.7, nivel: -1.2, lava: true,
      dia: [0.56, 0.48, 0.78], aire: { n: 34, c: '#ffb45a', tam: 0.075, v: [0.1, 0.45, 0.05], brilla: true }, elementos: ['fuego', 'cristal', 'cosmico'] },
    nieve: { nombre: 'Nieve', piso: 'arena', suelo: '#e6f1fb', camino: '#bcd3e8', risco: ['#9fbfdc', '#7ba0c6'], agua: ['#8fd8f2', '#ffffff'], mar: ['#4f97c9', '#cfeeff'], nube: '#ffffff', borde: '#ffffff', caida: 1.3, nivel: -0.8, hielo: true,
      dia: [0.95, 0.98, 1.0], aire: { n: 70, c: '#ffffff', tam: 0.085, v: [0.35, -0.8, 0.15] }, elementos: ['hielo', 'agua'] }
  };
  const HORAS = { dia: null, tarde: [1.0, 0.87, 0.76], noche: [0.34, 0.40, 0.72] };

  const azar = Math.random, entre = (a, b) => a + azar() * (b - a), uno = l => l[Math.floor(azar() * l.length)];
  let sal = 0;
  const pica = (x, y) => { const s = Math.sin(x * 12.9898 + y * 78.233 + sal) * 43758.5453; return s - Math.floor(s); };
  const ruido = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (pica(i, j) * (1 - u) + pica(i + 1, j) * u) * (1 - v) + (pica(i, j + 1) * (1 - u) + pica(i + 1, j + 1) * u) * v; };
  const paso = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  // qué tan afuera de la isla está un punto: cuadrado redondeado con la orilla mordida
  const orilla = (x, z) => { const a = Math.max(Math.abs(x) - 4.5, 0), b = Math.max(Math.abs(z) - 4.5, 0); return Math.hypot(a, b) - 1.45 + (ruido(x * 0.9 + 20, z * 0.9) - 0.5) * 0.55; };

  // --- Trazo: qué hay en cada casilla ---
  function trazar() {
    for (let intento = 0; ; intento++) {
      const tipo = new Array(LADO * LADO).fill(0), camino = new Set(), rutas = [];
      for (let k = 0; k < 3; k++) { // caminitos que salen del centro
        let x = M, z = M, rumbo = uno([[1, 0], [-1, 0], [0, 1], [0, -1]]); const r = [[0, 0]];
        for (let n = 0; n < 14; n++) { if (azar() < 0.35) rumbo = rumbo[0] ? [0, uno([1, -1])] : [uno([1, -1]), 0]; x += rumbo[0]; z += rumbo[1]; if (x < 0 || z < 0 || x >= LADO || z >= LADO) break; camino.add(z * LADO + x); r.push([x - M, z - M]); }
        rutas.push(r);
      }
      for (let i = 0; i < tipo.length; i++) {
        const x = i % LADO, z = Math.floor(i / LADO); if (camino.has(i) || Math.abs(x - M) + Math.abs(z - M) < 2) continue;
        const h = ruido(x * 0.55 + 3, z * 0.55 + 7), r = azar(); // el agua y los árboles se juntan en manchones
        tipo[i] = h < 0.24 ? 3 : r < (h > 0.6 ? 0.3 : 0.1) ? 1 : r > 0.93 ? 2 : 0;
      }
      const libre = tipo.map(v => v === 0), d = distancias(libre, M * LADO + M), alcanzables = [...d.keys()].filter(i => i !== M * LADO + M);
      if (alcanzables.length > 70 || intento > 30) return { tipo, libre, rutas, camino, alcanzables, lejos: d };
    }
  }
  const vecinas = i => { const x = i % LADO, z = Math.floor(i / LADO); return [[x + 1, z], [x - 1, z], [x, z + 1], [x, z - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < LADO && b < LADO).map(([a, b]) => b * LADO + a); };
  function distancias(libre, desde) { const d = new Map([[desde, 0]]), cola = [desde]; while (cola.length) { const i = cola.shift(); for (const j of vecinas(i)) if (libre[j] && !d.has(j)) { d.set(j, d.get(i) + 1); cola.push(j); } } return d; }

  // --- Pila: junta muchas piezas de color en una sola malla. Cada una recuerda su casilla para brotar cuando se descubre ---
  class Pila {
    constructor() { this.P = []; this.C = []; this.B = []; }
    pon(geo, c, p, s = 1, r = [0, 0, 0], base = null) {
      const g = (geo.index ? geo.toNonIndexed() : geo.clone()).applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s)));
      const a = g.attributes.position.array, k = new THREE.Color(c), b = base || this.base; for (let i = 0; i < a.length; i += 3) { this.P.push(a[i] + b[0], a[i + 1], a[i + 2] + b[1]); this.C.push(k.r, k.g, k.b); this.B.push(b[0], b[1]); }
    }
    geo() { const g = new THREE.BufferGeometry(), f = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); f('position', this.P, 3); f('color', this.C, 3); f('aBase', this.B, 2); g.computeVertexNormals(); return g; }
  }
  const G = { cono: new THREE.ConeGeometry(1, 1, 7), tubo: new THREE.CylinderGeometry(0.8, 1, 1, 6), bola: new THREE.IcosahedronGeometry(1, 1), piedra: new THREE.IcosahedronGeometry(1, 0), cristal: new THREE.OctahedronGeometry(1, 0), hoja: new THREE.SphereGeometry(1, 6, 4), caja: new THREE.BoxGeometry(1, 1, 1), disco: new THREE.CylinderGeometry(1, 1, 1, 8), dona: new THREE.TorusGeometry(1, 0.32, 5, 12),
    teja: new THREE.CylinderGeometry(0.92, 1, 1, 5, 1, true, -Math.PI / 2, Math.PI), punta: new THREE.ExtrudeGeometry(new THREE.Shape([[-0.5, 0], [0.5, 0], [0, 1]].map(p => new THREE.Vector2(...p))), { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5).rotateY(Math.PI / 2) };

  // --- Lo que crece en cada lugar. L.luz junta los puntos que brillan de noche ---
  const matitas = (L, c, n = 3) => { const x = entre(-0.36, 0.36), z = entre(-0.4, -0.2) * uno([1, -1]); for (let i = 0; i < n; i++) L.pon(G.cono, uno(c), [x + (i - 1) * 0.055, 0.08, z], [0.03, entre(0.14, 0.26), 0.03], [0, 0, (1 - i) * 0.3]); };
  const flor = (L, c) => { const x = entre(-0.38, 0.38), z = entre(0.22, 0.4) * uno([1, -1]), y = entre(0.1, 0.18), k = uno(c); L.pon(G.tubo, '#5a9a45', [x, y / 2, z], [0.014, y, 0.014]); for (let i = 0; i < 5; i++) L.pon(G.hoja, k, [x + Math.cos(i * 1.257) * 0.045, y, z + Math.sin(i * 1.257) * 0.045], [0.035, 0.016, 0.035]); L.pon(G.hoja, '#ffd23f', [x, y + 0.012, z], [0.028, 0.02, 0.028]); };
  const hongo = (L, c, brilla) => { const x = entre(-0.36, 0.36), z = entre(-0.4, -0.22), k = entre(0.8, 1.3); L.pon(G.tubo, '#f3e6d0', [x, 0.06 * k, z], [0.035 * k, 0.12 * k, 0.035 * k]); L.pon(G.bola, c, [x, 0.13 * k, z], [0.09 * k, 0.06 * k, 0.09 * k]); for (const [a, b] of [[0.04, 0.04], [-0.045, 0.02], [0.0, 0.07]]) L.pon(G.hoja, '#ffffff', [x + a * k, 0.165 * k, z + b * k], 0.016 * k); if (brilla) L.luz.push([L.base[0] + x, 0.2, L.base[1] + z, brilla, 0.7]); };
  const roca = (L, c, tapa) => { const k = entre(0.9, 1.15); L.pon(G.piedra, c, [0, 0.16 * k, 0], [0.36 * k, 0.32 * k, 0.33 * k], [0.3, azar() * 6, 0.2]); L.pon(G.piedra, c, [0.27, 0.07, 0.16], [0.15, 0.13, 0.14], [1, azar() * 6, 0]); if (tapa) { L.pon(G.bola, tapa, [-0.02, 0.36 * k, -0.02], [0.27 * k, 0.12 * k, 0.24 * k]); } };
  const pino = (L, c, nieve) => { const k = entre(0.85, 1.15), g = azar() * 6; L.pon(G.tubo, '#7d5232', [0, 0.15, 0], [0.09, 0.32, 0.09]); [[0.43, 0.44, 0.42], [0.34, 0.42, 0.7], [0.23, 0.42, 0.98]].forEach(([r, h, y], i) => { L.pon(G.cono, c[i], [0, y * k, 0], [r * k, h * k, r * k], [0, g + i, 0]); if (nieve) L.pon(G.cono, '#ffffff', [0, (y + h * 0.2) * k, 0], [r * 0.66 * k, h * 0.64 * k, r * 0.66 * k], [0, g + i, 0]); }); };
  const VERDES = ['#3f8f52', '#4da35c', '#63b868'], ROSAS = ['#ff8ab0', '#fff27a', '#ffffff', '#b38bff', '#ff9a5a'];
  const PAISAJE = {
    bosque: {
      arbol(L) {
        if (azar() < 0.5) return pino(L, VERDES);
        const c = uno([['#5aa850', '#6fbd5a', '#88cf68'], ['#e08a3c', '#f0a04a', '#f7bb5e'], ['#f29ac0', '#f7b3d1', '#ffcfe2']]), k = entre(0.9, 1.1);
        L.pon(G.tubo, '#8a5a35', [0, 0.24, 0], [0.09, 0.5, 0.09]); [[0, 0.72, 0, 0.34, 0], [0.22, 0.6, 0.1, 0.23, 0], [-0.21, 0.64, 0.06, 0.24, 1], [0.03, 0.96, -0.03, 0.24, 2]].forEach(([x, y, z, r, i]) => L.pon(G.bola, c[i], [x * k, y * k, z * k], r * k, [azar(), azar() * 6, 0]));
      },
      roca: L => roca(L, '#a7a5b5', '#83bd5c'),
      chico(L) { const r = azar(); r < 0.45 ? matitas(L, ['#6aa84a', '#7fbf56', '#5a9a45']) : r < 0.78 ? flor(L, ROSAS) : r < 0.9 ? hongo(L, uno(['#e4483b', '#e88a3a']), '#ffe9a0') : (L.pon(G.disco, '#8a5a35', [0.3, 0.08, -0.3], [0.13, 0.16, 0.13]), L.pon(G.disco, '#e0b981', [0.3, 0.165, -0.3], [0.11, 0.02, 0.11])); }
    },
    playa: {
      arbol(L) {
        const g = azar() * 6, dx = Math.cos(g), dz = Math.sin(g); let x = 0, z = 0; for (let i = 0; i < 5; i++) { x = dx * 0.028 * i * i; z = dz * 0.028 * i * i; L.pon(G.tubo, i % 2 ? '#a87848' : '#bb8a55', [x, 0.12 + i * 0.22, z], [0.085 - i * 0.008, 0.24, 0.085 - i * 0.008], [dz * i * 0.07, 0, -dx * i * 0.07]); }
        for (let i = 0; i < 7; i++) { const a = g + i * 0.898, c = i % 2 ? '#4fae5a' : '#3a9650', cx = Math.cos(a), cz = Math.sin(a); L.pon(G.hoja, c, [x + cx * 0.24, 1.15, z + cz * 0.24], [0.26, 0.025, 0.085], [0, -a, 0.12]); L.pon(G.hoja, c, [x + cx * 0.5, 1.05, z + cz * 0.5], [0.17, 0.022, 0.06], [0, -a, -0.75]); }
        for (const a of [0, 2.1, 4.2]) L.pon(G.bola, '#7a4e2c', [x + Math.cos(a) * 0.08, 1.05, z + Math.sin(a) * 0.08], 0.065);
      },
      roca(L) { if (azar() < 0.6) return roca(L, '#c9b79c'); const c = uno(['#ff6b6b', '#4db6ff', '#ffb03a']); L.pon(G.tubo, '#f5f0e6', [0, 0.4, 0], [0.02, 0.85, 0.02]); for (let i = 0; i < 8; i++) L.pon(G.hoja, i % 2 ? '#fff8ec' : c, [Math.cos(i * 0.785) * 0.2, 0.8, Math.sin(i * 0.785) * 0.2], [0.24, 0.05, 0.13], [0, -i * 0.785, -0.3]); L.pon(G.caja, c, [0.12, 0.012, 0.3], [0.5, 0.02, 0.24], [0, 0.3, 0]); },
      chico(L) {
        const r = azar(), x = entre(-0.36, 0.36), z = entre(0.24, 0.4) * uno([1, -1]);
        if (r < 0.35) matitas(L, ['#a8b75a', '#c2c96a']);
        else if (r < 0.6) { const c = uno(['#ff7a5a', '#ffa23f', '#e86a9a']); for (let i = 0; i < 5; i++) L.pon(G.hoja, c, [x + Math.sin(i * 1.257) * 0.055, 0.02, z + Math.cos(i * 1.257) * 0.055], [0.026, 0.022, 0.06], [0, i * 1.257, 0]); }
        else if (r < 0.86) { const c = uno(['#ffd9e2', '#fff3d6', '#d9c8ff']); for (let i = -2; i < 3; i++) L.pon(G.hoja, c, [x + i * 0.024, 0.03, z], [0.02, 0.03, 0.065 - Math.abs(i) * 0.008], [0, i * 0.35, 0]); }
        else [[0, 0, 0.2], [0.13, 0, 0.13], [-0.13, 0, 0.13]].forEach(([a, , h]) => { L.pon(G.disco, '#e2bd76', [x * 0.4 + a, h / 2, z], [0.065, h, 0.065]); L.pon(G.cono, '#d2a45c', [x * 0.4 + a, h + 0.04, z], [0.075, 0.09, 0.075]); });
      }
    },
    cueva: {
      arbol(L) { const c = uno([['#ff6fd8', '#ffa5ea'], ['#5ad7ff', '#a8f0ff'], ['#a884ff', '#d0bcff'], ['#5dffb8', '#b5ffdf']]); [[0, 0.42, 0, 0.2, 0.55, 0], [0.2, 0.24, 0.08, 0.12, 0.34, -0.4], [-0.2, 0.27, 0.04, 0.13, 0.38, 0.4], [0.04, 0.18, 0.2, 0.09, 0.25, 0.1]].forEach(([x, y, z, r, h, g], i) => L.pon(G.cristal, c[i % 2], [x, y, z], [r, h, r], [i === 3 ? 0.4 : 0, azar() * 3, g])); L.luz.push([L.base[0], 0.45, L.base[1], c[0], 1.9]); },
      roca(L) { [[0, 0, 0.21, 0.95], [0.24, 0.1, 0.13, 0.5], [-0.2, 0.15, 0.12, 0.42]].forEach(([x, z, r, h], i) => { L.pon(G.cono, i ? '#6a5886' : '#5d4c78', [x, h / 2, z], [r, h, r], [0, azar() * 6, 0]); L.pon(G.disco, '#8672a6', [x, h * 0.35, z], [r * 0.72, 0.045, r * 0.72]); }); },
      chico(L) { const r = azar(); if (r < 0.4) hongo(L, uno(['#4fd8ff', '#c58bff', '#6dffb0']), uno(['#7fe8ff', '#c9a0ff'])); else if (r < 0.7) { const x = entre(-0.36, 0.36), z = entre(-0.4, -0.25), c = uno(['#ff8fe0', '#7fe3ff', '#b79aff']); L.pon(G.cristal, c, [x, 0.1, z], [0.05, 0.14, 0.05], [0, 0, 0.3]); L.pon(G.cristal, c, [x + 0.08, 0.07, z], [0.04, 0.1, 0.04], [0, 0, -0.4]); } else L.pon(G.piedra, '#6a5886', [entre(-0.36, 0.36), 0.04, 0.34], [0.09, 0.07, 0.08], [azar(), azar() * 6, 0]); }
    },
    nieve: {
      arbol: L => pino(L, ['#3d7f6b', '#478f78', '#559f86'], true),
      roca(L) {
        const r = azar(); if (r < 0.45) return roca(L, '#92a6bf', '#ffffff');
        if (r < 0.75) { L.pon(G.piedra, '#a8e2f7', [0, 0.24, 0], [0.3, 0.38, 0.26], [0.2, azar() * 6, 0.1]); return L.pon(G.piedra, '#cdf2ff', [0.24, 0.11, 0.14], [0.14, 0.18, 0.14], [0, 1, 0.3]); }
        L.pon(G.bola, '#ffffff', [0, 0.23, 0], 0.27); L.pon(G.bola, '#ffffff', [0, 0.6, 0], 0.19); for (const x of [-0.065, 0.065]) L.pon(G.hoja, '#1b1b2a', [x, 0.65, 0.17], 0.026); L.pon(G.cono, '#ff8a2a', [0, 0.59, 0.24], [0.03, 0.17, 0.03], [1.57, 0, 0]);
        L.pon(G.disco, '#e0457b', [0, 0.44, 0], [0.18, 0.06, 0.18]); L.pon(G.disco, '#2b2f45', [0, 0.78, 0], [0.2, 0.03, 0.2]); L.pon(G.disco, '#2b2f45', [0, 0.88, 0], [0.13, 0.2, 0.13]); for (const s of [-1, 1]) L.pon(G.tubo, '#7d5232', [s * 0.33, 0.32, 0], [0.015, 0.3, 0.015], [0, 0, -s * 1.1]);
      },
      chico(L) { const r = azar(); if (r < 0.5) L.pon(G.bola, '#ffffff', [entre(-0.34, 0.34), 0.0, entre(0.28, 0.4) * uno([1, -1])], [entre(0.1, 0.18), 0.07, 0.11]); else if (r < 0.75) matitas(L, ['#8fb0a8', '#a9c6c0'], 2); else { const x = entre(-0.36, 0.36); L.pon(G.tubo, '#6fa07a', [x, 0.07, 0.34], [0.013, 0.14, 0.013]); for (const a of [0, 2.1, 4.2]) L.pon(G.hoja, '#e23f52', [x + Math.cos(a) * 0.03, 0.15, 0.34 + Math.sin(a) * 0.03], 0.028); } }
    }
  };

  // --- Shaders ---
  const base = () => THREE.MeshToonMaterial.prototype.onBeforeCompile;
  const TIERRA = `
  { vec2 cu = (vMundo.xz + 7.0)/14.0, ce = (vMundo.xz + 5.5)/11.0; vec4 bz = texture2D(uBase, cu), vi = texture2D(uVisto, ce); float ru = bRuido(vMundo.xz*4.0), y = vMundo.y;
    float ca = smoothstep(0.42, 0.50, bz.g + (ru - 0.5)*0.16), cb = smoothstep(0.30, 0.40, bz.g + (ru - 0.5)*0.16) - ca; // caminito y su orilla
    diffuseColor.rgb = mix(diffuseColor.rgb, uCamino*(0.93 + 0.1*step(0.5, bRuido(vMundo.xz*2.6))), ca); diffuseColor.rgb *= 1.0 - 0.20*cb;
    { vec2 pi = vMundo.xz*4.6, pc = floor(pi); float h = bAzar(pc), d = length((fract(pi) - 0.5 - (vec2(h, bAzar(pc + 7.0)) - 0.5)*0.5)*vec2(1.0, 1.35)); diffuseColor.rgb *= 1.0 + ca*step(0.72, h)*(0.16*(1.0 - smoothstep(0.13, 0.17, d)) - 0.15*(1.0 - smoothstep(0.0, 0.05, abs(d - 0.18)))); } // piedritas
    float so = bz.b; for(int i=0;i<12;i++){ vec2 q = (vMundo.xz - uSombras[i].xy)*vec2(1.0, 1.25); so = max(so, (1.0 - smoothstep(uSombras[i].z*0.75, uSombras[i].z, length(q)))*step(0.01, uSombras[i].z)); }
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.66, 0.70, 0.86), so*0.85);
    // a dónde se puede pisar: cuatro esquinitas en las casillas de junto
    vec2 cc = floor(vMundo.xz + 0.5), ff = abs(vMundo.xz - cc); float ju = abs(cc.x - uYo.x) + abs(cc.y - uYo.y); float ab = step(0.5, texture2D(uVisto, (cc + 5.5)/11.0).a);
    float es = step(0.27, min(ff.x, ff.y))*step(max(ff.x, ff.y), 0.40)*step(0.355, max(ff.x, ff.y)); if(ju > 0.5 && ju < 1.5) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), es*ab*uMarca*(0.40 + 0.15*sin(uT*4.0)));
    { vec2 q = vMundo.xz - uTesoro.xy; float d = length(q); vec2 g = floor(vMundo.xz*13.0); float b = step(0.86, bAzar(g + floor(uT*5.0)))*(1.0 - smoothstep(0.2, 0.55, d)); diffuseColor.rgb += b*uTesoro.z*vec3(1.0, 0.85, 0.35); } // algo brilla enterrado
    #ifdef PLAYA
      float hu = smoothstep(-0.05, -0.16, y); diffuseColor.rgb *= mix(vec3(1.0), vec3(0.80, 0.74, 0.66), hu);
      float ol = -0.17 + 0.035*sin(uT*1.1 + vMundo.x*0.7) + 0.03*(ru - 0.5); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), (1.0 - smoothstep(0.0, 0.022, abs(y - ol)))*0.85);
    #else
      float lab = -0.10 - 0.13*bRuido(vec2(atan(vMundo.z, vMundo.x)*16.0, 1.0)); // el pasto cuelga por la orilla
      if(y < lab){ float ve = y*3.4 + bRuido(vMundo.xz*1.6)*1.1; vec3 ri = mix(uRisco1, uRisco2, step(0.5, fract(ve))); ri *= 0.9 + 0.22*step(0.62, bRuido(vec2(vMundo.x + vMundo.z, y*2.0)*3.6)); diffuseColor.rgb = ri*mix(1.0, 0.62, smoothstep(-0.2, -1.6, y))*(1.0 - 0.30*step(lab - 0.05, y)); }
      else diffuseColor.rgb = mix(diffuseColor.rgb, uBorde, step(y, -0.035)*0.8);
    #endif
    float ag = bz.r + (ru - 0.5)*0.10, den = smoothstep(0.50, 0.53, ag), fo = smoothstep(0.34, 0.38, ag)*(1.0 - den); // charcos
    diffuseColor.rgb *= 1.0 - 0.30*fo; if(den > 0.0){ float on = bRuido(vMundo.xz*1.7 + vec2(uT*0.25, -uT*0.18)); vec3 a = mix(uAgua1*0.82, uAgua1, floor(on*4.0 + 0.5)/4.0);
    #ifdef LAVA
      a = mix(uAgua1*0.75, uAgua2, smoothstep(0.35, 0.85, on)); a = mix(a, vec3(0.28, 0.08, 0.10), step(0.66, bRuido(vMundo.xz*3.1 + vec2(uT*0.06)))*0.75);
    #elif defined(HIELO)
      a = mix(uAgua1, uAgua2, 0.35*step(0.55, bRuido(vMundo.xz*1.3))); a = mix(a, vec3(1.0), 0.75*(1.0 - smoothstep(0.0, 0.03, abs(bRuido(vMundo.xz*1.9 + 9.0) - 0.5)))); a += 0.25*step(0.55, sin((vMundo.x + vMundo.z)*3.0))*step(0.6, bRuido(vMundo.xz*0.8 + 3.0));
    #else
      a += uAgua2*bRed(vMundo.xz*1.5, uT)*0.5;
    #endif
      float es2 = (1.0 - smoothstep(0.56, 0.60, ag + 0.03*sin(uT*2.0 + vMundo.x*5.0))); a = mix(a, uAgua2, es2*0.85); diffuseColor.rgb = mix(diffuseColor.rgb, a, den); }
    diffuseColor.rgb = mix(uNube*0.86, diffuseColor.rgb, smoothstep(0.05, 0.75, vi.r)); }
`;
  const MAR = { vertexShader: 'varying vec2 vP; void main(){ vec4 p = modelMatrix*vec4(position, 1.0); vP = p.xz; gl_Position = projectionMatrix*viewMatrix*p; }',
    fragmentShader: ruidoGL => `varying vec2 vP; uniform float uT; uniform vec3 uA, uB; ${ruidoGL}
    void main(){ vec2 q = max(abs(vP) - 4.5, 0.0); float o = length(q) - 1.45, n = bRuido(vP*0.8 + vec2(uT*0.22, uT*0.1)), m = bRuido(vP*1.9 - vec2(uT*0.3, 0.0)); vec3 c = mix(uA*0.78, uA, floor((n*0.7 + m*0.3)*4.0 + 0.5)/4.0);
    #ifdef LAVA
      c = mix(uA*0.55, uB, smoothstep(0.45, 0.85, n*0.6 + m*0.4)); c = mix(c, vec3(0.16, 0.05, 0.09), smoothstep(0.52, 0.56, bRuido(vP*1.4 + vec2(uT*0.05, 0.0)))*0.8);
    #else
      c = mix(c, uB, bRed(vP*0.75, uT)*0.55); float e = o - FUERA - 0.12*sin(uT*1.2 + vP.x*1.3) - 0.35*(m - 0.5); c = mix(c, vec3(1.0), (1.0 - smoothstep(0.05, 0.09, abs(e)))*0.75 + (1.0 - smoothstep(0.03, 0.06, abs(e - 0.45)))*0.35);
      #ifdef HIELO
        float t = step(0.63, bRuido(vP*0.62 + vec2(uT*0.03, 5.0))); c = mix(c, vec3(0.95, 0.99, 1.0)*(0.9 + 0.1*step(0.5, m)), t*step(FUERA + 0.7, o));
      #endif
    #endif
      gl_FragColor = vec4(c, 1.0);
      #include <encodings_fragment>
    }` };
  const RUIDO = `float bAzar(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)))*43758.5453); }
float bRuido(vec2 p){ vec2 i = floor(p), f = p - i; f = f*f*(3.0 - 2.0*f); return mix(mix(bAzar(i), bAzar(i + vec2(1.0,0.0)), f.x), mix(bAzar(i + vec2(0.0,1.0)), bAzar(i + vec2(1.0,1.0)), f.x), f.y); }
float bRed(vec2 p, float t){ float a = bRuido(p + vec2(t*0.35, -t*0.2) + bRuido(p*1.4 - t*0.3)*1.5); return pow(1.0 - abs(a*2.0 - 1.0), 7.0); }`;
  const col = c => ({ value: new THREE.Color(c) });

  // --- Armar un mundo ---
  function crear(id, hora) {
    const D = LUGARES[id], g = new THREE.Group(), T = trazar(); sal = azar() * 50;
    const visto = new Float32Array(LADO * LADO), meta = new Uint8Array(LADO * LADO), dv = new Uint8Array(LADO * LADO * 4), tv = new THREE.DataTexture(dv, LADO, LADO); tv.magFilter = tv.minFilter = THREE.LinearFilter;
    T.libre.forEach((l, i) => dv[i * 4 + 3] = l ? 255 : 0); tv.needsUpdate = true;

    // manchas del suelo ya calculadas: agua, caminos y sombra de lo que está fijo
    const N = 112, db = new Uint8Array(N * N * 4), solidos = []; T.tipo.forEach((v, i) => { if (v === 1 || v === 2) solidos.push([i % LADO - M, Math.floor(i / LADO) - M, v === 1 ? 0.52 : 0.44]); });
    const charcos = []; T.tipo.forEach((v, i) => { if (v === 3) charcos.push([i % LADO - M, Math.floor(i / LADO) - M]); });
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = (i + 0.5) / N * 14 - 7, z = (j + 0.5) / N * 14 - 7, rx = x + (ruido(x * 1.3, z * 1.3) - 0.5) * 0.5, rz = z + (ruido(x * 1.3 + 9, z * 1.3) - 0.5) * 0.5; let a = 0, c = 0, s = 0;
      for (const [cx, cz] of charcos) a = Math.max(a, 1 - Math.max(0, Math.hypot(Math.max(Math.abs(x - cx) - 0.2, 0), Math.max(Math.abs(z - cz) - 0.2, 0)) - 0.02) / 0.56, 0);
      for (const r of T.rutas) for (let k = 1; k < r.length; k++) { const [ax, az] = r[k - 1], [bx, bz] = r[k], u = Math.max(0, Math.min(1, (rx - ax) * (bx - ax) + (rz - az) * (bz - az))); c = Math.max(c, 1 - Math.hypot(rx - ax - (bx - ax) * u, rz - az - (bz - az) * u) / 0.62); }
      for (const [cx, cz, r] of solidos) s = Math.max(s, 1 - paso(r * 0.7, r, Math.hypot(x - cx - 0.1, (z - cz - 0.04) * 1.3)));
      const o = (j * N + i) * 4; db[o] = a * 255; db[o + 1] = Math.max(0, c) * 255; db[o + 2] = s * 255; db[o + 3] = 255;
    }
    const tb = new THREE.DataTexture(db, N, N); tb.magFilter = tb.minFilter = THREE.LinearFilter; tb.needsUpdate = true;

    // isla
    const sombras = Array.from({ length: 12 }, () => new THREE.Vector3()), u = { uBase: { value: tb }, uVisto: { value: tv }, uCamino: col(D.camino), uRisco1: col(D.risco[0]), uRisco2: col(D.risco[1]), uAgua1: col(D.agua[0]), uAgua2: col(D.agua[1]), uBorde: col(D.borde), uNube: col(D.nube), uSombras: { value: sombras }, uYo: { value: new THREE.Vector2() }, uMarca: { value: 1 }, uTesoro: { value: new THREE.Vector3() } };
    const gi = new THREE.PlaneGeometry(16, 16, 64, 64).rotateX(-Math.PI / 2), p = gi.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), o = orilla(x, z); p.setY(i, o < 0 ? -0.05 * paso(-0.25, 0, o) : id === 'playa' ? -0.05 - o * 0.32 : -0.05 - D.caida * paso(0, 0.55, o) - o * 0.5); }
    gi.computeVertexNormals();
    const mi = Criaturas.toon(D.suelo); mi.flatShading = false; Brillos.piso(mi, D.piso); if (id === 'playa') mi.defines.PLAYA = ''; if (D.lava) mi.defines.LAVA = ''; if (D.hielo) mi.defines.HIELO = '';
    mi.onBeforeCompile = function (s) { base().call(this, s); Object.assign(s.uniforms, u);
      s.fragmentShader = s.fragmentShader.replace('vec2 bP = vMundo.xz;', 'vec2 bP = vMundo.xz*1.9;').replace('step(0.965, bAzar(floor(bP*7.0)))', '0.0').replace('uniform float uT,', 'uniform sampler2D uBase, uVisto; uniform vec3 uCamino, uRisco1, uRisco2, uAgua1, uAgua2, uBorde, uNube, uTesoro, uSombras[12]; uniform vec2 uYo; uniform float uMarca, uT,').replace('#include <alphamap_fragment>', TIERRA + '#include <alphamap_fragment>'); };
    g.add(new THREE.Mesh(gi, mi));
    const mar = new THREE.Mesh(new THREE.PlaneGeometry(70, 70).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ vertexShader: MAR.vertexShader, fragmentShader: MAR.fragmentShader(RUIDO), defines: { FUERA: id === 'playa' ? '0.55' : '0.75', ...(D.lava && { LAVA: '' }), ...(D.hielo && { HIELO: '' }) }, uniforms: { uT: Brillos.uT, uA: col(D.mar[0]), uB: col(D.mar[1]) } }));
    mar.position.y = D.nivel; g.add(mar);

    // paisaje
    const L = new Pila(), V = PAISAJE[id]; L.luz = [];
    T.tipo.forEach((v, i) => { L.base = [i % LADO - M, Math.floor(i / LADO) - M]; if (v === 1) V.arbol(L); else if (v === 2) V.roca(L); else if (v === 0) { const n = T.camino.has(i) ? +(azar() < 0.25) : Math.floor(azar() * 3); for (let k = 0; k < n; k++) V.chico(L); } else if (id === 'bosque' && azar() < 0.8) for (let k = 0; k < 2; k++) { const x = entre(-0.22, 0.22), z = entre(-0.22, 0.22); L.pon(G.disco, '#5fb04f', [x, 0.015, z], [0.1, 0.015, 0.1]); if (!k) L.pon(G.bola, '#ffb3d6', [x, 0.05, z], [0.05, 0.04, 0.05]); } if (v === 3 && D.lava) L.luz.push([L.base[0], 0.1, L.base[1], '#ff7a2a', 2.6]); });
    for (let k = 0; k < 46; k++) { const a = azar() * 6.283, x = Math.cos(a) * 7, z = Math.sin(a) * 7, f = 5.75 / Math.max(Math.abs(x), Math.abs(z)); if (orilla(x * f, z * f) < -0.12) { L.base = [x * f, z * f]; V.chico(L); } }
    const mp = Criaturas.toon('#ffffff'); mp.vertexColors = true; const viento = id === 'cueva' ? '0.0' : '1.0';
    mp.onBeforeCompile = function (s) { base().call(this, s); s.uniforms.uVisto = u.uVisto; s.uniforms.uT = Brillos.uT;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aBase; uniform sampler2D uVisto; uniform float uT;').replace('#include <begin_vertex>', `#include <begin_vertex>
        { float v = texture2D(uVisto, (clamp(aBase, -5.0, 5.0) + 5.5)/11.0).r, k = v*(1.0 + 0.9*(1.0 - v)*v*2.0); vec3 b = vec3(aBase.x, 0.0, aBase.y); transformed = b + (transformed - b)*vec3(k, k*(0.6 + 0.4*v), k); transformed.x += ${viento}*max(transformed.y - 0.12, 0.0)*0.045*sin(uT*1.7 + aBase.x*1.3 + aBase.y); }`); };
    mp.customProgramCacheKey = () => 'paisaje' + viento;
    const paisaje = new THREE.Mesh(L.geo(), mp); paisaje.frustumCulled = false; g.add(paisaje);

    // nubes sobre lo que falta por descubrir
    const mn = new THREE.ShaderMaterial({ uniforms: { uT: Brillos.uT, uC: col(D.nube) }, vertexShader: 'varying vec3 vN, vM; void main(){ vec4 w = modelMatrix*instanceMatrix*vec4(position, 1.0); vN = mat3(instanceMatrix)*(normal/vec3(1.0, 0.52, 1.0)); vM = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
      fragmentShader: `varying vec3 vN, vM; uniform float uT; uniform vec3 uC; ${RUIDO}
      void main(){ vec3 n = normalize(vN); float l = dot(n, normalize(vec3(0.45, 0.8, 0.35)))*0.5 + 0.5 + (bRuido(vM.xz*1.6 + vec2(uT*0.12, 0.0)) - 0.5)*0.28 + (vM.y - 0.5)*0.35; vec3 s = uC*vec3(0.50, 0.58, 0.78);
        vec3 c = mix(s, uC*vec3(0.74, 0.81, 0.93), smoothstep(0.52, 0.57, l)); c = mix(c, uC*vec3(0.93, 0.95, 0.98), smoothstep(0.86, 0.91, l)); gl_FragColor = vec4(c, 1.0); }` }), nubes = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 11, 7), mn, LADO * LADO), forma = T.tipo.map(() => [entre(-0.16, 0.16), entre(0.15, 0.5), entre(-0.16, 0.16), entre(0.62, 0.88), azar() * 6]); nubes.frustumCulled = false; g.add(nubes);
    const mat = new THREE.Matrix4(), giro = new THREE.Quaternion(), eje = new THREE.Vector3(0, 1, 0);
    function acomodar() { for (let i = 0; i < visto.length; i++) { const [x, y, z, r, a] = forma[i], k = Math.max(0.0001, 1 - visto[i]), e = r * k; mat.compose(new THREE.Vector3(i % LADO - M + x, y * k + (1 - k) * 0.5, Math.floor(i / LADO) - M + z), giro.setFromAxisAngle(eje, a + visto[i] * 2), new THREE.Vector3(e, e * 0.72, e)); nubes.setMatrixAt(i, mat); } nubes.instanceMatrix.needsUpdate = true; }

    // velo: tiñe toda la escena según el lugar y la hora, con una lucecita alrededor del Mono
    const a = D.dia, b = D.lava ? null : HORAS[hora], tinte = [0, 1, 2].map(i => (a ? a[i] : 1) * (b ? b[i] : 1)), oscuro = D.lava || hora === 'noche';
    if (a || b) { const velo = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { uC: { value: new THREE.Vector3(...tinte) }, uFarol: { value: +oscuro } },
      vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'varying vec2 vP; uniform vec3 uC; uniform float uFarol; void main(){ float d = length((vP - vec2(0.0, 0.05))*vec2(1.0, 1.1)); gl_FragColor = vec4(mix(uC, vec3(1.0, 0.94, 0.82), uFarol*(1.0 - smoothstep(0.12, 0.85, d))*0.85), 1.0); }' })); velo.frustumCulled = false; velo.renderOrder = 900; g.add(velo); }

    // resplandores fijos (cristales, lava, hongos) y lo que flota en el aire
    const px = { get value() { return render.domElement.height * 1.58; } };
    const puntos = (P, C, S, vert, brilla, extra, orden) => { const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); if (C) ge.setAttribute('aC', new THREE.Float32BufferAttribute(C, 3)); if (S) ge.setAttribute('aS', new THREE.Float32BufferAttribute(S, 1));
      const o = new THREE.Points(ge, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: orden > 950, blending: brilla ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { uT: Brillos.uT, uPx: px, ...extra }, vertexShader: vert, fragmentShader: `varying vec4 vC; void main(){ float d = length(gl_PointCoord - 0.5)*2.0; float a = ${brilla ? '(pow(max(0.0, 1.0 - d), 2.0) + (1.0 - smoothstep(0.12, 0.22, d))*NUCLEO)' : '1.0 - smoothstep(0.6, 0.95, d)'}; gl_FragColor = vec4(vC.rgb, vC.a*a); }`, defines: { NUCLEO: orden > 950 ? '0.8' : '0.0' } })); o.frustumCulled = false; o.renderOrder = orden; g.add(o); return o; };
    if (oscuro && L.luz.length) { const P = [], C = [], S = []; for (const [x, y, z, c, s] of L.luz) { const k = new THREE.Color(c); P.push(x, y, z); C.push(k.r, k.g, k.b); S.push(s); }
      puntos(P, C, S, 'attribute vec3 aC; attribute float aS; uniform sampler2D uVisto; uniform float uT, uPx; varying vec4 vC; void main(){ float v = texture2D(uVisto, (clamp(position.xz, -5.0, 5.0) + 5.5)/11.0).r; vec4 p = modelViewMatrix*vec4(position, 1.0); vC = vec4(aC, 0.42*v*(0.85 + 0.15*sin(uT*1.8 + position.x*3.0))); gl_Position = projectionMatrix*p; gl_PointSize = aS*uPx/-p.z; }', true, { uVisto: u.uVisto }, 940); }
    const lucio = hora === 'noche' && !D.lava && id !== 'nieve', A = lucio ? { n: 34, c: id === 'playa' ? '#8ff5ff' : '#e6ff6a', tam: 0.16, v: [0.12, 0.05, 0.08], brilla: true } : D.aire, foco = { value: new THREE.Vector2() };
    { const P = []; for (let i = 0; i < A.n; i++) P.push(azar(), azar(), azar()); const c = new THREE.Color(A.c);
      puntos(P, null, null, `uniform float uT, uPx; uniform vec2 uFoco; uniform vec3 uC; varying vec4 vC; void main(){ vec3 s = position*vec3(11.0, 3.2, 11.0) + vec3(${A.v.map(x => x.toFixed(2)).join(', ')})*uT*(0.6 + 0.8*fract(position.x*7.0)); s += vec3(sin(uT*0.9 + position.z*20.0), sin(uT*1.3 + position.x*20.0)*0.5, cos(uT*0.7 + position.y*20.0))*0.3;
        s.xz = mod(s.xz - uFoco, 11.0) - 5.5 + uFoco; s.y = mod(s.y, 3.2) + 0.05; vec4 p = viewMatrix*vec4(s, 1.0); float t = ${A.brilla ? '0.35 + 0.65*pow(0.5 + 0.5*sin(uT*2.2 + position.x*40.0), 2.0)' : '0.9'}; vC = vec4(uC, t*smoothstep(0.0, 0.3, s.y)*smoothstep(3.25, 2.6, s.y)); gl_Position = projectionMatrix*p; gl_PointSize = ${(A.tam * (A.brilla ? 2.6 : 1)).toFixed(3)}*uPx/-p.z; }`, A.brilla, { uFoco: foco, uC: { value: c } }, 960); }

    let moviendo = true;
    function descubrir(x, z, radio) { let n = 0; for (let j = 0; j < LADO; j++) for (let i = 0; i < LADO; i++) if (!meta[j * LADO + i] && Math.hypot(i - x, j - z) <= radio) { meta[j * LADO + i] = 1; n++; } if (n) moviendo = true; return n; }
    function cuadro(dt, x, z) { // x, z: dónde va la cámara
      foco.value.set(x, z); if (!moviendo) return; moviendo = false;
      for (let i = 0; i < visto.length; i++) if (visto[i] < meta[i]) { visto[i] = Math.min(1, visto[i] + dt * 2.4); dv[i * 4] = visto[i] * 255; moviendo = true; } tv.needsUpdate = true; acomodar();
    }
    acomodar();
    return { ...T, id, D, g, u, sombras, oscuro, visto, descubrir, cuadro, casilla: i => [i % LADO - M, Math.floor(i / LADO) - M], soltar() { escena.remove(g); g.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); tv.dispose(); tb.dispose(); } };
  }
  return { PAISAJE, RUIDO, HORAS, LADO, M, LUGARES, crear, vecinas, distancias, Pila, G };
})();
