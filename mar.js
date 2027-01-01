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
  const burbujaMat = Brillos.burbuja('#e6fbff', 0.35), burbujaGeo = new THREE.IcosahedronGeometry(0.06, 1);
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
    const s = Juego.s, enCasa = !ocupado() && s.nacida && !s.muerta && esAcuatico(s) && !Tardi.es(s), dt = Math.min(0.1, t - antes); antes = t;
    const combate = !!(lucha?.agua || pelea?.agua), aqui = enCasa || combate; // el mismo fondo sirve de arena
    pelea?.agua && pelea.modelos.forEach((m, i) => m.grupo.position.y += 0.2 + Math.sin(t * 2.4 + i * 2) * 0.1);
    casa.visible = aqui;
    suelo.material.color.set(aqui ? '#d9c28a' : '#aec582');
    const tipo = aqui ? 'fondo' : suelo.userData.piso || 'pasto'; if (suelo.userData.puesto !== tipo) Brillos.piso(suelo, suelo.userData.puesto = tipo);
    if (!pueblo?.enMar) $('lcd').classList.toggle('bajoagua', aqui);
    if (!aqui) return;
    algasCasa.forEach((a, i) => a.rotation.z = Math.sin(t * 1.3 + i * 2) * 0.12);
    pecesCasa.forEach((p, i) => {
      const k = t * (0.25 + i * 0.07) + i * 2.3, x = Math.sin(k) * 2.1;
      p.position.set(x, 1.5 + i * 0.35 + Math.sin(t * 1.7 + i) * 0.1, -1.6); p.rotation.y = Math.cos(k) > 0 ? 0 : Math.PI; p.scale.setScalar(0.8);
    });
    subir(burbujasCasa, dt, 0, 0.4, 3.4);
  };

  // --- Peces para la colección ---
  // [id, nombre, color, peso (qué tan común), velocidad]
  const ESPECIES = [['payaso', 'Pez payaso', '#ff7a1f', 30, 0.45], ['globo', 'Pez globo', '#ffd21f', 22, 0.3], ['cirujano', 'Cirujano', '#2f6bff', 20, 0.55], ['angel', 'Pez ángel', '#c08bff', 14, 0.5],
    ['caballito', 'Caballito', '#ff9b5c', 10, 0.25], ['medusa', 'Medusa', '#ff8ad8', 8, 0.2], ['manta', 'Mantarraya', '#5a6a9a', 4, 0.65], ['ballena', 'Ballenita', '#5bb7e8', 2, 0.4]];
  const especie = id => ESPECIES.find(e => e[0] === id);
  function animalito(g, id) {
    const c = especie(id)[2];
    if (id === 'payaso' || id === 'cirujano') { const p = pez(g, c); for (const x of id === 'payaso' ? [-0.07, 0.08] : [-0.16]) malla(p, new THREE.BoxGeometry(0.05, 0.27, 0.2), id === 'payaso' ? '#ffffff' : '#ffd21f', x, 0, 0); return p; }
    const p = new THREE.Group(); g.add(p);
    const bola = (r, color, x, y, z) => malla(p, new THREE.IcosahedronGeometry(r, 1), color, x, y, z);
    const pico = (r, h, color, x, y, z, giro = 0) => { const o = malla(p, new THREE.ConeGeometry(r, h, 5), color, x, y, z); o.rotation.z = giro; return o; };
    const ojo = (x, y, z) => bola(0.035, '#1b1030', x, y, z);
    if (id === 'globo') { bola(0.2, c, 0, 0, 0); for (let i = 0; i < 8; i++) pico(0.04, 0.12, '#b98252', Math.cos(i * 0.785) * 0.22, Math.sin(i * 0.785) * 0.22, 0, i * 0.785 - 1.571); ojo(0.11, 0.05, 0.17); }
    if (id === 'angel') { bola(0.17, c, 0, 0, 0).scale.z = 0.4; pico(0.1, 0.3, c, -0.04, 0.24, 0); pico(0.1, 0.3, c, -0.04, -0.24, 0, Math.PI); pico(0.11, 0.18, '#ffe03d', -0.22, 0, 0, -1.571); ojo(0.09, 0.03, 0.08); }
    if (id === 'caballito') { bola(0.11, c, 0, 0.2, 0); pico(0.05, 0.18, c, 0.15, 0.17, 0, -1.9); bola(0.1, c, -0.03, 0.02, 0).scale.y = 1.4; bola(0.06, c, -0.02, -0.18, 0); bola(0.045, c, 0.06, -0.24, 0); ojo(0.03, 0.23, 0.1); }
    if (id === 'medusa') { bola(0.2, c, 0, 0.08, 0).scale.y = 0.7; for (const x of [-0.11, 0, 0.11]) malla(p, new THREE.CylinderGeometry(0.02, 0.012, 0.28, 4), c, x, -0.16, 0); ojo(-0.06, 0.07, 0.19); ojo(0.06, 0.07, 0.19); }
    if (id === 'manta') { bola(0.26, c, 0, 0, 0).scale.set(1.2, 0.25, 0.8); for (const s of [-1, 1]) pico(0.2, 0.42, c, 0, 0, s * 0.32).rotation.x = s * 1.571; malla(p, new THREE.CylinderGeometry(0.015, 0.025, 0.45, 4), c, -0.5, 0, 0).rotation.z = 1.571; ojo(0.26, 0.07, 0.09); ojo(0.26, 0.07, -0.09); }
    if (id === 'ballena') { bola(0.3, c, 0, 0, 0).scale.set(1.4, 0.9, 0.9); bola(0.22, '#e6f4ff', 0.06, -0.1, 0.07).scale.x = 1.4; pico(0.1, 0.25, c, -0.46, 0.08, 0, 0.9); pico(0.1, 0.22, c, -0.5, -0.05, 0, 2.2); ojo(0.25, 0.05, 0.25); pico(0.05, 0.18, '#e6fbff', 0.05, 0.36, 0, Math.PI); }
    return p;
  }
  const alAzar = () => { let r = Math.random() * 110; return (ESPECIES.find(e => (r -= e[3]) <= 0) || ESPECIES[0])[0]; };
  function nuevoPez(M, id = alAzar()) {
    const o = animalito(M.g, id); o.scale.setScalar(1.35);
    return { id, o, cx: Math.random() * 13 - 6.5, cz: Math.random() * 8 - 5, r: 0.8 + Math.random() * 1.4, fase: Math.random() * 7, sentido: Math.random() < 0.5 ? 1 : -1 };
  }
  function coleccion(ficha) {
    return ESPECIES.map(([id, nombre]) => { const n = bolsa.acuario?.[id] || 0; return ficha(miniatura(animalito(new THREE.Group(), id)), nombre, n ? `atrapado ${n}` : 'Buceando', !n); });
  }
  function atrapar(k) {
    const M = pueblo.mar, i = M.sueltos.indexOf(k);
    if (i < 0) return;
    M.sueltos.splice(i, 1); soltar(k.o); M.espera.push(t + 6);
    const [id, nombre] = especie(k.id), nuevo = !bolsa.acuario?.[id], n = bolsa.peces?.f === hoy() ? bolsa.peces.n : 0;
    const premio = nuevo ? 10 : n < 15 ? 2 : 0;
    bolsa.acuario = { ...bolsa.acuario, [id]: (bolsa.acuario?.[id] || 0) + 1 }; bolsa.peces = { f: hoy(), n: n + 1 }; bolsa.monedas += premio;
    const f = favorPulpo(), era = f && !f.hecho && f.tipo === 'pez' && f.pez === id && !f.tiene;
    if (era) f.tiene = true;
    guardarBolsa(); sonar('nace'); explotar(pueblo.x, 1, pueblo.z, ['#e6fbff', especie(id)[2]], 12, 2);
    contar_aviso(era ? `¡${nombre}! Enséñaselo al pulpo.` : `¡Atrapaste: ${nombre}!${nuevo ? ' ¡Nuevo!' : ''}${premio ? ` +${premio}` : ''}`, 4);
    if (nuevo) window.anotarDiario?.(Juego.s.id, `Atrapó su primer ${nombre.toLowerCase()} en el mar.`);
    window.evento?.('pescar'); window.revisarPremios?.();
  }

  // --- Don Pulpo, el vecino de allá abajo ---
  const PULPO = [-6, 2.5], PERDIDOS = ['mis lentes', 'mi calcetín número 8', 'mi cuchara favorita'];
  const favorPulpo = () => bolsa.pulpo?.f === hoy() ? bolsa.pulpo : null;
  function armarPulpo(g) {
    const o = new THREE.Group(); o.position.set(PULPO[0], 0, PULPO[1]); g.add(o);
    const bola = (r, c, x, y, z) => malla(o, new THREE.IcosahedronGeometry(r, 1), c, x, y, z);
    bola(0.6, '#e0556f', 0, 1, 0).scale.y = 1.15;
    for (const s of [-1, 1]) { bola(0.16, '#ffffff', s * 0.22, 1.02, 0.52); bola(0.08, '#1b1030', s * 0.22, 1.02, 0.66); }
    malla(o, new THREE.CylinderGeometry(0.3, 0.3, 0.45, 12), '#2a1b3e', 0, 1.82, 0); malla(o, new THREE.CylinderGeometry(0.46, 0.46, 0.06, 12), '#2a1b3e', 0, 1.6, 0); // sombrero
    const patas = Array.from({ length: 8 }, (_, i) => {
      const brazo = new THREE.Group(); brazo.rotation.y = i * 0.785 + 0.39; o.add(brazo);
      [[0.16, 0.42, 0.45], [0.13, 0.22, 0.72], [0.1, 0.13, 0.98], [0.07, 0.17, 1.18]].forEach(([r, y, z]) => malla(brazo, new THREE.IcosahedronGeometry(r, 1), '#e0556f', 0, y, z));
      return brazo;
    });
    const marca = malla(o, new THREE.OctahedronGeometry(0.2), '#ffe03d', 0, 2.5, 0);
    const cosa = new THREE.Group(); g.add(cosa);
    malla(cosa, new THREE.TorusGeometry(0.2, 0.06, 6, 12), '#ffe03d', 0, 0, 0); malla(cosa, new THREE.IcosahedronGeometry(0.09, 0), '#ff5d8f', 0, 0.22, 0);
    return { o, patas, marca, cosa };
  }
  function hablarPulpo() {
    const f = favorPulpo(), pagar = () => {
      f.hecho = true; bolsa.monedas += 15; guardarBolsa(); sonar('nace'); corazones(3); brindis('Don Pulpo: ¡mil gracias! +15'); window.evento?.('favor');
    };
    if (f?.hecho) return contar_aviso('Don Pulpo: hoy ya me ayudaste. ¡Vuelve mañana!', 4);
    if (f?.tiene) return pagar();
    if (f) return contar_aviso(f.tipo === 'pez' ? `Don Pulpo: ¿ya me traes un ${especie(f.pez)[1].toLowerCase()}?` : `Don Pulpo: ¿y ${PERDIDOS[f.cosa]}? ¡Sigue buscando!`, 4);
    if (Math.random() < 0.5) {
      bolsa.pulpo = { f: hoy(), tipo: 'buscar', cosa: Math.floor(Math.random() * 3), x: Math.random() * 14 - 5, z: Math.random() * 9 - 6.5 };
      contar_aviso(`Don Pulpo: con ocho brazos y perdí ${PERDIDOS[bolsa.pulpo.cosa]}. ¿Me ayudas?`, 5);
    } else {
      const pedido = ESPECIES[Math.floor(Math.random() * 4)];
      bolsa.pulpo = { f: hoy(), tipo: 'pez', pez: pedido[0] };
      contar_aviso(`Don Pulpo: quiero saludar a un ${pedido[1].toLowerCase()}. ¿Me traes uno?`, 5);
      const M = pueblo.mar;
      if (!M.sueltos.some(k => k.id === pedido[0])) M.sueltos.push(nuevoPez(M, pedido[0]));
    }
    guardarBolsa(); sonar('mimo');
  }

  // --- La zona de buceo del pueblo ---
  const PERLAS = 8;
  function armarZona() {
    const g = new THREE.Group(); g.visible = false; escena.add(g);
    Brillos.piso(malla(g, new THREE.BoxGeometry(24, 0.2, 20), '#a9bfa0', 0, -0.11, 0), 'fondo');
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
    const M = { g, algas, peces, perlas, tapa, burbujas: burbujas(g, 24), pulpo: armarPulpo(g), sueltos: [], espera: [] };
    const pide = favorPulpo(); // si el pulpo encargó un pez, que ande por ahí
    M.sueltos = Array.from({ length: 5 }, (_, i) => nuevoPez(M, i === 0 && pide?.tipo === 'pez' && !pide.hecho ? pide.pez : alAzar()));
    return M;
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
      o.add(new THREE.Mesh(new THREE.IcosahedronGeometry(radio, 2), Brillos.burbuja('#dff6ff', 0.14)));
      malla(o, new THREE.TorusGeometry(radio * 0.72, 0.09, 6, 20), '#d8a23a', 0, -radio * 0.68, 0).rotation.x = Math.PI / 2;
      o.position.y = alto * 0.62;
    } else if (k === 'pecera') { // la escafandra al revés: llena de agua, para los que nadan
      const radio = Math.max(alto * 0.44, ancho * 0.95);
      o.add(new THREE.Mesh(new THREE.IcosahedronGeometry(radio, 2), Brillos.burbuja('#4fc3f7', 0.26, 0.6)));
      malla(o, new THREE.TorusGeometry(radio * 0.72, 0.09, 6, 20), '#c9ced9', 0, -radio * 0.68, 0).rotation.x = Math.PI / 2;
      for (const [x, y, r] of [[-0.55, 0.45, 0.09], [-0.68, 0.18, 0.055], [0.5, 0.62, 0.065]]) malla(o, new THREE.IcosahedronGeometry(r, 1), '#ffffff', x * radio, y * radio, radio * 0.72);
      o.position.y = alto * 0.62;
    } else {
      malla(o, new THREE.TorusGeometry(ancho * 0.45, 0.07, 6, 20), '#ff7a1f', 0, 0, ancho * 0.72).scale.y = 0.55;
      malla(o, new THREE.CylinderGeometry(0.07, 0.07, alto * 0.7, 6), '#ffd21f', ancho * 0.9, alto * 0.25, ancho * 0.3);
      malla(o, new THREE.CylinderGeometry(0.1, 0.1, 0.12, 6), '#e8432e', ancho * 0.9, alto * 0.6, ancho * 0.3);
      o.position.y = alto * 0.6;
    }
    g.add(o); return o;
  }

  // pone, cambia o quita lo que trae en la cabeza un modelo
  function traje(m, k) {
    if ((m.trae || '') === k) return;
    m.puesto?.removeFromParent(); m.puesto = ponerEquipo(m, k); m.trae = k;
  }
  const pecera = (m, e) => { if (esAcuatico(e) && !Tardi.es(e)) traje(m, 'pecera'); };

  function entrar() {
    const P = pueblo;
    if (!P || P.enMar) return;
    P.mar ??= armarZona();
    P.enMar = true; window.Visita?.recuerda(3); P.dentro = false; P.m.grupo.rotation.set(0, 0, 0); P.g.visible = P.interior.visible = false; P.mar.g.visible = true;
    P.vuelta = [P.x, P.z]; P.x = P.visita ? 0.7 : 0; P.z = 4.6;
    traje(P.m, P.equipo || ''); // abajo se quita la pecera
    $('lcd').classList.remove('adentro'); $('lcd').classList.add('bajoagua');
    limpiarEfectos(); [700, 500, 350].forEach((f, i) => nota(f, f * 0.6, 0.12, i * 0.08, 'sine'));
  }
  function salir() {
    const P = pueblo;
    P.enMar = false; P.mar.g.visible = false; P.g.visible = true;
    [P.x, P.z] = P.visita ? [24.3, 0.7] : P.vuelta && P.vuelta[0] > 15 ? P.vuelta : [24.3, 0];
    traje(P.m, ''); pecera(P.m, Juego.s); P.m.grupo.rotation.x = 0;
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
    if (a(...PULPO, 1.6)) return { texto: 'Don Pulpo', l: P.visita ? [] : [['Hablar', hablarPulpo]] };
    const k = !P.visita && P.mar.sueltos.find(k => a(k.o.position.x, k.o.position.z, 1.1));
    if (k) return { texto: especie(k.id)[1], l: [['Atrapar', () => atrapar(k)]] };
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
    for (const k of M.sueltos) {
      const v = especie(k.id)[4], a = t * v / k.r * 1.6 * k.sentido + k.fase;
      k.o.position.set(k.cx + Math.sin(a) * k.r, 0.75 + Math.sin(t * 2 + k.fase) * 0.15, k.cz + Math.cos(a) * k.r * 0.7);
      k.o.rotation.y = ['medusa', 'caballito', 'globo'].includes(k.id) ? Math.sin(t + k.fase) * 0.4 : Math.atan2(Math.sin(a) * 0.7 * k.sentido, Math.cos(a) * k.sentido);
    }
    if (M.espera.length && t > M.espera[0]) { M.espera.shift(); if (M.sueltos.length < 5) M.sueltos.push(nuevoPez(M)); }
    const f = P.visita ? null : favorPulpo(), Q = M.pulpo;
    Q.o.position.y = Math.abs(Math.sin(t * 1.4)) * 0.12; Q.o.rotation.y = Math.hypot(P.x - PULPO[0], P.z - PULPO[1]) < 3 ? Math.atan2(P.x - PULPO[0], P.z - PULPO[1]) : Math.sin(t * 0.4) * 0.5;
    Q.patas.forEach((b, i) => b.position.y = Math.sin(t * 3 + i * 1.6) * 0.06);
    Q.marca.visible = !P.visita && (!f || !f.hecho && !!f.tiene); Q.marca.rotation.y = t * 3;
    Q.cosa.visible = !!f && f.tipo === 'buscar' && !f.tiene && !f.hecho;
    if (Q.cosa.visible) {
      Q.cosa.position.set(f.x, 0.5 + Math.sin(t * 4) * 0.12, f.z); Q.cosa.rotation.y = t * 2;
      if (Math.hypot(P.x - f.x, P.z - f.z) < 0.7) { f.tiene = true; guardarBolsa(); sonar('nace'); contar_aviso(`¡Hallaste ${PERDIDOS[f.cosa].replace(/^mis? /, m => m === 'mis ' ? 'sus ' : 'su ')}! Llévaselo.`, 4); }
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

  window.Mar = { traje, pecera, bucear, entrar, salir, cerca, cuadro, equiparme, puedo, ponerEquipo, NO_SE, coleccion };
})();
