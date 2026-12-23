// Combate determinista: mismos datos y semilla dan la misma pelea en cualquier teléfono.
const Peleas = (() => {
  const ESTRATEGIAS = {
    // Triángulo: cada una tiene ventaja sobre la que indica "vence"
    atacar: { nombre: 'Atacar', ritmo: 1.15, vence: 'arriesgar' },
    cuidarse: { nombre: 'Cuidarse', ritmo: 0.85, vence: 'atacar' },
    arriesgar: { nombre: 'Arriesgar', ritmo: 1, vence: 'cuidarse' } // además falla 1 de 4, crítico 1 de 4
  };
  function azar(a) {
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const vidaDe = e => Math.round(vidaBase(e) * (e.poder === 'corazon' ? 1.3 : 1));
  const vidaBase = e => e.muerta ? 60 : e.edad >= 480 ? 65 + 5 * (e.rango || 0) : e.edad >= 144 ? 70 : e.edad >= 72 ? 60 : 50;
  const forma = e => e.muerta ? 0.9 : 0.7 + 0.3 * (e.n.comida + e.n.energia + e.n.animo + e.n.limpieza) / 400;

  function simular(luchadores, estrategias, semilla) {
    const r = azar(semilla), max = luchadores.map(vidaDe), vida = [...max], turnos = [], firmes = luchadores.map(e => e.poder === 'broquel' ? 3 : 0), van = [0, 0];
    const [a, b] = luchadores;
    let q = a.velocidad === b.velocidad ? (r() < 0.5 ? 0 : 1) : a.velocidad > b.velocidad ? 0 : 1;
    while (vida[0] > 0 && vida[1] > 0 && turnos.length < 40) {
      const yo = luchadores[q], otro = luchadores[1 - q], e = estrategias[q];
      const esquiva = Math.max(0.02, Math.min(0.35, 0.08 + (otro.velocidad - yo.velocidad) * 0.004));
      const suerte = r(), evade = r(), variacion = 0.8 + r() * 0.4;
      let tipo = 'golpe', dano = 0, bloqueo = 0; const arma = yo.poder === 'bazuca' && [2, 4, 6].includes(++van[q]); // cada dos turnos, un cohete
      if (!arma && e === 'arriesgar' && suerte < 0.25) tipo = 'falla';
      else if (!arma && evade < esquiva) tipo = 'esquiva';
      else {
        if (!arma && e === 'arriesgar' && suerte >= 0.75) tipo = 'critico';
        dano = Math.max(1, Math.round((7 + yo.fuerza * 0.25) * variacion * forma(yo) * (tipo === 'critico' ? 2.2 : 1)
          * ESTRATEGIAS[e].ritmo * ESTRATEGIAS[estrategias[1 - q]].ritmo
          * (ESTRATEGIAS[e].vence === estrategias[1 - q] ? 1.08 : 1) * (yo.poder === 'fuerza' ? 1.35 : 1) * (otro.poder === 'escudo' ? 0.65 : 1) * (arma ? 1.7 : 1)
          * 30 / (30 + otro.defensa * 0.5)));
        if (firmes[1 - q] > 0) { bloqueo = firmes[1 - q]--; dano = Math.max(1, Math.round(dano * 0.15)); }
        vida[1 - q] = Math.max(0, vida[1 - q] - dano);
      }
      turnos.push({ quien: q, tipo, dano, vida: [...vida], ...(arma && { arma }), ...(bloqueo && { bloqueo }) });
      q = 1 - q;
    }
    return { turnos, max, ganador: vida[0] / max[0] >= vida[1] / max[1] ? 0 : 1 };
  }
  return { ESTRATEGIAS, simular };
})();
