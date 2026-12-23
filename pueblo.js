// El pueblito: casa con muebles, plaza con tienda y vecinos, y parque con tus otros Monos
const MUEBLES = [['cama', 'Cama', 40], ['mesa', 'Mesa', 25], ['sillon', 'Sillón', 35], ['planta', 'Planta', 15], ['lampara', 'Lámpara', 20], ['tapete', 'Tapete', 20], ['tele', 'Tele', 60], ['librero', 'Librero', 45],
  ['reloj', 'Reloj', 30], ['hamaca', 'Hamaca', 55], ['pecera', 'Pecera', 70], ['refri', 'Refri', 65], ['consola', 'Consola', 90], ['piano', 'Piano', 120],
  ['pelotita', 'Pelota', 10], ['cactus', 'Cactus', 15], ['globos', 'Globos', 20], ['puf', 'Puf', 25], ['cuadro', 'Cuadro', 25], ['ventilador', 'Ventilador', 30], ['peluche', 'Osito', 35],
  ['bonsai', 'Bonsái', 40], ['guitarra', 'Guitarra', 50], ['estufa', 'Estufa', 60], ['tina', 'Tina', 75], ['telescopio', 'Telescopio', 80], ['fuente', 'Fuente', 110], ['cohete', 'Cohete', 140],
  ['concha', 'Cama concha', 65], ['cofre', 'Cofre', 50], ['ancla', 'Ancla', 35], ['acuario', 'Gran acuario', 0],
  ['calabazon', 'Calabazón', 0], ['trofeopez', 'Pez trofeo', 0], ['veladoras', 'Veladoras', 0], ['copa', 'Copa', 0]]; // precio 0: se ganan
const VECINOS = [['pico', 'Doña Pico', 1234567, 3.2, 2.6], ['musgo', 'Don Musgo', 7654321, 9.5, 2], ['tita', 'Tita', 24681357, 1.5, -8]]; // [id, nombre, semilla, x, z]
const COSAS = [['flor', 'la flor'], ['pelota', 'la pelota'], ['llave', 'la llave']];
const PUERTA_CASA = [-8, -3.6], PUERTA_TIENDA = [6.5, -4.6], PARQUE = [-13, 2, -2, 11]; // parque: x1, z1, x2, z2
const nombreMueble = id => MUEBLES.find(m => m[0] === id)?.[1];

// de qué está hecho cada mueble; lo de color café se vuelve madera solito
const DE_QUE = {
  cama: { '*': 'peluche' }, sillon: { '*': 'peluche' }, planta: { '*': 'mate' }, lampara: { '#ffe27a': 'cristal', '*': 'metal' }, tapete: { '*': 'peluche' }, tele: { '#7ef0e0': 'vidrio' }, reloj: { '#fff7e0': 'perla' }, hamaca: { '*': 'peluche' },
  pecera: { '#7ad1ff': 'vidrio' }, refri: { '*': 'metal' }, consola: { '#44405a': 'metal' }, piano: { '#241838': 'madera' }, calabazon: { '*': 'mate' }, trofeopez: { '*': 'metal' }, veladoras: { '#fff7e0': 'gomita' }, copa: { '*': 'metal' },
  cactus: { '*': 'mate' }, globos: { '#8a5a3b': 'madera', '#f7f3e3': 'mate', '*': 'gomita' }, puf: { '*': 'peluche' }, cuadro: { '#ffcc22': 'metal' }, ventilador: { '*': 'metal' }, peluche: { '#b98252': 'peluche', '#8a5a3b': 'peluche', '*': 'peluche' }, bonsai: { '#3d7bff': 'perla', '*': 'mate' },
  guitarra: { '#e8a04a': 'madera', '#44405a': 'metal' }, estufa: { '*': 'metal' }, tina: { '#ffffff': 'perla', '#ffcc22': 'metal', '#7ad1ff': 'agua' }, telescopio: { '*': 'metal' }, fuente: { '#5bb7e8': 'agua', '#7ad1ff': 'vidrio', '*': 'mate' }, cohete: { '#5bb7e8': 'vidrio', '*': 'metal' },
  concha: { '*': 'perla' }, cofre: { '#ffcc22': 'metal' }, ancla: { '*': 'metal' }, acuario: { '#5bc4ee': 'vidrio', '#ffcc22': 'metal' }
};
const mueble = id => Brillos.vestirDe(armarMueble(id), DE_QUE[id], true);
function armarMueble(id) {
  const g = new THREE.Group(), caja = (w, h, d, c, x, y, z) => poner(g, new THREE.BoxGeometry(w, h, d), c, x, y, z);
  if (id === 'cama') { caja(1, 0.3, 1.4, '#8a5a3b', 0, 0.15, 0); caja(0.94, 0.14, 1.3, '#7ad1ff', 0, 0.37, 0.02); caja(0.6, 0.14, 0.32, '#ffffff', 0, 0.48, -0.44); caja(1, 0.7, 0.12, '#8a5a3b', 0, 0.35, -0.72); }
  if (id === 'mesa') { caja(1, 0.09, 0.7, '#b98252', 0, 0.5, 0); for (const x of [-0.42, 0.42]) for (const z of [-0.27, 0.27]) caja(0.09, 0.48, 0.09, '#8a5a3b', x, 0.24, z); poner(g, new THREE.IcosahedronGeometry(0.13, 1), '#e8432e', 0.15, 0.66, 0); }
  if (id === 'sillon') { caja(1.2, 0.34, 0.65, '#e0457b', 0, 0.22, 0); caja(1.2, 0.55, 0.2, '#c2356a', 0, 0.6, -0.27); for (const x of [-0.62, 0.62]) caja(0.16, 0.52, 0.65, '#c2356a', x, 0.32, 0); }
  if (id === 'planta') { poner(g, new THREE.CylinderGeometry(0.2, 0.15, 0.3, 7), '#c8643c', 0, 0.15, 0); poner(g, new THREE.IcosahedronGeometry(0.3, 0), '#3f9b45', 0, 0.55, 0); poner(g, new THREE.IcosahedronGeometry(0.2, 0), '#62bf5a', 0.12, 0.82, 0.05); }
  if (id === 'lampara') { caja(0.3, 0.06, 0.3, '#44405a', 0, 0.03, 0); caja(0.06, 1.1, 0.06, '#44405a', 0, 0.6, 0); poner(g, new THREE.ConeGeometry(0.34, 0.36, 8), '#ffe27a', 0, 1.25, 0); }
  if (id === 'tapete') { poner(g, new THREE.CylinderGeometry(0.85, 0.85, 0.03, 16), '#3d7bff', 0, 0.02, 0); poner(g, new THREE.CylinderGeometry(0.55, 0.55, 0.04, 16), '#ffe03d', 0, 0.025, 0); }
  if (id === 'tele') { caja(0.95, 0.35, 0.45, '#8a5a3b', 0, 0.18, 0); caja(0.85, 0.6, 0.18, '#2a1b3e', 0, 0.67, 0); caja(0.72, 0.47, 0.02, '#7ef0e0', 0, 0.67, 0.1); }
  if (id === 'librero') { caja(1, 1.3, 0.34, '#8a5a3b', 0, 0.65, 0); for (let f = 0; f < 3; f++) for (let i = 0; i < 5; i++) caja(0.13, 0.28, 0.05, ['#e8432e', '#3d7bff', '#ffe03d', '#62bf5a', '#c08bff'][(i + f) % 5], -0.34 + i * 0.17, 0.25 + f * 0.4, 0.18); }
  if (id === 'reloj') { caja(0.36, 1.3, 0.28, '#8a5a3b', 0, 0.65, 0); poner(g, new THREE.CylinderGeometry(0.15, 0.15, 0.04, 12), '#fff7e0', 0, 1.08, 0.16).rotation.x = Math.PI / 2; caja(0.02, 0.11, 0.02, '#241838', 0, 1.12, 0.2); caja(0.08, 0.02, 0.02, '#241838', 0.03, 1.08, 0.2); poner(g, new THREE.IcosahedronGeometry(0.08, 1), '#ffcc22', 0, 0.45, 0.17); }
  if (id === 'hamaca') { for (const x of [-0.75, 0.75]) caja(0.1, 0.9, 0.1, '#8a5a3b', x, 0.45, 0); caja(1.1, 0.07, 0.55, '#3fd0c9', 0, 0.34, 0); for (const s of [-1, 1]) caja(0.3, 0.06, 0.45, '#ff8ab0', s * 0.62, 0.47, 0).rotation.z = s * 0.75; }
  if (id === 'pecera') { caja(0.8, 0.4, 0.5, '#8a5a3b', 0, 0.2, 0); caja(0.72, 0.46, 0.42, '#7ad1ff', 0, 0.64, 0); caja(0.76, 0.06, 0.46, '#2a1b3e', 0, 0.9, 0); for (const [x, y, c] of [[-0.16, 0.7, '#ff8a2b'], [0.18, 0.56, '#ffd21f']]) { caja(0.14, 0.08, 0.04, c, x, y, 0.23); caja(0.06, 0.11, 0.04, c, x - 0.09, y, 0.23); } }
  if (id === 'refri') { caja(0.7, 1.35, 0.55, '#dfe8f2', 0, 0.68, 0); caja(0.72, 0.03, 0.57, '#9a97ad', 0, 0.9, 0); for (const y of [0.7, 1.1]) caja(0.05, 0.22, 0.05, '#6a6488', 0.24, y, 0.3); caja(0.12, 0.12, 0.02, '#e8432e', -0.15, 1.15, 0.29); }
  if (id === 'consola') { caja(0.9, 0.3, 0.45, '#44405a', 0, 0.15, 0); caja(0.5, 0.13, 0.32, '#6a5acd', -0.1, 0.37, 0); for (const x of [0.22, 0.36]) poner(g, new THREE.IcosahedronGeometry(0.06, 1), x > 0.3 ? '#3df0c0' : '#ff4d8d', x, 0.34, 0.08); caja(0.2, 0.01, 0.02, '#7ef0e0', -0.1, 0.44, 0.1); }
  if (id === 'piano') { caja(1.2, 0.8, 0.45, '#241838', 0, 0.55, -0.1); caja(1.2, 0.1, 0.28, '#f7f3e3', 0, 0.55, 0.24); for (let i = 0; i < 7; i++) caja(0.06, 0.03, 0.17, '#1b1030', -0.45 + i * 0.15, 0.62, 0.19); for (const x of [-0.54, 0.54]) caja(0.1, 0.5, 0.2, '#241838', x, 0.25, 0.24); }
  if (id === 'calabazon') { poner(g, new THREE.IcosahedronGeometry(0.4, 1), '#f28a1b', 0, 0.3, 0).scale.set(1.15, 0.8, 1.15); caja(0.09, 0.18, 0.09, '#3f9b45', 0, 0.66, 0); }
  if (id === 'trofeopez') { caja(0.6, 0.55, 0.4, '#8a5a3b', 0, 0.28, 0); poner(g, new THREE.IcosahedronGeometry(0.22, 1), '#ffd21f', 0.05, 0.82, 0).scale.set(1.5, 0.85, 0.6); poner(g, new THREE.ConeGeometry(0.18, 0.25, 4), '#f2a31b', -0.36, 0.82, 0).rotation.z = -Math.PI / 2; caja(0.06, 0.2, 0.06, '#c9c6d8', 0.05, 0.62, 0); }
  if (id === 'veladoras') { caja(0.8, 0.3, 0.4, '#7b4dff', 0, 0.15, 0); for (const [x, h] of [[-0.25, 0.22], [0, 0.34], [0.25, 0.18]]) { caja(0.1, h, 0.1, '#fff7e0', x, 0.3 + h / 2, 0); poner(g, new THREE.ConeGeometry(0.07, 0.15, 5), '#ffb000', x, 0.38 + h, 0); } }
  if (id === 'copa') { caja(0.4, 0.45, 0.4, '#8a5a3b', 0, 0.23, 0); caja(0.1, 0.22, 0.1, '#ffcc22', 0, 0.56, 0); poner(g, new THREE.CylinderGeometry(0.28, 0.12, 0.36, 10), '#ffcc22', 0, 0.85, 0); for (const s of [-1, 1]) poner(g, new THREE.TorusGeometry(0.12, 0.03, 6, 10), '#ffcc22', s * 0.27, 0.88, 0); }
  const bola = (r, c, x, y, z) => poner(g, new THREE.IcosahedronGeometry(r, 1), c, x, y, z), cilin = (a, b, h, c, x, y, z, n = 10) => poner(g, new THREE.CylinderGeometry(a, b, h, n), c, x, y, z), pico = (r, h, c, x, y, z, n = 6) => poner(g, new THREE.ConeGeometry(r, h, n), c, x, y, z);
  if (id === 'pelotita') { bola(0.25, '#e8432e', 0, 0.25, 0); cilin(0.253, 0.253, 0.09, '#ffffff', 0, 0.25, 0, 14); }
  if (id === 'cactus') { cilin(0.22, 0.17, 0.25, '#c8643c', 0, 0.13, 0, 7); cilin(0.13, 0.13, 0.7, '#3f9b45', 0, 0.6, 0, 7); bola(0.13, '#3f9b45', 0, 0.95, 0); for (const [s, y] of [[-1, 0.6], [1, 0.72]]) { caja(0.2, 0.1, 0.1, '#3f9b45', s * 0.18, y, 0); caja(0.1, 0.25, 0.1, '#3f9b45', s * 0.27, y + 0.13, 0); } bola(0.06, '#ff5d8f', 0, 1.09, 0); }
  if (id === 'globos') { caja(0.18, 0.12, 0.18, '#8a5a3b', 0, 0.06, 0); for (const [x, y, c] of [[-0.3, 1.15, '#e8432e'], [0.02, 1.42, '#3d7bff'], [0.3, 1.1, '#ffd21f']]) { bola(0.2, c, x, y, 0).scale.y = 1.2; caja(0.012, y - 0.3, 0.012, '#f7f3e3', x / 2, (y - 0.2) / 2, 0).rotation.z = -x / y; } }
  if (id === 'puf') { bola(0.45, '#7b4dff', 0, 0.22, 0).scale.y = 0.55; bola(0.09, '#c08bff', 0, 0.47, 0).scale.y = 0.5; }
  if (id === 'cuadro') { for (const s of [-1, 1]) caja(0.06, 1.1, 0.06, '#8a5a3b', s * 0.3, 0.55, 0).rotation.z = s * 0.14; caja(0.8, 0.62, 0.07, '#ffcc22', 0, 0.85, 0.06); caja(0.68, 0.5, 0.02, '#bfe9ff', 0, 0.85, 0.11); caja(0.68, 0.18, 0.02, '#62bf5a', 0, 0.69, 0.12); bola(0.08, '#ffd93d', 0.18, 0.98, 0.12); }
  if (id === 'ventilador') { cilin(0.24, 0.28, 0.08, '#44405a', 0, 0.04, 0); caja(0.08, 0.8, 0.08, '#9a97ad', 0, 0.45, 0); poner(g, new THREE.TorusGeometry(0.34, 0.03, 6, 16), '#c9c6d8', 0, 1, 0.06); for (let i = 0; i < 3; i++) { const a = i * 2.09; caja(0.13, 0.27, 0.03, '#7ad1ff', Math.sin(a) * 0.15, 1 + Math.cos(a) * 0.15, 0.06).rotation.z = -a; } bola(0.08, '#44405a', 0, 1, 0.1); }
  if (id === 'peluche') { bola(0.27, '#b98252', 0, 0.27, 0); bola(0.22, '#b98252', 0, 0.66, 0.02); for (const s of [-1, 1]) { bola(0.09, '#b98252', s * 0.17, 0.85, 0); bola(0.11, '#8a5a3b', s * 0.22, 0.1, 0.18); bola(0.1, '#8a5a3b', s * 0.27, 0.38, 0.05); bola(0.03, '#1b1030', s * 0.08, 0.7, 0.21); } bola(0.09, '#f6d6c4', 0, 0.61, 0.2); }
  if (id === 'bonsai') { caja(0.8, 0.3, 0.4, '#8a5a3b', 0, 0.15, 0); caja(0.5, 0.14, 0.3, '#3d7bff', 0, 0.37, 0); caja(0.09, 0.34, 0.09, '#6b4a2b', 0, 0.6, 0).rotation.z = 0.25; for (const [x, y, r] of [[-0.14, 0.86, 0.22], [0.18, 0.74, 0.15], [0.02, 1.02, 0.14]]) bola(r, '#3f9b45', x, y, 0).scale.y = 0.7; }
  if (id === 'guitarra') { caja(0.3, 0.06, 0.25, '#44405a', 0, 0.03, 0); cilin(0.27, 0.27, 0.14, '#e8a04a', 0, 0.34, 0, 12).rotation.x = Math.PI / 2; cilin(0.2, 0.2, 0.14, '#e8a04a', 0, 0.68, 0, 12).rotation.x = Math.PI / 2; bola(0.08, '#2a1b3e', 0, 0.48, 0.05); caja(0.08, 0.6, 0.06, '#6b4a2b', 0, 1.1, 0); caja(0.16, 0.18, 0.07, '#6b4a2b', 0, 1.45, 0); }
  if (id === 'estufa') { caja(0.8, 0.7, 0.55, '#f7f3e3', 0, 0.35, 0); caja(0.8, 0.06, 0.55, '#44405a', 0, 0.73, 0); caja(0.55, 0.32, 0.02, '#2a1b3e', 0, 0.3, 0.29); for (const x of [-0.2, 0.2]) cilin(0.13, 0.13, 0.04, '#1b1030', x, 0.78, 0); cilin(0.17, 0.14, 0.2, '#e8432e', 0.2, 0.9, 0); }
  if (id === 'tina') { caja(1.2, 0.45, 0.7, '#ffffff', 0, 0.32, 0); caja(1.06, 0.06, 0.56, '#7ad1ff', 0, 0.56, 0); for (const x of [-0.5, 0.5]) for (const z of [-0.26, 0.26]) bola(0.09, '#ffcc22', x, 0.07, z); for (const [x, z, r] of [[-0.3, 0.1, 0.12], [-0.14, -0.05, 0.15], [0.02, 0.12, 0.09]]) bola(r, '#f4f8ff', x, 0.63, z); bola(0.11, '#ffd21f', 0.3, 0.68, 0); bola(0.07, '#ffd21f', 0.36, 0.81, 0); caja(0.08, 0.03, 0.06, '#f28a1b', 0.45, 0.8, 0); }
  if (id === 'telescopio') { for (let i = 0; i < 3; i++) { const a = i * 2.09; caja(0.05, 0.75, 0.05, '#8a5a3b', Math.sin(a) * 0.17, 0.36, Math.cos(a) * 0.17).rotation.set(-Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42); } const tubo = cilin(0.14, 0.09, 0.85, '#3d7bff', 0.05, 0.92, 0); tubo.rotation.z = -0.85; cilin(0.16, 0.16, 0.08, '#ffcc22', 0.35, 1.19, 0).rotation.z = -0.85; }
  if (id === 'fuente') { cilin(0.65, 0.7, 0.28, '#c9c6d8', 0, 0.14, 0, 14); cilin(0.55, 0.55, 0.06, '#5bb7e8', 0, 0.29, 0, 14); caja(0.16, 0.5, 0.16, '#c9c6d8', 0, 0.5, 0); cilin(0.3, 0.14, 0.12, '#c9c6d8', 0, 0.78, 0); bola(0.12, '#7ad1ff', 0, 0.98, 0); for (let i = 0; i < 5; i++) { const a = i * 1.26; bola(0.06, '#bfe9ff', Math.sin(a) * 0.34, 0.6, Math.cos(a) * 0.34); } }
  if (id === 'cohete') { cilin(0.24, 0.28, 0.8, '#f7f3e3', 0, 0.62, 0); pico(0.24, 0.42, '#e8432e', 0, 1.23, 0, 10); bola(0.11, '#5bb7e8', 0, 0.78, 0.22); for (let i = 0; i < 3; i++) { const a = i * 2.09 + 1.05; caja(0.06, 0.34, 0.24, '#e8432e', Math.sin(a) * 0.33, 0.3, Math.cos(a) * 0.33).rotation.y = a; } pico(0.14, 0.2, '#ffb000', 0, 0.14, 0).rotation.x = Math.PI; }
  if (id === 'concha') { // cama de concha
    cilin(0.68, 0.45, 0.22, '#ffb3c7', 0, 0.12, 0, 9); cilin(0.56, 0.56, 0.08, '#fff0f5', 0, 0.27, 0, 9); bola(0.17, '#ffffff', 0, 0.4, -0.3);
    for (let i = -3; i <= 3; i++) pico(0.14, 0.75, i % 2 ? '#ff8ab0' : '#ffb3c7', Math.sin(i * 0.36) * 0.62, 0.55 - Math.abs(i) * 0.04, -0.55, 5).rotation.z = -i * 0.36;
  }
  if (id === 'cofre') { caja(0.85, 0.42, 0.55, '#8a5a3b', 0, 0.21, 0); cilin(0.28, 0.28, 0.85, '#a8714a', 0, 0.42, 0, 10).rotation.z = Math.PI / 2; for (const x of [-0.28, 0.28]) caja(0.08, 0.72, 0.6, '#ffcc22', x, 0.36, 0); caja(0.14, 0.16, 0.05, '#ffcc22', 0, 0.4, 0.29); }
  if (id === 'ancla') { caja(0.6, 0.12, 0.4, '#8d93a6', 0, 0.06, 0); caja(0.12, 0.95, 0.12, '#44405a', 0, 0.6, 0); caja(0.55, 0.1, 0.1, '#44405a', 0, 0.86, 0); poner(g, new THREE.TorusGeometry(0.13, 0.045, 6, 12), '#44405a', 0, 1.2, 0); for (const s of [-1, 1]) { caja(0.42, 0.11, 0.11, '#44405a', s * 0.18, 0.24, 0).rotation.z = s * 0.55; pico(0.1, 0.22, '#44405a', s * 0.38, 0.42, 0, 4); } }
  if (id === 'acuario') { caja(1.4, 0.35, 0.6, '#8a5a3b', 0, 0.18, 0); caja(1.3, 0.75, 0.5, '#5bc4ee', 0, 0.73, 0); caja(1.38, 0.09, 0.56, '#ffcc22', 0, 1.14, 0); for (const [x, y, c] of [[-0.35, 0.85, '#ff8a2b'], [0.1, 0.62, '#ffe03d'], [0.4, 0.92, '#c08bff']]) { bola(0.1, c, x, y, 0.27).scale.x = 1.5; pico(0.08, 0.13, c, x - 0.17, y, 0.27, 4).rotation.z = -Math.PI / 2; } for (const x of [-0.5, 0.52]) pico(0.07, 0.4, '#2f9e62', x, 0.56, 0.27, 5); }
  return g;
}

// --- Armar el pueblo y el interior ---
function hacerPueblo() {
  const g = new THREE.Group(), muros = [];
  const caja = (w, h, d, c, x, y, z) => poner(g, new THREE.BoxGeometry(w, h, d), c, x, y, z);
  const solido = (x, z, w, d) => muros.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]);
  const { piso } = Brillos;
  piso(caja(30, 0.2, 26, '#a8c878', 0, -0.11, 0), 'pasto');
  piso(caja(20, 0.02, 1.3, '#d8c49a', -0.5, 0, -2.6), 'tierra'); piso(caja(1.3, 0.02, 5.2, '#d8c49a', -7, 0.015, -0.3), 'tierra'); // caminos (un pelo arriba del pasto; el del parque llega a su orilla)
  piso(caja(PARQUE[2] - PARQUE[0], 0.01, PARQUE[3] - PARQUE[1], '#8fbb66', (PARQUE[0] + PARQUE[2]) / 2, 0.005, (PARQUE[1] + PARQUE[3]) / 2), 'pasto');
  const casa = (x, z, pared, techo, puerta) => {
    caja(3.6, 1.8, 2.6, pared, x, 0.9, z);
    poner(g, new THREE.ConeGeometry(2.8, 1.4, 4), techo, x, 2.5, z).rotation.y = Math.PI / 4;
    caja(0.8, 1.1, 0.1, puerta, x, 0.55, z + 1.32);
    for (const s of [-1, 1]) caja(0.6, 0.5, 0.08, '#bfe9ff', x + s * 1.15, 1.05, z + 1.32);
    solido(x, z, 3.6, 2.6);
  };
  casa(-8, -5.8, '#f6e3c0', '#d8503a', '#8a5a3b');
  casa(6.5, -6.8, '#dbe8ff', '#3d6fd8', '#2a3f70');
  for (let i = 0; i < 6; i++) caja(0.55, 0.12, 0.7, i % 2 ? '#ffffff' : '#e8432e', 5.1 + i * 0.55, 1.5, -5.2);
  poner(g, new THREE.CylinderGeometry(0.4, 0.4, 0.12, 12), '#ffcc22', 6.5, 2.15, -5.1).rotation.x = Math.PI / 2;
  // fuente
  poner(g, new THREE.CylinderGeometry(1.2, 1.3, 0.35, 12), '#c9c6d8', 6, 0.17, 0); piso(poner(g, new THREE.CylinderGeometry(1, 1, 0.06, 12), '#5bb7e8', 6, 0.36, 0), 'agua');
  poner(g, new THREE.CylinderGeometry(0.18, 0.22, 0.9, 8), '#c9c6d8', 6, 0.75, 0); poner(g, new THREE.IcosahedronGeometry(0.25, 1), '#bfe9ff', 6, 1.3, 0);
  solido(6, 0, 2.3, 2.3);
  const arbol = (x, z, k = 1) => { poner(g, new THREE.CylinderGeometry(0.14 * k, 0.18 * k, 0.6 * k, 6), '#8a5a2b', x, 0.3 * k, z); poner(g, new THREE.ConeGeometry(0.7 * k, 1.3 * k, 7), '#3f8f52', x, 1.2 * k, z); solido(x, z, 0.5 * k, 0.5 * k); };
  [[-13, -10], [-4, -9], [-1, -6.5], [8, -10.5], [12.5, -3], [12, 6], [5, 8], [-1, 9.5], [-12.5, 3], [-10, 10], [-3, 3], [1, 6]].forEach(a => arbol(...a));
  for (let i = 0; i < 40; i++) { const x = (i * 7.31) % 27 - 13.5, z = (i * 4.77) % 23 - 11.5; if (x > 9 && z < -6 || x < -10 && z > -7.2 && z < -4.4) continue; poner(g, new THREE.IcosahedronGeometry(0.08, 0), ['#ff8ab0', '#fff27a', '#ffffff'][i % 3], x, 0.07, z); }
  for (const x of [-9.5, -4.5]) caja(1.2, 0.3, 0.45, '#b98252', x, 0.25, 8.5); // bancas
  // arena
  poner(g, new THREE.CylinderGeometry(2.1, 2.2, 0.25, 14), '#c9c6d8', 9, 0.12, 8); piso(poner(g, new THREE.CylinderGeometry(1.85, 1.85, 0.06, 14), '#e8c98a', 9, 0.27, 8), 'arena');
  for (const x of [-1.9, 1.9]) { caja(0.14, 2.2, 0.14, '#8a5a3b', 9 + x, 1.1, 8); poner(g, new THREE.ConeGeometry(0.35, 0.6, 4), '#e8432e', 9 + x, 2.4, 8); }
  solido(9, 8.2, 3.8, 2.8);
  // bosque al norte y playa al este
  piso(caja(30, 0.2, 15, '#7ca85a', 0, -0.12, -20.5), 'pasto');
  for (let i = 0; i < 24; i++) { const x = -12.5 + (i % 8) * 3.5 + (i % 3) * 0.6, z = -15 - (i / 8 | 0) * 4.2 - (i % 2) * 1.4; if (Math.abs(x + 2) > 1.6) arbol(x, z, 0.72); }
  piso(caja(12, 0.2, 26, '#f1d999', 21, -0.12, 0), 'arena'); piso(caja(6, 0.06, 26, '#5bb7e8', 29.5, -0.04, 0), 'agua', 26.5);
  for (const [x, z] of [[17, -8], [23, -2], [18, 8], [24, 7]]) { poner(g, new THREE.CylinderGeometry(0.12, 0.2, 1.8, 6), '#8a5a2b', x, 0.9, z); for (let i = 0; i < 5; i++) { const a = i * 1.26; poner(g, new THREE.ConeGeometry(0.3, 1.1, 4), '#3f9b45', x + Math.sin(a) * 0.45, 1.85, z + Math.cos(a) * 0.45).rotation.set(Math.cos(a) * 1.4, 0, -Math.sin(a) * 1.4); } solido(x, z, 0.4, 0.4); }
  // cercas con una entrada en cada zona
  const cercas = {};
  for (let x = -14; x <= 14; x += 0.8) if (Math.abs(x + 2) > 1.2) caja(0.16, 0.6, 0.16, '#b98252', x, 0.3, -12.4);
  for (let z = -12; z <= 12; z += 0.8) if (Math.abs(z - 2) > 1.2) caja(0.16, 0.6, 0.16, '#b98252', 14.6, 0.3, z);
  for (const [nombre, x, z, w, d] of [['bosque', -2, -12.4, 2.4, 0.3], ['playa', 14.6, 2, 0.3, 2.4]]) if (!abierta_zona(nombre)) cercas[nombre] = caja(w, 0.8, d, '#e8432e', x, 0.4, z);
  armarFinca(g, muros);
  return { g, muros, cercas };
}
function hacerInterior() {
  const g = new THREE.Group(), caja = (w, h, d, c, x, y, z) => poner(g, new THREE.BoxGeometry(w, h, d), c, x, y, z);
  Brillos.hacerDe(caja(8.4, 0.2, 7.4, '#c99a66', 0, -0.11, 0), 'madera');
  for (let i = -3; i <= 3; i++) caja(0.04, 0.01, 7.4, '#a87a4c', i * 1.1, 0.001, 0);
  caja(8.4, 2.2, 0.2, '#f6d6c4', 0, 1.1, -3.6); for (const s of [-1, 1]) caja(0.2, 1.1, 7.4, '#efc3b2', s * 4.2, 0.55, 0);
  caja(1.5, 1, 0.08, '#bfe9ff', -2, 1.4, -3.48); caja(0.08, 1, 0.04, '#ffffff', -2, 1.4, -3.42);
  caja(1.4, 0.03, 0.7, '#8a5a3b', 0, 0.02, 3.2); // felpudo: por ahí se sale
  return g;
}

// --- Estado ---
let menuTienda = null;
const menu = Object.assign(document.createElement('div'), { id: 'pueblomenu', hidden: true });
$('lcd').append(menu);

function andante() {
  const s = Juego.s, m = Criaturas.crear(s.semilla, s.tipo, s.genes); vestir(m, s); m.grupo.scale.multiplyScalar(0.72);
  if (s.muerta) m.fantasma();
  Mar.pecera(m, s); // en tierra, con su pecera
  escena.add(m.grupo); return m;
}
function habitante(e) {
  const m = Criaturas.crear(e.semilla, e.tipo, e.genes); vestir(m, e); m.grupo.scale.multiplyScalar(0.64); Mar.pecera(m, e); return m;
}
function empezarPueblo() {
  Juego.avanzar(); const s = Juego.s;
  $('labsel').hidden = true; // para no reabrir ese menú al volver de la arena
  const no = !s.nacida ? 'Primero tiene que nacer.' : !s.muerta && s.durmiendo ? 'Shh, está durmiendo.' : null;
  if (no) { decir(no); sonar('no'); return lcd(); }
  irA(null); cerrar(); accion = null;
  const V = window.visitaDatos || null;
  const P = { ...hacerPueblo(), interior: hacerInterior(), dentro: false, x: -8, z: -2.6, antes: performance.now(), cerca: null, aviso: 'Usa la palanca.', hasta: t + 3, puestos: new THREE.Group(), vecinos: [], monos: [], marcas: [], visita: V };
  P.interior.visible = false; P.interior.add(P.puestos);
  escena.add(P.g, P.interior);
  P.m = andante();
  for (const [id, nombre, semilla, x, z] of VECINOS) {
    const m = habitante({ semilla, tipo: null, nacida: true, edad: 150, muerta: false, forma: null }); m.grupo.position.set(x, 0, z); P.g.add(m.grupo);
    const marca = poner(P.g, new THREE.OctahedronGeometry(0.18), '#ffe03d', x, 1.9, z);
    P.vecinos.push({ id, nombre, m, x, z, marca });
  }
  for (const e of V ? V.monos : Juego.todas.filter(e => e !== s && e.nacida && !e.muerta)) {
    const m = habitante(e), x = PARQUE[0] + 1 + Math.random() * (PARQUE[2] - PARQUE[0] - 2), z = PARQUE[1] + 1 + Math.random() * (PARQUE[3] - PARQUE[1] - 2);
    m.grupo.position.set(x, 0, z); P.g.add(m.grupo);
    P.monos.push({ e, m, x, z, mx: x, mz: z, con: null, fin: 0, tipo: '', libre: 0 });
  }
  P.salvajes = []; P.objetos = [];
  for (const zona of ['bosque', 'playa']) if (!V && abierta_zona(zona)) poblar(P, zona);
  P.cosa = poner(P.g, new THREE.OctahedronGeometry(0.28), '#ff5d8f', 0, 0.4, 0);
  prepararFinca(P);
  pueblo = P; pintarMuebles(); mostrarPueblo(true);
}
function mostrarPueblo(si) {
  document.body.classList.toggle('peleando', si); document.body.classList.toggle('explorando', si);
  $('mando').hidden = !si; $('pueblobar').hidden = !si;
  $('btns').style.visibility = si ? 'hidden' : ''; suelo.visible = !si;
  $('lcd').classList.toggle('adentro', si && !!pueblo?.dentro);
  if (!si) { camara.position.set(0, 2.1, 6.4); camara.lookAt(0, 1, 0); }
}
function salirPueblo() {
  const P = pueblo;
  cerrarMenu(); window.alSalirPueblo?.();
  for (const o of [P.g, P.interior, P.m.grupo, ...(P.mar ? [P.mar.g] : [])]) soltar(o);
  $('lcd').classList.remove('bajoagua');
  mostrarPueblo(false); pueblo = null; limpiarEfectos(); cambiar();
}
const contar_aviso = (texto, seg = 3) => { pueblo.aviso = texto; pueblo.hasta = t + seg; };

// --- Bosque y playa: salvajes propios de cada zona y cositas tiradas ---
const esNoche = () => new Date().getHours() >= 20 || new Date().getHours() < 6;
const AFINES = { bosque: ['peludo', 'dino', 'pear', 'tall'], playa: ['blob', 'gota', 'wide', 'gem', 'cube'] };
function puntoEn(zona) { return zona === 'bosque' ? [Math.random() * 24 - 12, -15 - Math.random() * 10] : [16 + Math.random() * 9, Math.random() * 20 - 10]; }
function poblar(P, zona) {
  for (let i = 0; i < 3; i++) {
    let datos, m;
    for (let k = 0; k < 25; k++) { datos = salvaje(); m = Criaturas.crear(datos.semilla, null); if (AFINES[zona].includes(m.forma)) break; }
    vestir(m, datos); m.grupo.scale.multiplyScalar(0.6); Mar.pecera(m, datos);
    if (i === 0 && zona === 'bosque' && esNoche()) { datos.muerta = true; m.fantasma(); } // de noche ronda un fantasma
    const [x, z] = puntoEn(zona); m.grupo.position.set(x, 0, z); P.g.add(m.grupo);
    P.salvajes.push({ datos, m, x, z });
  }
  for (let i = 0; i < 4; i++) {
    const [x, z] = puntoEn(zona), o = new THREE.Group(); P.g.add(o); o.position.set(x, 0, z);
    if (zona === 'bosque') { poner(o, new THREE.CylinderGeometry(0.07, 0.09, 0.22, 6), '#f7f3e3', 0, 0.11, 0); poner(o, new THREE.ConeGeometry(0.22, 0.2, 8), '#e8432e', 0, 0.3, 0); }
    else poner(o, new THREE.ConeGeometry(0.2, 0.26, 7), '#ff9bd2', 0, 0.12, 0).rotation.z = 0.9;
    P.objetos.push({ o, x, z });
  }
}
function retarSalvaje(w) {
  Juego.avanzar();
  if (!Juego.puedePelear(Juego.s)) return contar_aviso('Necesita estar despierto, sano y con energía.');
  const P = pueblo, mio = Juego.s, volver = pausarPueblo();
  empezarLucha(mio, w.datos);
  lucha.alTerminar = gane => {
    if (!gane) return 'Se escapó.';
    const { salvaje: _, id: __, ...limpio } = w.datos;
    const donde = Juego.hallar({ ...limpio, nacida: true, edad: 150, tipo: lucha.p[1].m.tipoId }, true);
    if (!donde) return 'La Caja está llena.';
    w.m.grupo.removeFromParent(); P.salvajes = P.salvajes.filter(x => x !== w);
    return '¡Atrapado! Está en la Caja.';
  };
  lucha_despues = volver;
}
function recoger() {
  const P = pueblo;
  for (const k of P.objetos) {
    if (!k.o.visible || Math.hypot(P.x - k.x, P.z - k.z) > 0.7) continue;
    const r = bolsa.recolecta?.f === hoy() ? bolsa.recolecta : { f: hoy(), n: 0 };
    if (r.n >= 16) return contar_aviso('Por hoy ya juntaste suficiente.');
    k.o.visible = false; bolsa.recolecta = { f: r.f, n: r.n + 1 };
    const n = 2 + Math.floor(Math.random() * 3); bolsa.monedas += n; guardarBolsa(); sonar('nace'); contar_aviso(`+${n} monedas`);
  }
}

// Esconde el pueblo mientras hay una competencia; devuelve cómo regresar
function pausarPueblo() {
  const P = pueblo;
  mostrarPueblo(false); P.g.visible = P.interior.visible = P.m.grupo.visible = false; pueblo = null;
  return () => { pueblo = P; P.g.visible = !P.dentro; P.interior.visible = P.dentro; P.m.grupo.visible = true; P.antes = performance.now();
    for (const z in P.cercas) if (abierta_zona(z) && P.cercas[z].visible) { P.cercas[z].visible = false; poblar(P, z); }
    mostrarPueblo(true); };
}
window.despuesDeJuego = () => { alSalirJuego?.(); alSalirJuego = null; };

// --- Menús sobre el pueblo (tienda y muebles) ---
function abrirMenu(titulo, contenido) {
  const x = Object.assign(document.createElement('button'), { textContent: 'Cerrar', onclick: () => cerrarMenu() });
  menu.replaceChildren(x, Object.assign(document.createElement('p'), { textContent: titulo }), contenido);
  menu.hidden = false;
}
function cerrarMenu() {
  if (menu.hidden) return;
  if (menuTienda) { menuTienda.padre.insertBefore($('tienda'), menuTienda.sig); $('tienda').hidden = true; menuTienda = null; }
  menu.hidden = true; menu.replaceChildren();
  if (pueblo) { soltar(pueblo.m.grupo); pueblo.m = andante(); } // por si cambió de accesorio
}
function abrirTienda() {
  if (Juego.s.muerta) return contar_aviso('A los fantasmas no les venden.');
  const n = $('tienda'); menuTienda = { padre: n.parentNode, sig: n.nextSibling };
  abrirMenu('Tienda de la plaza', n); n.hidden = false; pintarTienda();
}
function pintarMuebles() {
  pueblo.puestos.clear();
  for (const p of pueblo.visita?.casa || bolsa.casa || []) { const m = mueble(p.id); m.position.set(p.x, 0, p.z); pueblo.puestos.add(m); }
}
function abrirMuebles() {
  const rejilla = Object.assign(document.createElement('div'), { className: 'cromos' });
  for (const [id, nombre, precio] of MUEBLES) {
    const tienes = bolsa.muebles?.[id] || 0;
    if (!precio && !tienes) continue; // ese se gana, no se vende
    const b = document.createElement('button'); b.className = 'articulo';
    b.append(Object.assign(document.createElement('span'), { textContent: nombre }), Object.assign(document.createElement('small'), { textContent: tienes ? `Poner (${tienes})` : `$${precio}` }));
    b.onclick = () => {
      if (!tienes) {
        if (bolsa.monedas < precio) { sonar('no'); cerrarMenu(); return contar_aviso(`Te faltan ${precio - bolsa.monedas} monedas.`); }
        bolsa.monedas -= precio; bolsa.muebles = { ...bolsa.muebles, [id]: 1 }; guardarBolsa(); sonar('nace'); return abrirMuebles();
      }
      if ((bolsa.casa || []).length >= 22) { cerrarMenu(); return contar_aviso('Ya no cabe más.'); }
      const x = Math.max(-3.6, Math.min(3.6, Math.round(pueblo.x * 2) / 2)), z = Math.max(-3, Math.min(2.5, Math.round(pueblo.z * 2) / 2));
      bolsa.casa = [...(bolsa.casa || []), { id, x, z }]; bolsa.muebles[id]--; guardarBolsa(); sonar('mimo');
      cerrarMenu(); pintarMuebles(); contar_aviso(`Pusiste: ${nombre}.`);
    };
    rejilla.append(b);
  }
  abrirMenu(`Muebles. Monedas: ${bolsa.monedas}. Se ponen donde estás parado.`, rejilla);
}

// --- Favores de los vecinos: uno por vecino al día ---
const hechosHoy = () => bolsa.favores?.f === hoy() ? bolsa.favores.l : [];
const rumboA = (x, z) => { const dx = x - pueblo.x, dz = z - pueblo.z, v = dz < -2 ? 'norte' : dz > 2 ? 'sur' : '', h = dx < -2 ? 'oeste' : dx > 2 ? 'este' : ''; return [v, h].filter(Boolean).join('') || 'muy cerca'; };
function cumplir(v, premio) {
  bolsa.monedas += premio; bolsa.favores = { f: hoy(), l: [...hechosHoy(), bolsa.favor.de] }; bolsa.favor = null; guardarBolsa();
  sonar('nace'); corazones(3); brindis(`${v.nombre}: ¡gracias! +${premio}`); window.evento?.('favor');
}
function hablar(v) {
  const f = bolsa.favor?.f === hoy() ? bolsa.favor : null;
  if (f?.tipo === 'buscar' && f.de === v.id) {
    if (f.tiene) return cumplir(v, 12);
    return contar_aviso(`${v.nombre}: ¿ya hallaste ${COSAS[f.cosa][1]}? Está al ${rumboA(f.x, f.z)}.`, 4);
  }
  if (f?.tipo === 'llevar' && f.a === v.id) return cumplir(v, 10);
  if (f) { const otro = VECINOS.find(x => x[0] === (f.tipo === 'llevar' ? f.a : f.de)); return contar_aviso(`Primero termina el encargo de ${otro[1]}.`); }
  if (hechosHoy().includes(v.id)) return contar_aviso(`${v.nombre}: por hoy ya me ayudaste. ¡Gracias!`);
  if (Math.random() < 0.5) {
    let x, z;
    do { x = Math.random() * 24 - 12; z = Math.random() * 20 - 10; } while (pueblo.muros.some(m => x > m[0] - 0.6 && x < m[2] + 0.6 && z > m[1] - 0.6 && z < m[3] + 0.6));
    bolsa.favor = { f: hoy(), tipo: 'buscar', de: v.id, cosa: Math.floor(Math.random() * 3), x, z, tiene: false };
    contar_aviso(`${v.nombre}: perdí ${COSAS[bolsa.favor.cosa][1]}. ¿La buscas?`, 4);
  } else {
    const otros = VECINOS.filter(x => x[0] !== v.id), a = otros[Math.floor(Math.random() * otros.length)];
    bolsa.favor = { f: hoy(), tipo: 'llevar', de: v.id, a: a[0] };
    contar_aviso(`${v.nombre}: ¿le llevas esto a ${a[1]}?`, 4);
  }
  guardarBolsa(); sonar('mimo');
}

// --- Parque ---
function pasearMonos(dt) {
  const P = pueblo;
  for (const h of P.monos) {
    const g = h.m.grupo;
    if (h.con) { // jugando o forcejeando con otro
      const k = t * 10 + (h.lider ? 0 : 2);
      g.position.set(h.x + (h.tipo === 'pleito' ? Math.sin(k * 2) * 0.2 : 0), Math.abs(Math.sin(k)) * (h.tipo === 'juego' ? 0.35 : 0.12), h.z);
      g.rotation.y = Math.atan2(h.con.x - h.x, h.con.z - h.z);
      g.rotation.z = h.tipo === 'pleito' ? Math.sin(k * 1.7) * 0.4 : 0;
      if (h.lider && Math.random() < 0.08) explotar((h.x + h.con.x) / 2, h.tipo === 'juego' ? 1.3 : 0.4, (h.z + h.con.z) / 2, h.tipo === 'juego' ? ['#ff5d8f', '#ffd93d'] : ['#d8c9a0', '#ffffff'], 5, 2);
      if (t > h.fin) { h.con = null; h.libre = t + 8; g.rotation.z = 0; h.mx = h.x; h.mz = h.z; }
      continue;
    }
    const dx = h.mx - h.x, dz = h.mz - h.z, d = Math.hypot(dx, dz);
    if (d < 0.1) {
      if (Math.random() < dt * 0.6) { h.mx = PARQUE[0] + 1 + Math.random() * (PARQUE[2] - PARQUE[0] - 2); h.mz = PARQUE[1] + 1 + Math.random() * (PARQUE[3] - PARQUE[1] - 2); }
    } else { h.x += dx / d * dt * 1.3; h.z += dz / d * dt * 1.3; g.rotation.y = Math.atan2(dx, dz); }
    g.position.set(h.x, d >= 0.1 ? Math.abs(Math.sin(t * 9)) * 0.1 : 0, h.z);
    const otro = t > h.libre && P.monos.find(o => o !== h && !o.con && t > o.libre && Math.hypot(o.x - h.x, o.z - h.z) < 1.3);
    if (otro) { const tipo = Math.random() < 0.7 ? 'juego' : 'pleito'; Object.assign(h, { con: otro, tipo, lider: true, fin: t + 3 }); Object.assign(otro, { con: h, tipo, lider: false, fin: t + 3 }); }
  }
}
function jugarCon(h) {
  if (Date.now() - (h.e.jugoParque || 0) < 600000) return contar_aviso(`${nombreDe(h.e)} está cansado de jugar. Al rato.`);
  h.e.jugoParque = Date.now(); Juego.jugaron([Juego.s, h.e].filter(e => !e.muerta));
  h.m.grupo.position.y = 0.5; explotar(h.x, 1.4, h.z, ['#ff5d8f', '#ffd93d', '#ffffff'], 16, 2.5); sonar('jugar'); contar_aviso(`Jugaron un rato. ¡Más ánimo!`);
}
function retarEnParque(h) {
  Juego.avanzar();
  if (!Juego.puedePelear(Juego.s) || !Juego.puedePelear(h.e)) return contar_aviso('Alguno no tiene energía para pelear.');
  const mio = Juego.s, volver = pausarPueblo();
  empezarLucha(mio, h.e); lucha_despues = volver;
}

// --- Qué hay cerca y los botones ---
function opcionesCerca() {
  const P = pueblo, a = (x, z, r) => Math.hypot(P.x - x, P.z - z) < r;
  if (P.enMar) return Mar.cerca(P);
  if (P.visita) { // de visita se mira, no se toca
    if (P.x > 25) return { texto: 'El mar', l: [['Bucear', Mar.bucear]] };
    if (P.dentro) return { texto: 'Su casa', l: a(0, 3.2, 0.9) ? [['Salir de casa', () => entrarCasa(false)]] : [] };
    if (a(...PUERTA_CASA, 1)) return { texto: 'Su casa', l: [['Entrar', () => entrarCasa(true)]] };
    return { texto: 'El pueblo de tu amigo', l: [] };
  }
  if (P.dentro) {
    const i = (bolsa.casa || []).findIndex(p => a(p.x, p.z, 0.8));
    const l = [];
    if (a(0, 3.2, 0.9)) l.push(['Salir de casa', () => entrarCasa(false)]);
    if (i >= 0) {
      const id = bolsa.casa[i].id;
      if ((id === 'cama' || id === 'concha') && !Juego.s.muerta) l.push(['Dormir', () => { salirPueblo(); Juego.hacer('dormir'); lcd(); }]);
      l.push([`Guardar ${nombreMueble(id)}`, () => { bolsa.casa = bolsa.casa.filter((_, k) => k !== i); bolsa.muebles = { ...bolsa.muebles, [id]: (bolsa.muebles?.[id] || 0) + 1 }; guardarBolsa(); pintarMuebles(); }]);
    }
    return { texto: 'Tu casa', l: l.slice(0, 2) };
  }
  const finca = cercaFinca(P, a);
  if (finca) return finca;
  if (a(...PUERTA_CASA, 1)) return { texto: 'Tu casa', l: [['Entrar', () => entrarCasa(true)]] };
  if (a(...PUERTA_TIENDA, 1.2)) return { texto: 'La tienda', l: [['Comprar', abrirTienda], ['Vender', abrirVenta]] };
  if (a(9, 5.6, 1.6)) return { texto: 'La arena', l: [['Torneo', abrirArena]] };
  const w = P.salvajes.find(w => a(w.x, w.z, 1.4));
  if (w) return { texto: `¡Un ${w.m.nombre} salvaje!`, l: [['Retar', () => retarSalvaje(w)]] };
  for (const [z, x1, z1] of [['bosque', -2, -11.3], ['playa', 13.6, 2]]) if (!abierta_zona(z) && a(x1, z1, 1.6))
    return { texto: `${z === 'bosque' ? 'El bosque' : 'La playa'} se abre con ${ZONAS[z]} victorias en la arena.`, l: [] };
  if (P.z < -12.4) return { texto: 'El bosque', l: [] };
  if (P.x > 14.6) return { texto: 'La playa', l: [] };
  const v = P.vecinos.find(v => a(v.x, v.z, 1.3));
  if (v) return { texto: v.nombre, l: [['Hablar', () => hablar(v)]] };
  const h = P.monos.find(h => a(h.x, h.z, 1.3));
  if (h) return { texto: nombreDe(h.e), l: [['Jugar', () => jugarCon(h)], ['Pelear', () => retarEnParque(h)]] };
  const enParque = P.x > PARQUE[0] && P.x < PARQUE[2] && P.z > PARQUE[1] && P.z < PARQUE[3];
  return { texto: enParque ? (P.monos.length ? 'El parque' : 'El parque está solo: te faltan más Monos.') : a(6, 0, 4) ? 'La plaza' : 'El pueblo', l: [] };
}
function entrarCasa(si) {
  const P = pueblo;
  if (P.pesca) recogerCana();
  P.dentro = si; P.g.visible = !si; P.interior.visible = si;
  const lado = P.visita ? 0.7 : 0; // la visita entra a un ladito, para no encimarse
  [P.x, P.z] = si ? [lado, 2.2] : [PUERTA_CASA[0] + lado, PUERTA_CASA[1] + 0.9];
  $('lcd').classList.toggle('adentro', si);
  limpiarEfectos(); sonar('mimo');
}

function cuadroPueblo() {
  const P = pueblo, ahora = performance.now(), dt = Math.min(0.05, (ahora - P.antes) / 1000); P.antes = ahora;
  let dx = palanca.x || (teclas.ArrowRight ? 1 : teclas.ArrowLeft ? -1 : 0), dz = palanca.y || (teclas.ArrowDown ? 1 : teclas.ArrowUp ? -1 : 0);
  if (!menu.hidden) dx = dz = 0;
  const anda = dx || dz, g = P.m.grupo;
  if (P.enMar) return cuadroEnMar(P, dx, dz, dt);
  if (anda) {
    const l = Math.hypot(dx, dz), v = (esVolador(Juego.s) ? 4.6 : 3.6) * dt / l;
    const enPueblo = (x, z) => x > -14 && x < 14.2 && z > -12 && z < 11.5;
    const enZona = (x, z) => enPueblo(x, z) || abierta_zona('bosque') && (Math.abs(x + 2) < 1 && z > -13 && z <= -12 || Math.abs(x) < 14 && z <= -12.8 && z > -26.5)
      || abierta_zona('playa') && (Math.abs(z - 2) < 1 && x >= 14.2 && x < 15.2 || x >= 15.2 && x < 26.5 && Math.abs(z) < 12);
    const libre = (x, z) => P.dentro ? Math.abs(x) < 3.8 && z > -3.1 && z < 3.4 : enZona(x, z) && !P.muros.some(m => x > m[0] - 0.3 && x < m[2] + 0.3 && z > m[1] - 0.3 && z < m[3] + 0.3);
    if (libre(P.x + dx * v, P.z)) P.x += dx * v;
    if (libre(P.x, P.z + dz * v)) P.z += dz * v;
    g.rotation.y = Math.atan2(dx, dz);
  }
  const vuela = Juego.s.muerta ? 0.3 + Math.sin(t * 3) * 0.1 : 0;
  const aletea = esVolador(Juego.s);
  g.position.set(P.x, vuela + (aletea ? 0.5 + Math.sin(t * 4) * 0.08 : anda ? Math.abs(Math.sin(t * 12)) * 0.16 : Math.sin(t * 2.5) * 0.02), P.z);
  if (aletea) P.m.alas?.forEach(x => x.g.rotation.y = x.sx * (0.5 + Math.sin(t * (anda ? 22 : 13)) * 0.65));
  P.m.patas?.forEach(f => f.o.position.y = f.y + (anda ? Math.max(0, Math.sin(t * 12 + (f.ph > 0 ? 0 : Math.PI))) * 0.13 : 0));

  const f = !P.visita && bolsa.favor?.f === hoy() ? bolsa.favor : null;
  P.cosa.visible = !!f && f.tipo === 'buscar' && !f.tiene;
  if (P.cosa.visible) {
    P.cosa.position.set(f.x, 0.45 + Math.sin(t * 4) * 0.12, f.z); P.cosa.rotation.y = t * 2;
    if (!P.dentro && Math.hypot(P.x - f.x, P.z - f.z) < 0.7) { f.tiene = true; guardarBolsa(); sonar('nace'); contar_aviso(`¡Hallaste ${COSAS[f.cosa][1]}! Llévasela.`); }
  }
  for (const v of P.vecinos) {
    v.marca.visible = P.visita ? false : f ? v.id === (f.tipo === 'llevar' ? f.a : f.de) : !hechosHoy().includes(v.id);
    v.marca.rotation.y = t * 3; v.marca.position.y = 1.9 + Math.sin(t * 3) * 0.1;
    v.m.grupo.position.y = Math.abs(Math.sin(t * 2 + v.x)) * 0.05;
    v.m.grupo.rotation.y = Math.hypot(P.x - v.x, P.z - v.z) < 3 ? Math.atan2(P.x - v.x, P.z - v.z) : Math.sin(t * 0.5 + v.x) * 0.5;
  }
  pasearMonos(dt);
  if (!P.dentro && !P.visita) recoger();
  cuadroFinca(P, anda);
  for (const w of P.salvajes) { if (esVolador(w.datos)) w.m.alas.forEach(x => x.g.rotation.y = x.sx * (0.5 + Math.sin(t * 14) * 0.65)); w.m.grupo.position.y = (w.datos.muerta ? 0.35 : esVolador(w.datos) ? 0.4 : 0) + Math.abs(Math.sin(t * 3 + w.x)) * 0.12; w.m.grupo.rotation.y = Math.hypot(P.x - w.x, P.z - w.z) < 4 ? Math.atan2(P.x - w.x, P.z - w.z) : Math.sin(t * 0.6 + w.z); }
  if (P.dentro) { camara.position.set(P.x * 0.3, 7, 8.2); camara.lookAt(P.x * 0.3, 0, 0); }
  else { camara.position.set(P.x, 5.2, P.z + 6.2); camara.lookAt(P.x, 0.5, P.z - 0.4); }
  moverChispas(dt);
  botonesPueblo(P);
}
function cuadroEnMar(P, dx, dz, dt) {
  Mar.cuadro(P, dx, dz, dt); moverChispas(dt); botonesPueblo(P);
}
function botonesPueblo(P) {
  let cerca = opcionesCerca();
  if (!cerca.l.length) cerca = window.amigoCerca?.(P) || cerca;
  [$('pa'), $('pb')].forEach((b, i) => { const o = cerca.l[i]; b.hidden = !o || !menu.hidden; if (o) { if (b.textContent !== o[0]) b.textContent = o[0]; b.accion = o[1]; } });
  $('pm').hidden = !P.dentro || !!P.visita || !menu.hidden;
  $('info').textContent = t < P.hasta ? P.aviso : cerca.texto;
}

$('pueblobtn').onclick = empezarPueblo;
for (const id of ['pa', 'pb']) $(id).onclick = () => $(id).accion?.();
$('pm').onclick = abrirMuebles;
$('ps').onclick = salirPueblo;
