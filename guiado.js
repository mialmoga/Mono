// El primer día: tu Mono recién nacido te enseña a cuidarlo. Él habla en bebé y abajo sale la traducción.
const Guiado = (() => {
  const boton = txt => [...document.querySelectorAll('#acciones button')].find(b => b.textContent.trim() === txt), nav = x => document.querySelector(`nav [data-ir=${x}]`);
  // [qué dice, qué quiere decir, dónde picarle, qué lo cumple (evento o condición), emoción]
  const PASOS = [
    ['…toc…', 'Hay alguien aquí adentro. Toca el huevo tres veces.', () => caja, () => Juego.s.nacida, null],
    ['¿Gugu?', 'Hola. ¿Tú eres mi humano? Tócame tantito.', () => caja, 'mimo', 'curioso'],
    ['¡Ñam ñam!', 'Tengo hambre. Pícale a la manzana y dame algo rico.', () => $('comidas')?.hidden === false ? $('comidas').querySelector('button') : boton('Comer'), 'comer', 'hambre'],
    ['¡Yiii!', '¡Ahora a jugar! Pícale a la pelota.', () => boton('Jugar'), 'jugar', 'euforia'],
    ['Aba ba…', 'En el corazón ves cómo me siento y cuánto te quiero.', () => nav('cuidar'), () => document.querySelector('nav [data-ir=cuidar]').getAttribute('aria-pressed') === 'true', 'mimo'],
    ['¿Tatá?', 'Me dio curiosidad el mundo. Vamos a Explorar.', () => $('panel').hidden || $('explorar').offsetParent === null ? nav('jugar') : $('explorar'), 'explorar', 'curioso'],
    ['¡Bu bu!', 'Si te vas, voy a tocar el vidrio hasta que vuelvas. Y en la casita, hasta abajo, está Crear respaldo: guárdame ahí.', () => null, 'leido', 'feliz']
  ];
  const caja2 = Object.assign(document.createElement('div'), { id: 'profe', hidden: true }); $('lcd').append(caja2);
  let paso = -1, dedo = null, espera = 0, visto = -1;
  const activo = () => paso >= 0;
  function guardarPaso() { bolsa.guiado = paso < 0 ? 'ya' : paso; guardarBolsa(); }
  function senalar(e) { if (dedo === e) return; dedo?.classList.remove('senala'); dedo = e; e?.classList.add('senala'); }
  function acabar(premio) { paso = -1; guardarPaso(); senalar(null); caja2.hidden = true; $('lcd').classList.remove('conprofe'); if (premio) { bolsa.monedas += 15; guardarBolsa(); sonar('nace'); corazones(5); decir('¡Ya sabes cuidarlo! +15 monedas'); lcd(); } }
  function pintar() {
    const [dice, quiere, , , emo] = PASOS[paso], b = (x, f) => Object.assign(document.createElement('button'), { textContent: x, onclick: f });
    caja2.replaceChildren(Object.assign(document.createElement('b'), { textContent: dice }), Object.assign(document.createElement('p'), { textContent: quiere }), paso === PASOS.length - 1 ? b('¡Va!', () => cumplir()) : b('Saltar', () => acabar(false)));
    caja2.classList.remove('entra'); void caja2.offsetWidth; caja2.classList.add('entra'); if (emo && Juego.s.nacida && !mudo && audio?.state === 'running') Voces.decir(audio, Juego.s, emo, 0.8);
  }
  function cumplir() { if (paso === PASOS.length - 1) return acabar(true); paso++; espera = t + (paso === 1 ? 4.5 : 1.8); guardarPaso(); }
  const eventoAntes = window.evento;
  window.evento = (n, ...x) => { eventoAntes?.(n, ...x); if (activo() && t > espera && (PASOS[paso][3] === n || PASOS[paso][3] === 'comer' && n === 'dulce')) cumplir(); };
  function cuadro() {
    if (!activo()) return;
    if (Juego.s.muerta || Juego.s.nacida && Juego.s.durmiendo) return void (caja2.hidden = true, senalar(null));
    const listo = t > espera && !ocupado() && !window.asomado?.() && !despide, cond = PASOS[paso][3];
    if (listo && typeof cond === 'function' && cond()) return cumplir();
    if (caja2.hidden === listo) caja2.hidden = !listo; $('lcd').classList.toggle('conprofe', listo);
    if (!listo) return senalar(null); if (visto !== paso) { visto = paso; pintar(); } senalar(PASOS[paso][2]());
  }
  function empezar(p = 1) { visto = -1; paso = Juego.s.nacida ? Math.max(1, p) : 0; espera = t + 0.6; guardarPaso(); }
  if (bolsa.guiado === undefined) { if (Juego.todas.length === 1 && !Juego.s.nacida && !Juego.caja.length) window.Estreno = true; /* prologo.js, que se carga después, pregunta la historia */ else { bolsa.guiado = 'ya'; guardarBolsa(); } }
  else if (Number.isInteger(bolsa.guiado) && bolsa.guiado >= 0 && bolsa.guiado < PASOS.length) empezar(bolsa.guiado);
  return { cuadro, empezar, get paso() { return paso; } };
})();
