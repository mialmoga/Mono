// El huerto junto a la casa, la pesca en la playa y el panteón de los Monos que se fueron
// cultivos: [id, nombre, semilla $, horas, venta $, [comida, energía, ánimo] o null, color]
const CULTIVOS = [['zanahoria', 'Zanahoria', 1, 1, 3, [20, 8, 0], '#ff8a2b'], ['jitomate', 'Jitomate', 2, 3, 6, [22, 5, 4], '#e8432e'],
  ['fresa', 'Fresa', 3, 6, 9, [15, 8, 14], '#ff4d6d'], ['calabaza', 'Calabaza', 4, 8, 14, [40, 10, 6], '#f2a31b'], ['cempasuchil', 'Cempasúchil', 2, 4, 4, null, '#ffb000']];
// peces: [id, nombre, venta $, [comida, energía, ánimo] o null, suerte, color, solo de noche]
const PECES = [['bota', 'Bota vieja', 1, null, 14, '#6b5a4a'], ['sardina', 'Sardina', 3, [20, 5, 0], 40, '#a8c6e0'], ['mojarra', 'Mojarra', 6, [35, 8, 4], 26, '#7fb069'],
  ['pargo', 'Pargo', 12, [45, 12, 8], 13, '#ff7a7a'], ['dorado', 'Pez dorado', 40, [30, 25, 30], 3, '#ffd21f'], ['luna', 'Pez luna', 25, [50, 15, 15], 12, '#c9b8ff', true]];
const DE_BOLSA = [...CULTIVOS, ...PECES].map(x => x[0]);
const cuantos = id => bolsa.cosecha?.[id] || 0;
const darCosa = (id, n) => { bolsa.cosecha = { ...bolsa.cosecha, [id]: Math.max(0, Math.min(99, cuantos(id) + n)) }; guardarBolsa(); };
const diaDeMuertos = (d = new Date()) => d.getMonth() === 9 && d.getDate() >= 28 || d.getMonth() === 10 && d.getDate() <= 3;

// Lo que cosechas y pescas aparece en la despensa de la manzana
window.despensaExtra = () => [...CULTIVOS.map(c => [c[0], c[1], c[5]]), ...PECES.map(p => [p[0], p[1], p[3]])]
  .filter(([id, , v]) => v && cuantos(id)).map(([id, nombre, [comida, energia, animo]]) => [id, nombre, 0, comida, energia, animo, 0, 0, true]);
window.platilloExtra = id => {
  const g = new THREE.Group(), c = CULTIVOS.find(c => c[0] === id);
  if (c) { poner(g, new THREE.IcosahedronGeometry(0.22, 1), c[6], 0, 0, 0); poner(g, new THREE.ConeGeometry(0.08, 0.18, 5), '#3f9b45', 0, 0.27, 0); return g; }
  const p = PECES.find(p => p[0] === id); if (!p) return null;
  poner(g, new THREE.IcosahedronGeometry(0.22, 1), p[5], 0, 0, 0).scale.set(1.4, 0.8, 0.7); poner(g, new THREE.ConeGeometry(0.16, 0.22, 4), p[5], -0.38, 0, 0).rotation.z = -Math.PI / 2;
  poner(g, new THREE.IcosahedronGeometry(0.04, 0), '#1b1030', 0.18, 0.05, 0.15); return g;
};

// --- Panteón: queda el recuerdo de quien se fue ---
function recordar(e) {
  if (!e?.nacida) return;
  const t0 = bolsa.panteon || [], antes = t0.find(x => x.id === e.id);
  const tumba = { ...antes, id: e.id, nombre: nombreDe(e), dias: +(e.edad / 24).toFixed(1), semilla: e.semilla, tipo: e.tipo, genes: e.genes, diario: e.diario ?? antes?.diario, carta: e.carta ?? antes?.carta, forma: e.forma, clon: e.clon, edad: e.edad };
  bolsa.panteon = antes ? t0.map(x => x === antes ? tumba : x) : [...t0, tumba].slice(-24);
  guardarBolsa();
}
window.recordar = recordar;
const PUESTOS_TUMBA = Array.from({ length: 12 }, (_, i) => [10 + (i % 4) * 1.15, -10.6 + (i / 4 | 0) * 1.5]);

// --- Armar ---
const PARCELAS = Array.from({ length: 6 }, (_, i) => [-12.8 + (i % 3) * 1.1, -6.4 + (i / 3 | 0) * 1.2]);
function armarFinca(g) { // lo demás del huerto y el panteón está en pueblito.js
  const caja = (w, h, d, c, x, y, z) => poner(g, new THREE.BoxGeometry(w, h, d), c, x, y, z);
  if (diaDeMuertos()) {
    for (let k = 0; k < 2; k++) caja(1.6 - k * 0.6, 0.3, 0.6 - k * 0.2, k ? '#ff4d8d' : '#7b4dff', 13.6, 0.15 + k * 0.3, -6.9); // ofrenda
    for (const x of [13, 13.6, 14.2]) { caja(0.08, 0.24, 0.08, '#fff7e0', x, 0.42, -6.7); poner(g, new THREE.ConeGeometry(0.06, 0.12, 5), '#ffcc22', x, 0.6, -6.7); }
  }
}
function flor(g, x, y, z) { for (const [dx, dz] of [[0, 0], [0.13, 0.05], [-0.12, 0.06]]) poner(g, new THREE.IcosahedronGeometry(0.09, 0), '#ffb000', x + dx, y, z + dz); }

function prepararFinca(P) {
  if (!P.visita) for (const e of [...Juego.todas, ...Juego.caja]) if (e.muerta) recordar(e);
  P.pesca = null;
  P.matas = PARCELAS.map(([x, z]) => { const o = new THREE.Group(); o.position.set(x, 0.05, z); P.g.add(o); return { o, clave: '' }; });
  P.tumbas = (P.visita?.panteon || bolsa.panteon || []).slice(-12).map((d, i) => {
    const [x, z] = PUESTOS_TUMBA[i], o = new THREE.Group(); o.position.set(x, 0, z); P.g.add(o);
const color = ['#f7b7cf', '#a9dff0', '#ffe0a0', '#c9b8f5', '#b9e6b0'][d.semilla % 5]; poner(o, new THREE.BoxGeometry(0.62, 0.1, 0.34), '#e8dfe8', 0, 0.05, 0); poner(o, new THREE.BoxGeometry(0.5, 0.42, 0.16), color, 0, 0.3, 0); poner(o, new THREE.CylinderGeometry(0.25, 0.25, 0.16, 14), color, 0, 0.5, 0).rotation.x = Math.PI / 2;
    poner(o, new THREE.CylinderGeometry(0.12, 0.12, 0.02, 12), '#fff6e4', 0, 0.5, 0.085).rotation.x = Math.PI / 2; for (const s of [-1, 1]) { poner(o, new THREE.CylinderGeometry(0.045, 0.045, 0.02, 8), '#fff6e4', s * 0.09, 0.6, 0.083).rotation.x = Math.PI / 2; poner(o, new THREE.IcosahedronGeometry(0.018, 0), '#5a4a7a', s * 0.045, 0.51, 0.1); } // una carita
    if (d.flor === hoy() || diaDeMuertos()) flor(o, 0, 0.09, 0.3);
    P.muros.push([x - 0.25, z - 0.1, x + 0.25, z + 0.1]);
    return { d, o, x, z, alma: null };
  });
  // de noche (y en Día de Muertos) salen los tres más recientes
  if (esNoche() || diaDeMuertos()) for (const w of P.tumbas.slice(diaDeMuertos() ? -12 : -3)) {
    const m = Criaturas.crear(w.d.semilla, w.d.tipo, w.d.genes); m.grupo.scale.multiplyScalar(0.36); m.fantasma();
    m.grupo.position.set(w.x, 0.9, w.z); P.g.add(m.grupo); w.alma = m;
  }
  P.corcho = new THREE.Group(); P.g.add(P.corcho); P.corcho.visible = false;
  poner(P.corcho, new THREE.IcosahedronGeometry(0.16, 1), '#e8432e', 0, 0, 0); poner(P.corcho, new THREE.IcosahedronGeometry(0.1, 1), '#ffffff', 0, 0.15, 0);
}

// --- Huerto ---
const parcela = i => bolsa.huerto?.[i] || null;
const ponerParcela = (i, v) => { const h = Array.from({ length: 6 }, (_, k) => parcela(k)); h[i] = v; bolsa.huerto = h; guardarBolsa(); };
const cultivo = id => CULTIVOS.find(c => c[0] === id);
const etapaMata = p => !p ? '' : !p.listo ? 'seca' : Date.now() >= p.listo ? 'lista' : Date.now() >= p.listo - cultivo(p.c)[3] * 1800000 ? 'media' : 'brote';
const falta = ms => ms > 3600000 ? `${Math.floor(ms / 3600000)} h ${Math.ceil(ms % 3600000 / 60000)} min` : `${Math.ceil(ms / 60000)} min`;
function pintarMata(o, p) {
  o.clear();
  const e = etapaMata(p); if (!e) return;
  const bola = (r, c, x, y, z) => poner(o, new THREE.IcosahedronGeometry(r, 0), c, x, y, z);
  if (e === 'seca') return void bola(0.07, '#d8c49a', 0, 0.03, 0);
  const k = e === 'brote' ? 0.5 : 1;
  const c = p.c, lista = e === 'lista', hoja = (x, y, z, sx, sy, sz, r = [0, 0, 0], col = '#4fa84a') => { const m = poner(o, new THREE.IcosahedronGeometry(1, 0), col, x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(...r); return m; }, fruto = cultivo(c)[6];
  if (c === 'calabaza') { for (let i = 0; i < 5; i++) hoja(Math.sin(i * 1.26) * 0.27 * k, 0.12 * k, Math.cos(i * 1.26) * 0.27 * k, 0.17 * k, 0.04, 0.15 * k, [0.3, i, 0]); if (lista) { const b = bola(0.24, fruto, 0, 0.25, 0); b.scale.y = 0.78; hoja(0, 0.47, 0, 0.03, 0.07, 0.03); } return; }
  for (const [x, z] of [[-0.24, -0.24], [0.24, -0.1], [-0.12, 0.24], [0.24, 0.3]]) {
    if (c === 'zanahoria') { for (let i = -1; i < 2; i++) hoja(x + i * 0.05, 0.2 * k, z, 0.03, 0.17 * k, 0.03, [0, 0, -i * 0.4], '#6cc05a'); if (lista) hoja(x, 0.08, z, 0.075, 0.08, 0.075, [0, 0, 0], fruto); }
    else if (c === 'jitomate') { hoja(x, 0.24 * k, z, 0.14 * k, 0.2 * k, 0.14 * k, [0, x, 0]); if (lista) for (let i = 0; i < 3; i++) bola(0.06, fruto, x + Math.sin(i * 2.1) * 0.12, 0.16 + i * 0.09, z + Math.cos(i * 2.1) * 0.12); }
    else if (c === 'fresa') { for (let i = 0; i < 4; i++) hoja(x + Math.sin(i * 1.57) * 0.09 * k, 0.1 * k, z + Math.cos(i * 1.57) * 0.09 * k, 0.1 * k, 0.03, 0.07 * k, [0, i * 1.57, 0]); if (lista) for (const s of [-1, 1]) hoja(x + s * 0.07, 0.12, z + 0.08, 0.05, 0.07, 0.05, [Math.PI, 0, 0], fruto); }
    else { hoja(x, 0.13 * k, z, 0.11 * k, 0.13 * k, 0.11 * k); if (lista) { bola(0.12, fruto, x, 0.32, z).scale.y = 0.75; bola(0.06, '#ff8c1a', x, 0.4, z); } }
  }
}
function sembrar(i) {
  const rejilla = Object.assign(document.createElement('div'), { className: 'cromos' });
  for (const [id, nombre, precio, horas] of CULTIVOS) {
    const b = document.createElement('button'); b.className = 'articulo';
    b.append(Object.assign(document.createElement('span'), { textContent: nombre }), Object.assign(document.createElement('small'), { textContent: `$${precio}, ${horas} h` }));
    b.onclick = () => {
      cerrarMenu();
      if (bolsa.monedas < precio) { sonar('no'); return contar_aviso(`Te faltan ${precio - bolsa.monedas} monedas.`); }
      bolsa.monedas -= precio; ponerParcela(i, { c: id, listo: 0 }); sonar('mimo'); contar_aviso('Sembrado. Falta regarlo.');
    };
    rejilla.append(b);
  }
  abrirMenu(`¿Qué siembras? Monedas: ${bolsa.monedas}.`, rejilla);
}
function regar(i) {
  const p = parcela(i), [, , , horas] = cultivo(p.c);
  ponerParcela(i, { c: p.c, listo: Date.now() + horas * 3600000 });
  const [x, z] = PARCELAS[i]; explotar(x, 0.6, z, ['#5bb7e8', '#bfe9ff'], 12, 1.5); sonar('mimo'); contar_aviso(`Regado. Estará en ${falta(horas * 3600000)}.`);
}
function cosechar(i) {
  const p = parcela(i), [id, nombre] = cultivo(p.c), n = id === 'cempasuchil' ? 3 : 1 + (Math.random() < 0.4 ? 1 : 0);
  darCosa(id, n); ponerParcela(i, null); sonar('nace'); corazones(2); contar_aviso(`¡Cosechaste ${n} de ${nombre.toLowerCase()}!`); window.evento?.('cosechar');
}

// --- Pesca ---
function lanzar() {
  const hechas = bolsa.pescas?.f === hoy() ? bolsa.pescas.n : 0;
  if (hechas >= 25) return contar_aviso('Ya no pican. Vuelve mañana.');
  const P = pueblo;
  P.pesca = { pica: t + (window.lloviendo?.() ? 1 + Math.random() * 2.5 : 2 + Math.random() * 5), z: P.z }; // con lluvia pican más
  P.corcho.visible = true; sonar('mimo');
}
function recogerCana() { pueblo.pesca = null; pueblo.corcho.visible = false; }
function jalar() {
  const q = pueblo.pesca;
  if (t < q.pica) { recogerCana(); sonar('no'); return contar_aviso('Jalaste antes de tiempo. Se espantó.'); }
  recogerCana();
  const hay = PECES.filter(p => !p[6] || esNoche());
  let r = Math.random() * hay.reduce((a, p) => a + p[4], 0), pez = hay[0];
  for (const p of hay) { r -= p[4]; if (r <= 0) { pez = p; break; } }
  bolsa.pescas = { f: hoy(), n: (bolsa.pescas?.f === hoy() ? bolsa.pescas.n : 0) + 1 };
  darCosa(pez[0], 1); sonar('nace'); explotar(27, 0.6, q.z, [pez[5], '#ffffff'], 14, 2.5); contar_aviso(`¡Sacaste: ${pez[1]}!`, 4);
  if (pez[0] !== 'bota') window.evento?.('pescar');
}

// --- Vender en la tienda ---
function abrirVenta() {
  const rejilla = Object.assign(document.createElement('div'), { className: 'cromos' });
  for (const x of [...CULTIVOS.map(c => [c[0], c[1], c[4]]), ...PECES.map(p => [p[0], p[1], p[2]])]) {
    const [id, nombre, precio] = x; if (!cuantos(id)) continue;
    const b = document.createElement('button'); b.className = 'articulo';
    b.append(Object.assign(document.createElement('span'), { textContent: `${nombre} x${cuantos(id)}` }), Object.assign(document.createElement('small'), { textContent: `vender $${precio}` }));
    b.onclick = () => { bolsa.monedas += precio; darCosa(id, -1); sonar('nace'); abrirVenta(); };
    rejilla.append(b);
  }
  abrirMenu(rejilla.children.length ? `Vender. Monedas: ${bolsa.monedas}.` : 'No tienes nada que vender todavía.', rejilla);
}

// --- Tumbas ---
function dejarFlor(w) {
  darCosa('cempasuchil', -1);
  const d = w.d, premios = bolsa.florero?.f === hoy() ? bolsa.florero.n : 0;
  d.flor = hoy(); flor(w.o, 0, 0.09, 0.3); sonar('mimo'); corazones(3); window.evento?.('flor');
  if (premios >= 3) { guardarBolsa(); return contar_aviso(`${d.nombre} agradece la flor.`); }
  const n = (3 + Math.floor(Math.random() * 6)) * (diaDeMuertos() ? 2 : 1);
  bolsa.monedas += n; bolsa.florero = { f: hoy(), n: premios + 1 }; guardarBolsa(); contar_aviso(`${d.nombre} te dejó ${n} monedas.`, 4);
}
function platicar(w) {
  sonar('mimo'); explotar(w.x, 1.2, w.z, ['#bfe9ff', '#ffffff'], 10, 1.5);
  const frases = ['aquí se está muy a gusto', 'te cuidé el lugar', '¿ya comiste?', 'no olvides regar', 'buuu… es broma', 'me acuerdo de cuando era huevo', 'abrígate, hace frío', 'gracias por venir'];
  contar_aviso(`${w.d.nombre}: ${frases[Math.floor(Math.random() * frases.length)]}.`, 4);
}

// --- Qué se puede hacer aquí y animación ---
function cercaFinca(P, a) {
  if (P.pesca) return { texto: t >= P.pesca.pica ? '¡¡PICA!! ¡Jala!' : 'Esperando… quieto.', l: [['Jalar', jalar]] };
  if (abierta_zona('playa') && P.x > 25) return { texto: esNoche() ? 'El mar de noche' : 'El mar', l: [['Pescar', lanzar], ['Bucear', Mar.bucear]] };
  const i = PARCELAS.findIndex(([x, z]) => a(x, z, 0.6));
  if (i >= 0) {
    const p = parcela(i), e = etapaMata(p), nombre = p && cultivo(p.c)[1];
    if (!e) return { texto: 'Tierra lista para sembrar', l: [['Sembrar', () => sembrar(i)]] };
    if (e === 'seca') return { texto: `${nombre}: le falta agua`, l: [['Regar', () => regar(i)]] };
    if (e === 'lista') return { texto: `${nombre}: ¡ya está!`, l: [['Cosechar', () => cosechar(i)]] };
    return { texto: `${nombre}: faltan ${falta(p.listo - Date.now())}`, l: [] };
  }
  const w = P.tumbas.find(w => a(w.x, w.z + 0.45, 0.6));
  if (w) {
    const l = [];
    if (w.d.flor !== hoy() && cuantos('cempasuchil')) l.push(['Dejar flor', () => dejarFlor(w)]);
    if (w.alma) l.push(['Platicar', () => platicar(w)]);
    return { texto: `${w.d.nombre}, ${w.d.dias} días`, l };
  }
  if (P.x > 9.3 && P.z < -6.5 && P.z > -11.6) return { texto: P.tumbas.length ? 'El panteón' : 'El panteón. Por suerte está vacío.', l: [] };
  return null;
}
function cuadroFinca(P, anda) {
  P.matas.forEach((m, i) => { const p = P.visita ? P.visita.huerto[i] : parcela(i), clave = p ? p.c + etapaMata(p) : ''; if (clave !== m.clave) { m.clave = clave; pintarMata(m.o, p); } m.o.rotation.y = etapaMata(p) === 'lista' ? Math.sin(t * 2 + i) * 0.15 : 0; });
  for (const w of P.tumbas) if (w.alma) { w.alma.grupo.position.y = 0.9 + Math.sin(t * 2 + w.x) * 0.15; w.alma.grupo.rotation.y = Math.sin(t + w.z) * 0.6; }
  const q = P.pesca; if (!q) return;
  if (anda) return recogerCana();
  if (t > q.pica + 1.1) { recogerCana(); sonar('no'); return contar_aviso('Se escapó. Jala en cuanto pique.'); }
  const pica = t >= q.pica;
  if (pica && !q.avisado) { q.avisado = true; sonar('nace'); }
  P.corcho.position.set(27.2, pica ? Math.abs(Math.sin(t * 18)) * 0.35 : 0.08 + Math.sin(t * 3) * 0.04, q.z);
  P.m.grupo.rotation.y = Math.PI / 2;
}

window.restaurarFinca = b => {
  for (const id of DE_BOLSA) { const n = b.cosecha?.[id]; if (Number.isInteger(n) && n > 0) bolsa.cosecha = { ...bolsa.cosecha, [id]: Math.min(99, Math.max(n, cuantos(id))) }; }
  if (!bolsa.huerto?.some(Boolean) && Array.isArray(b.huerto)) bolsa.huerto = b.huerto.slice(0, 6).map(p => cultivo(p?.c) && Number.isFinite(p.listo) ? { c: p.c, listo: p.listo } : null);
  const hex = x => /^#[0-9a-f]{6}$/i.test(x);
  const sanas = (Array.isArray(b.panteon) ? b.panteon : []).filter(d => Number.isFinite(d?.id) && Number.isFinite(d.semilla) && Number.isFinite(d.dias) && typeof d.nombre === 'string' &&
    (d.tipo === null || typeof d.tipo === 'string') && (d.genes === undefined || ['c1', 'c2', 'c3'].every(k => hex(d.genes?.[k]))) && !(bolsa.panteon || []).some(x => x.id === d.id));
  if (sanas.length) bolsa.panteon = [...(bolsa.panteon || []), ...sanas].slice(-24);
};
