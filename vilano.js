// Los Vilanos en low-poly: mismo ADN, mismas medidas, mismas manchas y su misma voz, con pocos triángulos y en peluche.
// La visita (llegar, quedarse, jugar y despedirse) vive en visita.js
const Vilano = (() => {
  const A = VGenoma, K = VCuerpo, { mz, ss, cl, nor } = K, TAU = Math.PI * 2, es = e => e?.tipo === 'vilano';
  const gen = id => A.G.find(x => x.id === id), hex = c => '#' + new THREE.Color().setRGB(...c.map(x => cl(x))).getHexString();
  const TELA = [['#e2405f', '#ffe3d6'], ['#e8a526', '#7a3b2e'], ['#2f7f63', '#f6e7c8'], ['#4d8fd0', '#fdf6ea'], ['#9a78d6', '#ffe08a'], ['#f2e4cd', '#d2563f']];
  // los puntos de cariño de su juego: qué tan crecido (g), qué tan viejito (v) y en qué etapa va
  function etapa(p = 45) { const g = cl(p / 45), v = cl((p - 120) / 45), q = Math.floor(g * 9 + 1e-6) / 9; return { g: q, v: v <= 0 ? 0 : v < 0.5 ? 0.35 : v < 1 ? 0.7 : 1, k: p < 10 ? 0 : p < 25 ? 1 : p < 45 ? 2 : v > 0 ? 4 : 3 }; }

  // --- Medidas y colores de uno en particular ---
  function plan(gn) {
    const G = A.leer(gn.adn), [g, v] = gn.ed || [1, 0], j = K.estiron(g), Fo = A.fenotipo(G), F = g < 1 ? { ...Fo, largo: Fo.largo * mz(0.55, 1, g) * (1 - 0.25 * j), orejaT: Math.min(1.25, Fo.orejaT * mz(0.35, 1, g) + 0.4 * j), colaT: Fo.colaT * g * g } : Fo;
    const sem = A.semilla(G), m = K.plano(F, g), pal = K.paleta(F); let f = K.sdfDe(m);
    const pe = K.rayo(f, [m.ex, m.ey, 3], [0, 0, -1]), ne = K.grad(f, ...pe); m.ojoN = nor([ne[0] * 0.85, ne[1] * 0.35, ne[2]]); m.ojo = [0, 1, 2].map(i => pe[i] - m.ojoN[i] * m.er * 0.32); f = K.sdfDe(m);
    const frente = (x, y) => K.rayo(f, [x, y, 3], [0, 0, -1]) || [x, y, m.hc[2] + m.hz]; m.nariz = frente(0, m.hc[1] - 0.155 * m.hs); m.boca = frente(0, m.hc[1] - 0.245 * m.hs);
    return { G, F, Fo, g, v, sem, m, f, pal, C: pal.lin, frente, zona: K.zonaDe(F, m, pal.lin) };
  }
  // las piezas que se mueven solas: [nombre, cuerpo, qué tan fina, pesos de color]
  const piezasDe = ({ m, f }) => {
    const P = f.partes, cuenca = (d, x, y, z) => { const e = m.ojo, q = Math.hypot(Math.abs(x) - e[0], y - e[1], z - e[2]) - m.er * 0.96, k = 0.05, a = Math.max(k - Math.abs(d + q), 0) / k; return Math.max(d, -q) + a * a * k * 0.25; };
    return [['h', (x, y, z) => cuenca(P.cabeza(Math.abs(x), y, z), x, y, z), 0.125, [1, 0, 0, 0, 0, 0]], ['t', (x, y, z) => P.tronco(Math.abs(x), y, z), 0.13, [0, 0, 0, 0, 0, 1]],
      ...[-1, 1].flatMap(s => [['b' + s, (x, y, z) => P.brazo(x * s, y, z), 0.085, [0, s < 0 ? 1 : 0, s > 0 ? 1 : 0, 0, 0, 1]], ['p' + s, (x, y, z) => P.pierna(x * s, y, z), 0.1, [0, 0, 0, s < 0 ? 1 : 0, s > 0 ? 1 : 0, 0]]])];
  };
  const mallas = (p) => piezasDe(p).map(([id, d, s, w]) => ({ id, w, M: K.malla(d, p.m, s) }));

  // Sus manchas de verdad: se calculan igual que en su juego (tardan un poquito) y se guarda nada más cuánto le toca a cada triángulo
  async function peinar(gn, avance = () => {}) {
    const p = plan(gn), T = K.adulto(p.G, p.Fo, p.sem), pat = {}; while (!T.T.listo) { T.T.paso(14); avance(T.T.avance); await new Promise(r => setTimeout(r, 0)); }
    for (const { id, w, M } of mallas(p)) {
      const W = new Float32Array(M.n * 8); for (let i = 0; i < M.n; i++) W.set(w, i * 8);
      const v = K.lleva(T, p.m, M, W)(T.T.pat), I = M.idx; let s = ''; for (let i = 0; i < I.length; i += 3) s += Math.round(cl((v[I[i]] + v[I[i + 1]] + v[I[i + 2]]) / 3) * 7); pat[id] = s;
    }
    return pat;
  }

  // --- Geometría: triángulos sueltos con su color, y un forro un poquito más grande para el contorno ---
  function taller() { const P = [], C = [], Q = []; return { P, C, Q,
    mecho(a, b, c, p, col, na, nb, nc, l) { const n = Q.length; this.tri(a, b, p, col); this.tri(b, c, p, col.map(x => x * 1.05)); this.tri(c, a, p, col.map(x => x * 0.95)); Q.length = n; const k = 0.028 + l * 0.55; for (const [x, m] of [[a, na], [b, nb], [c, nc]]) Q.push(x[0] + m[0] * k, x[1] + m[1] * k, x[2] + m[2] * k); },
    tri(a, b, c, col, na = [0, 0, 0], nb = na, nc = na, k = 0.03) { for (const [x, n] of [[a, na], [b, nb], [c, nc]]) { P.push(...x); C.push(...col); Q.push(x[0] + n[0] * k, x[1] + n[1] * k, x[2] + n[2] * k); } },
    pico(o, d, l, r, col, lados = 4) { // un mechón: conito desde o hacia d
      d = nor(d); const u = nor(Math.abs(d[1]) < 0.9 ? [d[2], 0, -d[0]] : [0, d[2], -d[1]]), w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]], A0 = [0, 1, 2].map(i => o[i] + d[i] * l), R = Array.from({ length: lados }, (_, i) => { const a = i / lados * TAU, n = [0, 1, 2].map(j => u[j] * Math.cos(a) + w[j] * Math.sin(a)); return [[0, 1, 2].map(j => o[j] + n[j] * r), n]; });
      R.forEach(([x, n], i) => { const [y, q] = R[(i + 1) % lados]; this.tri(x, y, A0, col.map(c => c * (0.92 + 0.12 * (i % 2))), n, q, d); }); },
    redonda(cs) { const [b] = this.hecho(), p = b.attributes.position, n = b.attributes.normal; for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)], e = cs.reduce((a, c) => Math.hypot(...a.map((x, j) => x - v[j])) < Math.hypot(...c.map((x, j) => x - v[j])) ? a : c), d = nor(v.map((x, j) => x - e[j])); n.setXYZ(i, ...d); } return b; },
    hecho(o = [0, 0, 0]) { const g = (p, c) => { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(p.map((v, i) => v - o[i % 3]), 3)); if (c) b.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); b.computeVertexNormals(); return b; }; return [g(P, C), g(Q)]; } }; }
  const arco = h => [0, -0.33, -0.67].map((k, i) => { const c = Math.cos((k + h) * TAU) * 0.5 + 0.5; return c * c * 0.66 + [0.3, 0.235, 0.31][i]; }), revuelve = (a, b, t) => a.map((x, i) => mz(x, b[i], t));

  const hechos = new Map();
  function molde(gn) {
    const clave = [gn.adn, gn.ed, gn.pat ? 1 : 0, gn.ropa || ''].join('|'); let R = hechos.get(clave); if (R) return R;
    const p = plan(gn), { m, f, F, C, G } = p, h = m.hs, az = A.dado(p.sem ^ 77), leg = F.rareza === 6, piso = [0, m.cuello, 0], de = {};
    const tinte = (q, c) => leg ? revuelve(c, arco(Math.hypot(q[0], (q[1] - m.hc[1] + 0.23 * h) * 0.92, (q[2] - m.hc[2] - 0.37 * h) * 0.8) * 1.02), Math.min(0.88, 0.95 - 0.5 * ss(0.8, 0.95, (c[0] + c[1] + c[2]) / 3))) : F.rareza === 1 ? revuelve(c, arco(q[0] * 0.5 + q[1] * 0.4 + q[2] * 0.5), 0.09) : c;
    for (const { id, w, M } of mallas(p)) {
      const T = taller(), I = M.idx, V = (a, i) => [a[i * 3], a[i * 3 + 1], a[i * 3 + 2]], pat = gn.pat?.[id];
      for (let i = 0; i < I.length; i += 3) {
        const [a, b, c] = [0, 1, 2].map(k => V(M.pos, I[i + k])), [na, nb, nc] = [0, 1, 2].map(k => V(M.nor, I[i + k])), o = [0, 1, 2].map(k => (a[k] + b[k] + c[k]) / 3), n = nor([0, 1, 2].map(k => na[k] + nb[k] + nc[k]));
        const [base, fz] = p.zona(o, n, w), pa = pat ? ss(0.25, 0.62, +(pat[i / 3] || 0) / 7) : 0, vr = 0.95 + az() * 0.1, canas = p.v ? p.v * (id === 'h' ? 0.75 * (1 - ss(0.25 * h, 0.75 * h, Math.hypot(o[0] * 0.8, o[1] - m.boca[1], o[2] - m.boca[2]))) + 0.18 : 0.15) : 0, col = revuelve(tinte(o, revuelve(base, C.t, pa * fz)), [0.86, 0.85, 0.83], canas).map(x => x * vr); // al viejito se le pinta de blanco el hocico
        // el plumón: triángulos que se levantan en un mechón, peinados como en su juego. En la carita, al ras
        const db = Math.hypot(o[0] * 0.75, o[1] - m.boca[1] - 0.03, o[2] - m.boca[2]), ojo = Math.hypot(Math.abs(o[0]) - m.ojo[0], o[1] - m.ojo[1], o[2] - m.ojo[2]) / m.er;
        let l = m.piel * mz(0.35, 0.8, az()) * (id === 'h' ? mz(0.1, 1, ss(0.2 * h, 0.55 * h, db)) * mz(0, 1, ss(1.15, 2, ojo)) : id === 't' ? 0.9 : 0.5); if (o[1] < 0.12 || id[0] === 'p' && n[2] > 0.5) l *= 0.2;
        if (l < 0.025 || az() < 0.25) { T.tri(a, b, c, col, na, nb, nc); continue; }
        let fl = id === 'h' ? [o[0], (o[1] - m.nariz[1]) * 0.9, (o[2] - m.nariz[2]) * 0.8 - 0.25] : [o[0] * 0.35, -1, o[2] * 0.2]; const d0 = fl[0] * n[0] + fl[1] * n[1] + fl[2] * n[2]; fl = nor(fl.map((x, k) => x - n[k] * d0)); const d = nor(n.map((x, k) => x + fl[k] * (F.rizo === 2 ? 0.45 : 0.9) + (az() - 0.5) * 0.3)), P = o.map((x, k) => x + d[k] * l);
        T.mecho(a, b, c, P, col, na, nb, nc, l);
      }
      if (id === 'h') {
        const top = [0, m.hc[1] + m.hy * 0.93, m.hc[2] + 0.06], cc = q => tinte(q, C.b);
        for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const o = [s * 0.66 * h, m.hc[1] + (-0.08 - i * 0.1) * h, m.hc[2] + 0.02 + i * 0.05 * h]; T.pico(o, [s, -0.35 - i * 0.25, 0.1], (0.15 + 0.2 * F.largo) * h, 0.075 * h, cc(o)); } // cachetes esponjados
        if (F.copete && !gn.ropa?.[2]) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU * (F.copete === 2 ? 1.6 : 1), r = F.copete === 2 ? 0.03 + i * 0.022 : 0.1 * az(), o = [Math.cos(a) * r, top[1] - 0.02, top[2] + Math.sin(a) * r], d = F.copete === 2 ? [Math.cos(a + 1.7) * 0.8, 0.9, Math.sin(a + 1.7) * 0.8] : [(az() - 0.5) * 1.3, 1.1, 0.35 + (az() - 0.5)]; T.pico(o, d, (0.2 + 0.16 * F.largo + az() * 0.08) * h, 0.065 * h, cc([0, top[1] + 0.2, top[2]]).map(x => x * (0.94 + az() * 0.14))); }
      }
      const o = id === 'h' ? piso : id === 't' ? [0, 0, 0] : id[0] === 'b' ? [m.homb[0] * +id.slice(1), m.homb[1], m.homb[2]] : [m.cad[0] * +id.slice(1), 0.16, m.cad[2]]; de[id] = { g: T.hecho(o), o };
    }
    // orejas de pétalo: una hoja con su grueso, rosita por dentro y con pelo por fuera
    for (const s of [-1, 1]) {
      const O = K.oreja(F, m, p.pal, A.dado(p.sem ^ (s > 0 ? 31 : 57)), s), T = taller(), N = O.NU + 1, fur = C.q && s > 0 ? C.q : C.b, at = (i, k) => { const q = [0, 1, 2].map(j => O.pos[i * 3 + j]), n = [0, 1, 2].map(j => O.nor[i * 3 + j]); return [q.map((x, j) => x + n[j] * k), n]; };
      const tinta = v => { let c = F.puntas === 3 ? revuelve(fur, C.osc, ss(0.35, 0.8, v)) : F.patron !== 4 ? revuelve(fur, C.t, ss(0.7, 1, v) * 0.55) : fur; return leg ? revuelve(c, arco(v * 0.55 + 0.5), 0.85) : c; };
      for (let i = 0; i < O.idx.length; i += 3) {
        const t = [O.idx[i], O.idx[i + 1], O.idx[i + 2]], v = (O.uv[t[0] * 2 + 1] + O.uv[t[1] * 2 + 1] + O.uv[t[2] * 2 + 1]) / 3, u = Math.abs(O.uv[t[0] * 2] + O.uv[t[1] * 2] + O.uv[t[2] * 2]) / 3, [a, b, c] = t.map(x => at(x, 0.014)), [d, e, g] = t.map(x => at(x, -0.03)), neg = n => n.map(x => -x), cf = tinta(v).map(x => x * (0.94 + az() * 0.12));
        T.tri(a[0], b[0], c[0], u > 0.62 ? revuelve(C.oreja, C.claro, 0.35) : revuelve(C.oreja, C.osc, 0.1 * (1 - v)), a[1], b[1], c[1]);
        const l = m.piel * 0.4, P = [0, 1, 2].map(j => (d[0][j] + e[0][j] + g[0][j]) / 3 - (d[1][j] + e[1][j] + g[1][j]) / 3 * l + (j === 1 ? l * 0.5 : 0)), n3 = neg(d[1]); T.tri(e[0], d[0], P, cf, neg(e[1]), n3, n3); T.tri(d[0], g[0], P, cf, n3, neg(g[1]), n3); T.tri(g[0], e[0], P, cf, neg(g[1]), neg(e[1]), n3);
      }
      for (let j = 0; j < O.NV; j++) for (const [i, z] of [[0, 1], [O.NU, -1]]) { // la orillita, con sus pelitos
        const a = j * N + i, b = a + N, [p1, n1] = at(a, 0.014), [p2] = at(b, 0.014), [q1] = at(a, -0.03), [q2] = at(b, -0.03), k = nor([0, 1, 2].map(x => p1[x] - at(a + z, 0)[0][x])), c = revuelve(tinta(j / O.NV), C.claro, 0.18), E = [0, 1, 2].map(x => (p1[x] + p2[x] + q1[x] + q2[x]) / 4 + k[x] * m.piel * 0.24), cara = (x, y) => z > 0 ? T.tri(x, y, E, c, k, k, k) : T.tri(y, x, E, c, k, k, k); cara(p1, q1); cara(q1, q2); cara(q2, p2); cara(p2, p1);
      }
      de['o' + s] = { g: T.hecho(), O };
    }
    // la cola: tallito y su diente de león
    { const k = F.cola, R0 = mz(0.3, 0.44, F.colaT) * (k === 2 ? 0.74 : 1), blanco = K.ok([0.93, 0.018, 85]), pinta = F.patron === 4 ? K.ok(K.mezcla(p.pal.b, [0.97, 0.01, 85], 0.6)) : K.ok(K.mezcla(p.pal.t, [0.97, 0.01, 85], 0.62)), T = taller(), B = taller(), fin = k === 2 ? [[0.72, 1.2, -0.1], [1.12, 0.66, 0]] : [[0.96, 0.98, -0.02]];
      const cu = (t, e) => [0, 1, 2].map(i => 3 * (1 - t) ** 2 * t * [0.42, -0.12, -0.22][i] + 3 * (1 - t) * t * t * [e[0] + 0.12, e[1] * 0.35, -0.2][i] + t ** 3 * e[i]);
      for (const e of fin) {
        const S = 9, L = 5, aro = i => { const t = i / S, o = cu(t, e), q = cu(Math.min(1, t + 0.03), e), d = nor(q.map((x, j) => x - cu(Math.max(0, t - 0.03), e)[j])), u = nor([d[1], -d[0], 0]), w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]], r = mz(0.11, 0.05, t) * mz(0.8, 1.2, F.largo); return Array.from({ length: L }, (_, z) => { const a = z / L * TAU, n = [0, 1, 2].map(j => u[j] * Math.cos(a) + w[j] * Math.sin(a)); return [o.map((x, j) => x + n[j] * r), n]; }); };
        for (let i = 0; i < S; i++) { const a = aro(i), b = aro(i + 1), c = (leg ? arco(i / S + 0.2) : C.b); for (let z = 0; z < L; z++) { const y = (z + 1) % L, v = 0.92 + 0.16 * az(), cc = c.map(x => x * v); T.tri(a[z][0], b[z][0], a[y][0], cc, a[z][1], b[z][1], a[y][1], 0.022); T.tri(a[y][0], b[z][0], b[y][0], cc, a[y][1], b[z][1], b[y][1], 0.022); } }
        const borla = k === 1, n = borla ? 90 : k === 2 ? 60 : 84, eje = nor([e[0] * 0.7, e[1], 0.2]);
        for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + 0.5) / n, a = i * 2.39996, r = Math.sqrt(1 - y * y), d = [r * Math.cos(a), y, r * Math.sin(a)]; if (k === 3 && d[0] * eje[0] + d[1] * eje[1] + d[2] * eje[2] < -0.12) continue;
          B.pico(e.map((x, j) => x + d[j] * R0 * (borla ? 0.35 : 0.5)), d, R0 * (borla ? 0.5 + az() * 0.2 : 0.42 + az() * 0.06), R0 * (borla ? 0.21 : 0.24), leg ? revuelve(arco(a / TAU + y * 0.3), blanco, 0.3) : revuelve(blanco, pinta, borla ? 0.35 + az() * 0.65 : az() * 0.6)); }
        if (!borla) for (let i = 0; i < 26; i++) { // semillitas que se asoman, con su paraguas
          const y = 1 - 2 * (i + 0.5) / 26, a = i * 2.39996 + 1, r = Math.sqrt(1 - y * y), d = [r * Math.cos(a), y, r * Math.sin(a)], F2 = e.map((x, j) => x + d[j] * R0 * 0.96); if (k === 3 && d[0] * eje[0] + d[1] * eje[1] + d[2] * eje[2] < 0) continue;
          for (let z = 0; z < 4; z++) { const g = z / 4 * TAU + i, u = nor(Math.abs(d[1]) < 0.9 ? [d[2], 0, -d[0]] : [0, d[2], -d[1]]), w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]], pt = h => F2.map((x, j) => x + (u[j] * Math.cos(h) + w[j] * Math.sin(h)) * R0 * 0.2 + d[j] * R0 * 0.13); B.tri(F2, pt(g), pt(g + 0.8), revuelve(blanco, pinta, 0.5 * (z % 2)), d, d, d, 0); }
        }
      }
      de.c = { g: T.hecho(), b: B.redonda(fin), o: [m.bx * 0.3, 0.42, -m.bz * 0.82] };
    }
    R = { p, de, piso }; hechos.set(clave, R); if (hechos.size > 6) { const [k0, x] = hechos.entries().next().value; hechos.delete(k0); } return R;
  }

  // --- El muñeco. k: herramientas de criatura.js ---
  const TINTA = new Map(), orilla = c => { const k = c.map(x => x.toFixed(2)).join(); if (!TINTA.has(k)) TINTA.set(k, new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { uC: { value: new THREE.Color().setRGB(...c.map(x => x * 0.3)) } }, vertexShader: 'void main(){ vec4 p = modelViewMatrix*vec4(position, 1.0); p.xyz += normalize(p.xyz)*0.24*length(modelViewMatrix[1].xyz); gl_Position = projectionMatrix*p; }', fragmentShader: 'uniform vec3 uC; void main(){ gl_FragColor = vec4(uC, 1.0);\n#include <colorspace_fragment>\n}' })); const m = TINTA.get(k); m.userData.borde = true; return m; };
  let G0 = null; const geos = () => G0 ??= { bola: new THREE.SphereGeometry(1, 8, 6), ico: new THREE.IcosahedronGeometry(1, 1) };
  function cuerpo(gn, { part, toon }) {
    const { p, de, piso } = molde(gn), { m, F, C, frente } = p, h = m.hs, q = geos(), inner = new THREE.Group(), testa = new THREE.Group(), piezas = { ojos: [], brazos: [], orejas: [], alas: [], antenas: [], cola: null, nino: [], adulto: [], crecen: [], testa, edad: 'suya' };
    testa.position.y = m.cuello; inner.add(testa); const tela = () => { const x = toon('#ffffff'); x.vertexColors = true; return x; }, linea = orilla(C.b), mat = 'peluche';
    const pon = (par, [g, forro], o) => { const x = new THREE.Mesh(g, tela()); x.position.set(...o); par.add(x); Brillos.hacerDe(x, mat); if (forro) x.add(new THREE.Mesh(forro, linea)); x.userData.vilano = 1; return x; }, doble = x => { x.material.side = THREE.DoubleSide; return x; }, cero = [0, 0, 0];
    piezas.piel = pon(testa, de.h.g, cero); pon(inner, de.t.g, cero);
    for (const s of [-1, 1]) {
      const b = new THREE.Group(); b.position.set(...de['b' + s].o); inner.add(b); pon(b, de['b' + s].g, cero); piezas.brazos.push({ g: b, base: 0, ph: s });
      const pie = new THREE.Group(), o = de['p' + s].o; pie.position.set(...o); inner.add(pie); pon(pie, de['p' + s].g, cero);
      const [px, py] = m.pie, cojin = (x, y, a, c) => { const z = frente(px + x, py + y); part(pie, q.bola, toon('#e98f92'), { p: [(px + x) * s - o[0], py + y - o[1], z[2] + 0.02 - o[2]], s: [a, c, 0.035], o: 0 }); }; cojin(0, -0.045, 0.085, 0.066); for (const [x, y] of [[-0.1, 0.055], [-0.036, 0.112], [0.036, 0.112], [0.1, 0.055]]) cojin(x, y, 0.034, 0.04); // huellitas
      const O = de['o' + s].O, lado = new THREE.Group(), g = new THREE.Group(); lado.position.set(O.base[0] * s, O.base[1] - m.cuello, O.base[2]); lado.scale.x = s; g.rotation.set(O.adelante, 0, -O.afuera); lado.add(g); testa.add(lado); doble(pon(g, de['o' + s].g, cero)); piezas.orejas.push({ m: g, base: g.rotation.z, ph: 1 });
      const ojo = new THREE.Group(), n = m.ojoN, iris = gen('ojo').c, c1 = F.rareza === 5 ? '#a9bfe0' : iris[F.ojo], c2 = F.rareza === 2 || F.rareza === 6 ? iris[(F.ojo + 3) % 6] : c1; ojo.position.set(m.ojo[0] * s, m.ojo[1] - m.cuello, m.ojo[2]); ojo.rotation.set(-Math.asin(n[1]), Math.atan2(n[0] * s, n[2]), 0, 'YXZ'); testa.add(ojo);
      Facciones.ojo(part, ojo, { iris: s > 0 ? c1 : c2, mirada: 'redonda', pupila: F.rareza === 4 ? 'vflor' : F.rareza === 6 ? 'vestrella' : 'vredonda' }, { rx: m.er * 1.04, ry: m.er * 1.04, rz: m.er * 0.86, blanco: false, lado: s, piel: gn.c1 }); ojo.userData.r = m.er; piezas.ojos.push(ojo);
    }
    part(testa, q.bola, toon(gen('nariz').c[F.nariz]), { p: [0, m.nariz[1] - m.cuello, m.nariz[2] + 0.02], s: [0.066 * h, 0.052 * h, 0.045 * h], o: 0 });
    const mg = new THREE.Group(); mg.position.set(0, m.boca[1] - m.cuello - 0.01, m.boca[2] + 0.035); mg.scale.setScalar(0.72 * h); testa.add(mg); piezas.boca = Facciones.boca(part, mg, 'gato', toon); piezas.labios = mg;
    const cola = new THREE.Group(); cola.position.set(...de.c.o); inner.add(cola); doble(pon(cola, de.c.g, cero)); { const x = new THREE.Mesh(de.c.b, tela()); x.material.flatShading = false; doble(x); cola.add(x); } piezas.cola = cola;
    if (gn.ropa) vestir(testa, gn.ropa, p, part, toon, q);
    inner.scale.setScalar(Math.min(1.5 / (m.hc[1] + m.hy), 1)); piezas.escala = 1;
    return { inner, piezas, col: { piel: gn.c1, panza: gn.c3, acento: gn.c2 }, cabeza: { cy: m.hc[1], W: m.hx, H: m.hy, D: m.hz + 0.1 } };
  }
  // lo que traía puesto: lentes y gorrito
  const FORMA = [a => { const x = Math.sin(a), y = Math.cos(a); return 0.98 - 0.3 * y * (y > 0 ? Math.exp(-x * x * 7) * 1.5 : 0) + (y < 0 ? 0.24 * Math.exp(-x * x * 9) : 0) - (y < 0 ? 0.12 * Math.abs(x) : 0); }, a => { const q = Math.abs(((a / 1.25664) % 1 + 1.5) % 1 - 0.5) * 2; return mz(1.18, 0.66, q); }, a => 0.74 + 0.31 * Math.abs(Math.cos(a * 2.5)) ** 0.75, () => 0.97];
  function vestir(testa, [l, lc, g, gc], { m }, part, toon, q) {
    const h = m.hs, y0 = m.cuello;
    if (l) { const f = FORMA[l - 1] || FORMA[3], c = (TELA[lc] || TELA[0])[0], x0 = m.ojo[0] * 1.05, R = Math.min(m.er * 1.2, x0 * 0.92), z = m.ojo[2] + m.er * 0.98, N = l === 2 ? 20 : 22;
      for (const s of [-1, 1]) { const o = new THREE.Group(); o.position.set(x0 * s, m.ojo[1] - y0, z); o.rotation.y = s * 0.3; testa.add(o); const pts = Array.from({ length: N }, (_, i) => { const a = i / N * TAU; return new THREE.Vector3(Math.sin(a) * f(a) * R, Math.cos(a) * f(a) * R, 0); }); part(o, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.2), N * 2, 0.03 * h, 5, true), toon(c), { o: 0 }); part(o, new THREE.ShapeGeometry(new THREE.Shape(pts.map(v => new THREE.Vector2(v.x, v.y)))), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.4, depthWrite: false, side: THREE.DoubleSide }), { o: 0 }).renderOrder = 3; }
      part(testa, q.bola, toon(c), { p: [0, m.ojo[1] - y0 + 0.02, z + 0.04], s: [Math.max(0.04, x0 - R * 0.95), 0.025 * h, 0.03 * h], o: 0 }); }
    if (g) { const e = g - 1, [c1, c2] = e === 2 ? ['#e03345', '#4c8f3a'] : TELA[gc] || TELA[0], y = m.ojo[1] + m.er * 0.98 - y0, W = m.hx * 0.93 + m.piel * 0.45, D = m.hz * 0.98 + m.piel * 0.45, z = m.hc[2] - 0.04, H = (m.hc[1] + m.hy - y0 - y) * 1.32 + 0.1, gorro = new THREE.Group(); gorro.position.set(0, y, z); gorro.rotation.x = -0.14; testa.add(gorro); const T = e === 3
        ? new THREE.LatheGeometry([[1, 0], [0.93, 0.35], [0.72, 0.68], [0.48, 0.95], [0.3, 1.25], [0.14, 1.6], [0, 1.85]].map(v => new THREE.Vector2(...v)), 12) : new THREE.LatheGeometry([[1, 0], [0.98, 0.3], [0.86, 0.6], [0.6, 0.86], [0.28, 0.98], [0, 1]].map(v => new THREE.Vector2(...v)), 12);
      if (e === 3) { const P = T.attributes.position; for (let i = 0; i < P.count; i++) { const v = Math.max(0, P.getY(i) - 0.7); P.setX(i, P.getX(i) + v * v * 0.75); P.setY(i, P.getY(i) - v * v * 0.5); } T.computeVertexNormals(); }
      const pieza = (geo, c, x) => { const o = part(gorro, geo, toon(c), x); Brillos.hacerDe(o, 'peluche'); return o; }; pieza(T, c1, { s: [W, H, D], o: 0.03 }); const banda = new THREE.TorusGeometry(1, 0.13, 6, 14); pieza(banda, e === 2 ? '#f7d9d2' : c2, { s: [W * 1.0, D * 1.0, 0.75], r: [Math.PI / 2, 0, 0], p: [0, 0.05, 0], o: 0.03 });
      if (e === 1) for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; part(gorro, q.ico, toon(c2), { p: [Math.sin(a) * W * 0.95, H * 0.42 + (i % 2) * 0.09, Math.cos(a) * D * 0.95], s: [0.06, 0.06, 0.03], r: [0, a, 0], o: 0 }); }
      if (e === 2) for (let i = 0; i < 12; i++) { const a = i * 2.4, v = 0.3 + (i % 3) * 0.2, r = v > 0.6 ? 0.78 : 0.95; part(gorro, q.ico, toon('#ffe59e'), { p: [Math.sin(a) * W * r, H * v, Math.cos(a) * D * r], s: [0.024, 0.04, 0.024], o: 0 }); }
      pieza(q.ico, e === 2 ? '#4c8f3a' : c2, { p: e === 3 ? [W * 0.95, H * 1.22, 0] : [0, H + 0.06 * h, 0], s: Array(3).fill([0.17, 0.15, 0.09, 0.105][e] * h), o: 0.03 }); }
  }

  // --- Los datos con los que viaja: lo que MoNo necesita saber de él ---
  function genes(adn, p = 45, ropa = null, pat = null) {
    const G = A.leer(adn); if (!G) return null; const F = A.fenotipo(G), C = K.paleta(F).lin, e = etapa(p);
    return { forma: 'vilano', adn: A.codigo(G), ed: [e.g, e.v], ...(ropa ? { ropa } : {}), ...(pat ? { pat } : {}), c1: hex(C.b), c2: hex(C.t), c3: hex(C.claro), ojos: 2, tamOjo: 1, sepOjo: 1, estiloOjo: 'big', orejas: 'none', cuernos: 'none', cola: 'ball', brazos: true, pies: true, antena: 'none', manchas: 'none', mejillas: false, alas: 'none', raro: null, m1: 'peluche', m2: 'peluche', m3: 'peluche' };
  }
  const nombre = gn => { const G = A.leer(gn?.adn || ''); return G ? A.nombre(G) : 'Vilano'; }, fenotipo = gn => A.fenotipo(A.leer(gn.adn));

  // --- Su voz, la misma de su juego: sierra y seno por tres resonancias, con consonantes, y sabe decir su nombre ---
  const VO = { a: [820, 1300, 2700], e: [500, 1850, 2550], i: [310, 2350, 3000], o: [480, 920, 2500], u: [330, 720, 2300] }, voces = new Map();
  function afina(gn) {
    const k = gn.adn + gn.ed; if (voces.has(k)) return voces.get(k); const G = A.leer(gn.adn), F = A.fenotipo(G), r = A.dado(A.semilla(G) ^ 808), [g, v] = gn.ed || [1, 0], z = {}, c = 1 - g;
    z.f = 2 ** mz(9.78, 8.62, cl(F.cuerpo * 0.4 + F.cabeza * 0.25 + r() * 0.35)); z.tr = mz(1.8, 1.24, cl(F.cabeza * 0.6 + r() * 0.4)); z.vib = 4.2 + r() * 4.5; z.aire = 0.03 + r() * r() * 0.42; z.dulce = 0.22 + r() * 0.5; z.canta = r(); z.prisa = mz(1.18, 0.84, F.inquieto) * (0.94 + r() * 0.12);
    z.f *= 1.42 ** c * (1 - 0.17 * v); z.tr *= 1.2 ** c * (1 - 0.05 * v); z.prisa *= (1 - 0.1 * c) * (1 + 0.3 * v); z.gallo = g > 0.5 && g < 1 ? 0.42 : 0; z.prisma = F.rareza === 6; z.temblor = 1 + 1.9 * v; z.aire += 0.12 * v; z.nom = [...A.nombre(G).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').matchAll(/([bcdfghjklmnpqrstvwxyz]*)([aeiou])(?:[ns](?![aeiou]))?/g)].map(m => [m[1], m[2]]); voces.set(k, z); return z;
  }
  function silaba(c, T, voz, t, { v = 'a', on: cons = '', f0 = 1, f1 = 1, d = 0.16, vol = 0.2 }) {
    const az = x => 1 + (Math.random() * 2 - 1) * x, S = T.vil ??= (() => { const g = c.createGain(); g.gain.value = 2.1; g.connect(T.junta); return g; })(), nodo = v0 => { const g = c.createGain(); if (v0 !== undefined) g.gain.value = v0; return g; };
    const sopla = (t, d, v, tipo, f0, f1, q = 1, a = 0.01) => { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = nodo(); s.buffer = T.n; f.type = tipo; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d + a); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); s.connect(f).connect(g).connect(S); s.start(t, Math.random() * 0.7); s.stop(t + d + a + 0.05); };
    const tono = (t, f, d, v) => { const o = c.createOscillator(), g = nodo(); o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(S); o.start(t); o.stop(t + d + 0.05); };
    if (voz.prisma) { tono(t + 0.02, voz.f * f0 * 2, d + 0.35, vol * 0.13); tono(t + 0.06, voz.f * f0 * 3, d + 0.5, vol * 0.07); }
    d *= az(0.14) * voz.prisa; vol *= az(0.12); const F = voz.f * az(0.03), tr = voz.tr * az(0.035), g = nodo(), nas = /[mnñ]/.test(cons), liq = /[lry]/.test(cons), exp = /[ptkbdg]/.test(cons), a = nas || liq ? 0.045 : 0.014;
    if (/[sfch]/.test(cons)) sopla(t, 0.05, vol * 0.22, 'highpass', cons === 'f' ? 3000 : 5200, 5600); if (exp) sopla(t, 0.018, vol * 0.5, 'bandpass', /[bd]/.test(cons) ? 900 : 2600, 1500, 1.2, 0.002);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + a); g.gain.setValueAtTime(vol, t + Math.max(a, d * 0.55)); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.07); g.connect(S);
    const o = c.createOscillator(), s = c.createOscillator(), vb = c.createOscillator(), vg = nodo(F * 0.016 * az(0.5) * voz.temblor); o.type = 'sawtooth'; vb.frequency.value = voz.vib * az(0.12); vb.connect(vg);
    for (const x of [o, s]) { x.frequency.setValueAtTime(F * f0 * (exp ? 0.9 : 1), t); x.frequency.linearRampToValueAtTime(F * (f0 * 0.45 + f1 * 0.55) * 1.05, t + d * 0.45); x.frequency.linearRampToValueAtTime(F * f1, t + d + 0.05); vg.connect(x.frequency); }
    if (Math.random() < voz.gallo) { const q = 1.55 + Math.random() * 0.35; for (const x of [o, s]) { x.frequency.setValueAtTime(F * f1 * q, t + d * 0.42); x.frequency.setValueAtTime(F * f1 * 0.93, t + d * 0.72); } } // al joven se le va un gallo
    VO[v].forEach((h, i) => { const b = c.createBiquadFilter(), ff = Math.min(9000, h * tr); b.type = 'bandpass'; b.Q.value = [5, 8, 9][i]; b.frequency.setValueAtTime(nas ? ff * 0.55 : liq ? ff * 0.72 : ff, t); b.frequency.linearRampToValueAtTime(ff, t + a + 0.03); o.connect(b).connect(nodo([1.25, 0.7, 0.3][i])).connect(g); });
    s.connect(nodo(voz.dulce)).connect(g); { const q = c.createBufferSource(), b = c.createBiquadFilter(); q.buffer = T.n; q.loop = true; b.type = 'bandpass'; b.Q.value = 2.2; b.frequency.value = Math.min(8000, VO[v][1] * tr); q.connect(b).connect(nodo(voz.aire * 1.6)).connect(g); q.start(t, Math.random()); q.stop(t + d + 0.1); }
    for (const x of [o, s, vb]) { x.start(t); x.stop(t + d + 0.1); } o.onended = () => setTimeout(() => g.disconnect(), 60);
  }
  // qué dice según cómo se siente. Cada renglón: [cuándo, sílaba]
  function frase(z, emo) {
    const R = Math.random, az = x => 1 + (R() * 2 - 1) * x, L = []; let x = 0; const pon = (s, sig) => { L.push([x, s]); x += sig * z.prisa; };
    const nom = (alto = 1, largo = 0.25) => { let s = z.nom; const k = R() * 6 | 0, mel = z.canta < 0.33 ? [1, 1.19, 1.33, 1.5] : z.canta < 0.66 ? [1.12, 1, 1.26, 1.12] : [1, 1.26, 1.12, 1.5]; if (k === 4) s = [...s, s.at(-1)]; if (k === 5) s = [s[0], ...s]; s.forEach(([on, v], i) => { const u = i === s.length - 1, p = mel[i % 4] * alto; pon({ v, on, f0: p, f1: p * (u ? k === 1 ? 1.42 : k === 3 ? 0.8 : 1.2 : 1.06), d: u ? k === 2 ? 0.46 : largo : 0.13 }, 0.185 * az(0.12)); }); };
    const arrullo = (alto = 1, vol = 0.13, n = 1 + (R() * 3 | 0)) => { for (let i = 0; i < n; i++) { const v = R() < 0.45 ? z.nom[R() * z.nom.length | 0][1] : 'uoua'[R() * 4 | 0], b = az(0.14) * alto; pon({ v, on: R() < 0.6 ? 'm' : R() < 0.5 ? 'l' : '', f0: 0.88 * b, f1: (R() < 0.65 ? 1.16 : 0.86) * b, d: 0.1 + R() * 0.16, vol }, 0.17 + R() * 0.09); } }, S = (v, on, f0, f1, d, vol, sig) => pon({ v, on, f0, f1, d, vol }, sig ?? d + 0.05);
    const hace = { feliz: () => nom(), euforia: () => { nom(1.15); S('i', '', 1.5, 1.9, 0.22, 0.2); }, mimo: () => arrullo(1), curioso: () => { S('u', 'm', 0.95, 1, 0.09, 0.13, 0.15); S('i', '', 1.05, 1.6, 0.15, 0.13); }, risa: () => { const n = 3 + R() * 4 | 0, v = 'iiea'[R() * 4 | 0], b = az(0.1); for (let i = 0; i < n; i++) S(v, 'h', (1.35 - i * 0.05 + R() * 0.12) * b, (1.15 - i * 0.04) * b, 0.05, 0.16, 0.115); },
      sorpresa: () => S('a', '', 0.9, 1.5, 0.3, 0.16), susto: () => { S('i', '', 1.7, 2, 0.12, 0.18); S('i', '', 1.8, 1.5, 0.2, 0.18); }, comer: () => { for (let i = 0; i < 3; i++) S('a', 'm', 0.9 + i * 0.06, 1, 0.08, 0.15, 0.17); S('u', 'm', 1.1, 1.3, 0.25, 0.15); }, hambre: () => { S('u', 'm', 0.8, 0.75, 0.25, 0.12); S('a', 'm', 1.1, 1, 0.3, 0.15); }, triste: () => { S('i', '', 1.3, 1, 0.35, 0.13, 0.45); S('u', 'm', 1, 0.7, 0.5, 0.12); }, decepcion: () => { S('u', 'm', 1.1, 1, 0.1, 0.15, 0.2); S('u', 'm', 0.9, 0.72, 0.3, 0.15); }, dolor: () => S('a', '', 1.6, 1, 0.2, 0.18),
      enojo: () => { S('u', 'm', 0.8, 0.74, 0.22, 0.2, 0.26); S('e', 'b', 0.95, 0.7, 0.3, 0.2); }, osh: () => { S('e', 'b', 1.02, 0.72, 0.2, 0.17, 0.3); S('e', '', 0.85, 0.62, 0.3, 0.15); }, malo: () => { S('u', 'm', 0.8, 0.7, 0.3, 0.1, 0.36); S('u', '', 0.7, 0.6, 0.35, 0.09); }, rugido: () => { S('a', 'r', 0.75, 1.1, 0.5, 0.26); S('u', '', 1.2, 1.6, 0.12, 0.14); }, sueno: () => { S('a', '', 0.85, 1.15, 0.5, 0.13, 0.55); S('u', 'm', 0.8, 0.6, 0.4, 0.1); }, dormido: () => arrullo(0.6, 0.05, 1), suspiro: () => S('a', 'h', 1, 0.65, 0.5, 0.09), ohoh: () => { S('o', '', 1.1, 1.05, 0.14, 0.17, 0.24); S('o', '', 0.85, 0.78, 0.26, 0.16); }, ja: () => { S('a', 'h', 1, 1.3, 0.2, 0.22, 0.26); S('a', 'h', 0.9, 0.7, 0.2, 0.18); }, fiu: () => { S('i', 'f', 1.3, 0.8, 0.4, 0.12); }, serio: () => nom(0.78, 0.4), grave: () => nom(0.8, 0.35), honor: () => nom(0.74, 0.55) };
    (hace[emo] || hace.feliz)(); const u = L.at(-1); return [L, u ? u[0] + u[1].d + 0.1 : 0];
  }
  function voz(ctx, T, e, emo, fuerza = 1, espera = 0) { const z = afina(e.genes), [L, dura] = frase(z, emo), t0 = ctx.currentTime + espera + 0.02; for (const [x, s] of L) silaba(ctx, T, z, t0 + x, { ...s, vol: (s.vol ?? 0.2) * fuerza }); return dura; }

  return { es, genes, cuerpo, peinar, nombre, fenotipo, etapa, voz, leer: A.leer, codigo: A.codigo, semilla: gn => A.semilla(A.leer(gn.adn)), G: A.G };
})();
