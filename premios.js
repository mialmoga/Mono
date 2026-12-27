// Monedas, tienda de accesorios y el minijuego «Lluvia de comida»
const ARTICULOS = [['gorra', 'Gorra', 15], ['mono', 'Moño', 15], ['fiesta', 'Fiesta', 25], ['lentes', 'Lentes', 30], ['bufanda', 'Bufanda', 40],
  ['corona', 'Corona', 80, 8], ['chistera', 'Chistera', 80, 12],
  ['flor', 'Flor', 20], ['parche', 'Parche', 30], ['audifonos', 'Audífonos', 35], ['charro', 'Charro', 45], ['vikingo', 'Vikingo', 55, 10], ['halo', 'Aureola', 100, 15], ['santa', 'Santa', 0], ['laurel', 'Laurel', 0],
  ['orejas', 'Orejas', 30], ['chef', 'Chef', 45], ['cuernos', 'Cuernitos', 40], ['collar', 'Collar', 50], ['capa', 'Capa', 60], ['alas', 'Alas', 90, 10],
  ['paja', 'De paja', 0], ['pescador', 'Pescador', 0], ['catrina', 'Catrina', 0],
  ['diadema', 'Diadema', 0], ['guirnalda', 'Guirnalda', 0], ['bigote', 'Bigote', 0], ['bruja', 'Bruja', 0],
  ['brote', 'Brotecito', 20], ['mariposa', 'Mariposa', 25], ['boina', 'Boina', 30], ['corbata', 'Corbatita', 30], ['casco', 'Casco de obra', 35], ['antenitas', 'Antenitas', 35],
  ['conejo', 'De conejo', 40], ['helice', 'Hélice', 45], ['rana', 'De rana', 50], ['mochila', 'Mochila', 50], ['hongo', 'De hongo', 55], ['tutu', 'Tutú', 55],
  ['pirata', 'Pirata', 60], ['unicornio', 'Unicornio', 90, 12],
  ['copete', 'Copete de galán', 45], ['bob', 'Bob francés', 50], ['melena', 'Melena de novela', 75], ['condesa', 'Peluca de condesa', 90], // pelucas (pelucas.js)
  ['burro', 'Orejas de burro', 10], ['letrero', 'Letrero de popó', 12], ['calzon', 'Calzón de sombrero', 14], ['cono', 'Cono de vergüenza', 16], ['payaso', 'Payasito', 18], ['tubos', 'Tubos en el pelo', 15], // para hacer el ridículo (ridiculo.js)
  ['mariposas', 'Mariposas', 150], ['nubecita', 'Nubecita', 160], ['pollito', 'Pollito', 180], ['pececito', 'Pececito', 190], ['dron', 'Dron', 210], ['disco', 'Bola disco', 230],
  ['capaheroe', 'Capa de héroe', 250], ['planetas', 'Planetas', 280], ['jetpack', 'Jetpack', 300], ['fuego', 'Corona de fuego', 320], ['arcoiris', 'Arcoíris', 350], ['alasluz', 'Alas de luz', 400]]; // los de lujo se mueven solos (pro.js)
// [id, nombre, precio, cromos necesarios]
const CLAVE_TIENDA = 'mono-tienda';
let bolsa = { monedas: 0, comprados: [] };
try { bolsa = { ...bolsa, ...JSON.parse(localStorage.getItem(CLAVE_TIENDA)) }; } catch {}
const guardarBolsa = () => { try { localStorage.setItem(CLAVE_TIENDA, JSON.stringify(bolsa)); } catch {} };

function pintarTienda() {
  const s = Juego.s, cromos = Object.keys(album).length;
  const saldo = document.createElement('p'); saldo.textContent = `Monedas: ${bolsa.monedas}`;
  const rejilla = document.createElement('div'); rejilla.className = 'cromos';
  let lujo = false, pena = false;
  for (const [id, nombre, precio, pide] of ARTICULOS) {
    if (Pro.es(id) && !lujo) { lujo = true; rejilla.append(Object.assign(document.createElement('p'), { className: 'delujo', textContent: 'De lujo: ¡se mueven solos!' })); }
    if (Ridiculo.es(id) && !pena) { pena = true; rejilla.append(Object.assign(document.createElement('p'), { className: 'delujo', textContent: 'Para hacer el ridículo' })); }
    if (!precio && !bolsa.comprados.includes(id)) continue; // solo llega de regalo
    const tiene = bolsa.comprados.includes(id), bloqueado = !tiene && pide && cromos < pide;
    const b = document.createElement('button'); b.className = 'articulo'; b.setAttribute('aria-pressed', s.acc === id);
    b.append(retrato({ semilla: s.semilla, tipo: s.tipo, genes: s.genes, forma: null, acc: id }));
    b.append(Object.assign(document.createElement('span'), { textContent: nombre }),
      Object.assign(document.createElement('small'), { textContent: tiene ? [Desgaste.gastado(id) ? '' : s.acc === id ? 'Puesto' : 'Poner', Desgaste.dice(id)].filter(Boolean).join(', ') : bloqueado ? `${pide} cromos` : `$${precio}` }));
    b.onclick = () => {
      if (bloqueado) { decir(`Se desbloquea con ${pide} cromos del álbum.`); sonar('no'); return lcd(); }
      if (!bolsa.comprados.includes(id)) {
        if (bolsa.monedas < precio) { decir(`Te faltan ${precio - bolsa.monedas} monedas. Juega a la lluvia.`); sonar('no'); return lcd(); }
        bolsa.monedas -= precio; bolsa.comprados.push(id); guardarBolsa(); s.acc = id; sonar('nace');
      } else { if (Ridiculo.no(s) || !Desgaste.arreglar(id)) return; s.acc = s.acc === id ? null : id; sonar('mimo'); }
      Juego.guardar(); armar(); pintarTienda(); lcd();
    };
    rejilla.append(b);
  }
  $('tienda').replaceChildren(saldo, rejilla, ...extrasTienda());
}
$('vertienda').onclick = () => {
  $('cria').hidden = $('album').hidden = true;
  if (!$('tienda').hidden) { $('tienda').hidden = true; return; }
  if (!Juego.s.nacida || Juego.s.muerta) { decir('Elige una criatura que ya haya nacido.'); return lcd(); }
  $('tienda').hidden = false; pintarTienda(); $('tienda').scrollIntoView();
};
document.querySelectorAll('nav button').forEach(x => x.addEventListener('click', () => $('tienda').hidden = true));

// --- Lluvia de comida ---
const DURA = 30;
function bocado(tipo) {
  const g = new THREE.Group();
  if (tipo === 'popo') {
    [[0.26, 0], [0.19, 0.16], [0.12, 0.3]].forEach(([r, y]) => poner(g, new THREE.ConeGeometry(r, 0.22, 7), '#8a5a2b', 0, y - 0.1, 0));
    for (const x of [-0.07, 0.07]) poner(g, new THREE.SphereGeometry(0.035, 6, 4), '#1b1b2a', x, -0.04, 0.2);
  } else if (tipo === 'arroz') {
    poner(g, new THREE.ConeGeometry(0.26, 0.34, 3), '#f2f2e6', 0, 0, 0); poner(g, new THREE.BoxGeometry(0.18, 0.11, 0.05), '#2e4a2a', 0, -0.1, 0.14);
  } else {
    poner(g, new THREE.IcosahedronGeometry(0.19, 1), '#e8432e', 0, 0, 0); poner(g, new THREE.ConeGeometry(0.06, 0.14, 5), '#3f9b45', 0, 0.22, 0);
  }
  return g;
}
function empezarLluvia() {
  Juego.avanzar(); const s = Juego.s;
  const no = !s.nacida || s.muerta ? 'Necesitas una criatura viva.' : s.enfermo ? 'Se siente mal. Cúralo primero.' : s.durmiendo ? 'Está dormido. Tócalo dos veces para despertarlo.' : s.n.energia < 8 ? 'Está muy cansado para jugar.' : null;
  if (no) { decir(no); sonar('no'); return lcd(); }
  irA(null); cerrar(); accion = null;
  const m = Criaturas.crear(s.semilla, s.tipo, s.genes); vestir(m, s); m.grupo.scale.multiplyScalar(0.75); escena.add(m.grupo);
  lluvia = { m, x: 0, meta: 0, cosas: [], puntos: 0, queda: DURA, prox: 0.5, antes: performance.now() };
  document.body.classList.add('peleando'); $('lluvia').hidden = false;
}
function moverLluvia(dx) { lluvia.meta = Math.max(-1.5, Math.min(1.5, lluvia.meta + dx)); }
function cuadroLluvia() {
  const L = lluvia, ahora = performance.now(), dt = Math.min(0.05, (ahora - L.antes) / 1000); L.antes = ahora;
  const g = L.m.grupo;
  if (L.queda <= 0) { g.position.y = Math.abs(Math.sin(t * 6)) * 0.4; return; }
  L.queda -= dt; L.prox -= dt;
  if (L.prox <= 0) {
    L.prox = 0.45 + Math.random() * 0.35;
    const tipo = Math.random() < 0.28 ? 'popo' : Math.random() < 0.5 ? 'arroz' : 'manzana', o = bocado(tipo);
    o.position.set((Math.random() - 0.5) * 3, 3.3, 0); escena.add(o);
    L.cosas.push({ o, tipo, v: 1.3 + Math.random() * 0.6 + (DURA - L.queda) * 0.04 });
  }
  const dx = L.meta - L.x, paso = Math.sign(dx) * Math.min(Math.abs(dx), 4 * dt); L.x += paso;
  g.position.set(L.x, Math.abs(dx) > 0.05 ? Math.abs(Math.sin(t * 12)) * 0.08 : 0, 0); g.rotation.y = Math.abs(dx) > 0.05 ? Math.sign(dx) * 0.6 : 0;
  for (let i = L.cosas.length - 1; i >= 0; i--) {
    const c = L.cosas[i]; c.o.position.y -= c.v * dt; c.o.rotation.y += dt * 2;
    const atrapa = c.o.position.y < 1.15 && c.o.position.y > 0.2 && Math.abs(c.o.position.x - L.x) < 0.55;
    if (atrapa) {
      const mala = c.tipo === 'popo'; L.puntos = Math.max(0, L.puntos + (mala ? -2 : 1));
      sonar(mala ? 'no' : 'mimo'); if (!mala) emitir('corazon', L.x, 1.7);
    }
    if (atrapa || c.o.position.y < 0) { soltar(c.o); L.cosas.splice(i, 1); }
  }
  $('info').textContent = `Puntos ${L.puntos} · ${Math.ceil(Math.max(0, L.queda))} s`;
  if (L.queda <= 0) {
    L.cosas.forEach(c => soltar(c.o)); L.cosas = [];
    bolsa.monedas += L.puntos; guardarBolsa(); Juego.premiar(L.puntos); sonar('nace'); window.evento?.('lluvia');
    $('info').textContent = `¡Ganaste ${L.puntos} monedas! Tienes ${bolsa.monedas}.`;
  }
}
function salirLluvia() {
  if (!lluvia) return;
  lluvia.cosas.forEach(c => soltar(c.o)); soltar(lluvia.m.grupo); lluvia = null;
  document.body.classList.remove('peleando'); $('lluvia').hidden = true; cambiar();
}
function apuntar(e) {
  if (!lluvia || (e.type === 'pointermove' && !e.buttons && e.pointerType === 'mouse')) return;
  const r = caja.getBoundingClientRect(); lluvia.meta = Math.max(-1.5, Math.min(1.5, ((e.clientX - r.left) / r.width - 0.5) * 3.8));
}
caja.addEventListener('pointerdown', apuntar); caja.addEventListener('pointermove', apuntar);
caja.style.touchAction = 'none';
$('lluviaya').onclick = empezarLluvia;
$('fuera').onclick = salirLluvia;

// Restaura monedas, compras y álbum de un respaldo completo
function restaurar(x) {
  if (!x) return;
  const b = x.bolsa;
  if (b && Number.isInteger(b.monedas) && b.monedas >= 0 && Array.isArray(b.comprados)) {
    bolsa.monedas = b.monedas;
    bolsa.comprados = [...new Set([...bolsa.comprados, ...b.comprados.filter(id => ARTICULOS.some(a => a[0] === id))])];
    restaurarExtras(b);
    guardarBolsa();
  }
  for (const [k, d] of Object.entries(x.album || {})) {
    const genes = d?.genes === undefined || ['c1', 'c2', 'c3'].every(c => /^#[0-9a-f]{6}$/i.test(d.genes?.[c]));
    if (/^[fre]:[a-z]+$/.test(k) && !album[k] && Number.isFinite(d?.semilla) && genes) album[k] = d;
  }
  try { localStorage.setItem(CLAVE_ALBUM, JSON.stringify(album)); } catch {}
  if (Array.isArray(x.caja) && x.caja.length) try { Juego.llenarCaja(Juego.leer(JSON.stringify({ app: 'mono', v: 1, criaturas: x.caja }))); } catch {}
}
