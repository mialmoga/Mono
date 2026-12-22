// El mar: casa bajo el agua para los acuáticos, zona de buceo en el pueblo, snorkel y escafandra.
(() => {
  const EQUIPO = { snorkel: ['Snorkel', 12, 1], escafandra: ['Escafandra', 45, 6] }; // nombre, precio, buceos que da
  const quedan = k => bolsa.buceo?.[k] || 0;
  const nadaSolo = () => Juego.s.muerta || esAcuatico(Juego.s); // los fantasmas no necesitan respirar
  const puedo = () => nadaSolo() || quedan('escafandra') > 0 || quedan('snorkel') > 0;
  // Gasta un buceo y devuelve qué se puso ('' si nada solito, null si no puede)
  function equiparme() {
    if (nadaSolo()) return '';
    const k = ['escafandra', 'snorkel'].find(x => quedan(x) > 0);
    if (!k) return null;
    bolsa.buceo[k]--; guardarBolsa(); return k;
  }
  const NO_SE = '«Es que no sé nadar…» Compra snorkel o escafandra en la tienda.';

  // --- Cosas del mar ---
  const malla = (g, geo, color, x, y, z) => { const o = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ color })); o.position.set(x, y, z); g.add(o); return o; };
  function alga(g, x, z, alto, color = '#2f9e62') {
    const a = new THREE.Group(); a.position.set(x, 0, z); g.add(a);
    for (let i = 0; i < 4; i++) malla(a, new THREE.ConeGeometry(0.13 - i * 0.02, alto / 3, 5), color, Math.sin(i * 1.7) * 0.07, alto * (i + 0.5) / 4.4, 0);
    return a;
  }
  function pez(g, color) {
    const p = new THREE.Group(); g.add(p);
    malla(p, new THREE.IcosahedronGeometry(0.16, 0), color, 0, 0, 0).scale.set(1.4, 0.9, 0.55);
    malla(p, new THREE.ConeGeometry(0.13, 0.2, 4), color, -0.27, 0, 0).rotation.z = -1.571;
    malla(p, new THREE.IcosahedronGeometry(0.03, 0), '#1b1030', 0.13, 0.04, 0.09);
    return p;
  }
  function coral(g, x, z, color) {
    for (const [dx, h, giro] of [[0, 0.7, 0], [-0.2, 0.45, 0.6], [0.2, 0.5, -0.6]]) malla(g, new THREE.CylinderGeometry(0.05, 0.09, h, 6), color, x + dx, h / 2, z).rotation.z = giro;
    malla(g, new THREE.IcosahedronGeometry(0.1, 0), color, x, 0.74, z);
  }
  const burbujaMat = new THREE.MeshBasicMaterial({ color: '#e6fbff', transparent: true, opacity: 0.55 }), burbujaGeo = new THREE.IcosahedronGeometry(0.06, 1);
  const burbujas = (g, n) => Array.from({ length: n }, () => { const b = new THREE.Mesh(burbujaGeo, burbujaMat); b.position.y = Math.random() * 3; g.add(b); b.userData = { x: Math.random(), z: Math.random(), v: 0.3 + Math.random() * 0.5 }; return b; });
  const subir = (l, dt, cx, cz, ancho) => l.forEach(b => {
    b.position.y += b.userData.v * dt; if (b.position.y > 3.2) b.position.y = 0;
    b.position.x = cx + (b.userData.x - 0.5) * ancho + Math.sin(t * 2 + b.userData.z * 9) * 0.08; b.position.z = cz - b.userData.z * 1.5;
  });

  // --- En casa ---
  const casa = new THREE.Group(); casa.visible = false; escena.add(casa);
  const algasCasa = [[-1.75, -0.6, 1.3], [-1.45, -1.4, 0.9], [1.7, -0.9, 1.5], [1.35, -1.8, 0.8]].map(([x, z, h], i) => alga(casa, x, z, h, i % 2 ? '#3fbf7f' : '#2f9e62'));
  coral(casa, -1.2, -0.9, '#ff6f91'); coral(casa, 1.55, -0.2, '#ffa23e');
  const pecesCasa = ['#ffd21f', '#ff7a45', '#c08bff'].map(c => pez(casa, c));
  const burbujasCasa = burbujas(casa, 9);
  let antes = 0;
  window.cuadroMarCasa = () => {
    const s = Juego.s, aqui = !ocupado() && s.nacida && !s.muerta && esAcuatico(s), dt = Math.min(0.1, t - antes); antes = t;
    casa.visible = aqui;
    suelo.material.color.set(aqui ? '#d9c28a' : '#aec582');
    if (!pueblo?.enMar) $('lcd').classList.toggle('bajoagua', aqui);
    if (!aqui) return;
    algasCasa.forEach((a, i) => a.rotation.z = Math.sin(t * 1.3 + i * 2) * 0.12);
    pecesCasa.forEach((p, i) => {
      const k = t * (0.25 + i * 0.07) + i * 2.3, x = Math.sin(k) * 2.1;
      p.position.set(x, 1.5 + i * 0.35 + Math.sin(t * 1.7 + i) * 0.1, -1.6); p.rotation.y = Math.cos(k) > 0 ? 0 : Math.PI; p.scale.setScalar(0.8);
    });
    subir(burbujasCasa, dt, 0, 0.4, 3.4);
  };

  // --- La zona de buceo del pueblo ---
  const PERLAS = 8;
  function armarZona() {
    const g = new THREE.Group(); g.visible = false; escena.add(g);
    malla(g, new THREE.BoxGeometry(24, 0.2, 20), '#a9bfa0', 0, -0.11, 0);
    const algas = [];
    for (let i = 0; i < 26; i++) { const x = (i * 5.9) % 19 - 9.5, z = (i * 3.7) % 15 - 7.5; if (Math.abs(x) < 1.6 && z > 3) continue; algas.push(alga(g, x, z, 0.7 + (i % 4) * 0.35, i % 3 ? '#2f9e62' : '#7fbf3f')); }
    for (let i = 0; i < 16; i++) coral(g, (i * 7.7) % 18 - 9, (i * 4.3) % 14 - 7, ['#ff6f91', '#ffa23e', '#c08bff', '#ff4d4d'][i % 4]);
    for (let i = 0; i < 12; i++) malla(g, new THREE.DodecahedronGeometry(0.35 + (i % 3) * 0.18), '#8d93a6', (i * 6.3) % 19 - 9.5, 0.1, (i * 5.1) % 15 - 7.5);
    // barco hundido
    const barco = new THREE.Group(); barco.position.set(-4.5, 0.3, -3.5); barco.rotation.set(0, 0.5, 0.25); g.add(barco);
    malla(barco, new THREE.BoxGeometry(3, 0.8, 1.2), '#7a5236', 0, 0, 0); malla(barco, new THREE.ConeGeometry(0.6, 1, 4), '#7a5236', 2, 0, 0).rotation.z = -1.571;
    malla(barco, new THREE.CylinderGeometry(0.09, 0.11, 2.4, 6), '#5c3d28', -0.3, 1.4, 0); malla(barco, new THREE.BoxGeometry(1.1, 0.8, 0.04), '#d9d3c4', 0.2, 1.9, 0).rotation.z = -0.15;
    const cofre = new THREE.Group(); cofre.position.set(5.5, 0, -4.5); g.add(cofre);
    malla(cofre, new THREE.BoxGeometry(0.9, 0.45, 0.6), '#8a5a3b', 0, 0.23, 0); malla(cofre, new THREE.BoxGeometry(0.14, 0.5, 0.62), '#ffcc22', 0, 0.25, 0);
    const tapa = new THREE.Group(); tapa.position.set(0, 0.46, -0.3); cofre.add(tapa); malla(tapa, new THREE.BoxGeometry(0.92, 0.18, 0.6), '#a8714a', 0, 0.09, 0.3);
    // salida: un aro de luz en la arena
    const luz = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.07, 6, 28), new THREE.MeshBasicMaterial({ color: '#fff6a0' })); luz.rotation.x = Math.PI / 2; luz.position.set(0, 0.06, 5.5); g.add(luz);
    const peces = Array.from({ length: 10 }, (_, i) => pez(g, ['#ffd21f', '#ff7a45', '#c08bff', '#7ad1ff', '#ff5d8f'][i % 5]));
    const hoyP = bolsa.perlas?.f === hoy() ? bolsa.perlas.n : 0;
    const perlas = Array.from({ length: Math.max(0, PERLAS - hoyP) }, () => {
      const x = Math.random() * 17 - 8.5, z = Math.random() * 11 - 7, o = new THREE.Group(); o.position.set(x, 0.35, z); g.add(o);
      malla(o, new THREE.IcosahedronGeometry(0.17, 1), '#fdf3ff', 0, 0, 0); malla(o, new THREE.ConeGeometry(0.28, 0.2, 7), '#ff9bd2', 0, -0.2, 0).rotation.x = Math.PI;
      return { o, x, z };
    });
    return { g, algas, peces, perlas, tapa, burbujas: burbujas(g, 24) };
  }

  // lo que se pone encima para respirar
  function ponerEquipo(m, k) {
    if (!k) return null;
    const g = m.grupo, p = g.position.clone(), r = g.rotation.clone(), e = g.scale.x, o = new THREE.Group();
    g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.setScalar(1); g.updateMatrixWorld(true);
    const tam = new THREE.Box3().setFromObject(g), alto = tam.max.y, ancho = Math.min(1, tam.max.x);
    g.position.copy(p); g.rotation.copy(r); g.scale.setScalar(e);
    if (k === 'escafandra') {
      const radio = Math.max(alto * 0.45, ancho * 0.95);
      o.add(new THREE.Mesh(new THREE.IcosahedronGeometry(radio, 2), new THREE.MeshBasicMaterial({ color: '#dff6ff', transparent: true, opacity: 0.28, depthWrite: false })));
      malla(o, new THREE.TorusGeometry(radio * 0.72, 0.09, 6, 20), '#d8a23a', 0, -radio * 0.68, 0).rotation.x = Math.PI / 2;
      o.position.y = alto * 0.62;
    } else {
      malla(o, new THREE.TorusGeometry(ancho * 0.45, 0.07, 6, 20), '#ff7a1f', 0, 0, ancho * 0.72).scale.y = 0.55;
      malla(o, new THREE.CylinderGeometry(0.07, 0.07, alto * 0.7, 6), '#ffd21f', ancho * 0.9, alto * 0.25, ancho * 0.3);
      malla(o, new THREE.CylinderGeometry(0.1, 0.1, 0.12, 6), '#e8432e', ancho * 0.9, alto * 0.6, ancho * 0.3);
      o.position.y = alto * 0.6;
    }
    g.add(o); return o;
  }

  function entrar() {
    const P = pueblo;
    if (!P || P.enMar) return;
    P.mar ??= armarZona();
    P.enMar = true; P.dentro = false; P.g.visible = P.interior.visible = false; P.mar.g.visible = true;
    P.vuelta = [P.x, P.z]; P.x = P.visita ? 0.7 : 0; P.z = 4.6;
    P.puesto = ponerEquipo(P.m, P.equipo);
    $('lcd').classList.remove('adentro'); $('lcd').classList.add('bajoagua');
    limpiarEfectos(); [700, 500, 350].forEach((f, i) => nota(f, f * 0.6, 0.12, i * 0.08, 'sine'));
  }
  function salir() {
    const P = pueblo;
    P.enMar = false; P.mar.g.visible = false; P.g.visible = true;
    [P.x, P.z] = P.visita ? [24.3, 0.7] : P.vuelta && P.vuelta[0] > 15 ? P.vuelta : [24.3, 0];
    P.puesto?.removeFromParent(); P.puesto = null; P.m.grupo.rotation.x = 0;
    $('lcd').classList.remove('bajoagua'); limpiarEfectos(); sonar('banar');
  }
  function bucear() {
    const P = pueblo;
    if (P.equipo === undefined) { // un buceo alcanza para toda esta salida al pueblo
      const k = equiparme();
      if (k === null) { sonar('no'); return contar_aviso(NO_SE, 5); }
      P.equipo = k;
      if (k) window.anotarDiario?.(Juego.s.id, `Buceó con ${EQUIPO[k][0].toLowerCase()}.`);
    }
    entrar(); contar_aviso(P.equipo ? `${EQUIPO[P.equipo][0]} puesto. Te quedan ${quedan(P.equipo)}.` : '¡Al agua!', 3);
  }
  function abrirCofre() {
    if (bolsa.cofre === hoy()) return contar_aviso('El cofre está vacío. Mañana habrá más.');
    const n = 10 + Math.floor(Math.random() * 16);
    bolsa.cofre = hoy(); bolsa.monedas += n; guardarBolsa(); sonar('nace'); corazones(3); contar_aviso(`¡Tesoro! +${n} monedas`);
  }
  function cerca(P) {
    const a = (x, z, r) => Math.hypot(P.x - x, P.z - z) < r;
    if (a(0, 5.5, 1.4)) return { texto: 'La luz de la superficie', l: [['Salir del mar', salir]] };
    if (a(5.5, -4.5, 1.3)) return { texto: 'Un cofre hundido', l: P.visita ? [] : [['Abrir', abrirCofre]] };
    if (a(-4.5, -3.5, 2.4)) return { texto: 'Un barco hundido', l: [] };
    return { texto: P.visita ? 'El mar de tu amigo' : 'El fondo del mar', l: [] };
  }

  // mueve y anima la zona; devuelve el movimiento ya hecho
  function cuadro(P, dx, dz, dt) {
    const M = P.mar, g = P.m.grupo, anda = dx || dz, acua = esAcuatico(Juego.s);
    if (anda) {
      const l = Math.hypot(dx, dz), v = (acua ? 4.2 : 2.8) * dt / l;
      P.x = Math.max(-9.5, Math.min(9.5, P.x + dx * v)); P.z = Math.max(-7.5, Math.min(6.5, P.z + dz * v));
      g.rotation.y = Math.atan2(dx, dz);
    }
    g.position.set(P.x, (acua ? 0.55 : 0.3) + Math.sin(t * 2.2) * 0.1, P.z);
    g.rotation.x = anda && acua ? 0.3 : 0;
    P.m.patas?.forEach(f => f.o.position.y = f.y + (anda ? Math.max(0, Math.sin(t * 9 + (f.ph > 0 ? 0 : Math.PI))) * 0.16 : 0));
    M.algas.forEach((a, i) => a.rotation.z = Math.sin(t * 1.2 + i) * 0.14);
    M.peces.forEach((p, i) => {
      const r = 2 + (i % 5) * 1.5, k = t * (0.5 - (i % 3) * 0.1) * (i % 2 ? 1 : -1) + i * 1.9;
      p.position.set(Math.sin(k) * r + (i % 3 - 1) * 3, 0.7 + (i % 4) * 0.35, Math.cos(k) * r * 0.6 - 2); p.rotation.y = k + (i % 2 ? 0 : Math.PI);
    });
    subir(M.burbujas, dt, P.x, P.z, 9);
    M.tapa.rotation.x = bolsa.cofre === hoy() && !P.visita ? -1.9 : Math.sin(t * 1.5) > 0.9 ? -0.25 : 0;
    for (const k of M.perlas) {
      k.o.rotation.y = t * 2; k.o.position.y = 0.4 + Math.sin(t * 3 + k.x) * 0.08;
      if (!k.o.visible || P.visita || Math.hypot(P.x - k.x, P.z - k.z) > 0.7) continue;
      const n = bolsa.perlas?.f === hoy() ? bolsa.perlas.n : 0;
      k.o.visible = false; bolsa.perlas = { f: hoy(), n: n + 1 }; bolsa.monedas += 3; guardarBolsa(); sonar('nace'); contar_aviso('¡Una perla! +3 monedas');
    }
    camara.position.set(P.x, 4.6, P.z + 6.4); camara.lookAt(P.x, 0.8, P.z - 0.4);
  }

  // --- La tienda: snorkel y escafandra ---
  const extrasAntes = extrasTienda;
  extrasTienda = () => {
    const rejilla = Object.assign(document.createElement('div'), { className: 'cromos' });
    for (const [k, [nombre, precio, usos]] of Object.entries(EQUIPO)) {
      const b = document.createElement('button'); b.className = 'articulo';
      b.append(Object.assign(document.createElement('span'), { textContent: nombre }),
        Object.assign(document.createElement('small'), { textContent: `$${precio} · ${usos} buceo${usos > 1 ? 's' : ''}${quedan(k) ? ` (tienes ${quedan(k)})` : ''}` }));
      b.onclick = () => {
        if (bolsa.monedas < precio) { decir(`Te faltan ${precio - bolsa.monedas} monedas.`); sonar('no'); }
        else { bolsa.monedas -= precio; bolsa.buceo = { ...bolsa.buceo, [k]: quedan(k) + usos }; guardarBolsa(); sonar('nace'); }
        pintarTienda(); lcd();
      };
      rejilla.append(b);
    }
    return [...extrasAntes(), Object.assign(document.createElement('p'), { textContent: 'Para bucear' }), rejilla];
  };

  window.Mar = { bucear, entrar, salir, cerca, cuadro, equiparme, puedo, ponerEquipo, NO_SE };
})();
