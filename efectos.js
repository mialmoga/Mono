// Sonidos 8 bits, partículas y animación de la arena.
let audio = null, mudo = false;
try { mudo = localStorage.getItem('tama-mudo') === '1'; } catch {}
addEventListener('pointerdown', () => { try { audio ??= new AudioContext(); audio.resume(); } catch {} });

// nota(frecuencia inicial, final, duración, espera, onda)
function nota(f0, f1, dur, espera = 0, onda = 'square') {
  if (mudo || !audio) return;
  const o = audio.createOscillator(), v = audio.createGain(), ini = audio.currentTime + espera;
  o.type = onda; o.frequency.setValueAtTime(f0, ini); o.frequency.exponentialRampToValueAtTime(f1, ini + dur);
  v.gain.setValueAtTime(0.08, ini); v.gain.exponentialRampToValueAtTime(0.001, ini + dur);
  o.connect(v).connect(audio.destination); o.start(ini); o.stop(ini + dur); o.onended = () => v.disconnect();
}
const CUIDADOS = { comer: [180, 150, 180], dormir: [520, 390, 260], jugar: [523, 659, 523, 784], banar: [1200, 1400, 1000, 1500], entrenar: [392, 523, 659], mimo: [1047, 1319], nace: [523, 659, 784, 1047, 784, 1047], no: [220, 165] };
function sonar(id) {
  try { audio ??= new AudioContext(); audio.resume(); } catch {}
  CUIDADOS[id]?.forEach((f, i) => nota(f, f, 0.08, i * 0.09));
}
const SONIDOS = {
  entrada: () => [262, 392, 523].forEach((f, i) => nota(f, f, 0.1, i * 0.12)),
  golpe: () => nota(220, 60, 0.15),
  critico: () => { nota(880, 110, 0.3, 0, 'sawtooth'); nota(160, 40, 0.3, 0.08); },
  esquiva: () => nota(300, 900, 0.15, 0, 'triangle'),
  falla: () => nota(200, 100, 0.3, 0, 'triangle'),
  gana: () => [523, 659, 784, 659, 784, 1047].forEach((f, i) => nota(f, f, i === 5 ? 0.4 : 0.12, i * 0.13))
};

const chispas = [], geoChispa = new THREE.OctahedronGeometry(0.09);
function explotar(x, y, z, colores, n, fuerza = 2.5) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(geoChispa, new THREE.MeshBasicMaterial({ color: colores[i % colores.length] }));
    m.position.set(x, y, z); escena.add(m);
    chispas.push({ m, vida: 0.7, v: [(Math.random() - 0.5) * fuerza, Math.random() * fuerza, (Math.random() - 0.5) * fuerza] });
  }
}
function moverChispas(dt) {
  for (let i = chispas.length - 1; i >= 0; i--) {
    const c = chispas[i];
    c.vida -= dt; c.v[1] -= 5 * dt;
    c.m.position.x += c.v[0] * dt; c.m.position.y += c.v[1] * dt; c.m.position.z += c.v[2] * dt;
    c.m.scale.setScalar(Math.max(0.01, c.vida / 0.7));
    if (c.vida <= 0) { escena.remove(c.m); c.m.material.dispose(); chispas.splice(i, 1); }
  }
}

function letrero(texto, lado, grande) {
  const d = document.createElement('div');
  d.className = 'dano' + (grande ? ' grande' : ''); d.textContent = texto;
  d.style.left = (lado ? 72 : 28) + '%';
  $('pantalla').append(d); setTimeout(() => d.remove(), 900);
}
function destello() {
  const d = document.createElement('div'); d.className = 'destello';
  $('pantalla').append(d); setTimeout(() => d.remove(), 250);
}

// ATAQUES por tipo de criatura. a = atacante, d = 1 hacia la derecha o -1, f = avance del turno (impacto en 0.5)
const ida = f => Math.sin(Math.min(1, f) * Math.PI); // va y regresa
const ATAQUES = {
  peludo: (a, d, f) => { // zarpazo: salto con giro
    a.position.x += d * ida(f) * 1.6; a.position.y = ida(f) * 0.6; a.rotation.z = -d * ida(f) * 0.6;
    if (f > 0.45 && f < 0.6) for (let i = -1; i <= 1; i++) explotar(a.position.x + d * 0.5, 1 + i * 0.25, 0.6, ['#ffffff'], 1, 0.3);
  },
  gota: (a, d, f) => { // aplastón desde el cielo
    const x = Math.min(1, f * 2), vuelta = Math.max(0, f * 2 - 1);
    a.position.x += d * 2.1 * (x - vuelta);
    a.position.y = f < 0.5 ? Math.sin(x * Math.PI * 0.75) * 2 : 0;
    if (f > 0.45 && f < 0.65) a.scale.set(1.15, 0.45, 1.15);
  },
  dino: (a, d, f) => { // bocanada de fuego
    a.rotation.x = f < 0.2 ? -f : 0;
    if (f > 0.2 && f < 0.55) explotar(a.position.x + d * (0.5 + (f - 0.2) * 4.5), 0.95, 0.3, ['#ff5a2b', '#ffb52b', '#ffe85c'], 3, 0.7);
  },
  otro: (a, d, f) => { a.position.x += d * ida(f) * 1.4; } // tipos nuevos sin ataque propio
};

// Ataques extra para que no todas las peleas se vean igual
const EXTRAS = [
  (a, d, f) => { // rayo
    a.rotation.x = -ida(f) * 0.3;
    if (f > 0.25 && f < 0.55) for (let i = 0; i < 5; i++) explotar(a.position.x + d * (0.5 + i * 0.4), 0.9 + Math.sin(f * 90 + i * 2) * 0.18, 0.4, ['#9fefff', '#ffffff'], 1, 0.2);
  },
  (a, d, f) => { // lluvia de cristales sobre el rival
    a.position.y = ida(f) * 0.35; a.rotation.y += f * 12;
    if (f > 0.25 && f < 0.55) explotar(a.position.x + d * 2.3 + (Math.random() - 0.5), 2.6 - (f - 0.25) * 6, 0.4, ['#c08bff', '#ff8ad1', '#ffffff'], 3, 0.8);
  },
  (a, d, f) => { // embestida giratoria
    a.position.x += d * ida(f) * 1.7; a.rotation.z = -d * f * 12.56;
    if (f > 0.15 && f < 0.8) explotar(a.position.x - d * 0.3, 0.3, 0.3, ['#d8c9a0', '#ffffff'], 1, 0.8);
  }
];
const INTRO = 1.5, TURNO = 1.2;
let antes = 0;
function limpiarEfectos() {
  moverChispas(9);
  window.Drama?.quitar(); window.Magia?.apagar(); document.querySelectorAll('.gritazo').forEach(e => e.remove());
  camara.position.set(0, 2.1, 6.4);
  document.querySelectorAll('.dano,.destello').forEach(e => e.remove());
}

function cuadroPelea() {
  const { res, modelos, quienes } = pelea;
  const dt = Math.min(0.05, t - antes); antes = t;
  // los críticos y el golpe que remata duran más: primero cargan y luego sueltan
  if (!pelea.guion) {
    let criticos = 0, desde = INTRO;
    pelea.elementos = quienes.map(e => Magia.elemento(e)); Magia.calentar(...pelea.elementos);
    pelea.guion = res.turnos.map((tu, n) => {
      const remate = n === res.turnos.length - 1 && tu.dano > 0;
      const tipo = remate ? 'remate' : tu.arma || tu.bloqueo ? '' : tu.tipo === 'critico' && criticos++ < 2 ? 'escena' : tu.dano && (n % 3 === 2 || tu.tipo === 'critico') ? 'poder' : '';
      const carga = tipo === 'remate' ? Drama.PUM : tipo === 'escena' ? 1 : 0, resto = tipo === 'remate' ? Drama.EPILOGO - Drama.PUM : tipo ? 1.5 : TURNO;
      const paso = { desde, carga, resto, tipo }; desde += carga + resto; return paso;
    });
    pelea.hasta = desde;
  }
  const total = t - pelea.t0;
  let i = total < INTRO ? -1 : pelea.guion.findIndex(p => total < p.desde + p.carga + p.resto);
  if (i < 0 && total >= INTRO) i = res.turnos.length;
  const paso = pelea.guion[i], turno = res.turnos[i];
  const cargando = paso && total - paso.desde < paso.carga;
  const f = !paso ? 0 : cargando ? 0 : (total - paso.desde - paso.carga) / (paso.tipo === 'remate' ? 2.4 : paso.resto);
  let magia = null, cerca = 0, foco = 0; const ultimo = pelea.guion.at(-1), s = ultimo?.tipo === 'remate' ? total - ultimo.desde : -1, enDrama = s >= 0 && s < Drama.FIN; if (enDrama && !pelea.drama) pelea.drama = Drama.auto(pelea);
  modelos.forEach((m, k) => {
    const g = m.grupo;
    g.position.set(k ? 1.15 : -1.15, 0, 0); g.rotation.set(0, k ? -1 : 1, 0); g.scale.setScalar(0.8);
    m.ojos.forEach(o => o.scale.y = t % 3.1 < 0.12 ? 0.1 : 1);
    if (total < INTRO) { // caen del cielo
      const c = Math.min(1, Math.max(0, total - k * 0.25) / 0.8);
      g.position.y = (1 - c * c) * 4;
      if (c === 1) g.position.y = Math.abs(Math.sin((total - 0.8 - k * 0.25) * 9)) * Math.max(0, 1.3 - total) * 0.4;
    }
  });
  let temblor = 0;
  if (!pelea.entro) { pelea.entro = true; SONIDOS.entrada(); }
  if (turno && total >= INTRO) {
    const q = turno.quien, a = modelos[q].grupo, otro = modelos[1 - q].grupo, d = q ? -1 : 1;
    const el = pelea.elementos[q];
    if (paso.tipo && paso.tipo !== 'remate' && pelea.gritado !== i) {
      pelea.gritado = i;
      Magia.grito(paso.tipo === 'remate' ? el.final : el.ataque, el);
      nota(180, 720, paso.carga ? 0.7 : 0.25); if (!mudo && audio) Voces.decir(audio, quienes[q], paso.carga ? 'rugido' : 'enojo', 0.8);
    }
    if (cargando) { // tiembla y se levanta mientras junta energía
      const k = (total - paso.desde) / paso.carga;
      a.position.y = k * 0.35; a.position.x += Math.sin(t * 60) * 0.03 * k; a.scale.setScalar(0.8 + k * 0.12);
      cerca = Math.sin(Math.min(1, k * 1.2) * Math.PI / 2); foco = a.position.x;
      magia = [el, 0, k, a.position, otro.position];
    } else if (paso.tipo === 'remate' || paso.tipo) {
      a.position.y = ida(f) * 0.3; a.rotation.x = -ida(f) * 0.25; a.position.x += d * ida(f) * 0.35;
      magia = [el, paso.tipo === 'remate' ? 2 : 1, f, { x: q ? 1.15 : -1.15, y: 0.1, z: 0 }, { x: q ? -1.15 : 1.15, y: 0, z: 0 }];
    } else if (turno.arma) { // cohete
      a.position.x -= d * (f > 0.12 && f < 0.5 ? 0.22 * (1 - (f - 0.12) / 0.38) : 0); if (f > 0.12 && !pelea.cohete && pelea.visto < i) { pelea.cohete = Pro.cohete(); escena.add(pelea.cohete); Pro.SON.lanza(); if (a.userData.arma) a.userData.arma.golpe = t; }
      if (pelea.cohete) { const k = Math.min(1, (f - 0.12) / 0.38); pelea.cohete.position.set(a.position.x + d * 0.5 + (otro.position.x - a.position.x - d * 0.5) * k, 1 + Math.sin(k * 3.14) * 0.25, 0.4); pelea.cohete.rotation.z = d > 0 ? 0 : Math.PI; if (Math.random() < 0.6) explotar(pelea.cohete.position.x - d * 0.3, pelea.cohete.position.y, 0.4, ['#ffffff', '#c9c6d8'], 1, 0.5); if (f >= 0.5) { soltar(pelea.cohete); pelea.cohete = null; Pro.bum(otro.position.x, 0.9); } }
    } else (i % 3 === 2 ? EXTRAS[i % EXTRAS.length] : ATAQUES[modelos[q].tipoId] || ATAQUES.otro)(a, d, f);
    if (turno.tipo === 'falla' && !cargando) { a.position.set(q ? 1.15 : -1.15, 0, 0); a.rotation.z = ida(f) * 0.9; }
    if (turno.tipo === 'esquiva' && f > 0.25) { otro.position.z = -ida((f - 0.25) * 1.5) * 1.6; otro.position.y = ida((f - 0.25) * 1.5) * 0.7; }
    const golpeado = turno.dano && !turno.bloqueo && f >= 0.5;
    if (golpeado && f < 0.85) {
      otro.position.x += d * (0.85 - f) * 0.8 + Math.sin(t * 70) * 0.08;
      otro.scale.set(0.9, 0.65, 0.9);
      temblor = (0.85 - f) * (paso.tipo === 'remate' ? 1 : turno.tipo === 'critico' ? 0.6 : 0.2);
    }
    if (f >= 0.5 && pelea.visto < i) {
      pelea.visto = i;
      const yo = modelos[q].nombre, el = modelos[1 - q].nombre;
      $('info').textContent = { golpe: `${yo} pega.`, critico: `¡Crítico de ${yo}!`, esquiva: `${el} esquiva.`, falla: `${yo} falla.` }[turno.tipo];
      if (turno.bloqueo) { Pro.SON.clanc(); if (otro.userData.arma) otro.userData.arma.golpe = t; pelea.firmes[1 - q] = turno.bloqueo - 1; $('info').textContent = turno.bloqueo > 1 ? `¡El escudo de ${el} aguantó!` : `¡Se rompió el escudo de ${el}!`; if (turno.bloqueo === 1) Pro.rompe(otro.position.x - d * 0.5, 0.8); } else { SONIDOS[turno.tipo](); if (turno.arma) $('info').textContent = `¡Bazucazo de ${yo}!`; }
      if (turno.dano) {
        if (!mudo && audio) Voces.decir(audio, quienes[1 - q], 'dolor', 0.7, 0.05);
        letrero('-' + turno.dano, 1 - q, turno.tipo === 'critico');
        explotar(otro.position.x, 1, 0.6, ['#fff27a', '#ffffff', '#ff5d8f'], turno.tipo === 'critico' ? 30 : 12, 3.5);
        if (turno.tipo === 'critico' && !paso.tipo) destello(); // con poder, el brillo ya lo pone el shader
      } else letrero(turno.tipo === 'falla' ? '¡Ups!' : '¡Fiu!', turno.tipo === 'falla' ? q : 1 - q);
      [...$('vidas').children].forEach((b, k) => b.lastChild.style.setProperty('--v', 100 * turno.vida[k] / res.max[k] + '%'));
    }
  } else if (i >= res.turnos.length) {
    const g = res.ganador, w = modelos[g].grupo, l = modelos[1 - g];
    w.position.y = Math.abs(Math.sin(t * 5)) * 0.6; w.rotation.y += Math.sin(t * 2.5) * 0.9;
    l.grupo.rotation.z = g ? -1.3 : 1.3; l.grupo.position.y = 0.45; Drama.tirar({ m: l }, pelea.drama?.caido); if (pelea.riesgo === 'muerte') { w.position.y = 0; w.rotation.set(0.12, 0, 0); } l.ojos.forEach(o => o.scale.y = 0.1);
    if (!pelea.fin) {
      pelea.fin = true; Juego.registrarPelea(quienes[g], quienes[1 - g]);
      $('info').textContent = `¡Gana ${modelos[g].nombre}! ${pelea.nota || ''}${Rivales.finAuto(quienes, g)}`; $('salida').hidden = false; if (!pelea.drama) { SONIDOS.gana(); if (!mudo && audio) Voces.decir(audio, quienes[g], 'euforia', 0.8, 0.9); }
    }
    if (!enDrama && pelea.riesgo !== 'muerte' && Math.random() < 0.12) explotar(w.position.x, 2.3, 0.3, ['#ff5d8f', '#ffd93d', '#6ee7ff', '#9dff7a'], 5, 1.8);
  }
  pelea.firmes ??= quienes.map(() => 3); modelos.forEach((m, k) => Pro.mover(m.grupo, { firmes: pelea.firmes[k], cubre: turno?.bloqueo && turno.quien !== k, dispara: turno?.arma && turno.quien === k }));
  camara.position.set(foco * cerca * 0.55 + (Math.random() - 0.5) * temblor, 2.1 - cerca * 0.35 + (Math.random() - 0.5) * temblor, 6.4 - cerca * 1.7);
  if (enDrama) Drama.cuadro(s); else { if (Drama.de) Drama.quitar(); if (magia) Magia.cuadro(...magia); else Magia.apagar(); }
  moverChispas(dt);
}

const pintarSonido = () => $('sonido').textContent = mudo ? 'Sonido: no' : 'Sonido: sí';
$('sonido').onclick = () => { mudo = !mudo; try { localStorage.setItem('tama-mudo', mudo ? '1' : '0'); } catch {} pintarSonido(); };
pintarSonido();
