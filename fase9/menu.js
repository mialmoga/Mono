// Menú principal: muestra una sección a la vez
function irA(pestana) {
  cerrar(); $('retar').hidden = $('jugar').hidden = true;
  if (pestana === 'cuidar' || pestana === 'guarderia') $('red').hidden = true;
  document.querySelectorAll('section[data-tab]').forEach(s => s.hidden = !s.dataset.tab.split(' ').includes(pestana));
  document.querySelectorAll('nav button').forEach(b => b.setAttribute('aria-pressed', b.dataset.ir === pestana));
  lcd();
}
document.querySelectorAll('nav button').forEach(b => b.onclick = () => irA(b.dataset.ir));
irA('cuidar');
