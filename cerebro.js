// Cerebritos de laberinto: cada Mono aprende qué le conviene mirar. Sin nada de 3D.
const Cerebro = (() => {
  const N = 8, MOV = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // arriba, derecha, abajo, izquierda
  const azar = a => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  // abre[c][d]: desde la casilla c se puede ir hacia d. Sale de abajo a la izquierda, la meta está arriba a la derecha
  function crear(lado, semilla) {
    const r = azar(semilla), abre = Array.from({ length: lado * lado }, () => [false, false, false, false]);
    const inicio = lado * (lado - 1), meta = lado - 1, vistas = new Set([inicio]), pila = [inicio];
    const vecino = (c, d) => { const x = c % lado + MOV[d][0], y = Math.floor(c / lado) + MOV[d][1]; return x < 0 || y < 0 || x >= lado || y >= lado ? -1 : y * lado + x; };
    const abrir = (c, d) => { abre[c][d] = true; abre[vecino(c, d)][(d + 2) % 4] = true; };
    while (pila.length) {
      const c = pila[pila.length - 1], libres = [0, 1, 2, 3].filter(d => vecino(c, d) >= 0 && !vistas.has(vecino(c, d)));
      if (!libres.length) { pila.pop(); continue; }
      const d = libres[Math.floor(r() * libres.length)];
      abrir(c, d); vistas.add(vecino(c, d)); pila.push(vecino(c, d));
    }
    for (let i = 0; i < lado / 2; i++) { const c = Math.floor(r() * lado * lado), d = Math.floor(r() * 4); if (vecino(c, d) >= 0) abrir(c, d); } // algún atajo
    // distancia a la meta desde cada casilla: solo la usa la «maestra» al corregir
    const dist = Array(lado * lado).fill(Infinity), cola = [meta]; dist[meta] = 0;
    while (cola.length) { const c = cola.shift(); for (let d = 0; d < 4; d++) if (abre[c][d]) { const v = vecino(c, d); if (dist[v] === Infinity) { dist[v] = dist[c] + 1; cola.push(v); } } }
    return { lado, abre, inicio, meta, dist, vecino, semilla };
  }

  // Lo que el Mono puede percibir de cada paso posible
  // ¿El pasillo que empieza aquí termina sin salida? (olfatea hasta el siguiente cruce)
  function tapado(L, c, v) {
    for (let k = 0; k < 8; k++) {
      if (v === L.meta) return false;
      const sig = [0, 1, 2, 3].filter(d => L.abre[v][d] && L.vecino(v, d) !== c);
      if (!sig.length) return true;
      if (sig.length > 1) return false;
      c = v; v = L.vecino(v, sig[0]);
    }
    return false;
  }
  function rasgos(L, c, d, antes, rumbo, visitas, descartadas) {
    const v = L.vecino(c, d), salidas = L.abre[v].filter(Boolean).length;
    const gx = L.meta % L.lado - c % L.lado, gy = Math.floor(L.meta / L.lado) - Math.floor(c / L.lado);
    return [visitas[v] ? 0 : 1, Math.min(visitas[v], 3) / 3, v === antes ? 1 : 0, (MOV[d][0] * Math.sign(gx) + MOV[d][1] * Math.sign(gy)) / 2,
      tapado(L, c, v) || descartadas.has(v) ? 1 : 0, d === rumbo ? 1 : 0, v === L.meta ? 1 : 0, salidas > 2 ? 1 : 0];
  }

  // Recorre un laberinto. Con la misma semilla y el mismo cerebro, siempre hace lo mismo
  function correr(L, w, semilla, tope = 500, firmeza = 1) {
    const r = azar(semilla), visitas = Array(L.lado * L.lado).fill(0), ruta = [L.inicio], grad = Array(N).fill(0), descartadas = new Set();
    let c = L.inicio, antes = -1, rumbo = -1;
    visitas[c] = 1;
    while (c !== L.meta && ruta.length <= tope) {
      const ds = [0, 1, 2, 3].filter(d => L.abre[c][d]), f = ds.map(d => rasgos(L, c, d, antes, rumbo, visitas, descartadas));
      const e = f.map(x => Math.exp(x.reduce((s, y, k) => s + y * w[k], 0) * firmeza)), total = e.reduce((a, b) => a + b);
      let tiro = r() * total, i = 0; while (i < ds.length - 1 && (tiro -= e[i]) > 0) i++;
      if (ds.length > 1) { // lo que habría convenido menos lo que suele hacer
        const bueno = ds.findIndex(d => L.dist[L.vecino(c, d)] < L.dist[c]);
        for (let k = 0; k < N; k++) grad[k] += f[bueno][k] - f.reduce((s, x, j) => s + x[k] * e[j] / total, 0);
      }
      // si ya solo le queda una salida útil, recuerda que por aquí no es
      if (ds.filter(d => !descartadas.has(L.vecino(c, d))).length <= 1 && c !== L.inicio) descartadas.add(c);
      rumbo = ds[i]; antes = c; c = L.vecino(c, rumbo); visitas[c]++; ruta.push(c);
    }
    const decisiones = Math.max(1, ruta.length - 1);
    return { ruta, pasos: ruta.length - 1, llego: c === L.meta, grad: grad.map(x => x / decisiones) };
  }

  const nuevo = () => ({ w: Array(N).fill(0), n: 0 });
  // Con la práctica duda menos
  const firmeza = cerebro => 1 + Math.min(cerebro.n, 40) / 25;
  // Una práctica: recorre un laberinto y luego corrige un poquito sus gustos
  function practicar(cerebro, semilla) {
    const L = crear(7, semilla), r = correr(L, cerebro.w, semilla ^ 0x5bd1e995, 500, firmeza(cerebro));
    const w = cerebro.w.map((x, k) => +Math.max(-6, Math.min(6, x + 0.45 * r.grad[k])).toFixed(4));
    return { L, ...r, cerebro: { w, n: cerebro.n + 1 } };
  }
  // Maestría medida de verdad: camino ideal entre lo que tarda, en 12 laberintos fijos
  function maestria(cerebro) {
    let s = 0;
    for (let i = 0; i < 12; i++) { const L = crear(7, 1000 + i), r = correr(L, cerebro.w, 77 + i, 500, firmeza(cerebro)); s += r.llego ? L.dist[L.inicio] / r.pasos : 0; }
    return Math.round(s / 12 * 100);
  }
  return { N, crear, correr, firmeza, practicar, maestria, nuevo };
})();
