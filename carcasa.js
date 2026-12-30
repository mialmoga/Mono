// Ajuste al tamaño del teléfono, pantalla LCD/color y vista grande del QR
function ajustar() {
  const st = $('stage'), k = Math.min(1, (innerHeight - 12) / st.offsetHeight, (innerWidth - 12) / st.offsetWidth);
  st.style.transform = `translate(-50%,-50%) scale(${k})`;
}
addEventListener('resize', ajustar); document.fonts?.ready.then(ajustar); ajustar();
// El engrane guarda los ajustes para que abajo se vea limpio
function abrirAjustes(si) { $('tools').hidden = !si; $('engrane').setAttribute('aria-expanded', si); }
$('engrane').onclick = () => abrirAjustes($('tools').hidden);
addEventListener('pointerdown', e => { if (!e.target.closest('#ajustes')) abrirAjustes(false); });
for (const id of ['foto', 'guia']) $(id).addEventListener('click', () => abrirAjustes(false));
let lcdVerde = false;
try { lcdVerde = localStorage.getItem('mono-lcd') === '1'; } catch {}
function pintarModo() { $('lcd').classList.toggle('mono', lcdVerde); $('modo').textContent = 'PANTALLA: ' + (lcdVerde ? 'LCD' : 'COLOR'); }
$('modo').onclick = () => { lcdVerde = !lcdVerde; try { localStorage.setItem('mono-lcd', lcdVerde ? '1' : '0'); } catch {} pintarModo(); };
pintarModo();
new MutationObserver(() => $('redaviso').textContent = $('redestado').textContent).observe($('redestado'), { childList: true });
$('cerrargrande').onclick = () => window.Bandos?.buscando ? Bandos.dejar() : window.Bandos?.sala ? (Red.cortar(), redInicio(''), $('red').hidden = true) : $('cortar').click();

// Pantalla grande: al Explorar y en el Pueblo el juguete se estira para aprovechar el teléfono
const GRANDE = { lado: 22, arriba: 46, abajo: 158 };
window.altoGrande = () => { const k = Math.min(1, (innerWidth - 12) / 460), libre = (innerHeight - 12) / k - 56 - GRANDE.arriba - GRANDE.abajo - 24; return Math.round(Math.max(392, Math.min(610, libre))); };
let engrandada = false;
function acomodarPantalla() {
  if (window.Prologo?.filma) return; // la película trae su propia medida; al terminar se acomoda todo
  const si = engrandada, r = si ? window.altoGrande() / 392 : 1;
  document.documentElement.style.setProperty('--altolcd', window.altoGrande() + 'px');
  camara.aspect = 1 / r; camara.fov = 2 * Math.atan(Math.tan(35 * Math.PI / 360) * r) * 180 / Math.PI; camara.updateProjectionMatrix();
  if (typeof pintarLook === 'function') { pintarLook(); if (si) { const n = limpio ? render.domElement.width / Math.sqrt(r) : 200; render.setSize(Math.round(n), Math.round(n * r), false); } }
  ajustar();
}
new MutationObserver(() => { const si = document.body.classList.contains('explorando'); if (si !== engrandada) { engrandada = si; acomodarPantalla(); } }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
addEventListener('resize', () => { if (engrandada) acomodarPantalla(); });
