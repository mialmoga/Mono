// Rivalidades: cada Mono se acuerda de contra quién perdió, se le nota en las cejas y festeja la revancha.
// e.riv = [{ i: id, s: semilla, n: nombre, g: ganadas, p: perdidas, d: derrotas seguidas sin vengar, t: cuándo, w: salvaje, de: de quién heredó el pleito }]
const Rivales = (() => {
  const TOPE = 8, alguno = l => l[Math.floor(Math.random() * l.length)];
  const mio = id => [...Juego.todas, ...Juego.caja].find(e => e.id === id);
  const deArena = e => e.salvaje ? RIVALES.find(r => r[2] === e.semilla)?.[0] : null;
  const nombre = e => String(deArena(e) || nombreDe(e)).slice(0, 40);
  const con = (e, o) => (e?.riv || []).find(r => r.i === (o.id ?? o.semilla));

  function apuntar(e, o, gane) { // devuelve cuántas derrotas vengó, o 0
    const l = e.riv ??= []; let r = con(e, o); const salvaje = !!o.salvaje && !deArena(o);
    if (!r) { if (gane && salvaje) return 0; r = { i: o.id ?? o.semilla, s: o.semilla, n: '', g: 0, p: 0, d: 0, t: 0 }; if (salvaje) r.w = 1; l.push(r); }
    const debia = r.d; if (gane && debia) Secretas.suma(e, 'v'); r.n = nombre(o); r.t = Date.now();
    if (gane) { r.g++; r.d = 0; } else { r.p++; r.d++; }
    if (gane && debia) window.anotarDiario?.(e.id, r.de ? `¡Revancha! Le ganó a ${r.n} y vengó a ${r.de}.` : `¡Revancha! Por fin le ganó a ${r.n}${debia > 1 ? ` después de ${debia} derrotas` : ''}.`);
    else if (!gane && r.d === 1) window.anotarDiario?.(e.id, `Perdió contra ${r.n}. Se la guardó.`);
    else if (!gane && r.d === 3) window.anotarDiario?.(e.id, `${r.n} ya le ganó tres veces seguidas. Esto es personal.`);
    if (gane && debia) delete r.de;
    // si ya no caben, primero se olvida a los salvajes ya vencidos y al final a los que aún les debe una
    while (l.length > TOPE) { const v = x => (x === r ? 9e15 : 0) + (x.d ? 4e15 : 0) + (x.w ? 0 : 2e15) + x.t; l.splice(l.indexOf(l.reduce((a, b) => v(b) < v(a) ? b : a)), 1); }
    return gane ? debia : 0;
  }
  // a: el mío; b: el otro. Se llama una vez al terminar; regresa lo que se dice en pantalla
  function fin(a, b, gane) {
    if (Vilano.es(a) || Vilano.es(b)) return ''; // con la visita es de cuates: nadie se la guarda
    const A = mio(a.id), B = b.salvaje ? null : mio(b.id); if (!A || A === B) return '';
    const vengo = apuntar(A, b, gane), r = con(A, b); if (B) apuntar(B, a, !gane);
    if (vengo) { A.n.animo = Math.min(100, A.n.animo + 10); if (A === Juego.s && !A.muerta) Juego.querer(3); fiesta(A); }
    Juego.guardar(); Chismes.resultado(A, nombre(b), gane, vengo);
    if (vengo) return ` ¡Revancha! ${r.g} a ${r.p}.`;
    return !r || r.g + r.p < 2 ? '' : gane ? ` Van ${r.g} a ${r.p} a tu favor.`.replace(r.g > r.p ? '' : ' a tu favor', '') : ` Van ${r.g} a ${r.p}. Se la guardó.`;
  }
  function fiesta(e) {
    setTimeout(() => { if (!(lucha || pelea || partida || laber)) return; letrero('¡REVANCHA!', 0, true); const d = [...document.querySelectorAll('.dano')].at(-1); if (d) d.style.left = '50%'; destello(); }, 950);
    for (let k = 0; k < 7; k++) setTimeout(() => { if (lucha || pelea || partida) explotar((Math.random() - 0.5) * 2.6, 1.6 + Math.random(), 0.3, ['#ffd93d', '#ff5d8f', '#6ee7ff', '#9dff7a', '#ffffff'], 12, 2.8); }, 900 + k * 260);
    [523, 659, 784, 1047, 784, 1047].forEach((f, i) => nota(f, f, 0.16, 1 + i * 0.12, 'square'));
    setTimeout(() => { if (!mudo && audio?.state === 'running') Voces.decir(audio, e, 'euforia', 0.9); }, 1700);
  }

  // Quién trae el pleito: 'furia' el que perdió la última, 'presumido' el que la ganó
  function caras(a, b) {
    const ra = con(a, b), rb = con(b, a); if (!ra && !rb) return null;
    const debe = ra ? ra.d > 0 : !rb.d; return debe ? ['furia', 'presumido'] : ['presumido', 'furia'];
  }
  const negro = new THREE.MeshBasicMaterial({ color: 0x1a1420 });
  function cejas(m, cara) {
    m.ojos.forEach((o, i) => {
      const r = o.userData.r || 0.15, uno = Math.abs(o.position.x) < 0.02, lado = uno ? 0 : o.position.x < 0 ? 1 : -1, alza = cara === 'presumido' && (lado < 0 || uno);
      const c = new THREE.Mesh(new THREE.BoxGeometry(r * 1.75, r * 0.36, r * 0.3), negro); c.name = 'ceja';
      c.position.copy(o.position); c.position.y += r * (alza ? 1.6 : cara === 'furia' ? 1.05 : 1.1); c.position.z += r * 0.62; c.position.x += lado * r * 0.22;
      c.rotation.z = cara === 'furia' ? lado * -0.45 : alza ? 0.22 : -0.05; o.parent.add(c);
    });
  }
  function encarar(criaturas, modelos, yo = 0) { // pone las caras y regresa el letrero de entrada
    const [a, b] = criaturas; if (!a || !b) return ''; const k = caras(a, b); if (!k) return '';
    modelos.forEach((m, i) => m.ojos && cejas(m, k[i]));
    const e = criaturas[yo], o = criaturas[1 - yo], r = con(e, o), furioso = criaturas[k.indexOf('furia')];
    setTimeout(() => { if (!mudo && audio?.state === 'running') Voces.decir(audio, furioso, 'enojo', 0.9); }, 350);
    if (k[yo] !== 'furia') return `${nombre(o)} quiere la revancha.`;
    return r?.de ? `¡Por ${r.de}!` : r?.d > 1 ? `${nombre(o)} te ganó ${r.d} seguidas.` : `¡La revancha contra ${nombre(o)}!`;
  }

  // --- Pelea arcade ---
  const antesLucha = window.empezarLucha;
  window.empezarLucha = (a, b, red) => {
    antesLucha(a, b, red); const L = lucha; if (!L || L.jefe) return;
    const n = deArena(L.p[1].e); if (n) { L.p[1].m.nombre = n; $('vidas').children[1].firstChild.textContent = n; }
    L.previa = encarar(L.p.map(f => f.e), L.p.map(f => f.m), L.yo); if (L.previa) { if (red !== 'visita') L.intro += 1.2; const i = caras(L.p[0].e, L.p[1].e).indexOf('furia'); letrero('¡Grrr!', i, true); }
  };
  const antesFin = window.terminarLucha;
  window.terminarLucha = forzado => { antesFin(forzado); const L = lucha; if (!L || L.jefe || L.saldada) return; L.saldada = true; $('info').textContent += fin(L.p[L.yo].e, L.p[1 - L.yo].e, L.fin === L.yo); };
  // --- Pelea automática ---
  const antesAuto = window.arrancar;
  window.arrancar = (datos, quienes, ...x) => { antesAuto(datos, quienes, ...x); const yo = mio(quienes[0].id) === quienes[0] ? 0 : 1, s = encarar(quienes, pelea.modelos, yo); if (s) { $('info').textContent = s; letrero('¡Grrr!', caras(...quienes).indexOf('furia'), true); } };
  const finAuto = (quienes, g) => { const yo = mio(quienes[0].id) === quienes[0] ? 0 : 1; return fin(quienes[yo], quienes[1 - yo], g === yo); };
  // --- Gato y piedra, papel o tijera ---
  const antesSerie = window.mostrarSerie;
  window.mostrarSerie = (juego, criaturas, ...x) => { antesSerie(juego, criaturas, ...x); if (partida) encarar(criaturas, partida.modelos, mio(criaturas[0].id) ? 0 : 1); };

  // --- Los salvajes que te ganaron andan por ahí ---
  const revivir = r => ({ ...salvaje.nuevo(r.s), id: r.i });
  function vuelve(e) { const l = (e?.riv || []).filter(r => r.w && Math.random() < (r.d ? 0.4 : 0.12)); return l.length ? revivir(alguno(l)) : null; }
  const pendientes = e => (e?.riv || []).filter(r => r.w && r.d);
  function opciones() { // en la arcade se puede ir directo por la revancha
    const e = mio(+$('a0').value), s = $('a1'); s.querySelectorAll('[value^=rev]').forEach(o => o.remove());
    pendientes(e).sort((a, b) => b.t - a.t).slice(0, 4).forEach((r, i) => s.add(new Option(`Revancha: ${r.n}`, 'rev' + r.i), 1 + i));
  }
  $('arcade').addEventListener('click', () => { const a = $('a0'); if ([...a.options].some(o => o.value === String(Juego.s.id))) a.value = Juego.s.id; opciones(); }); // entra el que estás cuidando
  $('a0').addEventListener('change', opciones);
  const elegido = (e, v) => { const r = v.startsWith('rev') && pendientes(e).find(x => 'rev' + x.i === v); return r ? revivir(r) : null; };

  // --- Para el diario, la plática y la herencia ---
  const peor = e => (e.riv || []).filter(r => r.d).sort((a, b) => b.d - a.d || b.t - a.t)[0];
  const lista = e => [...(e.riv || [])].sort((a, b) => b.t - a.t).map(r => `${r.d ? '✕' : '★'} ${r.n}: ${r.g} a ${r.p}${r.de ? ` (hay que vengar a ${r.de})` : r.d ? ' (le debe una)' : ''}`);
  const legado = e => { const r = peor(e); return r ? { i: r.i, s: r.s, n: r.n, ...(r.w && { w: 1 }) } : null; };
  function heredar(e, r, de) { if (!r || !Number.isFinite(r.i) || r.i === e.id || e.riv?.length) return ''; e.riv = [{ i: r.i, s: +r.s || 0, n: String(r.n).slice(0, 40), g: 0, p: 0, d: 1, t: Date.now(), de: String(de).slice(0, 40), ...(r.w && { w: 1 }) }]; return ` Y un pleito pendiente con ${r.n}.`; }
  return { fin, finAuto, vuelve, elegido, peor, lista, legado, heredar, caras, cejas, con };
})();
