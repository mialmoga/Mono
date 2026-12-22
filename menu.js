// Paneles dentro de la pantalla y botones A / B / C
function irA(pestana) {
  cerrar(); $('retar').hidden = $('jugar').hidden = true;
  if (pestana !== 'jugar' && pestana !== 'pelear') $('red').hidden = true;
  document.querySelectorAll('section[data-tab]').forEach(s => s.hidden = !s.dataset.tab.split(' ').includes(pestana));
  document.querySelectorAll('nav button').forEach(b => b.setAttribute('aria-pressed', b.dataset.ir === pestana));
  $('panel').hidden = !pestana; $('panel').scrollTop = 0;
  lcd();
}
const abierta = () => document.querySelector('nav button[aria-pressed=true]')?.dataset.ir || null;
document.querySelectorAll('nav button').forEach(b => b.onclick = () => { if (!ocupado()) irA(abierta() === b.dataset.ir ? null : b.dataset.ir); });
$('acciones').addEventListener('click', () => { if (abierta()) irA(null); }, true);

let foco = null;
const visibles = q => [...document.querySelectorAll(q)].filter(e => e.offsetParent && !e.disabled);
function opciones() {
  if ($('libreta') && !$('libreta').hidden) return visibles('#libreta button, #libreta summary');
  if ($('mesa') && !$('mesa').hidden) return visibles('#mesa button');
  if (pelea || lucha || laber) return visibles('#salir');
  if (partida) return visibles('#jugadas button, #fin');
  if (!$('panel').hidden) return visibles('#panel button, #panel select');
  if ($('comidas') && !$('comidas').hidden) return visibles('#comidas button');
  if (!$('entreno').hidden) return visibles('#entreno button');
  return visibles('#modos button, #acciones button, nav button');
}
function enfocar(e) { foco?.classList.remove('foco'); foco = e; e?.classList.add('foco'); e?.scrollIntoView?.({ block: 'nearest' }); }
$('bA').onclick = () => { if (lucha) return; if (lluvia) return moverLluvia(-0.6); const l = opciones(); enfocar(l[(l.indexOf(foco) + 1) % l.length]); nota(660, 660, 0.04); };
$('bB').onclick = () => {
  if (lluvia || lucha) return;
  if (!foco || !opciones().includes(foco)) return caja.click();
  if (foco.tagName === 'SELECT') { foco.selectedIndex = (foco.selectedIndex + 1) % foco.options.length; foco.dispatchEvent(new Event('change')); return; }
  foco.click();
};
$('bC').onclick = () => { if (lucha) return; if (lluvia) return moverLluvia(0.6); enfocar(null); if (!$('entreno').hidden) cerrar(); else if (abierta()) irA(null); };
irA(null);
