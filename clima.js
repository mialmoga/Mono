// El clima (cambia cada 4 horas, igual en todos los teléfonos) y las fiestas del año
const LLUEVE = [0.05, 0.05, 0.06, 0.09, 0.16, 0.3, 0.35, 0.32, 0.35, 0.18, 0.08, 0.06]; // probabilidad por mes
const revoltura = texto => { let h = 2166136261; for (const x of texto) h = Math.imul(h ^ x.charCodeAt(0), 16777619) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822507) >>> 0; return ((h ^ h >>> 13) >>> 0) / 4294967296; };
const mojado = d => revoltura(`${d.toLocaleDateString('sv')}-${d.getHours() >> 2}`) < LLUEVE[d.getMonth()];
function climaDe(d = new Date()) {
  const r = revoltura(`${d.toLocaleDateString('sv')}-${d.getHours() >> 2}`), p = LLUEVE[d.getMonth()];
  if (r < p) return r < p * 0.3 ? 'tormenta' : 'lluvia';
  if (d.getHours() >= 8 && d.getHours() < 20 && mojado(new Date(d - 4 * 3600000))) return 'arcoiris';
  return r < p + 0.18 ? 'nublado' : 'sol';
}
// [id, desde, hasta (mes-día), accesorio de regalo, saludo, lo que cae]
const FIESTAS = [['valentin', '02-10', '02-15', 'diadema', '¡Feliz San Valentín!', ['#ff4d8d', '#ff9bc2']],
  ['primavera', '03-20', '04-05', 'guirnalda', '¡Llegó la primavera!', ['#ff9bd2', '#fff27a', '#ffffff']],
  ['patrias', '09-13', '09-17', 'bigote', '¡Viva México!', ['#1f9d55', '#ffffff', '#e8432e']],
  ['halloween', '10-24', '10-31', 'bruja', '¡Dulce o truco!', ['#ff8a2b', '#7b4dff', '#ffd23f']],
  ['muertos', '11-01', '11-03', 'catrina', '¡Feliz Día de Muertos!', ['#ff9a1f', '#ffb52e', '#ffc93c']],
  ['anio', '12-31', '12-31', null, '', ['#ff5d8f', '#ffd93d', '#5fe3ff', '#9dff7a']], ['anio', '01-01', '01-01', null, '', ['#ff5d8f', '#ffd93d', '#5fe3ff', '#9dff7a']]];
window.FIESTAS_REGALO = { diadema: 'Regalo de San Valentín', guirnalda: 'Regalo de primavera', bigote: 'Regalo de septiembre', bruja: 'Regalo de Halloween' };
const asomo = new URLSearchParams(location.search); // ?clima=tormenta o ?fiesta=patrias para asomarse
const climaAhora = () => ['sol', 'nublado', 'lluvia', 'tormenta', 'arcoiris'].includes(asomo.get('clima')) ? asomo.get('clima') : climaDe();
const fiestaDe = (d = new Date()) => { const md = d.toLocaleDateString('sv').slice(5); return FIESTAS.find(f => md >= f[1] && md <= f[2]); };
const fiestaAhora = () => FIESTAS.find(f => f[0] === asomo.get('fiesta')) || fiestaDe();
const lloviendo = () => ['lluvia', 'tormenta'].includes(climaAhora());

const cielo = Object.assign(document.createElement('div'), { id: 'clima' });
$('pantalla').append(cielo);
let pintado = '';
function pintarCielo(clima, fiesta) {
  const clave = clima + (fiesta?.[0] || '');
  if (clave === pintado) return;
  pintado = clave; cielo.className = clima; cielo.replaceChildren();
  const cae = (n, clase, colores, segundos) => { for (let i = 0; i < n; i++) {
    const e = document.createElement('i'); e.className = clase;
    const k = clase === 'gota' ? '' : `scale:${(0.7 + (i * 0.37) % 0.8).toFixed(2)};--giro:${i % 2 ? 1 : -1};`; e.style.cssText = `${k}left:${(i * 37 + 11) % 100}%;animation-duration:${segundos * (0.8 + (i % 5) * 0.12)}s;animation-delay:-${(i * 0.37) % segundos}s;background:${colores[i % colores.length]}`;
    cielo.append(e); } };
  if (clima === 'lluvia' || clima === 'tormenta') cae(clima === 'tormenta' ? 46 : 30, 'gota', ['#9fd4ff', '#d4ecff'], 0.9);
  if (clima === 'arcoiris') cielo.append(document.createElement('b'));
  if (fiesta) cae(fiesta[0] === 'anio' ? 26 : 18, { valentin: 'corazoncito', primavera: 'petalo', muertos: 'petalo' }[fiesta[0]] || 'papelito', fiesta[5], 7);
}

// Adorno junto al Mono según la fiesta
const adornos = Object.fromEntries(FIESTAS.map(([id]) => { const g = new THREE.Group(); g.visible = false; g.position.set(1.45, 0, -0.9); escena.add(g); return [id, g]; }));
// los adornos se arman en fiestas.js

// El regalo de la fiesta se entrega una vez y es para siempre
function regaloDeFiesta() {
  const f = fiestaDe();
  if (!f?.[3] || !Juego.s.nacida || bolsa.comprados.includes(f[3])) return;
  bolsa.comprados.push(f[3]); guardarBolsa(); corazones(6); brindis(`${f[4]} Regalo: ${ARTICULOS.find(a => a[0] === f[3])[1]}`);
}
// La lluvia riega lo sembrado
function regarConLluvia() {
  if (!climaDe().match(/lluvia|tormenta/)) return;
  let regadas = 0;
  for (let i = 0; i < 6; i++) { const p = parcela(i); if (p && !p.listo) { ponerParcela(i, { c: p.c, listo: Date.now() + cultivo(p.c)[3] * 3600000 }); regadas++; } }
  if (regadas) brindis('La lluvia regó tu huerto');
}
setInterval(() => { regarConLluvia(); regaloDeFiesta(); }, 4000);

let trueno = 6;
function cuadroClima() {
  const clima = climaAhora(), fiesta = fiestaAhora(), enCasa = !ocupado();
  pintarCielo(clima, fiesta);
  cielo.hidden = document.body.classList.contains('peleando') && !document.body.classList.contains('explorando') || $('lcd').classList.contains('adentro') || $('lcd').classList.contains('techado');
  for (const id in adornos) { const si = enCasa && fiesta?.[0] === id; if (si) Fiestas.llenar(id, adornos[id]); adornos[id].visible = si; }
  if (asomo.has('fiesta') && fiesta && fiesta[0] !== 'anio') arbol.visible = false; // al asomarse en diciembre, sin el pino encima
  if (clima !== 'tormenta' || cielo.hidden || t < trueno) return;
  trueno = t + 7 + Math.random() * 10;
  cielo.classList.add('rayo'); setTimeout(() => cielo.classList.remove('rayo'), 350); nota(120, 40, 0.5, 0.25);
  if (enCasa && Juego.s.nacida && !Juego.s.muerta && !Juego.s.durmiendo) { hacerGesto('sorpresa'); setTimeout(() => decirVoz(['¡ay!', 'un trueno!', 'abrázame'][Math.floor(Math.random() * 3)], true, 'sorpresa'), 500); }
}
window.cuadroClima = cuadroClima;
window.lloviendo = lloviendo;
