// Crianza y álbum de descubrimientos
const FORMAS = { peludo: 'Animalito', gota: 'Gotita', dino: 'Dragoncito', blob: 'Blob', tall: 'Alto', wide: 'Ancho', pear: 'Pera', gem: 'Gema', cube: 'Cubo' };
const RAROS = { dorado: 'Dorado', sombra: 'Sombra', brillante: 'Brillante' };
const CLAVE_ALBUM = 'mono-album';
let album = {};
try { album = JSON.parse(localStorage.getItem(CLAVE_ALBUM)) || {}; } catch {}

// Anota lo nuevo que haya en la guardería
function descubrir() {
  let cambio = false;
  for (const e of Juego.todas) {
    if (!e.nacida) continue;
    const g = Criaturas.genesDe(e.semilla, e.tipo, e.genes);
    for (const k of ['f:' + g.forma, g.raro && 'r:' + g.raro, e.forma && 'e:' + e.forma]) {
      if (!k || album[k]) continue;
      album[k] = { semilla: e.semilla, tipo: e.tipo, genes: e.genes, forma: e.forma }; cambio = true;
    }
  }
  if (cambio) try { localStorage.setItem(CLAVE_ALBUM, JSON.stringify(album)); } catch {}
}

function retrato(d) {
  const lienzo = document.createElement('canvas'); lienzo.width = lienzo.height = 80;
  const m = Criaturas.crear(d.semilla, d.tipo, d.genes), otra = new THREE.Scene();
  vestir(m, { ...d, edad: 100 });
  const a = new THREE.AmbientLight(0xffffff, 0.38), b = new THREE.DirectionalLight(0xffffff, 0.7); b.position.set(2.5, 5, 4);
  otra.add(a, b, m.grupo);
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50); cam.position.set(0, 1.6, 4.8); cam.lookAt(0, 0.95, 0);
  render.render(otra, cam); lienzo.getContext('2d').drawImage(render.domElement, 0, 0, 80, 80); soltar(m.grupo);
  return lienzo;
}

function pintarAlbum() {
  const todo = [...Object.entries(FORMAS).map(([k, v]) => ['f:' + k, v]), ...Object.entries(RAROS).map(([k, v]) => ['r:' + k, v]),
    ...EVOLUCIONES.map(x => ['e:' + x.id, x.nombre])];
  const cuenta = document.createElement('p'); cuenta.textContent = `Descubiertos ${todo.filter(([k]) => album[k]).length} de ${todo.length}`;
  const rejilla = document.createElement('div'); rejilla.className = 'cromos';
  for (const [k, nombre] of todo) {
    const c = document.createElement('figure'), pie = document.createElement('figcaption');
    pie.textContent = album[k] ? nombre : '???';
    if (album[k]) c.append(retrato(album[k])); else c.append(Object.assign(document.createElement('b'), { textContent: '?' }));
    c.append(pie); rejilla.append(c);
  }
  $('album').replaceChildren(cuenta, rejilla);
}

$('veralbum').onclick = () => {
  $('cria').hidden = $('tienda').hidden = true; $('album').hidden = !$('album').hidden;
  if (!$('album').hidden) { descubrir(); pintarAlbum(); $('album').scrollIntoView(); }
};
$('criar').onclick = () => {
  $('album').hidden = $('tienda').hidden = true;
  if (!$('cria').hidden) { $('cria').hidden = true; return; }
  Juego.avanzar();
  const listos = Juego.todas.filter(Juego.puedeCriar);
  if (Juego.todas.length >= Juego.MAX) decir(`La guardería está llena (${Juego.MAX}).`);
  else if (listos.length < 2) decir('Necesitas 2 adultos despiertos, bien cuidados y descansados.');
  else {
    for (const i of [0, 1]) { $('c' + i).replaceChildren(...listos.map(e => new Option(nombreDe(e), e.id))); $('c' + i).selectedIndex = i; }
    $('cria').hidden = false; $('cria').scrollIntoView();
    return;
  }
  sonar('no'); lcd();
};
$('criarya').onclick = () => {
  const [a, b] = [0, 1].map(i => Juego.todas.find(e => String(e.id) === $('c' + i).value));
  if (!a || a === b) { decir('Elige dos criaturas distintas.'); return lcd(); }
  const semilla = crypto.getRandomValues(new Uint32Array(1))[0];
  const genes = Criaturas.cruzar(Criaturas.genesDe(a.semilla, a.tipo, a.genes), Criaturas.genesDe(b.semilla, b.tipo, b.genes), semilla);
  if (!Juego.criar(a, b, genes, semilla, [nombreDe(a), nombreDe(b)])) { decir('Ahora no pueden criar.'); return lcd(); }
  $('cria').hidden = true; irA(null); cambiar(); sonar('nace'); corazones(6);
  decir('¡Hay un huevo nuevo! Tócalo 3 veces.'); lcd();
};
document.querySelectorAll('nav button').forEach(x => x.addEventListener('click', () => { $('cria').hidden = $('album').hidden = true; }));
descubrir(); setInterval(descubrir, 2000);
