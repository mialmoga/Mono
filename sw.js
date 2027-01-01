// Red primero; sin internet usa la copia guardada
const C='mono-160';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(["./", "ingles.js", "idioma.js", "carcasa.js", "casco.js", "aviones.js", "rutas.js", "patos.js", "escondidas.js", "pintura.js", "bandos.js", "conamigos.js", "tarjetero.js", "clones.js", "tapices.js", "neon.js", "avisos.js", "drama.js", "suelto.js", "edad.js", "licencias.js", "ganas.js", "prologo.js", "adopcion.js", "icono-aviso.png", "tardi.js", "vilano-adn.js", "vilano.js", "visita.js", "gotita.js", "microscopio/", "microscopio/barlow-latin-500-normal.woff2", "microscopio/barlow-latin-600-normal.woff2", "desgaste.js", "combo.js", "mudanza.js", "menus.js", "brillos.js", "crianza.js", "fuente.woff2", "premios.js", "anima.js", "arcade.js", "duelo.js", "cerebro.js", "mente.js", "poderes.js", "misiones.js", "navidad.js", "pueblo.js", "comidas.js", "torneo.js", "huerto.js", "inventario.js", "mesa.js", "amigos.js", "trueque.js", "look.js", "jefe.js", "diario.js", "musica.js", "evolucion.js", "mar.js", "carta.js", "kartito.js", "garage.js", "graficos.js", "carreras.js", "magia.js", "foto.js", "guia.js", "clima.js", "mente-ui.js", "laberinto.js", "mapa.js", "caja.js", "vida.js", "criatura.js", "facciones.js", "mundo.js", "escenario.js", "voces.js", "vinculo.js", "espera.js", "surf.js", "surf/motor.js", "surf/escuela.js", "surf/rolas.js", "surf/tres-pos.js", "surf/surf.html", "surf/orbitron-latin-700-normal.woff2", "surf/orbitron-latin-900-normal.woff2", "surf/share-tech-mono-latin-400-normal.woff2", "minijuegos.js", "cartas.js", "pro.js", "fiestas.js", "rivales.js", "reto.js", "travesuras.js", "espectros.js", "secretas.js", "chismes.js", "pelucas.js", "ridiculo.js", "final.js", "guiado.js", "pueblito.js", "huevo.js", "estilo.css", "efectos.js", "evoluciones.js", "icono-192.png", "icono-lleno-192.png", "icono-lleno-512.png", "icono-512.png", "index.html", "jsQR.js", "juego.js", "juegos-ui.js", "juegos.js", "manifest.webmanifest", "menu.js", "peleas.js", "qrcode.js", "red.js", "three.min.js", "tipos.js"])).then(()=>self.skipWaiting())));
// al estrenar versión se tiran las copias de las anteriores; las carcasas y la mano tienen su propio cajón
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(n=>/^mono-\d+$/.test(n)&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method==='POST'&&new URL(e.request.url).searchParams.has('compartido'))return e.respondWith((async()=>{ // una imagen compartida desde otra app
    const f=(await e.request.formData()).get('imagen');if(f)await(await caches.open('mono-llego')).put('llego',new Response(f));return Response.redirect('./?llego',303)})());
  if(e.request.method!=='GET')return;
  // lo de la mano pesa: se baja una vez y ya
  if(e.request.url.startsWith(new URL('mano/',self.registration.scope).href))return e.respondWith(caches.open('mono-mano').then(async c=>{const ya=await c.match(e.request);if(ya)return ya;const r=await fetch(e.request);if(r.ok)c.put(e.request,r.clone());return r}));
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r})
    .catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
// --- Un aviso al día (avisos.js deja escrito qué decir) ---
const HORA=36e5;
async function avisar(que){
  const c=await caches.open('mono-avisos'),r=await c.match('avisos-estado');if(!r)return;const d=await r.json();if(!d.si)return;
  const ya=Date.now(),h=new Date().getHours(),fuera=(ya-d.visto)/HORA,pon=(a,b,id)=>self.registration.showNotification(a,{body:b,tag:'mono-dia',silent:true,icon:'icono-192.png',badge:'icono-aviso.png',data:{id}});
  if(que==='hola')return pon(d.hola?.a||'Así de chiquito te aviso',d.hola?.b||'Uno al día, y si ya jugaste, ninguno.');
  if(que==='adios')return pon(d.adios.a,d.adios.b);
  const m=(d.dias||[]).reduce((a,x)=>!a||Math.abs(x.h-fuera)<Math.abs(a.h-fuera)?x:a,null);
  if(que==='hoy')return m&&pon(m.a,m.b,m.id);
  if(h<9||h>=21||fuera<14||ya-d.ultimo<20*HORA||d.van>=4)return; // de noche no, si ya jugaste no, y tras la despedida silencio
  if((await self.clients.matchAll({type:'window'})).some(v=>v.visibilityState==='visible'))return;
  if(d.van<3&&!m)return;
  await(d.van<3?pon(m.a,m.b,m.id):pon(d.adios.a,d.adios.b));
  await c.put('avisos-estado',new Response(JSON.stringify({...d,van:d.van+1,ultimo:ya})));
}
self.addEventListener('periodicsync',e=>{if(e.tag==='mono-dia')e.waitUntil(avisar())});
self.addEventListener('message',e=>{if(e.data?.aviso)e.waitUntil(avisar(e.data.aviso))});
self.addEventListener('notificationclick',e=>{e.notification.close();const id=e.notification.data?.id;e.waitUntil((async()=>{
  const v=(await self.clients.matchAll({type:'window'}))[0];if(v){await v.focus();if(id)v.postMessage({abrir:id});return}
  return self.clients.openWindow(id?'./?mono='+encodeURIComponent(id):'./')})())});
