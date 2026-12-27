// La ceremonia de evolución: el Mono espera a que estés ahí y se transforma en vivo.
(() => {
  const DURA = 10, BUM = 5.6;
  const blanco = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const silueta = (g, si) => g.traverse(o => {
    if (!o.material) return;
    if (si) { o.userData.original ??= o.material; o.material = blanco; } else if (o.userData.original) o.material = o.userData.original;
  });
  const modelo = e => { const m = Criaturas.crear(e.semilla, e.tipo, e.genes); vestir(m, e); escena.add(m.grupo); m.grupo.visible = false; return m; };

  function evolucionar() {
    if (ocupado() || !Juego.puedeEvolucionar()) return;
    irA(null); cerrar(); accion = null;
    const s = Juego.s, viejo = modelo(s), paso = Juego.evolucionar(); // se guarda de una vez: si cierras, no se pierde
    // a unos pocos sin alas les brotan al crecer
    const alas = !Tardi.es(s) && ['joven', 'adulto'].includes(paso.f) && !conAlas(s) && (s.semilla >>> 7) % 6 === 0;
    if (alas) { s.brote = true; Juego.guardar(); window.anotarDiario?.(s.id, '¡Le brotaron alas! Ahora vuela.'); }
    // y a otros pocos, aletas
    const aletas = ['joven', 'adulto'].includes(paso.f) && !conAlas(s) && !conAletas(s) && (s.semilla >>> 11) % 6 === 0;
    if (aletas) { s.aletas = true; Juego.guardar(); window.anotarDiario?.(s.id, '¡Le salieron aletas! Ahora nada.'); }
    const nuevo = modelo(s);
    ceremonia = { t0: t, alas, aletas, viejo, nuevo, el: Magia.elemento(s), paso, hitos: {}, temblor: 0, nombre: nombreDe(s),
      forma: paso.forma && paso.forma !== 'comun' && EVOLUCIONES.find(x => x.id === paso.forma)?.nombre };
    document.body.classList.add('peleando'); $('btns').style.visibility = 'hidden';
    Magia.calentarGala(ceremonia.el);
    $('info').textContent = `¡Algo le pasa a ${ceremonia.nombre}!`;
    if (paso.s) { window.anotarDiario?.(s.id, `¡Despertó su forma secreta! Ahora es ${ceremonia.forma}.`); Chismes.anotar('secreta', s, '', ceremonia.forma); descubrir(); }
    fasesVistas.delete(s.id); // que no lo vuelva a anunciar después
  }
  const unaVez = (k, f) => { if (!ceremonia.hitos[k]) { ceremonia.hitos[k] = 1; f(); } };

  window.cuadroEvolucion = () => {
    const E = ceremonia, d = t - E.t0, { viejo: a, nuevo: b, el } = E;
    const sube = Math.min(1, Math.max(0, (d - 0.8) / 3.5)), baja = Math.min(1, Math.max(0, (d - BUM - 0.4) / 1));
    // parpadeo entre la forma vieja y la nueva, cada vez más rápido
    let ve = a;
    if (d > 2.6 && d < BUM) { const k = d - 2.6; ve = Math.sin(k * k * 7) > 0 ? b : a; }
    if (d >= BUM) ve = b;
    const blancos = d > 2.2 && d < BUM + 0.25;
    for (const m of [a, b]) { m.grupo.visible = m === ve; silueta(m.grupo, blancos); }
    const g = ve.grupo, y = d < BUM ? sube * 0.55 : 0.55 * (1 - baja);
    g.position.set(d > 3 && d < BUM ? Math.sin(t * 70) * 0.04 * sube : 0, y + (d > 6.8 ? Math.abs(Math.sin((d - 6.8) * 6)) * 0.4 : 0), 0);
    g.rotation.set(0, d < BUM ? d * d * 0.9 : Math.sin((d - BUM) * 2.5) * 0.5, 0);
    g.scale.setScalar(d >= BUM && d < BUM + 0.5 ? 1 + Math.sin((d - BUM) * 6.28) * 0.35 : 1 + (d < BUM ? Math.sin(t * 14) * 0.04 * sube : 0));
    ve.brazos.forEach(x => x.g.rotation.z = x.base + (d > 6.5 ? Math.sin(t * 12) * 0.4 : x.ph * sube * 1.2));
    ve.ojos.forEach(o => o.scale.y = d < BUM ? 0.1 : 1);

    const aqui = { x: 0, y, z: 0 };
    E.temblor *= d < BUM ? 1 : 0.93;
    camara.position.set((Math.random() - 0.5) * E.temblor, 2.1 + (Math.random() - 0.5) * E.temblor, 6.4);
    if (d >= 0.3 && d < DURA) Magia.recortar();
    if (d < 0.3) Magia.apagar();
    else if (d < BUM) Magia.cuadro(el, 3, (d - 0.3) / (BUM - 0.3), aqui, aqui); // lo envuelve su elemento
    else if (d < DURA) Magia.cuadro(el, 4, (d - BUM) / (DURA - BUM), aqui, aqui); // revienta y le queda la corona
    else Magia.apagar();

    // sonido que va subiendo y el estallido
    const n = Math.floor(d / (d < 3 ? 0.35 : 0.17));
    if (d > 0.6 && d < BUM - 0.2) unaVez('n' + n, () => nota(130 + d * d * 28, 160 + d * d * 34, 0.14, 0, 'square'));
    if (d < BUM) { if (Math.random() < sube * 0.35) explotar((Math.random() - 0.5) * 2.6, Math.random() * 0.4, 0.3, el.colores, 1, 0.6); E.temblor = sube * 0.06; }
    else {
      unaVez('bum', () => {
        destello(); E.temblor = 0.6; SONIDOS.critico();
        for (let i = 0; i < 3; i++) explotar(0, 1, 0.4, [...el.colores, '#ffffff'], 24, 3 + i * 1.5);
        [523, 523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => nota(f, f, i === 7 ? 0.7 : 0.13, 0.5 + [0, 0.14, 0.28, 0.42, 0.7, 0.98, 1.12, 1.26][i]));
      });
      if (d > BUM + 0.5) unaVez('grito', () => {
        const que = E.paso.s ? '¡FORMA SECRETA!' : E.paso.r ? `¡VETERANO ${'★'.repeat(E.paso.r)}!` : `¡AHORA ES ${E.paso.f.toUpperCase()}!`;
        Magia.grito(que, el); $('info').textContent = `¡${E.nombre} evolucionó${E.forma ? ': ' + E.forma : ''}!`;
      });
      if (d > BUM + 2.3 && E.forma) unaVez('forma', () => { Magia.grito(E.paso.s ? `¡${E.forma.toUpperCase()}!` : `¡Forma ${E.forma.toUpperCase()}!`, el); if (E.paso.s) { SONIDOS.gana(); for (let i = 0; i < 4; i++) setTimeout(() => explotar((Math.random() - 0.5) * 3, 1.8, 0.4, ['#ffd93d', '#ff5d8f', '#6ee7ff', '#9dff7a', '#ffffff'], 18, 3.2), i * 220); } });
      if (d > BUM + (E.forma ? 3.4 : 2.3) && E.alas) unaVez('alas', () => { Magia.grito('¡LE BROTARON ALAS!', el); SONIDOS.gana(); });
      if (d > BUM + (E.forma ? 3.4 : 2.3) && E.aletas) unaVez('aletas', () => { Magia.grito('¡LE SALIERON ALETAS!', el); SONIDOS.gana(); });
      if (E.alas) b.alas.forEach(x => x.g.rotation.y = x.sx * (0.5 + Math.sin(t * 16) * 0.65));
      if (Math.random() < 0.2) explotar((Math.random() - 0.5) * 3, 2.3, 0.3, ['#ff5d8f', '#ffd93d', '#6ee7ff', '#9dff7a'], 5, 2);
    }
    moverChispas(1 / 60);
    if (d > DURA) acabar();
  };

  function acabar() {
    const E = ceremonia;
    for (const m of [E.viejo, E.nuevo]) { silueta(m.grupo, false); soltar(m.grupo); }
    ceremonia = null; limpiarEfectos(); camara.position.set(0, 2.1, 6.4);
    document.body.classList.remove('peleando'); $('btns').style.visibility = '';
    const aviso_ = $('info').textContent;
    cambiar(); decir(aviso_); lcd(); corazones(6);
  }

  // mientras espera: brilla, tiembla un poquito y lo dicen las estadísticas
  let chispa = 0;
  window.cuadroEspera = () => {
    const s = Juego.s, listo = !ocupado() && !!s.pend?.length && !s.muerta && s.nacida;
    $('lcd').classList.toggle('porEvolucionar', listo && !s.durmiendo);
    if (!listo || s.durmiendo || !c) return;
    if (t % 3 < 0.6) c.grupo.position.x += Math.sin(t * 55) * 0.035;
    if (t > chispa) { chispa = t + 0.45; explotar(c.grupo.position.x + (Math.random() - 0.5) * 1.6, 0.3 + Math.random() * 1.4, 0.4, ['#fff27a', '#ffffff'], 1, 0.4); }
    moverChispas(1 / 60);
  };
  window.pintarEvolucion = () => {
    const s = Juego.s, listo = s.nacida && !s.muerta && !!s.pend?.length;
    $('evo').hidden = !listo;
    if (!listo) return;
    $('evolucionar').disabled = !!s.durmiendo;
    $('evolucionar').textContent = s.durmiendo ? 'Despiértalo primero' : '¡Evolucionar!';
  };
  $('evolucionar').onclick = evolucionar;
})();
