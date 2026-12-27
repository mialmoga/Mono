// Qué tan fino se dibuja. En automático baja solo si el teléfono de veras no alcanza, y se recupera cuando ya puede; un trabón suelto no cuenta.
// Lo comparten la casa, Wavesurfer, Guerra de pintura y Escondidas. Se cambia en la pausa de cada juego o en el engrane.
window.Graficos = (() => {
  const MODOS = { auto: 'automáticos', alta: 'altos', media: 'medios', baja: 'bajitos' }, FINURA = { alta: 1, media: 0.72, baja: 0.5 }, l = Object.keys(MODOS), avisar = [];
  let modo = 'auto'; try { const m = localStorage.getItem('mono-graficos'); if (m in MODOS) modo = m; localStorage.removeItem('mono-finura-pintura'); localStorage.removeItem('mono-surf-q'); } catch {} // lo que quedó guardado bajito por accidente se olvida
  function sigue() { modo = l[(l.indexOf(modo) + 1) % l.length]; try { localStorage.setItem('mono-graficos', modo); } catch {} avisar.forEach(f => f()); return modo; }
  // Vigila un juego en automático. Se le pasa cuánto tardó cada cuadro (ms); contesta -1 si hay que bajar, 1 si ya puede subir
  function vigia(lento = 34, cuadros = 80) {
    let v = 0, n = 0, malas = 0, buenas = 0, subidas = 0;
    return ms => { if (modo !== 'auto' || ms > 300) return 0; v++; if (ms > lento) n++; if (v < cuadros) return 0; const mal = n > cuadros * 0.55, bien = n < cuadros * 0.08; v = n = 0; malas = mal ? malas + 1 : 0; buenas = bien ? buenas + 1 : 0;
      if (malas >= 2) { malas = buenas = 0; return -1; } if (buenas >= 8 && subidas < 2) { buenas = 0; subidas++; return 1; } return 0; };
  }
  return { sigue, vigia, get modo() { return modo; }, get texto() { return `Gráficos: ${MODOS[modo]}`; }, get fija() { return FINURA[modo] ?? null; }, al: f => avisar.push(f) };
})();
