// Pelea arcade contra la máquina y manos 3D de piedra, papel o tijera
// cada elemento pelea distinto: [cómo pega, cuánto dura su poder en pantalla]
const ESPECIALES = { fuego: ['fuego', 0.95], agua: ['rayo', 0.8], rayo: ['rayo', 0.8], hielo: ['cristales', 1.1], planta: ['zarpazo', 1.05], sombra: ['susto', 1.1], cosmico: ['aplaston', 1.35], cristal: ['rayo', 0.8] };
const GOLPES = { golpe: { dur: 0.28, pega: 0.1, alcance: 1.05, dano: 5, espera: 0.34 }, patada: { dur: 0.5, pega: 0.24, alcance: 1.3, dano: 9, espera: 0.75 } };
const palanca = { x: 0, y: 0 }, teclas = {};

const salvaje = (mio = Juego.s) => Rivales.vuelve(mio) || salvaje.nuevo(crypto.getRandomValues(new Uint32Array(1))[0]); // a veces regresa uno que ya te ganó
salvaje.nuevo = semilla => {
  return { id: semilla, semilla, tipo: null, nacida: true, edad: 150, fuerza: 5 + semilla % 14, velocidad: 5 + (semilla >>> 5) % 14, defensa: 5 + (semilla >>> 9) % 14, forma: null, salvaje: true }; };

function peleador(e, lado) {
  const m = Criaturas.crear(e.semilla, e.tipo, e.genes); vestir(m, e); m.grupo.scale.multiplyScalar(0.62); escena.add(m.grupo);
  marcarPoder(m.grupo, e.poder);
  const volador = esVolador(e), max = Math.round((e.poder === 'corazon' ? 130 : 100) * (volador ? 0.9 : 1)); // volar cuesta un poco de aguante
  return { e, m, firmes: e.poder === 'broquel' ? 3 : 0, balas: e.poder === 'bazuca' ? 3 : 0, volador, max, x: lado ? 1.2 : -1.2, y: 0, vy: 0, vida: max, poder: 0, el: Magia.elemento(e), acto: null, t: 0, libre: 0, aturdido: 0, cubre: false, escala: m.grupo.scale.x };
}
// En red: el que creó la sala simula la pelea; el otro solo manda sus controles y la dibuja
const FX = { bum: (x, y, c) => Pro.bum(x, y, 0.4, c), rompe: (x, y) => Pro.rompe(x, y), arma: (i, s) => { Pro.SON[s]?.(); const g = lucha.p[i].m.grupo.userData.arma; if (g) g.golpe = t; }, letrero, destello, explotar, nota, son: k => SONIDOS[k](),
  hechizo: (i, dur) => { const el = lucha.p[i].el; lucha.hechizo = { i, t0: t, dur }; Magia.grito(el.ataque, el); } };
const ver = (n, ...a) => { FX[n](...a); lucha.ev?.push([n, ...a]); };
function empezarLucha(mio, rival, red) {
  irA(null); cerrar(); accion = null;
  if (rival.salvaje && !rival.poder && !red && Math.random() < 0.2) rival = { ...rival, poder: Math.random() < 0.5 ? 'broquel' : 'bazuca' }; // algunos salvajes vienen armados
  lucha = { p: [peleador(mio, 0), peleador(rival, 1)], tiros: [], red, yo: red === 'visita' ? 1 : 0, ev: red === 'host' ? [] : null, envio: 0, remoto: { x: 0, y: 0 }, queda: 60, intro: 1.4, fin: null, antes: performance.now(), piensa: 0, ia: { x: 0 }, temblor: 0 };
  Magia.calentar(...lucha.p.map(f => f.el));
  lucha.agua = lucha.p.every(f => esAcuatico(f.e)); // los dos nadan: se pelea en el fondo del mar
  if (!lucha.agua) lucha.p.forEach(f => Mar.pecera(f.m, f.e));
  document.body.classList.add('peleando'); $('vidas').hidden = false; $('mando').hidden = false; $('btns').style.visibility = 'hidden'; $('salida').hidden = false;
  [...$('vidas').children].forEach((b, i) => { b.firstChild.textContent = lucha.p[i].m.nombre; b.lastChild.style.setProperty('--v', '100%'); });
  SONIDOS.entrada();
}
function salirLucha() {
  lucha.p.forEach(f => soltar(f.m.grupo)); lucha.tiros.forEach(o => soltar(o.o)); lucha = null; limpiarEfectos();
  document.body.classList.remove('peleando'); $('vidas').hidden = $('salida').hidden = $('mando').hidden = true; $('btns').style.visibility = '';
  const seguir = lucha_despues; lucha_despues = null;
  cambiar(); seguir?.();
}
let lucha_despues = null;

function atacar(i, tipo) {
  const L = lucha;
  if (!L || L.fin !== null || L.intro > 0) return;
  const f = L.p[i];
  if (f.acto || f.libre > 0 || f.aturdido > 0) return;
  if (tipo === 'especial') {
    if (f.poder < 100) return;
    const [mec, dur] = f.e.muerta ? ['susto', 1.1] : ESPECIALES[f.el.id];
    f.poder = 0; f.acto = mec; ver('hechizo', i, dur); ver('son', 'critico'); f.libre = 1.2;
  } else if (tipo === 'bazuca') { if (!(f.balas > 0)) return; f.balas--; f.acto = 'bazuca'; f.libre = 0.95; }
  else { f.acto = tipo; f.libre = GOLPES[tipo].espera; }
  f.t = 0; f.dio = false; f.soltados = 0;
}

function dano(de, a, base, empuje) {
  const L = lucha, f = L.p[de], o = L.p[a];
  let d = base * (1 + (f.e.fuerza || 5) * 0.025) * 30 / (30 + (o.e.defensa || 5) * 0.5);
  const hierro = !o.cubre && o.firmes > 0; if (o.cubre) d *= 0.2; else if (hierro) { d *= 0.15; o.firmes--; empuje *= 0.3; }
  d *= (f.e.poder === 'fuerza' ? 1.35 : 1) * (o.e.poder === 'escudo' ? 0.65 : 1);
  d = Math.max(1, Math.round(d)); o.vida = Math.max(0, o.vida - d);
  f.poder = Math.min(100, f.poder + d * 2.2); o.poder = Math.min(100, o.poder + d * 1.6);
  const lado = Math.sign(o.x - f.x) || 1;
  o.x += lado * (o.cubre ? 0.08 : empuje); if (!o.cubre && !hierro) { o.aturdido = 0.22; o.acto = null; }
  if (hierro) { ver('arma', a, 'clanc'); ver('letrero', o.firmes ? '¡CLANC!' : '¡CRAC!', a, !o.firmes); ver('explotar', o.x - lado * 0.45, 0.8 + o.y, 0.7, ['#ffffff', '#ffe27a'], 7, 2.4); if (!o.firmes) ver('rompe', o.x - lado * 0.4, 0.8 + o.y); L.temblor = 0.08; return; }
  ver('letrero', o.cubre ? 'Bloqueo' : '-' + d, a, d >= 14);
  ver('explotar', o.x - lado * 0.2, 0.7 + o.y, 0.5, o.cubre ? ['#9fd8ff', '#ffffff'] : ['#fff27a', '#ffffff', '#ff5d8f'], o.cubre ? 5 : 8 + d, 3);
  L.temblor = o.cubre ? 0.05 : Math.min(0.3, d * 0.015); ver('son', o.cubre ? 'esquiva' : 'golpe');
}

function proyectil(i, color, x, y, vx, vy, base, cohete) {
  const o = cohete ? Pro.cohete() : new THREE.Mesh(new THREE.OctahedronGeometry(0.17), new THREE.MeshBasicMaterial({ color }));
  o.position.set(x, y, 0.2); if (cohete) o.rotation.z = cohete > 0 ? 0 : Math.PI; escena.add(o); lucha.tiros.push({ o, de: i, vx, vy, base, color, cohete });
}

// Los voladores tienen un segundo salto en el aire y, con la palanca arriba, planean
function saltar(f, mando, fuerza) {
  const arriba = mando.y < -0.5, nuevo = arriba && !f.arriba;
  if (lucha.agua) fuerza *= 0.75; // bajo el agua se flota
  if (arriba && f.y === 0) { f.vy = fuerza; f.doble = false; ver('nota', 300, 600, 0.1); }
  else if (nuevo && f.volador && !f.doble) { f.vy = fuerza * 0.9; f.doble = true; ver('nota', 500, 900, 0.1); ver('explotar', f.x, f.y + 0.3, 0.3, ['#ffffff'], 6, 1.2); }
}
function caer(f, mando, dt) {
  f.arriba = mando.y < -0.5;
  f.vy -= (lucha.agua ? 7 : 15) * dt; if (f.volador && f.arriba && f.vy < -1.3) f.vy = -1.3;
  if (lucha.agua && f.vy < -2) f.vy = -2;
  f.y = Math.max(0, f.y + f.vy * dt); if (f.y === 0) f.vy = 0;
}

function paso(i, mando, dt) {
  const L = lucha, f = L.p[i], o = L.p[1 - i], lado = Math.sign(o.x - f.x) || 1;
  f.libre -= dt; f.aturdido -= dt;
  f.cubre = mando.y > 0.5 && !f.acto && f.aturdido <= 0 && f.y === 0;
  if (!f.acto && f.aturdido <= 0 && !f.cubre) {
    f.x += mando.x * (1.7 + (f.e.velocidad || 5) * 0.03) * (lucha.agua ? 1.35 : 1) * dt;
    saltar(f, mando, 5.2);
  }
  caer(f, mando, dt);
  if (!f.acto) return;
  f.t += dt;
  const dist = Math.abs(o.x - f.x), golpe = GOLPES[f.acto];
  if (golpe) {
    if (!f.dio && f.t >= golpe.pega) { f.dio = true; if (dist < golpe.alcance && Math.abs(o.y - f.y) < 0.9) dano(i, 1 - i, golpe.dano, f.acto === 'patada' ? 0.45 : 0.2); }
    if (f.t >= golpe.dur) f.acto = null;
    return;
  }
  if (f.acto === 'bazuca') {
    if (!f.dio && f.t > 0.2) { f.dio = true; ver('arma', i, 'lanza'); proyectil(i, '#e9ecf5', f.x + lado * 0.7, 0.8 + f.y, lado * 4.6, 0, 17, lado); ver('explotar', f.x - lado * 0.5, 0.9 + f.y, 0.4, ['#ffffff', '#c9c6d8', '#ffd23f'], 8, 1.8); f.x -= lado * 0.28; L.temblor = 0.12; }
    if (f.t > 0.5) f.acto = null; return;
  }
  // Especiales
  if (f.acto === 'zarpazo') {
    f.x += lado * 4.2 * dt * (dist > 0.6 ? 1 : 0);
    if (f.t > 0.15 + f.soltados * 0.18 && f.soltados < 4) { f.soltados++; if (Math.abs(o.x - f.x) < 1.2) dano(i, 1 - i, 5, 0.1); ver('explotar', f.x + lado * 0.6, 0.7, 0.6, ['#ffffff'], 4, 1); }
    if (f.t > 0.95) f.acto = null;
  } else if (f.acto === 'aplaston' || f.acto === 'susto') {
    if (f.acto === 'aplaston') { f.y = Math.sin(Math.min(1, f.t / 0.7) * Math.PI) * 2.2; f.vy = 0; if (f.t < 0.5) f.x += (o.x - lado * 0.3 - f.x) * dt * 6; }
    else if (f.t > 0.35 && !f.soltados) { f.soltados = 1; ver('explotar', f.x, 0.8, 0.5, ['#cfe4ff'], 12, 2); f.x = o.x + lado * 0.8; }
    if (!f.dio && f.t >= 0.66) { f.dio = true; if (Math.abs(o.x - f.x) < 1.3 && o.y < 1) dano(i, 1 - i, 22, 0.6); ver('explotar', f.x, 0.15, 0.6, ['#d8c9a0', '#ffffff'], 24, 4); L.temblor = 0.35; }
    if (f.t > 0.8) f.acto = null;
  } else if (f.acto === 'fuego') {
    if (f.t > f.soltados * 0.11 && f.soltados < 5) { f.soltados++; proyectil(i, f.el.colores[f.soltados % 2], f.x + lado * 0.5, 0.75 + f.y, lado * 4.5, (Math.random() - 0.5) * 0.6, 5); }
    if (f.t > 0.7) f.acto = null;
  } else if (f.acto === 'rayo') {
    if (f.t > 0.25 && f.t < 0.6) for (let k = 0; k < 6; k++) ver('explotar', f.x + lado * (0.5 + k * 0.5), 0.75 + Math.sin(f.t * 80 + k) * 0.15, 0.4, ['#9fefff', '#ffffff'], 1, 0.2);
    if (!f.dio && f.t >= 0.35) { f.dio = true; if (o.y < 0.7) dano(i, 1 - i, 20, 0.5); } // se esquiva saltando
    if (f.t > 0.7) f.acto = null;
  } else if (f.acto === 'cristales') {
    if (f.t > f.soltados * 0.12 && f.soltados < 6) { f.soltados++; proyectil(i, f.el.colores[f.soltados % 2], o.x + (Math.random() - 0.5) * 1.2, 3.1, 0, -3.8, 5); }
    if (f.t > 0.8) f.acto = null;
  }
}

function cerebro(dt) {
  const L = lucha, f = L.p[1], o = L.p[0], d = o.x - f.x;
  L.piensa -= dt;
  if (L.piensa > 0) return;
  L.piensa = (0.16 + Math.random() * 0.2) * (1.8 - (L.nivel ?? 0.67) * 1.2); L.ia = { x: 0, y: 0 };
  if (f.poder >= 100 && Math.random() < 0.5) return atacar(1, 'especial');
  if (f.balas > 0 && Math.abs(d) > 1.2 && o.y < 0.3 && Math.random() < 0.16) return atacar(1, 'bazuca');
  if (o.acto && Math.abs(d) < 1.5 && Math.random() < 0.3) { L.ia.y = 1; return; }
  if (Math.abs(d) > 1.1) { L.ia.x = Math.sign(d); if (Math.random() < 0.08) L.ia.y = -1; }
  else if (Math.random() < 0.25 + (L.nivel ?? 0.67) * 0.45) atacar(1, Math.random() < 0.65 ? 'golpe' : 'patada');
  else if (Math.random() < 0.4) L.ia.x = -Math.sign(d);
}

function pintarPeleador(f, i) {
  const g = f.m.grupo, lado = Math.sign(lucha.p[1 - i].x - f.x) || 1, k = f.acto ? Math.sin(Math.min(1, f.t / (GOLPES[f.acto]?.dur || 0.8)) * Math.PI) : 0;
  g.position.set(f.x, f.y + (f.e.muerta ? 0.25 + Math.sin(t * 3 + i) * 0.08 : 0), 0);
  g.rotation.set(0, lado * 0.95, 0); g.scale.setScalar(f.escala);
  if (f.cubre) g.scale.set(f.escala * 1.1, f.escala * 0.72, f.escala * 1.1);
  else g.scale.y = f.escala * (1 + Math.sin(t * 7 + i) * 0.025);
  if (f.acto === 'golpe') { g.position.x += lado * k * 0.35; g.rotation.z = -lado * k * 0.25; }
  if (f.acto === 'patada') { g.position.x += lado * k * 0.3; g.rotation.z = lado * k * 0.55; g.position.y += k * 0.2; }
  if (f.acto === 'zarpazo') g.rotation.y += f.t * 18;
  if (f.aturdido > 0) { g.position.x += Math.sin(t * 70) * 0.06; g.rotation.z = lado * 0.3; }
  f.m.brazos.forEach(b => b.g.rotation.z = b.base + (f.acto === 'golpe' ? b.ph * k * 2 : f.cubre ? b.ph * 1.3 : 0));
  f.m.patas?.forEach(p => { p.o.position.z = p.z + (f.acto === 'patada' && p.ph > 0 ? k * 0.7 : 0); p.o.position.y = p.y + (f.acto === 'patada' && p.ph > 0 ? k * 0.35 : 0); });
  f.m.ojos.forEach(o => o.scale.y = f.vida <= 0 ? 0.1 : f.aturdido > 0 ? 0.25 : 1);
  Pro.mover(g, { firmes: f.firmes, cubre: f.cubre, dispara: f.acto === 'bazuca' });
  aletear(f);
}

function aletear(f) {
  if (lucha.agua && f.vida > 0) f.m.grupo.position.y += 0.08 + Math.sin(t * 3 + f.x * 2) * 0.05;
  if (f.volador && f.vida > 0) { if (!f.acto && !f.cubre) f.m.grupo.position.y += 0.1 + Math.sin(t * 5 + f.x) * 0.05; f.m.alas.forEach(x => x.g.rotation.y = x.sx * (0.5 + Math.sin(t * (f.y ? 28 : 14)) * 0.65)); }
}
function cuadroLucha() {
  if (lucha.jefe) return Jefe.cuadro();
  if (lucha.drama) return Drama.arcade(lucha);
  const L = lucha, ahora = performance.now(), dt = Math.min(0.05, (ahora - L.antes) / 1000); L.antes = ahora;
  const [a, b] = L.p;
  if (L.fin === null && L.red === 'visita') dibujarRemoto(dt);
  else if (L.fin === null) {
    if (L.intro > 0) { L.intro -= dt; $('info').textContent = L.intro > 0.5 ? L.previa || '¿Listos?' : '¡PELEA!'; }
    else {
      L.queda -= dt; if (!L.red) cerebro(dt);
      const mio = { x: palanca.x + (teclas.ArrowRight ? 1 : 0) - (teclas.ArrowLeft ? 1 : 0), y: teclas.ArrowDown ? 1 : teclas.ArrowUp ? -1 : palanca.y };
      mio.x = Math.max(-1, Math.min(1, mio.x));
      paso(0, mio, dt); paso(1, L.red ? L.remoto : L.ia, dt);
      for (let i = L.tiros.length - 1; i >= 0; i--) {
        const s = L.tiros[i], o = L.p[1 - s.de];
        s.o.position.x += s.vx * dt; s.o.position.y += s.vy * dt; if (!s.cohete) s.o.rotation.y += dt * 10; else if (Math.random() < 0.7) ver('explotar', s.o.position.x - s.cohete * 0.35, s.o.position.y, 0.2, ['#ffffff', '#c9c6d8'], 1, 0.5);
        const toca = Math.abs(s.o.position.x - o.x) < 0.45 && s.o.position.y > o.y && s.o.position.y < o.y + 1.4;
        if (toca) { dano(s.de, 1 - s.de, s.base, s.cohete ? 0.7 : 0.12); if (s.cohete) { ver('bum', s.o.position.x, s.o.position.y); L.temblor = 0.4; } }
        if (toca || Math.abs(s.o.position.x) > 3 || s.o.position.y < 0) { soltar(s.o); L.tiros.splice(i, 1); }
      }
      for (const f of L.p) f.x = Math.max(-1.62, Math.min(1.62, f.x));
      if (Math.abs(a.x - b.x) < 0.55 && a.y < 0.5 && b.y < 0.5) { const s = Math.sign(b.x - a.x) || 1, m = (0.55 - Math.abs(a.x - b.x)) / 2; a.x -= s * m; b.x += s * m; }
      marcador();
      if (a.vida <= 0 || b.vida <= 0 || L.queda <= 0) { if (Drama.entra(L)) return; terminarLucha(); }
    }
    if (L.red === 'host' && ((L.envio -= dt) <= 0 || L.fin !== null)) {
      L.envio = 0.05; mandarEstado();
      if (L.fin !== null) Red.enviar({ t: 'fin', gana: L.fin });
    }
  }
  L.p.forEach(pintarPeleador);
  if (L.fin !== null) {
    const g = L.p[L.fin], p = L.p[1 - L.fin];
    g.m.grupo.position.y = Math.abs(Math.sin(t * 6)) * 0.5; g.m.grupo.rotation.y = Math.sin(t * 3) * 0.6;
    if (L.honra) { g.m.grupo.position.y = 0; g.m.grupo.rotation.set(0.12, 0, 0); }
    p.m.grupo.rotation.z = L.fin ? 1.3 : -1.3; p.m.grupo.position.y = 0.35; Drama.tirar(p, L.caido);
    if (!L.honra && Math.random() < 0.15) explotar(g.x, 1.8, 0.3, ['#ff5d8f', '#ffd93d', '#6ee7ff', '#9dff7a'], 5, 2);
  }
  L.temblor *= Math.exp(-7 * dt);
  camara.position.set((Math.random() - 0.5) * L.temblor, 2.1 + (Math.random() - 0.5) * L.temblor, 6.4);
  pintarPoder();
  moverChispas(dt);
}
function pintarPoder() {
  const L = lucha, h = L.hechizo, pos = i => L.p[i].m.grupo.position;
  if (L.remate && t - L.remate < 2.4) return Magia.cuadro(L.p[L.fin].el, 2, (t - L.remate) / 2.4, pos(L.fin), pos(1 - L.fin));
  if (h && L.fin === null && t - h.t0 < h.dur) return Magia.cuadro(L.p[h.i].el, 1, (t - h.t0) / h.dur, pos(h.i), pos(1 - h.i));
  Magia.apagar();
}

const pintarBazuca = f => { const b = $('bazucabtn'), si = f.e.poder === 'bazuca'; b.hidden = !si; if (si) { b.dataset.n = f.balas; b.classList.toggle('vacia', !f.balas); } };
function marcador() {
  const L = lucha, yo = L.p[L.yo];
  $('info').textContent = `${Math.ceil(Math.max(0, L.queda))} s · Especial ${Math.floor(yo.poder)}%`;
  const b = document.querySelector('[data-g=especial]'); b.classList.toggle('lista', yo.poder >= 100); b.style.setProperty('--c', yo.el.colores[0]);
  pintarBazuca(yo);
  [...$('vidas').children].forEach((x, i) => x.lastChild.style.setProperty('--v', Math.ceil(L.p[i].vida / L.p[i].max * 10) * 10 + '%'));
}

function terminarLucha(forzado) {
  const L = lucha, [a, b] = L.p;
  L.fin = forzado ?? (a.vida / a.max >= b.vida / b.max ? 0 : 1);
  // si el golpe final fue con tu poder, va el remate completo
  if (L.hechizo?.i === L.fin && t - L.hechizo.t0 < L.hechizo.dur + 0.4 && L.p[1 - L.fin].vida <= 0) { L.remate = t; Magia.grito(L.p[L.fin].el.final, L.p[L.fin].el); }
  const gane = L.fin === L.yo, real = Juego.presentes.find(e => e.id === L.p[L.yo].e.id);
  if (gane && (L.red || L.p[1 - L.yo].e.salvaje)) window.evento?.('ganar');
  let premio = '';
  if (real && !real.muerta) { real.n.energia = Math.max(0, real.n.energia - 10); if (gane) { window.Visita?.recuerda(1, real); real.victorias++; real.n.animo = Math.min(100, real.n.animo + 15); } Juego.guardar(); }
  if (gane) { const n = L.p[1 - L.yo].e.salvaje ? 10 : 5; bolsa.monedas += n; guardarBolsa(); premio = ` +${n} monedas.`; if (!L.drama) SONIDOS.gana(); } else if (!L.drama) SONIDOS.falla();
  letrero(a.vida <= 0 || b.vida <= 0 ? 'K.O.' : '¡TIEMPO!', 0, true);
  $('info').textContent = `¡Gana ${L.p[L.fin].m.nombre}!${premio}`;
  if (L.alTerminar) $('info').textContent += ' ' + (L.alTerminar(gane) || '');
}

// --- Controles ---
const zona = $('palanca');
function moverPalanca(e) {
  const r = zona.getBoundingClientRect();
  let x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1;
  const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
  { const q = Math.min(1, l), k = q < 0.16 ? 0 : (q - 0.16) / 0.84 / (q || 1); palanca.rx = x * k; palanca.ry = y * k; } // sin escalones, para volar
  palanca.x = Math.abs(x) > 0.25 ? Math.sign(x) : 0; palanca.y = Math.abs(y) > 0.55 ? Math.sign(y) : 0;
  zona.firstChild.style.transform = `translate(${x * 24}px,${y * 24}px)`;
}
const soltarPalanca = () => { palanca.x = palanca.y = palanca.rx = palanca.ry = 0; zona.firstChild.style.transform = ''; };
zona.addEventListener('pointerdown', e => { zona.setPointerCapture(e.pointerId); moverPalanca(e); });
zona.addEventListener('pointermove', e => { if (zona.hasPointerCapture(e.pointerId)) moverPalanca(e); });
zona.addEventListener('pointerup', soltarPalanca); zona.addEventListener('pointercancel', soltarPalanca);
document.querySelectorAll('[data-g]').forEach(x => x.addEventListener('pointerdown', e => { e.preventDefault(); miGolpe(x.dataset.g); }));
addEventListener('keydown', e => { teclas[e.key] = true; const g = { z: 'golpe', x: 'patada', c: 'especial', v: 'bazuca' }[e.key]; if (g) miGolpe(g); });
addEventListener('keyup', e => teclas[e.key] = false);
const miGolpe = g => { if (!lucha) return; if (lucha.jefe) return Jefe.golpe(g); lucha.red === 'visita' ? Red.enviar({ t: 'atq', g }) : atacar(0, g); };
$('salir').addEventListener('click', () => {
  if (!lucha) return;
  if (lucha.jefe) return Jefe.boton();
  if (lucha.drama) { Drama.saldar(lucha); return salirLucha(); }
  if (lucha.red && lucha.fin === null) { // salirse a media pelea en red cuenta como derrota
    if (Date.now() - (lucha.huir || 0) > 3000) { lucha.huir = Date.now(); $('info').textContent = 'Si sales, pierdes. Toca otra vez.'; letrero('¿Seguro?', lucha.yo, true); return; }
    Red.enviar({ t: 'rindo' }); terminarLucha(1 - lucha.yo);
  }
  salirLucha();
});

// --- Pelea en red ---
function mandarEstado() {
  const L = lucha;
  Red.enviar({ t: 'st', q: L.queda, i: L.intro,
    p: L.p.map(f => [f.x, f.y, f.vida, f.poder, f.acto, f.t, f.aturdido, f.cubre, f.firmes, f.balas]),
    b: L.tiros.map(s => [s.o.position.x, s.o.position.y, s.color, s.cohete || 0]), ev: L.ev.splice(0) });
}
function mensajeLucha(m) {
  const L = lucha;
  if (L?.jefe) return Jefe.mensaje(m);
  if (!L?.red || L.drama) return; // el golpe final ya está decidido
  if (m.t === 'rindo') { if (L.fin === null) { terminarLucha(L.yo); $('info').textContent = 'Tu rival se salió. ' + $('info').textContent; } return; }
  if (L.red === 'host') {
    if (m.t === 'in') L.remoto = { x: Math.sign(m.x) || 0, y: Math.sign(m.y) || 0 };
    if (m.t === 'atq' && (m.g === 'especial' || m.g === 'bazuca' || Object.hasOwn(GOLPES, m.g))) atacar(1, m.g);
    return;
  }
  if (m.t === 'fin') { if (L.fin === null) { const d = Drama.leer(m.d); d ? Drama.entra(L, d) : terminarLucha(m.gana ? 1 : 0); } return; }
  if (m.t !== 'st' || L.fin !== null) return;
  L.queda = m.q; L.intro = m.i;
  m.p.forEach(([x, y, vida, poder, acto, ft, aturdido, cubre, firmes, balas], i) => Object.assign(L.p[i], { meta: x, y, vida, poder, acto, t: ft, aturdido, cubre, firmes, balas }));
  while (L.tiros.length > m.b.length) soltar(L.tiros.pop().o);
  m.b.forEach(([x, y, color, cohete], i) => {
    if (L.tiros[i] && !!L.tiros[i].cohete !== !!cohete) { soltar(L.tiros[i].o); L.tiros.splice(i, 1); }
    if (!L.tiros[i]) { proyectil(0, color, x, y, 0, 0, 0, Math.sign(cohete) || 0); L.tiros.splice(i, 0, L.tiros.pop()); }
    L.tiros[i].o.position.set(x, y, 0.2); L.tiros[i].o.material.color.set(color);
  });
  for (const [n, ...a] of m.ev) if (Object.hasOwn(FX, n)) FX[n](...a);
}
function dibujarRemoto(dt) {
  const L = lucha;
  const x = Math.sign(palanca.x + (teclas.ArrowRight ? 1 : 0) - (teclas.ArrowLeft ? 1 : 0)), y = teclas.ArrowDown ? 1 : teclas.ArrowUp ? -1 : palanca.y;
  if (L.enviado !== x + ',' + y) { L.enviado = x + ',' + y; Red.enviar({ t: 'in', x, y }); }
  for (const f of L.p) { if (f.meta !== undefined) f.x += (f.meta - f.x) * Math.min(1, dt * 20); if (f.acto) f.t += dt; }
  for (const s of L.tiros) if (!s.cohete) s.o.rotation.y += dt * 10;
  if (L.intro > 0) $('info').textContent = L.intro > 0.5 ? L.previa || '¿Listos?' : '¡PELEA!'; else marcador();
}
function cortarLucha() {
  if (lucha?.jefe) return Jefe.cortar();
  if (lucha?.red && lucha.fin === null && !lucha.drama) { salirLucha(); decir('Se cortó la conexión: no se cambió nada.'); lcd(); }
}

$('arcade').onclick = () => {
  if (!$('arcadesel').hidden) { $('arcadesel').hidden = true; return; }
  Juego.avanzar(); cerrar(); $('retar').hidden = $('red').hidden = true;
  const mios = Juego.presentes.filter(Juego.puedePelear);
  if (!mios.length) { decir('Necesitas un Mono despierto y con energía.'); return lcd(); }
  $('a0').replaceChildren(...mios.map(e => new Option(nombreDe(e), e.id)));
  $('a1').replaceChildren(new Option('Rival salvaje', 'salvaje'), ...[...Juego.presentes, ...Juego.caja].filter(e => e.nacida).map(e => new Option(nombreDe(e), e.id)));
  $('arcadesel').hidden = false;
};
$('aya').onclick = () => {
  const mio = Juego.presentes.find(e => String(e.id) === $('a0').value);
  const rival = $('a1').value === 'salvaje' ? salvaje(mio) : Rivales.elegido(mio, $('a1').value) || [...Juego.presentes, ...Juego.caja].find(e => String(e.id) === $('a1').value);
  if (!mio || !rival || mio === rival || !Juego.puedePelear(mio)) { decir('Elige dos distintos.'); return lcd(); }
  $('arcadesel').hidden = true; empezarLucha({ ...mio, poder: usarPoder($('parcade').value) }, rival); lucha.alTerminar = Ridiculo.local(mio, rival);
};
for (const x of document.querySelectorAll('nav button, #pelear, #otrotel')) x.addEventListener('click', () => $('arcadesel').hidden = true);

// --- Manos 3D de piedra, papel o tijera ---
let manos = null;
function crearMano(v) {
  const g = new THREE.Group(), pieza = (p, geo, c, x, y, z) => poner(p, geo, c, x, y, z);
  if (v === 0) pieza(g, new THREE.IcosahedronGeometry(0.36, 0), '#9a97ad', 0, 0, 0);
  else if (v === 1) for (const s of [-1, 1]) { // dos mitades para poder cortarlo
    const m = new THREE.Group(); g.add(m); pieza(m, new THREE.BoxGeometry(0.27, 0.66, 0.06), '#f7f3e3', s * 0.136, 0, 0);
    for (let i = -2; i <= 2; i++) pieza(m, new THREE.BoxGeometry(0.19, 0.025, 0.02), '#5b7bd6', s * 0.13, i * 0.11, 0.045);
  } else for (const s of [-1, 1]) {
    const m = new THREE.Group(); g.add(m); m.rotation.z = s * 0.45;
    pieza(m, new THREE.BoxGeometry(0.11, 0.56, 0.06), '#cfd8ea', 0, 0.2, 0);
    pieza(m, new THREE.TorusGeometry(0.13, 0.05, 6, 10), '#ff4d6d', 0, -0.2, 0);
  }
  escena.add(g); return g;
}
function quitarManos() { if (manos) { manos.o.forEach(soltar); manos = null; } }
function animarManos(e) {
  if (!e.ultima) return quitarManos();
  if (manos?.de !== e.ultima) { quitarManos(); const [a, b, gana] = e.ultima; manos = { de: e.ultima, v: [a, b], gana, o: [crearMano(a), crearMano(b)], t0: t, choco: false }; }
  const d = t - manos.t0, { o, gana, v } = manos;
  o.forEach((m, i) => { m.position.set(i ? 0.85 : -0.85, 1.9 + Math.abs(Math.sin(Math.min(d, 0.6) * 15)) * 0.25, 0.9); m.scale.setScalar(Math.min(1, d * 5)); m.rotation.set(0, Math.sin(t * 3) * 0.2, 0); });
  if (gana < 0) { o.forEach((m, i) => m.position.x *= d > 0.7 ? 0.55 + Math.abs(Math.sin((d - 0.7) * 9)) * 0.2 : 1); return; }
  if (d < 0.7) return;
  const w = o[gana], l = o[1 - gana], k = Math.min(1, (d - 0.7) / 0.3), x0 = gana ? 0.85 : -0.85;
  w.position.x = x0 * (1 - 2 * k * k + 0.0001); w.position.y = 1.9; w.scale.setScalar(1 + k * 0.45);
  if (k >= 1) {
    if (!manos.choco) { manos.choco = true; explotar(-x0, 1.9, 1, ['#fff27a', '#ffffff', '#ff5d8f'], 22, 3.5); SONIDOS.golpe(); destello(); }
    const q = Math.min(1, (d - 1) / 0.35);
    if (v[gana] === 0) { l.scale.set(1 + q, Math.max(0.08, 1 - q), 1); l.position.y -= q * 0.35; } // piedra aplasta tijera
    else if (v[gana] === 2) l.children.forEach((m, i) => { m.position.set((i ? 1 : -1) * q * 0.35, -q * 0.5, 0); m.rotation.z = (i ? -1 : 1) * q * 0.9; }); // tijera corta papel
    else { w.position.z = 1.3; w.rotation.y = q * 6.28; w.scale.set(1.5 + q * 0.3, 1.45 - q * 0.3, 1); l.scale.setScalar(1 - q * 0.85); } // papel envuelve piedra
  }
}
