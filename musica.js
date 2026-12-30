// Música hecha al vuelo, sin archivos de audio: melodías propias, tres sabores y una bandita con mezcla.
// Se calla con el botón de sonido. En casa hay silencio, para que se oiga al Mono.
(() => {
  // --- Las rolas ---
  // 8 corcheas por compás. «-» alarga la nota, «.» es silencio. Cada parte trae un acorde por compás.
  // A = tema, B = la otra parte, R = remate antes de volver a empezar.
  // energia: 0 flota, 1 baila, 2 corre, 3 pelea en serio
  const FORMA = 'A A B A R';
  const ESCENAS = {
    pueblo: { bpm: 100, energia: 1, forma: FORMA,
      A: ['C Am F G C F G C', `
        E5 - G5 E5 D5 - C5 . | C5 E5 A5 - G5 E5 - . | F5 - A5 F5 E5 D5 C5 D5 | D5 - G4 B4 D5 - - . |
        E5 G5 C6 - B5 G5 E5 . | A5 - G5 F5 A5 - C6 . | B5 A5 G5 F5 E5 - D5 . | C5 - E5 G5 C5 - - .`],
      B: ['Am Em F C Dm G C G', `
        A5 - - G5 E5 - C5 . | B5 - - G5 E5 - B4 . | A5 - F5 A5 C6 - A5 F5 | G5 - E5 G5 C5 - - . |
        F5 - F5 E5 D5 - F5 A5 | G5 - F5 D5 B4 - D5 . | E5 - G5 E5 C5 - E5 G5 | D5 - B4 D5 G5 - - .`],
      R: ['F G C G', 'C6 C6 A5 F5 A5 - C6 . | B5 B5 G5 D5 G5 - B5 . | C6 - G5 E5 C5 . C5 . | G4 . B4 . D5 . G5 .'] },
    combate: { bpm: 138, energia: 2, forma: FORMA,
      A: ['Am Am F G Am F E E', `
        A4 A4 C5 E5 A5 - G5 E5 | A4 A4 C5 E5 D5 C5 B4 C5 | F5 - E5 F5 A5 - F5 C5 | G5 - F#5 G5 B5 G5 D5 . |
        A5 . A5 G5 E5 - C5 E5 | F5 E5 F5 A5 C6 - A5 . | B5 - G#5 E5 B5 - G#5 E5 | E5 F#5 G#5 A5 B5 - E5 .`],
      B: ['F G Em Am F G E E', `
        C6 - A5 F5 C5 - F5 A5 | B5 - G5 D5 B4 - D5 G5 | G5 - E5 B4 E5 - G5 B5 | C6 B5 A5 E5 A5 - - . |
        A5 A5 . F5 A5 C6 . A5 | B5 B5 . G5 B5 D6 . B5 | G#5 - B5 - E6 - B5 G#5 | E5 F5 E5 D5 B4 - E5 .`],
      R: ['Am G F E', 'A5 . A5 . E5 . A5 . | G5 . G5 . D5 . G5 . | F5 . F5 . C5 . F5 . | E5 E5 G#5 G#5 B5 B5 E6 .'] },
    apuro: { bpm: 150, energia: 3, forma: 'A B', // cuando la pelea está por acabarse
      A: ['Em Em C B Em Em F B', `
        E5 E5 . E5 G5 - F#5 E5 | E5 E5 . E5 B5 - A5 G5 | C6 - B5 G5 E5 - G5 . | B5 - A5 F#5 D#5 - B4 . |
        E5 G5 B5 E6 - D6 B5 . | G5 B5 E6 G6 - F#6 E6 . | F6 - E6 C6 A5 - C6 . | D#6 - B5 - F#5 - D#5 .`],
      B: ['Am Em C D Am C B B', `
        A5 - C6 A5 E5 - A5 . | G5 - B5 G5 E5 - G5 . | C6 . G5 . E5 . G5 C6 | D6 . A5 . F#5 . A5 D6 |
        E6 - D6 C6 A5 - E5 . | E6 - C6 G5 E5 - G5 . | D#5 F#5 B5 D#6 - B5 F#5 . | B5 . B5 . D#6 . F#6 .`] },
    jefe: { bpm: 126, energia: 3, forma: FORMA,
      A: ['Dm Dm Eb Dm Bb C Dm A', `
        D5 . D5 D#5 D5 - A4 . | D5 . F5 E5 D#5 - D5 . | D#5 - G5 - A#5 - G5 . | A5 - F5 D5 A4 - - . |
        A#4 D5 F5 A#5 A5 - F5 . | C5 E5 G5 C6 A#5 - G5 . | A5 A5 . A5 G#5 - A5 D6 | C#6 - A5 E5 C#5 - A4 .`],
      B: ['Gm Dm Eb Bb Gm A Dm A', `
        G5 - A#5 G5 D5 - G5 . | F5 - A5 F5 D5 - A4 . | D#5 - G5 D#5 A#4 - D#5 G5 | F5 - D5 - A#4 - - . |
        A#5 . A#5 A5 G5 - D5 G5 | A5 . A5 G5 E5 - C#5 E5 | F5 E5 D5 A4 D5 - F5 A5 | C#6 - - A5 E5 - C#5 .`],
      R: ['Dm Eb Dm A', 'D5 . . D5 . . D5 . | D#5 . . D#5 . . D#5 . | D5 . F5 . A5 . D6 . | C#6 C#6 A5 A5 E5 E5 C#5 .'] },
    juego: { bpm: 112, energia: 1, forma: FORMA,
      A: ['F Dm Bb C F Am Bb C', `
        A4 C5 F5 . A5 - F5 . | D5 - F5 D5 A4 - - . | A#4 D5 F5 A#5 A5 - F5 . | G5 - E5 C5 E5 - G5 . |
        A5 . C6 A5 F5 . A4 C5 | E5 - C5 E5 A5 - E5 . | D5 F5 A#5 F5 D5 - F5 . | E5 G5 A#5 G5 C6 - - .`],
      B: ['Dm Am Bb F Gm C F C', `
        F5 - D5 F5 A5 - F5 . | E5 - C5 E5 A5 - - . | D5 F5 A#5 - F5 - D5 . | C5 F5 A5 - F5 - C5 . |
        G5 - A#5 G5 D5 - G5 . | E5 - G5 E5 C5 - E5 G5 | A5 C6 A5 F5 C5 - F5 . | G5 . E5 . C5 . . .`],
      R: ['Bb C F C', 'A#5 . F5 . D5 . F5 . | G5 . E5 . C5 . E5 . | F5 A5 C6 A5 F5 - - . | C5 . C5 . E5 G5 C6 .'] },
    synth: { bpm: 126, energia: 2, forma: FORMA, onda: true, // Desierto Neón
      A: ['Am Am F F C C G Em', `
        A4 - - E5 - - A5 - | G5 - E5 - - - C5 D5 | C5 - - F5 - - A5 - | G5 - F5 - - - E5 . |
        E5 - - G5 - - C6 - | B5 - G5 - - - E5 G5 | D5 - - G5 - - B5 - | B5 - A5 - G5 - E5 .`],
      B: ['F G Am Am F G C E', `
        C6 - - - A5 - F5 - | D6 - - - B5 - G5 - | E6 - - - - - C6 - | A5 - C6 - E5 - - . |
        A5 - F5 A5 C6 - - . | B5 - G5 B5 D6 - - . | E6 - D6 C6 G5 - E5 - | G#5 - B5 - E6 - - .`],
      R: ['Am G F E', 'A5 . A5 . . A5 . E5 | G5 . G5 . . G5 . D5 | F5 . F5 . . F5 . C5 | E5 G#5 B5 E6 D6 B5 G#5 E5'] },
    carrera: { bpm: 144, energia: 2, forma: FORMA,
      A: ['G D Em C G D C D', `
        G5 G5 . D5 G5 . B5 . | A5 A5 . F#5 D5 . F#5 A5 | B5 - G5 E5 G5 - B5 . | C6 - B5 A5 G5 - E5 . |
        D5 G5 B5 D6 - B5 G5 . | A5 F#5 A5 D6 - A5 F#5 . | E5 G5 C6 - B5 A5 G5 E5 | F#5 . A5 . D6 - - .`],
      B: ['Em Bm C G Am D G D', `
        E5 - G5 B5 - G5 E5 . | D5 - F#5 B5 - F#5 D5 . | C5 E5 G5 C6 - G5 E5 . | B4 D5 G5 B5 - G5 D5 . |
        C6 - A5 E5 A5 - C6 . | A5 - F#5 D5 F#5 - A5 . | B5 A5 G5 D5 G5 A5 B5 D6 | C6 A5 F#5 A5 D5 - - .`],
      R: ['C D G D', 'E5 E5 . G5 C6 . G5 . | F#5 F#5 . A5 D6 . A5 . | G5 B5 D6 B5 G5 . G5 . | D5 . D5 . F#5 A5 D6 .'] },
    cielo: { bpm: 140, energia: 2, forma: FORMA,
      A: ['G Em C D G Em C D', `
        D5 . G5 . B5 - A5 G5 | E5 - G5 . B5 - - . | C6 - B5 A5 G5 - E5 . | F#5 - A5 . D5 - - . |
        D5 . G5 . B5 - D6 B5 | E6 - D6 B5 G5 - B5 . | C6 B5 A5 G5 E5 - G5 A5 | D6 - A5 F#5 D5 - - .`],
      B: ['C D G Em C D G D', `
        E5 G5 C6 . G5 - E5 . | F#5 A5 D6 . A5 - F#5 . | B5 - A5 G5 D5 - G5 . | B5 - G5 E5 B4 - E5 . |
        C6 C6 . A5 G5 - E5 . | D6 D6 . B5 A5 - F#5 . | G5 - B5 D6 G6 - D6 . | A5 - F#5 D5 A4 - D5 .`],
      R: ['C D G D', 'C6 . G5 . E5 . G5 . | D6 . A5 . F#5 . A5 . | G6 - D6 B5 G5 - . . | D5 E5 F#5 A5 D6 . . .'] },
    oleaje: { bpm: 132, energia: 2, forma: 'A A B',
      A: ['F C Bb C F C Bb C', `
        C5 . F5 . A5 . G5 F5 | E5 - G5 . C5 - - . | D5 . F5 . A#5 . A5 G5 | E5 - G5 - C6 - - . |
        A5 A5 . F5 C6 - A5 . | G5 G5 . E5 C5 - E5 . | F5 - D5 F5 A#5 - F5 . | E5 G5 A#5 G5 E5 - C5 .`],
      B: ['Dm Am Bb F Gm Dm C C', `
        F5 - A5 - D6 - A5 . | E5 - A5 - C6 - A5 . | D5 F5 A#5 - F5 - D5 . | C5 F5 A5 - F5 - - . |
        G5 - A#5 - D6 - A#5 . | A5 - F5 - D5 - F5 . | G5 . E5 . G5 . A#5 . | C6 - G5 E5 C5 - - .`] },
    neon: { bpm: 148, energia: 2, forma: 'A A B',
      A: ['Am F G Em Am F G Am', `
        A5 - E5 A5 C6 - B5 A5 | C6 - A5 F5 A5 - - . | B5 - G5 B5 D6 - B5 G5 | B5 - G5 E5 G5 - - . |
        A5 - E5 A5 C6 - D6 E6 | F6 - E6 C6 A5 - C6 . | D6 - B5 G5 B5 - D6 . | C6 - B5 - A5 - - .`],
      B: ['F G Em Am F G A A', `
        F5 A5 C6 . A5 C6 F6 . | G5 B5 D6 . B5 D6 G6 . | E6 - B5 G5 E5 - G5 . | A5 - C6 E6 C6 - A5 . |
        F6 - E6 C6 A5 - C6 . | G6 - F#6 D6 B5 - D6 . | E6 . E6 . C#6 . E6 . | A5 C#6 E6 C#6 A5 - - .`] },
    orbita: { bpm: 138, energia: 2, forma: 'A A B',
      A: ['Em C D Em Em C D B', `
        E5 . B5 . G5 . B5 . | E5 . C6 . G5 . C6 . | F#5 . D6 . A5 . D6 . | B5 - G5 F#5 E5 - - . |
        E5 . B5 . E6 . B5 . | G5 . C6 . E6 . C6 . | F#6 - D6 A5 F#5 - A5 . | B5 - A5 F#5 D#5 - B4 .`],
      B: ['C D Em Em Am Em F B', `
        G5 - E5 G5 C6 - G5 . | A5 - F#5 A5 D6 - A5 . | B5 - G5 B5 E6 - D6 B5 | G5 - B5 - E5 - - . |
        C6 - A5 E5 A5 - C6 . | B5 - G5 E5 G5 - B5 . | A5 C6 F6 - C6 - A5 . | D#6 . B5 . F#5 . D#5 .`] },
    mar: { bpm: 84, energia: 0, forma: FORMA,
      A: ['D Bm G A D F#m G A', `
        F#5 - - A5 - - F#5 - | D5 - - F#5 - - B4 - | B4 - D5 - G5 - - F#5 | E5 - - C#5 A4 - - . |
        F#5 - A5 - D6 - - A5 | C#6 - - A5 F#5 - - . | B5 - A5 G5 - - D5 - | E5 - - - A5 - - .`],
      B: ['G A F#m Bm Em A D D', `
        B5 - - D6 - - B5 - | C#6 - - A5 - - E5 - | A5 - F#5 - C#5 - F#5 - | D5 - - B4 F#5 - - . |
        G5 - E5 - B4 - E5 G5 | A5 - - G5 E5 - C#5 - | D5 - F#5 A5 D6 - - - | D6 - - . A5 - F#5 .`],
      R: ['Bm G D A', 'D5 . F#5 . B5 - - - | B5 . G5 . D5 - - - | A5 . F#5 . D5 - - - | E5 - - - - - - .'] }
  };
  const SABORES = [['cumbia', 'cumbia'], ['clasica', 'game boy'], ['tranqui', 'tranqui'], ['no', 'no']];
  let sabor = 'cumbia';
  try { const v = localStorage.getItem('mono-musica'); if (SABORES.some(x => x[0] === v)) sabor = v; } catch {}

  // Las notas se guardan como números MIDI (La4 = 69)
  const SEMITONOS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = (nombre, octava) => { // 'F#5', o 'Eb' con octava aparte
    const [, l, alt, o] = /^([A-G])([#b]?)(\d?)$/.exec(nombre);
    return SEMITONOS[l] + (alt === '#' ? 1 : alt === 'b' ? -1 : 0) + 12 * (+(o || octava) + 1);
  };
  const hz = m => 440 * 2 ** ((m - 69) / 12);

  // Desenrolla la forma en compases. nivel: 0 entrada ligera, 1 banda completa, 2 todo adentro
  for (const e of Object.values(ESCENAS)) {
    e.compases = [];
    const partes = e.forma.split(' ');
    partes.forEach((p, n) => {
      const acordes = e[p][0].split(' '), pasos = e[p][1].replace(/\|/g, ' ').trim().split(/\s+/);
      acordes.forEach((a, k) => {
        const m = a.endsWith('m'), raiz = midi(a.replace(/m$/, ''), 2), notas = [];
        for (let i = 0; i < 8; i++) {
          const x = pasos[k * 8 + i];
          if (x === '.' || x === '-') { notas.push(null); continue; }
          let largo = 1; while (pasos[k * 8 + i + largo] === '-') largo++;
          const alta = midi(x), tonos = [0, m ? 3 : 4, 7];
          // segunda voz: el tono del acorde más cercano por debajo, a una tercera o más
          let baja = alta - 3; while (!tonos.includes((((baja - raiz) % 12) + 12) % 12)) baja--;
          notas.push({ alta, baja, largo });
        }
        e.compases.push({ parte: p, nivel: p === 'A' ? Math.min(2, n) : 2, raiz, tonos: [0, m ? 3 : 4, 7], notas, ultimo: k === acordes.length - 1 });
      });
    });
  }

  // --- La banda ---
  // Todo suena dentro de un contexto de audio, así que también se puede grabar sin bocina para revisarlo.
  function crearMotor(ctx) {
    const sr = ctx.sampleRate;
    const nodo = (tipo, valores, destino) => {
      const n = ctx['create' + tipo]();
      for (const [k, v] of Object.entries(valores)) n[k] instanceof AudioParam ? n[k].value = v : n[k] = v;
      if (destino) n.connect(destino);
      return n;
    };
    // mezcla: volumen > filtro (bajo el agua, poderes) > compresor > bocina
    const compresor = nodo('DynamicsCompressor', { threshold: -20, knee: 12, ratio: 4, attack: 0.006, release: 0.18 }, nodo('Gain', { gain: 0.5 }, ctx.destination)); // más bajita que los efectos del juego
    const filtro = nodo('BiquadFilter', { type: 'lowpass', frequency: 18000, Q: 0.4 }, compresor);
    const mezcla = nodo('Gain', { gain: 0.8 }, filtro);

    // cuartito con eco: un impulso de ruido que se apaga, distinto en cada oído
    const largoSala = Math.round(sr * 1.5), impulso = ctx.createBuffer(2, largoSala, sr);
    for (let k = 0; k < 2; k++) {
      const d = impulso.getChannelData(k); let antes = 0;
      for (let i = 0; i < largoSala; i++) { const x = i / largoSala; antes += ((Math.random() * 2 - 1) - antes) * (0.6 - 0.45 * x); d[i] = antes * (1 - x) ** 3.2; }
    }
    const sala = nodo('Convolver', { buffer: impulso }, mezcla);
    const eco = ctx.createDelay(1), regreso = nodo('Gain', { gain: 0.3 }), opaco = nodo('BiquadFilter', { type: 'lowpass', frequency: 2600 });
    eco.connect(opaco).connect(regreso).connect(eco); opaco.connect(mezcla);

    // percusiones: se calculan una vez y se reusan, para no gastar batería
    const TAU = Math.PI * 2, azar = () => Math.random() * 2 - 1;
    const muestra = (dur, hacer) => {
      const b = ctx.createBuffer(1, Math.ceil(sr * dur), sr), d = b.getChannelData(0); let pico = 0;
      const f = hacer(); for (let i = 0; i < d.length; i++) { d[i] = f(i / sr) * Math.min(1, (d.length - i) / 60); pico = Math.max(pico, Math.abs(d[i])); }
      for (let i = 0; i < d.length; i++) d[i] /= pico;
      return b;
    };
    const agudo = () => { let a = 0; return x => { const y = x - a; a = x; return y; }; }; // quita graves
    const parche = (f0, f1, cae, golpe) => () => { let fase = 0; return t => { fase += TAU * (f1 + (f0 - f1) * Math.exp(-t * 28)) / sr; return Math.sin(fase) * Math.exp(-t * cae) + azar() * golpe * Math.exp(-t * 170); }; };
    const raspa = (dur, dientes) => () => { const h = agudo(); return t => h(azar()) * (0.15 + Math.max(0, Math.sin(TAU * t * dientes)) ** 3) * Math.sin(Math.PI * Math.min(1, t / dur)) ** 0.6; };
    const T = {
      bombo: muestra(0.32, parche(170, 48, 13, 0.25)),
      conga: muestra(0.3, parche(330, 215, 15, 0.3)),
      tumba: muestra(0.36, parche(240, 148, 12, 0.3)),
      seco: muestra(0.09, parche(520, 330, 55, 0.7)),
      campana: muestra(0.22, () => t => (Math.sign(Math.sin(TAU * 562 * t)) + Math.sign(Math.sin(TAU * 845 * t))) * Math.exp(-t * 24) * 0.5 + Math.sin(TAU * 1690 * t) * Math.exp(-t * 45)),
      caja: muestra(0.2, () => { const h = agudo(); return t => h(azar()) * Math.exp(-t * 24) + Math.sin(TAU * 190 * t) * 0.6 * Math.exp(-t * 30); }),
      larga: muestra(0.21, raspa(0.21, 58)), corta: muestra(0.075, raspa(0.075, 58)),
      platillo: muestra(0.05, () => { const h = agudo(), j = agudo(); return t => j(h(azar())) * Math.exp(-t * 90); }),
      choque: muestra(1.3, () => { const h = agudo(); return t => h(azar()) * Math.exp(-t * 3.6); }),
      bloque: muestra(0.08, () => t => Math.sin(TAU * 880 * t) * Math.exp(-t * 60) + Math.sin(TAU * 1320 * t) * 0.4 * Math.exp(-t * 80)),
      gota: muestra(0.13, () => { let fase = 0; return t => { fase += TAU * (420 + 5200 * t) / sr; return Math.sin(fase) * Math.sin(Math.PI * Math.min(1, t / 0.13)); }; })
    };

    // ondas de pulso delgadas, como las del Game Boy
    const pulso = ancho => { const n = 24, re = new Float32Array(n), im = new Float32Array(n); for (let k = 1; k < n; k++) re[k] = 2 / (k * Math.PI) * Math.sin(k * Math.PI * ancho); return ctx.createPeriodicWave(re, im); };
    const ONDAS = { p25: pulso(0.25), p12: pulso(0.125) };

    // Cada escena estrena sus canales; al cambiar de lugar, los viejos se desvanecen
    let banda = null, elVol = null, elCorte = null, elRitmo = null;
    function estrenar(nuevoSabor, energia) {
      callar();
      const todo = nodo('Gain', { gain: nuevoSabor === 'clasica' ? 1.5 : 1 }, mezcla), canales = {};
      const gb = nuevoSabor === 'clasica', suave = nuevoSabor === 'tranqui' || energia === 0;
      // [volumen, lado, sala, eco]
      const MESA = { voz: [1.6, 0, gb ? 0.03 : suave ? 0.4 : 0.16, gb ? 0.2 : suave ? 0.3 : 0.14], dos: [1.3, -0.35, gb ? 0 : 0.2, 0.08], coro: [1.4, 0.38, gb ? 0.02 : suave ? 0.4 : 0.12, 0],
        bajo: [0.62, 0, 0, 0], perc: [0.8, 0, gb ? 0.02 : 0.05, 0], izq: [1.2, -0.45, gb ? 0 : 0.14, 0], der: [1.3, 0.45, gb ? 0 : 0.08, 0] };
      for (const [k, [vol, lado, s, e]] of Object.entries(MESA)) {
        const c = nodo('Gain', { gain: vol }), pan = ctx.createStereoPanner?.();
        if (pan) { pan.pan.value = lado; c.connect(pan).connect(todo); } else c.connect(todo);
        if (s) c.connect(nodo('Gain', { gain: s }, sala));
        if (e) c.connect(nodo('Gain', { gain: e }, eco));
        canales[k] = c;
      }
      banda = { todo, canales };
    }
    function callar(cuanto = 0.12) {
      if (!banda) return;
      const { todo, canales } = banda; banda = null;
      todo.gain.setTargetAtTime(0, ctx.currentTime, cuanto);
      for (const c of Object.values(canales)) c.gain.setTargetAtTime(0, ctx.currentTime, cuanto);
      if (ctx === window.audioVivo?.()) setTimeout(() => { todo.disconnect(); Object.values(canales).forEach(c => c.disconnect()); }, cuanto * 8000 + 400);
    }

    // golpe de percusión
    function pega(cual, ini, vol, canal = 'perc', ritmo = 1) {
      const s = ctx.createBufferSource(), g = ctx.createGain();
      s.buffer = T[cual]; s.playbackRate.value = ritmo; g.gain.value = vol * (0.88 + Math.random() * 0.24);
      s.connect(g).connect(banda.canales[canal]); s.start(ini); s.onended = () => g.disconnect(); // al acabar se desconecta: si no, se juntan cientos y el sonido se traba
    }
    // nota con uno o más osciladores: [onda, multiplicador, volumen]
    function toca(ini, dur, m, vol, canal, { capas, ataque = 0.01, sosten = 0.7, suelta = 0.08, corte = 0, brillo = 1, vibra = 0 }) {
      const g = ctx.createGain(), f = hz(m), fin = ini + dur, p = g.gain;
      p.setValueAtTime(0, ini); p.linearRampToValueAtTime(vol, ini + ataque);
      p.setTargetAtTime(vol * sosten, ini + ataque, Math.max(0.02, dur * 0.3));
      p.setTargetAtTime(0, fin, suelta / 3);
      let entra = g;
      if (corte) { entra = nodo('BiquadFilter', { type: 'lowpass', frequency: corte, Q: 0.8 }, g); if (brillo !== 1) { entra.frequency.setValueAtTime(corte * brillo, ini); entra.frequency.setTargetAtTime(corte, ini, 0.06); } }
      g.connect(banda.canales[canal]);
      let lfo = null;
      if (vibra && dur > 0.28) { lfo = nodo('Oscillator', { frequency: 5.6 }); const h = nodo('Gain', { gain: 0 }); h.gain.setValueAtTime(0, ini + 0.14); h.gain.linearRampToValueAtTime(vibra, ini + 0.34); lfo.connect(h); lfo.start(ini); lfo.stop(fin + suelta); lfo = h; }
      let quedan = capas.length; const sueltos = []; const acaba = () => { if (--quedan) return; g.disconnect(); if (entra !== g) entra.disconnect(); lfo?.disconnect(); sueltos.forEach(x => x.disconnect()); };
      for (const [onda, mult, v] of capas) {
        const o = ctx.createOscillator(); if (ONDAS[onda]) o.setPeriodicWave(ONDAS[onda]); else o.type = onda;
        o.frequency.value = f * mult; lfo?.connect(o.detune);
        if (v === 1) o.connect(entra); else { const x = nodo('Gain', { gain: v }, entra); sueltos.push(x); o.connect(x); }
        o.start(ini); o.stop(fin + suelta); o.onended = acaba;
      }
    }
    const I = {
      acordeon: { capas: [['sawtooth', 1.004, 1], ['sawtooth', 0.996, 1], ['square', 2, 0.22]], ataque: 0.022, sosten: 0.85, corte: 2900, vibra: 9 },
      fuelle: { capas: [['sawtooth', 1.003, 1], ['square', 0.997, 0.6]], ataque: 0.008, sosten: 0.6, suelta: 0.05, corte: 2100 },
      gaita: { capas: [['square', 1, 0.8], ['triangle', 1, 1], ['sine', 2, 0.25]], ataque: 0.035, sosten: 0.9, corte: 1900, brillo: 1.5, vibra: 16 },
      metal: { capas: [['sawtooth', 1, 1], ['sawtooth', 1.006, 0.8], ['square', 0.5, 0.3]], ataque: 0.016, sosten: 0.75, corte: 2400, brillo: 2.2, vibra: 10 },
      bajo: { capas: [['triangle', 1, 1], ['sine', 2, 0.55], ['sawtooth', 1, 0.45]], ataque: 0.008, sosten: 0.55, corte: 900, brillo: 3 } /* con armónicos, para que se oiga en la bocina del teléfono */,
      laser: { capas: [['sawtooth', 1.005, 1], ['sawtooth', 0.995, 1], ['square', 0.5, 0.25]], ataque: 0.012, sosten: 0.8, suelta: 0.18, corte: 3200, brillo: 1.6, vibra: 12 },
      galope: { capas: [['sawtooth', 1, 1], ['square', 1.004, 0.5], ['sine', 1, 0.8]], ataque: 0.004, sosten: 0.45, suelta: 0.04, corte: 620, brillo: 4.5 },
      marimba: { capas: [['sine', 1, 1], ['sine', 4, 0.22], ['triangle', 1, 0.25]], ataque: 0.004, sosten: 0.02, suelta: 0.25 },
      cajita: { capas: [['sine', 1, 1], ['sine', 3.01, 0.16], ['sine', 2, 0.2]], ataque: 0.004, sosten: 0.12, suelta: 0.5 },
      flauta: { capas: [['sine', 1, 1], ['triangle', 1.003, 0.35]], ataque: 0.06, sosten: 0.9, suelta: 0.3, vibra: 12 },
      colchon: { capas: [['sawtooth', 1.005, 1], ['sawtooth', 0.995, 1]], ataque: 0.5, sosten: 0.9, suelta: 0.9, corte: 850 },
      gb1: { capas: [['p25', 1, 1]], ataque: 0.003, sosten: 0.6, suelta: 0.03, vibra: 14 },
      gb2: { capas: [['p12', 1, 1]], ataque: 0.003, sosten: 0.5, suelta: 0.03 },
      gb4: { capas: [['square', 1, 1]], ataque: 0.003, sosten: 0.7, suelta: 0.03, vibra: 14 },
      gbBajo: { capas: [['triangle', 1, 1], ['square', 1, 0.18]], ataque: 0.003, sosten: 0.9, suelta: 0.03 }
    };

    // Una corchea completa. c = lo que dura, sube = semitonos de más, furia = el jefe se enojó o es la última vuelta
    const suelo = (r, tono) => { let m = r + tono; while (m > 50) m -= 12; return m; };
    function corchea(e, sab, i, ini, c, { noche = false, sube = 0, furia = false } = {}) {
      const K = e.compases[(i / 8 | 0) % e.compases.length], b = i % 8, n = K.notas[b], N = e.energia, lleno = K.nivel;
      const raiz = K.raiz + sube, grave = suelo(raiz, 0), quinta = suelo(raiz, 7), coro = K.tonos.map(s => { let m = raiz + s + 24; while (m > 71) m -= 12; while (m < 58) m += 12; return m; });
      const corte = K.parte === 'R', redoble = K.ultimo && b >= 4 && !noche;
      if (b === 0 && corte && !noche && e.compases[(i / 8 | 0) % e.compases.length - 1]?.parte !== 'R' && N && sab !== 'tranqui') pega('choque', ini, 0.07, 'der');
      if (e.onda && sab === 'cumbia') synth(); else if (sab === 'cumbia') cumbia(); else if (sab === 'clasica') gameboy(); else tranqui();

      function cumbia() {
        const h = () => ini + Math.random() * 0.006; // manos de verdad: nadie cae exacto
        if (n) {
          const d = c * n.largo * 0.93, m = n.alta + sube;
          if (noche || !N) { toca(ini, d, m, K.parte === 'B' ? 0.06 : 0.13, 'voz', K.parte === 'B' ? I.flauta : I.marimba); if (lleno > 1) toca(ini, d, n.baja + sube, 0.06, 'dos', I.marimba); }
          else {
            const lider = K.parte === 'B' ? (N > 1 ? I.metal : I.gaita) : N > 2 ? I.metal : I.acordeon;
            toca(ini, d, m, lider === I.gaita ? 0.045 : 0.05, 'voz', lider);
            if (lleno) toca(ini, d, n.baja + sube, 0.026, 'dos', I.acordeon);
          }
        }
        // bajo de cumbia: tierra, y contesta en la segunda mitad
        const bajo = N > 1 ? { 0: grave, 2: grave, 3: quinta, 4: quinta, 6: grave + 12, 7: quinta }[b] : { 0: grave, 4: quinta, 6: grave + 12, 7: lleno ? quinta : undefined }[b];
        if (bajo) toca(h(), c * (N < 2 && b === 0 ? 2.6 : b === 4 ? 1.5 : 0.85), bajo, 0.21, 'bajo', I.bajo);
        if (!N) { if (b === 0) coro.forEach(m => toca(ini, c * 7, m, 0.013, 'coro', I.colchon)); }
        else if (b % 2) coro.forEach(m => toca(h(), c * 0.4, m, noche ? 0.009 : 0.016, 'coro', I.fuelle)); // contratiempo
        if (noche) { if (b === 0 || b === 4) pega('larga', h(), 0.02, 'der'); if (b === 6) pega('conga', h(), 0.05, 'izq'); return; }
        if (!N) { if (b === 4) pega('tumba', h(), 0.05, 'izq'); if (b % 2 === 0) pega('larga', h(), 0.012, 'der'); return; }
        // güiro: largo, corto-corto
        if (b % 2 === 0) pega('larga', h(), 0.05, 'der'); else { pega('corta', h(), 0.042, 'der'); pega('corta', ini + c / 2, 0.034, 'der'); }
        if (N > 2 || furia ? b % 2 === 0 : b % 4 === 0) pega('bombo', ini, N > 1 ? 0.26 : 0.2);
        if (N > 1 && b % 4 === 2) pega('caja', ini, 0.1);
        if (redoble) { pega(b < 6 ? 'conga' : 'tumba', h(), 0.15, 'izq'); pega(b < 6 ? 'conga' : 'tumba', ini + c / 2, 0.11, 'izq'); }
        else if (lleno) { if (b === 2) pega('seco', h(), 0.09, 'izq'); if (b === 6) pega('conga', h(), 0.13, 'izq'); if (b === 7) pega('tumba', h(), 0.13, 'izq'); if (b === 3 && N > 1) pega('conga', h(), 0.08, 'izq', 1.1); }
        if (K.parte !== 'A' && b % 2 === 0) pega('campana', h(), b % 4 ? 0.022 : 0.036, 'der');
      }

      function synth() { // sintetizadores de los ochenta: bajo a galope, arpegio y colchón
        if (n) { const d = c * n.largo * 0.95, m = n.alta + sube; toca(ini, d, m, 0.05, 'voz', I.laser); if (lleno > 1) toca(ini, d, n.baja + sube, 0.024, 'dos', I.laser); }
        for (const [k, v] of b % 2 ? [[0, 1], [0.5, 0.75]] : [[0, 1.1]]) toca(ini + k * c, c * (b % 2 ? 0.42 : 0.8), b === 7 && k ? quinta : grave + (b % 2 && !k ? 12 : 0), 0.2 * v, 'bajo', I.galope); // ta, ta-ta
        if (b === 0) coro.forEach(m => toca(ini, c * 7.6, m, 0.017, 'coro', I.colchon));
        if (lleno) for (let k = 0; k < 2; k++) toca(ini + k * c / 2, c * 0.4, coro[[0, 1, 2, 1][(b * 2 + k) % 4]] + 12, 0.014, 'der', I.gb2);
        if (corte && b > 3) { pega('caja', ini, 0.1); pega('caja', ini + c / 2, 0.08); }
        if (b % 2 === 0) pega('bombo', ini, 0.27); if (b % 4 === 2) { pega('caja', ini, 0.17); pega('caja', ini + 0.012, 0.09, 'der', 0.72); }
        pega('platillo', ini, b % 2 ? 0.04 : 0.018, 'der'); if (furia || K.parte === 'B') pega('platillo', ini + c / 2, 0.02, 'der');
      }

      function gameboy() { // cuatro canales y ya, como la de antes
        if (n) {
          const d = c * n.largo * 0.85, m = n.alta + sube;
          toca(ini, d, m, 0.05, 'voz', noche || K.parte === 'B' ? I.gb4 : I.gb1);
          if (K.parte === 'R') toca(ini, d, n.baja + sube, 0.022, 'dos', I.gb1);
        }
        const g = N > 1 ? grave + (b % 2 ? 12 : 0) : [grave, null, grave + 12, null, quinta, null, grave + 12, quinta][b];
        if (g) toca(ini, c * 0.8, g, 0.16, 'bajo', I.gbBajo);
        if (lleno || N > 1) for (let k = 0; k < 2; k++) toca(ini + k * c / 2, c * 0.4, coro[(b * 2 + k) % 3] + (b > 3 ? 12 : 0), N ? 0.017 : 0.01, 'coro', I.gb2); // arpegio
        if (noche || !N) return;
        if (b % 4 === 0 || (N > 2 || furia) && b % 2 === 0) pega('bombo', ini, 0.2);
        if (b % 4 === 2) pega('caja', ini, 0.09);
        if (redoble) { pega('caja', ini, 0.05); pega('caja', ini + c / 2, 0.06); }
        pega('platillo', ini, b % 2 ? 0.02 : 0.035, 'der'); if (N > 1) pega('platillo', ini + c / 2, 0.014, 'der');
      }

      function tranqui() { // recostado: la corchea débil llega tantito tarde
        const x = ini + (b % 2 ? c * 0.12 : 0);
        if (n) { toca(x, c * n.largo, n.alta + sube, K.parte === 'B' ? 0.06 : 0.12, 'voz', K.parte === 'B' ? I.flauta : I.cajita); if (lleno > 1 && K.parte !== 'B') toca(x, c * n.largo, n.baja + sube, 0.045, 'dos', I.cajita); }
        if (b === 0) coro.forEach(m => toca(ini, c * 7.4, m, 0.015, 'coro', I.colchon));
        if (b === 0 || b === 5) toca(x, c * (b ? 2.4 : 4), b ? quinta : grave, 0.17, 'bajo', I.bajo);
        if (lleno && b % 2 === 0) toca(x, c * 1.4, coro[[0, 1, 2, 1][b / 2]] + 12, 0.03, 'dos', I.marimba);
        if (noche || !N) return;
        if (b === 0 || b === 5 && N > 1) pega('bombo', x, 0.13);
        if (b === 4) pega('bloque', x, 0.03, 'izq');
        if (N > 1 && b % 4 === 2) pega('caja', x, 0.035);
        pega('platillo', x, b % 2 ? 0.01 : 0.018, 'der');
      }
      if (e === ESCENAS.mar && Math.random() < 0.09) for (let k = 0; k < 3; k++) pega('gota', ini + k * 0.09, 0.022 - k * 0.005, k % 2 ? 'izq' : 'der', 0.8 + Math.random() * 0.9 + k * 0.2);
    }
    return { estrenar, callar, corchea, tono: (vol, corte) => { if (vol !== elVol) { elVol = vol; mezcla.gain.setTargetAtTime(vol, ctx.currentTime, 0.1); } if (corte !== elCorte) { elCorte = corte; filtro.frequency.setTargetAtTime(corte, ctx.currentTime, 0.12); } }, // solo cuando cambia: antes se apuntaba 12 veces por segundo
      ritmo: c => { if (c === elRitmo) return; elRitmo = c; eco.delayTime.setTargetAtTime(Math.min(0.9, c * 1.5), ctx.currentTime, 0.05); } };
  }

  // --- Quién toca y cuándo ---
  let motor = null, escena = null, paso = 0, cuando = 0, probando = 0, peleaVista = null, apurada = false;
  window.audioVivo = () => audio;
  function apuros() { // ¿la pelea está por acabarse?
    const esta = lucha || pelea;
    if (esta !== peleaVista) { peleaVista = esta; apurada = false; }
    if (apurada) return true; // ya que empezó, no se regresa
    if (lucha) { const yo = lucha.p[lucha.yo]; apurada = !!yo && yo.vida > 0 && yo.vida / yo.max < 0.3; }
    else if (pelea) { const tu = pelea.res.turnos[pelea.visto]; apurada = !!tu && tu.vida.some((v, i) => v / pelea.res.max[i] < 0.3); }
    return apurada;
  }
  function cual() {
    if (window.Prologo?.activo) return Prologo.musica;
    if (surf) return null; // ahí la música es la rolita
    if (ceremonia) return null; // la evolución trae su propia fanfarria
    if (lucha) return lucha.fin !== null || lucha.drama ? null : lucha.jefe ? 'jefe' : apuros() ? 'apuro' : 'combate';
    if (pelea) return pelea.fin || Drama.de ? null : apuros() ? 'apuro' : 'combate';
    if (carrera) return carrera.fin !== null || carrera.intro > 0 ? null : carrera.id === 'neon' ? 'synth' : 'carrera'; // entra con el ¡arrancan!
    if (pintura) return pintura.fase === 'juega' || pintura.fase === 'mira' ? 'combate' : pintura.fase === 'pausa' ? null : 'pueblo';
    if (escondite) return ['busca', 'cuenta'].includes(escondite.fase) ? null : 'pueblo'; // calladita, para oír las pistas
    if (patos) return patos.oye || patos.pausa || patos.fase === 'prende' || patos.fase === 'final' ? null : 'cielo'; // con el micrófono abierto, calladita
    if (vuelo) return vuelo.pausa || vuelo.fase === 'final' ? null : vuelo.jefe ? 'jefe' : { mar: 'oleaje', tokio: 'neon', espacio: 'orbita' }[Aviones.ruta] || 'cielo';
    if (pueblo) return pueblo.enMar ? 'mar' : 'pueblo';
    if (mapa) return 'pueblo';
    if (partida || lluvia || laber || window.hayMesa?.()) return 'juego';
    return null;
  }
  setInterval(() => {
    if (!audio) return;
    const quiero = mudo || window.Espera?.oscuro || sabor === 'no' || document.hidden || audio.state !== 'running' ? null : cual();
    if (!motor) { if (!quiero) return; motor = crearMotor(audio); }
    if (!quiero && !escena && Date.now() < probando) return;
    if (quiero !== escena) {
      const sigue = escena === 'combate' && quiero === 'apuro'; // este cambio espera a que cierre el compás
      if (!sigue || paso % 8 === 0) {
        if (quiero) motor.estrenar(sabor, ESCENAS[quiero].energia); else motor.callar();
        escena = quiero; paso = 0; probando = 0; if (!sigue) cuando = audio.currentTime + 0.1;
      }
    }
    if (!escena) return;
    const e = ESCENAS[escena], noche = escena === 'pueblo' && esNoche();
    const ultima = (escena === 'carrera' || escena === 'synth') && carrera && carrera.k.find(k => k.yo)?.vuelta >= 2, furia = ultima || escena === 'jefe' && (lucha?.boss?.vida < 200 || vuelo?.jefe?.vida < vuelo?.jefe?.max * 0.4);
    const bpm = e.bpm * (sabor === 'tranqui' ? 0.78 : sabor === 'cumbia' && e.energia > 1 && !e.onda ? 0.92 : 1) * (noche ? 0.85 : 1) * (furia ? 1.14 : 1);
    // cuando truena un poder, la música baja y se tapa; bajo el agua también suena más opaca
    const hechizo = $('lcd').classList.contains('hechizo'), hondo = escena === 'mar' || lucha?.agua || pelea?.agua || $('lcd').classList.contains('bajoagua');
    motor.tono(hechizo ? 0.4 : 0.8, hechizo ? 900 : hondo ? 2600 : 18000);
    const c = 30 / bpm; motor.ritmo(c);
    if (cuando < audio.currentTime) cuando = audio.currentTime + 0.05;
    const adelanto = pintura || escondite ? 0.65 : 0.3; // en primera persona el teléfono va cargado: se apartan más notas
    while (cuando < audio.currentTime + adelanto) { motor.corchea(e, sabor, paso, cuando, c, { noche, furia, sube: ultima ? 1 : 0 }); cuando += c; paso = (paso + 1) % (e.compases.length * 8); }
  }, 80);

  const boton = $('musica');
  const pintar = () => boton.textContent = 'Música: ' + SABORES.find(x => x[0] === sabor)[1];
  boton.onclick = () => {
    sabor = SABORES[(SABORES.findIndex(x => x[0] === sabor) + 1) % SABORES.length][0];
    try { localStorage.setItem('mono-musica', sabor); } catch {}
    pintar(); escena = null; motor?.callar(0.03);
    if (!audio || mudo || sabor === 'no') return;
    // probadita del sabor elegido: el tema con toda la banda
    motor ??= crearMotor(audio); motor.estrenar(sabor, 1); motor.tono(0.8, 18000);
    const c = 30 / (sabor === 'tranqui' ? 80 : 104); motor.ritmo(c);
    for (let i = 0; i < 16; i++) motor.corchea(ESCENAS.pueblo, sabor, 64 + i, audio.currentTime + 0.06 + i * c, c);
    probando = Date.now() + 16 * c * 1000;
  };
  pintar();
  window.Musica = { ESCENAS, crearMotor, get escena() { return escena; } };
})();
