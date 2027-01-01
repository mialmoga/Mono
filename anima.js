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
  impaciente: [2.2, (p, k) => { const s = Math.min(1, sube(k) * 2.5); p.cabeceo = -0.22 * s * (k < 0.45 ? 1 : 0.2); p.ladea = 0.2 * s; p.ojos = k < 0.45 ? 0.5 : 0.7; p.sy += Math.max(0, Math.abs(Math.sin(k * 34)) - 0.7) * 0.05; p.pasos = 1; p.boca = 'flat'; p.brazo(0, 0.9, k); }], // ojos en blanco y taconeo
  lanzar: [0.9, (p, k) => { p.brazo(1, k < 0.35 ? 2.6 * k / 0.35 : 2.6 - 3.4 * Math.min(1, (k - 0.35) / 0.2), 0.5); p.ry += k < 0.35 ? -0.35 * k / 0.35 : 0.3 * sube((k - 0.35) / 0.65); p.sy += k < 0.35 ? -0.06 : 0.06 * sube(k); p.boca = 'open'; }],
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
  mirar: [2.6, (p, k) => { p.ry += Math.sin(k * PI2) * 0.8 * Math.min(1, sube(k) * 2); p.cabeceo = -0.12 * sube(k); p.ojos = k > 0.45 && k < 0.5 ? 0.1 : 1.1; p.boca = 'smile'; }],
  sentarse: [2.6, (p, k) => { const s = Math.min(1, sube(k) * 2); p.y -= s * 0.08; p.sy -= s * 0.14; p.sx += s * 0.08; p.patasAdelante = s; }]
};
const DE_BEBE = ['senton', 'senton', 'cosquillas', 'curioso', 'sentarse', 'bostezo', 'brinquitos'];
const DE_CARACTER = { dormilon: ['bostezo', 'bostezo', 'sentarse', 'estirarse', 'curioso', 'mariposa', 'rascarse'], tragon: ['sentarse', 'curioso', 'saludar', 'estornudo', 'cosquillas', 'rascarse', 'hipo'],
  jugueton: ['maroma', 'bailar', 'trompo', 'saludar', 'sorpresa', 'brinquitos', 'mariposa'], tranquilo: ['mirar', 'mirar', 'estirarse', 'curioso', 'sentarse', 'saludar', 'bostezo', 'mariposa', 'rascarse'] };

// --- Voz ---
const FORMANTE = { a: [850, 1], e: [620, 1.08], i: [420, 1.2], o: [560, 0.9], u: [380, 0.82] };
let hablando = 0, globo = null;
const SIENTE = { mimo: 'mimo', comer: 'comer', jugar: 'euforia', banar: 'sorpresa', hambre: 'hambre', sueno: 'sueno', sucio: 'decepcion', triste: 'triste', malo: 'malo', feliz: 'feliz' };
let sentida = 'feliz';
window.hablaMono = () => t < hablando; window.quitarGlobo = () => globo?.remove();
function decirVoz(frase, conGlobo = true, emocion = sentida) {
  const s = Juego.s; sentida = 'feliz';
  if (!c || !s.nacida || ocupado()) return;
  const dura = !mudo && audio?.state === 'running' ? Voces.decir(audio, s, emocion) : 0;
  hablando = t + (conGlobo ? Math.max(0.6, dura, Math.min(1.6, frase.length * 0.07)) : dura);
  if (conGlobo) {
    globo?.remove(); globo = Object.assign(document.createElement('div'), { className: 'globo', textContent: frase });
    caja.append(globo); const mio = globo; setTimeout(() => mio.remove(), Math.max(1900, frase.length * 95));
  }
}
const elegir = l => l[Math.floor(Math.random() * l.length)];
function frase(motivo) {
  const s = Juego.s;
  if (s.muerta) return elegir(['buuu…', 'uuuh…', 'sigo aquí…', 'a pelear…']);
  if (Juego.fase(s) === 'viejo' && motivo === 'feliz') return elegir(['en mis tiempos…', 'ay, mi espalda', 'ven, te cuento']);
  sentida = SIENTE[motivo] || 'feliz';
  if (Vilano.es(s) && Juego.fase(s) !== 'bebé') return Visita.frase(motivo);
  if (Juego.fase(s) === 'bebé') return elegir(['gugu!', 'aba ba', 'mmm!', 'bu bu', 'ta ta!']);
  const F = {
    mimo: ['jiji!', 'otra vez!', 'ay, cosquillas!', 'te quiero', 'holaaa', 'que rico'], comer: ['ñam ñam', 'que rico!', 'más más', 'mmm!'],
    jugar: ['yupiii!', 'atrápame!', 'otra!'], banar: ['está fría!', 'burbujas!', 'qué limpio'], hambre: ['tengo hambre', 'mi pancita...'],
    sueno: ['tengo sueño', 'aaaum...'], sucio: ['huele feo', 'báñame'], triste: ['juega conmigo', 'te extrañé'], malo: ['me duele...', 'no me siento bien'],
    feliz: { dormilon: ['una siestita?', 'qué cómodo'], tragon: ['y la botana?', 'huele a comida'], jugueton: ['juguemos!', 'mírame!'], tranquilo: ['qué bonito día', 'aquí estoy'] }[Juego.perso(s)]
  };
  if (Tardi.es(s)) { F.sucio = ['me seco…', 'una gotita, porfa', 'agüita…']; F.banar = ['aaah, agua', 'qué rica gota', 'ya me hacía falta']; }
  sentida = SIENTE[motivo] || 'feliz'; if (motivo === 'feliz' && s.cari >= 70) F.feliz = [...F.feliz, 'qué bueno que estás', 'eres mi favorito']; if (motivo === 'feliz' && s.n.animo > 85 && s.cari >= 70 && Math.random() < 0.3) sentida = 'euforia';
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
// Cómo camina cada carácter. w = avance del paso, b = qué tanto va caminando (0 a 1), g = con cuántas ganas
const CAMINAR = {
  dormilon(p, w, b) { p.alza = 0.035; p.zanca = 0.09; p.cabeceo += b * (0.24 + Math.sin(w * 0.5) * 0.13); p.ladea += b * Math.sin(w * 0.5) * 0.1; p.rz += b * Math.sin(w) * 0.05; p.sy -= b * 0.03; p.ojos ??= b > 0.4 ? 0.42 : null; p.boca ??= b > 0.4 ? 'flat' : null; p.colgar = -0.25 * b; },
  tragon(p, w, b, g) { const cae = Math.abs(Math.cos(w)); p.alza = 0.1; p.zanca = 0.08; p.rz += b * Math.sin(w) * 0.16 * g; p.x += b * Math.sin(w) * 0.05; p.ry += b * Math.sin(w) * 0.12; p.sy -= b * cae * 0.07; p.sx += b * cae * 0.06; p.ladea -= b * Math.sin(w) * 0.1; p.colgar = 0.7 * b; },
  jugueton(p, w, b, g) { // con swag
    const s = Math.sin(w); p.alza = 0.2; p.zanca = 0.16; p.y += b * Math.abs(s) * 0.17 * g; p.sy += b * (Math.abs(s) - 0.5) * 0.1; p.rz += b * s * 0.13 * g; p.ry += b * s * 0.3 * g; p.ladea -= b * s * 0.24 * g; p.cabeceo += b * (Math.sin(w * 2) * 0.1 - 0.06); p.boca ??= b > 0.4 ? 'smile' : null; p.vaiven = b * 0.8; p.colgar = 0.6 * b; if (paseo.corre) p.rx += b * 0.16; },
  tranquilo(p, w, b, g) { p.alza = 0.09; p.zanca = 0.12; p.y += b * Math.abs(Math.sin(w)) * 0.045; p.rz += b * Math.sin(w) * 0.045 * g; p.ladea += b * Math.sin(w * 0.5) * 0.11; p.cabeceo -= b * 0.06; p.vaiven = b * 0.3; }
};
function articula(m, p, anda) {
  if (m.testa) { m.testa.rotation.z = p.ladea; m.testa.rotation.x = p.cabeceo; m.testa.rotation.y = mx * 0.5; }
  m.patas?.forEach(f => {
    const paso = p.pasos || anda ? Math.max(0, Math.sin((p.fase ?? t * 11) + (f.ph > 0 ? 0 : Math.PI))) : 0, va = p.zanca && anda ? Math.cos(p.fase + (f.ph > 0 ? 0 : Math.PI)) * -p.zanca * (p.brio ?? paseo.brio) : 0;
    f.o.position.y = f.y + paso * (p.alza ?? 0.13); f.o.position.z = f.z + p.patasAdelante * 0.22 + va;
  });
}
// Camina a cualquier Mono fuera de casa. w = avance del paso, b = qué tanto va caminando, gira = hacia dónde mira
function andarFuera(m, e, x, z, w, b, gira, escala = 1) {
  const p = pose(), g = m.grupo, vuela = esVolador(e); p.fase = w; p.brio = b;
  if (Juego.fase(e) === 'bebé') { p.y += b * Math.abs(Math.sin(w)) * 0.05; p.rz += b * Math.sin(w) * 0.13; p.ladea = b * Math.sin(w + 0.9) * 0.16; }
  else CAMINAR[Juego.perso(e)](p, w, b, 1.2);
  const resp = Math.sin(t * 2.5 + (e.semilla % 7)) * 0.03, alto = vuela ? 0.22 + Math.sin(t * 3) * 0.04 : 0;
  g.position.set(x, (p.y + alto) * escala, z); g.rotation.set(p.rx, gira + p.ry, p.rz); g.userData.base ??= g.scale.clone(); const s = g.userData.base;
  g.scale.set(s.x * escala * (1 + p.sx - resp / 2), s.y * escala * (1 + p.sy + resp), s.z * escala * (1 + p.sx - resp / 2));
  const ojos = (t + e.semilla % 5) % 3.4 < 0.13 ? 0.1 : p.ojos ?? 1; m.ojos.forEach(o => o.scale.y = ojos); Facciones.mirar(m.ojos, luzPupila());
  const boca = p.boca || 'smile'; for (const k in m.boca) m.boca[k].visible = k === boca;
  m.brazos.forEach(k => k.g.rotation.z = k.base + k.ph * (p.colgar || 0) + (p.vaiven || 0) * Math.sin(w) + Math.sin(t * 2.6 + k.ph) * 0.08);
  m.alas.forEach(k => k.g.rotation.y = k.sx * (0.5 + Math.sin(t * 16) * 0.6)); if (m.cola) m.cola.rotation.y = Math.sin(t * 4) * 0.35;
  articula(m, p, b > 0.1); return p;
}
// Pupilas: chiquitas con sol, grandes de noche, enormes con comida o cariños, y un puntito del susto
const luzPupila = () => ({ noche: 1.42, tarde: 1.05 }[$('lcd').dataset.hora] ?? 0.72);
let pupila = 1, xAntes = 0;
function cuadroPupila(s) {
  const n = gesto?.n, k = gesto ? t - gesto.t0 : 9, a = accion?.id;
  const meta = n === 'sorpresa' && k < 0.9 ? 0.36 : n === 'enojo' || n === 'berrinche' || n === 'impaciente' ? 0.62 : a === 'comer' || !$('comidas').hidden ? 1.6 : a === 'mimo' || a === 'jugar' ? 1.55 : ['cosquillas', 'mariposa', 'festejo', 'curioso'].includes(n) ? 1.32 : luzPupila();
  pupila += (meta - pupila) * (meta < 0.5 ? 0.4 : 0.12); Facciones.mirar(c.ojos, pupila + (s.muerta ? 0 : Math.sin(t * 2.2) * 0.012));
}
function cuadroAnima() {
  const s = Juego.s;
  if (ocupado()) globo?.remove();
  mariposa.visible = false;
  if (lucha || mapa || pueblo || window.asomado?.()) return;
  const otros = pelea ? pelea.modelos : partida ? partida.modelos : lluvia ? [lluvia.m] : null;
  if (otros) { // en peleas y juegos: respiran y mueven la cabeza
    otros.forEach((m, i) => { const p = pose(); p.ladea = Math.sin(t * 2 + i * 2) * 0.08; p.pasos = lluvia ? 1 : 0; articula(m, p); });
    return;
  }
  if (!c || !s.nacida || s.muerta) return;
  const g = c.grupo, p = pose(), bebe = Juego.fase(s) === 'bebé', anda = paseo.brio > 0.15 || Math.abs(g.position.x - xAntes) > 0.003; xAntes = g.position.x;
  if (accion && accion !== antesAccion && ['comer', 'jugar', 'banar'].includes(accion.id)) { const id = accion.id; setTimeout(() => decirVoz(frase(id)), 700); }
  antesAccion = accion;
  if (!s.durmiendo) {
    if (porFestejar && !accion) { porFestejar = false; hacerGesto('festejo'); decirVoz('¡ganamos!', true, 'euforia'); }
    if (!gesto && !accion && t > proximoGesto) {
      const m = motivo();
      const ignorado = t - ultimoMimo > 75 && s.n.animo < 55;
      hacerGesto(m === 'malo' ? 'sentarse' : m === 'sueno' ? 'bostezo' : m === 'sucio' ? 'rascarse' : ignorado ? 'berrinche' : m === 'hambre' || m === 'triste' ? elegir(['enojo', 'sentarse']) : s.dulces > 1.5 ? 'hipo' : elegir(Juego.fase(s) === 'bebé' ? DE_BEBE : DE_CARACTER[Juego.perso(s)]));
      if (gesto.n === 'berrinche') decirVoz('¡hazme caso!', true, 'enojo');
      proximoGesto = t + 4 + Math.random() * 5;
    }
    if (t > proximaVoz) { proximaVoz = t + 11 + Math.random() * 14; s.sent ? decirVoz(elegir(['hmpf', 'sigo sentido', '…', 'ni me hables']), true, 'decepcion') : decirVoz(frase(motivo())); }
  } else if (t > proximaVoz) { proximaVoz = t + 9 + Math.random() * 8; decirVoz('zzz', false, 'dormido'); }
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
  if (paseo.brio > 0.02 && !gesto && !s.durmiendo) {
    const w = p.fase = paseo.fase, b = paseo.brio;
    if (bebe) { p.y += b * Math.abs(Math.sin(w)) * 0.05; p.rz += b * Math.sin(w) * 0.13; p.ladea = b * Math.sin(w + 0.9) * 0.16; p.brazo(0, 1.1 * b, 0.5); if (Math.random() < 0.004) hacerGesto('senton'); } // apenas aprende a caminar
    else if (s.clon?.gar && Math.random() < 0.003) { hacerGesto('senton'); decirVoz(elegir(['aú', 'kien puso eso aí', 'mi pata!', 'estoi vien']), true, 'decepcion'); }
    else CAMINAR[Juego.perso(s)](p, w, b, s.n.animo > 75 ? 1.25 : s.n.animo < 35 ? 0.5 : 1);
  }
  // sigue tu dedo con la mirada
  mx += ((mirada ?? 0) - mx) * 0.15;
  if (mirada !== null && !s.durmiendo) { g.rotation.y = mx * 0.7; p.ojos ??= 1.15; }
  g.position.x += p.x; g.position.y += p.y; g.rotation.x += p.rx; g.rotation.y += p.ry; g.rotation.z += p.rz;
  // la maroma gira desde el centro del cuerpo, no desde los pies
  g.position.y += 0.8 * (1 - Math.cos(p.rx)); g.position.z = -0.8 * Math.sin(p.rx);
  if (t < hablando) { p.cabeceo += Math.sin(t * 28) * 0.07; g.scale.y += Math.abs(Math.sin(t * 14)) * 0.03; }
  g.scale.x += p.sx; g.scale.z += p.sx; g.scale.y += p.sy;
  if (p.ojos !== null) c.ojos.forEach(o => o.scale.y = p.ojos);
  cuadroPupila(s);
  const boca = t < hablando ? (Math.sin(t * 28) > 0 ? 'open' : 'smile') : p.boca;
  if (boca && c.boca[boca]) for (const k in c.boca) c.boca[k].visible = k === boca;
  c.brazos.forEach(b => { const lado = b.ph > 0 ? 1 : 0; if (p.brazos[lado]) b.g.rotation.z = b.base + b.ph * p.brazos[lado]; });
  // al caminar los brazos cuelgan o se balancean encontrados
  if (p.colgar || p.vaiven) c.brazos.forEach(b => { b.g.rotation.z += b.ph * (p.colgar || 0) + (p.vaiven || 0) * Math.sin(p.fase); });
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
