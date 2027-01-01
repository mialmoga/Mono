// El laberinto en 3D: práctica a solas y carreras entre dos
const COLORES = ['#ff5d8f', '#3d7bff'];
let alSalirJuego = null;
const textoSalir = $('salir').textContent;

const lugar = (L, c) => [c % L.lado - (L.lado - 1) / 2, Math.floor(c / L.lado) - (L.lado - 1) / 2];

// --- Los cuatro laberintos: cada uno con sus muros, su piso, sus esquinas y lo que lo rodea ---
const TEMAS = (() => {
  const en = (a, b) => a + Math.random() * (b - a), uno = l => l[Math.floor(Math.random() * l.length)], { G } = Mundo;
  // muro(P, giro): una pared de una casilla de largo, centrada en P.base; de lado a lado si giro es 0
  const en2 = (giro, u, v) => giro ? [v, u] : [u, v];
  const flor = (P, x, y, z, c, r = 0.055) => { for (let k = 0; k < 5; k++) P.pon(G.hoja, c, [x + Math.cos(k * 1.257) * r, y, z + Math.sin(k * 1.257) * r], [r * 0.8, r * 0.45, r * 0.8]); P.pon(G.hoja, '#ffd84d', [x, y + 0.02, z], r * 0.6); };
  return [
    { id: 'jardin', nombre: 'Jardín secreto', piso: 0, a: '#e6cfa0', b: '#cfae78', fuera: '#8cc65c', fuera2: '#75b04b', huella: '#8a6238', viento: 0.5,
      muro(P, g) { const [w, d] = g ? [0.2, 1.06] : [1.06, 0.2]; P.pon(G.caja, '#3d8142', [0, 0.17, 0], [w, 0.36, d]); for (let k = 0; k < 4; k++) { const [x, z] = en2(g, (k - 1.5) * 0.285, en(-0.02, 0.02)); P.pon(k % 2 ? G.bola : G.piedra, uno(['#55a84c', '#64b956', '#4a9a48']), [x, en(0.34, 0.38), z], [en(0.17, 0.2), 0.14, en(0.17, 0.2)], [0, en(0, 3), 0]); if (Math.random() < 0.2) flor(P, x + en(-0.05, 0.05), 0.5, z + en(-0.05, 0.05), uno(['#ff8fb8', '#ffffff', '#ffd23f', '#b48cff'])); } },
      esquina(P) { P.pon(G.bola, '#6cc25c', [0, 0.42, 0], 0.2); if (Math.random() < 0.35) { P.pon(G.tubo, '#8a6238', [0, 0.6, 0], [0.035, 0.25, 0.035]); P.pon(G.bola, '#5bb052', [0, 0.8, 0], 0.17); } },
      adorno(P) { const r = Math.random(); if (r < 0.4) { P.pon(G.tubo, '#fff1dc', [0.28, 0.07, -0.24], [0.035, 0.14, 0.035]); P.pon(G.hoja, '#f0524f', [0.28, 0.15, -0.24], [0.1, 0.07, 0.1]); } else flor(P, en(-0.3, 0.3), 0.06, uno([-0.3, 0.3]), uno(['#ff8fb8', '#ffffff', '#b48cff'])); },
      afuera(P) { const r = Math.random(), h = en(0.9, 1.4); if (r < 0.55) { P.pon(G.tubo, '#8a6238', [0, h * 0.35, 0], [0.11, h * 0.7, 0.11]); P.pon(G.bola, uno(['#5fb552', '#74c662', '#4c9f4a']), [0, h, 0], [0.55, 0.5, 0.55]); P.pon(G.bola, '#83d06c', [0.2, h + 0.24, 0.12], 0.32); } else if (r < 0.8) { P.pon(G.bola, '#5fae50', [0, 0.18, 0], [0.4, 0.3, 0.36]); flor(P, 0.1, 0.45, 0.1, '#ff8fb8', 0.07); } else P.pon(G.piedra, '#aeb0b8', [0, 0.12, 0], [0.3, 0.22, 0.26]); } },
    { id: 'templo', nombre: 'Templo perdido', piso: 1, a: '#f7e3ae', b: '#e6c98b', fuera: '#6f8a4c', fuera2: '#5c763f', huella: '#5d4326', viento: 0, velo: [0.82, 0.72, 0.74], farol: true, brillo: '#ffae4a',
      muro(P, g) { for (let y = 0; y < 2; y++) for (let k = 0; k < 2 + y; k++) { const n = 2 + y, l = 1.1 / n, [x, z] = en2(g, (k - (n - 1) / 2) * l, 0), a = l - 0.02, f = 0.22 - y * 0.03; P.pon(G.caja, uno(['#8d8494', '#7d7585', '#9890a0', '#736b7c']), [x, 0.115 + y * 0.21, z], g ? [f, 0.2, a] : [a, 0.2, f]); } if (Math.random() < 0.45) { const [x, z] = en2(g, en(-0.35, 0.35), 0); P.pon(G.hoja, uno(['#6f9a45', '#84ad52']), [x, 0.43, z], g ? [0.13, 0.05, 0.26] : [0.26, 0.05, 0.13]); } },
      esquina(P) { P.pon(G.caja, '#645d6e', [0, 0.27, 0], [0.27, 0.54, 0.27]); P.pon(G.caja, '#b1a9b8', [0, 0.56, 0], [0.33, 0.08, 0.33]); if (Math.random() < 0.3) { P.pon(G.tubo, '#5b4030', [0, 0.68, 0], [0.05, 0.18, 0.05]); P.pon(G.cono, '#ff7a1f', [0, 0.87, 0], [0.09, 0.24, 0.09]); P.pon(G.cono, '#ffe05a', [0, 0.84, 0.04], [0.05, 0.15, 0.05]); P.luz.push([P.base[0], 0.85, P.base[1], '#ff9a35', 1.9]); } },
      adorno(P) { if (Math.random() < 0.5) { P.pon(G.tubo, '#b3603a', [0.28, 0.1, -0.26], [0.09, 0.19, 0.09]); P.pon(G.tubo, '#8a4527', [0.28, 0.21, -0.26], [0.07, 0.04, 0.07]); } else for (let k = 0; k < 3; k++) P.pon(G.piedra, '#cdb486', [en(-0.36, -0.2), 0.04, en(0.2, 0.36)], en(0.03, 0.06)); },
      afuera(P) { const r = Math.random(); if (r < 0.4) { const n = 1 + Math.floor(en(1, 4)); for (let k = 0; k < n; k++) P.pon(G.tubo, k % 2 ? '#b99c6d' : '#c6ab7c', [0, 0.16 + k * 0.32, 0], [0.2, 0.31, 0.2]); P.pon(G.caja, '#d2b98a', [0, n * 0.32 + 0.04, 0], [0.5, 0.09, 0.5]); } else if (r < 0.8) { const h = en(1.1, 1.7); for (let k = 0; k < 4; k++) P.pon(G.tubo, '#7a5a38', [Math.sin(k * 0.5) * 0.12, h * (k + 0.5) / 4, 0], [0.075, h / 4, 0.075]); for (let k = 0; k < 6; k++) P.pon(G.cono, k % 2 ? '#4f9a4b' : '#63ad54', [0.12 + Math.cos(k * 1.047) * 0.36, h, Math.sin(k * 1.047) * 0.36], [0.13, 0.8, 0.05], [0, -k * 1.047, -1.85]); } else P.pon(G.bola, '#5f8f45', [0, 0.16, 0], [0.42, 0.3, 0.42]); } },
    { id: 'dulce', nombre: 'Tierra de dulce', piso: 2, a: '#f6d79c', b: '#dba85c', fuera: '#ffc4dc', fuera2: '#ffacd0', huella: '#8a4a2a', viento: 0,
      muro(P, g) { const t = (x, y, z, a, b, c, col) => { const q = en2(g, x, z); P.pon(G.caja, col, [q[0], y, q[1]], g ? [c, b, a] : [a, b, c]); }; t(0, 0.14, 0, 1.08, 0.28, 0.21, '#7a4527'); for (let k = 0; k < 3; k++) for (const s of [-1, 1]) t((k - 1) * 0.34, 0.15, s * 0.11, 0.26, 0.17, 0.03, '#94582f'); const c = P.crema ??= uno(['#ff8fc0', '#8fe3d0', '#fff3e0']); t(0, 0.31, 0, 1.12, 0.09, 0.26, c); for (let k = 0; k < 3; k++) { const q = en2(g, (k - 1) * 0.34 + en(-0.06, 0.06), en2(0, 0, uno([-0.12, 0.12]))[1]); P.pon(G.hoja, c, [q[0], 0.25, q[1]], [0.07, 0.09, 0.05]); } for (let k = 0; k < 5; k++) { const q = en2(g, en(-0.48, 0.48), en(-0.09, 0.09)); P.pon(G.caja, uno(['#ffd23f', '#5ac8ff', '#ff5d6c', '#8d6bff', '#ffffff']), [q[0], 0.37, q[1]], [0.07, 0.025, 0.025], [0, en(0, 3), 0]); } },
      esquina(P) { const r = Math.random(); P.pon(G.bola, uno(['#ff5d8f', '#5ac8ff', '#ffd23f', '#8ee06a']), [0, 0.4, 0], 0.17); if (r < 0.25) { P.pon(G.tubo, '#ffffff', [0, 0.68, 0], [0.025, 0.45, 0.025]); const c = uno([['#ff5d8f', '#ffffff'], ['#8d6bff', '#ffe14d'], ['#3dbbe8', '#ffffff']]); for (let k = 0; k < 3; k++) P.pon(G.disco2, c[k % 2], [0, 0.98, 0.012 * k], [0.21 - k * 0.065, 0.21 - k * 0.065, 0.07 + k * 0.02]); } },
      adorno(P) { const c = uno(['#ff6b6b', '#6be08a', '#ffd84d', '#a98bff']); if (Math.random() < 0.6) { P.pon(G.bola, c, [0.27, 0.07, -0.27], [0.09, 0.08, 0.09]); P.pon(G.bola, c, [0.27, 0.16, -0.27], 0.06); for (const s of [-1, 1]) P.pon(G.bola, c, [0.27 + s * 0.045, 0.21, -0.27], 0.028); } else P.pon(G.caja, '#ffffff', [-0.29, 0.05, 0.28], 0.1, [0, 0.5, 0]); },
      afuera(P) { const r = Math.random(); if (r < 0.4) { const c = uno(['#ff9cc8', '#9fe8ff', '#fff0a8', '#cdb0ff']); P.pon(G.tubo, '#ffffff', [0, 0.45, 0], [0.05, 0.9, 0.05]); for (const [x, y, z, k] of [[0, 1.05, 0, 0.42], [0.27, 0.95, 0.1, 0.3], [-0.27, 0.98, 0.05, 0.3], [0.05, 1.35, 0, 0.27]]) P.pon(G.bola, c, [x, y, z], k); } else if (r < 0.7) for (let k = 0; k < 7; k++) { const a = Math.max(0, k - 4) * 0.8; P.pon(G.tubo, k % 2 ? '#ff4d5e' : '#ffffff', [k > 4 ? (1 - Math.cos(a)) * 0.2 : 0, k > 4 ? 0.85 + Math.sin(a) * 0.2 : k * 0.18 + 0.09, 0], [0.075, 0.2, 0.075], [0, 0, k > 4 ? -a : 0]); } else { P.pon(G.tubo, '#c9803f', [0, 0.14, 0], [0.3, 0.28, 0.24]); P.pon(G.bola, '#fff0f6', [0, 0.38, 0], [0.36, 0.22, 0.36]); P.pon(G.bola, '#ff8fc0', [0, 0.55, 0], [0.24, 0.17, 0.24]); P.pon(G.bola, '#e0263f', [0, 0.74, 0], 0.09); } } },
    { id: 'cristal', nombre: 'Cueva de cristal', piso: 3, a: '#7f8fd0', b: '#5a63a8', fuera: '#4a4385', fuera2: '#3d3770', huella: '#d6f4ff', viento: 0, velo: [0.74, 0.72, 0.98], farol: true, brillo: '#7feaff',
      muro(P, g) { P.pon(G.caja, '#544d92', [0, 0.06, 0], g ? [0.24, 0.13, 1.1] : [1.1, 0.13, 0.24]); for (let k = 0; k < 6; k++) { const [x, z] = en2(g, (k - 2.5) * 0.19, en(-0.05, 0.05)), h = en(0.24, 0.5); P.pon(G.cristal, uno(['#8fe9ff', '#b9a2ff', '#6fb8ff', '#e0b5ff']), [x, h * 0.55, z], [0.095, h * 0.75, 0.095], [en(-0.2, 0.2), en(0, 3), en(-0.25, 0.25)]); } },
      esquina(P) { const h = en(0.45, 0.8); P.pon(G.cristal, '#c9f6ff', [0, h * 0.55, 0], [0.15, h * 0.75, 0.15], [0, en(0, 2), 0]); if (Math.random() < 0.3) P.luz.push([P.base[0], h * 0.7, P.base[1], uno(['#6fe6ff', '#c79bff']), 1.7]); },
      adorno(P) { for (let k = 0; k < 3; k++) P.pon(G.cristal, uno(['#ffd0f5', '#8fe9ff']), [0.27 + (k - 1) * 0.07, 0.08, -0.27], [0.035, en(0.08, 0.15), 0.035], [0, 0, (1 - k) * 0.4]); },
      afuera(P) { const c = uno(['#8a7be0', '#6f9cf0', '#b48cf0']); for (let k = 0; k < 4; k++) { const h = en(0.5, 1.5); P.pon(G.cristal, k % 2 ? '#a6e6ff' : c, [(k - 1.5) * 0.2, h * 0.4, en(-0.2, 0.2)], [0.17, h * 0.65, 0.17], [en(-0.2, 0.2), k, (1.5 - k) * 0.22]); } if (Math.random() < 0.4) P.luz.push([P.base[0], 0.6, P.base[1], '#9b8bff', 2.2]); } }
  ];
})();
Mundo.G.disco2 ??= new THREE.CylinderGeometry(1, 1, 1, 14).rotateX(Math.PI / 2);

function levantarMuros(L) {
  const T = TEMAS[(L.semilla >>> 4) % TEMAS.length], g = new THREE.Group(), n = L.lado, m = (n - 1) / 2, P = new Mundo.Pila(); P.luz = []; g.userData.tema = T;
  // sombra suave de los muros sobre el piso
  const K = 16, lona = document.createElement('canvas'), x2 = lona.getContext('2d'); lona.width = lona.height = (n + 2) * K; x2.fillStyle = '#000'; x2.fillRect(0, 0, lona.width, lona.width); x2.fillStyle = '#fff';
  const postes = new Set(), muro = (x, z, giro) => { P.base = [x, z]; T.muro(P, giro); for (const s of [-0.5, 0.5]) postes.add(giro ? `${x},${z + s}` : `${x + s},${z}`); const a = (x + m + 1.5) * K, b = (z + m + 1.5) * K; x2.filter = 'blur(2px)'; giro ? x2.fillRect(a - 2, b - K / 2 - 1, 8, K + 4) : x2.fillRect(a - K / 2 - 1, b - 2, K + 4, 9); };
  for (let c = 0; c < n * n; c++) {
    const x = c % n - m, z = Math.floor(c / n) - m;
    if (!L.abre[c][1]) muro(x + 0.5, z, 1); if (!L.abre[c][2]) muro(x, z + 0.5, 0);
    if (c % n === 0) muro(x - 0.5, z, 1); if (c < n) muro(x, z - 0.5, 0);
    if (c !== L.inicio && c !== L.meta && L.abre[c].filter(Boolean).length === 1 && Math.random() < 0.8 || Math.random() < 0.1) { P.base = [x, z]; T.adorno(P); }
  }
  for (const k of postes) { P.base = k.split(',').map(Number); T.esquina(P); }
  for (let k = 0; k < 70; k++) { const a = Math.random() * 6.283, r = n / 2 + 1 + Math.random() * 4.5, f = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))); P.base = [Math.cos(a) * r * f, Math.sin(a) * r * f]; if (P.base[1] > n / 2 + 0.6 && P.base[1] < n / 2 + 2.6) continue; T.afuera(P); }
  const mat = Criaturas.toon('#ffffff'); mat.vertexColors = true; g.add(new THREE.Mesh(P.geo(), mat));
  const tex = new THREE.CanvasTexture(lona), col = c => ({ value: new THREE.Color(c).convertLinearToSRGB().convertSRGBToLinear() });
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(70, 70).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ defines: { PISO_LAB: T.piso }, uniforms: { uT: Brillos.uT, uS: { value: tex }, uN: { value: n }, uA: col(T.a), uB: col(T.b), uF: col(T.fuera), uG: col(T.fuera2) }, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vP; uniform sampler2D uS; uniform float uN, uT; uniform vec3 uA, uB, uF, uG; ${Mundo.RUIDO}
      float h1(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)))*43758.5453); }
      vec2 voro(vec2 p){ vec2 i = floor(p), f = fract(p); float a = 8.0, b = 8.0, id = 0.0; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g = vec2(float(x), float(y)), o = vec2(h1(i+g), h1(i+g+7.7))*0.8 + 0.1; float d = length(g+o-f); if(d<a){ b = a; a = d; id = h1(i+g+3.1); } else if(d<b) b = d; } return vec2(b - a, id); }
      void main(){
        vec2 p = vP.xz; float borde = max(abs(p.x), abs(p.y)) - uN*0.5, r = bRuido(p*1.7), r2 = bRuido(p*6.0); vec3 c;
        #if PISO_LAB == 0
          vec2 v = voro(p*3.4); c = mix(uB*0.82, mix(uA, uB, v.y*0.55), smoothstep(0.04, 0.12, v.x)); c = mix(c, uF*0.95, step(0.80, r)*0.8);
        #elif PISO_LAB == 1
          vec2 q = p*2.0 + vec2(step(1.0, mod(floor(p.y*2.0), 2.0))*0.5, 0.0), f = abs(fract(q) - 0.5); float id = h1(floor(q)); c = mix(uA, uB, id*0.7) * (1.0 - 0.10*step(0.62, r2)); c = mix(c, uB*0.62, smoothstep(0.44, 0.47, max(f.x, f.y))); float gl = abs(length(fract(q) - 0.5) - 0.24); if(id > 0.86) c = mix(c, uB*0.7, 1.0 - smoothstep(0.03, 0.06, gl));
        #elif PISO_LAB == 2
          vec2 f = abs(fract(p*3.0) - 0.5); c = mix(uA, uB, smoothstep(0.36, 0.44, max(f.x, f.y))*0.75); c += 0.06*(1.0 - smoothstep(0.0, 0.3, length(f))); c = mix(c, uB*0.8, step(0.86, r2)*0.35);
        #else
          vec2 v = voro(p*1.7 + 3.0); c = mix(uA, uB, 0.25 + 0.6*v.y); c = mix(vec3(0.72, 0.93, 1.0), c, smoothstep(0.0, 0.07, v.x)*0.55 + 0.45); c += 0.10*step(0.93, h1(floor(p*14.0)))*(0.5 + 0.5*sin(uT*2.0 + p.x*9.0));
        #endif
        vec3 o = mix(uF, uG, step(0.52, r)); o = mix(o, uF*1.08, step(0.72, r2)*0.5); float m = smoothstep(0.02, 0.10, borde + (r2 - 0.5)*0.12);
        c = mix(c, o, m); float s = texture2D(uS, vec2(p.x + uN*0.5 + 1.0, uN*0.5 + 1.0 - p.y)/(uN + 2.0)).r; c *= 1.0 - 0.42*s*(1.0 - step(uN*0.5 + 1.0, max(abs(p.x), abs(p.y))));
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }` })); piso.userData.tex = tex; g.add(piso);
  // tinte del lugar o de la hora, con un farolito al centro
  const hora = $('lcd').dataset.hora, h = !T.farol && Mundo.HORAS[hora], tinte = T.velo || h;
  if (tinte) { const v = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { uC: { value: new THREE.Vector3(...tinte) } }, vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: `varying vec2 vP; uniform vec3 uC; void main(){ gl_FragColor = vec4(mix(uC, vec3(1.0, 0.97, 0.92), (1.0 - smoothstep(0.1, 0.95, length(vP)))*${T.farol || hora === 'noche' ? '0.9' : '0.0'}), 1.0); }` })); v.frustumCulled = false; v.renderOrder = 900; g.add(v); }
  if (P.luz.length) { const ge = new THREE.BufferGeometry(), A = [], C = [], S = []; for (const [x, y, z, c, r] of P.luz) { const k = new THREE.Color(c); A.push(x, y, z); C.push(k.r, k.g, k.b); S.push(r); } ge.setAttribute('position', new THREE.Float32BufferAttribute(A, 3)); ge.setAttribute('aC', new THREE.Float32BufferAttribute(C, 3)); ge.setAttribute('aS', new THREE.Float32BufferAttribute(S, 1));
    const o = new THREE.Points(ge, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: { uT: Brillos.uT, uPx: { get value() { return render.domElement.width * 1.58; } } }, vertexShader: 'attribute vec3 aC; attribute float aS; uniform float uT, uPx; varying vec3 vC; void main(){ vec4 p = modelViewMatrix*vec4(position, 1.0); vC = aC*(0.75 + 0.25*sin(uT*7.0 + position.x*5.0)*sin(uT*4.3 + position.z*3.0)); gl_Position = projectionMatrix*p; gl_PointSize = aS*uPx/-p.z; }', fragmentShader: 'varying vec3 vC; void main(){ float d = length(gl_PointCoord - 0.5)*2.0; gl_FragColor = vec4(vC, pow(max(0.0, 1.0 - d), 2.0)*0.55); }' })); o.frustumCulled = false; o.renderOrder = 901; g.add(o); }
  return g;
}

// La meta: una estrella en su pedestal, con su rayo de luz para verla de lejos
function ponerMeta() {
  const g = new THREE.Group(); poner(g, new THREE.CylinderGeometry(0.3, 0.36, 0.12, 8), '#f3ead2', 0, 0.06, 0); poner(g, new THREE.CylinderGeometry(0.22, 0.26, 0.1, 8), '#ffcf3a', 0, 0.16, 0);
  const f = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, l = i % 2 ? 0.13 : 0.29; f[i ? 'lineTo' : 'moveTo'](Math.sin(a) * l, Math.cos(a) * l); } const e = poner(g, new THREE.ExtrudeGeometry(f, { depth: 0.09, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 1 }).translate(0, 0, -0.045), '#ffd93d', 0, 0.62, 0); g.userData.estrella = e;
  const r = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, 3.4, 14, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uT: Brillos.uT }, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.0); }', fragmentShader: 'varying vec3 vP; uniform float uT; void main(){ float y = vP.y/3.4 + 0.5; gl_FragColor = vec4(1.0, 0.86, 0.35, (1.0 - y)*(0.30 + 0.12*sin(uT*3.0 + vP.y*5.0 + atan(vP.z, vP.x)*3.0))); }' })); r.position.y = 1.75; r.renderOrder = 902; g.add(r); return g;
}
// globito de duda, de «por aquí no» y de alegría
const GLOBOS = {}; function globito(c) { return GLOBOS[c] ??= (() => { const l = document.createElement('canvas'), x = l.getContext('2d'); l.width = l.height = 64; x.fillStyle = '#1d2614'; x.beginPath(); x.arc(32, 28, 27, 0, 7); x.fill(); x.beginPath(); x.moveTo(22, 48); x.lineTo(32, 64); x.lineTo(42, 48); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(32, 28, 22, 0, 7); x.fill(); x.fillStyle = c === '!' ? '#e8344a' : c === '♥' ? '#ff5d8f' : '#2f6fe0'; x.font = `${c === '♥' ? 34 : 28}px 'Press Start 2P', sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(c, 33, 31); const q = new THREE.CanvasTexture(l); q.colorSpace = THREE.SRGBColorSpace; return q; })(); }
// el letrerito de «TÚ» que flota sobre el tuyo en las carreras
function letreroTu(color) { const l = document.createElement('canvas'), x = l.getContext('2d'); l.width = 128; l.height = 96; x.lineJoin = 'round'; x.beginPath(); x.moveTo(12, 10); x.lineTo(116, 10); x.lineTo(116, 60); x.lineTo(84, 60); x.lineTo(64, 86); x.lineTo(44, 60); x.lineTo(12, 60); x.closePath(); x.lineWidth = 14; x.strokeStyle = '#1d2614'; x.stroke(); x.lineWidth = 5; x.strokeStyle = '#ffffff'; x.stroke(); x.fillStyle = color; x.fill(); x.fillStyle = '#ffffff'; x.font = "34px 'Press Start 2P', sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('TÚ', 66, 38); const q = new THREE.CanvasTexture(l); q.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: q, depthTest: false, transparent: true })); s.renderOrder = 951; escena.add(s); return s; }
// una patita: cojín y cuatro deditos
let PATITA = null; const patita = () => PATITA ??= (() => { const P = new Mundo.Pila(), d = new THREE.CircleGeometry(1, 9).rotateX(-Math.PI / 2); P.base = [0, 0]; P.pon(d, '#ffffff', [0, 0, 0.02], [0.062, 1, 0.05]); for (let i = 0; i < 4; i++) P.pon(d, '#ffffff', [(i - 1.5) * 0.036, 0, -0.05 - (i % 3 ? 0.018 : 0)], [0.019, 1, 0.024]); return P.geo(); })();

// corredores: [{ e, ruta, ritmo }]. ritmo: segundos por paso
function abrirLaberinto(L, corredores, fin, yo = 0) {
  irA(null); cerrar(); accion = null;
  const muros = levantarMuros(L); escena.add(muros);
  const meta = ponerMeta(); escena.add(meta);
  const [mx, mz] = lugar(L, L.meta); meta.position.set(mx, 0, mz);
  const todos = corredores.map((r, i) => {
    const m = Criaturas.crear(r.e.semilla, r.e.tipo, r.e.genes); vestir(m, r.e); m.grupo.scale.multiplyScalar(0.46); escena.add(m.grupo); marcarPoder(m.grupo, r.e.poder);
    const color = corredores.length > 1 ? COLORES[i] : muros.userData.tema.huella, h = new THREE.InstancedMesh(patita(), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, depthWrite: false }), Math.min(1300, r.ruta.length * 2)); h.count = 0; h.frustumCulled = false; h.position.y = 0.012 + i * 0.004; escena.add(h);
    const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: globito('?'), depthTest: false, transparent: true })); g.visible = false; g.renderOrder = 950; escena.add(g);
    const s = new THREE.Mesh(new THREE.CircleGeometry(0.3, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: corredores.length > 1 ? COLORES[i] : 0, transparent: true, opacity: corredores.length > 1 ? 0.55 : 0.28, depthWrite: false })); s.position.y = 0.02; escena.add(s);
    return { ...r, m, huellas: -1, nombre: m.nombre, pisadas: h, globo: g, sombra: s, fase: i, giro: 0, hasta: 0, queja: 0 };
  });
  const mapita = Object.assign(document.createElement('canvas'), { id: 'mapalab', width: 120, height: 120 }); $('pantalla').after(mapita);
  laber = { L, muros, meta, corredores: todos, marcas: [], t0: t + 2.3, fin, listo: false, mapita, nace: t, mira: null, yo, tu: todos.length > 1 ? letreroTu(COLORES[yo]) : null };
  dibujarMapita(laber);
  suelo.visible = false; // el piso de la casa se encima con el del laberinto
  document.body.classList.add('peleando', 'enlab'); $('salida').hidden = false; $('salir').textContent = 'Salir';
  $('vidas').hidden = todos.length < 2;
  if (todos.length > 1) [...$('vidas').children].forEach((b, i) => { b.firstChild.textContent = (i === yo ? '▸ ' : '') + todos[i].nombre; b.classList.toggle('tuyo', i === yo); b.lastChild.style.setProperty('--v', '0%'); });
  SONIDOS.entrada();
}
function dibujarMapita(G) {
  const { L, mapita } = G, x = mapita.getContext('2d'), n = L.lado, k = 112 / n, q = c => [4 + (c % n + 0.5) * k, 4 + (Math.floor(c / n) + 0.5) * k]; x.clearRect(0, 0, 120, 120); x.lineCap = x.lineJoin = 'round';
  G.corredores.forEach((r, i) => { x.strokeStyle = G.corredores.length > 1 ? COLORES[i] : '#ffd23f'; x.lineWidth = k * 0.3; x.beginPath(); const d = G.corredores.length > 1 ? (i ? 1.5 : -1.5) : 0; for (let j = 0; j <= Math.max(0, r.huellas); j++) { const [a, b] = q(r.ruta[j]); x[j ? 'lineTo' : 'moveTo'](a + d, b + d); } x.stroke(); });
  x.strokeStyle = '#f4f8e4'; x.lineWidth = 2; x.beginPath(); for (let c = 0; c < n * n; c++) { const [a, b] = q(c), m = k / 2; if (!L.abre[c][1]) { x.moveTo(a + m, b - m); x.lineTo(a + m, b + m); } if (!L.abre[c][2]) { x.moveTo(a - m, b + m); x.lineTo(a + m, b + m); } if (c % n === 0) { x.moveTo(a - m, b - m); x.lineTo(a - m, b + m); } if (c < n) { x.moveTo(a - m, b - m); x.lineTo(a + m, b - m); } } x.stroke();
  const [a, b] = q(L.meta); x.fillStyle = '#ffd93d'; x.beginPath(); x.arc(a, b, k * 0.34, 0, 7); x.fill();
  G.corredores.forEach((r, i) => { const [a, b] = q(r.ruta[Math.max(0, r.huellas)]); x.fillStyle = G.corredores.length > 1 && i === G.yo ? '#ffffff' : '#1d2614'; x.beginPath(); x.arc(a, b, k * (G.corredores.length > 1 && i === G.yo ? 0.5 : 0.38), 0, 7); x.fill(); x.fillStyle = G.corredores.length > 1 ? COLORES[i] : '#ffffff'; x.beginPath(); x.arc(a, b, k * 0.26, 0, 7); x.fill(); });
}
function salirLaberinto() {
  const G = laber, alMenu = !$('labsel').hidden;
  G.muros.children.forEach(o => { o.userData.tex?.dispose(); o.material.dispose(); }); soltar(G.muros); soltar(G.meta); G.corredores.forEach(r => { soltar(r.m.grupo); escena.remove(r.pisadas, r.globo); r.pisadas.dispose(); r.pisadas.material.dispose(); r.globo.material.dispose(); soltar(r.sombra); }); G.marcas.forEach(soltar); G.mapita.remove(); if (G.tu) { escena.remove(G.tu); G.tu.material.map.dispose(); G.tu.material.dispose(); }
  laber = null; limpiarEfectos(); camara.position.set(0, 2.1, 6.4); camara.lookAt(0, 1, 0);
  suelo.visible = true; $('salir').textContent = textoSalir;
  document.body.classList.remove('peleando', 'enlab'); $('vidas').hidden = $('salida').hidden = true; [...$('vidas').children].forEach(b => b.classList.remove('tuyo'));
  cambiar();
  alSalirJuego?.(); alSalirJuego = null;
  if (alMenu) { irA('jugar'); $('labsel').hidden = true; $('laberinto').onclick(); }
}
const suaveLab = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, matLab = new THREE.Matrix4(), giroLab = new THREE.Quaternion(), arribaLab = new THREE.Vector3(0, 1, 0), unoLab = new THREE.Vector3(1, 1, 1);
function cuadroLab() {
  const G = laber, L = G.L, pasado = Math.max(0, t - G.t0), dt = Math.min(0.05, t - (G.antes ?? t)), dos = G.corredores.length > 1; G.antes = t;
  const es = G.meta.userData.estrella; es.rotation.y = t * 2.2; es.position.y = 0.66 + (G.listo ? 1.05 * suaveLab((t - G.fini) / 0.5) : 0) + Math.sin(t * 2.6) * 0.06;
  // la carrera se detiene cuando llega el primero
  const tope = Math.min(...G.corredores.map(r => (r.ruta.length - 1) * r.ritmo)), ahora = Math.min(pasado, tope); let cambio = false;
  G.corredores.forEach((r, i) => {
    // dobla las esquinas en curva: va de la mitad de un pasillo a la mitad del siguiente
    const n = r.ruta.length - 1, avance = Math.min(n, ahora / r.ritmo), k = Math.min(n, Math.round(avance)), f = avance - k + 0.5, en = j => lugar(L, r.ruta[Math.max(0, Math.min(n, j))]), A = en(k - 1), B = en(k), C = en(k + 1), a = (1 - f) * (1 - f), b = 2 * f * (1 - f), c = f * f, p = [0, 1].map(q => a * (A[q] + B[q]) / 2 + b * B[q] + c * (B[q] + C[q]) / 2), v = [0, 1].map(q => (1 - f) * (B[q] - A[q]) + f * (C[q] - B[q])), lado = dos ? (i ? 0.15 : -0.15) : 0;
    const anda = pasado > 0 && !G.listo, vel = Math.hypot(v[0], v[1]); if (anda && vel > 0.12) { const meta = Math.atan2(v[0], v[1]); let d = (meta - r.giro) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; r.giro += d * Math.min(1, dt * Math.min(22, 2.6 / r.ritmo)); }
    if (anda) r.fase += dt * Math.min(19, 2.4 / r.ritmo);
    const gane = G.listo && (G.gana === undefined ? r.ruta[n] === L.meta : G.gana === i), triste = G.listo && !gane; if (G.listo) { r.giro += (-r.giro) * Math.min(1, dt * 5); }
    const llego = G.listo ? Math.min(1, (t - G.fini) / 0.5) : 0, fx = p[0] + lado, fz = p[1] + (gane && r.ruta[n] === L.meta ? 0.62 * llego : 0);
    r.brio = (r.brio ?? 0) + ((anda ? 1 : 0) - (r.brio ?? 0)) * Math.min(1, dt * 8); andarFuera(r.m, r.e, fx, fz, r.fase, r.brio, r.giro);
    if (pasado <= 0) r.m.grupo.position.y += Math.abs(Math.sin(t * 7 + i)) * 0.05; if (gane) r.m.grupo.position.y += Math.abs(Math.sin(t * 6.5)) * 0.3; if (triste) { r.m.grupo.rotation.x = 0.18; for (const b in r.m.boca) r.m.boca[b].visible = b === 'sad'; r.m.ojos.forEach(o => o.scale.y = 0.45); }
    r.sombra.position.x = fx; r.sombra.position.z = fz; r.x = fx; r.z = fz;
    while (r.huellas < Math.floor(avance)) { // rastro de por dónde pasó, y lo que piensa en cada cruce
      const j = ++r.huellas, c = r.ruta[j], [x, z] = lugar(L, c); cambio = true;
      if (j) { const [ox, oz] = lugar(L, r.ruta[j - 1]), g = Math.atan2(x - ox, z - oz) + Math.PI; giroLab.setFromAxisAngle(arribaLab, g); for (const s of [0, 1]) if (r.pisadas.count < r.pisadas.instanceMatrix.count) { const q = 0.3 + s * 0.45, l = (s ? 0.065 : -0.065); matLab.compose(new THREE.Vector3(ox + (x - ox) * q + lado + Math.cos(g) * l, 0, oz + (z - oz) * q - Math.sin(g) * l), giroLab, unoLab); r.pisadas.setMatrixAt(r.pisadas.count++, matLab); } r.pisadas.instanceMatrix.needsUpdate = true; }
      if (j && j < n) { const regresa = r.ruta[j + 1] === r.ruta[j - 1], cruce = L.abre[c].filter(Boolean).length > 2;
        if (regresa) { r.globo.material.map = globito('!'); r.hasta = t + 0.55; if (t > r.queja) { r.queja = t + 4; if (!mudo && audio?.state === 'running') Voces.decir(audio, r.e, Math.random() < 0.5 ? 'decepcion' : 'curioso', 0.4); else nota(240, 170, 0.1, 0, 'triangle'); } } else if (cruce && t > r.hasta) { r.globo.material.map = globito('?'); r.hasta = t + 0.4; } }
    }
    if (gane) { r.globo.material.map = globito('♥'); r.hasta = t + 1; } r.globo.visible = t < r.hasta; if (r.globo.visible) { const e = 0.42 * (0.9 + Math.sin(t * 14) * 0.06); r.globo.scale.set(e, e, 1); r.globo.position.set(r.x + (dos ? 0.42 : 0.24), (dos ? 0.72 : 1.12) + r.m.grupo.position.y, r.z); }
    if (dos) { const cerca = 1 - L.dist[r.ruta[Math.max(0, r.huellas)]] / L.dist[L.inicio]; $('vidas').children[i].lastChild.style.setProperty('--v', Math.round(Math.max(0, Math.min(1, cerca)) * 100) + '%'); }
  });
  if (cambio) dibujarMapita(G);
  if (G.tu) { const r = G.corredores[G.yo], e = Math.max(0.5, Math.min(1.5, (G.mira?.d ?? 9) * (G.mira && t > G.nace + 2.3 ? 0.085 : 0.16))); G.tu.scale.set(e, e * 0.75, 1); G.tu.position.set(r.x, 0.82 + e * 0.38 + r.m.grupo.position.y * 0.5 + Math.abs(Math.sin(t * 3.4)) * 0.07, r.z - 0.22); }
  // cámara: enseña todo, baja con tu Mono, y al final vuelve a subir
  const n = L.lado, [r1, r2] = G.corredores, foco = G.listo && dos ? G.corredores[G.gana ?? 0] : null, junta = dos && !foco ? Math.hypot(r1.x - r2.x, r1.z - r2.z) : 0, prisa = 1 + Math.max(0, 0.22 - Math.max(...G.corredores.map(r => 1 * r.ritmo))) * 2.4;
  const X = foco ? foco.x : dos ? (r1.x + r2.x) / 2 : r1.x, Z = foco ? foco.z : dos ? (r1.z + r2.z) / 2 : r1.z, lejos = Math.min(n * 1.9, foco ? 4.6 : Math.max(5.7 * prisa, junta * 2.3 + 4.4)), sube = G.listo && !dos ? suaveLab((t - G.fini - 1.3) / 1.4) : 0, baja = suaveLab((t - G.nace - 0.9) / 1.4) * (1 - sube);
  const M = G.mira ??= { x: X, z: Z, d: lejos }, q = 1 - Math.exp(-dt * 3.4); M.x += (X - M.x) * q; M.z += (Z - M.z) * q; M.d += (lejos - M.d) * (1 - Math.exp(-dt * 2)); const D = n * 2.02 + (M.d - n * 2.02) * baja, cx = M.x * baja, cz = (M.z - (dos ? 0.62 : 0.15)) * baja + 0.25 * (1 - baja), an = 0.98 - 0.09 * baja;
  camara.position.set(cx, D * Math.sin(an), cz + D * Math.cos(an)); camara.lookAt(cx, 0.3 * baja, cz); G.mapita.style.opacity = baja > 0.6 ? 0.92 : 0;
  // al acabar la práctica, se ilumina el camino más corto
  if (G.listo && !dos && sube > 0.5 && !G.ideal) { G.ideal = []; let c = L.inicio; while (c !== L.meta) { G.ideal.push(c); c = [0, 1, 2, 3].filter(d => L.abre[c][d]).map(d => L.vecino(c, d)).find(v => L.dist[v] === L.dist[c] - 1); } G.ideal.forEach(c => { const [x, z] = lugar(L, c), o = new THREE.Mesh(new THREE.SphereGeometry(0.13, 9, 7), new THREE.MeshBasicMaterial({ color: '#ffe14d' })); o.position.set(x, 0.2, z); o.scale.setScalar(0.001); escena.add(o); G.marcas.push(o); }); G.brota = t; }
  G.marcas.forEach((o, i) => { const k = suaveLab((t - G.brota - i * 0.045) / 0.25); o.scale.setScalar(Math.max(0.001, k * (1 + 0.25 * Math.sin(t * 5 - i * 0.6)))); });
  if (!G.listo) {
    $('info').textContent = pasado <= 0 ? `${G.muros.userData.tema.nombre}. ¿Listos?` : `Pasos: ${Math.floor(ahora / G.corredores[0].ritmo)}`;
    if (pasado >= tope && pasado > 0) { G.listo = true; G.fini = t; G.fin(G); }
  }
  moverChispas(dt);
}

// --- Práctica ---
const listoParaLab = s => !s.nacida ? 'Primero tiene que nacer.' : s.muerta ? null : s.durmiendo ? 'Está dormido. Tócalo dos veces para despertarlo.' : s.enfermo ? 'Se siente mal. Cúralo primero.' : s.n.energia < 6 ? 'Necesita dormir antes de practicar.' : null;
function practicarLab() {
  Juego.avanzar(); const s = Juego.s, no = listoParaLab(s);
  if (no) { decir(no); sonar('no'); return lcd(); }
  const antes = s.lab || Cerebro.nuevo(), r = Cerebro.practicar(antes, crypto.getRandomValues(new Uint32Array(1))[0]);
  const m0 = Cerebro.maestria(antes), m1 = Cerebro.maestria(r.cerebro);
  Juego.practicar(r.cerebro);
  abrirLaberinto(r.L, [{ e: s, ruta: r.ruta, ritmo: Math.min(0.36, 18 / Math.max(1, r.pasos)) }], () => {
    $('info').textContent = `${r.llego ? `Salió en ${r.pasos} pasos (ideal ${r.L.dist[r.L.inicio]}).` : 'Se perdió.'} Maestría ${m0}% → ${m1}%.`;
    if (r.llego) { SONIDOS.gana(); explotar(laber.meta.position.x, 0.8, laber.meta.position.z, ['#ffd93d', '#ffffff', '#ff5d8f', '#6ee7ff'], 30, 3); } else SONIDOS.falla();
    if (!mudo && audio?.state === 'running') Voces.decir(audio, s, r.llego ? 'euforia' : 'decepcion', 0.8, 0.5);
  });
}

// --- Carrera: mismos cerebros y misma semilla dan la misma carrera en los dos teléfonos ---
function carreraLab(criaturas, semilla, alFinal, yo = 0) { // yo: cuál de los dos es el tuyo
  const L = Cerebro.crear(9, semilla);
  const corridas = criaturas.map((e, i) => {
    const cerebro = e.lab || Cerebro.nuevo(), r = Cerebro.correr(L, cerebro.w, (semilla + i * 991) >>> 0, 600, Cerebro.firmeza(cerebro));
    return { ...r, e, prisa: (1 + (e.velocidad || 5) * 0.004) * (e.poder === 'turbo' ? 1.3 : 1) };
  });
  const [a, b] = corridas, tiempo = r => r.llego ? r.pasos / r.prisa : 1e6 + L.dist[r.ruta[r.ruta.length - 1]];
  const ganador = tiempo(a) === tiempo(b) ? semilla % 2 : tiempo(a) < tiempo(b) ? 0 : 1;
  const base = Math.min(0.34, 24 / Math.max(1, corridas[ganador].pasos));
  abrirLaberinto(L, corridas.map(r => ({ e: r.e, ruta: r.ruta, ritmo: base / r.prisa })), G => {
    const g = G.corredores[ganador]; G.gana = ganador; if (!mudo && audio?.state === 'running') Voces.decir(audio, g.e, 'euforia', 0.8, 0.6);
    $('info').textContent = `${corridas[ganador].llego ? `¡Gana ${g.nombre} en ${corridas[ganador].pasos} pasos!` : `Nadie salió. Gana ${g.nombre} por quedar más cerca.`} ${alFinal(ganador) || ''}`;
    SONIDOS.gana(); explotar(g.m.grupo.position.x, 0.9, g.m.grupo.position.z, ['#ff5d8f', '#ffd93d', '#6ee7ff', '#9dff7a'], 30, 3.5);
  }, yo);
  return ganador;
}

// Sus gustos aprendidos, en palabras
function loQueSabe(c) {
  if (!c?.n) return 'Todavía no sabe nada. ¡A practicar!'; const w = c.w;
  const l = [[w[0] - w[1], 'busca caminos nuevos'], [-w[2], 'ya no se regresa'], [w[3], 'se orienta hacia la estrella'], [-w[4], 'huele los callejones'], [w[5], 'agarra vuelo en lo derecho'], [w[6], 'reconoce la meta']].filter(x => x[0] > 0.2).sort((a, b) => b[0] - a[0]).slice(0, 3).map(x => x[1]);
  return l.length ? `Ya aprendió: ${l.join(', ')}.` : 'Apenas le está agarrando la onda.';
}
$('labnota').insertAdjacentHTML('afterend', '<div id="labbarra"><i></i></div><p id="labsabe"></p>');
$('laberinto').onclick = () => {
  if (!$('labsel').hidden) { $('labsel').hidden = true; return; }
  Juego.avanzar(); cerrar(); $('jugar').hidden = $('red').hidden = true;
  const s = Juego.s;
  if (!s.nacida) { decir('Primero tiene que nacer.'); return lcd(); }
  $('labrival').replaceChildren(new Option('Rival salvaje', 'salvaje'), ...[...Juego.presentes, ...Juego.caja].filter(e => e.nacida && e !== s).map(e => new Option(nombreDe(e), e.id)));
  $('labnota').textContent = `${nombreDe(s)}: maestría ${Cerebro.maestria(s.lab || Cerebro.nuevo())}%, ${s.lab?.n || 0} prácticas.`;
  $('labbarra').firstChild.style.width = Cerebro.maestria(s.lab || Cerebro.nuevo()) + '%'; $('labsabe').textContent = loQueSabe(s.lab);
  $('labsel').hidden = false; $('labsel').scrollIntoView({ block: 'nearest' });
};
$('labpractica').onclick = () => practicarLab();
$('labcarrera').onclick = () => {
  Juego.avanzar(); const s = Juego.s, no = listoParaLab(s);
  if (no) { decir(no); sonar('no'); return lcd(); }
  let rival = [...Juego.presentes, ...Juego.caja].find(e => String(e.id) === $('labrival').value);
  if (!rival) { // el salvaje llega con algo de práctica
    rival = salvaje(); let c = Cerebro.nuevo();
    for (let i = Math.floor(Math.random() * 25); i > 0; i--) c = Cerebro.practicar(c, rival.semilla + i).cerebro;
    rival.lab = c;
  }
  if (!s.muerta) Juego.cansar(6);
  carreraLab([{ ...s, poder: usarPoder($('plab').value) }, rival], crypto.getRandomValues(new Uint32Array(1))[0], g => {
    const pleito = Rivales.fin(s, rival, g === 0);
    if (g !== 0) return pleito;
    if (rival.salvaje) window.evento?.('ganar');
    const n = rival.salvaje ? 5 : 0; if (n) { bolsa.monedas += n; guardarBolsa(); }
    return (n ? `+${n} monedas` : '') + pleito;
  });
};
for (const x of document.querySelectorAll('nav button, #explorar, #abrirjuegos, #lluviaya')) x.addEventListener('click', () => $('labsel').hidden = true);
$('salir').addEventListener('click', () => { if (laber) salirLaberinto(); });
