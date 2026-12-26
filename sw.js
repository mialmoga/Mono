// Red primero; sin internet usa la copia guardada
const C='mono-111';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(["./", "carcasa.js", "casco.js", "aviones.js", "rutas.js", "combo.js", "mudanza.js", "menus.js", "brillos.js", "crianza.js", "fuente.woff2", "premios.js", "anima.js", "arcade.js", "duelo.js", "cerebro.js", "mente.js", "poderes.js", "misiones.js", "navidad.js", "pueblo.js", "comidas.js", "torneo.js", "huerto.js", "inventario.js", "mesa.js", "amigos.js", "trueque.js", "look.js", "jefe.js", "diario.js", "musica.js", "evolucion.js", "mar.js", "carta.js", "carreras.js", "magia.js", "foto.js", "guia.js", "clima.js", "mente-ui.js", "laberinto.js", "mapa.js", "caja.js", "vida.js", "criatura.js", "facciones.js", "mundo.js", "escenario.js", "voces.js", "vinculo.js", "minijuegos.js", "cartas.js", "pro.js", "fiestas.js", "rivales.js", "reto.js", "travesuras.js", "espectros.js", "secretas.js", "chismes.js", "ridiculo.js", "final.js", "guiado.js", "pueblito.js", "huevo.js", "estilo.css", "efectos.js", "evoluciones.js", "icono-192.png", "icono-lleno-192.png", "icono-lleno-512.png", "icono-512.png", "index.html", "jsQR.js", "juego.js", "juegos-ui.js", "juegos.js", "manifest.webmanifest", "menu.js", "peleas.js", "qrcode.js", "red.js", "three.min.js", "tipos.js"])).then(()=>self.skipWaiting())));
self.addEventListener('fetch',e=>{
  if(e.request.method==='POST'&&new URL(e.request.url).searchParams.has('compartido'))return e.respondWith((async()=>{ // una imagen compartida desde otra app
    const f=(await e.request.formData()).get('imagen');if(f)await(await caches.open('mono-llego')).put('llego',new Response(f));return Response.redirect('./?llego',303)})());
  if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r})
    .catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
