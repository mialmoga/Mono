// El MoNo en un solo archivo, para pasarlo a otro teléfono donde no hay internet: se manda por Quick Share o Bluetooth y se abre con Chrome.
// La webapp junta lo que ya tiene guardado, lo comprime y lo mete en un HTML. El que lo recibe también puede pasarlo.
// Cuando hay internet, la versión suelta ofrece llevarse al Mono a la página de siempre: viaja dentro del enlace.
window.PIEZA = p => window.SUELTO ? SUELTO.url(p) : p;
window.Suelto = (() => {
  const CASA = 'https://mialmoga.github.io/Mono/', NOMBRE = 'MoNo.html', suelto = !!window.SUELTO, FUERA = /^(sw\.js|manifest|shoots\/|mano\/|icono-(512|lleno-512))/;
  const flujo = (b, T) => new Response(new Blob([b]).stream().pipeThrough(new T('gzip'))), a64 = b => { let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s); }, de64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

  // Esto es lo único que va sin comprimir. Se copia tal cual al archivo, así que no puede usar nada de afuera.
  async function arranque() {
    const dice = document.getElementById('dice');
    try {
      const carga = document.getElementById('carga64').textContent.trim(), b = Uint8Array.from(atob(carga), c => c.charCodeAt(0));
      const A = JSON.parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text()), urls = {};
      const tipo = p => ({ js: 'text/javascript', css: 'text/css', html: 'text/html', woff2: 'font/woff2', png: 'image/png' })[p.split('.').pop()] || 'application/octet-stream', texto = p => A[p].t, datos = p => `data:${tipo(p)};base64,${A[p].b}`;
      const S = window.SUELTO = { carga, texto, datos, url: p => urls[p] ??= URL.createObjectURL(new Blob([A[p].t ?? Uint8Array.from(atob(A[p].b), c => c.charCodeAt(0))], { type: tipo(p) })) };
      const letras = (css, de = '') => css.replace(/url\((['"]?)([\w./-]+\.woff2)\1\)/g, (_, q, p) => `url(${datos(de + p)})`), cierra = '<' + '/script>';
      // el microscopio vive en su propia hoja: va completo, con sus letras y con el mismo Three
      S.microscopio = () => letras(texto('microscopio/'), 'microscopio/').replace('<script src="../three.min.js">' + cierra, () => `<script src="${S.url('three.min.js')}">` + cierra);
      const h = texto('index.html').replace('<link rel="stylesheet" href="estilo.css">', () => `<style>${letras(texto('estilo.css'))}</style>`).replace(/<link rel="manifest"[^>]*?>/, '').replace(/(<link rel="(?:icon|apple-touch-icon)" href=")([^"]+)/g, (_, a, p) => A[p] ? a + datos(p) : a + 'data:,')
        .replace(/<script src="([^"]+)"><\/script>/g, (_, p) => '<script>' + texto(p).replace(/<\/script/gi, '<\\/script').replace(new RegExp('<!' + '--', 'g'), '<\\!' + '--') + '\n' + cierra);
      document.open(); document.write(h); document.close();
    } catch (e) { console.error(e); const es = /^es/i.test(navigator.language); dice.textContent = window.DecompressionStream ? es ? 'El archivo llegó incompleto. Pide que te lo manden otra vez.' : 'The file arrived incomplete. Ask them to send it again.' : es ? 'Tu navegador es muy viejito para el MoNo. Ábrelo con Chrome actualizado.' : 'Your browser is too old for MoNo. Open it with an updated Chrome.'; }
  }
  const envolver = carga => `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no"><title>MoNo · Monster Noises</title><style>body{margin:0;height:100vh;display:grid;place-items:center;background:#1c1b29;color:#fffbe8;font:18px system-ui,sans-serif;text-align:center}#carga64{display:none}p{padding:24px}</style></head><body><p id="dice">MoNo…</p><script type="text/plain" id="carga64">${carga}<` + `/script><script>(${arranque})()<` + '/script></body></html>';

  async function piezas() { // de lo que ya guardó el teléfono; si no hay copia guardada, de la red
    const base = new URL('./', location.href).href, limpia = u => { const x = new URL(u); return x.search || !x.href.startsWith(base) ? null : x.pathname.slice(new URL(base).pathname.length) || 'index.html'; }, A = {};
    let cajon = null, lista = []; try { const n = (await caches.keys()).filter(x => /^mono-\d+$/.test(x)).sort((a, b) => b.slice(5) - a.slice(5))[0]; if (n) { cajon = await caches.open(n); lista = (await cajon.keys()).map(q => limpia(q.url)); } } catch {}
    if (!lista.includes('three.min.js')) { cajon = null; lista = JSON.parse((await (await fetch('sw.js')).text()).match(/addAll\((\[[^\]]*\])/)[1]).map(x => x === './' ? 'index.html' : x); }
    lista = [...new Set(lista)].filter(p => p && !FUERA.test(p) && p !== 'microscopio/index.html');
    await Promise.all(lista.map(async p => { const u = base + p, r = cajon && (await cajon.match(u) || p === 'index.html' && await cajon.match(base)) || await fetch(u); if (!r.ok) throw new Error(p); A[p] = /\.(js|css|html)$|\/$/.test(p) ? { t: await r.text() } : { b: a64(new Uint8Array(await r.arrayBuffer())) }; }));
    return A;
  }
  let hecho = null;
  const armar = () => hecho ??= (async () => { const carga = suelto ? SUELTO.carga : a64(new Uint8Array(await flujo(JSON.stringify(await piezas()), CompressionStream).arrayBuffer())); return new File([envolver(carga)], NOMBRE, { type: 'text/html' }); })().catch(e => { hecho = null; throw e; });

  // --- Pasarlo ---
  const el = (tag, texto, clase) => { const o = document.createElement(tag); if (texto) o.textContent = texto; if (clase) o.className = clase; return o; }, boton = (texto, f, clase) => { const b = el('button', texto, clase); b.onclick = f; return b; };
  const bajar = f => { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = NOMBRE; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); };
  function pasar() {
    const l = el('ol'), manda = boton('Juntando todo…', null, 'grande'), guarda = boton('Guardar archivo'), pie = el('div', '', 'pie'); manda.disabled = guarda.disabled = true;
    for (const x of ['Mándale el archivo por Quick Share o Bluetooth.', 'Que lo abra con Chrome. Siempre desde el mismo lugar, para que encuentre a su Mono.', 'Para jugar juntos, prende tu hotspot y que se conecte. No hace falta internet.', 'Los dos entren a Jugar, Otro teléfono, Conectar.']) l.append(el('li', x));
    pie.append(guarda, boton('Cerrar', Mudanza.quitar)); Mudanza.abrir('Pásale el MoNo', el('p', 'Todo el juego en un archivo. Sin internet y sin instalar nada.'), l, manda, pie);
    setTimeout(() => armar().then(f => {
      const puede = navigator.canShare?.({ files: [f] }); manda.disabled = guarda.disabled = false; manda.textContent = `${puede ? 'Mandar' : 'Guardar'} ${NOMBRE} (${(f.size / 1048576).toFixed(1)} MB)`; if (!puede) guarda.remove();
      manda.onclick = () => puede ? navigator.share({ files: [f] }).catch(e => { if (e.name !== 'AbortError') { bajar(f); brindis('Quedó en tus descargas. Mándalo desde ahí.'); } }) : bajar(f); guarda.onclick = () => bajar(f);
    }).catch(e => { console.error(e); manda.textContent = 'No se pudo. Abre el MoNo una vez con internet.'; }), 60);
  }
  const invita = boton('Pásale el MoNo', pasar, 'cuadro ancho'); invita.id = 'pasarmono'; invita.style.setProperty('--ico', iconoMono('recado')); invita.dataset.dice = 'Sin internet y sin instalar nada'; $('red').before(invita);

  // --- Del archivo suelto a la página ---
  const enlace = async () => CASA + '#mudanza=' + a64(new Uint8Array(await flujo(Mudanza.paquete(), CompressionStream).arrayBuffer())).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const conInternet = () => navigator.onLine ? fetch(CASA + 'icono-aviso.png', { cache: 'no-store' }).then(r => r.ok && /image/.test(r.headers.get('content-type')), () => false) : Promise.resolve(false); // el hotspot sin datos también dice «en línea»
  const nota_ = x => { bolsa.suelto = { ...bolsa.suelto, ...x }; guardarBolsa(); }, nacidos = () => Juego.todas.some(e => e.nacida); let salio = false;
  async function irse() {
    if (!await conInternet()) { sonar('no'); return brindis('Todavía no hay internet. Tu Mono está bien aquí.'); }
    const u = await enlace(); nota_({ mando: Date.now(), vive: 0 }); salio = true; Mudanza.quitar(); location.href = u;
  }
  function ofrecer() {
    const pie = el('div', '', 'pie'); pie.append(boton('Luego', () => { nota_({ luego: Date.now() + 864e5 }); Mudanza.quitar(); }));
    Mudanza.abrir('¡Ya hay internet!', el('p', 'Llévate a tu Mono a la página del juego, con todas sus cosas. Allá se actualiza solo, tiene cámara y no depende de este archivo.'), boton('Mudarme', irse, 'grande'), pie);
  }
  function llego() {
    const pie = el('div', '', 'pie'); pie.append(boton('Todavía no', () => { nota_({ mando: 0, luego: Date.now() + 36e5 }); Mudanza.quitar(); }));
    Mudanza.abrir('¿Llegó tu Mono?', el('p', 'Si ya lo viste en la página, sigue jugando allá. El de aquí se quedó atrás.'), boton('Sí, ya vive allá', () => { nota_({ mando: 0, vive: Date.now() }); vive(); }, 'grande'), pie);
  }
  function vive() {
    const pie = el('div', '', 'pie'); pie.append(boton('Jugar aquí de todos modos', () => { nota_({ vive: 0, luego: Date.now() + 2 * 864e5 }); Mudanza.quitar(); }));
    Mudanza.abrir('Tu Mono ya vive en la página', el('p', 'Ya puedes borrar este archivo. Si allá lo pones en tu pantalla de inicio, lo tienes a la mano.'), boton('Ir a la página', () => location.href = CASA, 'grande'), pie);
  }
  if (suelto) {
    const b = boton('Mudarme a la página', irse); b.id = 'mudarsuelto'; $('ultimorespaldo').after(b);
    let toca = 0; const libre = () => Mudanza.quieto() && $('duelo').hidden && getComputedStyle($('grande')).display === 'none'; // ni a media conexión ni con un amigo enfrente
    const ver = async () => { if (!libre()) return; const q = bolsa.suelto || {}; if (q.vive) return vive(); if (q.mando && !salio) return llego(); if (salio || !nacidos() || Date.now() < (q.luego || 0) || Date.now() < toca) return; toca = Date.now() + 6e4; if (await conInternet() && libre()) ofrecer(); };
    setInterval(ver, 3000); addEventListener('pageshow', () => salio = false); document.addEventListener('visibilitychange', () => { if (!document.hidden) salio = false; });
  } else {
    // llega uno que venía en un archivo suelto
    const recibir = async () => {
      const m = location.hash.match(/^#mudanza=([\w-]+)$/); if (!m) return; history.replaceState(null, '', location.pathname + location.search); let texto;
      try { texto = await flujo(de64(m[1].replace(/-/g, '+').replace(/_/g, '/')), DecompressionStream).text(); Juego.leer(texto); } catch { return brindis('El enlace llegó incompleto. Pícale otra vez a Mudarme.'); }
      const cada = setInterval(() => { if (!window.escenarioListo || ocupado()) return; clearInterval(cada); nacidos() ? Mudanza.seguro(texto) : Mudanza.traer(texto); }, 300);
    };
    recibir(); addEventListener('hashchange', recibir);
  }
  return { armar, pasar, enlace, ofrecer, suelto };
})();
