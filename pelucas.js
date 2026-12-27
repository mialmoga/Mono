// Pelucas: dos cortas, dos largas y los tubos de castigo. Cada tono de pelo va fundido en una sola malla, para que no pesen.
window.Pelucas = (() => {
  const PI = Math.PI, BOLA = new THREE.SphereGeometry(1, 9, 7), CASCO = new THREE.SphereGeometry(1, 14, 6, 0, PI * 2, 0, PI * 0.56), CUADRO = [CASCO, BOLA].map(o => { const g = o.clone(), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z), m = r > 0.001 ? r / (x ** 6 + z ** 6) ** (1 / 6) : 1; p.setXYZ(i, x * m, Math.sign(y) * Math.abs(y) ** 0.7, z * m); } g.computeVertexNormals(); return g; }), // para las cabezas de cubo
    TUBO = new THREE.CylinderGeometry(1, 1, 1, 10);
  const linea = new THREE.MeshBasicMaterial({ color: 0x1d1420, side: THREE.BackSide }), J = new THREE.Object3D();
  const grupo = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const vive = (m, f) => { m.frustumCulled = false; m.onBeforeRender = () => f(Brillos.uT.value); };
  // lista de piezas: [x, y, z, ancho, alto, fondo, giro x, giro y, giro z, forma]
  function fundir(l, extra) {
    const P = [], N = [], I = [], v = new THREE.Vector3(), n = new THREE.Matrix3(); let van = 0;
    for (const [x, y, z, a, b, c, rx = 0, ry = 0, rz = 0, geo = BOLA] of l) {
      J.position.set(x, y, z); J.rotation.set(rx, ry, rz); J.scale.set(a + extra, b + extra, c + extra); J.updateMatrix(); n.getNormalMatrix(J.matrix); const p = geo.attributes.position, q = geo.attributes.normal;
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(J.matrix); P.push(v.x, v.y, v.z); v.fromBufferAttribute(q, i).applyMatrix3(n).normalize(); N.push(v.x, v.y, v.z); }
      for (const i of geo.index.array) I.push(i + van); van += p.count;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
  }
  const pelo = (par, mat, l, o = 0.028) => { const m = new THREE.Mesh(fundir(l, 0), mat); par.add(m); if (o) par.add(new THREE.Mesh(fundir(l, o), linea)); return m; };
  // un mechón: bolitas encadenadas que siguen un camino y se adelgazan en la punta
  const mechon = (n, f) => Array.from({ length: n }, (_, i) => f(i / (n - 1), i));

  // Medidas de la cabeza. La raya del pelo queda siempre arriba de los ojos, para no taparlos
  function medir({ f, top, k, ojos, testa }) {
    const alto = Math.max(f.cy, ...ojos.map(o => o.position.y + o.userData.r * 1.12 + (testa ? testa.position.y : 0)));
    const raya = Math.min(top - f.H * 0.16, Math.max(f.cy + f.H * 0.34, alto + 0.02)), b = f.box ? 1 : Math.sqrt(Math.max(0.2, 1 - ((raya - f.cy) / f.H) ** 2));
    return { raya, w: f.W * b + 0.08, d: f.D * b + (f.box ? 0.11 : 0.08), geo: f.box ? CUADRO : [CASCO, BOLA], h: top - raya + 0.1, top, k, f, nuca: f.cy - f.H * 0.25 };
  }
  const gorro = (M, sube = 0) => [0, M.raya, -0.03, M.w, M.h + sube, M.d, 0, 0, 0, M.geo[0]];
  // el pelo de atrás, que baja hasta donde se le diga
  const atras = (M, y, ancho = 1) => [0, (M.raya + y) / 2, -M.f.D * (M.f.box ? 0.72 : 0.62), Math.max(M.w, M.f.W * 0.96) * ancho, (M.raya - y) / 2 + M.h * 0.45, M.f.D * 0.52, 0, 0, 0, M.geo[1]];

  const HACER = {
    // corta: el copete del galán, tieso de tanta brillantina
    copete({ g, toon, M }) {
      const { w, d, h, raya, k } = M, L = [], C = [];
      L.push(gorro(M)); for (const s of [-1, 1]) L.push([s * w * 0.97, raya - 0.05, d * 0.12, 0.06, 0.2 * k, 0.12 * k]); // patillas
      pelo(g, toon('#2c2350'), L);
      const q = grupo(g, 0, raya + h * 0.72, d * 0.42), O = [];
      for (let i = 0; i < 5; i++) { const a = i / 4, x = (a - 0.42) * w * 1.35, y = Math.sin(a * PI * 0.85 + 0.35) * 0.24 * k; (i % 2 ? C : O).push([x, y, 0.1 * k + Math.sin(a * PI) * 0.13 * k, 0.21 * k, 0.24 * k, 0.32 * k, -0.35, 0, -0.45 + a * 0.75]); }
      O.push([-w * 0.42, -0.02, 0.36 * k, 0.1 * k, 0.1 * k, 0.09 * k], [-w * 0.52, -0.13 * k, 0.4 * k, 0.055 * k, 0.09 * k, 0.05 * k, 0, 0, 0.5]); // el rizo rebelde
      const m = pelo(q, toon('#2c2350'), O); pelo(q, toon('#5f4fa8'), C);
      vive(m, t => { q.rotation.x = Math.sin(t * 2.1) * 0.025 + Math.max(0, Math.sin(t * 0.9)) ** 12 * Math.sin(t * 22) * 0.06; });
    },
    // corta: bob a la francesa, con su broche
    bob({ g, toon, M }) {
      const { w, d, h, raya, k, f } = M, A = [gorro(M, 0.05 * k), atras(M, M.nuca + 0.08, 1.06)], B = [], fin = M.nuca + 0.1;
      for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.27; (i % 2 ? B : A).push([Math.sin(a) * w * 0.99, raya + 0.06 * k, Math.cos(a) * d * 0.99, w * 0.17, 0.13 * k, 0.07, 0.1, a, 0]); }
      for (const s of [-1, 1]) { const x = Math.max(w, f.W) + 0.02; const m = (raya + fin) / 2 + 0.08 * k; A.push([s * (x - 0.05), m, -0.02, 0.2 * k, (raya - fin) / 2 + 0.24 * k, f.D * 0.6], [s * (x - 0.02), m - 0.05, f.D * 0.42, 0.13 * k, (raya - fin) / 2 + 0.14 * k, f.D * 0.24]); B.push([s * (x + 0.03), m - 0.02, f.D * 0.26, 0.14 * k, (raya - fin) / 2 + 0.12 * k, f.D * 0.14], [s * (x - 0.09), fin + 0.0, f.D * 0.46, 0.13 * k, 0.07 * k, 0.12, 0, 0, s * 0.35]); }
      pelo(g, toon('#c3224e'), A); pelo(g, toon('#ec4d74'), B);
      pelo(g, toon('#ffcc22'), [[w * 0.72, raya + 0.17 * k, d * 0.62, 0.13 * k, 0.04, 0.04, 0, 0.8, 0.35]]); pelo(g, toon('#3df0c0'), [[w * 0.66, raya + 0.2 * k, d * 0.72, 0.05, 0.05, 0.05]], 0.015);
    },
    // larga: melena de telenovela. El ventilador va incluido
    melena({ g, toon, M }) {
      const { w, d, h, raya, k, f } = M, piso = Math.max(0.14, Math.min(raya - 1.15, f.cy - f.H * 0.95)), A = [gorro(M, 0.1 * k)], B = [];
      for (const s of [-1, 1]) { A.push([s * w * 0.42, raya + h * 0.8, d * 0.32, w * 0.5, 0.2 * k, d * 0.52, 0.2, 0, s * -0.45]); B.push([s * w * 0.6, raya + h * 0.46, d * 0.62, w * 0.36, 0.1 * k, 0.12, 0, s * 0.6, s * -0.85]); }
      pelo(g, toon('#e39a22'), A); pelo(g, toon('#ffd36a'), B); const larga = raya + 0.1 - piso, x0 = Math.max(w, f.W);
      const cae = grupo(g, 0, raya + 0.1, 0), T = [[0, -larga * 0.42, -f.D * 0.72, x0 * 1.02, larga * 0.55, f.D * 0.42, 0, 0, 0, M.geo[1]]]; for (let i = 0; i < 5; i++) T.push([(i - 2) * x0 * 0.42, -larga * 0.9 - (i % 2) * 0.07, -f.D * 0.8, x0 * 0.27, 0.2 * k, 0.15]);
      const m = pelo(cae, toon('#e39a22'), T); const lados = [-1, 1].map(s => {
        const q = grupo(g, s * x0 * 0.9, raya + 0.16, f.D * 0.05), onda = (x, z, r, l, fase) => mechon(6, a => [s * (x + Math.sin(a * 5.5 + fase) * 0.09 + a * 0.12), -a * larga * l, z + Math.cos(a * 5.5 + fase) * 0.04, r * (1 - a * a * 0.5), larga * 0.21, r * 0.8 * (1 - a * a * 0.45), 0, 0, s * (0.1 + Math.cos(a * 5.5 + fase) * 0.42)]);
        pelo(q, toon('#e39a22'), [...onda(0, -0.16, 0.25 * k, 0.95, 0), ...onda(-0.06, 0.16, 0.17 * k, 0.8, 0.5)]); pelo(q, toon('#ffd36a'), onda(0.07, 0.07, 0.12 * k, 0.86, 0.2)); return q;
      });
      vive(m, t => { const v = 0.5 + 0.5 * Math.sin(t * 0.8); cae.rotation.x = 0.06 + v * 0.13 + Math.sin(t * 3.1) * 0.025; lados.forEach((q, i) => { const s = i ? 1 : -1; q.rotation.z = s * (0.05 + v * 0.14 + Math.sin(t * 3.1 + i) * 0.035); q.rotation.x = 0.05 + v * 0.12; }); });
    },
    // larga: la peluca de la condesa. Trae hasta barquito
    condesa({ g, toon, M }) {
      const { w, d, h, raya, k, f } = M, A = [gorro(M, 0.05 * k), atras(M, M.nuca, 0.98)], B = [], y0 = raya + h * 0.8;
      const pisos = [[0.82, 0.17], [0.68, 0.45], [0.5, 0.7]]; for (const [r, y] of pisos) { A.push([0, y0 + y * k, -0.05, w * r * 0.95, 0.2 * k, d * r * 0.95]); for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2 + y; (i % 2 ? A : B).push([Math.sin(a) * w * r * 0.8, y0 + y * k, -0.05 + Math.cos(a) * d * r * 0.8, 0.14 * k, 0.12 * k, 0.14 * k]); } }
      pelo(g, toon('#f3ecfa'), A); const ap = pelo(g, toon('#cdb9ea'), B), cima = y0 + 0.86 * k, x0 = Math.max(w, f.W), larga = raya - (f.cy - f.H * 0.7);
      const rizos = [-1, 1].map(s => { const q = grupo(g, s * (x0 + 0.04), raya, f.D * 0.12), r = (z, desde) => mechon(7, (a, i) => [Math.sin(i * 1.9 + desde) * 0.035, -a * larga, z, 0.115 * k * (1 - a * 0.4), larga * 0.085, 0.115 * k * (1 - a * 0.4), 0, 0, s * 0.35]); pelo(q, toon('#f3ecfa'), r(-0.13 * k, 0)); pelo(q, toon('#cdb9ea'), r(0.12 * k, 1)); return q; });
      pelo(g, toon('#ff7fb0'), [...[-1, 1].map(s => [s * 0.13 * k, y0 + 0.16 * k, d * 0.78, 0.14 * k, 0.085 * k, 0.05, 0, 0, s * 0.4]), [0, y0 + 0.16 * k, d * 0.82, 0.05, 0.05, 0.05]]);
      const b = grupo(g, 0, cima, 0); pelo(b, toon('#b9703a'), [[0, 0.02, 0, 0.23 * k, 0.09 * k, 0.11 * k], [0.02, 0.17 * k, 0, 0.016, 0.34 * k, 0.016, 0, 0, 0, TUBO]], 0.02); pelo(b, toon('#ffffff'), [[-0.07 * k, 0.21 * k, 0, 0.1 * k, 0.12 * k, 0.03]], 0.02); pelo(b, toon('#ff4d6d'), [[0.08 * k, 0.35 * k, 0, 0.065 * k, 0.03, 0.015]], 0.012);
      vive(ap, t => { b.rotation.z = Math.sin(t * 1.6) * 0.16; b.position.y = cima + Math.sin(t * 1.6 + 1) * 0.02; rizos.forEach((q, i) => { q.rotation.z = Math.sin(t * 2.4 + i * 2) * 0.05; q.scale.y = 1 + Math.sin(t * 3.4 + i) * 0.035; }); });
    },
    // de castigo: salió a la calle con los tubos puestos
    tubos({ g, toon, M }) {
      const { w, d, h, raya, k } = M, A = [gorro(M)], R = { '#ff7fb8': [], '#7fdcc0': [], '#a9b8ff': [] }, C = Object.keys(R), P = []; let n = 0;
      const tubo = (x, y, z, l, ry, rx) => { const r = 0.125 * k; R[C[n++ % 3]].push([x, y, z, r, l, r, rx, ry, PI / 2, TUBO]); A.push([x, y, z, r * 1.22, l * 0.33, r * 1.22, rx, ry, PI / 2]); };
      const en = (a, b) => [Math.sin(a) * Math.cos(b) * w, raya + Math.sin(b) * h, Math.cos(a) * Math.cos(b) * d - 0.03]; // sobre el gorro de pelo
      for (const [b, l] of [[0.5, [-0.62, 0, 0.62]], [1.02, [-0.75, 0.75]], [1.45, [0]]]) for (const a of l) { const [x, y, z] = en(a, b); tubo(x, y + 0.05 * k, z + 0.03, w * 0.52, a * 0.7, 0); }
      for (const a of [-1.55, 1.55, 2.6, -2.6]) { const [x, y, z] = en(a, 0.45); tubo(x, y + 0.03, z, d * 0.5, a, 0); }
      const m = pelo(g, toon('#6b3f2a'), A); for (const c of C) pelo(g, toon(c), R[c], 0.022);
      const q = grupo(g, w * 0.98, raya + 0.02, d * 0.35); pelo(q, toon('#6b3f2a'), [[0, -0.09, 0, 0.035, 0.13, 0.035]], 0.018); pelo(q, toon('#ff7fb8'), [[0, -0.27 * k, 0, 0.1 * k, 0.26 * k, 0.1 * k, 0, 0, PI / 2 - 0.3, TUBO]], 0.022); // el que ya se zafó
      vive(m, t => { q.rotation.z = Math.sin(t * 3.3) * 0.28; q.rotation.x = Math.sin(t * 2.6) * 0.16; });
    }
  };
  return { es: id => id !== 'tubos' && id in HACER, poner: (id, o) => HACER[id]({ ...o, M: medir(o) }) };
})();
