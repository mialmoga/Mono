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
  ['halloween', '10-24', '10-31', 'bruja', '¡Dulce o truco!', ['#ff8a2b', '#7b4dff']]];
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
    e.style.cssText = `left:${(i * 37 + 11) % 100}%;animation-duration:${segundos * (0.8 + (i % 5) * 0.12)}s;animation-delay:-${(i * 0.37) % segundos}s;background:${colores[i % colores.length]}`;
    cielo.append(e); } };
  if (clima === 'lluvia' || clima === 'tormenta') cae(clima === 'tormenta' ? 46 : 30, 'gota', ['#9fd4ff', '#d4ecff'], 0.9);
  if (clima === 'arcoiris') cielo.append(document.createElement('b'));
  if (fiesta) cae(16, fiesta[0] === 'valentin' ? 'corazoncito' : 'papelito', fiesta[5], 5);
}

// Adorno junto al Mono según la fiesta
const adornos = Object.fromEntries(FIESTAS.map(([id]) => { const g = new THREE.Group(); g.visible = false; g.position.set(1.45, 0, -0.9); escena.add(g); return [id, g]; }));
{ const p = (id, geo, c, x, y, z) => poner(adornos[id], geo, c, x, y, z), bola = r => new THREE.IcosahedronGeometry(r, 1), caja = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  for (const s of [-1, 1]) p('valentin', bola(0.24), '#e8325f', s * 0.17, 1.25, 0);
  p('valentin', new THREE.ConeGeometry(0.37, 0.44, 10), '#e8325f', 0, 0.98, 0).rotation.x = Math.PI; p('valentin', caja(0.03, 0.8, 0.03), '#ffffff', 0, 0.4, 0);
  for (const [x, y, c] of [[-0.35, 0.55, '#ff5d8f'], [0.05, 0.85, '#ffe03d'], [0.4, 0.5, '#ffffff']]) { p('primavera', caja(0.05, y, 0.05), '#3f9b45', x, y / 2, 0); p('primavera', bola(0.18), c, x, y, 0); p('primavera', bola(0.08), '#ffb52b', x, y, 0.15); }
  p('patrias', caja(0.07, 1.7, 0.07), '#c9c6d8', -0.35, 0.85, 0);
  ['#1f9d55', '#ffffff', '#e8432e'].forEach((c, i) => p('patrias', caja(0.27, 0.5, 0.04), c, -0.18 + i * 0.27, 1.43, 0)); p('patrias', bola(0.07), '#8a5a2b', 0.09, 1.43, 0.04);
  p('halloween', bola(0.45), '#f28a1b', 0, 0.36, 0).scale.set(1.15, 0.82, 1); p('halloween', caja(0.1, 0.2, 0.1), '#3f9b45', 0, 0.78, 0);
  for (const s of [-1, 1]) p('halloween', new THREE.ConeGeometry(0.08, 0.12, 3), '#2a1b3e', s * 0.17, 0.46, 0.45);
  p('halloween', caja(0.3, 0.07, 0.05), '#2a1b3e', 0, 0.24, 0.45);
}

// El regalo de la fiesta se entrega una vez y es para siempre
function regaloDeFiesta() {
  const f = fiestaDe();
  if (!f || !Juego.s.nacida || bolsa.comprados.includes(f[3])) return;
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
  for (const id in adornos) adornos[id].visible = enCasa && fiesta?.[0] === id;
  if (asomo.has('fiesta') && fiesta) arbol.visible = false; // al asomarse en diciembre, sin el pino encima
  if (clima !== 'tormenta' || cielo.hidden || t < trueno) return;
  trueno = t + 7 + Math.random() * 10;
  cielo.classList.add('rayo'); setTimeout(() => cielo.classList.remove('rayo'), 350); nota(120, 40, 0.5, 0.25);
  if (enCasa && Juego.s.nacida && !Juego.s.muerta && !Juego.s.durmiendo) { hacerGesto('sorpresa'); setTimeout(() => decirVoz(['¡ay!', 'un trueno!', 'abrázame'][Math.floor(Math.random() * 3)], true, 'sorpresa'), 500); }
}
window.cuadroClima = cuadroClima;
window.lloviendo = lloviendo;
