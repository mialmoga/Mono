// Conexión directa entre dos teléfonos (WebRTC sin servidores): se ponen frente a frente y se leen con la cámara de enfrente.
// Los dos hacen lo mismo: enseñan su saludo y buscan el del otro. Entre ellos deciden quién contesta.
// El QR lleva solo el saludo de la conexión; los Monos y todo lo demás viajan después, ya conectados.
// Red.en = { estado(txt), qr(codigo), video (elemento), abierto(), mensaje(obj), cerrado(), visto() }
// Cada hacerRed() es un cable con un teléfono; Red es el de siempre y bandos.js usa otro para el tercero.
function hacerRed() {
  const VERSION = 1, HOLA = 0, RESPUESTA = 1, ESPERA = 20000;
  let pc = null, canal = null, rol = null, flujo = null, yo = 0, aQuien = 0, sordo = false, reloj = 0, vuelta = 0;
  const en = {};

  // --- El saludo en chiquito: de unos 800 caracteres de SDP a unos 100 bytes, para que el QR salga con cuadros grandes ---
  const B45 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:'; // lo que un QR guarda más apretado
  const aTexto = b => { let s = ''; for (let i = 0; i < b.length; i += 2) { let n = i + 1 < b.length ? b[i] * 256 + b[i + 1] : b[i]; for (let k = i + 1 < b.length ? 3 : 2; k--; n = Math.floor(n / 45)) s += B45[n % 45]; } return s; };
  const aBytes = s => { const o = []; for (let i = 0; i < s.length; i += 3) { const l = [...s.slice(i, i + 3)].map(c => B45.indexOf(c)); if (l.length < 2 || l.includes(-1)) throw 0; const n = l.reduce((a, v, k) => a + v * 45 ** k, 0); if (n > (l.length === 3 ? 65535 : 255)) throw 0; if (l.length === 3) o.push(n >> 8); o.push(n & 255); } return new Uint8Array(o); };
  const linea = (sdp, re) => sdp.match(re)?.[1].trim(), u32 = n => [n >>> 24, n >>> 16 & 255, n >>> 8 & 255, n & 255], hex = s => s.match(/../g).map(h => parseInt(h, 16));

  function empacar(tipo, para) { // un teléfono sin cámara lo avisa en su saludo, para que el otro no le conteste a alguien que no lo puede ver
    const sdp = pc.localDescription.sdp, letras = s => [s.length, ...new TextEncoder().encode(s)], ip4 = [], mdns = [], ip6 = [];
    for (const [, prot, dir, puerto] of sdp.matchAll(/a=candidate:\S+ 1 (\S+) \d+ (\S+) (\d+) typ host/g)) {
      if (prot.toLowerCase() !== 'udp') continue; const p = [puerto >> 8, puerto & 255];
      if (/^\d+\.\d+\.\d+\.\d+$/.test(dir)) ip4.push([4, ...dir.split('.').map(Number), ...p]);
      else if (/^[0-9a-f-]{36}\.local$/i.test(dir)) mdns.push([5, ...hex(dir.slice(0, 36).replace(/-/g, '')), ...p]);
      else if (dir.includes(':') && !/^fe80/i.test(dir)) { const [a, b] = dir.split('::'), x = a ? a.split(':') : [], y = b ? b.split(':') : []; ip6.push([6, ...[...x, ...Array(b === undefined ? 0 : 8 - x.length - y.length).fill('0'), ...y].flatMap(h => { const n = parseInt(h, 16); return [n >> 8, n & 255]; }), ...p]); }
    }
    const caminos = [...ip4.slice(0, 3), ...mdns.slice(0, ip4.length ? 0 : 2), ...(ip4.length ? [] : ip6.slice(0, 1))];
    if (!caminos.length) throw new Error('sin red');
    const huella = hex(linea(sdp, /a=fingerprint:sha-256 (\S+)/i).replace(/:/g, ''));
    return 'M' + aTexto(new Uint8Array([VERSION * 16 + tipo + (tipo === HOLA && !flujo ? 8 : 0), ...u32(yo), ...(tipo === RESPUESTA ? u32(para) : []), ...letras(linea(sdp, /a=ice-ufrag:(\S+)/)), ...letras(linea(sdp, /a=ice-pwd:(\S+)/)), ...huella, caminos.length, ...caminos.flat()]));
  }
  function desempacar(texto) {
    if (texto[0] !== 'M') throw 0; const b = aBytes(texto.slice(1)); let i = 0;
    const toma = n => { if (i + n > b.length) throw 0; return b.slice(i, i += n); }, uno = () => toma(1)[0], id = () => toma(4).reduce((a, v) => a * 256 + v, 0), letras = () => { const s = new TextDecoder().decode(toma(uno())); if (!/^[\w+/-]{4,64}$/.test(s)) throw 0; return s; };
    const cab = uno(), tipo = cab & 7, ciego = !!(cab & 8); if (cab >> 4 !== VERSION || tipo > 1) throw 0; // nada de lo leído entra a la conexión sin revisarse
    const de = id(), para = tipo === RESPUESTA ? id() : 0, uf = letras(), pw = letras(), huella = [...toma(32)].map(v => v.toString(16).padStart(2, '0').toUpperCase()).join(':'), n = uno(), dirs = [];
    if (!n || n > 6) throw 0;
    for (let k = 0; k < n; k++) { const t = uno(), h = [...toma(t === 4 ? 4 : t === 5 || t === 6 ? 16 : 99)], [p, q] = toma(2), x = h.map(v => v.toString(16).padStart(2, '0')).join('');
      dirs.push([t === 4 ? h.join('.') : t === 5 ? x.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5') + '.local' : x.match(/.{4}/g).join(':'), p * 256 + q]); }
    const sdp = ['v=0', 'o=- 1 2 IN IP4 127.0.0.1', 's=-', 't=0 0', 'a=group:BUNDLE 0', 'm=application 9 UDP/DTLS/SCTP webrtc-datachannel', 'c=IN IP4 0.0.0.0', ...dirs.map(([d, p], k) => `a=candidate:${k + 1} 1 udp ${2113937151 - k * 256} ${d} ${p} typ host`), `a=ice-ufrag:${uf}`, `a=ice-pwd:${pw}`, `a=fingerprint:sha-256 ${huella}`, `a=setup:${tipo === HOLA ? 'actpass' : 'active'}`, 'a=mid:0', 'a=sctp-port:5000', 'a=max-message-size:262144', ''].join('\r\n');
    return { tipo, ciego, de, para, desc: { type: tipo === HOLA ? 'offer' : 'answer', sdp } };
  }

  // --- Cámara: siempre la de enfrente. Se pide antes de conectar para que el navegador entregue la IP local ---
  async function camara() {
    if (flujo?.active) return true;
    try { flujo = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } } }); return true; }
    catch { return false; }
  }
  function apagar() { flujo?.getTracks().forEach(t => t.stop()); flujo = null; en.video.srcObject = null; en.video.hidden = true; }
  let nativo; // el lector del propio teléfono es más rápido; si no hay, jsQR
  async function lector() {
    if (nativo !== undefined) return; nativo = null;
    try { if ((await window.BarcodeDetector?.getSupportedFormats())?.includes('qr_code')) nativo = new BarcodeDetector({ formats: ['qr_code'] }); } catch {}
  }
  async function mirar() {
    const v = en.video, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), mio = flujo; let k = 0;
    v.srcObject = flujo; v.hidden = false; try { await v.play(); } catch {}
    await lector();
    while (flujo === mio && mio) {
      if (v.videoWidth) {
        const w = v.videoWidth, h = v.videoHeight; let texto = null;
        if (nativo) try { texto = (await nativo.detect(v))[0]?.rawValue; } catch { nativo = null; }
        else { // un cuadro completo en chico y otro del centro con todo su detalle
          const l = k++ % 2 ? Math.min(w, h) : 0, m = Math.min(1, 640 / Math.max(w, h)); c.width = l || Math.round(w * m); c.height = l || Math.round(h * m);
          l ? g.drawImage(v, (w - l) / 2, (h - l) / 2, l, l, 0, 0, l, l) : g.drawImage(v, 0, 0, c.width, c.height);
          texto = jsQR(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height, { inversionAttempts: 'dontInvert' })?.data;
        }
        if (texto && flujo === mio) await recibir(texto, false);
      }
      await new Promise(ok => setTimeout(ok, 70));
    }
  }

  // --- Conectar ---
  function nueva() {
    const p = pc = new RTCPeerConnection({ iceServers: [] });
    p.onconnectionstatechange = () => { if (p === pc && p.connectionState === 'failed') canal?.readyState === 'open' ? (cortar(), en.cerrado()) : reintentar(); };
    return p;
  }
  function cablear(c) {
    canal = c;
    c.onopen = () => { if (canal !== c) return; clearTimeout(reloj); apagar(); navigator.vibrate?.([60, 50, 90]); en.abierto(); };
    c.onmessage = e => { try { en.mensaje(JSON.parse(e.data)); } catch { en.estado('Llegó un dato no válido.'); } };
    c.onclose = () => { if (canal === c) { cortar(); en.cerrado(); } };
  }
  async function listo(p) { // espera las direcciones de la red local
    if (p.iceGatheringState === 'complete') return;
    await new Promise(ok => { p.addEventListener('icegatheringstatechange', () => p.iceGatheringState === 'complete' && ok()); setTimeout(ok, 2500); });
  }
  function soltar() { clearTimeout(reloj); const c = canal, p = pc; canal = pc = rol = null; c?.close(); p?.close(); }
  async function saludar(aviso) {
    const v = ++vuelta; soltar(); sordo = false; yo = crypto.getRandomValues(new Uint32Array(1))[0];
    const p = nueva(); cablear(p.createDataChannel('mono')); await p.setLocalDescription(await p.createOffer()); await listo(p);
    if (v !== vuelta || p !== pc) return;
    try { en.qr(empacar(HOLA)); } catch { return en.estado('No encuentro la red. Conéctate a un wifi o a un hotspot.'); }
    en.estado(aviso || (flujo ? 'Pónganse frente a frente, como a un palmo de distancia.' : 'Tómale foto al código del otro teléfono. Si él tampoco tiene cámara, que uno de los dos tome la foto.')); en.ciego?.(!flujo);
  }
  async function reintentar() { if (!vuelta) return; en.reinicio?.(); await saludar('No se pudo. ¿Están en el mismo wifi? Otra vez, frente a frente.'); }
  async function conectar() { cortar(); vuelta = 1; if (await camara()) mirar(); if (vuelta) await saludar(); }

  // a mano: se pegó en el modo texto, así que contesta quien lo pegó
  async function recibir(texto, aMano = true) {
    if (sordo || !pc && !aMano) return; let d;
    try { d = desempacar(texto.trim()); } catch { if (aMano) en.estado('No pude leer el código. Cópialo completo.'); else if (/^[A-Za-z0-9+/=]{200,}$/.test(texto)) en.estado('El otro teléfono trae otra versión. Actualicen los dos.'); return; }
    if (d.de === yo) return; // su propio reflejo
    try {
      if (d.tipo === HOLA) {
        if (d.ciego && !aMano) { if (!rol) en.estado('Ese teléfono no tiene cámara. Que le tome foto a tu código.'); return; }
        if (rol === 'crear' || rol === 'unir' && d.de === aQuien && aMano !== 'foto') return; // si el otro volvió a empezar, se le contesta al saludo nuevo
        if (!aMano && !rol && yo > d.de) { en.visto?.(); return en.estado('¡Te vi! No se muevan…'); } // le toca contestar al otro
        sordo = true; const v = ++vuelta; soltar(); rol = 'unir'; aQuien = d.de; const p = nueva(); p.ondatachannel = e => cablear(e.channel);
        await p.setRemoteDescription(d.desc); await p.setLocalDescription(await p.createAnswer()); await listo(p);
        if (v !== vuelta || p !== pc) return;
        en.qr(empacar(RESPUESTA, d.de)); sordo = false; en.visto?.(); navigator.vibrate?.(60); en.estado(aMano === 'foto' ? 'Ahora enséñale este código a su cámara de enfrente, o que le tome foto.' : aMano ? 'Mándale este código de regreso.' : '¡Lo vi! Ahora que él te vea. No se muevan…');
        reloj = setTimeout(reintentar, aMano ? 3e5 : ESPERA);
      } else if (d.para === yo && !rol) {
        sordo = true; rol = 'crear'; await pc.setRemoteDescription(d.desc); en.visto?.(); navigator.vibrate?.(60); en.estado('¡Se vieron! Conectando…'); reloj = setTimeout(reintentar, ESPERA);
      } else if (aMano) en.estado('Ese código es de otro intento. Pidan uno nuevo.');
    } catch { reintentar(); }
  }
  // Sin permiso de cámara (como en el MoNo suelto) todavía se le puede tomar una foto al código con la cámara del teléfono
  function foto() {
    const a = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*' }); a.setAttribute('capture', 'environment');
    a.onchange = async () => { const f = a.files[0]; if (!f || !vuelta) return; en.estado('Buscando el código en la foto…'); let t = null; try { t = await leerFoto(f); } catch (e) { console.warn(e); } if (!vuelta) return; t ? recibir(t, 'foto') : en.estado('No se ve bien el código. Otra foto, más derechita y sin reflejos.'); };
    a.click();
  }
  async function leerFoto(f) {
    const im = await createImageBitmap(f); await lector(); const sirve = x => /^M[0-9A-Z $%*+\-./:]{60,}$/.test(x || '');
    if (nativo) try { const x = (await nativo.detect(im)).find(q => sirve(q.rawValue)); if (x) return x.rawValue; } catch {}
    const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), w = im.width, h = im.height;
    for (const [lado, parte] of [[900, 1], [1400, 1], [900, 0.6], [600, 1], [1900, 1]]) { // de lejos, de cerca y solo el centro
      const W = w * parte, H = h * parte, k = Math.min(1, lado / Math.max(W, H)); c.width = Math.round(W * k); c.height = Math.round(H * k); g.drawImage(im, (w - W) / 2, (h - H) / 2, W, H, 0, 0, c.width, c.height);
      const x = jsQR(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height)?.data; if (sirve(x)) return x; await new Promise(r => setTimeout(r));
    }
    return null;
  }
  function cortar() { vuelta = 0; en.ciego?.(false); sordo = false; apagar(); soltar(); }
  return { en, conectar, recibir, foto, leerFoto, cortar, get rol() { return rol; }, enviar: o => canal?.readyState === 'open' && canal.send(JSON.stringify(o)), leer_: desempacar };
}
const Red = hacerRed();
