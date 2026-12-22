// Reglas: guardería, necesidades, tiempo, entrenamiento y respaldo. Sin nada de 3D.
const Juego = (() => {
  const CLAVE = 'tama-v2', MAX = 6, STATS = ['fuerza', 'velocidad', 'defensa'];
  const FASES = [[72, 'adulto'], [24, 'joven'], [0, 'bebé']];
  const tope = v => Math.max(0, Math.min(100, v));
  const azar = () => crypto.getRandomValues(new Uint32Array(1))[0];
  let g = null, s = null, factor = 1;

  const gusto = bits => 0.8 + ((s.semilla >>> bits) % 41) / 100;
  const fase = e => FASES.find(f => (e || g.criaturas[g.activa]).edad >= f[0])[1];
  const cuidado = () => s.cuidadoT ? s.cuidadoSum / s.cuidadoT : 100;
  const completar = e => { e.id ??= e.semilla; STATS.forEach(k => e[k] ??= 5); e.victorias ??= 0; return e; };

  const huevo = () => completar({ v: 1, id: azar(), semilla: azar(), tipo: null, modo: 'eterno', nacida: false,
    edad: 0, n: { comida: 80, energia: 90, animo: 80, limpieza: 100 }, cuidadoSum: 0, cuidadoT: 0,
    entrenos: 0, sobrecomidas: 0, criticoT: 0, forma: null, muerta: false, durmiendo: false, visto: Date.now() });

  function paso(h) {
    const n = s.n;
    n.comida = tope(n.comida - 6 * gusto(0) * h * (s.durmiendo ? 0.5 : 1));
    n.energia = tope(n.energia + (s.durmiendo ? 30 : -4 * gusto(8)) * h);
    n.animo = tope(n.animo - (s.durmiendo ? 1 : 5) * h);
    n.limpieza = tope(n.limpieza - 3 * h);
    if (s.durmiendo && n.energia >= 100) s.durmiendo = false;
    s.edad += h;
    s.cuidadoSum += (n.comida + n.energia + n.animo + n.limpieza) / 4 * h;
    s.cuidadoT += h;
    const critico = n.comida === 0 || Object.values(n).filter(v => v === 0).length >= 2;
    s.criticoT = critico ? s.criticoT + h : 0;
    if (s.modo === 'sobreviviente' && s.criticoT >= 48) { s.muerta = true; s.durmiendo = false; }
    if (!s.forma && s.edad >= 72) s.forma = EVOLUCIONES.find(e => e.si(s, cuidado())).id;
  }

  // Avanza todas las criaturas según el reloj
  function avanzar() {
    const ahora = Date.now();
    for (s of g.criaturas) {
      const seg = Math.max(0, (ahora - s.visto) / 1000);
      s.visto = ahora;
      if (!s.nacida) continue;
      let h = Math.min(seg < 5 ? seg * factor / 3600 : seg / 3600, 720);
      for (; h > 0 && !s.muerta; h -= 0.25) paso(Math.min(h, 0.25));
    }
    s = g.criaturas[g.activa];
  }

  const acciones = {
    comer() { if (s.n.comida > 85) s.sobrecomidas++; s.n.comida = tope(s.n.comida + 25); },
    jugar() { if (s.n.energia < 8) return 'Está muy cansado para jugar.'; s.n.animo = tope(s.n.animo + 20); s.n.energia -= 8; },
    banar() { s.n.limpieza = 100; },
    dormir() { s.durmiendo = !s.durmiendo; }
  };
  const puedeEntrenar = () => s.durmiendo ? 'Shh, está durmiendo.' : s.n.energia < 15 ? 'Necesita dormir antes de entrenar.' : null;
  function entrenar(stat, puntos) {
    if (puedeEntrenar()) return;
    s.n.energia -= 15; s.n.comida = tope(s.n.comida - 8); s.entrenos++;
    s[stat] = Math.min(99, s[stat] + puntos); guardar();
  }

  function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(g)); } catch {} }
  function cargar() {
    try {
      const d = JSON.parse(localStorage.getItem(CLAVE));
      if (d?.v === 2 && d.criaturas?.length) g = d;
      else { // criatura de las etapas anteriores
        const v = JSON.parse(localStorage.getItem('tama-v1'));
        if (v?.v === 1) g = { v: 2, activa: 0, criaturas: [completar(v)] };
      }
    } catch {}
    g ??= { v: 2, activa: 0, criaturas: [huevo()] };
    s = g.criaturas[g.activa];
  }

  function elegir(i) { g.activa = i; s = g.criaturas[i]; guardar(); }
  // Crianza: dos adultos bien cuidados, con un día de descanso entre crías
  const puedeCriar = e => e.nacida && !e.muerta && !e.durmiendo && fase(e) === 'adulto' &&
    e.edad - (e.ultimaCria ?? -99) >= 24 && Object.values(e.n).reduce((a, b) => a + b) / 4 >= 50;
  function criar(a, b, genes, semilla, nombres) {
    if (g.criaturas.length >= MAX || a === b || !puedeCriar(a) || !puedeCriar(b)) return false;
    const h = huevo();
    Object.assign(h, { semilla, genes, tipo: azar() % 2 ? a.tipo : b.tipo, padres: nombres, gen: Math.max(a.gen || 1, b.gen || 1) + 1, modo: a.modo });
    for (const p of [a, b]) p.ultimaCria = p.edad;
    g.criaturas.push(h); elegir(g.criaturas.length - 1); return true;
  }
  function nuevo() {
    if (g.criaturas.length >= MAX) return false;
    g.criaturas.push(huevo()); elegir(g.criaturas.length - 1); return true;
  }
  function liberar() {
    g.criaturas.splice(g.activa, 1);
    if (!g.criaturas.length) g.criaturas.push(huevo());
    elegir(0);
  }

  const exportar = todas => JSON.stringify({ app: 'tamagotchi', v: 1, guardado: new Date().toISOString(),
    criaturas: todas ? g.criaturas : [s] }, null, 2);

  const num = v => Number.isFinite(v) && v >= 0;
  const valida = e => e?.v === 1 &&
    ['semilla', 'edad', 'cuidadoSum', 'cuidadoT', 'entrenos', 'sobrecomidas', 'criticoT', 'visto'].every(k => num(e[k])) &&
    ['comida', 'energia', 'animo', 'limpieza'].every(k => num(e.n?.[k]) && e.n[k] <= 100) &&
    STATS.every(k => e[k] === undefined || num(e[k]) && e[k] <= 99) &&
    (e.victorias === undefined || num(e.victorias)) &&
    (e.id === undefined || num(e.id)) && ['eterno', 'sobreviviente'].includes(e.modo) &&
    (e.tipo === null || typeof e.tipo === 'string') &&
    (e.genes === undefined || ['c1', 'c2', 'c3'].every(k => /^#[0-9a-f]{6}$/i.test(e.genes?.[k]))) &&
    (e.acc === undefined || e.acc === null || typeof e.acc === 'string') &&
    (e.padres === undefined || Array.isArray(e.padres) && e.padres.every(x => typeof x === 'string')) && (e.forma === null || EVOLUCIONES.some(x => x.id === e.forma));

  function leer(texto) {
    const d = JSON.parse(texto), l = d?.criaturas;
    if (d?.app !== 'tamagotchi' || d.v !== 1 || !Array.isArray(l) || !l.length || !l.every(valida)) throw new Error('archivo no válido');
    return l.map(completar);
  }
  const repetidas = l => l.filter(e => g.criaturas.some(c => c.id === e.id)).length;
  // Suma a la guardería; si ya existe la misma criatura, la reemplaza
  function importar(lista) {
    if (g.criaturas.length === 1 && !g.criaturas[0].nacida) g.criaturas = [];
    let fuera = 0, ultima = 0;
    for (const e of lista) {
      let i = g.criaturas.findIndex(c => c.id === e.id);
      if (i < 0 && g.criaturas.length >= MAX) { fuera++; continue; }
      if (i < 0) i = g.criaturas.length;
      e.visto = Math.min(e.visto, Date.now()); g.criaturas[i] = e; ultima = i;
    }
    g.activa = ultima; avanzar(); guardar(); return fuera;
  }

  const puedePelear = e => e.nacida && !e.muerta && !e.durmiendo && e.n.energia >= 10;
  function registrarPelea(gana, pierde) {
    for (const e of [gana, pierde]) e.n.energia = tope(e.n.energia - 10);
    gana.n.animo = tope(gana.n.animo + 15); gana.victorias++; guardar();
  }

  // Jugar entre amigos solo sube el ánimo
  function jugaron(l) { for (const e of l) e.n.animo = tope(e.n.animo + 15); guardar(); }

  return {
    premiar(puntos) { s.n.animo = tope(s.n.animo + Math.min(25, puntos * 2)); s.n.energia = tope(s.n.energia - 8); guardar(); },
    puedeCriar, criar, jugaron, puedePelear, registrarPelea, MAX, STATS, get s() { return s; }, get todas() { return g.criaturas; }, get activa() { return g.activa; },
    set factor(f) { avanzar(); factor = f; },
    fase, avanzar, guardar, cargar, elegir, nuevo, liberar, exportar, leer, repetidas, importar, puedeEntrenar, entrenar,
    hacer(a) {
      if (a !== 'dormir' && s.durmiendo) return 'Shh, está durmiendo.';
      const aviso = acciones[a](); guardar(); return aviso;
    }
  };
})();
