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

const hayPinata = (d = new Date()) => d.getMonth() === 11 && d.getDate() >= 16 && d.getDate() <= 23; // las posadas
const esReyes = (d = new Date()) => d.getMonth() === 0 && d.getDate() >= 5;
const arbol = new THREE.Group(); arbol.visible = false; escena.add(arbol);
const caja_regalo = new THREE.Group(); caja_regalo.visible = false; escena.add(caja_regalo);
const pinata = new THREE.Group(); pinata.visible = false; escena.add(pinata); // los tres se arman en fiestas.js

const botonRegalo = Object.assign(document.createElement('button'), { id: 'regalo', textContent: '¡Abrir regalo!', hidden: true });
$('abajo').append(botonRegalo);
const pendiente_regalo = () => (hayRegalo() || hayPinata()) && bolsa.regalo !== hoy() && !ocupado() && Juego.s.nacida;

function villancico() { // Jingle Bells (dominio público)
  [330, 330, 330, 0, 330, 330, 330, 0, 330, 392, 262, 294, 330].forEach((f, i) => f && nota(f, f, 0.14, i * 0.17));
}
let palos = 0;
function abrirRegalo() {
  if (!pendiente_regalo()) return;
  if (hayPinata()) { // tres palazos y se rompe
    pinata.userData.pega = t; const [x, y] = [pinata.position.x, pinata.position.y + 0.9], C = ['#ff4d8d', '#ffd23f', '#3fc1c9', '#8d3bd0', '#5fd068', '#ff8a2b'];
    nota(200, 70, 0.14); explotar(x, y, 0.4, C, palos < 2 ? 12 : 46, palos < 2 ? 2.6 : 4.4); hacerGesto(palos < 2 ? 'saludar' : 'festejo');
    if (++palos < 3) return brindis(['¡Dale, dale, dale!', '¡No pierdas el tino!'][palos - 1]);
    palos = 0; for (let k = 0; k < 5; k++) setTimeout(() => explotar(x + (Math.random() - 0.5) * 0.6, y, 0.5, C, 12, 2.2), k * 130); destello();
  }
  bolsa.regalo = hoy();
  let texto;
  if (!hayPinata() && !bolsa.comprados.includes('santa')) { // el primero siempre es el gorro
    bolsa.comprados.push('santa'); texto = 'Gorro de Santa. ¡Ya lo trae puesto!';
    if (!Juego.s.muerta) { Juego.s.acc = 'santa'; Juego.guardar(); armar(); }
  } else if (Math.random() < 0.5) {
    const p = PODERES[Math.floor(Math.random() * PODERES.length)];
    bolsa.poderes = { ...bolsa.poderes, [p[0]]: Math.min(99, tengo(p[0]) + 2) }; texto = `2 de ${p[1]}`;
  } else { const n = 20 + Math.floor(Math.random() * 31); bolsa.monedas += n; texto = `${n} monedas`; }
  guardarBolsa(); villancico(); corazones(8); brindis(`${hayPinata() ? '¡Se rompió la piñata!' : esReyes() ? '¡Llegaron los Reyes!' : new Date().getMonth() === 0 ? '¡Feliz año nuevo!' : '¡Feliz Navidad!'} ${texto}`);
}
botonRegalo.onclick = abrirRegalo;

function cuadroNavidad() {
  const si = temporada(), casa = si && !ocupado();
  $('lcd').classList.toggle('navidad', si);
  if (casa) Fiestas.llenar('navidad', arbol); arbol.visible = casa; arbol.position.set(1.4, 0, -0.95); arbol.scale.setScalar(0.95);
  const regalo = casa && pendiente_regalo();
  const colgada = regalo && hayPinata(), envuelto = regalo && !colgada; if (colgada) Fiestas.llenar('pinata', pinata); if (envuelto) Fiestas.llenar('regalo', caja_regalo);
  pinata.visible = colgada; pinata.position.set(-1.2, 0.5, 0.1); pinata.scale.setScalar(1); botonRegalo.textContent = colgada ? '¡Pégale!' : esReyes() ? '¡Regalo de Reyes!' : '¡Abrir regalo!';
  caja_regalo.visible = envuelto; botonRegalo.hidden = !regalo || !$('panel').hidden;
  if (envuelto) { caja_regalo.position.set(-1.25, Math.abs(Math.sin(t * 4)) * 0.12, 0.5); caja_regalo.rotation.y = 0.4; }
}
