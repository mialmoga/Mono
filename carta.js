// La tarjeta del Mono: un PNG con sus datos adentro, que en el juego se ve en 3D y con brillo tornasol
(() => {
  const AN = 750, AL = 1050, CHUNK = 'moNo', CLAVE = 'mono-cartas', VENTANA = { x: 56, y: 150, w: 638, h: 500 };
  const NOMBRES = { fuego: 'Fuego', agua: 'Agua', rayo: 'Rayo', hielo: 'Hielo', planta: 'Planta', sombra: 'Sombra', cosmico: 'Cósmico', cristal: 'Cristal', sorpresa: '???' };
  const AVISO = 'Para que no pierda sus datos, mándala como DOCUMENTO (en WhatsApp: clip, Documento). Como foto ya no sirve.';
  const lienzo = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

  // --- El PNG: los datos van en un pedacito propio, antes del final ---
  const TABLA = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
  const crc = b => { let c = 0xffffffff; for (const x of b) c = TABLA[(c ^ x) & 255] ^ c >>> 8; return (c ^ 0xffffffff) >>> 0; };
  async function empacar(c, texto) {
    const png = new Uint8Array(await (await new Promise(r => c.toBlob(r, 'image/png'))).arrayBuffer());
    const datos = new TextEncoder().encode(texto), pedazo = new Uint8Array(12 + datos.length), v = new DataView(pedazo.buffer);
    v.setUint32(0, datos.length); pedazo.set([...CHUNK].map(x => x.charCodeAt(0)), 4); pedazo.set(datos, 8); v.setUint32(8 + datos.length, crc(pedazo.subarray(4, 8 + datos.length)));
    return new Blob([png.subarray(0, -12), pedazo, png.subarray(-12)], { type: 'image/png' }); // los últimos 12 son el fin
  }
  async function desempacar(archivo) {
    if (archivo.size > 8e6) return null;
    const b = new Uint8Array(await archivo.arrayBuffer()), v = new DataView(b.buffer);
    for (let i = 8; i + 12 <= b.length;) {
      const n = v.getUint32(i);
      if (String.fromCharCode(...b.subarray(i + 4, i + 8)) === CHUNK && i + 12 + n <= b.length) return new TextDecoder().decode(b.subarray(i + 8, i + 8 + n));
      i += 12 + n;
    }
    return null;
  }

  // --- Un dibujante aparte, en alta definición ---
  let hd = null;
  function dibujante() {
    if (!hd) { hd = new THREE.WebGLRenderer({ antialias: true, alpha: true }); hd.outputColorSpace = THREE.SRGBColorSpace; }
    return hd;
  }
  const luces = escenario => { const b = new THREE.DirectionalLight(0xffffff, 0.7 * Math.PI); b.position.set(2.5, 5, 4); escenario.add(new THREE.AmbientLight(0xffffff, 0.38 * Math.PI), b); };
  // el modelo del Mono, centrado y medido (sin tus accesorios)
  function figura(e) {
    let m, g;
    if (!e.nacida) g = Criaturas.huevo(Criaturas.crear(e.semilla, e.tipo, e.genes).col);
    else {
      m = Criaturas.crear(e.semilla, e.tipo, e.genes); vestir(m, { ...e, acc: undefined }); g = m.grupo;
      if (e.muerta) m.fantasma();
    }
    g.position.set(0, 0, 0); g.updateMatrixWorld(true);
    const caja = new THREE.Box3().setFromObject(g);
    return { g, m, tam: caja.getSize(new THREE.Vector3()), centro: caja.getCenter(new THREE.Vector3()) };
  }
  function retratoGrande(e) {
    const r = dibujante(), otra = new THREE.Scene(), f = figura(e); luces(otra); otra.add(f.g);
    const cam = new THREE.PerspectiveCamera(30, VENTANA.w / VENTANA.h, 0.1, 50);
    const d = Math.max(f.tam.y, f.tam.x / (VENTANA.w / VENTANA.h)) * 1.3 / (2 * Math.tan(Math.PI / 12)) + f.tam.z / 2;
    cam.position.set(f.centro.x + d * 0.22, f.centro.y + d * 0.16, f.centro.z + d * 0.96); cam.lookAt(f.centro);
    r.setPixelRatio(1); r.setSize(VENTANA.w, VENTANA.h, false); r.render(otra, cam); // sin la densidad del teléfono: si no, sale solo una esquina
    const c = lienzo(VENTANA.w, VENTANA.h); c.getContext('2d').drawImage(r.domElement, 0, 0, VENTANA.w, VENTANA.h); soltar(f.g);
    vivo?.medir(); // el visor comparte dibujante: que recupere su tamaño
    return c;
  }

  // --- Lo que dice la tarjeta ---
  function ficha(e) {
    const m = Criaturas.crear(e.semilla, e.tipo, e.genes), el = e.nacida ? Magia.elemento(e) : { ...Magia.elemento(e), id: 'sorpresa', n: 6, colores: ['#8a5bd6', '#cbb6ff'] }, genes = Criaturas.genesDe(e.semilla, e.tipo, e.genes);
    const nombre = e.nacida ? nombreDe(e) : 'Huevo', forma = EVOLUCIONES.find(x => x.id === e.forma)?.nombre;
    // el huevo no cuenta nada: ni si viene un raro adentro
    const estrellas = !e.nacida ? 1 : e.clon?.mat && e.clon.m.length && !e.clon.gar ? 3 : Secretas.es(e.forma) || genes.raro || e.rango || e.edad >= 720 ? 3 : e.forma && e.forma !== 'comun' || Juego.fase(e) === 'adulto' ? 2 : 1;
    soltar(m.grupo);
    return { nombre, el, forma, estrellas, tipo: e.nacida ? m.tipo : 'Sorpresa',
      linea: e.nacida ? [m.tipo, e.muerta ? 'fantasma' : Juego.fase(e), forma].filter(Boolean).join(' · ') : 'Todavía no nace',
      hecho: e.nacida ? 'Hecho de ' + Criaturas.deQue(e, true) : '',
      rasgos: [e.clon && window.Clones?.queTiene(e), e.nacida && esVolador(e) && 'Sabe volar', e.nacida && esAcuatico(e) && 'Sabe nadar', e.rango && `Veterano ${e.rango}`, e.modo === 'sobreviviente' ? 'Sobreviviente' : 'Compañero eterno'].filter(Boolean).join(' · '),
      frase: e.diario?.at(-1)?.[2] || (e.nacida ? 'Su historia apenas empieza.' : '¿Quién saldrá de aquí?') };
  }

  // la tarjeta de un garabato va escrita con la mano (y con la izquierda)
  let aMano = false;
  const redondo = (x, a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
  function texto(x, t, a, b, tam, color = '#2a1b3e', ancho = 620, lado = 'left') {
    do { x.font = aMano ? `bold ${Math.round(tam * 1.3)}px 'Comic Sans MS', 'Comic Neue', cursive` : `${tam}px 'Press Start 2P', monospace`; } while (x.measureText(t).width > ancho && --tam > 10);
    x.fillStyle = color; x.textAlign = lado; x.textBaseline = 'middle'; x.fillText(t, a, b);
  }
  function renglones(x, t, ancho, max) {
    const l = [''];
    for (const p of Idioma.t(t).split(' ')) { const junto = `${l.at(-1)} ${p}`.trim(); if (x.measureText(junto).width > ancho && l.at(-1)) l.push(p); else l[l.length - 1] = junto; }
    if (l.length > max) { l.length = max; l[max - 1] += '…'; }
    return l;
  }
  function estrella(x, a, b, radio, color) {
    x.beginPath();
    for (let i = 0; i < 10; i++) { const g = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? radio * 0.45 : radio; x.lineTo(a + Math.cos(g) * r, b + Math.sin(g) * r); }
    x.closePath(); x.fillStyle = color; x.fill(); x.lineWidth = 3; x.strokeStyle = '#2a1b3e'; x.stroke();
  }
  // textura de cartón: puntitos claros y oscuros, siempre los mismos
  function grano(x) {
    let s = 7;
    const azar = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 16000; i++) { x.fillStyle = azar() < 0.5 ? 'rgba(255,255,255,0.11)' : 'rgba(40,20,60,0.07)'; x.fillRect(azar() * AN, azar() * AL, 2 + azar() * 2, 2); }
  }
  function marco(x, c1, c2) {
    const d = x.createLinearGradient(0, 0, AN, AL); d.addColorStop(0, c1); d.addColorStop(0.5, c2); d.addColorStop(1, c1);
    redondo(x, 0, 0, AN, AL, 38); x.fillStyle = d; x.fill(); x.clip();
  }

  // sinMono: para el visor, donde el Mono va en 3D encima
  function frente(e, sinMono) {
    const c = lienzo(AN, AL), x = c.getContext('2d'), F = ficha(e), [fuerte, claro] = F.el.colores, v = VENTANA; aMano = !!e.clon?.gar;
    marco(x, fuerte, claro);
    redondo(x, 26, 26, AN - 52, AL - 52, 22); x.fillStyle = '#fdf6e3'; x.fill(); x.lineWidth = 4; x.strokeStyle = '#2a1b3e'; x.stroke();
    texto(x, F.nombre, 56, 92, 40, '#2a1b3e', 420);
    redondo(x, 494, 66, 200, 54, 27); x.fillStyle = fuerte; x.fill(); x.stroke();
    texto(x, NOMBRES[F.el.id], 594, 95, 20, '#ffffff', 170, 'center');
    // la ventana
    x.save(); redondo(x, v.x, v.y, v.w, v.h, 16); x.clip();
    const fondo = x.createRadialGradient(v.x + v.w / 2, v.y + v.h * 0.45, 40, v.x + v.w / 2, v.y + v.h / 2, v.w * 0.75);
    fondo.addColorStop(0, claro); fondo.addColorStop(1, fuerte); x.fillStyle = fondo; x.fillRect(v.x, v.y, v.w, v.h);
    x.fillStyle = 'rgba(255,255,255,0.16)';
    for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7; x.beginPath(); x.moveTo(v.x + v.w / 2, v.y + v.h * 0.55); x.arc(v.x + v.w / 2, v.y + v.h * 0.55, 600, a, a + 0.18); x.fill(); }
    x.fillStyle = 'rgba(20,8,40,0.22)'; x.beginPath(); x.ellipse(v.x + v.w / 2, v.y + v.h * 0.86, 170, 30, 0, 0, Math.PI * 2); x.fill();
    if (!sinMono) x.drawImage(retratoGrande(e), v.x, v.y);
    x.restore(); redondo(x, v.x, v.y, v.w, v.h, 16); x.lineWidth = 6; x.stroke();
    texto(x, F.linea, AN / 2, 682, 18, '#6a4f8a', 630, 'center');
    // fuerzas
    [['Fuerza', e.fuerza, '#e8432e'], ['Velocidad', e.velocidad, '#e8a81a'], ['Defensa', e.defensa, '#2f7bd9']].forEach(([n, val = 5, color], i) => {
      const y = 728 + i * 40;
      texto(x, n, 60, y, 18, '#2a1b3e', 190);
      x.fillStyle = '#e4d8bd'; x.fillRect(270, y - 11, 330, 22); x.fillStyle = color; x.fillRect(270, y - 11, e.nacida ? Math.max(8, 330 * Math.min(99, val) / 99) : 0, 22);
      texto(x, e.nacida ? String(val) : '?', 690, y, 22, '#2a1b3e', 70, 'right');
    });
    if (F.hecho) texto(x, F.hecho, AN / 2, 846, 15, '#a8326e', 630, 'center');
    texto(x, F.rasgos, AN / 2, F.hecho ? 873 : 858, 15, '#2a1b3e', 630, 'center');
    x.font = "16px 'Press Start 2P', monospace"; x.fillStyle = '#6a4f8a'; x.textAlign = 'center';
    renglones(x, `«${F.frase}»`, 600, 2).forEach((t, i) => x.fillText(t, AN / 2, 906 + i * 28));
    for (let i = 0; i < F.estrellas; i++) estrella(x, 76 + i * 40, 990, 18, '#ffb81a');
    texto(x, `${e.nacida ? (e.edad / 24).toFixed(1) : 0} días · ${e.victorias || 0} victorias`, 694, 992, 15, '#2a1b3e', 440, 'right');
    if (e.clon) { x.save(); x.translate(v.x + 150, v.y + 40); x.rotate(-0.07); x.fillStyle = '#c8ffd9'; x.fillRect(-140, -20, 280, 40); x.lineWidth = 4; x.strokeStyle = '#137a43'; x.strokeRect(-140, -20, 280, 40); texto(x, ['CLON', 'COPIA DE COPIA', 'COPIA³', 'YA NI SE ENTIENDE'][Math.min(3, e.clon.g - 1)], 0, 2, 18, '#137a43', 262, 'center'); x.restore(); }
    if (e.clon?.gar) { x.save(); x.strokeStyle = 'rgba(40,30,70,.55)'; x.lineWidth = 5; let s = 11; const z = () => (s = s * 16807 % 2147483647) / 2147483647 * 22 - 11; for (const m of [14, 30]) { x.beginPath(); for (const [a, b] of [[m, m], [AN / 2, m], [AN - m, m], [AN - m, AL / 2], [AN - m, AL - m], [AN / 2, AL - m], [m, AL - m], [m, AL / 2], [m, m]]) x.lineTo(a + z(), b + z()); x.stroke(); } x.restore(); }
    aMano = false;
    if (e.sello) { x.save(); x.translate(AN / 2, 622); x.rotate(-0.05); x.fillStyle = '#fdf6e3'; x.fillRect(-300, -26, 600, 52); x.lineWidth = 5; x.strokeStyle = '#a8326e'; x.strokeRect(-300, -26, 600, 52); texto(x, e.sello, 0, 2, 23, '#a8326e', 570, 'center'); x.restore(); }
    grano(x);
    return { c, F };
  }
  // el reverso es igual para todas
  function reverso() {
    const c = lienzo(AN, AL), x = c.getContext('2d');
    marco(x, '#3a2670', '#8a5bd6');
    redondo(x, 30, 30, AN - 60, AL - 60, 24); x.fillStyle = '#1d1440'; x.fill(); x.clip();
    x.lineWidth = 3;
    for (let r = 60; r < 800; r += 42) { x.strokeStyle = r % 84 ? 'rgba(155,120,240,0.28)' : 'rgba(90,220,230,0.22)'; x.beginPath(); x.arc(AN / 2, AL / 2, r, 0, Math.PI * 2); x.stroke(); }
    // un huevo con estrellita
    x.fillStyle = '#fdf6e3'; x.beginPath(); x.ellipse(AN / 2, 590, 130, 165, 0, 0, Math.PI * 2); x.fill(); x.lineWidth = 8; x.strokeStyle = '#ffcf3a'; x.stroke();
    x.fillStyle = '#ff5d8f'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 26 : 60; x.lineTo(AN / 2 + Math.cos(a) * r, 600 + Math.sin(a) * r); } x.fill();
    texto(x, 'MONO', AN / 2, 270, 92, '#ffcf3a', 560, 'center');
    grano(x);
    return c;
  }

  // --- El brillo ---
  const VERT = `varying vec2 vUv; varying vec3 vN, vP;
    void main() { vUv = uv; vN = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position, 1.0); vP = p.xyz; gl_Position = projectionMatrix * p; }`;
// cada elemento trae su propio grabado en el foil: x = qué tanto brilla, y = de qué color
  const FRAG = `uniform sampler2D mapa; uniform float holo, tiempo, tipo; varying vec2 vUv; varying vec3 vN, vP;
    float azar(vec2 p) { return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.55); }
    vec2 grabado(vec2 p) {
      if (tipo < 0.5) { vec2 q = p * vec2(9.0, 7.0); float c = floor(q.x), x = fract(q.x) - 0.5, y = fract(q.y + azar(vec2(c, 1.0))); float w = 0.42 * sin(3.14 * sqrt(y)) * (1.0 - y * 0.4); float l = abs(x + 0.13 * sin(y * 7.0)); return vec2(1.0 - smoothstep(w - 0.1, w, l) * 0.9 - (1.0 - smoothstep(0.0, w * 0.5, l)) * 0.4, y * 0.6 + c * 0.17); } // llamas
      if (tipo < 1.5) { vec2 q = p * 8.0; float r0 = floor((q.y - 0.5) * 4.0) + 1.0; for (int k = 0; k < 5; k++) { float r = r0 + float(k), d = length(vec2(fract(q.x - 0.5 * mod(r, 2.0)) - 0.5, q.y - r * 0.25)); if (d < 0.5) return vec2(0.5 + 0.5 * cos(d * 37.7), r * 0.09 + d); } return vec2(0.0); } // olas japonesas
      if (tipo < 2.5) { float y = p.y * 7.0, z = abs(fract(y) - 0.5) * 2.0, c = p.x * 9.0 + z * 0.9; float i = floor(c); return vec2(1.0 - smoothstep(0.05, 0.3, abs(fract(c) - 0.5)), i * 0.21 + step(0.5, fract(y)) * 0.2); } // relámpagos
      if (tipo < 3.5) { vec2 q = p * 6.0, h = vec2(1.0, 1.732), a = mod(q, h) - h * 0.5, b = mod(q - h * 0.5, h) - h * 0.5, g = dot(a, a) < dot(b, b) ? a : b; float an = atan(g.y, g.x), d = length(g), s = abs(mod(an + 0.5236, 1.0472) - 0.5236), y = d * sin(s), x = d * cos(s);
        float m = 1.0 - smoothstep(0.015, 0.045, y); m = max(m, (1.0 - smoothstep(0.02, 0.05, abs(y - (x - 0.2) * 0.7))) * step(0.2, x) * step(x, 0.33)); m = max(m, (1.0 - smoothstep(0.02, 0.05, abs(y - (x - 0.08) * 0.7))) * step(0.08, x) * step(x, 0.2)); return vec2(m * step(x, 0.47) + 0.12, dot(q - g, vec2(0.23, 0.37)) + d); } // copos
      if (tipo < 4.5) { vec2 q = p * 6.0; vec2 c = floor(q); q = fract(q) - 0.5; if (mod(c.x + c.y, 2.0) > 0.5) q.x = -q.x; float u = (q.x + q.y) * 0.707, v = (q.y - q.x) * 0.707, w = 0.24 * (1.0 - u * u * 2.6), m = 1.0 - smoothstep(w - 0.03, w, abs(v)); m *= 0.45 + 0.55 * smoothstep(0.02, 0.04, abs(v)) * smoothstep(0.1, 0.3, abs(fract(u * 7.0 - abs(v) * 5.0) - 0.5)); return vec2(m, dot(c, vec2(0.13, 0.29))); } // hojas
      if (tipo < 5.5) { vec2 q = p - vec2(0.5, 0.76); float d = length(q), a = atan(q.y, q.x) / 6.2832; float s = fract(a * 5.0 + log(d + 0.03) * 1.7); return vec2((smoothstep(0.5, 0.6, abs(s - 0.5) * 2.0) * 0.55 + 0.75 * (1.0 - smoothstep(0.03, 0.09, abs(abs(s - 0.5) * 2.0 - 0.55)))) * smoothstep(0.02, 0.2, d), d * 1.5 + a); } // remolino
      if (tipo < 6.5) { vec2 q = p * 9.0, c = floor(q); float h = azar(c); q = fract(q) - 0.5 - (vec2(azar(c + 1.0), azar(c + 2.0)) - 0.5) * 0.4; q = abs(q); float r = 0.1 + 0.25 * h; float m = clamp(r * r * 0.05 / (q.x * q.y * 6.0 + dot(q, q) * 0.5 + 0.0008) - 0.12, 0.0, 1.0); float o = length(p - vec2(0.2, 1.1)) * 6.0; return vec2(max(m * 1.2, 0.35 * (1.0 - smoothstep(0.03, 0.07, abs(fract(o) - 0.5)))), h + o * 0.1); } // estrellas y órbitas
      vec2 q = p * 6.0; q.x += q.y * 0.5; vec2 c = floor(q), f = fract(q); float t = step(f.x + f.y, 1.0), h = azar(c + t * 7.0); vec3 b = t > 0.5 ? vec3(f, 1.0 - f.x - f.y) : vec3(1.0 - f, f.x + f.y - 1.0); float o = min(b.x, min(b.y, b.z)); return vec2(0.25 + 0.6 * h + 0.4 * (1.0 - smoothstep(0.02, 0.06, o)), h); // facetas
    }
    void main() {
      vec4 base = texture2D(mapa, vUv);
      if (base.a < 0.5) discard;
      vec3 n = normalize(vN), v = normalize(-vP);
      vec3 r = reflect(-v, n);
      float inclina = smoothstep(0.02, 0.45, length(r.xy));
      vec2 b = min(vUv, 1.0 - vUv) * vec2(1.0, 1.4);
      float borde = 1.0 - smoothstep(0.036, 0.04, min(b.x, b.y));
      vec2 w = max(abs(vUv - vec2(0.5, 0.619)) - vec2(0.42, 0.233), 0.0); // la ventana donde va el Mono
      float ventana = 1.0 - smoothstep(0.0, 0.006, max(w.x, w.y));
      float banda = vUv.x * 1.3 + vUv.y * 0.9 + r.x * 1.9 + r.y * 1.4;
      vec2 p = vUv * vec2(1.0, 1.4);
      vec2 g1 = grabado(p - r.xy * 0.045), g2 = grabado(p * 0.55 + 0.37 - r.xy * 0.13); // dos capas a distinta hondura
      float ola = 0.5 + 0.5 * sin(banda * 7.0 + g1.y * 5.0);
      vec3 arco = 0.5 + 0.5 * cos(6.2832 * (banda + g1.y * 0.45 + vec3(0.0, 0.33, 0.67)));
      vec3 arco2 = 0.5 + 0.5 * cos(6.2832 * (banda * 0.7 + g2.y * 0.3 + 0.4 + vec3(0.0, 0.33, 0.67)));
      float nivel = 0.35 + 0.65 * holo, zona = max(borde, ventana * 0.9);
      vec3 brillo = arco * g1.x * (0.3 + 0.7 * ola) * 0.62 + arco2 * g2.x * 0.26;
      brillo = brillo * zona * nivel * (0.4 + 0.75 * inclina) + arco * (borde * 0.16 + holo * 0.07 * (0.5 + 0.5 * sin(banda * 19.0))) * (0.2 + inclina);
      vec3 col = 1.0 - (1.0 - base.rgb) * (1.0 - clamp(brillo, 0.0, 1.0));
      float relieve = (g1.x - grabado(p - r.xy * 0.045 - vec2(0.004, -0.004)).x) * zona * nivel; col += relieve * 0.2; // el grabado agarra luz
      float luz = pow(max(0.0, 1.0 - abs(vUv.x + vUv.y - 1.0 - r.x * 1.6 + r.y * 1.2) * 2.6), 3.0);
      col += luz * (0.14 + holo * 0.14) * inclina;
      vec2 q = vUv - r.xy * 0.07, celda = floor(q * vec2(34.0, 48.0));
      float chispa = step(0.955, azar(celda)) * pow(max(0.0, sin(azar(celda + 3.0) * 6.28 + banda * 7.0 + tiempo * 0.7)), 10.0);
      chispa *= 1.0 - smoothstep(0.1, 0.34, length(fract(q * vec2(34.0, 48.0)) - 0.5));
      col += chispa * step(0.4, holo) * (0.35 + 0.65 * arco) * 1.3 * max(zona, holo * 0.5);
      col *= 0.9 + 0.1 * abs(dot(n, v));
      gl_FragColor = vec4(col, 1.0);
    }`;

  // --- El visor ---
  const visor = Object.assign(document.createElement('div'), { id: 'vcarta', hidden: true });
  document.body.append(visor);
  let vivo = null;
  function cerrarVisor() {
    if (!vivo) return;
    cancelAnimationFrame(vivo.cuadro);
    vivo.cosas.forEach(o => { o.geometry.dispose(); [o.material].flat().forEach(m => { m.uniforms?.mapa.value.dispose(); m.dispose(); }); });
    soltar(vivo.figura.g); vivo = null; visor.hidden = true; visor.replaceChildren();
  }
  // botones: [[texto, función]]
  function mostrar(e, botones, nota, tira) {
    cerrarVisor();
    const r = dibujante(), tela = r.domElement, escenario = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
    const carta = new THREE.Group(); escenario.add(carta); luces(escenario);
    const W = 1.5, H = 2.1, hecho = frente(e, true), holo = [0, 0.15, 0.45, 1][hecho.F.estrellas];
    const cara = c => new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { mapa: { value: new THREE.CanvasTexture(c) }, holo: { value: holo }, tiempo: { value: 0 }, tipo: { value: c === hecho.c ? hecho.F.el.n : 6 } } }));
    const a = cara(hecho.c), b = cara(reverso()); a.position.z = 0.021; b.position.z = -0.021; b.rotation.y = Math.PI;
    const forma = new THREE.Shape(), radio = 38 / AN * W, x0 = -W / 2, y0 = -H / 2;
    forma.moveTo(x0 + radio, y0); forma.lineTo(-x0 - radio, y0); forma.quadraticCurveTo(-x0, y0, -x0, y0 + radio); forma.lineTo(-x0, -y0 - radio); forma.quadraticCurveTo(-x0, -y0, -x0 - radio, -y0);
    forma.lineTo(x0 + radio, -y0); forma.quadraticCurveTo(x0, -y0, x0, -y0 - radio); forma.lineTo(x0, y0 + radio); forma.quadraticCurveTo(x0, y0, x0 + radio, y0);
    const canto = new THREE.Mesh(new THREE.ExtrudeGeometry(forma, { depth: 0.04, bevelEnabled: false }), [new THREE.MeshBasicMaterial({ visible: false }), new THREE.MeshBasicMaterial({ color: '#d9cba6' })]);
    canto.position.z = -0.02; carta.add(a, b, canto);
    // el Mono sale de su ventana
    const f = figura(e), v = VENTANA, escala = Math.min(v.h / AL * H * 0.82 / f.tam.y, v.w / AN * W * 0.82 / f.tam.x);
    const monito = new THREE.Group(), fondo = 0.55; // aplastadito, como relieve
    f.g.position.copy(f.centro).multiplyScalar(-1); monito.add(f.g); monito.scale.set(escala, escala, escala * fondo);
    monito.position.set(0, (0.5 - (v.y + v.h * 0.53) / AL) * H, 0.05 + f.tam.z * escala * fondo / 2);
    carta.add(monito);

    const p = Object.assign(document.createElement('p'), { textContent: nota || '' }), fila = document.createElement('div');
    fila.append(...botones.map(([t_, fn]) => Object.assign(document.createElement('button'), { textContent: t_, onclick: fn })), Object.assign(document.createElement('button'), { textContent: 'Cerrar', onclick: () => { cerrarVisor(); window.Tarjetero?.refrescar(); } }));
    visor.replaceChildren(tela, ...(tira ? [tira] : []), p, fila); visor.hidden = false;
    let giroX = 0, giroY = -0.35, vel = 0, toque = null, quieto = 0;
    tela.onpointerdown = ev => { toque = [ev.clientX, ev.clientY]; vel = 0; tela.setPointerCapture(ev.pointerId); };
    tela.onpointermove = ev => {
      if (!toque) return;
      vel = (ev.clientX - toque[0]) * 0.011; giroY += vel; giroX = Math.max(-0.6, Math.min(0.6, giroX + (ev.clientY - toque[1]) * 0.007));
      toque = [ev.clientX, ev.clientY]; quieto = performance.now() + 2500;
    };
    tela.onpointerup = tela.onpointercancel = () => { toque = null; quieto = performance.now() + 2500; };
    const cosas = [a, b, canto];
    let w = 0, h = 0;
    vivo = { cosas, figura: f, carta, cuadro: 0, medir: () => { w = h = 0; }, gira: (x, y) => { giroX = x; giroY = y; vel = 0; quieto = performance.now() + 1e7; } };
    const dibujar = ahora => {
      vivo.cuadro = requestAnimationFrame(dibujar);
      const nw = tela.clientWidth, nh = tela.clientHeight;
      if (nw !== w || nh !== h) { w = nw; h = nh; r.setPixelRatio(Math.min(2, devicePixelRatio)); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); cam.position.z = Math.max(2.45 / 0.4987, 1.75 / (0.4987 * cam.aspect)); }
      if (!toque) { giroY += vel; vel *= 0.93; }
      const solo = !toque && ahora > quieto; // si nadie la toca, se mece para que brille
      carta.rotation.set(giroX * (solo ? 0.3 : 1) + (solo ? Math.sin(ahora / 1300) * 0.09 : 0), giroY + (solo ? Math.sin(ahora / 900) * 0.3 : 0), 0);
      a.material.uniforms.tiempo.value = b.material.uniforms.tiempo.value = ahora / 1000;
      f.m?.alas?.forEach(q => q.g.rotation.y = q.sx * (0.5 + Math.sin(ahora / 90) * 0.5));
      r.render(escenario, cam);
    };
    vivo.cuadro = requestAnimationFrame(dibujar);
  }

  const listas = () => document.fonts.load("20px 'Press Start 2P'").catch(() => {});
  async function exportar() {
    Juego.avanzar(); Juego.guardar(); await listas();
    const e = Juego.s, datos = Juego.exportar('una'), F = ficha(e);
    mostrar(e, [['Descargar', async () => {
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(await empacar(frente(e).c, datos)), download: `mono-${F.nombre}-${new Date().toISOString().slice(0, 10)}.png` });
      a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      if (vivo) visor.querySelector('p').textContent = 'Lista en Descargas. ' + AVISO;
    }]], AVISO);
  }

  // --- Las tarjetas que te han pasado ---
  const album = () => { try { const l = JSON.parse(localStorage.getItem(CLAVE)); return Array.isArray(l) ? l : []; } catch { return []; } };
  const guardarAlbum = l => { try { localStorage.setItem(CLAVE, JSON.stringify(l.slice(0, 30))); } catch {} };
  const leer = t_ => Juego.leer(t_)[0];
  function ver(datos, i) {
    const e = leer(datos), l = album();
    const botones = [['Adoptar', () => { cerrarVisor(); window.Tarjetero?.cerrar(); cargarTexto(datos); }]];
    if (i !== undefined) {
      if (l.length > 1) botones.push(['Siguiente', () => ver(l[(i + 1) % l.length], (i + 1) % l.length)]);
      botones.push(['Quitar', () => { guardarAlbum(l.filter((_, k) => k !== i)); cerrarVisor(); window.Tarjetero?.refrescar(); }]);
    }
    mostrar(e, botones, i === undefined ? 'Gírala con el dedo.' : `Tarjeta ${i + 1} de ${l.length}`);
  }
  async function importar(archivo) {
    const datos = await desempacar(archivo); if (!datos) { const u = await Reto.deImagen(archivo); if (u && await Reto.abrir(u)) return; }
    await listas();
    try { if (!datos) throw 0; const e = leer(datos); guardarAlbum([datos, ...album().filter(d => { try { return leer(d).id !== e.id; } catch { return false; } })]); ver(datos); }
    catch (err) { console.log('CARTA', err.stack || err, datos?.length); decir(datos ? 'Esa tarjeta está dañada.' : 'Esa imagen no trae un Mono. Pide que la manden como documento.'); sonar('no'); lcd(); }
  }
  // las buenas, ya leídas: [[mono, datos], …]
  function pasadas() { const l = album().flatMap(d => { try { return [[leer(d), d]]; } catch { return []; } }); if (l.length !== album().length) guardarAlbum(l.map(x => x[1])); return l; }
  // guarda la tarjeta en Descargas; con datos se puede cargar en otro teléfono, sin datos es puro recuerdo
  async function bajar(e, datos) {
    await listas(); const { c, F } = frente(e), blob = datos ? await empacar(c, datos) : await new Promise(r => c.toBlob(r, 'image/png')), a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `mono-${F.nombre}-${new Date().toISOString().slice(0, 10)}.png` });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); if (vivo) visor.querySelector('p').textContent = datos ? 'Lista en Descargas. ' + AVISO : 'Lista en Descargas. Es de recuerdo: no trae al Mono adentro.';
  }

  window.Carta = { exportar, importar, mostrar, bajar, pasadas, verPasada: ver, cerrar: cerrarVisor, girar: (x, y) => vivo?.gira(x, y), empacar, desempacar, frente, luces, reverso, dibujante: () => { const r = dibujante(); vivo?.medir(); return r; } };
})();
