// Poderes elementales para la pelea automática: una capa aparte en alta resolución, con shaders.
// Solo es visual: no cambia quién gana ni cuánto pega.
window.Magia = (() => {
  // [id, ataque, final, color fuerte, color claro]
  const ELEMENTOS = [
    ['fuego', '¡BOLA DE LUMBRE!', '¡METEORO MONO!', '#ff3b0a', '#ffd24a'],
    ['agua', '¡CHORRO SALVAJE!', '¡MEGA TSUNAMI!', '#0a6dff', '#8ff4ff'],
    ['rayo', '¡CHISPAZO!', '¡TORMENTA FINAL!', '#ffcf0a', '#ffffd0'],
    ['hielo', '¡PICAHIELO!', '¡ERA GLACIAL!', '#3fb8ff', '#f0fdff'],
    ['planta', '¡LATIGAZO VERDE!', '¡FURIA DE LA SELVA!', '#12a83a', '#d6ff5a'],
    ['sombra', '¡GARRA SOMBRÍA!', '¡HOYO NEGRO!', '#5a0a9a', '#e04dff'],
    ['cosmico', '¡POLVO DE ESTRELLAS!', '¡SUPERNOVA!', '#5b4dff', '#ff9bf0'],
    ['cristal', '¡PRISMA!', '¡ARCOÍRIS DEMOLEDOR!', '#ff4da6', '#ffffff']
  ];
  // el elemento sale del color de su cuerpo, así que también se hereda al criar
  function elemento(e) {
    const c = new THREE.Color(Criaturas.genesDe(e.semilla, e.tipo, e.genes).c1), h = {};
    c.getHSL(h, THREE.SRGBColorSpace);
    const tono = h.h * 360;
    const i = h.s < 0.25 ? 7 : tono < 40 || tono >= 345 ? 0 : tono < 75 ? 2 : tono < 165 ? 4 : tono < 200 ? 3 : tono < 250 ? 1 : tono < 300 ? (e.semilla % 2 ? 5 : 6) : 7;
    const [id, ataque, final, fuerte, claro] = ELEMENTOS[i];
    const colores = e.muerta ? ['#0f9d8a', '#c9fff2'] : e.rango ? ['#d98a00', '#fff3a0'] : [fuerte, claro]; // fantasmas y veteranos, con su toque
    return { n: i, id, ataque, final, colores };
  }

  const FRAG = `
precision highp float;
varying vec2 vUv;
uniform float uTipo, uModo, uF, uT;
uniform vec2 uA, uB;
uniform vec3 uC1, uC2;

float azar(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ruido(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(azar(i), azar(i+vec2(1,0)), f.x), mix(azar(i+vec2(0,1)), azar(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for(int i=0;i<4;i++){ v += a*ruido(p); p *= 2.03; a *= 0.5; } return v; }
float brilla(float d, float r){ return r / (d + r*0.35); }
mat2 gira(float a){ return mat2(cos(a), -sin(a), sin(a), cos(a)); }
vec3 arcoiris(float x){ return 0.55 + 0.45*cos(6.2831*(x + vec3(0.0, 0.33, 0.67))); }
// chispas que salen (o entran, si vel es negativa) alrededor de un punto
float chispas(vec2 p, float n, float vel, float largo){
  float a = atan(p.y, p.x), r = length(p), s = floor((a/6.2831+0.5)*n), h = azar(vec2(s, 3.0));
  float rr = fract(h + uT*vel) * largo;
  float ang = abs(fract((a/6.2831+0.5)*n) - 0.5) * r * 6.2831 / n;
  return smoothstep(0.012, 0.0, ang) * smoothstep(0.07, 0.0, abs(r-rr)) * (1.0 - rr/largo);
}
// estrella de puntas afiladas
float estrella(vec2 p, float puntas, float r){ float a = atan(p.y,p.x); return smoothstep(0.015, 0.0, length(p) - r*(0.25 + 0.75*pow(abs(cos(a*puntas*0.5)), 8.0))); }

// la textura propia de cada elemento, centrada en p con tamaño r
vec4 orbe(vec2 p, float r){
  float d = length(p), m = 0.0; vec3 col = uC1;
  if(uTipo < 0.5){ float n = fbm(p*11.0 - vec2(0.0, uT*5.0)); m = smoothstep(r*1.5, r*0.2, d + (n-0.5)*r*1.7); col = mix(uC1, uC2, smoothstep(r, 0.0, d + n*r*0.6)); }
  else if(uTipo < 1.5){ float n = fbm(p*9.0 + vec2(uT*2.0, -uT*3.0)); m = smoothstep(r*1.1, r*0.85, d + (n-0.5)*r*0.8); float c = pow(1.0 - abs(sin(ruido(p*22.0 + uT*3.0)*6.28)), 4.0); col = mix(uC1, uC2, c + smoothstep(r*0.5, r, d)); }
  else if(uTipo < 2.5){ float n = fbm(vec2(atan(p.y,p.x)*4.0, uT*14.0)); float aro = brilla(abs(d - r*(0.5 + n)), 0.006); m = clamp(aro + brilla(d, r*0.25), 0.0, 1.0); col = mix(uC1, uC2, m); }
  else if(uTipo < 3.5){ vec2 q = gira(uT*4.0)*p; m = max(estrella(q, 6.0, r*1.6), estrella(gira(0.52)*q, 6.0, r)); col = mix(uC1, uC2, smoothstep(r, 0.0, d)); }
  else if(uTipo < 4.5){ vec2 q = gira(uT*7.0)*p; float a = atan(q.y,q.x); float hoja = r*(0.35 + 0.95*pow(abs(sin(a*2.0)), 0.6)); m = smoothstep(0.01, 0.0, d - hoja); col = mix(uC2, uC1, smoothstep(0.0, r, d) + 0.3*step(0.5, fract(a*5.0))); }
  else if(uTipo < 5.5){ float a = atan(p.y,p.x) + d*22.0 - uT*9.0; float br = 0.5+0.5*sin(a*3.0); m = smoothstep(r*1.6, r*0.4, d - br*r*0.4); col = mix(vec3(0.03,0.0,0.07), uC2, smoothstep(r*0.55, r*1.25, d)*br); }
  else if(uTipo < 6.5){ float a = atan(p.y,p.x) - log(d+0.01)*5.0 + uT*5.0; float br = pow(0.5+0.5*cos(a*2.0), 3.0); float e = step(0.985, azar(floor(gira(uT)*p*90.0))); m = clamp((br + e)*smoothstep(r*1.9, 0.0, d) + brilla(d, r*0.15), 0.0, 1.0); col = mix(uC1, uC2, br + e); }
  else { vec2 q = gira(uT*3.0)*p; float h = max(abs(q.x)*0.87 + abs(q.y)*0.5, abs(q.y)); m = smoothstep(0.008, 0.0, h - r); col = arcoiris(atan(q.y,q.x)/6.2831 + d*4.0 + uT) * (0.8 + 0.4*step(0.0, q.x*q.y)) + brilla(d, 0.008); }
  return vec4(col, m);
}

// pinta encima (color sin premultiplicar)
void pon(inout vec4 o, vec3 c, float a){ a = clamp(a, 0.0, 1.0); o.rgb = c*a + o.rgb*(1.0-a); o.a = a + o.a*(1.0-a); }
// suma luz
void luz(inout vec4 o, vec3 c, float a){ a = clamp(a, 0.0, 1.0); o.rgb += c*a; o.a = o.a + a*(1.0-o.a); }

void main(){
  vec2 uv = vUv; vec4 o = vec4(0.0);
  float f = clamp(uF, 0.0, 1.0);
  if(uModo < 0.5){ // carga: la arena se apaga y la energía se junta en quien ataca
    vec2 p = uv - uA; float d = length(p);
    pon(o, vec3(0.02,0.0,0.08), 0.72*smoothstep(0.0, 0.3, f)*smoothstep(0.1, 0.34, d));
    luz(o, uC2, chispas(p, 46.0, -1.6, 0.55)*f*1.6);
    for(int i=0;i<3;i++){ float k = fract(uT*1.3 + float(i)/3.0); luz(o, uC1, brilla(abs(d - (1.0-k)*0.45), 0.004)*k*f); }
    float lenguas = fbm(vec2(p.x*14.0, p.y*7.0 - uT*6.0));
    luz(o, uC1, smoothstep(0.2, 0.05, length(p*vec2(1.0, 0.65)) + (lenguas-0.5)*0.16) * smoothstep(0.09, 0.15, d) * f);
    vec4 b = orbe(uv - uA - vec2(0.0, 0.2), 0.01 + 0.06*f); pon(o, b.rgb, b.a*f);
  } else if(uModo < 1.5){ // ataque: viaja hasta el rival y revienta
    float viaje = smoothstep(0.08, 0.5, f);
    vec2 dir = uB - uA, c = uA + dir*viaje + vec2(0.0, sin(viaje*3.1416)*0.14);
    if(uTipo > 1.5 && uTipo < 2.5){ // rayo de lado a lado
      if(f > 0.1 && f < 0.72){ vec2 n = normalize(vec2(-dir.y, dir.x)); float k = dot(uv-uA, dir)/dot(dir,dir), lado = dot(uv-uA, n);
        for(int i=0;i<3;i++){ float fi = float(i); float z = (fbm(vec2(k*9.0 + fi*7.0, floor(uT*18.0)+fi)) - 0.47)*0.28*sin(clamp(k,0.0,1.0)*3.1416);
          float m = brilla(abs(lado - z), 0.0035 - fi*0.0008) * step(0.0,k) * step(k, min(1.0, viaje*1.6)); luz(o, mix(uC1,uC2,m), m); } }
    } else if(f < 0.55){
      for(int i=4;i>=0;i--){ float atras = max(0.0, viaje - float(i)*0.07); vec2 q = uA + dir*atras + vec2(0.0, sin(atras*3.1416)*0.14);
        vec4 b = orbe(uv - q, 0.085*(1.0 - float(i)*0.15)); pon(o, b.rgb, b.a*(1.0 - float(i)*0.19)); }
      luz(o, uC1, brilla(length(uv-c), 0.012)*0.7);
    }
    if(f > 0.48){ float k = (f-0.48)/0.52; vec2 p = uv - uB; float d = length(p), apaga = 1.0 - k;
      luz(o, uC2, brilla(abs(d - k*0.5), 0.008)*apaga);
      luz(o, uC1, chispas(p, 34.0, 1.9, 0.45)*apaga*2.0);
      vec4 b = orbe(p, 0.05 + 0.13*sqrt(k)); pon(o, b.rgb, b.a*apaga*apaga); }
  } else { // el remate: exagerado a propósito
    float entra = smoothstep(0.0, 0.12, f), sale = 1.0 - smoothstep(0.82, 1.0, f);
    float golpe = smoothstep(0.4, 0.55, f);
    pon(o, vec3(0.02,0.0,0.07), 0.78*entra*sale);
    vec2 p = uv - uB; float d = length(p);
    if(uTipo < 0.5){ // meteoro
      vec2 c = mix(uB + vec2(uA.x < uB.x ? -0.45 : 0.45, 0.75), uB, smoothstep(0.05, 0.5, f));
      if(f < 0.55){ vec2 q = uv - c, col_ = normalize(c - uB + vec2(0.0001)); float a = dot(q, col_), l = dot(q, vec2(-col_.y, col_.x));
        float cola = smoothstep(0.14, 0.0, abs(l) - 0.02 + (fbm(vec2(a*9.0 - uT*8.0, l*14.0))-0.5)*0.14) * step(0.0,a) * smoothstep(0.7, 0.0, a); luz(o, mix(uC1,uC2,cola*cola), cola);
        vec4 b = orbe(q, 0.15); pon(o, b.rgb, b.a); }
      else { float k = (f-0.55)/0.45; float n = fbm(p*8.0 - vec2(0.0, uT*4.0)); float bola_ = smoothstep(0.1 + k*0.75, 0.0, d + (n-0.5)*0.35);
        pon(o, mix(uC1, uC2, bola_*bola_), bola_*1.4*(1.0-k)); float col = smoothstep(0.22, 0.0, abs(p.x) + (n-0.5)*0.22) * smoothstep(-0.14, 0.08, p.y); luz(o, uC1, col*(1.0-k)); }
    } else if(uTipo < 1.5){ // tsunami
      float x = uA.x < uB.x ? uv.x : 1.0 - uv.x; float frente = -0.35 + f*2.1;
      float ola = 0.16 + 0.6*exp(-pow((x - frente + 0.12)*4.0, 2.0)) + (fbm(vec2(x*7.0 - uT*3.0, uT))-0.5)*0.14 + 0.09*sin(x*14.0 - uT*7.0);
      float m = smoothstep(0.012, -0.012, uv.y - ola) * smoothstep(0.04, -0.1, x - frente) * sale;
      float espuma = smoothstep(0.06, 0.0, abs(uv.y - ola)) * step(0.45, ruido(uv*48.0 + uT*5.0));
      float c = pow(1.0 - abs(sin(fbm(uv*9.0 + vec2(-uT*2.0, uT))*9.0)), 5.0);
      pon(o, mix(uC1, uC2, c*0.8 + uv.y*0.4), m*0.92); pon(o, vec3(1.0), espuma*m*1.6 + espuma*step(x, frente)*0.6*sale);
    } else if(uTipo < 2.5){ // tormenta
      for(int i=0;i<4;i++){ float fi = float(i); float cae = step(0.2 + fi*0.1, f) * sale; float x0 = uB.x + (fi==0.0 ? 0.0 : (fi-2.0)*0.2);
        float z = (fbm(vec2(uv.y*11.0 + fi*9.0, floor(uT*20.0))) - 0.47)*0.3*smoothstep(uB.y, 1.0, uv.y);
        float m = brilla(abs(uv.x - x0 - z), 0.006) * smoothstep(uB.y - 0.1, uB.y, uv.y) * cae; luz(o, mix(uC1,uC2,m), m); }
      luz(o, uC2, brilla(d, 0.04)*golpe*sale*(0.6+0.4*sin(uT*40.0)));
      luz(o, uC1, chispas(p, 40.0, 2.2, 0.6)*golpe*sale*2.0);
    } else if(uTipo < 3.5){ // glaciar: picos desde abajo y escarcha
      float sube = smoothstep(0.15, 0.5, f);
      for(int i=0;i<7;i++){ float fi = float(i); float x0 = uB.x + (fi-3.0)*0.095, alto = (0.5 - abs(fi-3.0)*0.09 + azar(vec2(fi,1.0))*0.1)*sube;
        float base = uB.y - 0.17, k = (uv.y - base)/max(alto, 0.001); float ancho = 0.055*(1.0-k); float lado = uv.x - x0 - (fi-3.0)*0.03*k;
        float m = smoothstep(0.006, 0.0, abs(lado) - ancho) * step(0.0,k) * step(k,1.0) * sale; pon(o, mix(uC1, uC2, step(0.0,lado)*0.7 + k*0.4), m*0.94); }
      float borde = max(abs(uv.x-0.5), abs(uv.y-0.5)); float hielo = smoothstep(0.52 - 0.24*golpe, 0.52, borde + (fbm(uv*22.0)-0.5)*0.2); pon(o, uC2, hielo*sale);
      float nieve = step(0.975, azar(floor((uv + vec2(uT*0.12, uT*0.35))*46.0))); luz(o, vec3(1.0), nieve*entra*sale);
    } else if(uTipo < 4.5){ // selva: enredaderas que brotan y aprietan
      float sube = smoothstep(0.1, 0.55, f);
      for(int i=0;i<5;i++){ float fi = float(i); float k = (uv.y - (uB.y - 0.25))/0.66; float x0 = uB.x + sin(k*7.0 + fi*1.9 - uT*2.0)*0.16*(1.0 - 0.5*golpe) + (fi-2.0)*0.04;
        float g = 0.028*(1.0 - k*0.85); float m = smoothstep(0.006, 0.0, abs(uv.x-x0) - g) * smoothstep(0.0,0.22,k) * step(k, sube) * sale; pon(o, mix(uC1, uC2, smoothstep(g, -g, uv.x-x0)), m);
        vec2 h = gira(fi*2.0 + k)*(uv - vec2(x0 + 0.035, uB.y - 0.2 + fi*0.11)); float hoja = smoothstep(0.008, 0.0, length(h*vec2(1.0, 2.2)) - 0.045*step(fi*0.12 + 0.15, sube)); pon(o, uC1, hoja*sale); }
      vec4 b = orbe(p - vec2(0.0, 0.26), 0.09*golpe); pon(o, b.rgb, b.a*sale);
      luz(o, uC2, chispas(p, 30.0, 0.9, 0.5)*golpe*sale*1.7);
    } else if(uTipo < 5.5){ // hoyo negro
      float r = 0.17*smoothstep(0.05, 0.5, f)*(1.0 - smoothstep(0.85, 1.0, f));
      vec2 q = vec2(p.x, p.y*2.8); float dq = length(q), a = atan(q.y,q.x);
      float disco = smoothstep(r*3.0, r*1.6, dq)*smoothstep(r*0.9, r*1.3, dq) * fbm(vec2(a*3.0 - uT*7.0 + dq*18.0, dq*22.0))*1.7;
      luz(o, mix(uC1, uC2, disco), disco*sale);
      luz(o, uC2, brilla(abs(d - r*1.12), 0.006)*step(0.01, r)*sale);
      pon(o, vec3(0.0), smoothstep(r, r*0.9, d)*step(0.01, r));
      luz(o, uC2, chispas(p, 60.0, -2.0, 0.8)*entra*sale*1.4);
    } else if(uTipo < 6.5){ // supernova
      if(f < 0.5){ vec4 b = orbe(p, 0.04 + 0.26*f); pon(o, b.rgb, b.a); luz(o, uC2, chispas(p, 50.0, -1.8, 0.7)*entra*1.5); }
      else { float k = (f-0.5)/0.5; float a = atan(p.y,p.x); float rayos = pow(ruido(vec2(a*11.0, uT*2.0)), 4.0);
        luz(o, mix(uC1,uC2,0.5), rayos*smoothstep(1.0, 0.0, d)*(1.0-k)*2.2);
        for(int i=0;i<3;i++){ float fi = float(i); luz(o, i==1 ? uC2 : uC1, brilla(abs(d - k*(0.9 - fi*0.22)), 0.012)*(1.0-k)); }
        luz(o, vec3(1.0), brilla(d, 0.07)*(1.0-k)); }
      float e = step(0.99, azar(floor(uv*80.0))); luz(o, vec3(1.0), e*entra*sale*(0.5+0.5*sin(uT*9.0 + uv.x*40.0)));
    } else { // rayo prisma desde quien ataca
      vec2 dir = normalize(uB - uA); float a = dot(uv-uA, dir), l = dot(uv-uA, vec2(-dir.y, dir.x));
      float g = 0.15*smoothstep(0.3, 0.45, f)*sale; float largo = step(0.0, a);
      float m = smoothstep(g, g*0.6, abs(l) + (ruido(vec2(a*30.0 - uT*20.0, 0.0))-0.5)*0.02) * largo * step(0.001, g);
      pon(o, arcoiris(l*3.5 + a*0.6 - uT*1.5) + brilla(abs(l), 0.012)*0.6, m);
      vec4 b = orbe(uv - uA - dir*0.05, 0.11*smoothstep(0.0, 0.35, f)); pon(o, b.rgb, b.a*sale);
      for(int i=0;i<6;i++){ float fi = float(i); float k = fract(uT*0.8 + fi/6.0); vec2 c = uB + vec2(cos(fi*2.4), sin(fi*2.4))*k*0.4; vec4 s = orbe(uv - c, 0.035*(1.0-k)); pon(o, s.rgb, s.a*golpe*sale); }
    }
    pon(o, vec3(1.0), (1.0 - smoothstep(0.0, 0.07, abs(f - 0.55)))*0.5);
  }
  gl_FragColor = vec4(min(o.rgb, vec3(1.0)), min(o.a, 1.0)); // ya va premultiplicado
}`;

  let capa = null, escenaFx, camFx, u, prendida = false;
  function preparar() {
    capa = new THREE.WebGLRenderer({ alpha: true, antialias: false });
    capa.setPixelRatio(1);
    const n = Math.min(720, Math.max(384, Math.round(($('lcd').clientWidth || 360) * devicePixelRatio)));
    capa.setSize(n, n, false); capa.domElement.id = 'magia'; capa.domElement.hidden = true; caja.append(capa.domElement);
    u = { uTipo: { value: 0 }, uModo: { value: 0 }, uF: { value: 0 }, uT: { value: 0 }, uA: { value: new THREE.Vector2() }, uB: { value: new THREE.Vector2() }, uC1: { value: new THREE.Vector3() }, uC2: { value: new THREE.Vector3() } };
    const mat = new THREE.ShaderMaterial({ uniforms: u, fragmentShader: FRAG, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', blending: THREE.NoBlending, depthTest: false });
    escenaFx = new THREE.Scene(); escenaFx.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
    camFx = new THREE.Camera();
  }
  const punto = new THREE.Vector3();
  const enPantalla = (v, p) => { camara.updateMatrixWorld(); punto.set(p.x, p.y + 0.8, p.z).project(camara); return v.set(punto.x * 0.5 + 0.5, punto.y * 0.5 + 0.5); };
  const rgb = (v, hex) => v.set(...[1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255));

  // modo: 0 carga, 1 ataque, 2 remate. de / a: posiciones en la arena
  function cuadro(el, modo, f, de, a) {
    if (!capa) try { preparar(); } catch { capa = null; return; }
    u.uTipo.value = el.n; u.uModo.value = modo; u.uF.value = f; u.uT.value = t % 100;
    enPantalla(u.uA.value, de); enPantalla(u.uB.value, a);
    rgb(u.uC1.value, el.colores[0]); rgb(u.uC2.value, el.colores[1]);
    capa.domElement.hidden = false; prendida = true; $('lcd').classList.add('hechizo'); capa.render(escenaFx, camFx);
  }
  function apagar() { if (prendida) { capa.domElement.hidden = true; prendida = false; $('lcd').classList.remove('hechizo'); } }
  function grito(texto, el) {
    document.querySelectorAll('.gritazo').forEach(e => e.remove());
    const d = Object.assign(document.createElement('div'), { className: 'gritazo', textContent: texto });
    d.style.setProperty('--c', el.colores[0]); $('lcd').append(d); setTimeout(() => d.remove(), 1700);
  }
  return { elemento, cuadro, apagar, grito };
})();
