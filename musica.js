// Musiquita chiptune hecha al vuelo, con melodías propias: pueblo, combates, jefe y juegos.
// Tres sabores. Se calla con el botón de sonido.
(() => {
  // 8 corcheas por compás. «-» alarga la nota, «.» es silencio.
  const ESCENAS = {
    pueblo: { bpm: 100, acordes: 'C Am F G C F G C', melodia: `
      E5 - G5 E5 D5 - C5 . | C5 E5 A5 - G5 E5 - . | F5 - A5 F5 E5 D5 C5 D5 | D5 - G4 B4 D5 - - . |
      E5 G5 C6 - B5 G5 E5 . | A5 - G5 F5 A5 - C6 . | B5 A5 G5 F5 E5 - D5 . | C5 - E5 G5 C5 - - .` },
    combate: { bpm: 138, acordes: 'Am Am F G Am F E E', melodia: `
      A4 A4 C5 E5 A5 - G5 E5 | A4 A4 C5 E5 D5 C5 B4 C5 | F5 - E5 F5 A5 - F5 C5 | G5 - F#5 G5 B5 G5 D5 . |
      A5 . A5 G5 E5 - C5 E5 | F5 E5 F5 A5 C6 - A5 . | B5 - G#5 E5 B5 - G#5 E5 | E5 F#5 G#5 A5 B5 - E5 .` },
    jefe: { bpm: 126, acordes: 'Dm Dm Eb Dm Bb C Dm A', melodia: `
      D5 . D5 D#5 D5 - A4 . | D5 . F5 E5 D#5 - D5 . | D#5 - G5 - A#5 - G5 . | A5 - F5 D5 A4 - - . |
      A#4 D5 F5 A#5 A5 - F5 . | C5 E5 G5 C6 A#5 - G5 . | A5 A5 . A5 G#5 - A5 D6 | C#6 - A5 E5 C#5 - A4 .` },
    juego: { bpm: 112, acordes: 'F Dm Bb C F Am Bb C', melodia: `
      A4 C5 F5 . A5 - F5 . | D5 - F5 D5 A4 - - . | A#4 D5 F5 A#5 A5 - F5 . | G5 - E5 C5 E5 - G5 . |
      A5 . C6 A5 F5 . A4 C5 | E5 - C5 E5 A5 - E5 . | D5 F5 A#5 F5 D5 - F5 . | E5 G5 A#5 G5 C6 - - .` }
  };
  const SABORES = [['cumbia', 'cumbia'], ['clasica', 'game boy'], ['tranqui', 'tranqui'], ['no', 'no']];
  let sabor = 'cumbia';
  try { const v = localStorage.getItem('mono-musica'); if (SABORES.some(x => x[0] === v)) sabor = v; } catch {}

  const SEMITONOS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const hz = (nombre, octava) => { // 'F#5', o 'Eb' con octava aparte
    const [, l, alt, o] = /^([A-G])([#b]?)(\d?)$/.exec(nombre);
    return 440 * 2 ** ((SEMITONOS[l] + (alt === '#' ? 1 : alt === 'b' ? -1 : 0) + 12 * (+(o || octava) - 4) - 9) / 12);
  };
  for (const e of Object.values(ESCENAS)) {
    e.pasos = e.melodia.replace(/\|/g, ' ').trim().split(/\s+/);
    e.armonia = e.acordes.split(' ').map(a => ({ raiz: a.replace(/m$/, ''), menor: a.endsWith('m') }));
  }

  let salida = null, ruido = null, escena = null, paso = 0, cuando = 0, probando = 0;
  function preparar() {
    salida = audio.createGain(); salida.gain.value = 0; salida.connect(audio.destination);
    ruido = audio.createBuffer(1, audio.sampleRate * 0.3, audio.sampleRate);
    ruido.getChannelData(0).forEach((_, i, d) => d[i] = Math.random() * 2 - 1);
  }
  function voz(onda, f, ini, dur, vol, f1) {
    const o = audio.createOscillator(), v = audio.createGain();
    o.type = onda; o.frequency.setValueAtTime(f, ini); if (f1) o.frequency.exponentialRampToValueAtTime(f1, ini + dur);
    v.gain.setValueAtTime(0.0001, ini); v.gain.linearRampToValueAtTime(vol, ini + 0.012);
    v.gain.setValueAtTime(vol, ini + dur * 0.6); v.gain.exponentialRampToValueAtTime(0.001, ini + dur);
    o.connect(v).connect(salida); o.start(ini); o.stop(ini + dur + 0.02);
  }
  function chas(ini, dur, vol, corte) { // tambores y güiro
    const s = audio.createBufferSource(), f = audio.createBiquadFilter(), v = audio.createGain();
    s.buffer = ruido; f.type = 'highpass'; f.frequency.value = corte;
    v.gain.setValueAtTime(vol, ini); v.gain.exponentialRampToValueAtTime(0.001, ini + dur);
    s.connect(f).connect(v).connect(salida); s.start(ini); s.stop(ini + dur);
  }
  const bombo = (ini, vol) => voz('sine', 150, ini, 0.14, vol, 45);

  // una corchea: melodía + el acompañamiento del sabor elegido
  function tocar(e, i, ini, c, noche) {
    const b = i % 8, a = e.armonia[i / 8 | 0], nota_ = e.pasos[i];
    const raiz = hz(a.raiz, 2), acorde = [0, a.menor ? 3 : 4, 7].map(s => hz(a.raiz, 4) * 2 ** (s / 12));
    if (nota_ !== '.' && nota_ !== '-') {
      let largo = 1; while (e.pasos[i + largo] === '-') largo++;
      const d = c * largo * 0.95;
      if (sabor === 'tranqui' || noche) voz('sine', hz(nota_), ini, d * 1.3, 0.045);
      else if (sabor === 'cumbia') { voz('square', hz(nota_), ini, d, 0.022); voz('sawtooth', hz(nota_) * 1.006, ini, d, 0.012); } // como acordeón
      else voz('square', hz(nota_), ini, d * 0.85, 0.028);
    }
    if (sabor === 'cumbia') {
      const bajo = { 0: raiz, 3: raiz * 1.5, 4: raiz * 1.5, 6: raiz * 2, 7: raiz * 1.5 }[b];
      if (bajo) voz('triangle', bajo, ini, c * (b === 0 || b === 4 ? 1.6 : 0.9), 0.09);
      if (b % 2) acorde.forEach(f => voz('square', f, ini, c * 0.35, 0.007)); // contratiempo
      if (!noche) { // güiro: largo, corto corto
        if (b % 2 === 0) chas(ini, c * 0.8, 0.028, 4000);
        else { chas(ini, c * 0.3, 0.022, 5000); chas(ini + c / 2, c * 0.3, 0.018, 5000); }
        if (b === 0 || b === 4) bombo(ini, 0.09);
        if (b === 2 || b === 6) chas(ini, 0.08, 0.035, 1500);
      }
    } else if (sabor === 'clasica') {
      voz('triangle', raiz * (b % 2 ? 2 : 1), ini, c * 0.8, 0.08);
      for (let k = 0; k < 2; k++) voz('square', acorde[(b * 2 + k) % 3] * (b > 3 ? 2 : 1), ini + k * c / 2, c * 0.4, 0.006); // arpegio
      if (!noche) {
        if (b % 4 === 0) bombo(ini, 0.1);
        if (b % 4 === 2) chas(ini, 0.1, 0.045, 1200);
        chas(ini, 0.02, 0.012, 7000);
      }
    } else { // tranqui: acordes largos y casi sin percusión
      if (b === 0 || b === 4) voz('triangle', raiz * (b ? 1.5 : 1), ini, c * 3.8, 0.06);
      voz('sine', acorde[[0, 1, 2, 1][b % 4]] * (b > 3 ? 2 : 1), ini, c * 1.8, 0.016);
      if (!noche && b % 4 === 2) chas(ini, 0.04, 0.012, 6000);
    }
  }

  function cual() {
    if (ceremonia) return null; // la evolución trae su propia fanfarria
    if (lucha) return lucha.fin !== null ? null : lucha.jefe ? 'jefe' : 'combate';
    if (pelea) return 'combate';
    if (carrera) return carrera.fin !== null ? null : 'combate';
    if (pueblo || mapa) return 'pueblo';
    if (partida || lluvia || laber || window.hayMesa?.()) return 'juego';
    return null; // en casa, silencio: que se oiga al Mono
  }
  setInterval(() => {
    if (!audio) return;
    const quiero = mudo || sabor === 'no' || document.hidden || audio.state !== 'running' ? null : cual();
    if (!salida) { if (!quiero) return; preparar(); }
    if (!quiero && !escena && Date.now() < probando) return;
    if (quiero !== escena) {
      // al cambiar de lugar se apaga lo anterior y entra lo nuevo
      salida.disconnect(); salida = audio.createGain(); salida.gain.value = 0; salida.connect(audio.destination);
      escena = quiero; paso = 0; cuando = audio.currentTime + 0.1;
    }
    if (!escena) return;
    const noche = escena === 'pueblo' && esNoche(), e = ESCENAS[escena];
    let bpm = e.bpm * (sabor === 'tranqui' ? 0.75 : sabor === 'cumbia' && escena !== 'pueblo' ? 0.9 : 1) * (noche ? 0.85 : 1);
    if (escena === 'jefe' && lucha.boss.vida < 200) bpm *= 1.18; // se enojó
    // baja cuando truena un poder
    salida.gain.setTargetAtTime($('lcd').classList.contains('hechizo') ? 0.3 : 0.8, audio.currentTime, 0.1);
    const c = 30 / bpm;
    if (cuando < audio.currentTime) cuando = audio.currentTime + 0.05;
    while (cuando < audio.currentTime + 0.3) { tocar(e, paso, cuando, c, noche); cuando += c; paso = (paso + 1) % e.pasos.length; }
  }, 80);

  const boton = $('musica');
  const pintar = () => boton.textContent = 'Música: ' + SABORES.find(x => x[0] === sabor)[1];
  boton.onclick = () => {
    sabor = SABORES[(SABORES.findIndex(x => x[0] === sabor) + 1) % SABORES.length][0];
    try { localStorage.setItem('mono-musica', sabor); } catch {}
    pintar(); escena = null;
    // probadita del sabor elegido
    if (audio && !mudo && sabor !== 'no') { if (!salida) preparar(); salida.disconnect(); salida = audio.createGain(); salida.gain.value = 0.8; salida.connect(audio.destination);
      const c = 30 / (sabor === 'tranqui' ? 80 : 108); for (let i = 0; i < 16; i++) tocar(ESCENAS.pueblo, i, audio.currentTime + 0.05 + i * c, c, false); probando = Date.now() + 16 * c * 1000; }
  };
  pintar();
  window.Musica = { ESCENAS, get escena() { return escena; } };
})();
