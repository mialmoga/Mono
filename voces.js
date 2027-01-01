// Voces de animalito hechas al vuelo: garganta que vibra, gruñido, aire y una boca que se abre y se cierra.
// Cada Mono suena según su cuerpo, su boca, su material y su edad; la emoción cambia la melodía.
const Voces = (() => {
  // boca: por dónde resuena cada vocal (dos resonancias)
  const BOCA = { a: [820, 1300], o: [520, 920], u: [340, 760], e: [520, 1850], i: [330, 2350], m: [260, 900] };
  // cuerpo: [tono base, tamaño de la boca (más chico = más agudo), qué tan rasposo]
  const CUERPO = { tardi: [350, 1.32, 0.06], dino: [112, 0.80, 0.70], peludo: [150, 0.92, 0.50], pear: [128, 0.84, 0.45], wide: [118, 0.80, 0.42], cube: [105, 0.76, 0.40], tall: [215, 1.06, 0.22], blob: [300, 1.22, 0.12], gota: [330, 1.28, 0.10], gem: [390, 1.38, 0.08] };
  // cada sonido: [tono al empezar, en medio, al final, cuánto dura, pausa, raspa de más, aire, boca al empezar, boca al final, volumen]
  const SONIDOS_DE = {
    feliz: [[[1, 1.45, 1.25, .15, .05, -.1, .05, 'm', 'a', .9], [1.15, 1.75, 1.45, .2, 0, -.1, .05, 'u', 'a', 1]], [[1.1, 1.3, 1.6, .22, .04, 0, .05, 'm', 'e', 1]], [[1, 1.2, 1.1, .1, .04, 0, .05, 'm', 'o', .8], [1.1, 1.3, 1.2, .1, .04, 0, .05, 'm', 'a', .9], [1.3, 1.7, 1.5, .18, 0, -.1, .05, 'u', 'i', 1]]],
    euforia: [[[1, 1.9, 1.6, .16, .04, -.1, .08, 'u', 'a', 1], [1.3, 2.1, 1.7, .16, .04, -.1, .08, 'u', 'i', 1], [1.2, 2.3, 1.5, .34, 0, 0, .1, 'o', 'a', 1.1]]],
    enojo: [[[.72, .66, .52, .62, .08, .55, .22, 'o', 'a', 1.1], [.9, .75, .55, .24, 0, .6, .4, 'a', 'o', 1.1]], [[.6, .7, .5, .85, 0, .6, .25, 'm', 'o', 1]]],
    decepcion: [[[1.1, .98, .6, .62, .1, -.05, .12, 'e', 'u', .9], [.7, .62, .5, .4, 0, 0, .5, 'u', 'm', .5]], [[1.0, .85, .58, .8, 0, 0, .25, 'a', 'u', .85]]],
    triste: [[[1.45, 1.6, 1.1, .42, .1, -.1, .08, 'i', 'u', .7], [1.35, 1.45, .85, .6, 0, -.1, .12, 'i', 'u', .75]]],
    hambre: [[[.32, .4, .28, .55, .06, .7, .1, 'u', 'o', .7], [1.2, 1.35, .95, .42, 0, 0, .06, 'm', 'a', .8]]],
    sueno: [[[.85, 1.3, .5, 1.05, 0, 0, .3, 'o', 'a', .75]]],
    dormido: [[[.42, .46, .4, .75, .45, .55, .35, 'm', 'o', .32], [.6, .5, .4, .7, 0, 0, .6, 'u', 'u', .16]]],
    mimo: [[[.5, .54, .5, .95, 0, .75, .05, 'm', 'm', .75]], [[1.1, 1.5, 1.2, .17, .03, 0, .05, 'm', 'i', .8], [.5, .53, .48, .7, 0, .75, .05, 'm', 'm', .7]]],
    comer: [[[.9, 1.05, .9, .13, .07, .2, .35, 'm', 'a', .8], [.95, 1.1, .9, .13, .07, .2, .35, 'm', 'a', .8], [1, 1.35, 1.1, .3, 0, 0, .05, 'm', 'm', .8]]],
    sorpresa: [[[1.2, 2.2, 1.7, .2, 0, -.1, .1, 'o', 'i', 1]]],
    curioso: [[[1, 1.05, 1.65, .28, 0, -.05, .05, 'm', 'e', .85]]],
    dolor: [[[1.9, 1.5, .95, .17, 0, .15, .15, 'a', 'o', .9]]],
    rugido: [[[.75, 1, .62, .95, 0, .65, .3, 'o', 'a', 1.35]]],
    osh: [[[.95, .82, .7, .2, .0, -.05, .25, 'o', 'o', .95], [.6, .55, .45, .5, 0, -.6, 1, 'e', 'i', .8]], [[.8, .75, .7, .12, .05, .2, .3, 'm', 'o', .7], [1.05, .85, .62, .24, 0, 0, .3, 'o', 'o', 1], [.6, .5, .42, .42, 0, -.6, 1, 'e', 'i', .8]]],
    ohoh: [[[1.2, 1.15, 1.02, .17, .1, 0, .06, 'o', 'o', 1], [.88, .84, .72, .32, 0, 0, .08, 'o', 'o', .9]]],
    suspiro: [[[.9, 1.05, .5, .95, 0, -.4, .95, 'a', 'u', .6]]],
    serio: [[[.62, .6, .55, .3, .06, .15, .1, 'o', 'a', 1], [.58, .62, .5, .22, .05, .15, .1, 'e', 'o', .95], [.6, .55, .42, .62, 0, .25, .12, 'a', 'u', 1.05]], [[.66, .6, .56, .2, .16, .1, .1, 'm', 'o', .95], [.6, .58, .5, .26, .05, .2, .1, 'a', 'e', 1], [.56, .5, .38, .7, 0, .3, .15, 'o', 'm', 1.05]]],
    grave: [[[.72, .78, .66, .2, .05, .05, .1, 'e', 'a', .9], [.7, .66, .6, .18, .04, .05, .1, 'o', 'e', .9], [.68, .74, .5, .46, 0, .1, .12, 'a', 'o', 1]]],
    honor: [[[.8, .78, .66, .4, .1, -.2, .25, 'u', 'o', .75], [.72, .7, .52, .8, 0, -.2, .35, 'o', 'm', .75]], [[.7, .74, .6, .34, .08, -.2, .25, 'm', 'o', .75], [.76, .7, .6, .26, .07, -.2, .25, 'e', 'o', .7], [.64, .6, .46, .7, 0, -.2, .4, 'a', 'u', .7]]],
    risa: [[[.95, 1.05, .85, .12, .05, .25, .25, 'e', 'e', .95], [.9, 1, .8, .12, .05, .25, .25, 'e', 'e', 1], [.85, .95, .75, .12, .06, .3, .25, 'e', 'e', 1], [.8, .9, .7, .12, .06, .3, .25, 'e', 'a', 1], [.75, .82, .5, .42, 0, .4, .3, 'e', 'a', 1.05]]],
    ja: [[[1, 1.25, .8, .34, .1, .15, .3, 'a', 'a', 1.25], [.8, .85, .6, .3, 0, .1, .15, 'm', 'a', .7]]],
    fiu: [[[1.5, 1.9, .7, .6, .14, -.8, 1, 'i', 'u', .8], [.8, .9, .6, .22, .05, -.1, .2, 'o', 'e', .8], [.75, .8, .55, .4, 0, -.1, .25, 'e', 'a', .8]]],
    susto: [[[1.7, 2.1, 1.8, .16, .03, -.1, .15, 'i', 'i', .9], [1.8, 2.2, 1.9, .14, .03, -.1, .15, 'i', 'i', .9], [1.9, 2.3, 1.5, .3, 0, 0, .2, 'i', 'a', 1]]],
    malo: [[[1.05, .95, .8, .5, .08, .1, .3, 'u', 'm', .6], [.9, .85, .6, .5, 0, .1, .4, 'e', 'u', .55]]]
  };
  const garganta = e => {
    const g = Criaturas.genesDe(e.semilla, e.tipo, e.genes), n = (e.semilla >>> 3) % 100 / 100, fase = Juego.fase(e), [f, b, r] = CUERPO[g.forma] || CUERPO.blob;
    const V = { f: f * (0.82 + n * 0.42), b: b * (0.94 + n * 0.12), r, vib: 0.018, eco: { metal: 0.5, cristal: 0.6, perla: 0.3 }[g.m1] || 0, sordo: g.m1 === 'peluche', tiembla: g.m1 === 'gomita' ? 0.05 : 0, aire: 0, ave: false };
    if (g.boca === 'pico' && g.forma !== 'peludo' && g.forma !== 'dino') { V.ave = true; V.f *= 2; V.b *= 1.25; V.r *= 0.4; }
    if (g.boca === 'gato') { V.f *= 1.3; V.b *= 1.08; V.r *= 0.7; } if (g.boca === 'colmillo') V.r = Math.min(0.85, V.r + 0.14);
    const k = { 'bebé': [1.75, 1.35, 0.35], 'niño': [1.35, 1.18, 0.6], joven: [1.12, 1.06, 0.85], viejo: [0.85, 0.96, 1.25] }[fase]; if (k) { V.f *= k[0]; V.b *= k[1]; V.r = Math.min(0.9, V.r * k[2]); } if (fase === 'viejo') V.vib = 0.035;
    if (e.muerta) { V.f *= 0.8; V.aire = 0.5; V.vib = 0.06; V.r *= 0.3; }
    return V;
  };
  const cosas = new WeakMap(); // ruido, saturación y salida de cada contexto de audio
  function taller(ctx) {
    let T = cosas.get(ctx); if (T) return T;
    const n = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const curva = new Float32Array(257); for (let i = 0; i < 257; i++) curva[i] = Math.tanh((i / 128 - 1) * 2.6);
    const junta = ctx.createDynamicsCompressor(); junta.threshold.value = -16; junta.ratio.value = 5; junta.attack.value = 0.004; junta.release.value = 0.12; const sale = ctx.createGain(); sale.gain.value = 0.85; junta.connect(sale).connect(ctx.destination);
    cosas.set(ctx, T = { n, curva, junta }); return T;
  }
  function silaba(ctx, V, [a, m, z, dura, , raspa, aire, b1, b2, vol], ini, fuerza) {
    const T = taller(ctx), r = Math.max(0, Math.min(1, V.r + raspa)), fin = ini + dura, nodos = [], G = v => { const g = ctx.createGain(); g.gain.value = v; return g; }, osc = (tipo, f) => { const o = ctx.createOscillator(); o.type = tipo; o.frequency.value = f; o.start(ini); o.stop(fin + 0.05); nodos.push(o); return o; };
    const curva = (p, x, y, w) => { p.setValueAtTime(x, ini); p.linearRampToValueAtTime(y, ini + dura * 0.42); p.linearRampToValueAtTime(w, fin); }, d = 0.95 + Math.random() * 0.1;
    const mezcla = G(1), cuerda = osc('sawtooth', V.f), baja = osc('square', V.f / 2); curva(cuerda.frequency, V.f * a * d, V.f * m * d, V.f * z * d); curva(baja.frequency, V.f * a * d / 2, V.f * m * d / 2, V.f * z * d / 2);
    // tiembla la voz; las aves trinan
    const vib = osc('sine', V.ave ? 19 : V.tiembla ? 9 : 5.6), hondo = G(V.f * (V.ave ? 0.10 : V.vib + V.tiembla)); vib.connect(hondo); hondo.connect(cuerda.frequency);
    const c1 = G(0.5), c2 = G(0.42 * r); cuerda.connect(c1).connect(mezcla); baja.connect(c2).connect(mezcla);
    const soplo = ctx.createBufferSource(); soplo.buffer = T.n; soplo.loop = true; soplo.start(ini, Math.random()); soplo.stop(fin + 0.05); const pasa = ctx.createBiquadFilter(); pasa.type = 'bandpass'; pasa.frequency.value = 1700 * V.b; pasa.Q.value = 0.6; const sg = G(0.9 * Math.min(1, aire + V.aire + r * 0.10)); soplo.connect(pasa).connect(sg).connect(mezcla);
    // el gruñido: la garganta se abre y se cierra unas treinta veces por segundo
    const gru = G(1 - r * 0.5), aleteo = osc('sawtooth', (V.f * m < 90 ? 21 : 27) + Math.random() * 9), prof = G(r * 0.5); aleteo.connect(prof).connect(gru.gain); mezcla.connect(gru);
    const sat = ctx.createWaveShaper(); sat.curve = T.curva; gru.connect(sat);
    const env = G(0), [p1, p2] = BOCA[b1], [q1, q2] = BOCA[b2], tubo = (x, y, q, v) => { const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(x * V.b, ini); f.frequency.linearRampToValueAtTime(y * V.b, ini + dura * 0.6); sat.connect(f).connect(G(v)).connect(env); };
    tubo(p1, q1, 4.5, 1.5); tubo(p2, q2, 6, 1.0); tubo(2750, 2900, 5, V.sordo ? 0.08 : 0.32); const cuerpo = ctx.createBiquadFilter(); cuerpo.type = 'lowpass'; cuerpo.frequency.value = V.sordo ? 420 : 700; const cg = G(0.30); sat.connect(cuerpo).connect(cg).connect(env);
    const pico = 0.55 * vol * fuerza, sube = Math.min(0.045, dura * 0.25); env.gain.setValueAtTime(0.0001, ini); env.gain.exponentialRampToValueAtTime(pico, ini + sube); env.gain.setValueAtTime(pico, ini + dura * 0.55); env.gain.exponentialRampToValueAtTime(0.0008, fin); env.connect(T.junta);
    if (V.eco) { const e = ctx.createBiquadFilter(); e.type = 'bandpass'; e.frequency.value = V.f * m * 5.02; e.Q.value = 38; const eg = G(V.eco * 1.6); env.connect(e).connect(eg).connect(T.junta); nodos[0].addEventListener('ended', () => setTimeout(() => eg.disconnect(), 700)); }
    nodos[0].addEventListener('ended', () => setTimeout(() => env.disconnect(), 60));
  }
  // hace sonar a e con esa emoción; regresa cuánto dura
  function decir(ctx, e, emocion = 'feliz', fuerza = 1, espera = 0) {
    if (Vilano.es(e)) return Vilano.voz(ctx, taller(ctx), e, emocion, fuerza, espera);
    const l = SONIDOS_DE[emocion] || SONIDOS_DE.feliz, frase = l[Math.floor(Math.random() * l.length)], V = garganta(e); let c = 0; for (const s of frase) { silaba(ctx, V, s, ctx.currentTime + espera + 0.01 + c, fuerza); c += s[3] + s[4]; } return c;
  }
  // toquidos en el vidrio
  function toc(ctx, duro = false, espera = 0) {
    const T = taller(ctx), i = ctx.currentTime + espera + 0.005, o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(duro ? 230 : 410, i); o.frequency.exponentialRampToValueAtTime(duro ? 85 : 210, i + 0.07); g.gain.setValueAtTime(duro ? 1.0 : 0.62, i); g.gain.exponentialRampToValueAtTime(0.001, i + (duro ? 0.20 : 0.11)); o.connect(g).connect(T.junta); o.start(i); o.stop(i + 0.24);
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), h = ctx.createGain(); s.buffer = T.n; f.type = 'bandpass'; f.frequency.value = duro ? 900 : 1900; f.Q.value = 2.2; h.gain.setValueAtTime(duro ? 0.9 : 0.6, i); h.gain.exponentialRampToValueAtTime(0.001, i + 0.035); s.connect(f).connect(h).connect(T.junta); s.start(i, Math.random() * 0.8); s.stop(i + 0.05);
    const v = ctx.createOscillator(), w = ctx.createGain(); v.frequency.value = duro ? 1150 : 2350; w.gain.setValueAtTime(0.09, i); w.gain.exponentialRampToValueAtTime(0.0008, i + 0.16); v.connect(w).connect(T.junta); v.start(i); v.stop(i + 0.18); // el vidrio
  }
  return { decir, toc, garganta, EMOCIONES: Object.keys(SONIDOS_DE) };
})();
