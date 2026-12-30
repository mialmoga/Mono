// El golpe del gane, como en el cine: se congela la pelea, el ganador habla muy serio y junta su poder,
// la víctima cierra los ojitos, ¡pum!, vuela en cámara lenta, rebota, y el ganador dice algo según lo que se jugaban.
// La usan la pelea arcade y la automática. Aquí el tiempo es s: 0 cara, 1.7 vuelta, 3 víctima, 4 pum, 5.2 vuela, 7.9 epílogo, 11.5 fin.
// algunos teléfonos solo repintan el renglón nuevo y dejan pixeles del anterior: cambiarle tantito el fondo repinta el letrero entero
{ const l = document.getElementById('info'); let antes = ''; new MutationObserver(() => { if (l.textContent !== antes) { antes = l.textContent; l.classList.toggle('otro'); } }).observe(l, { childList: true, characterData: true, subtree: true }); }
window.Drama = (() => {
  const VUELTA = 1.7, VICTIMA = 3, PUM = 4, VUELA = 5.2, EPILOGO = 7.9, FIN = 11.5, TAU = Math.PI * 2;
  const TIPOS = ['normal', 'revancha', 'venganza', 'muerte', 'honor'];
  const ANTES = {
    normal: ['Hasta aquí llegaste.', 'Nada personal.', 'Dile a tu humano que lo intentaste.', 'Cierra los ojos. Va a ser rápido.', 'No quería llegar a esto.', 'Entrené toda la vida para este momento. O sea, desde el martes.'],
    revancha: ['Otra vez tú.', '¿Volviste por más?', 'Ya sabes cómo termina esto.', 'Pensé que no ibas a regresar.'],
    venganza: ['Esperé mucho este momento.', '¿Te acuerdas de mí?', 'Esta vez no.', 'Te dije que iba a volver.'],
    muerte: ['Que sea con honor.', 'Perdóname.', 'Fue un privilegio pelear contigo.', 'Aquí termina nuestro camino.'] };
  ANTES.honor = ANTES.muerte;
  // el tardígrado no se muere, y lo presume
  const INMORTAL = { antes: ['Sobreviví al espacio. Tú eres lunes.', 'Me congelaron casi al cero absoluto. ¿Y tú qué traes?', 'Mido medio milímetro. Me sobra.', 'Mi familia ya vio irse a los dinosaurios. Te vamos a ver irte a ti.', 'Espérame tantito. Me voy a hacer bolita.'],
    paliza: [['consejo', 'grave', ['Sobreviví al espacio. Tú eras martes.', 'Ni agua necesité.']], ['bostezo', 'sueno', ['He tenido siestas de treinta años más emocionantes.']]],
    parejo: [['ja', 'ja', ['¡Chuza!', 'Seco, pero contento.']], ['consejo', 'grave', ['Sobreviví al espacio. Tú eras martes.', 'Tranquilo. En cien años ni te acuerdas. Yo sí.']]],
    apenas: [['fiu', 'fiu', ['Fiu… casi me sacas de la gotita.', 'Ni en el espacio me pegaron así.']]],
    revancha: [['consejo', 'grave', ['Vuelve en cien años. Aquí voy a estar.', 'Yo no tengo prisa. ¿Tú?']], ['ja', 'ja', ['Otra vez, los mismos bolos.']]],
    venganza: [['ja', 'ja', ['Me hice bolita, esperé, y mírame.', 'La paciencia es de tardígrados.']]] };
  // [pose, sonido, frases]
  const consejo = ['consejo', 'grave', ['Sigue entrenando y búscame cuando seas más fuerte.', 'Tienes talento. Te falta calle.', 'Regresa cuando ya no te tiemblen las patas.', 'Buen intento. De corazón.']];
  const reverencia = ['reverencia', 'honor', ['No hay vergüenza en una derrota cuando peleaste con honor.', 'Fue una batalla que nunca olvidaré.', 'Recordaré tu nombre, {x}.', 'Descansa. Peleaste bien, {x}.']];
  const DESPUES = {
    paliza: [['risa', 'risa', ['Je, je, je.', '¿Eso era todo?']], ['bostezo', 'sueno', ['¿Ya acabamos?', 'Me agarraste con sueño, y mira.']], consejo],
    parejo: [['ja', 'ja', ['¡JA!', 'Así se hace.']], ['risa', 'risa', ['Je, je, je.']], consejo, consejo],
    apenas: [['fiu', 'fiu', ['Fiu… estuvo cerca.', 'Ay, ya me veía yo en el piso.', 'Que nadie sepa que me temblaban las patas.']]],
    revancha: [['consejo', 'grave', ['Deberías entrenar más duro.', 'Creí que habías mejorado desde la última vez.', '¿A esto le llamas revancha?']], ['ja', 'ja', ['Ya perdí la cuenta. Tú no, ¿verdad?', 'Aquí te espero para la otra.']]],
    venganza: [['ja', 'ja', ['Ahora sí. Estamos a mano.', 'Me tomó tiempo. Valió la pena.']], ['consejo', 'grave', ['Gracias. Perder contigo me hizo entrenar.', 'Ahora te toca a ti buscarme.']]],
    muerte: [reverencia, reverencia, ['cielo', 'honor', ['La vida es efímera.', 'Hasta las estrellas se apagan.', '¿Quién gana, de verdad?', 'Todo lo que florece, un día suelta sus pétalos.']]],
    honor: [reverencia] };
  const azar = s => () => { s = s + 0x6D2B79F5 | 0; let x = Math.imul(s ^ s >>> 15, 1 | s); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
  const suave = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

  // qué historia traen: se mira lo que recuerda cualquiera de los dos
  function relacion(gana, pierde) {
    const a = Rivales.con(gana, pierde), b = Rivales.con(pierde, gana);
    if (a ? a.d > 0 : b && !b.d && b.g > 0) return 'venganza';
    return (a ? a.g : b?.p || 0) > 0 ? 'revancha' : 'normal';
  }
  const tipoDe = (gana, pierde, riesgo) => riesgo === 'muerte' ? veterano(gana) ? 'honor' : 'muerte' : relacion(gana, pierde);

  // --- lo que se le pone encima al modelo ---
  const negro = new THREE.MeshBasicMaterial({ color: 0x1a1420 }), caja1 = new THREE.BoxGeometry(1, 1, 1);
  const palo = (g, x, y, l, w, r) => { const m = new THREE.Mesh(caja1, negro); m.position.set(x, y, 0); m.scale.set(l, w, w); m.rotation.z = r; g.add(m); };
  function ojitos(m, cual) { // '><' o 'xx'
    for (const o of m.ojos) {
      if (o.userData.raya) o.userData.raya.removeFromParent(); o.visible = !cual; if (!cual) { o.userData.raya = null; continue; }
      const r = (o.userData.r || 0.15) * (cual === 'xx' ? 0.8 : 0.95), g = new THREE.Group(), l = Math.abs(o.position.x) < 0.02 ? 0 : o.position.x < 0 ? 1 : -1; g.position.copy(o.position); g.position.z += r * 0.75;
      if (cual === '><' && l) { palo(g, 0, r * 0.42, r * 1.9, r * 0.36, -l * 0.5); palo(g, 0, -r * 0.42, r * 1.9, r * 0.36, l * 0.5); } else if (cual === '><') palo(g, 0, 0, r * 1.3, r * 0.34, 0); else { palo(g, 0, 0, r * 2, r * 0.36, 0.785); palo(g, 0, 0, r * 2, r * 0.36, -0.785); }
      o.parent.add(g); o.userData.raya = g;
    }
  }
  function cejas(m, a) { // a > 0 enojado, a < 0 triste
    m.grupo.traverse(o => { if (o.name === 'ceja') o.visible = false; }); m.ojos.forEach(o => o.userData.ceja?.removeFromParent()); if (a === null) return;
    for (const o of m.ojos) { const r = o.userData.r || 0.15, l = Math.abs(o.position.x) < 0.02 ? 0 : o.position.x < 0 ? 1 : -1, c = new THREE.Mesh(caja1, negro); c.scale.set(r * 1.8, r * 0.38, r * 0.3); c.position.copy(o.position); c.position.y += r * (a > 0 ? 0.95 : 1.35); c.position.z += r * 0.7; c.rotation.z = -l * a; o.parent.add(c); o.userData.ceja = c; }
  }
  const boca = (m, k) => { const b = m.boca; if (b?.smile) for (const x in b) if (b[x]?.isObject3D) b[x].visible = x === k; };
  const parpado = (m, v) => m.ojos.forEach(o => o.scale.y = v), brazos = (m, i, v) => m.brazos.forEach((b, k) => { if (i === null || b.ph === i) b.g.rotation.z = b.base + b.ph * v; });

  // --- el telón: rayas de velocidad con el color de su elemento ---
  const telon = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { uT: { value: 0 }, uA: { value: new THREE.Color() }, uB: { value: new THREE.Color() }, uK: { value: 0 }, uM: { value: 0 } }, vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = vec4(position.xy, 0.9999, 1.0); }',
    fragmentShader: `varying vec2 vP; uniform float uT, uK, uM; uniform vec3 uA, uB; float az(float n){ return fract(sin(n*91.7)*4375.85); }
      void main(){ vec2 p = vP; float r = length(p); vec3 c;
        if(uM < 0.5){ float n = atan(p.y, p.x)/6.2831*90.0, k = floor(n), q = floor(uT*14.0), l = step(0.55 - uK*0.25, az(k + q*7.0))*smoothstep(0.55 + 0.5*az(k + q), 1.25, r + uK*0.35)*(1.0 - smoothstep(0.25, 0.5, abs(fract(n) - 0.5))); c = mix(uB*0.10, uA*0.55, smoothstep(1.3, 0.1, r)*(0.35 + uK*0.65)); c = mix(c, mix(uA, vec3(1.0), 0.75), l); }
        else { float n = p.x*22.0, k = floor(n), l = step(0.62, az(k + floor(uT*12.0)*3.0))*smoothstep(-0.2, 1.0, p.y + az(k)*0.6); c = mix(vec3(0.02, 0.02, 0.09), vec3(0.16, 0.20, 0.46), smoothstep(-1.0, 1.0, p.y)); c = mix(c, vec3(0.42, 0.50, 0.85), l*0.55); }
        gl_FragColor = vec4(c, 1.0); }` })); telon.frustumCulled = false; telon.renderOrder = 40;
  const gota = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: '#9fe4ff' }));

  const hud = Object.assign(document.createElement('div'), { id: 'drama', hidden: true, innerHTML: '<i></i><p></p>' }); caja.append(hud);
  let D = null; const eje = new THREE.Vector3(), mira = new THREE.Vector3();
  const voz = (e, k, f = 1, espera = 0) => { if (!mudo && audio?.state === 'running') Voces.decir(audio, e, k, f, espera); };

  const honra = x => x === 'muerte' || x === 'honor';
  // g y p: { m, e, x, esc } de ganador y perdedor. saltar(ds) adelanta el reloj de quien la llama
  function crear(g, p, { tipo, vida, semilla, saltar }) {
    quitar(); const r = azar(semilla), uno = l => l[Math.floor(r() * l.length)]; if (!TIPOS.includes(tipo)) tipo = 'normal';
    const eterno = Tardi.es(g.e) && !honra(tipo), [pose, son, frases] = uno((eterno ? INMORTAL : DESPUES)[tipo === 'normal' ? vida < 0.25 ? 'apenas' : vida > 0.7 ? 'paliza' : 'parejo' : tipo]);
    D = { g, p, tipo, pose, son, saltar, boliche: eterno && !g.e.muerta, antes: uno(eterno ? INMORTAL.antes : ANTES[tipo]), luego: uno(frases).replace('{x}', nombreDe(p.e)), hecho: {}, orden: [], el: Magia.elemento(g.e), s: 0, dir: Math.sign(p.x - g.x) || 1, ve: [g.m.grupo.visible, p.m.grupo.visible] };
    for (const q of [g, p]) { const o = q.m.grupo; o.position.set(q.x, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(q.esc); o.updateMatrixWorld(true); q.alto = 0; for (const j of q.m.ojos) q.alto = Math.max(q.alto, j.getWorldPosition(eje).y); q.alto = Math.max(0.55, q.alto || 0.8) * 1.35; const b = new THREE.Box3().setFromObject(o).getSize(mira); q.alto = Math.max(q.alto, Math.min(q.alto * 1.9, Math.max(b.y * 0.85, b.x * 0.95))); q.m.grupo.traverse(z => { D.orden.push([z, z.renderOrder]); z.renderOrder += 50; }); }
    document.querySelectorAll('.dano,.gritazo').forEach(e => e.remove()); escena.add(telon); hud.hidden = false; caja.classList.add('dramatico'); $('info').textContent = ''; return D;
  }
  function quitar() {
    if (!D) return; for (const [o, n] of D.orden) o.renderOrder = n; D.g.m.grupo.visible = D.p.m.grupo.visible = true; telon.removeFromParent(); gota.removeFromParent(); guardar(); hud.hidden = true; caja.classList.remove('dramatico'); D = null;
    camara.position.set(0, 2.1, 6.4); camara.lookAt(0, 1, 0); Magia.apagar();
  }
  const una = (k, f) => { if (!D.hecho[k]) { D.hecho[k] = 1; f(); } };
  const dice = txt => { const p = hud.lastChild; if (p.textContent !== txt) p.textContent = txt; };
  function cara(q, a, d, sube = 0) { // la cámara a la altura de los ojos, girada a radianes
    q.m.grupo.updateMatrixWorld(true); eje.set(0, 0, 0); for (const o of q.m.ojos) eje.add(o.getWorldPosition(mira)); if (q.m.ojos.length) eje.divideScalar(q.m.ojos.length); else eje.set(q.x, q.alto * 0.7, 0); eje.x = q.x + (eje.x - q.x) * 0.4; eje.z = 0; eje.y -= q.alto * 0.06;
    camara.position.set(eje.x + Math.sin(a) * d, eje.y + sube, Math.cos(a) * d); camara.lookAt(eje);
  }
  const en = q => { const o = q.m.grupo; o.position.set(q.x, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(q.esc); return o; };

  function cuadro(s) {
    if (!D) return; D.s = s; const { g, p, dir } = D, U = telon.material.uniforms, H = g.alto; U.uT.value = t % 50;
    const o = en(g), v = en(p), pre = s < PUM; telon.visible = pre; hud.classList.toggle('barras', s < FIN - 0.4);
    if (pre) { g.m.grupo.visible = s < VICTIMA; p.m.grupo.visible = s >= VICTIMA; }
    else una('ve', () => { g.m.grupo.visible = p.m.grupo.visible = true; for (const [z, n] of D.orden) z.renderOrder = n; });
    if (s < VICTIMA) {
      U.uM.value = 0; U.uA.value.set(D.el.colores[0]); U.uB.value.set(D.el.colores[1]); const k = Math.max(0, (s - VUELTA) / (VICTIMA - VUELTA)); U.uK.value = k;
      una('serio', () => { cejas(g.m, D.tipo === 'muerte' || D.tipo === 'honor' ? -0.3 : 0.5); Facciones.mirar(g.m.ojos, 0.75); nota(92, 58, 1.5, 0.35, 'sine'); }); if (s > 0.35) { dice(D.antes); una('habla', () => voz(g.e, 'serio')); }
      const habla = s > 0.35 && s < 1.9; boca(g.m, habla && Math.sin(s * 17) > 0 ? 'open' : 'flat'); parpado(g.m, D.tipo === 'muerte' || D.tipo === 'honor' ? 0.7 : 0.62);
      if (k > 0) { una('junta', () => nota(110, 880, 1.25, 0.22, 'sawtooth')); o.position.x += Math.sin(t * 60) * 0.02 * k; o.position.y = k * 0.12; brazos(g.m, null, k * 1.3); cara(g, 0.28 - suave(k) * (TAU + 0.28), H * (1.55 + Math.sin(k * Math.PI) * 0.45), -0.05); Magia.cuadro(D.el, 0, 0.15 + k * 0.85, { x: o.position.x, y: o.position.y + H * 0.45 - 0.8, z: 0 }, { x: o.position.x + dir * 3, y: 0, z: 0 }); }
      else { cara(g, 0.42 - suave(s / VUELTA) * 0.14, H * (1.85 - suave(s / VUELTA) * 0.4), -0.1 + suave(s / VUELTA) * 0.05); Magia.apagar(); }
    } else if (pre) {
      const k = s - VICTIMA; dice(''); Magia.apagar(); U.uM.value = 1; una('ay', () => { Facciones.mirar(p.m.ojos, 0.4); cejas(p.m, -0.5); boca(p.m, 'flat'); parpado(p.m, 1.12); escena.add(gota); nota(70, 60, 0.12, 0.6, 'sine'); });
      if (k > 0.42) una('cierra', () => { cejas(p.m, null); ojitos(p.m, '><'); boca(p.m, 'open'); voz(p.e, 'susto'); }); if (k > 0.55) una('late', () => nota(70, 60, 0.12, 0.7, 'sine'));
      v.position.x += Math.sin(t * 75) * 0.018 * (1 + k); v.scale.y *= 1 - suave((k - 0.3) * 3) * 0.1; brazos(p.m, null, k > 0.42 ? 1.5 : 0.3); cara(p, -0.12, H_(p) * (1.75 - k * 0.32), 0.04);
      gota.position.set(eje.x + p.alto * 0.36, eje.y + p.alto * (0.34 - suave(k) * 0.3), p.alto * 0.36); gota.scale.set(0.045, 0.07, 0.045).multiplyScalar(p.alto); gota.renderOrder = 60;
    } else if (s < EPILOGO) volar(s, o, v);
    else epilogo(s - EPILOGO, o, v);
    if (s >= FIN) { const x = D; quitar(); return x; }
  }
  const H_ = q => q.alto;

  // --- El boliche del tardígrado: se seca, rueda, ¡chuza!, y revive con una gota ---
  let B = null;
  function sacar(g, p, dir) {
    guardar(); let k = 0; for (const j of g.m.ojos) k = Math.max(k, j.getWorldPosition(mira).y); k = Math.max(0.35, k / 1.43) * 1.15; const bola = new THREE.Group(), tun = Tardi.bolita(), agua = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 2), Brillos.burbuja('#7fd6ff', 0.45, 0.6)), bolos = [];
    tun.position.y = -0.39; bola.add(tun); bola.scale.setScalar(k); bola.visible = agua.visible = false; escena.add(bola, agua);
    const q = new THREE.LatheGeometry([[0, 0], [0.075, 0], [0.12, 0.13], [0.105, 0.25], [0.05, 0.36], [0.045, 0.41], [0.068, 0.47], [0.05, 0.53], [0, 0.55]].map(a => new THREE.Vector2(...a)), 9), blanco = Criaturas.toon('#fffaf0'), rojo = Criaturas.toon('#e8323f'), linea = new THREE.MeshBasicMaterial({ color: 0x1d1420, side: THREE.BackSide }), aro = new THREE.CylinderGeometry(0.058, 0.068, 0.045, 9);
    for (const [x, z] of [[0.62, 0.42], [0.62, -0.42], [0.95, 0.68], [0.95, 0], [0.95, -0.68], [0.3, -0.75]]) { const a = new THREE.Group(), i = bolos.length, m = new THREE.Mesh(q, blanco), l = new THREE.Mesh(q, linea), r = new THREE.Mesh(aro, rojo); l.scale.set(1.24, 1.05, 1.24); l.position.y = -0.012; r.position.y = 0.355; a.add(l, m, r); a.scale.setScalar(0); escena.add(a); bolos.push({ a, x: p.x + dir * x, z, vx: dir * (1.3 + (i * 7 % 5) * 0.45), vy: 2.5 + (i * 3 % 4) * 0.45, vz: z * 1.7 + 0.25, g: 5 + i }); }
    B = { bola, agua, bolos, k };
  }
  function guardar() { if (!B) return; for (const o of [B.bola, B.agua, ...B.bolos.map(b => b.a)]) { o.removeFromParent(); o.traverse(x => { x.geometry?.dispose(); x.material?.dispose(); }); } B = null; }
  const LLUEVE = 6.75, MOJA = 7.0, REVIVE = 7.6;
  function rodar(s, o) {
    const { g, p, dir } = D; if (!B) sacar(g, p, dir); const { bola, agua, bolos, k } = B, r = 0.4 * k, d = s - PUM, u = s - VUELA, seca = suave(d / 0.4), polvo = ['#c08a4e', '#e9c98f', '#8b5a2b'];
    una('seca', () => { Magia.grito('¡BOLA SECA!', { colores: ['#a8652a'] }); nota(520, 90, 0.4, 0.2, 'triangle'); });
    // el cuerpo se encoge hasta volverse bolita, y al final al revés
    const vuelve = suave((s - MOJA - 0.1) / (REVIVE - MOJA - 0.1)); g.m.grupo.visible = d < 0.34 || s >= REVIVE; o.rotation.y = d < 0.34 ? 0 : dir * 0.35; if (d < 0.34) { o.scale.multiplyScalar(1 - seca * 0.55); o.position.x += Math.sin(t * 70) * 0.03; }
    if (d >= 0.34) una('bolita', () => { explotar(g.x, r, 0.4, polvo, 14, 1.6); nota(190, 70, 0.14, 0.5, 'sine'); }); bola.visible = d >= 0.34 && s < REVIVE;
    // toma vuelo, rueda, pega y regresa botando
    const meta = p.x - dir * (r + 0.25), atras = g.x - dir * 0.28; let x = g.x, y = r;
    if (d < 0.75) x = g.x + (atras - g.x) * suave((d - 0.4) / 0.35); else if (u < 0) { x = atras + (meta - atras) * ((d - 0.75) / 0.45) ** 1.7; una('rueda', () => { nota(48, 105, 0.45, 0.5, 'sawtooth'); nota(70, 160, 0.45, 0.3, 'triangle'); }); if (Math.random() < 0.6) explotar(x - dir * r, 0.06, 0.3, polvo, 1, 0.7); }
    else { const w = Math.min(1, u / 1.25), z = 1 - (1 - w) ** 1.6; x = meta + (g.x - meta) * z; y = r + Math.abs(Math.sin(Math.min(1, u / 1.05) * Math.PI * 2)) * 0.42 * (1 - w); }
    bola.position.set(x, y, 0); bola.rotation.z = -(x - g.x) / r; bola.scale.setScalar(k * (d < 0.5 ? 0.7 + 0.3 * suave((d - 0.34) / 0.16) : 1));
    if (u >= 0) una('chuza', () => { Magia.grito('¡CHUZA!', { colores: ['#e8323f'] }); D.temblor = 0.25; }); [0, 0.05, 0.09, 0.16, 0.25, 0.31].forEach((a, i) => { if (u >= a) una('palo' + i, () => nota(1150 - i * 90, 380, 0.07, 0.45, 'triangle')); });
    bolos.forEach((b, i) => { // los bolos brincan a la pista y luego salen volando
      const a = b.a, n = Math.max(0, Math.min(1, (d - 0.42 - i * 0.045) / 0.16)); a.scale.setScalar(k * 1.05 * n * (1 + Math.sin(n * Math.PI) * 0.3)); if (n > 0) una('plop' + i, () => nota(620 + i * 60, 900 + i * 60, 0.05, 0.2, 'sine'));
      const f = Math.max(0, u - i * 0.03); if (!f) { a.position.set(b.x, 0, b.z); a.rotation.set(0, 0, 0); return; }
      const alto = b.vy * f - 3.6 * f * f, cae = b.vy / 3.6, q = Math.min(f, cae); a.position.set(b.x + b.vx * q, Math.max(0.1, alto), b.z + b.vz * q); a.rotation.set(q * b.vz * 2, 0, f < cae ? -Math.sign(b.vx) * q * b.g : -Math.sign(b.vx) * 1.57); a.visible = f < cae + 0.9 || Math.sin(f * 40) > 0 && f < cae + 1.3;
    });
    // la gota
    agua.visible = s > LLUEVE && s < MOJA + 0.45; if (s <= LLUEVE) return; const c = (s - LLUEVE) / (MOJA - LLUEVE);
    if (c < 1) { agua.position.set(g.x, 2.9 - (2.9 - r * 2) * c * c, 0.05); agua.scale.set(0.9 * k, 1.2 * k, 0.9 * k); }
    else { una('moja', () => { nota(760, 240, 0.2, 0.25, 'sine'); explotar(g.x, r * 1.8, 0.3, ['#9fe4ff', '#ffffff', '#5cc8f2'], 14, 1.7); }); const z = Math.min(1, (s - MOJA) / 0.45); agua.position.y = r * (2 - z * 1.6); agua.scale.set(k * (1 + z * 2.4), k * Math.max(0.05, 1 - z), k * (1 + z * 2.2)); bola.scale.set(k * (1 + vuelve * 0.2), k * (1 + vuelve * 0.75), k * (1 + vuelve * 0.2)); bola.position.y = r * (1 + vuelve * 0.75); bola.rotation.z = Math.sin(t * 34) * 0.1 * vuelve; }
    if (s >= REVIVE) { una('revive', () => { ojitos(g.m, null); parpado(g.m, 1); boca(g.m, 'smile'); voz(g.e, 'euforia', 1.1); nota(420, 980, 0.18, 0.2, 'sine'); explotar(g.x, g.alto * 0.5, 0.4, ['#c9f3ff', '#ffffff', '#9fe4ff'], 16, 2.2); }); const z = Math.min(1, (s - REVIVE) / 0.3); o.scale.multiplyScalar(1 + Math.sin(z * Math.PI) * 0.2); o.position.y = Math.sin(z * Math.PI) * 0.2; }
  }

  function volar(s, o, v) {
    const { g, p, dir } = D, h = p.alto * 0.5, f = (s - PUM) / 2.4, u = s - VUELA;
    dice(''); una('pum', () => { gota.removeFromParent(); if (!D.boliche) Magia.grito(D.el.final, D.el); boca(g.m, 'open'); voz(g.e, 'rugido', 1.1); });
    if (D.boliche) rodar(s, o); else o.rotation.y = dir * 0.95; if (D.boliche) ; else if (f < 0.5) { o.position.x += dir * Math.sin(Math.min(1, f * 2) * Math.PI) * 0.3; o.position.y = Math.sin(f * TAU) * 0.18; } else boca(g.m, 'flat'); brazos(g.m, null, f < 0.55 ? 1.2 : 0);
    if (f < 1 && !D.boliche) Magia.cuadro(D.el, 2, f, { x: g.x, y: 0.1, z: 0 }, { x: u > 0 ? D.cx ?? p.x : p.x, y: 0, z: 0 }); else Magia.apagar();
    if (u < 0) { v.position.x += Math.sin(t * 75) * 0.02; v.rotation.y = -dir * 0.5; camara.position.set(0, 2.1, 6.4); camara.lookAt(0, 1, 0); return; }
    una('vuela', () => { voz(p.e, 'dolor', 1.1); nota(420, 70, 1.3, 0.16, 'sine'); SONIDOS.critico(); destello(); explotar(p.x, h, 0.5, ['#fff27a', '#ffffff', D.el.colores[0]], 26, 3.4); });
    const w = Math.max(0, u - 0.1), arco = [[0, 1.35, 1.55, 0, 0.62], [1.35, 2.05, 0.5, 0.62, 0.9], [2.05, 2.4, 0.15, 0.9, 1]].find(a => w < a[1]), giro = Math.min(1, w / 2.05), fin = Math.max(-2.1, Math.min(2.1, p.x + dir * 1.5));
    let y = 0.42, avance = 1; if (arco) { const k = (w - arco[0]) / (arco[1] - arco[0]); const piso = arco[0] ? 0.42 : h + (0.42 - h) * k; y = piso + arco[2] * 4 * k * (1 - k); avance = arco[3] + (arco[4] - arco[3]) * k; }
    [1.35, 2.05, 2.4].forEach((a, n) => { if (w >= a) una('bote' + n, () => { nota([150, 120, 95][n], 45, 0.22, [0.9, 0.6, 0.35][n], 'sine'); D.temblor = [0.2, 0.1, 0.05][n]; explotar(D.cx, 0.12, 0.5, ['#e9dcc0', '#ffffff', '#c9b48a'], [16, 9, 5][n], [2.2, 1.5, 1][n]); if (!n && D.tipo !== 'muerte' && D.tipo !== 'honor') ojitos(p.m, 'xx'); if (!n && (D.tipo === 'muerte' || D.tipo === 'honor')) { ojitos(p.m, null); parpado(p.m, 0.1); } }); });
    const c = p.x + (fin - p.x) * avance, r = -dir * (1 - (1 - giro) ** 1.4) * (TAU + 1.3); D.cx = c; v.position.set(c + Math.sin(r) * h, y - Math.cos(r) * h, 0); v.rotation.set(0, 0, r); if (D.tipo === 'muerte' || D.tipo === 'honor') parpado(p.m, w >= 1.35 ? 0.1 : 1);
    D.caido = { x: v.position.x, y: v.position.y, r }; D.temblor = (D.temblor || 0) * 0.86; const q = suave(u / 0.7), tx = c * 0.8, z = () => (Math.random() - 0.5) * D.temblor;
    const vuelta = D.boliche ? suave((s - 6.55) / 0.5) : 0, mx = tx * q * (1 - vuelta) + g.x * 0.85 * vuelta; // con boliche, la cámara regresa a ver cómo revive
    camara.position.set(mx + z(), 2.1 - q * 0.9 + z(), 6.4 - q * 1.5 - vuelta * 0.5); camara.lookAt(mx, 1 - q * 0.05 + (y - 0.42) * 0.35 * q * (1 - vuelta), 0);
  }
  function tirar(q, k) { if (k) { q.m.grupo.position.set(k.x, k.y, 0); q.m.grupo.rotation.set(0, 0, k.r); } }

  function epilogo(s, o, v) {
    const { g, p, dir, pose } = D, H = g.alto, m = g.m, k = suave(s / 0.7), w = s - 0.5; if (!D.caido) volar(EPILOGO - 0.001, o, v); tirar(p, D.caido); Magia.apagar(); if (B) { guardar(); g.m.grupo.visible = true; ojitos(m, null); }
    una('luego', () => { cejas(m, { reverencia: -0.4, cielo: -0.3, fiu: -0.35, consejo: 0.15, ja: 0.35, risa: 0.4 }[pose] ?? null); Facciones.mirar(m.ojos, 1); if (pose === 'fiu') escena.add(gota); }); if (w > 0) { dice(D.luego); una('dice', () => voz(g.e, D.son)); }
    const habla = w > 0 && w < 1.9 && Math.sin(s * 15) > 0; let a = -dir * 0.1, d = H * 2.7 - k * H * 0.35, ojos = 1, alto = H * 0.72; parpado(m, 1);
    if (pose === 'reverencia') { const b = suave((s - 0.3) / 1.1) - suave((s - 2.8) / 0.7) * 0.25; o.rotation.x = b * 0.55; a = -dir * 0.95; d = H * 3.1; alto = H * 0.6; ojos = b > 0.4 ? 0.1 : 0.7; boca(m, habla && w < 1.6 ? 'open' : 'sad'); }
    else if (pose === 'cielo') { o.rotation.x = -0.3 * suave((s - 0.2) / 1.2); alto = H * 0.28; a = -dir * 0.6; ojos = 0.8; boca(m, habla ? 'open' : 'flat'); if (Math.random() < 0.10) explotar(g.x + (Math.random() - 0.5) * 2.4, 2.1, -0.4, ['#ffd3e6', '#ffffff'], 1, 0.35); }
    else if (pose === 'risa') { const b = w > 0 && w < 1.7 ? 1 : 0; o.position.y = Math.abs(Math.sin(s * 19)) * 0.05 * b; o.rotation.x = -0.14 * b; ojos = b ? 0.15 : 0.7; boca(m, b ? 'open' : 'smile'); brazos(m, null, 0.5 * b); }
    else if (pose === 'ja') { const b = suave((s - 0.35) / 0.25); o.rotation.x = -0.2 * b; o.scale.y *= 1 + 0.06 * Math.sin(Math.min(1, w * 2) * Math.PI) * (w > 0); ojos = 0.45; boca(m, w > 0 && w < 0.7 || habla ? 'open' : 'smile'); brazos(m, null, 0.85 * b); }
    else if (pose === 'bostezo') { const b = Math.sin(Math.max(0, Math.min(1, w / 1.6)) * Math.PI); o.scale.y *= 1 + b * 0.12; o.rotation.x = -b * 0.25; ojos = 1 - b * 0.9; boca(m, b > 0.3 ? 'open' : 'flat'); brazos(m, 1, b * 1.8); }
    else if (pose === 'fiu') { const b = suave(s / 0.4) - suave((s - 2) / 0.5); brazos(m, 1, 2.3 * b + Math.sin(s * 9) * 0.25 * b); o.rotation.z = 0.06 * b; o.scale.y *= 1 - 0.07 * suave((s - 0.8) / 0.6); ojos = w > 0 && w < 1.2 ? 0.12 : 0.9; boca(m, habla ? 'open' : 'smile'); cara(g, a, d); gota.position.set(eje.x + H * 0.33, eje.y + H * (0.3 - Math.min(0.5, s * 0.2)), H * 0.33); gota.scale.set(0.045, 0.07, 0.045).multiplyScalar(H); gota.visible = s < 2.4; }
    else { const b = habla ? 1 : 0; o.rotation.x = 0.05 + b * 0.05; ojos = 0.72; boca(m, b ? 'open' : 'flat'); brazos(m, 1, suave((s - 0.4) / 0.3) * 1.1); }
    if (ojos !== 1) parpado(m, ojos); if (g.e.muerta) o.position.y += 0.25;
    camara.position.set(g.x + Math.sin(a) * d, alto, Math.cos(a) * d); camara.lookAt(g.x + dir * H * 0.12, H * (pose === 'cielo' ? 0.72 : 0.56), 0);
  }

  caja.addEventListener('click', e => { if (!D) return; e.stopImmediatePropagation(); const s = D.s; if (s < 0.4) return; const a = s < PUM ? PUM : s < EPILOGO ? EPILOGO : FIN; D.saltar(a - s); }, true);

  // --- Pelea arcade ---
  function entra(L, datos) {
    if (L.jefe || L.drama || !datos && L.p.every(f => f.vida > 0)) return false;
    const i = datos ? datos.i : L.p[0].vida / L.p[0].max >= L.p[1].vida / L.p[1].max ? 0 : 1, g = L.p[i], p = L.p[1 - i], q = f => ({ m: f.m, e: f.e, x: f.x, esc: f.escala });
    const d = datos || { i, s: Math.floor(Math.random() * 1e9), t: tipoDe(g.e, p.e, L.riesgo), v: +(g.vida / g.max).toFixed(3) };
    L.tiros.forEach(o => soltar(o.o)); L.tiros = []; for (const f of L.p) { f.acto = null; f.aturdido = 0; f.cubre = false; f.y = 0; } L.temblor = 0;
    L.drama = { i, s: 0, d: crear(q(g), q(p), { tipo: d.t, vida: d.v, semilla: d.s, saltar: ds => L.drama && (L.drama.s += ds) }) };
    if (L.red === 'host') { mandarEstado(); Red.enviar({ t: 'fin', gana: i, d }); } return true;
  }
  const saldar_ = L => { if (L.fin === null) { L.honra = ['muerte', 'honor'].includes(L.drama.d.tipo); terminarLucha(L.drama.i); } };
  function arcade(L) {
    const ya = performance.now(), dt = Math.min(0.1, (ya - L.antes) / 1000), R = L.drama; L.antes = ya; R.s += dt; if (R.s >= PUM) saldar_(L); L.p.forEach(f => Pro.mover(f.m.grupo, { firmes: f.firmes }));
    const x = cuadro(R.s); if (x) { L.drama = null; L.remate = 0; L.caido = x.caido; if (!L.honra) SONIDOS[L.fin === L.yo ? 'gana' : 'falla'](); } moverChispas(dt);
  }
  addEventListener('pagehide', () => { if (typeof lucha !== 'undefined' && lucha?.drama) saldar_(lucha); });
  const leer = m => m && TIPOS.includes(m.t) && Number.isFinite(m.s) && Number.isFinite(m.v) ? { i: m.i ? 1 : 0, s: m.s, t: m.t, v: m.v } : null;

  // --- Pelea automática ---
  function auto(P, desde) {
    const i = P.res.ganador, n = P.res.turnos.length, q = k => ({ m: P.modelos[k], e: P.quienes[k], x: k ? 1.15 : -1.15, esc: 0.8 }), u = P.res.turnos[n - 1];
    return crear(q(i), q(1 - i), { tipo: tipoDe(P.quienes[i], P.quienes[1 - i], P.riesgo), vida: u.vida[i] / P.res.max[i], semilla: (P.quienes[0].semilla ^ P.quienes[1].semilla) + n * 977 + u.dano | 0, saltar: ds => P.t0 -= ds });
  }
  return { gestos: { cejas, ojitos, boca, parpado, brazos }, entra, arcade, auto, cuadro, quitar, tirar, saldar: saldar_, leer, PUM, EPILOGO, FIN, ANTES, DESPUES, get s() { return D?.s; }, get de() { return D; } };
})();
