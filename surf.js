// Wavesurfer dentro del MoNo: aquí se abre, se le presta tu Mono de verdad y se cobra al final. El juego vive en surf/ y se baja solo al entrar.
window.Surf = (() => {
  const BASE = 'surf/', trae = src => new Promise((ok, no) => document.head.append(Object.assign(document.createElement('script'), { src: PIEZA(BASE + src), onload: ok, onerror: () => no(new Error('sin conexión')) })));
  let casa = null, partes = null, foco = null;
  const cargar = () => partes ??= Promise.all([window.TresPos ? 0 : trae('tres-pos.js'), window.MotorSurf ? 0 : trae('motor.js'), window.Escuela ? 0 : trae('escuela.js'), (window.SUELTO ? Promise.resolve(new Response(SUELTO.texto(BASE + 'surf.html'))) : fetch(BASE + 'surf.html')).then(r => { if (!r.ok) throw new Error('sin conexión'); return r.text(); })]).catch(e => { partes = null; throw e; });
  const impide = () => { const s = Juego.s; return !s.nacida ? 'Primero tiene que nacer.' : s.muerta ? null : s.durmiendo ? 'Está dormido. Tócalo dos veces para despertarlo.' : s.enfermo ? 'Está enfermito. Cuídalo primero.' : s.n.energia < 15 ? 'Está cansado. Que duerma un rato.' : null; };
  // tu Mono, con todo lo que trae puesto. Se mide sin accesorio, para que una peluca alta no lo encoja
  function prestar() {
    const s = Juego.s, nuevo = e => { const m = Criaturas.crear(e.semilla, e.tipo, e.genes); vestir(m, e); return m; }, caja = new THREE.Box3().setFromObject(nuevo({ ...s, acc: null, cast: null, durmiendo: false }).grupo);
    return { m: nuevo({ ...s, durmiendo: false }), alto: Math.max(0.3, caja.max.y - Math.max(0, caja.min.y)) };
  }
  async function velar() { try { foco = await navigator.wakeLock?.request('screen'); if (!surf) soltar(); } catch {} }
  const soltar = () => { foco?.release?.().catch(() => {}); foco = null; };
  document.addEventListener('visibilitychange', () => { if (surf && !document.hidden) velar(); });
  async function entrar() {
    if (ocupado()) return; const no = impide(); if (no) { sonar('no'); decir(no); irA(null); return lcd(); }
    irA(null); cerrar(); accion = null; const yo = surf = { motor: null }; casa = document.createElement('div'); casa.id = 'surf'; casa.innerHTML = '<p>Sacando la nave…</p><button>Salir</button>'; casa.lastChild.onclick = salir; document.body.append(casa); velar();
    try {
      const hoja = (await cargar())[3]; await Promise.all(['700 16px Orbitron', '900 16px Orbitron', '16px "Share Tech Mono"'].map(f => document.fonts.load(f).catch(() => {}))); if (surf !== yo) return;
      await new Promise(r => setTimeout(r, 30)); if (surf !== yo) return;
      const s = Juego.s, m = prestar(), sh = casa.attachShadow({ mode: 'open' }); sh.innerHTML = hoja; yo.mono = m.m;
      yo.motor = MotorSurf(sh, { base: BASE, mudo, graficos: Graficos, tactil: !matchMedia('(hover:hover) and (pointer:fine)').matches, salir, mono: () => m, pose, articula: (m, p) => articula(m, p, false), pupilas: (m, v) => Facciones.mirar(m.ojos, v),
        reloj: x => { t = x; Brillos.uT.value = x; }, voz: q => { if (!mudo && audio?.state === 'running') Voces.decir(audio, s, q, 0.8); },
        records: () => bolsa.surf || {}, empieza: () => gasta(s, 4), escribe: x => s.clon?.gar ? Clones.chafa(x) : x, escuela: escuela(s), termina: r => termina(s, r) });
    } catch (e) { console.error(e); if (surf === yo) { salir(); decir(e.message === 'sin conexión' ? 'No se pudo bajar la nave. Revisa tu internet.' : 'Este teléfono no pudo abrir la nave.'); lcd(); } }
  }
  const gasta = (s, n) => { if (!s.muerta) { s.n.energia = Math.max(0, s.n.energia - n); Juego.guardar(); } };
  // La escuelita: e.surf = { v: vueltas, w: su cerebrito, h: cuánto agarró en las últimas }. Cada Mono el suyo
  const MODO = { jugueton: 'Decide rapidísimo y se avienta por los clusters. Eso sí, se distrae.', tragon: 'Las quiere TODAS. Los picos no le dan tanto miedo.', tranquilo: 'Se cuida mucho de los picos. Tarda en agarrarle, pero le agarra bien.', dormilon: 'Reacciona tarde y a veces cabecea. Paciencia.' };
  const escuela = s => ({
    nombre: nombreDe(s), genio: Juego.perso(s), modo: MODO[Juego.perso(s)], energia: () => s.muerta ? 'toda la' : `${Math.round(s.n.energia)} %`, cansado: () => s.muerta ? 0 : 1 - s.n.energia / 100, puede: n => s.muerta || s.n.energia >= Math.max(10, n), cansancio: () => `${nombreDe(s)} ya está cansado. Que duerma un rato y le siguen.`, gasta: n => gasta(s, n),
    lee() { const c = s.surf, w = c && Escuela.abrir(c.w); return w ? { v: c.v, w, h: [...c.h] } : { v: 0, w: Escuela.nuevo(s.semilla ^ 0x51f), h: [] }; }, guarda(c) { s.surf = { v: c.v, w: Escuela.empacar(c.w), h: c.h.slice(-80) }; Juego.guardar(); }
  });
  let presume = null;
  function termina(s, r) {
    if (r.modo === 'practica') { if (!s.muerta) s.n.animo = Math.min(100, s.n.animo + 4); Juego.guardar(); return { lugar: -1, dice: r.nota }; }
    const solo = r.modo === 'compite', R = bolsa.surf ??= {}, K = R[r.key] ??= { name: r.name, list: [] }, k = solo ? { list: K.mono ??= [] } : K, antes = [K.list[0]?.s || 0, K.mono?.[0]?.s || 0], e = { n: nombreDe(s).slice(0, 18), s: r.score, d: Date.now() }; let lugar = -1;
    if (r.score > 0) { k.list.push(e); k.list.sort((a, b) => b.s - a.s || a.d - b.d); k.list.length = Math.min(5, k.list.length); lugar = k.list.indexOf(e); } if (!K.list.length && !K.mono?.length) delete R[r.key];
    const l = Object.keys(R); if (l.length > 40) delete R[l.sort((a, b) => (R[a].list[0] || R[a].mono[0]).d - (R[b].list[0] || R[b].mono[0]).d)[0]]; // que no crezca para siempre
    const vale = r.score > 0 ? Math.round((solo ? 0.5 : 1) * Math.min(1, r.dur / 80) * (r.acc * 0.6 + Math.min(40, r.clusters))) : 0, da = Aviones.cobrar(vale); guardarBolsa();
    if (!s.muerta) { s.n.animo = Math.min(100, s.n.animo + 6 + Math.round(r.acc / 12)); } Juego.guardar(); if (r.acc >= 70 && !solo) window.evento?.('ganar');
    const gana = solo && antes[0] > 0 && r.score > antes[0] && lugar === 0, venga = !solo && antes[1] > 0 && r.score > antes[1] && antes[0] <= antes[1]; if (gana) presume = s.id; if (gana || venga) window.anotarDiario?.(s.id, `${gana ? 'Le gané a mi humano' : 'Mi humano me ganó'} en ${r.name.replace(/^[^\p{L}\p{N}]+/u, '')}.`.slice(0, 90));
    const extra = gana ? `¡Te ganó! Tu récord era ${antes[0].toLocaleString()}. ` : venga ? `¡Le ganaste a los Monos! Su récord era ${antes[1].toLocaleString()}. ` : ''; if (gana) window.evento?.('ganar');
    return { lugar, gana, dice: extra + ( da ? `+${da} cupones para ${nombreDe(s)}` : vale ? 'Ya juntaste los cupones de hoy.' : 'Esta vez no hubo cupones.') };
  }
  const di_ = l => decirVoz(Juego.fase(Juego.s) === 'bebé' ? '¡ta ta!' : l[Math.floor(Math.random() * l.length)], true, 'euforia');
  function salir() {
    if (!surf) return; const S = surf; surf = null; try { S.motor?.apagar(); } catch (e) { console.error(e); }
    S.mono?.grupo.traverse(o => { o.geometry?.dispose(); [o.material].flat().forEach(m => m?.dispose?.()); }); casa?.remove(); casa = null; soltar(); ajustar(); lcd();
    if (presume === Juego.s.id) setTimeout(() => { if (!ocupado() && !Juego.s.durmiendo) { hacerGesto('festejo'); di_(['¿quieres que te enseñe?', '¡le gané a mi humano!', 'es cosa de práctica, ¿eh?']); } }, 1500); presume = null;
  }
  $('surfbtn').onclick = entrar;
  return { entrar, salir };
})();
