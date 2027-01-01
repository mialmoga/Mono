// La manzana abre la despensa: comidas y golosinas, cada una con su efecto
// [id, nombre, precio, comida, energía, ánimo, limpieza, cuánto empalaga]
const COMIDAS = [['onigiri', 'Onigiri', 0, 25, 0, 0, 0, 0], ['manzana', 'Manzana', 0, 15, 4, 2, 0, 0], ['sopa', 'Sopa', 3, 25, 12, 0, 0, 0], ['pizza', 'Pizza', 5, 40, 0, 10, -8, 0],
  ['dulce', 'Dulce', 0, 4, 10, 6, 0, 1], ['galleta', 'Galleta', 2, 12, 6, 6, 0, 1], ['helado', 'Helado', 4, 6, 4, 18, -4, 1], ['pastel', 'Pastel', 8, 18, 10, 28, -6, 2]];

function platillo(id) {
  const g = new THREE.Group(), p = (geo, c, x, y, z) => poner(g, geo, c, x, y, z);
  const bola = (r, c, x, y, z) => p(new THREE.IcosahedronGeometry(r, 1), c, x, y, z), cil = (a, b, h, c, y, n = 10) => p(new THREE.CylinderGeometry(a, b, h, n), c, 0, y, 0);
  if (id === 'onigiri') { p(new THREE.ConeGeometry(0.32, 0.36, 3), '#f2f2e6', 0, 0, 0); p(new THREE.BoxGeometry(0.22, 0.12, 0.05), '#2e4a2a', 0, -0.1, 0.16); }
  if (id === 'manzana') { bola(0.24, '#e8432e', 0, 0, 0); p(new THREE.ConeGeometry(0.07, 0.16, 5), '#3f9b45', 0.05, 0.27, 0); }
  if (id === 'sopa') { cil(0.3, 0.18, 0.2, '#3d7bff', -0.05); cil(0.26, 0.26, 0.04, '#ffb52b', 0.06); bola(0.06, '#62bf5a', 0.08, 0.1, 0.05); }
  if (id === 'pizza') { p(new THREE.CylinderGeometry(0.34, 0.34, 0.08, 3), '#ffd76b', 0, 0, 0).rotation.x = Math.PI / 2; for (const [x, y] of [[0, 0.08], [-0.09, -0.07], [0.1, -0.08]]) bola(0.055, '#e8432e', x, y, 0.06); }
  if (id === 'dulce') { bola(0.2, '#ff4d8d', 0, 0, 0); for (const x of [-1, 1]) p(new THREE.ConeGeometry(0.13, 0.2, 5), '#ffe03d', x * 0.26, 0, 0).rotation.z = x * Math.PI / 2; }
  if (id === 'galleta') { p(new THREE.CylinderGeometry(0.28, 0.28, 0.1, 9), '#d69a52', 0, 0, 0).rotation.x = Math.PI / 2; for (const [x, y] of [[0.1, 0.08], [-0.11, 0.04], [0, -0.12]]) bola(0.045, '#5a3420', x, y, 0.07); }
  if (id === 'helado') { p(new THREE.ConeGeometry(0.17, 0.4, 7), '#d69a52', 0, -0.2, 0).rotation.x = Math.PI; bola(0.2, '#ff9bd2', 0, 0.1, 0); bola(0.14, '#fff0a8', 0, 0.33, 0); }
  if (id === 'pastel') { cil(0.3, 0.3, 0.22, '#f6d6c4', -0.06); cil(0.31, 0.31, 0.07, '#ff6f9f', 0.08); cil(0.025, 0.025, 0.16, '#7ad1ff', 0.2, 6); bola(0.05, '#ffe03d', 0, 0.32, 0); }
  return g;
}

const despensa = Object.assign(document.createElement('div'), { id: 'comidas', hidden: true });
$('lcd').append(despensa);
const favorita = s => Vilano.es(s) ? 'dulce' : Tardi.es(s) ? Gotita.favorita(s) : COMIDAS[(s.semilla >>> 5) % COMIDAS.length][0];
function pintarDespensa() {
  despensa.replaceChildren(...(Tardi.es(Juego.s) ? Gotita.ALGAS : [...COMIDAS, ...window.despensaExtra?.() || []]).map(f => {
    const b = document.createElement('button'); b.className = f[7] ? 'golosina' : f[8] ? 'mio' : '';
    b.append(Object.assign(document.createElement('span'), { textContent: f[1] }), Object.assign(document.createElement('small'), { textContent: f[8] ? `x${cuantos(f[0])}` : f[2] ? `$${f[2]}` : 'gratis' }));
    b.onclick = () => servir(f);
    return b;
  }));
}
function servir(f) {
  despensa.hidden = true;
  const [id, nombre, precio] = f;
  if (bolsa.monedas < precio) { decir(`Te faltan ${precio - bolsa.monedas} monedas para ${nombre.toLowerCase()}.`); sonar('no'); return lcd(); }
  const encanta = favorita(Juego.s) === id, no = Juego.alimentar(f, encanta);
  if (no) { decir(no); sonar('no'); return lcd(); }
  if (precio) { bolsa.monedas -= precio; guardarBolsa(); }
  if (f[8]) darCosa(id, -1);
  comidaNueva.clear(); comidaNueva.add(id.startsWith('alga') ? Gotita.platillo(id) : window.platilloExtra?.(id) || platillo(id));
  accion = { id: 'comer', t0: t }; sonar('comer'); corazones(encanta ? 6 : 2);
  const s = Juego.s;
  if (s.enfermo && f[7]) decir('¡Demasiados dulces! Se enfermó.');
  else if (f[7] && s.dulces > 2) decir('Ya van muchos dulces. Cuidado con la panza.');
  else if (encanta) decir(`¡${nombre} es su comida favorita!`);
  window.Combo?.toma(id);
  lcd();
}
for (const b of document.querySelectorAll('nav button')) b.addEventListener('click', () => despensa.hidden = true);
$('acciones').addEventListener('click', e => { if (!e.target.closest('[data-comer]')) despensa.hidden = true; });
