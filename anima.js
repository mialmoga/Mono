// Gestos, mirada y voz tipo «animalese» para que se sientan vivos
const PI2 = Math.PI * 2;
const sube = k => Math.sin(Math.min(1, k) * Math.PI); // va y regresa
// Cada gesto: duración y qué hace con k de 0 a 1. p = lo que se puede mover
const GESTOS = {
  saludar: [1.6, (p, k) => { p.brazo(1, 1.5 + Math.sin(k * 25) * 0.5, k); p.ladea = sube(k) * 0.2; p.boca = 'smile'; }],
  bostezo: [2, (p, k) => { const s = sube(k); p.sy += s * 0.14; p.cabeceo = -s * 0.35; p.ojos = 1 - s * 0.9; p.boca = s > 0.3 ? 'open' : 'flat'; p.brazo(0, s * 1.6, k); }],
  estirarse: [1.8, (p, k) => { const s = sube(k); p.sy += s * 0.28; p.sx -= s * 0.1; p.brazo(0, s * 2, k); p.ojos = 1 - s * 0.8; }],
  bailar: [3, (p, k) => { const w = Math.sin(k * PI2 * 4); p.x += w * 0.28; p.rz += w * 0.22; p.ladea = -w * 0.3; p.y += Math.abs(Math.sin(k * PI2 * 8)) * 0.18; p.brazo(0, 1 + w, k); p.pasos = 1; p.boca = 'smile'; }],
  enojo: [1.7, (p, k) => { p.x += Math.sin(k * 90) * 0.04; p.sy -= 0.08; p.cabeceo = 0.25; p.ojos = 0.45; p.pasos = 1; p.boca = 'sad'; p.brazo(0, -0.4, k); }],
  maroma: [1.1, (p, k) => { p.y += sube(k) * 0.85; p.rx += k * PI2; p.ojos = 0.2; p.boca = 'open'; }],
  trompo: [1, (p, k) => { p.ry += k * PI2 * 2; p.y += sube(k) * 0.3; p.brazo(0, 1.4, k); }],
  sorpresa: [1, (p, k) => { p.y += sube(k * 1.6) * 0.5; p.sy += sube(k * 2) * 0.12; p.ojos = 1.45; p.boca = 'open'; }],
  cosquillas: [1.3, (p, k) => { p.rz += Math.sin(k * 45) * 0.16; p.sy += Math.sin(k * 38) * 0.06; p.ojos = 0.15; p.boca = 'open'; p.pasos = 1; }],
  estornudo: [1.3, (p, k) => { if (k < 0.6) { p.cabeceo = -k * 0.6; p.ojos = 0.4; p.boca = 'open'; } else { p.cabeceo = sube((k - 0.6) / 0.4) * 0.7; p.ojos = 0.1; p.sy -= sube((k - 0.6) / 0.4) * 0.18; } }],
  curioso: [2.2, (p, k) => { p.ladea = sube(k) * 0.4; p.ry += Math.sin(k * PI2) * 0.5; p.ojos = 1.25; p.cabeceo = -0.1; }],
  rascarse: [1.8, (p, k) => { p.brazo(1, 2.3 + Math.sin(k * 60) * 0.35, k); p.ladea = -sube(k) * 0.3; p.rz += Math.sin(k * 40) * 0.03; p.ojos = 0.35; }],
  berrinche: [2.6, (p, k) => { p.y += Math.abs(Math.sin(k * 22)) * 0.3; p.x += Math.sin(k * 14) * 0.12; p.brazo(0, 1.6 + Math.sin(k * 50) * 0.8, k); p.ojos = 0.15; p.boca = 'open'; p.pasos = 1; p.cabeceo = -0.25; }],
  brinquitos: [1.8, (p, k) => { const b = Math.abs(Math.sin(k * Math.PI * 4)); p.y += b * 0.35; p.sy += b * 0.08 - 0.04; p.boca = 'smile'; p.brazo(0, b * 1.2, k); }],
  hipo: [1.6, (p, k) => { const h = k % 0.33 < 0.1 ? 1 : 0; p.y += h * 0.16; p.sy += h * 0.1; p.ojos = h ? 1.4 : null; p.boca = h ? 'open' : 'flat'; }],
  festejo: [3.2, (p, k) => { p.y += Math.abs(Math.sin(k * PI2 * 3)) * 0.55; p.ry += sube(Math.min(1, k * 2)) * Math.sin(k * 20) * 0.6; p.brazo(0, 2.1, k); p.boca = 'open'; p.ojos = 0.25; }],
  mariposa: [4.5, (p, k) => { p.ry += Math.sin(k * PI2 * 2) * 0.7; p.ladea = Math.cos(k * PI2 * 2) * 0.2; p.cabeceo = -0.2; p.ojos = 1.25; if (k > 0.55 && k < 0.75) p.y += sube((k - 0.55) / 0.2) * 0.5; }],
  senton: [2.4, (p, k) => { const s = k < 0.12 ? k / 0.12 : k > 0.85 ? (1 - k) / 0.15 : 1; p.rx -= s * 0.22; p.y -= s * 0.05; p.sy -= s * 0.1 - (k > 0.12 && k < 0.22 ? 0.08 : 0); p.sx += s * 0.06; p.patasAdelante = s; p.ojos = k < 0.4 ? 1.35 : null; p.boca = k < 0.4 ? 'open' : 'smile'; p.brazo(0, k < 0.4 ? 1.3 : 0.4, k); }],
  sentarse: [2.6, (p, k) => { const s = Math.min(1, sube(k) * 2); p.y -= s * 0.08; p.sy -= s * 0.14; p.sx += s * 0.08; p.patasAdelante = s; }]
};
const DE_BEBE = ['senton', 'senton', 'cosquillas', 'curioso', 'sentarse', 'bostezo', 'brinquitos'];
const DE_CARACTER = { dormilon: ['bostezo', 'bostezo', 'sentarse', 'estirarse', 'curioso', 'mariposa', 'rascarse'], tragon: ['sentarse', 'curioso', 'saludar', 'estornudo', 'cosquillas', 'rascarse', 'hipo'],
  jugueton: ['maroma', 'bailar', 'trompo', 'saludar', 'sorpresa', 'brinquitos', 'mariposa'], tranquilo: ['estirarse', 'curioso', 'sentarse', 'saludar', 'bostezo', 'mariposa', 'rascarse'] };

// --- Voz ---
const FORMANTE = { a: [850, 1], e: [620, 1.08], i: [420, 1.2], o: [560, 0.9], u: [380, 0.82] };
function timbre(s, m) {
  const n = (s.semilla >>> 3) % 100 / 100, fase = Juego.fase(s);
  return { tono: (210 + n * 260) * ({ bebé: 1.6, niño: 1.35, joven: 1.15, viejo: 0.75, fantasma: 0.6 }[fase] || 1) * (['wide', 'cube', 'dino'].includes(m.forma) ? 0.75 : 1),
    onda: ['square', 'sawtooth', 'triangle'][s.semilla % 3], paso: { dormilon: 0.12, tranquilo: 0.1, jugueton: 0.065, tragon: 0.08 }[Juego.perso(s)] };
}
let hablando = 0, globo = null;
function decirVoz(frase, conGlobo = true) {
  const s = Juego.s;
  if (!c || !s.nacida || ocupado()) return;
  const v = timbre(s, c), letras = [...frase.toLowerCase().normalize('NFD').replace(/[^a-z ]/g, '')].slice(0, 28);
  let cuando = 0, vocal = 'a';
  if (!mudo && audio) for (const l of letras) {
    if (l === ' ') { cuando += v.paso; continue; }
    if (FORMANTE[l]) vocal = l;
    else if (Math.random() < 0.55) continue;
    const [f, alto] = FORMANTE[vocal], ini = audio.currentTime + cuando;
    const o = audio.createOscillator(), filtro = audio.createBiquadFilter(), g = audio.createGain();
    o.type = v.onda; o.frequency.setValueAtTime(v.tono * alto * (0.9 + Math.random() * 0.2), ini);
    o.frequency.linearRampToValueAtTime(v.tono * alto * (0.85 + Math.random() * 0.35), ini + v.paso);
    filtro.type = 'bandpass'; filtro.frequency.value = f; filtro.Q.value = 2.2;
    g.gain.setValueAtTime(0.0001, ini); g.gain.exponentialRampToValueAtTime(0.22, ini + 0.012); g.gain.exponentialRampToValueAtTime(0.001, ini + v.paso);
    o.connect(filtro).connect(g).connect(audio.destination); o.start(ini); o.stop(ini + v.paso + 0.02);
    cuando += v.paso;
  }
  hablando = t + Math.max(0.5, letras.length * v.paso * 0.8);
  if (conGlobo) {
    globo?.remove(); globo = Object.assign(document.createElement('div'), { className: 'globo', textContent: frase });
    caja.append(globo); const mio = globo; setTimeout(() => mio.remove(), 1900);
  }
}
const elegir = l => l[Math.floor(Math.random() * l.length)];
function frase(motivo) {
  const s = Juego.s;
  if (s.muerta) return elegir(['buuu…', 'uuuh…', 'sigo aquí…', 'a pelear…']);
  if (Juego.fase(s) === 'viejo' && motivo === 'feliz') return elegir(['en mis tiempos…', 'ay, mi espalda', 'ven, te cuento']);
  if (Juego.fase(s) === 'bebé') return elegir(['gugu!', 'aba ba', 'mmm!', 'bu bu', 'ta ta!']);
  const F = {
    mimo: ['jiji!', 'otra vez!', 'ay, cosquillas!', 'te quiero', 'holaaa', 'que rico'], comer: ['ñam ñam', 'que rico!', 'más más', 'mmm!'],
    jugar: ['yupiii!', 'atrápame!', 'otra!'], banar: ['está fría!', 'burbujas!', 'qué limpio'], hambre: ['tengo hambre', 'mi pancita...'],
    sueno: ['tengo sueño', 'aaaum...'], sucio: ['huele feo', 'báñame'], triste: ['juega conmigo', 'te extrañé'], malo: ['me duele...', 'no me siento bien'],
    feliz: { dormilon: ['una siestita?', 'qué cómodo'], tragon: ['y la botana?', 'huele a comida'], jugueton: ['juguemos!', 'mírame!'], tranquilo: ['qué bonito día', 'aquí estoy'] }[Juego.perso(s)]
  };
  return elegir(F[motivo]);
}
function motivo() {
  const s = Juego.s;
  return s.enfermo ? 'malo' : s.n.comida < 30 ? 'hambre' : s.n.energia < 25 ? 'sueno' : s.n.limpieza < 30 ? 'sucio' : s.n.animo < 30 ? 'triste' : 'feliz';
}

// --- Motor ---
let gesto = null, proximoGesto = 4, proximaVoz = 6, antesAccion = null, mirada = null, mx = 0;
const hacerGesto = n => gesto = { n, t0: t };
let ultimoMimo = 0, porFestejar = false;
const festejar = () => porFestejar = true;
// Una mariposa que pasa de visita
const mariposa = new THREE.Group(); mariposa.visible = false; escena.add(mariposa);
const alitas = [-1, 1].map(x => { const a = new THREE.Group(); mariposa.add(a); poner(a, new THREE.BoxGeometry(0.2, 0.02, 0.17), '#ffb52b', x * 0.11, 0, 0); return a; });
for (const id of ['acciones', 'pantalla']) $(id).addEventListener('click', () => ultimoMimo = t);
function pose() {
  const p = { x: 0, y: 0, rx: 0, ry: 0, rz: 0, sx: 0, sy: 0, ladea: 0, cabeceo: 0, ojos: null, boca: null, pasos: 0, patasAdelante: 0, brazos: [0, 0] };
  p.brazo = (lado, angulo, k) => { const a = angulo * Math.min(1, sube(k) * 3); if (lado >= 0) p.brazos[1] = a; if (lado <= 0) p.brazos[0] = a; };
  return p;
}
function articula(m, p, anda) {
  if (m.testa) { m.testa.rotation.z = p.ladea; m.testa.rotation.x = p.cabeceo; m.testa.rotation.y = mx * 0.5; }
  m.patas?.forEach(f => {
    const paso = p.pasos || anda ? Math.max(0, Math.sin(t * 11 + (f.ph > 0 ? 0 : Math.PI))) : 0;
    f.o.position.y = f.y + paso * 0.13; f.o.position.z = f.z + p.patasAdelante * 0.22;
  });
}
let xAntes = 0;
function cuadroAnima() {
  const s = Juego.s;
  if (ocupado()) globo?.remove();
  mariposa.visible = false;
  if (lucha || mapa || pueblo) return;
  const otros = pelea ? pelea.modelos : partida ? partida.modelos : lluvia ? [lluvia.m] : null;
  if (otros) { // en peleas y juegos: respiran y mueven la cabeza
    otros.forEach((m, i) => { const p = pose(); p.ladea = Math.sin(t * 2 + i * 2) * 0.08; p.pasos = lluvia ? 1 : 0; articula(m, p); });
    return;
  }
  if (!c || !s.nacida || s.muerta) return;
  const g = c.grupo, p = pose(), anda = Math.abs(g.position.x - xAntes) > 0.003; xAntes = g.position.x;
  if (accion && accion !== antesAccion && ['comer', 'jugar', 'banar'].includes(accion.id)) { const id = accion.id; setTimeout(() => decirVoz(frase(id)), 700); }
  antesAccion = accion;
  if (!s.durmiendo) {
    if (porFestejar && !accion) { porFestejar = false; hacerGesto('festejo'); decirVoz('¡ganamos!'); }
    if (!gesto && !accion && t > proximoGesto) {
      const m = motivo();
      const ignorado = t - ultimoMimo > 75 && s.n.animo < 55;
      hacerGesto(m === 'malo' ? 'sentarse' : m === 'sueno' ? 'bostezo' : m === 'sucio' ? 'rascarse' : ignorado ? 'berrinche' : m === 'hambre' || m === 'triste' ? elegir(['enojo', 'sentarse']) : s.dulces > 1.5 ? 'hipo' : elegir(Juego.fase(s) === 'bebé' ? DE_BEBE : DE_CARACTER[Juego.perso(s)]));
      if (gesto.n === 'berrinche') decirVoz('¡hazme caso!');
      proximoGesto = t + 4 + Math.random() * 5;
    }
    if (t > proximaVoz) { proximaVoz = t + 11 + Math.random() * 14; decirVoz(frase(motivo())); }
  } else if (t > proximaVoz) { proximaVoz = t + 9 + Math.random() * 8; decirVoz('mm nn mm', false); }
  if (gesto) {
    const [dura, hace] = GESTOS[gesto.n], k = (t - gesto.t0) / dura;
    if (k >= 1 || s.durmiendo) gesto = null; else {
      hace(p, k);
      if (gesto.n === 'mariposa') {
        mariposa.visible = true; mariposa.position.set(g.position.x + Math.sin(k * PI2 * 2) * 1.2, 1.8 + Math.sin(k * 25) * 0.15, 0.9 + Math.cos(k * PI2 * 2) * 0.3);
        alitas.forEach((a, i) => a.rotation.z = (i ? 1 : -1) * Math.abs(Math.sin(t * 18)));
      }
    }
  }
  if (anda && !gesto && Juego.fase(s) === 'bebé') { p.rz += Math.sin(t * 8) * 0.13; p.ladea = Math.sin(t * 8 + 0.9) * 0.16; p.brazo(0, 1.1, 0.5); if (Math.random() < 0.004) hacerGesto('senton'); } // apenas aprende a caminar
  // sigue tu dedo con la mirada
  mx += ((mirada ?? 0) - mx) * 0.15;
  if (mirada !== null && !s.durmiendo) { g.rotation.y = mx * 0.7; p.ojos ??= 1.15; }
  g.position.x += p.x; g.position.y += p.y; g.rotation.x += p.rx; g.rotation.y += p.ry; g.rotation.z += p.rz;
  // la maroma gira desde el centro del cuerpo, no desde los pies
  g.position.y += 0.8 * (1 - Math.cos(p.rx)); g.position.z = -0.8 * Math.sin(p.rx);
  if (t < hablando) { p.cabeceo += Math.sin(t * 28) * 0.07; g.scale.y += Math.abs(Math.sin(t * 14)) * 0.03; }
  g.scale.x += p.sx; g.scale.z += p.sx; g.scale.y += p.sy;
  if (p.ojos !== null) c.ojos.forEach(o => o.scale.y = p.ojos);
  const boca = t < hablando ? (Math.sin(t * 28) > 0 ? 'open' : 'smile') : p.boca;
  if (boca && c.boca[boca]) for (const k in c.boca) c.boca[k].visible = k === boca;
  c.brazos.forEach(b => { const lado = b.ph > 0 ? 1 : 0; if (p.brazos[lado]) b.g.rotation.z = b.base + b.ph * p.brazos[lado]; });
  articula(c, p, anda);
}

// Tocarlo dispara una reacción distinta cada vez
caja.addEventListener('click', () => {
  const s = Juego.s;
  if (ocupado() || !s.nacida || s.durmiendo || !c) return;
  if (s.muerta) return decirVoz(frase('mimo'));
  if (s.enfermo) return decirVoz(frase('malo'));
  hacerGesto(elegir(['cosquillas', 'sorpresa', 'saludar', 'maroma', 'trompo', 'bailar'])); accion = null;
  decirVoz(frase('mimo'));
});
function seguir(e) {
  if (ocupado()) return;
  const r = caja.getBoundingClientRect(); mirada = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2.5));
}
caja.addEventListener('pointerdown', seguir);
caja.addEventListener('pointermove', e => { if (e.buttons || e.pointerType !== 'mouse') seguir(e); });
for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) caja.addEventListener(ev, () => mirada = null);
