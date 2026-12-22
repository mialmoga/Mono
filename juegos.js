// JUEGOS. Para agregar uno, copia un bloque. e = estado, j = jugador (0 o 1), v = jugada.
//  nuevo(), toca(e,j), opciones(e) -> [[v, texto]], vale(e,j,v), jugar(e,j,v), texto(e, nombres)
//  e.fin: null mientras se juega, 0 o 1 si alguien gana, -1 si empatan
const JUEGOS = (() => {
  const PPT = ['Piedra', 'Papel', 'Tijera'];
  const LINEAS = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  return [
    { id: 'ppt', nombre: 'Piedra, papel o tijera',
      nuevo: () => ({ elec: [null, null], pts: [0, 0], ultima: null, fin: null }),
      toca: (e, j) => e.elec[j] === null,
      opciones: () => PPT.map((t, i) => [i, t]),
      vale: (e, j, v) => [0, 1, 2].includes(v),
      jugar(e, j, v) {
        e.elec[j] = v;
        const [a, b] = e.elec;
        if (a === null || b === null) return;
        const g = a === b ? -1 : (a - b + 3) % 3 === 1 ? 0 : 1;
        if (g >= 0 && ++e.pts[g] === (e.meta || 2)) e.fin = g;
        e.ultima = [a, b, g]; e.elec = [null, null];
      },
      texto: (e, n) => !e.ultima ? e.meta ? '' : 'Al mejor de 3.' : `${PPT[e.ultima[0]]} contra ${PPT[e.ultima[1]].toLowerCase()}. ${e.ultima[2] < 0 ? 'Empate.' : 'Punto de ' + n[e.ultima[2]] + '.'} ${e.pts[0]} a ${e.pts[1]}.` },

    { id: 'dado', nombre: 'Dado',
      nuevo: () => ({ tiros: [null, null], turno: 0, fin: null }),
      toca: (e, j) => e.turno === j,
      opciones: () => [[1 + Math.floor(Math.random() * 6), 'Tirar dado']],
      vale: (e, j, v) => Number.isInteger(v) && v >= 1 && v <= 6,
      jugar(e, j, v) {
        if (j === 0) e.tiros = [null, null];
        e.tiros[j] = v; e.dado = v; e.turno = 1 - j;
        const [a, b] = e.tiros;
        if (j === 1 && a !== b) e.fin = a > b ? 0 : 1;
      },
      texto: (e, n) => e.dado ? `${n[0]}: ${e.tiros[0]}  ${n[1]}: ${e.tiros[1] ?? '?'}${e.tiros[0] === e.tiros[1] ? '. Empate, otra vez.' : ''}` : 'Gana el número mayor.' },

    { id: 'gato', nombre: 'Gato', rejilla: true,
      nuevo: () => ({ t: Array(9).fill(null), turno: 0, fin: null }),
      toca: (e, j) => e.turno === j,
      opciones: e => e.t.map((c, i) => [i, c === null ? '' : 'XO'[c]]),
      vale: (e, j, v) => e.t[v] === null,
      jugar(e, j, v) {
        e.t[v] = j; e.turno = 1 - j;
        if (LINEAS.some(l => l.every(i => e.t[i] === j))) e.fin = j;
        else if (e.t.every(c => c !== null)) e.fin = -1;
      },
      texto: (e, n) => `X es ${n[0]}, O es ${n[1]}.` }
  ];
})();
