// Conexión directa entre dos teléfonos por QR (WebRTC sin servidores).
// Red.en = { estado(txt), qr(codigo), video (elemento), abierto(), mensaje(obj), cerrado() }
const Red = (() => {
  let pc = null, canal = null, rol = null, flujo = null;
  const en = {};
  async function pasar(b, s) { return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(s)).arrayBuffer()); }
  const empacar = async d => btoa(String.fromCharCode(...await pasar(new TextEncoder().encode(JSON.stringify(d)), new CompressionStream('deflate-raw'))));
  const desempacar = async s => JSON.parse(new TextDecoder().decode(await pasar(Uint8Array.from(atob(s.trim()), c => c.charCodeAt(0)), new DecompressionStream('deflate-raw'))));

  // La cámara se pide antes de conectar para que el navegador entregue la IP local
  async function camara() {
    if (flujo) return;
    try { flujo = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); }
    catch { en.estado('Sin cámara. Usa el modo texto.'); }
  }
  function apagar() { flujo?.getTracks().forEach(t => t.stop()); flujo = null; en.video.hidden = true; }

  function nueva() {
    pc = new RTCPeerConnection({ iceServers: [] });
    pc.onconnectionstatechange = () => { if (pc?.connectionState === 'failed') en.estado('No se pudo conectar. Mismo wifi, sin VPN, o usa hotspot.'); };
  }
  function cablear(c) {
    canal = c;
    c.onopen = () => { apagar(); en.abierto(); };
    c.onmessage = e => { try { en.mensaje(JSON.parse(e.data)); } catch { en.estado('Llegó un dato no válido.'); } };
    c.onclose = () => { if (canal === c) { cortar(); en.cerrado(); } };
  }
  async function publicar() {
    await new Promise(ok => {
      if (pc.iceGatheringState === 'complete') return ok();
      pc.addEventListener('icegatheringstatechange', () => pc.iceGatheringState === 'complete' && ok());
      setTimeout(ok, 3000);
    });
    en.qr(await empacar({ type: pc.localDescription.type, sdp: pc.localDescription.sdp }));
  }
  async function crear() {
    cortar(); rol = 'crear';
    await camara(); nueva(); cablear(pc.createDataChannel('pelea'));
    await pc.setLocalDescription(await pc.createOffer());
    await publicar(); apagar();
  }
  function unirse() { cortar(); rol = 'unir'; return escanear(); }
  async function escanear() {
    await camara();
    if (!flujo) return;
    const v = en.video, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), mio = flujo;
    v.srcObject = flujo; v.hidden = false; await v.play();
    en.estado('Apunta al QR del otro teléfono.');
    (function cuadro() {
      if (flujo !== mio) return;
      if (v.videoWidth) {
        c.width = v.videoWidth; c.height = v.videoHeight; g.drawImage(v, 0, 0);
        const r = jsQR(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
        if (r?.data) return recibir(r.data);
      }
      requestAnimationFrame(cuadro);
    })();
  }
  async function recibir(codigo) {
    try {
      const d = await desempacar(codigo);
      rol ??= 'unir';
      if (rol === 'unir' && d.type === 'offer') {
        apagar(); await camara(); nueva();
        pc.ondatachannel = e => cablear(e.channel);
        await pc.setRemoteDescription(d);
        await pc.setLocalDescription(await pc.createAnswer());
        await publicar(); apagar();
        en.estado('Muestra este QR al teléfono que creó la sala.');
      } else if (rol === 'crear' && d.type === 'answer') {
        apagar(); await pc.setRemoteDescription(d); en.estado('Conectando…');
      } else { apagar(); en.estado('Ese código no corresponde a este paso.'); }
    } catch { apagar(); en.estado('No pude leer el código. Intenta otra vez.'); }
  }
  function cortar() {
    apagar();
    const c = canal, p = pc; canal = pc = rol = null;
    c?.close(); p?.close();
  }
  return { en, crear, unirse, escanear, recibir, cortar, get rol() { return rol; },
    enviar: o => canal?.readyState === 'open' && canal.send(JSON.stringify(o)) };
})();
