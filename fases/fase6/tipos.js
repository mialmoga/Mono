// TIPOS DE CRIATURA. Para agregar uno: copia un bloque Criaturas.tipo({...}) y cambia sus piezas.
// k = herramientas:  k.al(a,b) número al azar, k.uno([...]) elige, k.col = {piel, panza, acento}
//   k.bola(color, [x,y,z], [sx,sy,sz], contorno=true)
//   k.cono(color, [x,y,z], radio, alto, [rx,ry,rz])
//   k.ojos(y, z, separacion, tamaño)
// Los pies van en y = 0.

Criaturas.tipo({
  id: 'peludo', nombre: 'Animalito',
  armar(k) {
    const { piel, panza, acento } = k.col, r = k.al(0.55, 0.7);
    k.bola(piel, [0, 0.55, 0], [r * 0.85, 0.5, r * 0.75]);
    k.bola(panza, [0, 0.48, r * 0.5], [r * 0.55, 0.33, 0.3], false);
    k.bola(piel, [0, 1.3, 0], [r, r * 0.85, r * 0.85]);
    const oreja = k.uno(['pico', 'redonda', 'larga']);
    for (const s of [-1, 1]) {
      const x = s * r * 0.65, y = 1.3 + r * 0.7;
      if (oreja === 'pico') k.cono(piel, [x, y + 0.05, 0], 0.2, 0.45, [0, 0, -s * 0.4]);
      if (oreja === 'redonda') k.bola(acento, [x, y, 0], [0.22, 0.22, 0.12]);
      if (oreja === 'larga') k.bola(piel, [x, y + 0.25, 0], [0.13, 0.45, 0.1]);
      k.bola(piel, [s * r * 0.5, 0.13, 0.2], [0.2, 0.13, 0.28]);
      k.bola(piel, [s * r * 0.9, 0.65, 0.1], [0.13, 0.22, 0.13]);
    }
    k.bola(acento, [0, 1.17, r * 0.85], [0.09, 0.07, 0.07]);
    k.bola(acento, [0, 0.45, -r * 0.85], [0.2, 0.2, k.al(0.2, 0.45)]);
    k.ojos(1.4, r * 0.76, r * 0.38, k.al(0.1, 0.15));
  }
});

Criaturas.tipo({
  id: 'gota', nombre: 'Gotita',
  armar(k) {
    const { piel, panza, acento } = k.col, a = k.al(0.75, 0.95), h = k.al(0.65, 0.85);
    k.bola(piel, [0, h, 0], [a, h, a * 0.85]);
    k.bola(panza, [0, h * 0.6, a * 0.55], [a * 0.55, h * 0.4, a * 0.34], false);
    const n = k.uno([1, 2, 3]);
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * 0.35;
      if (k.al(0, 1) < 0.5) k.cono(acento, [x, h * 2 + 0.08, 0], 0.13, 0.4, [0, 0, -x * 0.6]);
      else {
        k.bola(piel, [x, h * 2 + 0.12, 0], [0.05, 0.22, 0.05]);
        k.bola(acento, [x, h * 2 + 0.38, 0], [0.12, 0.12, 0.12]);
      }
    }
    k.ojos(h * 1.25, a * 0.79, k.al(0.22, 0.35), k.al(0.12, 0.19));
    k.bola('#4a2035', [0, h * 0.9, a * 0.85], [0.11, 0.06, 0.04], false);
  }
});

Criaturas.tipo({
  id: 'dino', nombre: 'Dragoncito',
  armar(k) {
    const { piel, panza, acento } = k.col;
    k.bola(piel, [0, 0.65, 0], [0.55, 0.6, 0.5]);
    k.bola(panza, [0, 0.57, 0.33], [0.37, 0.42, 0.25], false);
    k.bola(piel, [0, 1.38, 0.1], [0.55, 0.48, 0.5]);
    k.bola(piel, [0, 1.24, 0.52], [0.34, 0.23, 0.27]);
    for (const s of [-1, 1]) {
      k.cono(acento, [s * 0.3, 1.89, 0], 0.12, k.al(0.25, 0.55), [-0.3, 0, -s * 0.35]);
      k.bola(piel, [s * 0.32, 0.14, 0.18], [0.23, 0.15, 0.32]);
      k.bola(piel, [s * 0.55, 0.75, 0.18], [0.12, 0.2, 0.12]);
      k.cono(acento, [s * 0.75, 1.0, -0.25], 0.25, k.al(0.5, 0.9), [0, 0, -s * 1.2]);
      k.bola('#4a2035', [s * 0.11, 1.3, 0.77], [0.035, 0.035, 0.03], false);
    }
    for (let i = 0; i < 4; i++)
      k.bola(piel, [0, 0.45 - i * 0.09, -0.45 - i * 0.22], [0.23 - i * 0.04, 0.23 - i * 0.04, 0.23 - i * 0.04]);
    k.cono(acento, [0, 0.3, -1.38], 0.15, 0.3, [-1.6, 0, 0]);
    k.ojos(1.53, 0.52, 0.22, k.al(0.1, 0.14));
  }
});
