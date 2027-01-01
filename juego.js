// Reglas: guardería, necesidades, tiempo, entrenamiento y respaldo. Sin nada de 3D.
const Juego = (() => {
  const CLAVE = 'tama-v2', MAX = 6, STATS = ['fuerza', 'velocidad', 'defensa'];
  const FASES = [[480, 'viejo'], [144, 'adulto'], [72, 'joven'], [24, 'niño'], [0, 'bebé']];
  const MAX_CAJA = 60;
  const etapaNueva = () => ({ ent: 0, dul: 0, jug: 0, sum: 0, t: 0 });
  // Qué rama está ganando con la crianza de la etapa actual
  const rumbo = e => {
    const x = e.et || etapaNueva(), c = x.t ? x.sum / x.t : 100;
    if (c < 35) return 'salvaje';
    const [rama, v] = [['atleta', x.ent / 3], ['glotona', x.dul / 3], ['acrobata', x.jug / 6]].sort((a, b) => b[1] - a[1])[0];
    return v >= 1 ? rama : c >= 70 ? 'radiante' : 'comun';
  };
  const contar = k => { s.et ??= etapaNueva(); s.et[k]++; };
  const tope = v => Math.max(0, Math.min(100, v));
  const azar = () => crypto.getRandomValues(new Uint32Array(1))[0];
  let g = null, s = null, factor = 1;
  // El huésped (visita.js): un Vilano que viene a jugar un día. Nunca está en g, así que no se guarda, no se respalda y el tiempo no le pasa
  let huesped = null, conHuesped = false; const deTurno = () => conHuesped && huesped ? huesped : g.criaturas[g.activa];
  const atender = () => { const e = huesped, n = e.n; e.enfermo = false; e.malT = e.dulces = e.popos = 0; delete e.pend; n.comida = Math.max(n.comida, 40); n.energia = Math.max(n.energia, 55); n.animo = Math.max(n.animo, 60); n.limpieza = Math.max(n.limpieza, 50); };
  const PERSOS = ['dormilon', 'tragon', 'jugueton', 'tranquilo'];
  const perso = e => e.perso || PERSOS[e.semilla % 4];

  const gusto = bits => 0.8 + ((s.semilla >>> bits) % 41) / 100;
  const ORDEN = ['bebé', 'niño', 'joven', 'adulto', 'viejo'];
  const etapaEdad = x => FASES.find(f => x.edad >= f[0])[1];
  // Lo que se ve: si ya le toca evolucionar, sigue como estaba hasta que le piques
  const fase = e => {
    const x = e || deTurno();
    if (x.muerta) return 'fantasma';
    const falta = x.pend?.find(p => p.f);
    return falta ? ORDEN[ORDEN.indexOf(falta.f) - 1] : etapaEdad(x);
  };
  const puedeEvolucionar = () => s.nacida && !s.muerta && !s.durmiendo && !!s.pend?.length;
  function evolucionar() {
    if (!puedeEvolucionar()) return;
    const p = s.pend.shift();
    if (p.forma) { s.forma = p.forma; if (p.f) (s.ramas ??= {})[p.f] = p.forma; }
    if (p.r) s.rango = p.r;
    if (!s.pend.length) delete s.pend;
    guardar(); return p;
  }
  const cuidado = () => s.cuidadoT ? s.cuidadoSum / s.cuidadoT : 100;
  const completar = e => {
    e.id ??= e.semilla; STATS.forEach(k => e[k] ??= 5); e.victorias ??= 0;
    e.cari ??= Math.round(Math.min(75, 35 + (e.edad ? (e.cuidadoT ? e.cuidadoSum / e.cuidadoT : 60) * 0.2 + e.edad / 48 : 0)));
    if (e.etapas !== 2) { // de las 3 etapas viejas a las nuevas, sin bajar de categoría
      if (e.edad >= 72) e.edad += 72; else if (e.edad >= 24) e.edad += 48;
      e.etapas = 2;
    }
    return e;
  };

  // Su propio horario: [a qué hora se duerme, a qué hora despierta]
  const HORARIO = { dormilon: [20.75, 9], tragon: [22.5, 7.5], jugueton: [23, 7], tranquilo: [22, 6.5] };
  const horario = e => { const d = ((e.semilla >>> 5) % 5 - 2) * 0.125, f = etapaEdad(e), [a, b] = f === 'bebé' ? [20, 8] : f === 'viejo' ? [21, 6] : HORARIO[perso(e)]; return [a + d, b + d]; };
  const leTocaDormir = (e, h) => { const [a, b] = horario(e); return h >= a || h < b || etapaEdad(e) === 'bebé' && h >= 13 && h < 14.5; };
  let salvado = null;
  const horaDe = ms => { const d = new Date(ms); return d.getHours() + d.getMinutes() / 60; };
  // Cuántas horas estuvo despierto en ese rato: dormido no te extraña
  function despiertas(e, desde, hasta) { let n = 0; desde = Math.max(desde, hasta - 720 * 3.6e6); for (let x = desde; x < hasta; x += 9e5) if (!leTocaDormir(e, horaDe(x))) n += Math.min(9e5, hasta - x) / 3.6e6; return n; }
  let adelanto = 0; // en modo prueba su reloj corre más que el tuyo
  function despertar() { if (!s.durmiendo || s.tun) return; s.durmiendo = false; delete s.solo; delete s.oscuro; s.vela = 1.5; guardar(); }
  // la luz del microscopio: a oscuras solo se duerme si anda cansado
  function apagar() { s.oscuro = true; if (!s.durmiendo && !s.tun && s.n.energia < 30) { s.durmiendo = true; s.vela = 0; } guardar(); }
  function prender() { if (s.durmiendo) despertar(); delete s.oscuro; guardar(); }
  // El cariño sube y baja despacio
  function querer(n) { s.cari = tope(s.cari + n); guardar(); }

  const huevo = () => completar({ etapas: 2, v: 1, id: azar(), semilla: azar(), tipo: null, modo: 'eterno', nacida: false,
    edad: 0, n: { comida: 80, energia: 90, animo: 80, limpieza: 100 }, cuidadoSum: 0, cuidadoT: 0,
    entrenos: 0, sobrecomidas: 0, criticoT: 0, forma: null, muerta: false, durmiendo: false, visto: Date.now() });

  // el Combo Taquero (combo.js) frena las necesidades de todos hasta cierta hora; al arrancar todavía no hay bolsa y se lee de lo guardado
  const finCombo = ahora => { try { return Math.min(ahora + 2592e5, (typeof bolsa === 'undefined' ? JSON.parse(localStorage.getItem('mono-tienda')) : bolsa)?.combo || 0); } catch { return 0; } };
  // El tardígrado no se muere: se seca, se hace bolita y espera su gota de agua, aunque pasen meses
  function secar() { s.tun = true; s.seco = Date.now(); s.durmiendo = true; s.enfermo = false; s.popos = 0; s.criticoT = 0; s.malT = 0; delete s.solo; }
  function remojar() { if (!s.tun) return; delete s.tun; delete s.seco; s.durmiendo = false; s.vela = 2; for (const k in s.n) s.n[k] = k === 'limpieza' ? 100 : Math.max(s.n[k], k === 'comida' ? 15 : 45); guardar(); }
  function paso(h, hora, atento, solito, combo) {
    if (s.tun) return;
    const agua = s.tipo === 'tardi'; // en él, la limpieza es su agua: se le acaba en medio día, haya quien haya
    const n = s.n, k = (solito ? 0.2 : 1) * (combo ? 1 / 3 : 1), // si llevas rato fuera, todo se le acaba más despacio: aguanta dos días
      toca = leTocaDormir(s, hora);
    if (s.vela) s.vela = Math.max(0, s.vela - h);
    if (!s.durmiendo && !s.vela && !atento && (toca || n.energia < (agua && s.oscuro ? 30 : 4))) { s.durmiendo = true; s.solo = 1; }
    if (!s.durmiendo) s.cari = Math.max(5, s.cari - 0.2 * h * (s.cari / 50) * (s === g.criaturas[g.activa] ? 1 : 0.5));
    const p = perso(s), calma = p === 'tranquilo' ? 0.85 : 1;
    const antes = etapaEdad(s);
    n.comida = tope(n.comida - (agua ? 12 : 6) * gusto(0) * h * (s.durmiendo ? 0.5 : 1) * (p === 'tragon' ? solito ? 1 : 1.3 : calma) * k);
    n.energia = tope(n.energia + (s.durmiendo ? 30 * (p === 'dormilon' ? 1.3 : 1) : -4 * gusto(8) * (p === 'dormilon' ? 1.3 : calma) * k) * h);
    n.animo = tope(n.animo - ((s.durmiendo ? 1 : 5) * (p === 'jugueton' ? 1.3 : calma) + (s.enfermo ? 4 : 0)) * h * k * (g.criaturas.some(e => e.muerta) ? 0.85 - 0.03 * Math.max(...g.criaturas.map(Espectros.nivel)) : 1)); // un fantasma en casa acompaña
    // Popós: uno cada tantas horas despierto; ensucian y pueden enfermarle
    if (!s.durmiendo) s.popT = (s.popT || 0) + h * k;
    if (s.popT >= 5 * gusto(16)) { s.popT = 0; s.popos = Math.min(4, (s.popos || 0) + 1); }
    n.limpieza = tope(n.limpieza - (agua ? 100 / 12 * h * (combo ? 1 / 3 : 1) : (3 + (s.popos || 0) * 2) * h * k));
    if (agua && n.limpieza === 0) return secar();
    s.malT = n.limpieza < 15 && !agua || s.popos >= 3 ? (s.malT || 0) + h : 0;
    if (s.malT >= 6) s.enfermo = true;
    if (s.durmiendo && !toca && n.energia >= (s.solo ? 60 : 100)) { s.durmiendo = false; delete s.oscuro; delete s.solo; }
    s.edad += h;
    if (s.dulces) s.dulces = Math.max(0, s.dulces - h / 3); // la panza se recupera sola
    s.cuidadoSum += (n.comida + n.energia + n.animo + n.limpieza) / 4 * h;
    s.cuidadoT += h;
    const critico = n.comida === 0 || Object.values(n).filter(v => v === 0).length >= 2;
    s.criticoT = critico ? s.criticoT + h : 0;
    s.et ??= etapaNueva();
    s.et.sum += (n.comida + n.energia + n.animo + n.limpieza) / 4 * h; s.et.t += h;
    // Al tocarle una etapa nueva queda pendiente: la rama la decide la crianza de la que termina
    const ahora = etapaEdad(s);
    if (ahora !== antes && ahora !== 'bebé') {
      const nueva = { f: ahora };
      if (ahora !== 'viejo') { nueva.forma = rumbo(s); s.et = etapaNueva(); }
      (s.pend ??= []).push(nueva);
    }
    if (s.edad >= 720) { // veteranos que siguen evolucionando
      const r = Math.min(3, 1 + Math.floor((s.edad - 720) / 240));
      if (r > (s.pend?.filter(p => p.r).at(-1)?.r ?? s.rango ?? 0)) (s.pend ??= []).push({ r });
    }
    if (s.modo === 'sobreviviente' && s.criticoT >= 48 && s.edad < 960) { // el ángel guardián lo salva, una vez por semana
      const a = g.criaturas.find(e => Espectros.nivel(e) === 4 && Date.now() - (e.salvo || 0) > 6048e5);
      if (a) { a.salvo = Date.now(); s.criticoT = 0; s.enfermo = false; for (const k in n) n[k] = Math.max(n[k], 35); salvado = [nombreDe(a), s.id]; }
    }
    if (s.modo === 'sobreviviente' && s.tipo !== 'tardi' && (s.criticoT >= 48 || s.edad >= 960)) { s.muerta = true; s.adios = s.edad >= 960 ? 'vejez' : 'descuido'; s.durmiendo = false; s.enfermo = false; s.popos = 0; delete s.pend; }
  }

  // Cómo van a andar todos si nadie abre el juego: se simula con copias y no toca nada de verdad
  function pronostico(horas, cada) {
    const de = g.criaturas, quien = s, salvo = salvado, ahora = Date.now(), fin = finCombo(ahora), fotos = [];
    try {
      g.criaturas = JSON.parse(JSON.stringify(de));
      for (let h = 0; h <= horas; h += 0.25) {
        if (h % cada === 0) fotos.push(JSON.parse(JSON.stringify(g.criaturas)));
        for (s of g.criaturas) if (s.nacida && !s.muerta && !s.tun) paso(0.25, (horaDe(ahora) + h) % 24, false, h > 4, ahora + h * 36e5 < fin);
      }
    } finally { g.criaturas = de; s = quien; salvado = salvo; }
    return fotos;
  }
  // Avanza todas las criaturas según el reloj
  function avanzar() {
    const ahora = Date.now(), fin = finCombo(ahora);
    for (s of g.criaturas) {
      const seg = Math.max(0, (ahora - s.visto) / 1000);
      s.visto = ahora;
      if (!s.nacida) continue;
      const vivo = seg < 5, activo = !conHuesped && s === g.criaturas[g.activa];
      let h = Math.min(vivo ? seg * factor / 3600 : seg / 3600, 720);
      if (vivo && activo && factor > 1) adelanto += h - seg / 3600;
      for (; h > 0 && !s.muerta && !s.tun; h -= 0.25) { paso(Math.min(h, 0.25), (horaDe(ahora) + adelanto - h + 7200) % 24, vivo && activo && !!window.atento?.(), ahora - h * 3.6e6 - (g.toque ??= ahora - seg * 1000) > 4 * 3.6e6, ahora - h * 3.6e6 < fin); if (s.tun) s.seco = Math.round(ahora - Math.max(0, h - 0.25) * 3.6e6); }
    }
    s = deTurno(); if (huesped) atender();
  }

  const acciones = {
    curar() { if (!s.enfermo) return 'No está enfermo.'; s.enfermo = false; s.malT = 0; },
    jugar() { if (s.enfermo) return 'Se siente mal. Cúralo primero.'; if (s.n.energia < 8) return 'Está muy cansado para jugar.'; s.n.animo = tope(s.n.animo + (perso(s) === 'jugueton' ? 28 : 20)); s.n.energia -= 8; contar('jug'); },
    banar() { s.n.limpieza = 100; s.popos = 0; s.malT = 0; },
    dormir() { if (s.tun) return 'Está seco. Le falta agua.'; if (s.tipo === 'tardi') return void (s.oscuro || s.durmiendo ? prender() : apagar()); if (s.durmiendo) despertar(); else { s.durmiendo = true; s.vela = 0; } }
  };
  // Cada bocado: [id, nombre, precio, comida, energía, ánimo, limpieza, cuánto empalaga]
  function alimentar([, , , comida, energia, animo, limpieza, empalaga], favorita) {
    if (s.tun) return 'Así seco no come. Le falta una gota de agua.'; if (s.durmiendo) return 'Está dormido. Tócalo dos veces para despertarlo.';
    if (empalaga && s.enfermo) return 'Ya le duele la panza.';
    if (empalaga) { s.dulces = (s.dulces || 0) + empalaga; contar('dul'); if (s.dulces > 3) { s.enfermo = true; s.dulces = 0; } }
    else if (s.n.comida > 85) { s.sobrecomidas++; contar('dul'); }
    s.n.comida = tope(s.n.comida + comida + (comida && perso(s) === 'tragon' ? 5 : 0));
    s.n.energia = tope(s.n.energia + energia); s.n.limpieza = tope(s.n.limpieza + limpieza);
    s.n.animo = tope(s.n.animo + animo + (favorita ? 12 : 0));
    guardar(); window.evento?.(empalaga ? 'dulce' : 'comer');
  }
  const puedeEntrenar = () => s.enfermo ? 'Se siente mal. Cúralo primero.' : s.durmiendo ? 'Está dormido. Tócalo dos veces para despertarlo.' : s.n.energia < 15 ? 'Necesita dormir antes de entrenar.' : null;
  function entrenar(stat, puntos) {
    if (puedeEntrenar()) return;
    s.n.energia -= 15; s.n.comida = tope(s.n.comida - 8); s.entrenos++; contar('ent');
    s[stat] = Math.min(99, s[stat] + puntos); guardar(); window.evento?.('entrenar');
  }

  let copiaDe = null;
  function guardar() {
    if (conHuesped) window.Visita?.guardar();
    const j = JSON.stringify(g); try { localStorage.setItem(CLAVE, j); } catch {}
    const hoy = new Date().toDateString(); if (copiaDe === hoy) return; copiaDe = hoy; // una copia al día, por si la buena se daña
    if (g.criaturas.some(e => e.nacida)) try { localStorage.setItem(CLAVE + '-copia', j); } catch {}
  }
  function cargar() {
    try {
      let d = null; try { d = JSON.parse(localStorage.getItem(CLAVE)); } catch {}
      if (!d?.criaturas?.length) d = JSON.parse(localStorage.getItem(CLAVE + '-copia')) || d;
      if (d?.v === 2 && d.criaturas?.length) g = d;
      else { // criatura de las etapas anteriores
        const v = JSON.parse(localStorage.getItem('tama-v1'));
        if (v?.v === 1) g = { v: 2, activa: 0, criaturas: [completar(v)] };
      }
    } catch {}
    g ??= { v: 2, activa: 0, criaturas: [huevo()] };
    g.caja ??= []; [...g.criaturas, ...g.caja].forEach(completar);
    s = g.criaturas[g.activa];
  }

  // La Caja: ahí el tiempo no pasa
  function encajar() {
    if (!s.nacida || s === huesped || g.caja.length >= MAX_CAJA) return false;
    g.caja.push(...g.criaturas.splice(g.activa, 1));
    if (!g.criaturas.length) g.criaturas.push(huevo());
    elegir(0); return true;
  }
  function sacar(id) {
    const i = g.caja.findIndex(e => e.id === id);
    if (i < 0 || g.criaturas.length >= MAX) return false;
    const [e] = g.caja.splice(i, 1); e.visto = Date.now();
    g.criaturas.push(e); elegir(g.criaturas.length - 1); return true;
  }
  function llenarCaja(lista) {
    for (const e of lista) if (g.caja.length < MAX_CAJA && ![...g.caja, ...g.criaturas].some(c => c.id === e.id)) g.caja.push(e);
    guardar();
  }
  // Lo encontrado explorando: huevo o criatura, a la guardería o a la Caja
  function hallar(datos, aCaja) {
    const e = Object.assign(huevo(), datos);
    if (!aCaja && g.criaturas.length < MAX) g.criaturas.push(e);
    else if (g.caja.length < MAX_CAJA) g.caja.push(e);
    else return null;
    guardar(); return g.caja.includes(e) ? 'Caja' : 'guardería';
  }
  function cansar(v) { s.n.energia = tope(s.n.energia - v); contar('jug'); guardar(); }
  function practicar(cerebro) { s.lab = cerebro; if (!s.muerta) { s.n.energia = tope(s.n.energia - 6); contar('ent'); } guardar(); window.evento?.('practicar'); }
  function aprender(clave, mente, energia) {
    if (clave) s[clave] = mente;
    if (energia && !s.muerta) { s.n.energia = tope(s.n.energia - energia); contar('jug'); }
    guardar();
    if (energia) window.evento?.('practicar');
  }
  function elegir(i) { conHuesped = false; g.activa = i; s = g.criaturas[i]; guardar(); }
  // Crianza: dos adultos bien cuidados, con un día de descanso entre crías
  const puedeCriar = e => e.tipo !== 'tardi' && !e.enfermo && e.nacida && !e.muerta && !e.durmiendo && ['adulto', 'viejo'].includes(fase(e)) &&
    e.edad - (e.ultimaCria ?? -99) >= 24 && Object.values(e.n).reduce((a, b) => a + b) / 4 >= 50;
  // remoto: el segundo padre vive en otro teléfono
  function criar(a, b, genes, semilla, nombres, remoto) {
    if (g.criaturas.length >= MAX || a === b || !puedeCriar(a) || !remoto && !puedeCriar(b)) return false;
    const h = huevo();
    const heredada = semilla % 10 < 8 ? perso([a, b][(semilla >>> 4) % 2]) : PERSOS[(semilla >>> 6) % 4];
    Object.assign(h, Mente.heredar(a, b));
    Object.assign(h, { semilla, genes, perso: heredada, tipo: [a, b][(semilla >>> 2) % 2].tipo, padres: nombres, gen: Math.max(a.gen || 1, b.gen || 1) + 1, modo: a.modo });
    { const [x, y] = [a, b].map(e => Criaturas.genesDe(e.semilla, e.tipo, e.genes)); h.mezcla = x.forma !== y.forma || x.m1 !== y.m1 ? 1 : 0; } // ¿papás distintos?
    for (const p of remoto ? [a] : [a, b]) p.ultimaCria = p.edad;
    g.criaturas.push(h); elegir(g.criaturas.length - 1); window.evento?.('cria'); return true;
  }
  function nuevo() {
    if (g.criaturas.length >= MAX) return false;
    g.criaturas.push(huevo()); elegir(g.criaturas.length - 1); return true;
  }
  function liberar() {
    if (s === huesped) return;
    g.criaturas.splice(g.activa, 1);
    if (!g.criaturas.length) g.criaturas.push(huevo());
    elegir(0);
  }

  // tipo: 'una' y 'todas' son copias sin tus cosas; 'respaldo' lleva también monedas y accesorios
  const exportar = (tipo, extras) => JSON.stringify({ app: 'mono', v: 1, guardado: new Date().toISOString(),
    criaturas: (tipo === 'una' ? [g.criaturas[g.activa]] : g.criaturas).map(e => tipo === 'respaldo' ? e : { ...e, acc: undefined }), extras }, null, 2);

  const exportarUno = e => JSON.stringify({ app: 'mono', v: 1, guardado: new Date().toISOString(), criaturas: [{ ...e, acc: undefined }] }, null, 2);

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
    ['popos', 'popT', 'malT', 'dulces'].every(k => e[k] === undefined || num(e[k])) && (e.perso === undefined || PERSOS.includes(e.perso)) &&
    (e.cari === undefined || num(e.cari) && e.cari <= 100) && ['sent', 'vela'].every(k => e[k] === undefined || num(e[k]) && e[k] <= 9) &&
    (e.adios === undefined || ['vejez', 'descuido', 'duelo'].includes(e.adios)) && (e.abuelo === undefined || typeof e.abuelo === 'string' && e.abuelo.length <= 40) &&
    (e.carta === undefined || Array.isArray(e.carta) && e.carta.length <= 12 && e.carta.every(x => typeof x === 'string' && x.length <= 160)) &&
    (e.rec === undefined || Array.isArray(e.rec) && e.rec.length <= 8 && e.rec.every(r => Array.isArray(r) && num(r[0]) && typeof r[1] === 'string' && r[1].length <= 20)) &&
    (e.riv === undefined || Array.isArray(e.riv) && e.riv.length <= 8 && e.riv.every(r => ['i', 's', 'g', 'p', 'd', 't'].every(k => num(r?.[k])) && typeof r.n === 'string' && r.n.length <= 40 && (r.de === undefined || typeof r.de === 'string' && r.de.length <= 40))) &&
    (e.cast === undefined || typeof e.cast?.a === 'string' && e.cast.a.length <= 20 && num(e.cast.h) && typeof e.cast.de === 'string' && e.cast.de.length <= 40) &&
    ['adop', 'pens'].every(k => e[k] === undefined || num(e[k])) &&
    (e.clon === undefined || num(e.clon?.g) && e.clon.g >= 1 && num(e.clon.o) && typeof e.clon.de === 'string' && e.clon.de.length <= 40 && Array.isArray(e.clon.m) && e.clon.m.length <= 6 && e.clon.m.every(x => ['ojo', 'tuerto', 'brazo', 'unala', 'cabezon', 'chueca', 'dispar'].includes(x)) && (!e.clon.mat || ['metal', 'cristal', 'perla', 'gomita'].includes(e.clon.mat)) && (!e.clon.tono || Number.isFinite(e.clon.tono) && Math.abs(e.clon.tono) <= 1)) &&
    (e.sec === undefined || typeof e.sec === 'object' && e.sec && ['v', 'c', 'x', 'p', 'n', 'nc'].every(k => e.sec[k] === undefined || num(e.sec[k])) && (e.sec.nf === undefined || typeof e.sec.nf === 'string' && e.sec.nf.length <= 12)) && (e.mezcla === undefined || num(e.mezcla)) &&
    ['esp', 'espT', 'espN', 'salvo'].every(k => e[k] === undefined || num(e[k])) &&
    (e.vencidos === undefined || Array.isArray(e.vencidos) && e.vencidos.length <= 60 && e.vencidos.every(num)) &&
    (e.honor === undefined || typeof e.honor === 'object' && e.honor && Object.values(e.honor).every(x => typeof x === 'string')) &&
    (e.almas === undefined || Array.isArray(e.almas) && e.almas.length <= 5 && e.almas.every(k => /^#[0-9a-f]{6}$/i.test(k))) &&
    (e.lab === undefined || num(e.lab?.n) && Array.isArray(e.lab.w) && e.lab.w.length === 8 && e.lab.w.every(x => Number.isFinite(x) && Math.abs(x) <= 6)) &&
    (e.surf === undefined || num(e.surf?.v) && typeof e.surf.w === 'string' && e.surf.w.length <= 500 && Array.isArray(e.surf.h) && e.surf.h.length <= 80 && e.surf.h.every(x => num(x) && x <= 100)) &&
    (e.kart === undefined || typeof e.kart === 'object' && e.kart && (e.kart.m === undefined || num(e.kart.m) && e.kart.m <= 9) && ['p', 'r'].every(k => e.kart[k] === undefined || typeof e.kart[k] === 'string' && /^[a-z]{1,12}$/.test(e.kart[k]))) &&
    (e.gato === undefined || num(e.gato?.n) && Array.isArray(e.gato.w) && e.gato.w.length === 7 && e.gato.w.every(x => Number.isFinite(x) && Math.abs(x) <= 6)) &&
    (e.ppt === undefined || num(e.ppt?.n) && Array.isArray(e.ppt.h) && e.ppt.h.length === 12 && e.ppt.h.every(num)) &&
    (e.diario === undefined || Array.isArray(e.diario) && e.diario.length <= 60 && e.diario.every(r => Array.isArray(r) && num(r[0]) && num(r[1]) && typeof r[2] === 'string' && r[2].length <= 90)) &&
    (e.marca === undefined || e.marca === null || typeof e.marca === 'object' && Array.isArray(e.marca.st)) &&
    (e.pend === undefined || Array.isArray(e.pend) && e.pend.length <= 8 && e.pend.every(p => (ORDEN.indexOf(p?.f) > 0 || [1, 2, 3].includes(p?.r) || p?.s === 1) && (p.forma === undefined || EVOLUCIONES.some(x => x.id === p.forma)))) &&
    (e.rango === undefined || num(e.rango) && e.rango <= 3) && (e.et === undefined || ['ent', 'dul', 'jug', 'sum', 't'].every(k => num(e.et?.[k]))) &&
    (e.padres === undefined || Array.isArray(e.padres) && e.padres.every(x => typeof x === 'string')) && (e.forma === null || EVOLUCIONES.some(x => x.id === e.forma));

  function leer(texto) {
    const d = JSON.parse(texto), l = d?.criaturas;
    if (d?.app !== 'mono' || d.v !== 1 || !Array.isArray(l) || !l.length || !l.every(valida)) throw new Error('archivo no válido');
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
      if (e.acc === undefined && g.criaturas[i]) e.acc = g.criaturas[i].acc; // una copia no te quita lo puesto
      e.visto = Math.min(e.visto, Date.now()); g.criaturas[i] = e; ultima = i;
    }
    g.caja = g.caja.filter(c => !g.criaturas.some(x => x.id === c.id));
    conHuesped = false; g.activa = ultima; avanzar(); guardar(); return fuera;
  }

  const puedePelear = e => e.nacida && (e.muerta || !e.enfermo && (!e.durmiendo || e.solo) && e.n.energia >= 10); // los fantasmas siempre pueden
  function registrarPelea(gana, pierde) {
    for (const e of [gana, pierde]) { e.n.energia = tope(e.n.energia - 10); if (e.solo) { e.durmiendo = false; delete e.solo; e.vela = 1; } } // se despiertan para pelear
    gana.n.animo = tope(gana.n.animo + 15); gana.victorias++; window.Visita?.recuerda(1, gana); guardar();
  }

  // Jugar entre amigos solo sube el ánimo
  function jugaron(l) { for (const e of l) e.n.animo = tope(e.n.animo + 15); guardar(); }

  return {
    alimentar, aprender, practicar, hallar, cansar, perso, rumbo, encajar, sacar, llenarCaja, get caja() { return g.caja; },
    premiar(puntos) { contar('jug'); s.n.animo = tope(s.n.animo + Math.min(25, puntos * 2)); s.n.energia = tope(s.n.energia - 8); guardar(); },
    puedeEvolucionar, evolucionar, puedeCriar, criar, jugaron, puedePelear, registrarPelea, MAX, STATS, get s() { return s; }, get todas() { return g.criaturas; }, get activa() { return g.activa; },
    get huesped() { return huesped; }, set huesped(e) { huesped = e; if (!e) conHuesped = false; s = deTurno(); }, elegirHuesped() { if (huesped) { conHuesped = true; s = huesped; guardar(); } },
    get presentes() { return huesped ? [...g.criaturas, huesped] : g.criaturas; }, // la guardería y, si hay, la visita get salvado() { return salvado; }, set salvado(v) { salvado = v; },
    set factor(f) { avanzar(); factor = f; if (f === 1) adelanto = 0; }, horario, despiertas, despertar, pronostico, apagar, prender, remojar, secar() { if (!s.tun) { secar(); guardar(); } }, comio(k) { s.n.comida = tope(s.n.comida + k); guardar(); }, querer, presente() { g.toque = Date.now(); },
    fase, avanzar, guardar, cargar, elegir, nuevo, liberar, exportar, exportarUno, leer, repetidas, importar, puedeEntrenar, entrenar,
    hacer(a) {
      if (s.tun) return a === 'banar' ? window.Gotita.regar() : 'Está seco. Le falta una gota de agua.';
      if (a !== 'dormir' && s.durmiendo) return 'Está dormido. Tócalo dos veces para despertarlo.';
      const aviso = acciones[a](); guardar(); if (!aviso && a !== 'dormir' && a !== 'curar') window.evento?.(a); return aviso;
    }
  };
})();
