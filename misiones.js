// Misiones del día y medallas. Los demás archivos avisan con evento('nombre')
const DIARIAS = [['comer', 'Dale de comer 3 veces', 3, 8], ['banar', 'Báñalo', 1, 6], ['mimo', 'Hazle 10 mimos', 10, 8], ['jugar', 'Juega con él 2 veces', 2, 8],
  ['dulce', 'Regálale 2 dulces', 2, 6], ['lluvia', 'Juega a la lluvia', 1, 10], ['explorar', 'Sal a explorar', 1, 10], ['practicar', 'Practica su mente 3 veces', 3, 12],
  ['entrenar', 'Entrénalo 2 veces', 2, 10], ['ganar', 'Gana una competencia', 1, 15], ['favor', 'Haz un favor a un vecino', 1, 12], ['volar', 'Vuela en avioncito', 1, 10]]; // [evento, texto, veces, monedas]
const MEDALLAS = [['huevo', 'Primer nacimiento', 1, 20], ['comer', 'Cocinero', 50, 30], ['banar', 'Muy limpio', 20, 30], ['mimo', 'Apapachador', 200, 30],
  ['dulce', 'Goloso', 25, 20], ['explorar', 'Explorador', 15, 40], ['practicar', 'Cerebrito', 40, 50], ['ganar', 'Campeón', 10, 50], ['ganar', 'Leyenda', 50, 150],
  ['cria', 'Criador', 3, 50], ['cromos', 'Coleccionista', 15, 60], ['favor', 'Buen vecino', 15, 60], ['torneo', 'Campeón del pueblo', 6, 100],
  ['cosechar', 'Granjero', 20, 40], ['pescar', 'Pescador', 30, 40], ['flor', 'Buen recuerdo', 7, 30], ['volar', 'Aviador', 20, 40]];
const hoy = () => new Date().toLocaleDateString('sv'); // AAAA-MM-DD local

// Las 3 de hoy salen de la fecha: no cambian aunque cierres el juego
function delDia() {
  let h = [...hoy()].reduce((a, x) => (a * 31 + x.charCodeAt(0)) >>> 0, 7);
  const l = [...DIARIAS];
  return [0, 1, 2].map(() => { h = (Math.imul(h, 1103515245) + 12345) >>> 0; return l.splice((h >>> 8) % l.length, 1)[0]; });
}
function diaActual() {
  if (bolsa.dia?.f !== hoy()) bolsa.dia = { f: hoy(), prog: {}, hechas: [] };
  return bolsa.dia;
}
function brindis(texto) {
  const d = Object.assign(document.createElement('div'), { className: 'brindis', textContent: texto });
  $('lcd').append(d); setTimeout(() => d.remove(), 2800);
}
const llevas = k => k === 'cromos' ? Object.keys(album).length : bolsa.total?.[k] || 0;
function revisarMedallas() {
  for (const [k, nombre, meta, premio] of MEDALLAS) {
    if (bolsa.medallas?.includes(nombre) || llevas(k) < meta) continue;
    bolsa.medallas = [...(bolsa.medallas || []), nombre]; bolsa.monedas += premio;
    brindis(`Medalla: ${nombre} +${premio}`); SONIDOS.gana();
  }
}
function evento(k) {
  const d = diaActual();
  bolsa.total = { ...bolsa.total, [k]: (bolsa.total?.[k] || 0) + 1 };
  d.prog[k] = (d.prog[k] || 0) + 1;
  for (const [ev, texto, meta, premio] of delDia()) {
    if (ev !== k || d.hechas.includes(ev) || d.prog[ev] < meta) continue;
    d.hechas.push(ev); bolsa.monedas += premio; brindis(`Misión cumplida +${premio}`); sonar('nace');
  }
  revisarMedallas(); guardarBolsa(); pintarMisiones(); window.revisarPremios?.();
  if (k === 'ganar') window.festejar?.();
}
function pintarMisiones() {
  const d = diaActual(), p = (texto, clase) => Object.assign(document.createElement('p'), { textContent: texto, className: clase || '' });
  $('misiones').replaceChildren(p('Misiones de hoy', 'titulo'),
    ...delDia().map(([ev, texto, meta, premio]) => p(d.hechas.includes(ev) ? `★ ${texto}: hecha` : `${texto} (${Math.min(meta, d.prog[ev] || 0)}/${meta}) $${premio}`)),
    p(`Medallas ${bolsa.medallas?.length || 0} de ${MEDALLAS.length}`, 'titulo'),
    ...MEDALLAS.map(([k, nombre, meta]) => bolsa.medallas?.includes(nombre) ? p(`★ ${nombre}`) : p(`${nombre}: ${Math.min(meta, llevas(k))}/${meta}`, 'falta')));
}
document.querySelector('nav [data-ir=cuidar]').addEventListener('click', pintarMisiones);
pintarMisiones();
