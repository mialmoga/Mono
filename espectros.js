// Fantasmas que progresan: entre más días cuidan a los demás, más bonitos se ponen y más ayudan.
// e.esp = horas cuidando · e.espT = última vez que se contaron · e.espN = último nivel avisado · e.salvo = última vez que salvó a alguien
const Espectros = (() => {
  const H = 36e5, PI = Math.PI, NIVELES = [0, 48, 120, 240, 480]; // 2, 5, 10 y 20 días
  const TITULO = ['Fantasma', 'Fantasma brillante', 'Fantasma con cadenitas', 'Fantasma con fueguitos', 'Ángel guardián'], GANA = ['', 'brillo propio', 'cadenitas', 'fueguitos que lo siguen', 'alas de luz. Ahora es ángel guardián'];
  const nivel = e => { let n = 0; if (e?.muerta) while (n < 4 && (e.esp || 0) >= NIVELES[n + 1]) n++; return n; };
  const titulo = e => TITULO[nivel(e)], dias = e => ((e.esp || 0) / 24).toFixed(1);
  const sigue = e => { const n = nivel(e); return n === 4 ? `${dias(e)} días` : `${dias(e)} de ${NIVELES[n + 1] / 24} días`; };

  // --- Cómo se ven ---
  const vive = (m, f) => { m.frustumCulled = false; m.onBeforeRender = () => f(Brillos.uT.value); return m; };
  const luz = (geo, c, op, suma = true) => new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide, blending: suma ? THREE.AdditiveBlending : THREE.NormalBlending }));
  const gr = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const AURA = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: Brillos.uT }, vertexShader: 'varying vec3 vN, vV; void main(){ vec4 p = modelViewMatrix*vec4(position, 1.0); vN = normalize(normalMatrix*normal); vV = normalize(-p.xyz); gl_Position = projectionMatrix*p; }', fragmentShader: 'varying vec3 vN, vV; uniform float uT; void main(){ float f = max(0.0, dot(normalize(vN), normalize(vV))); float a = pow(f, 2.2)*smoothstep(0.0, 0.25, f)*(0.62 + 0.1*sin(uT*2.1)); gl_FragColor = vec4(mix(vec3(0.55, 0.93, 1.0), vec3(0.97, 1.0, 0.9), f), a); }' });
  function vestir(p, e, tam) {
    const n = nivel(e), A = tam.y, W = Math.min(tam.x, 2.2, A * 0.85); if (!n) return;
    { const o = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), AURA); o.position.y = A * 0.48; o.scale.set(W * 0.78, A * 0.72, W * 0.78); o.renderOrder = -1; p.add(o); vive(o, t => { const k = 1 + Math.sin(t * 2.1) * 0.03; o.scale.set(W * 0.95 * k, A * 0.8 * k, W * 0.6); }); }
    if (n >= 2) { // una cadena floja en la panza, con su candadito
      const eslabon = new THREE.TorusGeometry(0.075, 0.022, 5, 10).scale(1, 0.68, 1), M = Criaturas.toon('#c4cfe0'); M.transparent = true; M.opacity = 0.92; const k = 20, malla = new THREE.InstancedMesh(eslabon, M, k + 5), o = new THREE.Object3D(), rx = W * 0.5 + 0.03, rz = Math.min(W * 0.46, 0.72) + 0.06;
      for (let i = 0; i < k; i++) { const a = i / k * PI * 2; o.position.set(Math.sin(a) * rx, A * (0.34 - 0.055 * Math.cos(a)), Math.cos(a) * rz); o.rotation.set(i % 2 ? PI / 2 : 0, a, 0); o.updateMatrix(); malla.setMatrixAt(i, o.matrix); }
      p.add(malla); vive(malla, t => { for (let i = 0; i < 5; i++) { const s = Math.sin(t * 2.2 - i * 0.5) * 0.05 * (i + 1); o.position.set(rx * 0.72 + s, A * 0.31 - i * 0.095, rz * 0.72); o.rotation.set(0, i % 2 ? PI / 2 : 0, PI / 2 + s); o.updateMatrix(); malla.setMatrixAt(k + i, o.matrix); } malla.instanceMatrix.needsUpdate = true; candado.position.set(rx * 0.72 + Math.sin(t * 2.2 - 2.5) * 0.3, A * 0.31 - 0.5, rz * 0.72); });
      const candado = gr(p), f = new THREE.Shape(); f.moveTo(0, -0.12); f.bezierCurveTo(-0.17, 0, -0.1, 0.13, 0, 0.05); f.bezierCurveTo(0.1, 0.13, 0.17, 0, 0, -0.12); const C = new THREE.Mesh(new THREE.ExtrudeGeometry(f, { depth: 0.04, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1 }), Criaturas.toon('#ff8fb8')); candado.add(C);
    }
    if (n >= 3) for (let i = 0; i < 3; i++) { // fueguitos
      const q = gr(p), c = ['#59f0d8', '#7ec8ff', '#b79cff'][i], a = luz(new THREE.ConeGeometry(0.085, 0.3, 7).translate(0, 0.09, 0), c, 0.75), b = luz(new THREE.SphereGeometry(0.052, 8, 6), '#ffffff', 0.95, false), h = luz(new THREE.SphereGeometry(0.17, 10, 8), c, 0.2); q.add(a, b, h);
      vive(a, t => { const w = t * 0.9 + i * PI * 2 / 3; q.position.set(Math.cos(w) * (W * 0.62 + 0.18), A * (0.55 + 0.2 * Math.sin(t * 1.3 + i * 2)), Math.sin(w) * (W * 0.5 + 0.18)); a.scale.set(1 + Math.sin(t * 13 + i) * 0.14, 1 + Math.sin(t * 17 + i * 2) * 0.24, 1); a.rotation.z = -Math.cos(w + PI / 2) * 0.3; });
    }
    if (n >= 4) { // alas y aro de luz
      const pluma = l => { const f = new THREE.Shape(); f.moveTo(0, 0); f.quadraticCurveTo(l * 0.35, l * 0.24, l, 0.02); f.quadraticCurveTo(l * 0.45, -l * 0.13, 0, 0); return new THREE.ShapeGeometry(f, 6); };
      for (const s of [-1, 1]) { const q = gr(p, s * W * 0.24, A * 0.52, -0.42); let m; [[1.05, 0.75], [0.98, 0.42], [0.82, 0.1], [0.6, -0.22]].forEach(([l, g], i) => { m = luz(pluma(l), i % 2 ? '#e6fbff' : '#a8dcff', 0.62); m.rotation.z = g; m.position.z = -i * 0.02; q.add(m); }); q.scale.x = s; vive(m, t => { q.rotation.y = -s * (0.18 + Math.sin(t * 2.4) * 0.26); }); }
      const aro = gr(p, 0, A + 0.1, 0), a = luz(new THREE.TorusGeometry(0.33, 0.04, 6, 26), '#ffe9a0', 0.95, false), b = luz(new THREE.TorusGeometry(0.33, 0.1, 6, 26), '#ffd34d', 0.28); aro.add(a, b); aro.rotation.x = 1.3; vive(a, t => { aro.position.y = A + 0.1 + Math.sin(t * 1.8) * 0.04; });
    }
  }

  // --- El tiempo que llevan cuidando ---
  const cuidados = () => Juego.todas.some(e => e.nacida && !e.muerta);
  function revisar() {
    const ya = Date.now(), hay = cuidados(); let cambio = false;
    for (const e of Juego.todas) {
      if (!e.muerta || e.adios) continue;
      if (!e.espT) { const d = (e.diario || []).filter(r => /fantasma/i.test(r[2])).at(-1); e.esp = d && hay ? Math.max(0, Math.min(1440, (ya - d[0]) / H)) : 0; e.espT = ya; cambio = true; } // a los que ya estaban se les cuenta lo que llevan
      const h = Math.max(0, (ya - e.espT) / H); if (hay) e.esp = Math.min(99999, (e.esp || 0) + h * (h < 0.05 ? Juego.factor || 1 : 1)); e.espT = ya;
      const n = nivel(e); if (n > (e.espN || 0) && !ocupado() && $('panel').hidden) {
        e.espN = n; cambio = true; window.anotarDiario?.(e.id, `Lleva ${NIVELES[n] / 24} días cuidando a los demás. Ganó ${GANA[n]}.`.slice(0, 90)); Chismes.anotar('espectro', e, '', TITULO[n].toLowerCase());
        brindis(`${nombreDe(e)} ganó ${GANA[n]}, por cuidar a los demás.`); [523, 659, 784, 1047, 1319].forEach((f, i) => nota(f, f, 0.4, i * 0.13, 'sine')); explotar(0, 1.6, 0.2, ['#cfe4ff', '#ffffff', '#ffe9a0'], 26, 2); armar();
      }
    }
    if (cambio) Juego.guardar();
    // el que ya trae fueguitos encuentra cositas de noche
    const f = Juego.todas.find(e => nivel(e) >= 3), s = Juego.s;
    if (f && s.nacida && !s.muerta && bolsa.hallazgo !== hoy() && !ocupado() && $('panel').hidden && !window.asomado?.() && t > 9) { bolsa.hallazgo = hoy(); const n = 4 + Math.floor(Math.random() * 6); bolsa.monedas += n; guardarBolsa(); brindis(`${nombreDe(f)} salió a flotar anoche y encontró ${n} monedas.`); sonar('nace'); }
    // y el ángel, si hizo falta, ya salvó a alguien (juego.js)
    const a = bolsa.angel ?? null; if (Juego.salvado) { const [de, id] = Juego.salvado; Juego.salvado = null; const v = Juego.todas.find(e => e.id === id); if (v && a !== id) { window.anotarDiario?.(id, `Estuvo muy mal, y ${de} lo cuidó toda la noche.`); brindis(`${de} cuidó a ${nombreDe(v)} toda la noche. ¡Dale de comer!`); } }
  }
  setInterval(() => window.escenarioListo && revisar(), 4000);
  return { nivel, titulo, sigue, vestir, revisar, NIVELES };
})();
