// Temporada de Navidad: adornos del 15 de diciembre al 6 de enero y un regalo diario del 24 al 6
// Copos al azar (nada de mosaico): cada uno con su tamaño, su paso y su vaivén
{ const nieve = Object.assign(document.createElement('div'), { id: 'nieve' }), r = (a, b) => a + Math.random() * (b - a);
  for (let i = 0; i < 26; i++) {
    const copo = document.createElement('i'), lado = r(2.5, 6), baja = r(11, 20) * (6 / (lado + 2)) ** 0.3, mece = r(2.2, 4.5);
    copo.style.cssText = `left:${(i + r(0, 1)) / 26 * 100}%;width:${lado}px;height:${lado}px;opacity:${r(0.65, 1)};--v:${r(7, 22)}px;animation-duration:${baja}s,${mece}s;animation-delay:-${r(0, baja)}s,-${r(0, mece * 2)}s`;
    nieve.append(copo);
  }
  $('pantalla').append(nieve); }
const temporada = (d = new Date()) => d.getMonth() === 11 && d.getDate() >= 15 || d.getMonth() === 0 && d.getDate() <= 6;
const hayRegalo = (d = new Date()) => d.getMonth() === 11 && d.getDate() >= 24 || d.getMonth() === 0 && d.getDate() <= 6;

const arbol = new THREE.Group(); arbol.visible = false; escena.add(arbol);
poner(arbol, new THREE.CylinderGeometry(0.1, 0.12, 0.3, 6), '#8a5a2b', 0, 0.15, 0);
[[0.62, 0.55], [0.48, 0.95], [0.34, 1.3]].forEach(([r, y]) => poner(arbol, new THREE.ConeGeometry(r, 0.6, 8), '#2f8f4e', 0, y, 0));
poner(arbol, new THREE.OctahedronGeometry(0.14), '#ffe03d', 0, 1.72, 0);
const luces = Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, y = 0.4 + i * 0.12, r = 0.6 - i * 0.048;
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 4), new THREE.MeshBasicMaterial()); m.position.set(Math.sin(a) * r, y, Math.cos(a) * r); arbol.add(m); return m; });
const caja_regalo = new THREE.Group(); caja_regalo.visible = false; escena.add(caja_regalo);
poner(caja_regalo, new THREE.BoxGeometry(0.42, 0.36, 0.42), '#e8432e', 0, 0.18, 0);
poner(caja_regalo, new THREE.BoxGeometry(0.45, 0.08, 0.45), '#ffe03d', 0, 0.3, 0);
poner(caja_regalo, new THREE.BoxGeometry(0.09, 0.38, 0.45), '#ffe03d', 0, 0.19, 0);
poner(caja_regalo, new THREE.TorusGeometry(0.09, 0.035, 5, 8), '#ffe03d', 0, 0.42, 0);

const botonRegalo = Object.assign(document.createElement('button'), { id: 'regalo', textContent: '¡Abrir regalo!', hidden: true });
$('lcd').append(botonRegalo);
const pendiente_regalo = () => hayRegalo() && bolsa.regalo !== hoy() && !ocupado() && Juego.s.nacida;

function villancico() { // Jingle Bells (dominio público)
  [330, 330, 330, 0, 330, 330, 330, 0, 330, 392, 262, 294, 330].forEach((f, i) => f && nota(f, f, 0.14, i * 0.17));
}
function abrirRegalo() {
  if (!pendiente_regalo()) return;
  bolsa.regalo = hoy();
  let texto;
  if (!bolsa.comprados.includes('santa')) { // el primero siempre es el gorro
    bolsa.comprados.push('santa'); texto = 'Gorro de Santa. ¡Ya lo trae puesto!';
    if (!Juego.s.muerta) { Juego.s.acc = 'santa'; Juego.guardar(); armar(); }
  } else if (Math.random() < 0.5) {
    const p = PODERES[Math.floor(Math.random() * PODERES.length)];
    bolsa.poderes = { ...bolsa.poderes, [p[0]]: Math.min(99, tengo(p[0]) + 2) }; texto = `2 de ${p[1]}`;
  } else { const n = 20 + Math.floor(Math.random() * 31); bolsa.monedas += n; texto = `${n} monedas`; }
  guardarBolsa(); villancico(); corazones(8); brindis(`¡Feliz Navidad! ${texto}`);
}
botonRegalo.onclick = abrirRegalo;

function cuadroNavidad() {
  const si = temporada(), casa = si && !ocupado();
  $('lcd').classList.toggle('navidad', si);
  arbol.visible = casa; arbol.position.set(1.45, 0, -0.9); arbol.scale.setScalar(0.85);
  if (casa) luces.forEach((m, i) => m.material.color.set(['#ff5d8f', '#ffe03d', '#6ee7ff'][(i + Math.floor(t * 3)) % 3]));
  const regalo = casa && pendiente_regalo();
  caja_regalo.visible = regalo; botonRegalo.hidden = !regalo || !$('panel').hidden;
  if (regalo) { caja_regalo.position.set(-1.25, Math.abs(Math.sin(t * 4)) * 0.12, 0.5); caja_regalo.rotation.y = 0.4; }
}
