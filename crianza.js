// Crianza y álbum de descubrimientos
// las alas que brotaron también se heredan
const genesDePadre = e => ({ ...Criaturas.genesDe(e.semilla, e.tipo, e.genes), ...(e.brote && { alas: 'small' }), ...(e.aletas && { orejas: 'fin' }) });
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

const retratos = new Map();
function retrato(d) {
  const lienzo = document.createElement('canvas'); lienzo.width = lienzo.height = 80;
  const clave = JSON.stringify([d.semilla, d.tipo, d.genes, d.forma, d.edad, Ridiculo.trae(d), d.muerta, Espectros.nivel(d), d.rango, d.brote, d.aletas, d.clon]);
  if (retratos.has(clave)) { lienzo.getContext('2d').drawImage(retratos.get(clave), 0, 0); return lienzo; }
  const m = Criaturas.crear(d.semilla, d.tipo, d.genes), otra = new THREE.Scene();
  vestir(m, { ...d, edad: d.edad ?? 200 }); if (Ridiculo.trae(d) === 'letrero') m.grupo.rotation.y = 2.75; // que se vea el dibujo
  const a = new THREE.AmbientLight(0xffffff, 0.38 * Math.PI), b = new THREE.DirectionalLight(0xffffff, 0.7 * Math.PI); b.position.set(2.5, 5, 4);
  otra.add(a, b, m.grupo);
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50); cam.position.set(0, 1.6, 4.8); cam.lookAt(0, 0.95, 0);
  render.render(otra, cam); lienzo.getContext('2d').drawImage(render.domElement, 0, 0, 80, 80); soltar(m.grupo);
  if (retratos.size > 300) retratos.clear();
  const copia = document.createElement('canvas'); copia.width = copia.height = 80; copia.getContext('2d').drawImage(lienzo, 0, 0); retratos.set(clave, copia);
  return lienzo;
}

function pintarAlbum() {
  const todo = [...Object.entries(FORMAS).map(([k, v]) => ['f:' + k, v]), ...Object.entries(RAROS).map(([k, v]) => ['r:' + k, v]),
    ...EVOLUCIONES.map(x => ['e:' + x.id, x.nombre])];
  const cuenta = document.createElement('p'); cuenta.textContent = `Descubiertos ${todo.filter(([k]) => album[k]).length} de ${todo.length}`;
  const rejilla = document.createElement('div'); rejilla.className = 'cromos';
  for (const [k, nombre] of todo) {
    const c = document.createElement('figure'), pie = document.createElement('figcaption');
    pie.textContent = album[k] ? nombre : Secretas.PISTA[k.slice(2)] ? `??? ${Secretas.PISTA[k.slice(2)]}` : '???';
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
  const genes = Criaturas.cruzar(genesDePadre(a), genesDePadre(b), semilla);
  if (!Juego.criar(a, b, genes, semilla, [nombreDe(a), nombreDe(b)])) { decir('Ahora no pueden criar.'); return lcd(); }
  $('cria').hidden = true; irA(null); cambiar(); sonar('nace'); corazones(6);
  decir('¡Hay un huevo nuevo! Tócalo 3 veces.'); lcd();
};
document.querySelectorAll('nav button').forEach(x => x.addEventListener('click', () => { $('cria').hidden = $('album').hidden = true; }));
descubrir(); setInterval(descubrir, 2000);

// --- Criar entre dos teléfonos: cada quien se queda con un huevo gemelo ---
let ofertaCria = null, miOferta = null;
function candidato() {
  Juego.avanzar();
  const e = Juego.todas.find(x => String(x.id) === $('mia').value);
  if (Juego.todas.length >= Juego.MAX) redDice(`Tu guardería está llena (${Juego.MAX}).`);
  else if (!e || !Juego.puedeCriar(e)) redDice('Elige un adulto sano, cuidado y descansado.');
  else return JSON.parse(JSON.stringify(e));
}
function nacerJuntos(mio, otro, primero, semilla) {
  const par = primero ? [mio, otro] : [otro, mio];
  const genes = Criaturas.cruzar(...par.map(genesDePadre), semilla);
  const real = Juego.todas.find(e => e.id === mio.id);
  // el orden de los padres es el mismo en ambos teléfonos
  if (!real || !Juego.puedeCriar(real) || Juego.todas.length >= Juego.MAX) return redDice('Tu Mono ya no puede criar.');
  const a = primero ? real : otro, b = primero ? otro : real;
  const ok = primero ? Juego.criar(a, b, genes, semilla, par.map(nombreDe), true) : Juego.criar(real, otro, genes, semilla, par.map(nombreDe), true);
  if (!ok) return redDice('No se pudo criar.');
  if (!primero) { const h = Juego.todas[Juego.activa]; h.tipo = par[(semilla >>> 2) % 2].tipo; h.perso = semilla % 10 < 8 ? Juego.perso(par[(semilla >>> 4) % 2]) : h.perso; Juego.guardar(); }
  $('red').hidden = true; irA(null); cambiar(); sonar('nace'); corazones(6); decir('¡Huevo nuevo de los dos! Tócalo 3 veces.'); lcd();
}
$('criarred').onclick = () => {
  miOferta = candidato();
  if (miOferta) { Red.enviar({ t: 'cria', criatura: miOferta }); redDice('Propuesta enviada…'); }
};
$('criarok').onclick = () => {
  const mio = candidato();
  if (!mio || !ofertaCria || pelea || partida) return;
  const semilla = crypto.getRandomValues(new Uint32Array(1))[0], otro = ofertaCria;
  ofertaCria = null; $('criarok').hidden = true;
  Red.enviar({ t: 'criaok', criatura: mio, semilla }); nacerJuntos(mio, otro, false, semilla);
};
function mensajeCria(m) {
  const [otro] = Juego.leer(JSON.stringify({ app: 'mono', v: 1, criaturas: [m.criatura] }));
  if (m.t === 'cria') {
    ofertaCria = otro; irA('pelear'); $('red').hidden = false; $('criarok').hidden = false;
    redDice('Te proponen criar juntos. Elige tu Mono y acepta.');
  } else if (miOferta && Number.isInteger(m.semilla)) { nacerJuntos(miOferta, otro, true, m.semilla >>> 0); miOferta = null; }
}
