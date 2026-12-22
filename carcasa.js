// Ajuste al tamaño del teléfono, pantalla LCD/color y vista grande del QR
function ajustar() {
  const st = $('stage'), k = Math.min(1, (innerHeight - 12) / st.offsetHeight, (innerWidth - 12) / st.offsetWidth);
  st.style.transform = `translate(-50%,-50%) scale(${k})`;
}
addEventListener('resize', ajustar); document.fonts?.ready.then(ajustar); ajustar();
let lcdVerde = false;
try { lcdVerde = localStorage.getItem('mono-lcd') === '1'; } catch {}
function pintarModo() { $('lcd').classList.toggle('mono', lcdVerde); $('modo').textContent = 'PANTALLA: ' + (lcdVerde ? 'LCD' : 'COLOR'); }
$('modo').onclick = () => { lcdVerde = !lcdVerde; try { localStorage.setItem('mono-lcd', lcdVerde ? '1' : '0'); } catch {} pintarModo(); };
pintarModo();
new MutationObserver(() => $('redaviso').textContent = $('redestado').textContent).observe($('redestado'), { childList: true });
$('cerrargrande').onclick = () => $('cortar').click();
