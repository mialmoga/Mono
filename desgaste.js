// Las cosas de verdad se gastan: los accesorios que se compran tienen días de uso y luego se llevan a arreglar.
// Un día cuenta solo si jugaste con él puesto. Lo que llega de regalo o por logro no se gasta, porque no se vende.
// bolsa.uso = { accesorio: días usados }; al pasarse de su vida queda gastado.
window.Desgaste = (() => {
  const articulo = id => ARTICULOS.find(a => a[0] === id);
  const vida = id => !articulo(id)?.[2] ? Infinity : Pro.es(id) ? 60 : 15;
  const usado = id => bolsa.uso?.[id] || 0, queda = id => vida(id) - usado(id), gastado = id => bolsa.comprados.includes(id) && queda(id) < 0;
  const costo = id => Math.ceil(articulo(id)[2] / 2);
  // lo que se lee debajo de cada accesorio
  const dice = id => gastado(id) ? `Arreglar $${costo(id)}` : queda(id) === Infinity ? '' : queda(id) === 0 ? 'último día' : `${queda(id)} ${queda(id) === 1 ? 'día' : 'días'}`;
  function arreglar(id) {
    if (!gastado(id)) return true; const falta = costo(id) - bolsa.monedas;
    if (falta > 0) { decir(`Arreglarlo cuesta ${costo(id)}. Te ${falta === 1 ? 'falta 1 moneda' : `faltan ${falta} monedas`}.`); sonar('no'); lcd(); return false; }
    bolsa.monedas -= costo(id); delete bolsa.uso[id]; guardarBolsa(); sonar('nace'); brindis(`¡${articulo(id)[1]}: como nuevo!`); return true;
  }
  function quitar(id) { // se le quita a quien lo traiga
    for (const e of [...Juego.todas, ...Juego.caja]) if (e.acc === id) e.acc = null;
    Juego.guardar(); armar(); lcd();
  }
  // Llevamos un minuto con él puesto: hoy cuenta
  function contar(id) {
    if (bolsa.usoDia?.f !== hoy()) bolsa.usoDia = { f: hoy(), ids: [] };
    if (bolsa.usoDia.ids.includes(id) || vida(id) === Infinity) return;
    bolsa.usoDia.ids.push(id); bolsa.uso = { ...bolsa.uso, [id]: usado(id) + 1 }; guardarBolsa(); const q = queda(id), n = articulo(id)[1];
    if (q < 0) { quitar(id); sonar('no'); brindis(`Se gastó: ${n}. Arréglalo en la tienda por ${costo(id)}.`); }
    else if (q === 3) brindis(`${n}: le quedan 3 días de uso.`); else if (q === 0) brindis(`${n}: hoy es su último día.`);
  }
  let puesto = null, segundos = 0;
  function pasa(s = 5) {
    const e = Juego.s; if (document.hidden || window.enOtroLado?.() || !window.escenarioListo || ocupado() || !e?.nacida || e.muerta) return;
    for (const id of Object.keys(bolsa.uso || {})) if (!bolsa.comprados.includes(id)) delete bolsa.uso[id]; // lo que ya no es tuyo no se apunta
    const id = Ridiculo.trae(e); if (!id || id !== e.acc || !bolsa.comprados.includes(id)) { puesto = null; return; }
    if (gastado(id)) return quitar(id);
    if (id !== puesto) { puesto = id; segundos = 0; } if ((segundos += s) >= 60) contar(id);
  }
  setInterval(pasa, 5000);
  return { vida, queda, gastado, costo, dice, arreglar, pasa };
})();
