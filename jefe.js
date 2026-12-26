// Jefe entre dos: los dos Monos, cada quien en su teléfono, contra un monstruo gigante.
// El que creó la sala simula la pelea; el otro manda sus controles y la dibuja.
// Si los dos sueltan su poder casi al mismo tiempo, se combinan.
(() => {
  const JEFES = ['GOLEMOTE', 'PANZÓN', 'TRAGALUZ', 'DOÑA MUELAS', 'EL CHAMUCO'];
  const VIDA_JEFE = 520, TIEMPO = 100, JUNTAR = 1.8; // segundos para que el otro se sume a tu poder
  const NOMBRE = { fuego: 'LUMBRE', agua: 'MAREA', rayo: 'TRUENO', hielo: 'HELADA', planta: 'SELVA', sombra: 'SOMBRA', cosmico: 'ESTRELLAS', cristal: 'PRISMA' };
  const PAREJAS = { 'agua+fuego': 'NUBE DE VAPOR', 'agua+rayo': 'ELECTROCHOQUE', 'fuego+hielo': 'CHOQUE TÉRMICO', 'agua+hielo': 'AVALANCHA', 'fuego+planta': 'INCENDIO VERDE', 'agua+planta': 'PANTANO VIVIENTE', 'fuego+rayo': 'PLASMA', 'cristal+rayo': 'ARCOÍRIS ELÉCTRICO', 'cosmico+sombra': 'FIN DEL UNIVERSO', 'fuego+sombra': 'LUMBRE NEGRA', 'cristal+hielo': 'PALACIO DE HIELO', 'cosmico+fuego': 'LLUVIA DE SOLES' };
  const combinado = (a, b) => `¡${a === b ? 'DOBLE ' + NOMBRE[a] : PAREJAS[[a, b].sort().join('+')] || NOMBRE[a] + ' CON ' + NOMBRE[b]}!`;

  let invitado = null, miInvita = null; // lo que mandó el otro y lo que mandé yo
  const boton = $('jefe');
  const pintarBoton = () => { boton.textContent = invitado ? '¡Unirme al jefe!' : 'Jefe entre dos'; boton.classList.toggle('lista', !!invitado); };

  function miMono() {
    Juego.avanzar();
    const e = Juego.todas.find(x => String(x.id) === $('mia').value);
    if (!e || !Juego.puedePelear(e)) return void redDice('Necesitas una criatura despierta y con energía.');
    return JSON.parse(JSON.stringify(e));
  }
  boton.onclick = () => {
    if (ocupado()) return;
    const mio = miMono();
    if (!mio) return;
    if (!invitado) { miInvita = mio; Red.enviar({ t: 'jefe', k: 'invita', mono: mio }); return redDice('Invitación enviada. Espera a tu equipo…'); }
    const otro = invitado; invitado = null; pintarBoton();
    if (host) arrancar(mio, otro); else Red.enviar({ t: 'jefe', k: 'va', mono: mio });
  };

  function leer(e) { try { return Juego.leer(JSON.stringify({ app: 'mono', v: 1, criaturas: [e] }))[0]; } catch { return null; } }
  window.mensajeJefe = m => {
    const no = () => Red.enviar({ t: 'jefe', k: 'no' });
    if (m.k === 'no') { miInvita = invitado = null; pintarBoton(); return redDice('No se hizo lo del jefe.'); }
    if (m.k === 'ini') { // solo la visita
      const a = leer(m.a), b = leer(m.b);
      if (!host && a && b && !ocupado()) { miInvita = invitado = null; pintarBoton(); empezar(a, b, 'visita', m.s >>> 0); }
      return;
    }
    const mono = leer(m.mono);
    if (!mono) return;
    if (m.k === 'invita') {
      if (ocupado() || window.hayMesa?.()) return no();
      invitado = mono; miInvita = null; irA('pelear'); $('red').hidden = false; llenar(); pintarBoton(); sonar('nace');
      redDice(`¡${nombreDe(mono)} quiere pelear contra un JEFE contigo! Elige tu Mono y toca «Unirme».`);
    } else if (m.k === 'va') { // le contestaron a quien creó la sala
      if (!host || !miInvita) return no();
      const mio = miInvita; miInvita = null;
      const real = Juego.todas.find(e => e.id === mio.id);
      if (ocupado() || !real || !Juego.puedePelear(real)) return no();
      arrancar(mio, mono);
    }
  };
  // si quien contestó el saludo invitó, el anfitrión arranca al tocar «Unirme»
  function arrancar(mio, otro) {
    const s = crypto.getRandomValues(new Uint32Array(1))[0];
    Red.enviar({ t: 'jefe', k: 'ini', a: mio, b: otro, s });
    empezar(mio, otro, 'host', s);
  }

  function empezar(a, b, red, semilla) {
    irA(null); cerrar(); accion = null;
    lucha = { jefe: true, p: [], tiros: [], red, yo: red === 'visita' ? 1 : 0, ev: red === 'host' ? [] : null, envio: 0, remoto: { x: 0, y: 0 }, queda: TIEMPO, intro: 2, fin: null, antes: performance.now(), temblor: 0, fx: null, piedras: [], plan: null, reloj: 2.5 };
    const L = lucha;
    L.p = [peleador(a, 0), peleador(b, 1)];
    L.p.forEach((f, i) => Object.assign(f, { x: i ? 1.4 : -1.4, carga: 0, rev: 0, inmune: 0 }));
    L.agua = L.p.every(f => esAcuatico(f.e));
    if (!L.agua) L.p.forEach(f => Mar.pecera(f.m, f.e));
    const m = Criaturas.crear(semilla, null); m.grupo.scale.multiplyScalar(1.6); escena.add(m.grupo);
    m.ojos.forEach(o => { // cejas de pocos amigos
      const ceja = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.06), new THREE.MeshBasicMaterial({ color: '#2a1420' }));
      ceja.position.set(o.position.x, o.position.y + o.userData.r * 0.95, o.position.z + o.userData.r * 0.45 + 0.03); ceja.rotation.z = Math.sign(o.position.x || 1) * 0.45; o.parent.add(ceja);
    });
    L.boss = { m, nombre: JEFES[semilla % JEFES.length], x: 0, y: 0, vida: VIDA_JEFE, escala: m.grupo.scale.x, golpeado: 0, meta: 0 };
    document.body.classList.add('peleando'); $('vidas').hidden = $('mando').hidden = $('salida').hidden = false; $('btns').style.visibility = 'hidden';
    const barras = $('vidas');
    barras.append(Object.assign(barras.lastElementChild.cloneNode(true), { className: 'barra extra' }));
    [L.boss.nombre, L.p[0].m.nombre, L.p[1].m.nombre].forEach((n, i) => barras.children[i].firstChild.textContent = n);
    barras.children[0].classList.add('delJefe');
    Magia.calentar(...L.p.map(f => f.el)); marcador(); SONIDOS.entrada(); Magia.grito(`¡${L.boss.nombre}!`, { colores: ['#d61f3a'] });
  }
  function salir() {
    const L = lucha;
    L.p.forEach(f => soltar(f.m.grupo)); soltar(L.boss.m.grupo); L.tiros.forEach(o => soltar(o.o)); L.piedras.forEach(o => soltar(o.o));
    lucha = null; limpiarEfectos();
    const barras = $('vidas'); barras.querySelector('.extra')?.remove(); barras.children[0].classList.remove('delJefe');
    document.body.classList.remove('peleando'); barras.hidden = $('salida').hidden = $('mando').hidden = true; $('btns').style.visibility = '';
    cambiar();
  }

  // --- efectos que también se repiten en el otro teléfono ---
  FX.grito = (texto, color) => Magia.grito(texto, { colores: [color] });
  FX.aviso = texto => letrero(texto, 0, true);

  const vivo = f => f.vida > 0;
  function pegarJefe(i, base, empuja) {
    const L = lucha, f = L.p[i], B = L.boss;
    const d = Math.round(base * (1 + (f.e.fuerza || 5) * 0.025) * (f.e.poder === 'fuerza' ? 1.35 : 1));
    B.vida = Math.max(0, B.vida - d); B.golpeado = 0.18;
    f.poder = Math.min(100, f.poder + d * (empuja ? 1.8 : 0));
    ver('letrero', '-' + d, i, d >= 20);
    ver('explotar', B.x + Math.sign(f.x - B.x) * 0.55, 0.8 + f.y, 0.9, ['#fff27a', '#ffffff', '#ff5d8f'], 8 + Math.min(20, d), 3);
    ver('son', 'golpe');
  }
  function pegarMono(i, base, desde) {
    const L = lucha, f = L.p[i];
    if (!vivo(f) || f.inmune > 0 || f.carga > 0 || L.fx) return;
    let d = base * 30 / (30 + (f.e.defensa || 5) * 0.5) * (f.cubre ? 0.25 : 1) * (f.e.poder === 'escudo' ? 0.65 : 1); const hierro = !f.cubre && f.firmes > 0; if (hierro) { d *= 0.15; f.firmes--; ver('arma', i, 'clanc'); if (!f.firmes) ver('rompe', f.x, 0.8 + f.y); }
    d = Math.max(1, Math.round(d)); f.vida = Math.max(0, f.vida - d); f.inmune = 0.6;
    f.poder = Math.min(100, f.poder + d * 1.4);
    ver('letrero', f.cubre ? 'Bloqueo' : hierro ? '¡CLANC!' : '-' + d, i, false);
    if (!f.cubre && !hierro) { f.aturdido = 0.3; f.acto = null; f.x += (Math.sign(f.x - desde) || 1) * 0.3; }
    L.temblor = 0.2; ver('son', f.cubre ? 'esquiva' : 'golpe');
    if (!vivo(f)) { f.acto = null; f.carga = 0; f.rev = 0; ver('aviso', '¡Levántalo!'); }
  }

  function atacar(i, tipo) {
    const L = lucha, f = L.p[i];
    if (L.fin !== null || L.intro > 0 || !vivo(f) || f.carga > 0 || f.aturdido > 0 || L.fx?.k === 'juntos') return;
    if (tipo === 'bazuca') { if (!(f.balas > 0) || f.libre > 0) return; f.balas--; f.libre = 0.9; ver('arma', i, 'lanza'); pegarJefe(i, 24, true); ver('bum', L.boss.x, 1.1); L.temblor = 0.35; return; }
    if (tipo === 'especial') {
      if (f.poder < 100) return;
      const o = L.p[1 - i];
      f.poder = 0; f.acto = null;
      if (o.carga > 0) { // ¡combinado!
        o.carga = 0; L.fx = { k: 'juntos', i: 1 - i, t: 0, dur: 3, dio: false };
        ver('grito', combinado(o.el.id, f.el.id), o.el.colores[0]); ver('son', 'critico');
        return;
      }
      f.carga = JUNTAR; ver('grito', '¡JÚNTENSE!', f.el.colores[0]); ver('son', 'critico');
      return;
    }
    if (f.acto || f.libre > 0) return;
    f.acto = tipo; f.libre = GOLPES[tipo].espera; f.t = 0; f.dio = false;
  }

  function pasoMono(i, mando, dt) {
    const L = lucha, f = L.p[i], B = L.boss, o = L.p[1 - i];
    f.libre -= dt; f.aturdido -= dt; f.inmune -= dt;
    f.cubre = vivo(f) && mando.y > 0.5 && !f.acto && f.aturdido <= 0 && f.y === 0;
    if (vivo(f) && !f.acto && f.aturdido <= 0 && !f.cubre && !f.carga) {
      f.x += mando.x * (1.8 + (f.e.velocidad || 5) * 0.03) * (L.agua ? 1.35 : 1) * dt;
      saltar(f, mando, 5.6);
    }
    caer(f, mando, dt);
    f.x = Math.max(-1.6, Math.min(1.6, f.x));
    if (f.y < 0.25 && vivo(f) && Math.abs(f.x - B.x) < 0.85) f.x = B.x + (f.x < B.x ? -0.85 : 0.85);
    // levantar al compañero: agachado a su lado
    if (!vivo(o) && f.cubre && Math.abs(f.x - o.x) < 0.8) {
      o.rev += dt;
      if (o.rev > 1.5) { o.vida = Math.round(o.max * 0.4); o.rev = 0; o.inmune = 2; ver('aviso', '¡De vuelta!'); ver('son', 'gana'); ver('explotar', o.x, 0.8, 0.5, ['#9dff7a', '#ffffff'], 18, 2.5); }
    }
    if (f.carga > 0) {
      f.carga -= dt;
      if (f.carga <= 0) { f.carga = 0; L.fx = { k: 'solo', i, t: 0, dur: 1.2, dio: false }; ver('grito', f.el.ataque, f.el.colores[0]); }
    }
    if (!f.acto) return;
    f.t += dt;
    const g = GOLPES[f.acto];
    if (!f.dio && f.t >= g.pega) { f.dio = true; if (Math.abs(B.x - f.x) < g.alcance + 0.65 && f.y - B.y < 1.3) pegarJefe(i, f.acto === 'patada' ? 9 : 5, true); }
    if (f.t >= g.dur) f.acto = null;
  }

  // --- el jefe: avisa y luego pega ---
  const ATAQUES = { pisa: '¡Va a pisar! ¡Salta!', escupe: '¡Escupe! ¡Salta o cúbrete!', rocas: '¡Piedras! ¡Muévete!', manotazo: '¡Manotazo!' };
  function pasoJefe(dt) {
    const L = lucha, B = L.boss, furia = B.vida < VIDA_JEFE * 0.4;
    B.golpeado -= dt;
    if (!L.plan) {
      B.x += Math.max(-0.35 * dt, Math.min(0.35 * dt, B.meta - B.x));
      if ((L.reloj -= dt) > 0) return;
      const vivos = L.p.map((f, i) => i).filter(i => vivo(L.p[i]));
      if (!vivos.length) return;
      const a = vivos[Math.random() * vivos.length | 0];
      const cerca = L.p.some(f => vivo(f) && Math.abs(f.x - B.x) < 1.25);
      const opciones = ['pisa', 'escupe', 'rocas', ...(cerca ? ['manotazo', 'manotazo'] : [])];
      L.plan = { k: opciones[Math.random() * opciones.length | 0], a, t: 0, hecho: 0 };
      if (L.plan.k === 'rocas') L.plan.xs = L.p.filter(vivo).map(f => f.x);
      if (L.plan.k === 'manotazo') L.plan.lado = Math.sign(L.p.find(f => vivo(f) && Math.abs(f.x - B.x) < 1.25).x - B.x) || 1;
      ver('aviso', ATAQUES[L.plan.k]); ver('nota', 160, 90, 0.3);
      return;
    }
    const q = L.plan; q.t += dt;
    const aviso = furia ? 0.6 : 0.85;
    if (q.t < aviso) { if (q.k === 'rocas' && Math.random() < 0.4) q.xs.forEach(x => ver('explotar', x, 0.05, 0.3, ['#d8c9a0'], 2, 0.8)); return; }
    const t2 = q.t - aviso;
    let listo = false;
    if (q.k === 'pisa') {
      B.y = Math.max(0, Math.sin(Math.min(1, t2 / 0.55) * Math.PI) * 0.8);
      if (t2 >= 0.55 && !q.hecho) {
        q.hecho = 1; L.temblor = 0.45; ver('son', 'golpe');
        for (const s of [-1, 1]) for (let k = 1; k < 5; k++) ver('explotar', B.x + s * k * 0.45, 0.1, 0.5, ['#d8c9a0', '#ffffff'], 6, 2);
        L.p.forEach((f, i) => { if (f.y < 0.3) pegarMono(i, 18, B.x); });
      }
      listo = t2 > 0.9;
    } else if (q.k === 'escupe') {
      if (t2 > q.hecho * 0.28 && q.hecho < (furia ? 5 : 3)) {
        const lado = Math.sign(L.p[q.a].x - B.x) || 1;
        proyectil(0, q.hecho % 2 ? '#b6ff3a' : '#ff3df0', B.x + lado * 0.65, 0.65, lado * 3.2, 0, 11); q.hecho++; ver('nota', 500, 200, 0.12);
      }
      listo = t2 > 1.6;
    } else if (q.k === 'rocas') {
      if (!q.hecho) {
        q.hecho = 1;
        const xs = furia ? [...q.xs, ...q.xs.map(x => x + (x > 0 ? -0.7 : 0.7))] : q.xs;
        for (const x of xs) L.piedras.push(piedra(x, 3.4));
      }
      listo = t2 > 1.1;
    } else {
      if (!q.hecho && t2 >= 0.1) {
        q.hecho = 1;
        for (let k = 0; k < 4; k++) ver('explotar', B.x + q.lado * (0.6 + k * 0.22), 0.6, 0.8, ['#ffffff', '#ff8a5b'], 5, 2);
        L.p.forEach((f, i) => { const d = (f.x - B.x) * q.lado; if (d > 0 && d < 1.4 && f.y < 0.8) pegarMono(i, 20, B.x); });
      }
      listo = t2 > 0.5;
    }
    if (listo) { L.plan = null; B.y = 0; B.meta = (Math.random() - 0.5) * 0.9; L.reloj = (furia ? 1 : 1.7) + Math.random() * 0.6; }
  }
  function piedra(x, y) {
    const o = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22), new THREE.MeshBasicMaterial({ color: '#a08f7a' }));
    o.position.set(x, y, 0.2); escena.add(o); return { o, vy: -1 };
  }

  function pasoCosas(dt) {
    const L = lucha;
    for (let i = L.tiros.length - 1; i >= 0; i--) {
      const s = L.tiros[i];
      s.o.position.x += s.vx * dt; s.o.rotation.y += dt * 10;
      const j = L.p.findIndex(f => vivo(f) && Math.abs(s.o.position.x - f.x) < 0.4 && s.o.position.y > f.y && s.o.position.y < f.y + 1.1);
      if (j >= 0) pegarMono(j, s.base, L.boss.x);
      if (j >= 0 || Math.abs(s.o.position.x) > 3) { soltar(s.o); L.tiros.splice(i, 1); }
    }
    for (let i = L.piedras.length - 1; i >= 0; i--) {
      const s = L.piedras[i];
      s.vy -= 7 * dt; s.o.position.y += s.vy * dt; s.o.rotation.x += dt * 6;
      const j = L.p.findIndex(f => vivo(f) && Math.abs(s.o.position.x - f.x) < 0.38 && s.o.position.y < f.y + 1.1);
      if (j >= 0) pegarMono(j, 17, s.o.position.x);
      if (j >= 0 || s.o.position.y < 0.1) { ver('explotar', s.o.position.x, Math.max(0.1, s.o.position.y), 0.4, ['#d8c9a0', '#8a7b68'], 8, 2); soltar(s.o); L.piedras.splice(i, 1); }
    }
  }
  function pasoPoder(dt) {
    const L = lucha, h = L.fx;
    if (!h) return;
    h.t += dt;
    if (!h.dio && h.t > h.dur * (h.k === 'juntos' ? 0.55 : 0.48)) {
      h.dio = true; L.temblor = h.k === 'juntos' ? 0.6 : 0.3; ver('son', 'golpe');
      if (h.k === 'juntos') { pegarJefe(h.i, 60, false); pegarJefe(1 - h.i, 60, false); } else pegarJefe(h.i, 34, false);
    }
    if (h.t > h.dur) L.fx = null;
  }

  function cuadro() {
    const L = lucha, ahora = performance.now(), dt = Math.min(0.05, (ahora - L.antes) / 1000); L.antes = ahora;
    const B = L.boss;
    if (L.fin === null && L.red === 'visita') remoto(dt);
    else if (L.fin === null) {
      if (L.intro > 0) { L.intro -= dt; $('info').textContent = L.intro > 0.6 ? '¿Listos, equipo?' : '¡A DARLE!'; }
      else {
        const mio = { x: Math.max(-1, Math.min(1, palanca.x + (teclas.ArrowRight ? 1 : 0) - (teclas.ArrowLeft ? 1 : 0))), y: teclas.ArrowDown ? 1 : teclas.ArrowUp ? -1 : palanca.y };
        const quieto = !!L.fx; // mientras truena el poder, el jefe no hace nada
        if (!quieto) L.queda -= dt;
        pasoMono(0, mio, dt); pasoMono(1, L.remoto, dt);
        if (!quieto) { pasoJefe(dt); pasoCosas(dt); }
        pasoPoder(dt);
        marcador();
        if (B.vida <= 0) terminar(true); else if (L.queda <= 0 || !L.p.some(vivo)) terminar(false);
      }
      if (L.red === 'host' && ((L.envio -= dt) <= 0 || L.fin !== null)) {
        L.envio = 0.05; mandar();
        if (L.fin !== null) Red.enviar({ t: 'fin', gano: L.gano });
      }
    }
    pintar();
    L.temblor *= Math.exp(-7 * dt);
    camara.position.set((Math.random() - 0.5) * L.temblor, 2.1 + (Math.random() - 0.5) * L.temblor, 6.4);
    pintarPoder();
    moverChispas(dt);
  }

  function pintar() {
    const L = lucha, B = L.boss, g = B.m.grupo;
    L.p.forEach((f, i) => {
      const m = f.m.grupo, lado = Math.sign(B.x - f.x) || 1, k = f.acto ? Math.sin(Math.min(1, f.t / GOLPES[f.acto].dur) * Math.PI) : 0;
      m.position.set(f.x, f.y, 0.35); m.rotation.set(0, lado * 0.95, 0); m.scale.setScalar(f.escala);
      if (!vivo(f)) { m.rotation.z = lado * 1.4; m.position.y = 0.3; }
      else if (L.fin !== null && L.gano) { m.position.y = Math.abs(Math.sin(t * 6 + i * 2)) * 0.5; m.rotation.y = Math.sin(t * 3 + i) * 0.6; }
      else {
        if (f.cubre) m.scale.set(f.escala * 1.1, f.escala * 0.72, f.escala * 1.1);
        else m.scale.y = f.escala * (1 + Math.sin(t * 7 + i) * 0.025);
        if (f.acto === 'golpe') { m.position.x += lado * k * 0.35; m.rotation.z = -lado * k * 0.25; }
        if (f.acto === 'patada') { m.position.x += lado * k * 0.3; m.rotation.z = lado * k * 0.55; m.position.y += k * 0.2; }
        if (f.aturdido > 0) { m.position.x += Math.sin(t * 70) * 0.06; m.rotation.z = lado * 0.3; }
        if (f.carga > 0) { m.position.y += 0.2 + Math.sin(t * 20) * 0.04; m.position.x += Math.sin(t * 55) * 0.03; }
        m.visible = !(f.inmune > 0 && Math.sin(t * 40) > 0.4);
      }
      Pro.mover(f.m.grupo, { firmes: f.firmes, cubre: f.cubre, dispara: t - (f.m.grupo.userData.arma?.golpe ?? -9) < 0.5 });
      f.m.brazos.forEach(b => b.g.rotation.z = b.base + (f.acto === 'golpe' ? b.ph * k * 2 : f.cubre || f.carga > 0 ? b.ph * 1.3 : 0));
      f.m.ojos.forEach(o => o.scale.y = !vivo(f) ? 0.1 : f.aturdido > 0 ? 0.25 : 1);
      aletear(f);
    });
    const q = L.plan, avisando = q && q.t < 0.85;
    g.position.set(B.x, B.y, -0.25); g.rotation.set(0, Math.sin(t * 0.8) * 0.25, 0); g.scale.setScalar(B.escala);
    g.scale.y = B.escala * (1 + Math.sin(t * 2.5) * 0.04);
    if (avisando) { g.position.x += Math.sin(t * 60) * 0.05; if (q.k === 'pisa') g.scale.y *= 0.85; }
    if (q?.k === 'manotazo' && !avisando) g.rotation.z = -q.lado * 0.35;
    if (B.golpeado > 0) { g.position.x += Math.sin(t * 90) * 0.05; g.scale.x = B.escala * 1.08; }
    B.m.brazos.forEach(b => b.g.rotation.z = b.base + (avisando ? b.ph * 1.6 : Math.sin(t * 2) * b.ph * 0.2));
    B.m.ojos.forEach(o => o.scale.y = B.vida <= 0 ? 0.1 : B.golpeado > 0 ? 0.3 : 1);
    if (L.fin !== null && L.gano) { g.rotation.z = 1.4; g.position.y = 0.4; g.scale.setScalar(B.escala * 0.85); if (Math.random() < 0.25) explotar((Math.random() - 0.5) * 3, 1.8, 0.3, ['#ff5d8f', '#ffd93d', '#6ee7ff', '#9dff7a'], 6, 2); }
  }

  const enJefe = () => ({ x: lucha.boss.x, y: 0.1, z: 0 });
  function pintarPoder() {
    const L = lucha, h = L.fx, pos = i => L.p[i].m.grupo.position;
    if (h && L.fin === null) {
      const k = Math.min(1, h.t / h.dur), a = L.p[h.i].el, b = L.p[1 - h.i].el;
      if (h.k === 'solo') return Magia.cuadro(a, 1, k, pos(h.i), enJefe());
      // juntos: el remate de uno que se convierte en el del otro, con los dos colores
      return Magia.cuadro({ n: k < 0.55 ? a.n : b.n, colores: [a.colores[0], b.colores[1]] }, 2, k, pos(h.i), enJefe());
    }
    const i = L.p.findIndex(f => f.carga > 0);
    if (i >= 0 && L.fin === null) return Magia.cuadro(L.p[i].el, 0, Math.min(1, (JUNTAR - L.p[i].carga) / 1.2) * 0.75, pos(i), enJefe());
    Magia.apagar();
  }

  function marcador() {
    const L = lucha, yo = L.p[L.yo], o = L.p[1 - L.yo], barras = $('vidas').children;
    const ayuda = o.carga > 0 && yo.poder >= 100 ? '¡JÚNTALO! ¡Especial!' : !vivo(yo) ? 'Caído… que te levanten' : !vivo(o) ? 'Agáchate junto a tu equipo' : `Especial ${Math.floor(yo.poder)}%`;
    $('info').textContent = `${Math.ceil(Math.max(0, L.queda))} s · ${ayuda}`; pintarBazuca(yo);
    const b = document.querySelector('[data-g=especial]'); b.classList.toggle('lista', yo.poder >= 100); b.style.setProperty('--c', yo.el.colores[0]);
    [L.boss.vida / VIDA_JEFE, L.p[0].vida / L.p[0].max, L.p[1].vida / L.p[1].max].forEach((v, i) => barras[i].lastChild.style.setProperty('--v', Math.ceil(v * 10) * 10 + '%'));
  }

  function terminar(gano) {
    const L = lucha;
    L.fin = 0; L.gano = gano; L.p.forEach(f => f.m.grupo.visible = true);
    const real = Juego.todas.find(e => e.id === L.p[L.yo].e.id);
    if (real && !real.muerta) { real.n.energia = Math.max(0, real.n.energia - 10); if (gano) real.n.animo = Math.min(100, real.n.animo + 20); Juego.guardar(); }
    if (gano && real) window.anotarDiario?.(real.id, `Venció al jefe ${L.boss.nombre} junto con ${L.p[1 - L.yo].m.nombre}.`);
    if (gano) { window.evento?.('ganar'); bolsa.monedas += 25; guardarBolsa(); SONIDOS.gana(); Magia.grito('¡VENCIDO!', { colores: ['#2fae58'] }); }
    else SONIDOS.falla();
    $('info').textContent = gano ? '¡Gran equipo! +25 monedas cada quien' : L.queda <= 0 ? `${L.boss.nombre} se escapó. ¡Otra!` : `${L.boss.nombre} ganó esta vez. ¡Otra!`;
  }

  // --- entre los dos teléfonos ---
  function mandar() {
    const L = lucha, B = L.boss;
    Red.enviar({ t: 'st', q: L.queda, i: L.intro,
      p: L.p.map(f => [f.x, f.y, f.vida, f.poder, f.acto, f.t, f.aturdido, f.cubre, f.carga, f.inmune, f.firmes, f.balas]),
      B: [B.x, B.y, B.vida, B.golpeado], q2: L.plan && [L.plan.k, L.plan.t, L.plan.lado], fx: L.fx && [L.fx.k, L.fx.i, L.fx.t, L.fx.dur],
      b: L.tiros.map(s => [s.o.position.x, s.o.position.y, s.color]), r: L.piedras.map(s => [s.o.position.x, s.o.position.y]), ev: L.ev.splice(0) });
  }
  function mensaje(m) {
    const L = lucha;
    if (m.t === 'rindo') { if (L.fin === null) { salir(); decir('Tu equipo se salió. No pasó nada.'); lcd(); } return; }
    if (L.red === 'host') {
      if (m.t === 'in') L.remoto = { x: Math.sign(m.x) || 0, y: Math.sign(m.y) || 0 };
      if (m.t === 'atq' && (m.g === 'especial' || m.g === 'bazuca' || Object.hasOwn(GOLPES, m.g))) atacar(1, m.g);
      return;
    }
    if (m.t === 'fin') { if (L.fin === null) terminar(!!m.gano); return; }
    if (m.t !== 'st' || L.fin !== null || !m.B) return;
    L.queda = m.q; L.intro = m.i;
    m.p.forEach(([x, y, vida, poder, acto, ft, aturdido, cubre, carga, inmune, firmes, balas], i) => Object.assign(L.p[i], { meta: x, y, vida, poder, acto, t: ft, aturdido, cubre, carga, inmune, firmes, balas }));
    const [bx, by, bv, bg] = m.B; Object.assign(L.boss, { meta: bx, y: by, vida: bv, golpeado: bg });
    L.plan = m.q2 && { k: m.q2[0], t: m.q2[1], lado: m.q2[2] };
    L.fx = m.fx && { k: m.fx[0], i: m.fx[1], t: m.fx[2], dur: m.fx[3] };
    while (L.tiros.length > m.b.length) soltar(L.tiros.pop().o);
    m.b.forEach(([x, y, color], i) => { if (!L.tiros[i]) proyectil(0, color, x, y, 0, 0, 0); L.tiros[i].o.position.set(x, y, 0.2); L.tiros[i].o.material.color.set(color); });
    while (L.piedras.length > m.r.length) soltar(L.piedras.pop().o);
    m.r.forEach(([x, y], i) => { if (!L.piedras[i]) L.piedras.push(piedra(x, y)); L.piedras[i].o.position.set(x, y, 0.2); });
    for (const [n, ...a] of m.ev) if (Object.hasOwn(FX, n)) FX[n](...a);
  }
  function remoto(dt) {
    const L = lucha;
    const x = Math.sign(palanca.x + (teclas.ArrowRight ? 1 : 0) - (teclas.ArrowLeft ? 1 : 0)), y = teclas.ArrowDown ? 1 : teclas.ArrowUp ? -1 : palanca.y;
    if (L.enviado !== x + ',' + y) { L.enviado = x + ',' + y; Red.enviar({ t: 'in', x, y }); }
    const k = Math.min(1, dt * 20);
    for (const f of L.p) { if (f.meta !== undefined) f.x += (f.meta - f.x) * k; if (f.acto) f.t += dt; }
    if (L.boss.meta !== undefined) L.boss.x += (L.boss.meta - L.boss.x) * k;
    if (L.fx) L.fx.t += dt;
    for (const s of L.tiros) s.o.rotation.y += dt * 10;
    if (L.intro > 0) $('info').textContent = L.intro > 0.6 ? '¿Listos, equipo?' : '¡A DARLE!'; else marcador();
  }

  window.Jefe = {
    cuadro, mensaje,
    golpe: g => lucha.red === 'visita' ? Red.enviar({ t: 'atq', g }) : atacar(0, g),
    boton() { // salir de la arena
      const L = lucha;
      if (L.fin === null) {
        if (Date.now() - (L.huir || 0) > 3000) { L.huir = Date.now(); letrero('¿Dejas a tu equipo? Toca otra vez', 0, false); return; }
        Red.enviar({ t: 'rindo' });
      }
      salir();
    },
    cortar() { if (lucha.fin === null) { salir(); decir('Se cortó la conexión: no se cambió nada.'); lcd(); } else salir(); },
    olvidar() { invitado = miInvita = null; pintarBoton(); }
  };
})();
