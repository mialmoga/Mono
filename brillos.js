// Lo que hace que Monos y mundo se vean con más vida: luz de contorno, sombras frías, pisos con textura,
// agua, burbujas tornasol, ojos con reflejo y cielos. Se carga justo después de three.js.
const Brillos = (() => {
  let hondo = 0; // 1 cuando la escena está bajo el agua
  setInterval(() => { const l = document.getElementById('lcd')?.classList; hondo = l && (l.contains('bajoagua') || l.contains('carrera-mar')) ? 1 : 0; }, 150);
  const uT = { get value() { return performance.now() / 1000 % 1000; } }, uHondo = { get value() { return hondo; } };

  const RUIDO = `
float bAzar(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)))*43758.5453); }
float bRuido(vec2 p){ vec2 i = floor(p), f = p - i; f = f*f*(3.0 - 2.0*f); return mix(mix(bAzar(i), bAzar(i + vec2(1.0,0.0)), f.x), mix(bAzar(i + vec2(0.0,1.0)), bAzar(i + vec2(1.0,1.0)), f.x), f.y); }
float bRed(vec2 p, float t){ float a = bRuido(p + vec2(t*0.35, -t*0.2) + bRuido(p*1.4 - t*0.3)*1.5); return pow(1.0 - abs(a*2.0 - 1.0), 7.0); } // la red de luz del agua
`;
  // PISO: 1 pasto · 2 arena · 3 pavimento · 4 tierra · 5 fondo del mar · 6 agua (ORILLA: en qué x empieza la playa)
  const PISOS = { pasto: 1, arena: 2, pavimento: 3, tierra: 4, fondo: 5, agua: 6 };
  const COLOR = `
#ifdef PISO
  vec2 bP = vMundo.xz; float bLejos = 1.0 - smoothstep(0.25, 0.9, max(fwidth(bP.x), fwidth(bP.y))*4.0), bMancha = bRuido(bP*0.33)*0.65 + bRuido(bP*1.1 + 9.0)*0.35;
  #if PISO == 1
    diffuseColor.rgb *= mix(0.84, 1.1, floor(bMancha*4.0 + 0.5)/4.0);
    { vec2 q = bP*vec2(3.4, -2.6); q.x += 0.5*mod(floor(q.y), 2.0); vec2 c = floor(q), f = fract(q) - vec2(0.5, 0.2); float h = bAzar(c), s = (h - 0.3)*0.9; f.x += (bAzar(c + 5.0) - 0.5)*0.5;
      float m = step(0.42, h)*step(0.0, f.y)*(1.0 - smoothstep(0.03, 0.07, min(abs(f.x - f.y*s), abs(f.x + f.y*0.45))))*step(f.y, 0.25 + 0.4*h); diffuseColor.rgb *= 1.0 + m*(h > 0.72 ? 0.32 : -0.24)*bLejos; } // matitas
  #elif PISO == 2
    diffuseColor.rgb *= mix(0.9, 1.05, floor(bMancha*4.0 + 0.5)/4.0);
    diffuseColor.rgb *= 1.0 - 0.09*smoothstep(0.55, 0.9, sin(bP.y*5.5 + bRuido(bP*0.8)*7.0))*bLejos; diffuseColor.rgb *= 1.0 - 0.22*step(0.965, bAzar(floor(bP*7.0)))*bLejos; // ondas del viento y piedritas
  #elif PISO == 3
    diffuseColor.rgb *= mix(0.86, 1.06, bMancha); { float h = bAzar(floor(bP*8.0)); diffuseColor.rgb *= 1.0 + bLejos*(step(0.93, h)*0.3 - step(h, 0.09)*0.2); }
    diffuseColor.rgb *= 1.0 - 0.3*(1.0 - smoothstep(0.0, 0.035, abs(bRuido(bP*0.5 + 30.0) - 0.5)))*step(0.55, bRuido(bP*0.21))*bLejos; // grietas
  #elif PISO == 4
    diffuseColor.rgb *= mix(0.82, 1.08, floor(bMancha*4.0 + 0.5)/4.0); { vec2 q = bP*3.0, c = floor(q); float h = bAzar(c), d = length(fract(q) - 0.5 - (vec2(h, bAzar(c + 3.0)) - 0.5)*0.4); diffuseColor.rgb *= 1.0 + bLejos*step(0.7, h)*((1.0 - smoothstep(0.1, 0.15, d))*0.28); }
  #elif PISO == 5
    diffuseColor.rgb *= mix(0.8, 1.06, floor(bMancha*4.0 + 0.5)/4.0)*(1.0 - 0.1*smoothstep(0.5, 0.9, sin(bP.y*4.5 + bRuido(bP*0.7)*8.0))*bLejos);
  #elif PISO == 6
    { float olita = bRuido(bP*vec2(0.5, 0.9) + vec2(-uT*0.5, uT*0.15)); diffuseColor.rgb *= mix(0.78, 1.12, floor(olita*4.0 + 0.5)/4.0);
      diffuseColor.rgb += vec3(0.75, 0.95, 1.0)*bRed(bP*1.25, uT)*0.45*max(bLejos, 0.3); // red de luz
      float chis = step(0.985, bAzar(floor(bP*5.0) + floor(uT*2.5))); diffuseColor.rgb += chis*0.6*bLejos;
    #ifdef ORILLA
      float o = bP.x - ORILLA - 0.3 - 0.22*sin(uT*0.9) - 0.3*bRuido(vec2(bP.y*0.9, uT*0.3)); // la espuma va y viene
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), clamp(step(o, 0.0)*(0.3 + 0.6*step(0.45, bRuido(bP*3.2 + vec2(uT*0.3, 0.0)))) + step(abs(o - 0.75), 0.09)*0.6 + step(abs(o - 1.6), 0.06)*0.35, 0.0, 1.0));
      diffuseColor.rgb *= mix(1.12, 0.72, smoothstep(0.0, 5.0, o));
    #endif
    }
  #endif
#endif
`;
  const LUZ = `
#if defined(TOON) && !defined(PISO) && !defined(MATERIAL)
  { vec3 bV = normalize(vViewPosition), bArriba = (viewMatrix*vec4(0.0, 1.0, 0.0, 0.0)).xyz; float bCielo = dot(normal, bArriba), bPlano = 1.0 - smoothstep(0.93, 0.98, bCielo);
    float bClaro = dot(reflectedLight.directDiffuse, vec3(1.0))/(dot(diffuseColor.rgb, vec3(1.0)) + 0.01);
    outgoingLight *= mix(vec3(0.8, 0.86, 1.16), vec3(1.03, 1.0, 0.96), smoothstep(0.2, 0.6, bClaro)); // sombra fría, luz tibia
    float bOrilla = smoothstep(0.55, 0.68, 1.0 - max(dot(normal, bV), 0.0))*(0.35 + 0.65*smoothstep(-0.2, 0.6, bCielo))*bPlano;
    outgoingLight += (diffuseColor.rgb*0.45 + 0.05)*bOrilla; // luz de contorno
    #if NUM_DIR_LIGHTS > 0
      vec3 bH = normalize(directionalLights[0].direction + bV); outgoingLight += (diffuseColor.rgb*0.35 + 0.09)*smoothstep(0.945, 0.965, dot(normal, bH))*bPlano; // brillito
    #endif
    outgoingLight += vec3(0.55, 0.85, 0.95)*bRed(vMundo.xz*1.5 + vMundo.y*0.6, uT)*(0.08 + 0.3*max(bCielo, 0.0))*uHondo;
  }
#endif
#if defined(PISO)
  #if PISO < 6
    outgoingLight += diffuseColor.rgb*vec3(0.7, 1.0, 1.05)*bRed(vMundo.xz*0.9, uT)*0.75*uHondo;
  #endif
#endif
#include <opaque_fragment>`;
  // --- De qué está hecho cada Mono (MATERIAL): 1 plastilina · 2 peluche · 3 gomita · 4 metal · 5 cristal · 6 perla ---
  const MATERIAL = `
#ifdef MATERIAL
  { vec3 bV = normalize(vViewPosition), bArriba = (viewMatrix*vec4(0.0, 1.0, 0.0, 0.0)).xyz, bL = normalize(bArriba*0.8 + vec3(0.35, 0.0, 0.5)), bC = diffuseColor.rgb;
    #if NUM_DIR_LIGHTS > 0
      bL = directionalLights[0].direction;
    #endif
    float nv = max(dot(normal, bV), 0.0), nl = dot(normal, bL), up = dot(normal, bArriba), wr = nl*0.5 + 0.5, sp = max(dot(normal, normalize(bL + bV)), 0.0); vec3 rf = reflect(-bV, normal), pz = vLoc;
  #if MATERIAL == 1
    float hu = sin(length(pz.xy - vec2(0.2, 0.1))*75.0 + bRuido(pz.xy*6.0)*5.0)*smoothstep(0.55, 0.75, bRuido(pz.xy*2.3 + pz.z)); // huellas de dedos
    vec3 g = mix(bC, vec3(dot(bC, vec3(0.33))), 0.12); outgoingLight = g*(0.34 + 0.72*smoothstep(0.0, 1.0, wr))*mix(vec3(0.86,0.9,1.12), vec3(1.04,1.0,0.95), wr); outgoingLight *= 0.93 + 0.12*bRuido(pz.xy*4.0 + pz.z*3.0) + hu*0.045;
  #elif MATERIAL == 2
    float an = pz.x*1.0 + pz.z*0.7; vec2 q = vec2(an*13.0 + bRuido(vec2(an*5.0, pz.y*5.0))*3.0, pz.y*11.0 + bRuido(vec2(an*7.0, 3.0))*4.0); float pe = bRuido(q)*0.6 + bRuido(q*vec2(2.1, 1.7) + 5.0)*0.4; pe = floor(pe*5.0)/4.0; // mechones
    outgoingLight = bC*(0.36 + 0.66*wr)*(0.70 + 0.52*pe); outgoingLight = mix(outgoingLight, mix(bC, vec3(1.0), 0.45)*(0.55 + 0.5*wr), smoothstep(0.45, 1.0, 1.0 - nv + (pe - 0.5)*0.35)*0.75); // orilla afelpada
  #elif MATERIAL == 3
    vec3 ho = bC*bC*0.85 + bC*0.12, cl = mix(bC, vec3(1.0), 0.18)*1.25; float pasa = smoothstep(-0.35, 1.0, -nl*0.75 + (1.0 - nv)*0.75 - up*0.25); // la luz entra por arriba y sale del otro lado
    outgoingLight = mix(ho*(0.75 + 0.5*wr), cl, pasa*0.85 + 0.12); outgoingLight += (bC*0.5 + 0.5)*(smoothstep(0.90, 0.93, sp)*0.55 + smoothstep(0.75, 1.0, sp)*0.12);
    vec3 ce = floor(pz*21.0); float az = bAzar(ce.xy + ce.z*7.13), gr = step(0.80, az)*(1.0 - smoothstep(0.28, 0.42, length(fract(pz*21.0) - 0.5))); outgoingLight += vec3(1.0)*gr*(0.10 + 0.9*pow(max(0.0, sin(az*90.0 + dot(rf, vec3(9.0, 13.0, 5.0)))), 10.0)); // azuquitar
  #elif MATERIAL == 4
    float y = dot(rf, bArriba) + 0.10*sin(rf.x*4.0 + 1.0) + 0.12*rf.x; vec3 e = y > 0.0 ? mix(vec3(1.0), vec3(0.20,0.27,0.42), pow(clamp(y*1.1, 0.0, 1.0), 0.7)) : mix(vec3(0.03,0.03,0.05), vec3(0.62,0.52,0.48), smoothstep(0.0, 0.85, -y)); e = mix(vec3(0.03,0.03,0.05), e, smoothstep(0.0, 0.09, abs(y + 0.02)));
    outgoingLight = e*mix(vec3(0.75,0.77,0.82), bC*1.35 + 0.05, 0.78) + bC*0.10; outgoingLight += vec3(1.0,0.97,0.9)*(smoothstep(0.955, 0.975, sp)*0.8 + pow(1.0 - nv, 4.0)*0.35);
  #elif MATERIAL == 5
    vec3 fa = vec3(0.0); for(int i=0;i<3;i++){ float de = 0.05*float(i); vec3 q = pz*2.6 + normal*(0.9 + de*3.0) + bV*(0.6 + de*4.0); vec3 c = floor(q), f = fract(q); float t = step(f.x + f.y + f.z, 1.5); float h = bAzar(c.xy + c.z*3.7 + t*11.0); float o = min(min(f.x, f.y), min(f.z, abs(f.x + f.y + f.z - 1.5)*0.6)); fa[i] = h*h*0.85 + 0.55*(1.0 - smoothstep(0.0, 0.05, o)); } // facetas de adentro, cada color un poco corrido
    outgoingLight = mix(vec3(0.72,0.86,1.0), bC, 0.62)*(0.22 + 0.95*fa) + bC*0.16; vec3 ar = 0.5 + 0.5*cos(6.2831*(nv*1.7 + dot(normal, vec3(0.4, 0.7, 0.2)) + vec3(0.0, 0.33, 0.67)));
    outgoingLight += ar*ar*(0.10 + 0.5*pow(1.0 - nv, 2.0)) + vec3(1.0)*(smoothstep(0.93, 0.95, sp)*0.9 + smoothstep(0.55, 0.9, dot(rf, bArriba))*0.16); outgoingLight += vec3(1.0)*step(0.985, bAzar(floor(pz.xy*13.0) + floor(pz.z*13.0)))*pow(max(0.0, sin(uT*2.0 + pz.x*20.0 + pz.y*13.0)), 12.0);
  #elif MATERIAL == 6
    vec3 ir = 0.5 + 0.5*cos(6.2831*(nv*0.95 + up*0.28 + bRuido(pz.xy*1.6 + pz.z)*0.22 + vec3(0.0, 0.33, 0.67))); vec3 na = mix(bC, vec3(0.93,0.90,0.92), 0.50);
    outgoingLight = na*(0.42 + 0.62*wr)*mix(vec3(1.0), 0.55 + ir*0.9, 0.42 + 0.3*(1.0 - nv)); outgoingLight += vec3(1.0,0.98,0.95)*(pow(sp, 14.0)*0.38 + pow(1.0 - nv, 3.0)*0.32) + ir*pow(1.0 - nv, 2.0)*0.14;
  #elif MATERIAL == 7
    vec3 w = pz.yxz; if(abs(bArriba.y) > 0.0 && uAlta > 0.5) w = pz.xyz; float an = w.x*0.8 + bRuido(vec2(w.y*0.9, (w.x + w.z)*2.0))*0.55 + w.z*0.6, ve = bRuido(vec2(an*24.0, w.y*1.1)), an2 = abs(fract(an*5.5) - 0.5)*2.0; // vetas a lo largo de la pieza
    vec2 nu = vec2(w.y*1.3, an*2.2); float kn = length((fract(nu) - 0.5)*vec2(1.0, 1.7)), hn = bAzar(floor(nu)); float nudo = step(0.72, hn)*(1.0 - smoothstep(0.03, 0.13, kn)); outgoingLight = bC*(0.42 + 0.68*wr)*(0.80 + 0.26*ve)*mix(0.74, 1.08, smoothstep(0.1, 0.75, an2)); outgoingLight *= 1.0 - 0.5*nudo;
    outgoingLight += vec3(1.0,0.93,0.82)*(pow(sp, 30.0)*0.30 + pow(1.0 - nv, 4.0)*0.18); // barniz
  #elif MATERIAL == 9
    // garabato: crayola sobre papel; el trazo cambia 6 veces por segundo, como caricatura
    float ps = floor(uT*6.0)*1.7; vec2 q = vec2(pz.x + pz.z*0.7, pz.y - pz.z*0.3); q += (vec2(bRuido(q*3.0 + ps), bRuido(q*3.0 + ps + 20.0)) - 0.5)*0.07;
    float gr = bRuido(pz.xy*46.0 + pz.z*31.0), u = q.x*0.62 + q.y*0.78, w = q.y*0.62 - q.x*0.78;
    float r1 = abs(fract(u*13.0 + bRuido(vec2(u*2.2, w*3.4))*2.6) - 0.5)*2.0, r2 = abs(fract(w*12.0 + bRuido(vec2(w*2.0, u*2.4) + 7.0)*1.4) - 0.5)*2.0;
    float ti = smoothstep(0.16, 0.5, r1*0.55 + gr*0.38 + bRuido(q*2.3 + 4.0)*0.32), so = smoothstep(0.35, 0.62, r2*0.7 + gr*0.4)*(1.0 - smoothstep(0.38, 0.56, wr));
    vec3 cr = mix(bC, bC*bC, 0.35)*(0.86 + 0.24*gr); outgoingLight = mix(vec3(0.97, 0.94, 0.87), cr, ti*0.94); outgoingLight = mix(outgoingLight, cr*0.55, so*0.75);
  #elif MATERIAL == 8
    vec3 a = mix(bC, vec3(0.75,0.95,1.0), 0.18); float red = bRed(pz.xy*3.2 + pz.z*2.0, uT); outgoingLight = a*(0.62 + 0.30*wr + 0.25*clamp(pz.y*0.8 + 0.4, 0.0, 1.0)) + vec3(0.7,0.95,1.0)*red*0.30; // agua tras el vidrio
    float br = pz.x*0.9 + pz.y*0.75 + rf.x*0.25; outgoingLight += vec3(1.0)*(smoothstep(0.035, 0.02, abs(br - 0.05)) + smoothstep(0.012, 0.005, abs(br - 0.14)))*0.42*nv + vec3(0.8,0.95,1.0)*pow(1.0 - nv, 2.5)*0.6;
  #endif
  #if MATERIAL < 7
    // luz bonita: donde empieza la sombra se calienta (como la piel a contraluz), abajo rebota el pasto y en la orilla de arriba se asoma el cielo
    #if MATERIAL < 4
      outgoingLight += (bC*bC*0.75 + bC*0.25)*vec3(1.0, 0.45, 0.32)*smoothstep(0.24, 0.48, wr)*(1.0 - smoothstep(0.48, 0.78, wr))*0.34;
    #endif
    outgoingLight += (bC*0.8 + 0.06)*vec3(0.80, 1.0, 0.62)*smoothstep(0.05, 0.9, -up)*0.17;
    outgoingLight += (bC*0.45 + 0.55)*vec3(0.62, 0.80, 1.0)*pow(1.0 - nv, 3.0)*smoothstep(-0.15, 0.75, up)*0.30;
    outgoingLight = max(mix(vec3(dot(outgoingLight, vec3(0.30, 0.55, 0.15))), outgoingLight, 1.10), 0.0);
  #endif
    outgoingLight += vec3(0.55, 0.85, 0.95)*bRed(vMundo.xz*1.5 + vMundo.y*0.6, uT)*(0.08 + 0.3*max(up, 0.0))*uHondo;
  }
#endif
`;
  const NOMBRES = ['plastico', 'mate', 'peluche', 'gomita', 'metal', 'cristal', 'perla', 'madera', 'vidrio', 'garabato']; // madera y vidrio son para muebles; garabato, para las copias muy copiadas
  // cambia el material de una pieza; cada pieza guarda su tamaño para que la textura no se estire
  function hacerDe(malla, nombre) {
    const n = NOMBRES.indexOf(nombre); if (n < 1) return;
    malla.geometry.boundingBox || malla.geometry.computeBoundingBox(); const b = malla.geometry.boundingBox, alta = b.max.y - b.min.y > Math.max(b.max.x - b.min.x, b.max.z - b.min.z) ? 1 : 0;
    const v = malla.material, m = v.clone(), e = malla.scale.clone(); if (malla.parent?.isMesh) e.multiply(malla.parent.scale); m.flatShading = v.flatShading; m.userData = { esc: [e.x, e.y, e.z], alta }; m.defines = { TOON: '', MATERIAL: n }; malla.material = m;
  }
  // viste un objeto según una receta { color: material, '*': los demás }
  const MADERAS = ['8a5a3b', 'b98252', 'a8714a', '6b4a2b', '8a5a2b', 'a8774a'];
  function vestirDe(grupo, receta = {}, maderas = false) {
    const hex = c => new THREE.Color(c).getHexString(), tabla = {}, cafes = MADERAS.map(c => hex('#' + c)); for (const k in receta) if (k !== '*') tabla[hex(k)] = receta[k]; // mismo redondeo de los dos lados
    const l = []; grupo.traverse(o => { if (o.material?.isMeshToonMaterial && !o.material.defines?.PISO) l.push(o); });
    for (const o of l) { const c = o.material.color.getHexString(), m = tabla[c] || maderas && cafes.includes(c) && 'madera' || receta['*']; if (m === 'agua') piso(o, 'agua'); else if (m) hacerDe(o, m); }
    return grupo;
  }
  // el contorno del peluche: del color de su pelo y con la orilla despeinada
  const contornoPeludo = color => { const m = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { uColor: { value: new THREE.Color(color).multiplyScalar(0.22) } }, vertexShader: 'varying vec3 vN, vV, vP; void main(){ vec4 p = modelViewMatrix*vec4(position, 1.0); vP = position; vN = normalMatrix*normal; vV = -p.xyz; gl_Position = projectionMatrix*p; }',
    fragmentShader: `varying vec3 vN, vV, vP; uniform vec3 uColor;${RUIDO}
      void main(){ float f = abs(dot(normalize(vN), normalize(vV))), a = atan(vN.y, vN.x); if(f < 0.42*abs(fract(a*9.5 + vP.y*0.8) - 0.5)*2.0*(0.6 + 0.8*bRuido(vec2(a*6.0, 1.0)))) discard; gl_FragColor = vec4(uColor, 1.0);
        #include <colorspace_fragment>
      }` }); m.userData.borde = true; return m; };
  // el contorno del garabato: lápiz chueco, con huecos y temblando; el segundo va corrido, como repasado
  const LAPIZ = [0, 1].map(k => { const m = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { uT, uK: { value: k } }, vertexShader: `varying vec3 vP; uniform float uT, uK;${RUIDO}
      void main(){ vP = position; float ps = floor(uT*6.0 + uK*0.5)*3.1 + uK*40.0; vec3 d = vec3(bRuido(position.yz*2.6 + ps), bRuido(position.xz*2.6 + ps + 9.0), bRuido(position.xy*2.6 + ps + 17.0)) - 0.5; gl_Position = projectionMatrix*modelViewMatrix*vec4(position*(1.0 + uK*0.05) + d*(0.07 + uK*0.07), 1.0); }`,
    fragmentShader: `varying vec3 vP; uniform float uT, uK;${RUIDO}
      void main(){ if(bRuido(vP.xy*5.0 + vP.z*4.0 + uK*30.0 + floor(uT*6.0)*0.6) < 0.2 + uK*0.24) discard; gl_FragColor = vec4(vec3(0.13, 0.11, 0.17), 1.0); }` }); m.userData.borde = true; return m; });
  function garabatear(grupo) {
    const l = []; grupo.traverse(o => { if (o.isMesh && o.material?.isMeshToonMaterial) l.push(o); });
    for (const o of l) {
      const linea = o.children.find(x => x.isMesh && x.material.side === THREE.BackSide && x.geometry === o.geometry), peludo = linea?.material.userData.borde; hacerDe(o, 'garabato'); if (!linea) continue;
      linea.material = LAPIZ[0]; if (peludo) linea.scale.multiplyScalar(1 / 1.035); if (o.scale.x > 0.4 && o.scale.y > 0.35) { const otra = new THREE.Mesh(o.geometry, LAPIZ[1]); otra.scale.copy(linea.scale); o.add(otra); }
    }
  }
  function mejorar(s) {
    const esc = this?.userData?.esc || [1, 1, 1]; s.uniforms.uAlta = { value: this?.userData?.alta || 0 }; s.uniforms.uEsc = { value: new THREE.Vector3(...esc) };
    s.uniforms.uT = uT; s.uniforms.uHondo = uHondo;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMundo, vLoc; uniform vec3 uEsc;').replace('#include <project_vertex>', '#include <project_vertex>\nvMundo = (modelMatrix*vec4(transformed, 1.0)).xyz; vLoc = transformed*uEsc;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMundo, vLoc; uniform float uT, uHondo, uAlta;' + RUIDO)
      .replace('#include <color_fragment>', '#include <color_fragment>' + COLOR).replace('#include <opaque_fragment>', MATERIAL + LUZ);
  }
  THREE.MeshToonMaterial.prototype.onBeforeCompile = mejorar; // todo lo toon del juego lo hereda

  // le pone textura a un piso; m puede ser el material o el objeto
  function piso(m, tipo, orilla) {
    const mat = m.material || m;
    mat.defines = { ...mat.defines, PISO: PISOS[tipo], ...(orilla !== undefined && { ORILLA: orilla.toFixed(2) }) };
    mat.onBeforeCompile = mejorar; mat.needsUpdate = true;
    return m;
  }

  const VERT = 'varying vec3 vN, vV; void main(){ vec4 p = modelViewMatrix*vec4(position, 1.0); vN = normalMatrix*normal; vV = -p.xyz; gl_Position = projectionMatrix*p; }';
  // burbuja de jabón (o pecera, o escudo): casi nada al centro y tornasol en la orilla
  const burbuja = (color, lleno = 0.2, tornasol = 1) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: VERT,
    uniforms: { uT, uColor: { value: new THREE.Color(color) }, uLleno: { value: lleno }, uArco: { value: tornasol } },
    fragmentShader: `varying vec3 vN, vV; uniform vec3 uColor; uniform float uT, uLleno, uArco;
      void main(){ vec3 n = normalize(vN), v = normalize(vV); float f = 1.0 - max(dot(n, v), 0.0);
        vec3 arco = 0.5 + 0.5*cos(6.2831*(f*1.5 + n.y*0.45 + n.x*0.2 + uT*0.12 + vec3(0.0, 0.33, 0.67)));
        vec3 c = mix(uColor, arco, uArco*smoothstep(0.25, 0.8, f)*0.7); float a = uLleno + smoothstep(0.3, 1.0, f)*0.6;
        float b = 1.0 - smoothstep(0.17, 0.24, length((n.xy - vec2(-0.42, 0.52))*mat2(0.8, 0.6, -0.6, 0.8)*vec2(0.65, 1.5))); b = max(b, 1.0 - smoothstep(0.06, 0.09, length(n.xy - vec2(0.5, -0.5))));
        gl_FragColor = vec4(mix(c, vec3(1.0), b), max(a, b*0.92));
        #include <colorspace_fragment>
      }` });
  // ojo oscuro con luz de color abajo, para que no se vea como botón
  const ojo = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: `varying vec3 vN, vV;
      void main(){ vec3 n = normalize(vN); float d = length(n.xy), ab = smoothstep(0.15, 0.8, -n.y)*smoothstep(1.0, 0.8, d);
        vec3 c = vec3(0.012, 0.011, 0.024) + vec3(0.10, 0.13, 0.42)*ab + vec3(0.25, 0.4, 0.7)*(1.0 - smoothstep(0.1, 0.16, length(n.xy - vec2(-0.34, -0.42))));
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }` });

  // cielo de las carreras: pinta el fondo completo según hacia dónde mira la cámara
  const CIELOS = { pueblo: 0, bosque: 1, playa: 2, mar: 3, neon: 4 };
  function cielo(id, colores) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthWrite: false, depthTest: false, defines: { LUGAR: CIELOS[id] },
      uniforms: { uT, uAlto: { value: new THREE.Color(colores[0]).convertLinearToSRGB() }, uBajo: { value: new THREE.Color(colores[1]).convertLinearToSRGB() } },
      vertexShader: 'varying vec3 vDir; void main(){ vDir = vec3(position.x/projectionMatrix[0][0], position.y/projectionMatrix[1][1], -1.0)*mat3(viewMatrix); gl_Position = vec4(position.xy, 1.0, 1.0); }',
      fragmentShader: `varying vec3 vDir; uniform float uT; uniform vec3 uAlto, uBajo;${RUIDO}
      float fb(vec2 p){ return bRuido(p)*0.55 + bRuido(p*2.1 + 4.0)*0.3 + bRuido(p*4.3 + 8.0)*0.15; }
      float cerros(vec2 u, float k, float se){ return fb(u*k + se); }
      void main(){ vec3 d = normalize(vDir); vec2 u = normalize(d.xz); float e = d.y/max(length(d.xz), 0.001), az = atan(d.z, d.x);
        vec3 c = mix(uBajo, uAlto, pow(clamp(e*1.5, 0.0, 1.0), 0.7));
      #if LUGAR == 3
        float r = pow(bRuido(vec2(az*7.0 + e*2.0, uT*0.25))*0.6 + bRuido(vec2(az*17.0 + e*4.0, uT*0.4))*0.4, 3.0); c = mix(uAlto*0.8, uBajo, smoothstep(-0.1, 0.75, e)); c += vec3(0.5, 0.85, 0.9)*r*smoothstep(-0.05, 0.5, e)*1.3; // rayos de sol en el agua
        float a = 0.05 + 0.2*cerros(u, 2.4, 3.0); c = mix(c, uAlto*0.75, step(e, a)*0.7); a = 0.02 + 0.13*cerros(u, 4.5, 9.0); c = mix(c, uAlto*0.55, step(e, a)*0.8);
      #elif LUGAR == 4
        c = mix(vec3(1.0, 0.42, 0.34), vec3(0.93, 0.16, 0.50), smoothstep(0.02, 0.10, e)); c = mix(c, vec3(0.38, 0.07, 0.50), smoothstep(0.08, 0.20, e)); c = mix(c, vec3(0.07, 0.03, 0.18), smoothstep(0.17, 0.42, e));
        float ne = fb(vec2(az*1.6 + 3.0, e*3.2)); c += mix(vec3(0.55, 0.08, 0.50), vec3(0.16, 0.12, 0.62), fb(vec2(az*2.0, e*2.0 + 5.0)))*smoothstep(0.48, 0.80, ne)*smoothstep(0.10, 0.3, e)*0.7; // nebulosa
        { vec2 q = vec2(az*26.0, e*26.0), k = floor(q), f = fract(q) - 0.5; float h = bAzar(k); vec2 o = vec2(bAzar(k + 3.0), bAzar(k + 7.0)) - 0.5; c += vec3(1.0, 0.92, 1.0)*step(0.72, h)*(1.0 - smoothstep(0.02, 0.05 + 0.07*step(0.95, h), length(f - o*0.8)))*(0.55 + 0.45*sin(uT*2.0 + h*40.0))*smoothstep(0.10, 0.22, e); } // estrellas
        { vec2 q = vec2(az + 0.10, e - 0.145); float R = 0.165, r = length(q); c += vec3(1.0, 0.30, 0.36)*0.55*exp(-max(0.0, r - R)*9.0); float y = (q.y + R)/(2.0*R), g = 1.0 - y, b = fract(y*9.0), hueco = step(b, clamp((g - 0.38)*0.85, 0.0, 0.62)); vec3 so = mix(vec3(1.0, 0.20, 0.52), vec3(1.0, 0.86, 0.36), smoothstep(0.15, 0.85, y)); float w = fwidth(r) + 0.0001; c = mix(c, so, (1.0 - smoothstep(R - w, R + w, r))*(1.0 - hueco)); } // el solezote a rayas
        { float n = floor(uT/7.0), f = fract(uT/7.0)*4.0; vec2 a = vec2((bAzar(vec2(n, 1.0)) - 0.5)*3.4, 0.34 + 0.16*bAzar(vec2(n, 5.0))), v = normalize(vec2(bAzar(vec2(n, 9.0)) - 0.5, -0.22)), q = vec2(az, e) - a - v*f*0.9; float s = dot(q, -v), p = abs(q.x*v.y - q.y*v.x); c += vec3(0.8, 0.95, 1.0)*step(f, 1.0)*step(0.0, s)*exp(-s*9.0)*(1.0 - smoothstep(0.002, 0.008, p)); } // una fugaz de vez en cuando
      #else
        vec3 s = normalize(vec3(0.5, 0.42, 0.75)); float so = distance(d, s); c += vec3(1.0, 0.85, 0.5)*0.35*exp(-so*3.0); c = mix(c, vec3(1.0, 0.96, 0.78), 1.0 - smoothstep(0.1, 0.11, so)); // sol
        if(e > 0.02){ vec2 q = d.xz/(d.y + 0.22)*1.15 + vec2(uT*0.025, 0.0); float n = fb(q), h = fb(q + vec2(0.05, 0.09)), m = smoothstep(0.52, 0.56, n)*smoothstep(0.02, 0.18, e); c = mix(c, mix(vec3(1.0), mix(uAlto, vec3(1.0), 0.62), step(n, h + 0.015)), m*0.95); } // nubes de dos tonos
        #if LUGAR == 0
          float a = 0.05 + 0.2*cerros(u, 1.6, 2.0); c = mix(c, mix(uBajo, vec3(0.45, 0.68, 0.62), 0.6), step(e, a)); a = 0.01 + 0.13*cerros(u, 3.2, 7.0); c = mix(c, vec3(0.52, 0.74, 0.45), step(e, a));
        #elif LUGAR == 1
          float a = 0.08 + 0.24*cerros(u, 1.5, 5.0); c = mix(c, mix(uBajo, vec3(0.3, 0.55, 0.52), 0.6), step(e, a));
          for(int i=0;i<2;i++){ float fi = float(i), x = az*(9.0 - fi*2.5) + fi*0.7, t = abs(fract(x) - 0.5)*2.0, k = bAzar(vec2(mod(floor(x), 1000.0), fi)); float p = (0.1 + 0.09*k)*(1.0 - fi*0.2); float y = p*(1.0 - t) + 0.015*step(0.5, fract((1.0 - t)*4.0)); c = mix(c, mix(vec3(0.3, 0.56, 0.42), vec3(0.16, 0.38, 0.27), fi), step(e, y)); } // pinos a lo lejos
        #else
          float oy = 0.05; vec3 mr = mix(vec3(0.16, 0.6, 0.82), vec3(0.45, 0.85, 0.9), smoothstep(oy, -0.03, e)); mr += step(0.8, bRuido(vec2(az*70.0, e*420.0 - uT*0.7)))*0.3; c = mix(c, mr, step(e, oy)); // el mar en el horizonte
          float a = oy + 0.12*max(0.0, cerros(u, 1.8, 4.0) - 0.55)*3.0; c = mix(c, vec3(0.35, 0.65, 0.58), step(oy, e)*step(e, a));
        #endif
      #endif
        gl_FragColor = vec4(c, 1.0); }` }));
    m.frustumCulled = false; m.renderOrder = -10;
    return m;
  }
  return { piso, burbuja, ojo, cielo, hacerDe, vestirDe, garabatear, contornoPeludo, NOMBRES, uT };
})();
