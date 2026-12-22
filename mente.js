// Mentes para gato y piedra, papel o tijera. Aquí no hay nada de pantalla.
const Mente = (() => {
  const azar = a => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const LINEAS = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const gano = (t, j) => LINEAS.some(l => l.every(i => t[i] === j));
  const libres = t => t.map((c, i) => c === null ? i : -1).filter(i => i >= 0);

  // --- Gato ---
  const nuevoGato = () => ({ w: Array(7).fill(0), n: 0 });
  // Lo que el Mono ve de cada casilla: gana, bloquea, centro, esquina, amenaza, doble, estorba
  function rasgos(t, j, v) {
    const lineas = LINEAS.filter(l => l.includes(v)).map(l => l.filter(i => i !== v).map(i => t[i]));
    const mias = lineas.filter(l => l.filter(c => c === j).length === 1 && l.includes(null)).length;
    return [lineas.some(l => l.every(c => c === j)) ? 1 : 0, lineas.some(l => l.every(c => c === 1 - j)) ? 1 : 0, v === 4 ? 1 : 0, [0, 2, 6, 8].includes(v) ? 1 : 0,
      mias / 2, mias >= 2 ? 1 : 0, lineas.filter(l => l.includes(1 - j) && l.includes(null)).length / 3];
  }
  function gustos(m, t, j) {
    const vs = libres(t), f = vs.map(v => rasgos(t, j, v)), firme = 1 + Math.min(m.n, 40) / 10;
    const e = f.map(x => Math.exp(x.reduce((s, y, k) => s + y * m.w[k], 0) * firme)), total = e.reduce((a, b) => a + b);
    return { vs, f, p: e.map(x => x / total) };
  }
  function elegir(m, t, j, r) {
    const { vs, p } = gustos(m, t, j);
    let tiro = r(), i = 0; while (i < vs.length - 1 && (tiro -= p[i]) > 0) i++;
    return vs[i];
  }
  // Acerca sus gustos a la jugada v
  function ensenar(m, t, j, v, fuerza) {
    const { vs, f, p } = gustos(m, t, j), i = vs.indexOf(v);
    if (i < 0 || vs.length < 2) return m;
    return { w: m.w.map((x, k) => +Math.max(-6, Math.min(6, x + fuerza * (f[i][k] - f.reduce((s, y, q) => s + y[k] * p[q], 0)))).toFixed(4)), n: m.n };
  }
  const memo = new Map();
  function valor(t, j) { // 1 gana quien mueve, 0 empate, -1 pierde
    if (gano(t, 1 - j)) return -1;
    const vs = libres(t);
    if (!vs.length) return 0;
    const k = t.map(c => c === null ? '-' : c).join('') + j;
    if (!memo.has(k)) memo.set(k, Math.max(...vs.map(v => { const n = [...t]; n[v] = j; return -valor(n, 1 - j); })));
    return memo.get(k);
  }
  function mejores(t, j) {
    const vs = libres(t), val = vs.map(v => { const n = [...t]; n[v] = j; return -valor(n, 1 - j); }), tope = Math.max(...val);
    return vs.filter((v, i) => val[i] === tope);
  }
  // La mejor jugada, escogiendo entre iguales la que ya más le gusta
  function leccion(m, t, j) {
    const b = mejores(t, j), { vs, p } = gustos(m, t, j);
    return b.sort((x, y) => p[vs.indexOf(y)] - p[vs.indexOf(x)])[0];
  }
  // Partida de práctica contra una maestra que a veces se distrae
  function practicarGato(m, semilla) {
    const r = azar(semilla), t = Array(9).fill(null), jugadas = [], yo = semilla & 1;
    let j = 0;
    while (libres(t).length && !gano(t, 0) && !gano(t, 1)) {
      let v;
      if (j === yo) { v = elegir(m, t, j, r); m = ensenar(m, t, j, leccion(m, t, j), 0.3); }
      else { const l = r() < 0.5 ? mejores(t, j) : libres(t); v = l[Math.floor(r() * l.length)]; }
      t[v] = j; jugadas.push([j, v]); j = 1 - j;
    }
    return { jugadas, yo, gana: gano(t, 0) ? 0 : gano(t, 1) ? 1 : -1, mente: { w: m.w, n: m.n + 1 } };
  }
  const posiciones = (() => {
    const r = azar(4242), l = [];
    while (l.length < 40) {
      const t = Array(9).fill(null), hasta = 2 + Math.floor(r() * 4);
      let j = 0;
      for (let k = 0; k < hasta; k++) { const vs = libres(t); t[vs[Math.floor(r() * vs.length)]] = j; j = 1 - j; }
      if (!gano(t, 0) && !gano(t, 1)) l.push([t, j]);
    }
    return l;
  })();
  // Qué tan seguido escogería una jugada perfecta
  function maestriaGato(m) {
    let s = 0;
    for (const [t, j] of posiciones) { const b = mejores(t, j), { vs, p } = gustos(m, t, j); s += vs.reduce((a, v, i) => a + (b.includes(v) ? p[i] : 0), 0); }
    return Math.round(s / posiciones.length * 100);
  }

  // --- Piedra, papel o tijera ---
  // h: cuántas veces se tiró cada cosa según la anterior (3 = primera). n: jugadas aprendidas
  const nuevoPpt = () => ({ h: Array(12).fill(0), n: 0 });
  const astucia = m => Math.min(0.8, m.n / 75);
  const fila = (h, antes) => h.slice((antes ?? 3) * 3, (antes ?? 3) * 3 + 3);
  const suele = (h, antes, r) => { // lo más probable que venga, o null si no sabe
    let f = fila(h, antes);
    if (!f.some(x => x)) f = [0, 1, 2].map(v => h[v] + h[v + 3] + h[v + 6] + h[v + 9]);
    if (!f.some(x => x)) return null;
    const tope = Math.max(...f), l = [0, 1, 2].filter(v => f[v] === tope);
    return l[Math.floor(r() * l.length)];
  };
  const contraDe = v => (v + 1) % 3;
  function apuntar(m, antes, v) {
    let h = [...m.h]; h[(antes ?? 3) * 3 + v]++;
    if (h.reduce((a, b) => a + b) > 60) h = h.map(x => Math.floor(x / 2)); // lo viejo pesa menos
    return { h, n: Math.min(9999, m.n + 1) };
  }
  // Contra ti: intenta adivinarte y ganarte
  function contraTi(m, antes, r) {
    const v = r() < astucia(m) ? suele(m.h, antes, r) : null;
    return v === null ? Math.floor(r() * 3) : contraDe(v);
  }
  // En duelo: lee al rival o tira como aprendió de ti
  function enDuelo(m, miAnterior, rival, suAnterior, r) {
    if (r() < astucia(m)) { const v = suele(rival, suAnterior, r); if (v !== null) return contraDe(v); }
    const f = fila(m.h, miAnterior), total = f[0] + f[1] + f[2];
    if (!total || r() < 0.25) return Math.floor(r() * 3);
    let tiro = r() * total, i = 0; while (i < 2 && (tiro -= f[i]) > 0) i++;
    return i;
  }

  // --- Duelos: mismos datos y semilla dan lo mismo en los dos teléfonos ---
  const prisa = e => (e.velocidad || 5) + (e.gato?.n || 0) + (e.ppt?.n || 0) / 10;
  function desempate(c, puntos, semilla) {
    if (puntos[0] !== puntos[1]) return { ganador: puntos[0] > puntos[1] ? 0 : 1, rapido: false };
    const [a, b] = c.map(prisa);
    return { ganador: a === b ? semilla % 2 : a > b ? 0 : 1, rapido: true };
  }
  function simular(juego, criaturas, semilla) {
    const r = azar(semilla), jugadas = [], puntos = [0, 0];
    if (juego === 'gato') {
      for (let k = 0; k < 3 && Math.max(...puntos) < 2; k++) {
        const t = Array(9).fill(null);
        let j = (semilla + k) % 2;
        if (k) jugadas.push(['otra', j]); else jugadas.push(['empieza', j]);
        while (libres(t).length && !gano(t, 0) && !gano(t, 1)) {
          const v = elegir(criaturas[j].gato || nuevoGato(), t, j, r);
          t[v] = j; jugadas.push([j, v]); j = 1 - j;
        }
        if (gano(t, 0)) puntos[0]++; else if (gano(t, 1)) puntos[1]++;
      }
    } else {
      const m = criaturas.map(e => e.ppt || nuevoPpt()), visto = [Array(12).fill(0), Array(12).fill(0)], antes = [null, null];
      for (let k = 0; k < 30 && Math.max(...puntos) < 5; k++) {
        const v = [0, 1].map(i => enDuelo(m[i], antes[i], visto[1 - i], antes[1 - i], r));
        for (const i of [0, 1]) { visto[i][(antes[i] ?? 3) * 3 + v[i]]++; antes[i] = v[i]; jugadas.push([i, v[i]]); }
        if (v[0] !== v[1]) puntos[(v[0] - v[1] + 3) % 3 === 1 ? 0 : 1]++;
      }
    }
    return { jugadas, puntos, ...desempate(criaturas, puntos, semilla) };
  }

  // Las crías nacen sabiendo una parte de lo que saben sus padres
  function heredar(a, b) {
    const h = {}, n = k => Math.round(((a[k]?.n || 0) + (b[k]?.n || 0)) / 4);
    for (const [k, largo] of [['lab', 8], ['gato', 7]])
      if (a[k] || b[k]) h[k] = { w: Array.from({ length: largo }, (_, i) => +(((a[k]?.w[i] || 0) + (b[k]?.w[i] || 0)) / 2).toFixed(4)), n: n(k) };
    if (a.ppt || b.ppt) h.ppt = { h: Array.from({ length: 12 }, (_, i) => Math.floor(((a.ppt?.h[i] || 0) + (b.ppt?.h[i] || 0)) / 4)), n: n('ppt') };
    return h;
  }
  return { azar, nuevoGato, elegir, ensenar, mejores, leccion, practicarGato, maestriaGato, nuevoPpt, astucia, contraTi, apuntar, simular, heredar };
})();
