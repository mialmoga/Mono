// Red primero; si no hay internet, usa la copia guardada
const C='etapa8';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','three.min.js','criatura.js','tipos.js','evoluciones.js','juego.js','peleas.js','qrcode.js','jsQR.js','red.js','juegos.js','juegos-ui.js','efectos.js'])).then(()=>self.skipWaiting())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request).then(r=>{const k=r.clone();caches.open(C).then(c=>c.put(e.request,k));return r})
    .catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
