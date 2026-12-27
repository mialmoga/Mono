// «Mis cosas»: todo lo que tienes en un lugar, y los premios que no se compran
// [clase, id, cómo se gana, avance, meta]
const LOGROS = [['acc', 'paja', 'Cosecha 10 veces', () => bolsa.total?.cosechar || 0, 10], ['acc', 'pescador', 'Pesca 15 peces', () => bolsa.total?.pescar || 0, 15],
  ['acc', 'catrina', 'Deja 5 flores en el panteón', () => bolsa.total?.flor || 0, 5], ['mueble', 'calabazon', 'Cosecha 5 veces', () => bolsa.total?.cosechar || 0, 5],
  ['mueble', 'trofeopez', 'Pesca 5 peces', () => bolsa.total?.pescar || 0, 5], ['mueble', 'veladoras', 'Deja 3 flores en el panteón', () => bolsa.total?.flor || 0, 3],
  ['mueble', 'copa', 'Gana todo el torneo', () => bolsa.torneo || 0, 6],
  ['mueble', 'acuario', 'Junta los 8 peces del mar', () => Object.keys(bolsa.acuario || {}).length, 8]];
const logro = (clase, id) => LOGROS.find(l => l[0] === clase && l[1] === id);

// Entrega una sola vez cada premio cumplido
function revisarPremios() {
  for (const [clase, id, , avance, meta] of LOGROS) {
    const k = `${clase}:${id}`;
    if (bolsa.premios?.includes(k) || avance() < meta) continue;
    bolsa.premios = [...(bolsa.premios || []), k];
    if (clase === 'acc') { if (!bolsa.comprados.includes(id)) bolsa.comprados.push(id); }
    else bolsa.muebles = { ...bolsa.muebles, [id]: (bolsa.muebles?.[id] || 0) + 1 };
    guardarBolsa(); brindis(`¡Premio! ${clase === 'acc' ? ARTICULOS.find(a => a[0] === id)[1] : nombreMueble(id)}`);
  }
}
window.revisarPremios = revisarPremios;

// Foto chica de un objeto suelto (muebles, comida)
function miniatura(objeto) {
  const otra = new THREE.Scene(), a = new THREE.AmbientLight(0xffffff, 0.38 * Math.PI), b = new THREE.DirectionalLight(0xffffff, 0.7 * Math.PI); b.position.set(2.5, 5, 4);
  acomodarPiezas(objeto);
  const caja = new THREE.Box3().setFromObject(objeto), centro = caja.getCenter(new THREE.Vector3()), r = caja.getSize(new THREE.Vector3()).length() / 2 || 1;
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50), d = r / Math.sin(Math.PI / 12) * 0.95;
  cam.position.set(centro.x + d * 0.35, centro.y + d * 0.35, centro.z + d * 0.87); cam.lookAt(centro);
  otra.add(a, b, objeto); render.render(otra, cam);
  const lienzo = document.createElement('canvas'); lienzo.width = lienzo.height = 80;
  lienzo.getContext('2d').drawImage(render.domElement, 0, 0, 80, 80); soltar(objeto);
  return lienzo;
}
const enCasa = id => (bolsa.casa || []).filter(p => p.id === id).length;

function ficha(foto, nombre, detalle, falta, alTocar) {
  const b = document.createElement('button'); b.className = 'articulo' + (falta ? ' falta' : '');
  b.append(foto, Object.assign(document.createElement('span'), { textContent: falta ? '???' : nombre }), Object.assign(document.createElement('small'), { textContent: detalle }));
  if (alTocar) b.onclick = alTocar; else b.disabled = true;
  return b;
}
function pista(clase, id, precio, pide) {
  const l = logro(clase, id);
  if (l) return `${l[2]} (${Math.min(l[4], l[3]())}/${l[4]})`;
  if (id === 'santa') return 'Regalo de Navidad';
  const fiesta = window.FIESTAS_REGALO?.[id];
  if (fiesta) return fiesta;
  if (id === 'laurel') return 'Gana todo el torneo';
  return pide ? `Tienda $${precio}, ${pide} cromos` : `Tienda $${precio}`;
}
function pintarCosas() {
  revisarPremios();
  const s = Juego.s, puede = s.nacida && !s.muerta;
  const rejilla = hijos => { const d = Object.assign(document.createElement('div'), { className: 'cromos' }); d.append(...hijos); return d; };
  const titulo = texto => Object.assign(document.createElement('p'), { textContent: texto, className: 'titulo' });
  const modelo = puede ? s : { semilla: 1234567, tipo: null };
  const accs = ARTICULOS.map(([id, nombre, precio, pide]) => {
    const tiene = bolsa.comprados.includes(id);
    return ficha(retrato({ semilla: modelo.semilla, tipo: modelo.tipo, genes: modelo.genes, forma: null, acc: id }), nombre,
      tiene ? [Desgaste.gastado(id) ? '' : s.acc === id ? 'Puesto' : 'Poner', Desgaste.dice(id)].filter(Boolean).join(', ') : pista('acc', id, precio, pide), !tiene,
      tiene && puede ? () => { if (Ridiculo.no(s) || !Desgaste.arreglar(id)) return; s.acc = s.acc === id ? null : id; sonar('mimo'); Juego.guardar(); armar(); pintarCosas(); lcd(); } : null);
  });
  const muebles = MUEBLES.map(([id, nombre, precio]) => {
    const guardados = bolsa.muebles?.[id] || 0, puestos = enCasa(id), tiene = guardados + puestos > 0;
    return ficha(miniatura(mueble(id)), nombre, tiene ? [puestos && `en casa ${puestos}`, guardados && `guardado ${guardados}`].filter(Boolean).join(', ') : pista('mueble', id, precio), !tiene);
  });
  const fondos = FONDOS.map(([id, nombre, precio, color]) => {
    const tiene = !precio || bolsa.fondos?.includes(id), muestra = Escenario.mini(id);
    return ficha(muestra, nombre, tiene ? (bolsa.fondo || 'pradera') === id ? 'Puesto' : 'Poner' : `Tienda $${precio}`, !tiene,
      tiene ? () => { bolsa.fondo = id; guardarBolsa(); ponerFondo(); pintarCosas(); lcd(); } : null);
  });
  const renglon = texto => Object.assign(document.createElement('p'), { textContent: texto });
  const poderes = PODERES.map(([id, nombre]) => `${nombre} ${tengo(id)}`).join(', ');
  const comida = [...CULTIVOS, ...PECES].filter(x => cuantos(x[0])).map(x => `${x[1]} ${cuantos(x[0])}`).join(', ');
  const mios = ARTICULOS.filter(a => bolsa.comprados.includes(a[0])).length, casa = MUEBLES.filter(m => (bolsa.muebles?.[m[0]] || 0) + enCasa(m[0]) > 0).length;
  $('cosas').replaceChildren(
    renglon(`Monedas: ${bolsa.monedas}. Medallas: ${bolsa.medallas?.length || 0} de ${MEDALLAS.length}.`),
    renglon(`Cupones: ${bolsa.cupones || 0}. Se canjean en Avioncitos, 10 por moneda.`),
    titulo(`Accesorios ${mios} de ${ARTICULOS.length}`), rejilla(accs),
    titulo(`Muebles ${casa} de ${MUEBLES.length}`), rejilla(muebles),
    titulo('Fondos'), rejilla(fondos),
    titulo('Tapices'), rejilla(Tapices.LISTA.map(([id, nombre, precio]) => ficha(Tapices.mini(id), nombre, Tapices.tiene(id) ? Tapices.puesto() === id ? 'Puesto' : 'Poner' : `Tienda $${precio}`, !Tapices.tiene(id), Tapices.tiene(id) ? () => { Tapices.poner(id); pintarCosas(); lcd(); } : null))),
    titulo(`Peces del mar ${Object.keys(bolsa.acuario || {}).length} de 8`), rejilla(window.Mar?.coleccion(ficha) || []),
    titulo('Poderes'), renglon(poderes),
    titulo('Combo Taquero'), renglon(`Tacos: ${cuantos('tacopastor')} de 3. MoNo-Colas: ${cuantos('monocola')} de 3. Dale los dos con menos de 10 minutos de diferencia.`),
    titulo('Cosecha y pesca'), renglon(comida || 'Vacía por ahora.'));
}
$('vercosas').onclick = () => {
  $('cria').hidden = $('album').hidden = $('tienda').hidden = true;
  $('cosas').hidden = !$('cosas').hidden;
  if (!$('cosas').hidden) { pintarCosas(); $('cosas').scrollIntoView(); }
};
for (const b of [...document.querySelectorAll('nav button'), $('criar'), $('veralbum'), $('vertienda')]) b.addEventListener('click', () => $('cosas').hidden = true);
revisarPremios();
