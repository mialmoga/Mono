// La Caja: guarda Monos sin que pase el tiempo
function pintarCaja() {
  const titulo = document.createElement('p');
  titulo.textContent = Juego.caja.length ? `En la Caja: ${Juego.caja.length}. Toca uno para sacarlo.` : 'La Caja está vacía.';
  const rejilla = document.createElement('div'); rejilla.className = 'cromos';
  for (const e of Juego.caja) {
    const b = document.createElement('button'); b.className = 'articulo';
    b.append(e.nacida ? retrato(e) : Object.assign(document.createElement('b'), { textContent: '?' }), Object.assign(document.createElement('span'), { textContent: e.nacida ? nombreDe(e) : 'Huevo' }),
      Object.assign(document.createElement('small'), { textContent: e.nacida ? Juego.fase(e) : '' }));
    b.onclick = () => {
      if (!Juego.sacar(e.id)) { decir(`La guardería está llena (${Juego.MAX}).`); return lcd(); }
      $('caja').hidden = true; cambiar(); sonar('nace'); decir(e.nacida ? `${nombreDe(e)} salió de la Caja.` : 'El huevo salió de la Caja.'); lcd();
    };
    rejilla.append(b);
  }
  $('caja').replaceChildren(titulo, rejilla);
}
$('vercaja').onclick = () => {
  $('cria').hidden = $('album').hidden = $('tienda').hidden = true;
  $('caja').hidden = !$('caja').hidden;
  if (!$('caja').hidden) { pintarCaja(); $('caja').scrollIntoView(); }
};
$('encajar').onclick = () => {
  const nombre = Juego.s.nacida ? c.nombre : '';
  if (!Juego.encajar()) { decir('Solo se guardan Monos ya nacidos.'); return lcd(); }
  $('caja').hidden = true; cambiar(); sonar('mimo'); decir(`${nombre} está a salvo en la Caja.`); lcd();
};
for (const b of document.querySelectorAll('nav button, #criar, #veralbum, #vertienda')) b.addEventListener('click', () => $('caja').hidden = true);
