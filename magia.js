// Poderes elementales para la pelea automática: una capa aparte en alta resolución, con shaders.
// Solo es visual: no cambia quién gana ni cuánto pega.
// Cada elemento tiene su propio shader. Se dibuja con luz de más, se le saca el resplandor y al final va la onda de choque.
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

  // --- Lo que comparten todos ---
  const COMUN = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uR;
uniform float uModo, uF, uT;
uniform vec2 uA, uB;
uniform vec3 uC1, uC2;
const float PI = 3.14159265;

// El ruido sale de una textura: más barato para el teléfono que calcularlo
vec4 dado(vec2 c){ return texture2D(uR, (floor(c) + 0.5) / 256.0); }
vec4 ruido4(vec2 p){ vec2 i = floor(p), f = p - i; f = f*f*(3.0-2.0*f); return texture2D(uR, (i + f + 0.5) / 256.0); }
float ruido(vec2 p){ return ruido4(p).r; }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for(int i=0;i<4;i++){ v += a*ruido(p); p = mat2(1.6,1.2,-1.2,1.6)*p + 3.7; a *= 0.5; } return v; }
float remolino(vec2 p, float t){ vec4 q = ruido4(p*0.8 + vec2(0.0, t)); return fbm(p + (q.xy - 0.5)*2.2 + vec2(0.0, t)); } // ruido que se enrosca
mat2 gira(float a){ return mat2(cos(a), -sin(a), sin(a), cos(a)); }
vec3 arcoiris(float x){ return 0.55 + 0.5*cos(6.2831*(x + vec3(0.0, 0.33, 0.67))); }
float glow(float d, float w){ return w*w / (d*d + w*w); } // halo que sí se apaga lejos
float sale(float a, float b, float x){ return 1.0 - smoothstep(a, b, x); }

void pon(inout vec4 o, vec3 c, float a){ a = clamp(a, 0.0, 1.0); o.rgb = c*a + o.rgb*(1.0-a); o.a = a + o.a*(1.0-a); } // pinta encima
void luz(inout vec4 o, vec3 c, float a){ a = max(a, 0.0); o.rgb += c*a; float t = min(a, 1.0)*0.85; o.a = o.a + t*(1.0-o.a); } // suma luz

// chispas alargadas que salen (o entran, si vel es negativa)
float chispas(vec2 p, float n, float vel, float largo){
  float a = (atan(p.y, p.x)/6.2831 + 0.5)*n, r = length(p); vec4 h = dado(vec2(a, 3.0));
  float rr = fract(h.x + uT*vel*(0.7 + 0.6*h.y))*largo, lado = abs(fract(a) - 0.5)*r*6.2831/n;
  return sale(0.0, 0.004 + 0.005*h.z, lado) * sale(0.0, 0.05 + 0.05*h.y, abs(r-rr)) * (1.0 - rr/largo) * smoothstep(0.0, 0.05, r);
}
// motitas redondas flotando
float motas(vec2 uv, float esc, vec2 vel, float cuantas, float tam){
  vec2 q = uv*esc + vel*uT; vec4 h = dado(q); vec2 w = fract(q) - 0.5 - (h.xy - 0.5)*0.55;
  return sale(tam*0.2, tam*(0.5 + h.w), length(w)) * step(1.0 - cuantas, h.z) * (0.55 + 0.45*sin(uT*(3.0 + h.w*7.0) + h.x*40.0));
}
// líneas de velocidad, como de manga
float lineas(vec2 p, float n, float dentro){
  float a = (atan(p.y, p.x)/6.2831 + 0.5)*n, r = length(p); vec4 h = dado(vec2(a, floor(uT*14.0)));
  return step(0.62, h.x) * sale(0.1, 0.4, abs(fract(a) - 0.5)) * smoothstep(dentro + h.y*0.2, dentro + 0.35 + h.y*0.2, r);
}
// aro de choque con la orilla rota
float onda(vec2 p, float r, float w){ float d = length(p); float n = ruido(p/max(d, 0.001)*4.0 + r*9.0) - 0.5; return glow(d - r*(1.0 + n*0.12), w*(0.5 + n + 0.5)); }
// destello de cuatro puntas
float brillito(vec2 p, float r){ p = abs(p); return clamp(r*r*0.12/(p.x*p.y*14.0 + dot(p,p)*1.5 + r*r*0.05) - 0.08, 0.0, 3.0) * sale(r*0.4, r*1.4, length(p)); }
float suelo(vec2 p, float r){ return length(vec2(p.x, (p.y + 0.2)*3.2))/r; } // elipse en el piso, a los pies de alguien
`;

  // --- Lo propio de cada elemento ---
  // orbe: la bola de poder · estela: su cola (x de 0 en la punta a 1, y de -1 a 1) · estalla: al pegar · remate: el final
  const ELEM = [
/* fuego */ `
vec3 brasa(float t){ return mix(mix(uC1*0.5*smoothstep(0.0, 0.25, t), uC1*1.15, smoothstep(0.15, 0.5, t)), uC2*1.35, smoothstep(0.5, 0.95, t)) + vec3(1.2,1.2,1.1)*smoothstep(0.85, 1.5, t); }
vec4 orbe(vec2 p, float r){ float n = remolino(p/r*1.3, -uT*2.2); float t = 1.25 - length(p)/r*0.85 + (n - 0.5)*1.5; return vec4(brasa(t), smoothstep(0.05, 0.35, t)); }
vec4 estela(vec2 q, float w){ float n = remolino(vec2(q.x*5.0 + uT*3.5, q.y*1.3), uT*0.4); float t = (1.0 - q.x)*1.15 - q.y*q.y*0.75 + (n - 0.5)*1.5; return vec4(brasa(t), smoothstep(0.05, 0.4, t)); }
void estalla(inout vec4 o, vec2 p, float k){
  float n = remolino(p*9.0, -uT*1.6), d = length(p), s = 0.08 + 0.26*sqrt(k);
  float t = (1.0 - d/s)*1.3 + (n - 0.5)*1.7 - k*1.1; pon(o, vec3(0.09,0.04,0.06), smoothstep(0.1, 0.6, (1.25 - d/s) + (n-0.5)*1.5)*0.75*(1.0-k)); pon(o, brasa(t), smoothstep(0.05, 0.3, t));
  luz(o, uC2, motas(p, 13.0, vec2(0.0, -2.6), 0.35, 0.16)*sale(0.1, 0.45, d)*(1.0-k)*1.6);
}
void remate(inout vec4 o, vec2 uv, vec2 p, float d, float f, float s, float fin){
  vec2 nace = uB + vec2(-s*0.55, 0.85), c = mix(nace, uB, pow(smoothstep(0.02, 0.53, f), 1.5)), dir = normalize(nace - uB);
  float cae = sale(0.52, 0.56, f);
  luz(o, uC1, glow(suelo(p, 0.3), 0.55)*smoothstep(0.1, 0.5, f)*0.5*fin); // el piso se va encendiendo
  if(cae > 0.0){
    vec2 q = uv - c; float a = dot(q, dir), l = dot(q, vec2(-dir.y, dir.x)), w = 0.15 + max(a, 0.0)*0.16;
    float n = remolino(vec2(a*6.0 - uT*7.0, l*9.0), 0.0), t = 1.35 - abs(l)/w - max(a, 0.0)*1.05 - smoothstep(0.0, 0.17, -a)*1.6 + (n - 0.5)*1.5;
    pon(o, brasa(t), smoothstep(0.05, 0.4, t)*cae);
    vec2 g = gira(uT*2.0)*q; float roca = length(g) + (ruido(g*22.0) - 0.5)*0.035, gr = abs(ruido(g*26.0 + 5.0) - 0.5);
    pon(o, mix(vec3(0.13,0.06,0.07), vec3(0.34,0.17,0.13), ruido(g*40.0)*smoothstep(-0.08, 0.08, dot(q, dir))), sale(0.085, 0.095, roca)*cae); luz(o, uC2*1.4, sale(0.0, 0.07, gr)*sale(0.07, 0.09, roca)*cae);
    luz(o, uC2, motas(uv, 15.0, dir*-3.0, 0.3, 0.13)*sale(0.05, 0.3, abs(l))*step(0.0, a)*1.5*cae);
  }
  float k = clamp((f - 0.53)/0.47, 0.0, 1.0);
  if(k > 0.0){
    float n = remolino(p*5.5, -uT*1.1), sz = 0.12 + 0.42*pow(k, 0.45), hongo = length(p*vec2(1.0, 0.85) - vec2(0.0, k*0.12))/sz;
    pon(o, mix(vec3(0.07,0.03,0.05), vec3(0.3,0.12,0.1), n), smoothstep(0.1, 0.55, 1.35 - hongo + (n-0.5)*1.3)*0.9*fin);
    float t = (1.15 - hongo)*1.25 + (n - 0.5)*1.9 + 0.35 - k*1.45; pon(o, brasa(t), smoothstep(0.05, 0.32, t)*fin);
    float col = 1.2 - abs(p.x)/(0.07 + 0.05*k + max(p.y, 0.0)*0.12) + (remolino(vec2(p.x*9.0, p.y*4.0), -uT*3.0) - 0.5)*1.8 - k*0.9; pon(o, brasa(col), smoothstep(0.1, 0.5, col)*smoothstep(-0.2, 0.0, p.y)*fin*0.9);
    float su = suelo(p, 0.42), gr = abs(ruido(vec2(p.x, p.y*3.2)*13.0 + 2.0) - 0.5); luz(o, uC2*1.5, sale(0.0, 0.05, gr)*sale(0.3, 1.0, su)*fin*sale(0.4, 1.0, k)); // grietas de lava
    luz(o, uC2, (motas(uv, 14.0, vec2(0.6, -2.4), 0.3, 0.14) + motas(uv, 24.0, vec2(-0.5, -3.4), 0.25, 0.14))*fin*1.5);
  }
}`,
/* agua */ `
float causticas(vec2 p){ vec4 q = ruido4(p + uT*0.6); return pow(1.0 - abs(ruido(p*1.7 + q.xy*1.6 - uT*0.4)*2.0 - 1.0), 5.0); }
vec4 orbe(vec2 p, float r){
  float o_ = 1.0 + (ruido(p/r*1.4 + uT*2.5) - 0.5)*0.4, d = length(p)/(r*o_); float z = sqrt(max(0.0, 1.0 - d*d)); vec3 n = vec3(p/r, z);
  vec3 c = mix(uC1*0.5, uC1*1.1, 0.5 + 0.5*n.y) + uC2*causticas(p/r*1.6 + n.xy)*0.7*z + uC2*pow(1.0 - z, 2.5)*0.9 + vec3(1.6)*sale(0.05, 0.22, length(p/r - vec2(-0.35, 0.42)));
  return vec4(c, sale(0.94, 1.0, d)); }
vec4 estela(vec2 q, float w){ float n = fbm(vec2(q.x*6.0 + uT*5.0, q.y*2.0)); float t = 1.0 - q.x*0.9 - abs(q.y) + (n - 0.5)*0.9; float v = pow(1.0 - abs(ruido(vec2(q.x*5.0 + uT*7.0, q.y*4.0))*2.0 - 1.0), 4.0);
  return vec4(mix(uC1*0.8, uC2, v) + vec3(1.0)*sale(0.1, 0.22, abs(t - 0.2)), smoothstep(0.08, 0.16, t)*0.9); }
void estalla(inout vec4 o, vec2 p, float k){
  for(int i=0;i<9;i++){ vec4 h = dado(vec2(float(i), 9.0)); float a = 0.35 + h.x*2.45; vec2 v = vec2(cos(a), sin(a))*(0.35 + h.y*0.45); vec2 c = v*k - vec2(0.0, 0.75*k*k); vec4 b = orbe(p - c, 0.05*(1.0 - k*0.8)*(0.5 + h.z)); pon(o, b.rgb, b.a*sale(0.7, 1.0, k)); }
  float an = p.x/(0.05 + 0.3*sqrt(k)), alto = (0.42*k*(1.0-k)*2.4)*(1.0 - an*an*0.5)*(0.7 + 0.6*ruido(vec2(p.x*26.0, uT*3.0))); // corona de agua
  float y = p.y + 0.18; float m = step(abs(an), 1.0)*sale(alto - 0.02, alto, y)*smoothstep(-0.03, 0.02, y); pon(o, mix(uC1, uC2, y/max(alto, 0.01)) + sale(0.0, 0.03, abs(y - alto))*0.8, m*0.85*(1.0-k));
  luz(o, uC2, sale(0.0, 0.12, abs(suelo(p, 0.1 + 0.45*k) - 1.0))*(1.0-k));
}
void remate(inout vec4 o, vec2 uv, vec2 p, float d, float f, float s, float fin){
  float x = s > 0.0 ? uv.x : 1.0 - uv.x, fr = -0.4 + f*2.15, bx = s > 0.0 ? uB.x : 1.0 - uB.x;
  for(int i=0;i<3;i++){ float fi = float(i), u = x - fr + 0.2*(2.0 - fi), H = 0.74 - fi*0.13; // tres olas con rizo, de la más lejana a la de enfrente
    float cur = u < 0.0 ? H*(0.42 + 0.58*exp(-u*u*5.0)) : H*sqrt(max(0.0, 1.0 - u*u/0.05)); cur += (fbm(vec2(x*7.0 - uT*2.0, uT*0.6 + fi*7.0)) - 0.5)*0.07; cur = max(cur, 0.07 + 0.26*exp(-max(u, 0.0)*7.0) + 0.012*sin(u*30.0 - uT*6.0)); // el pie se extiende por el piso
    vec2 h = vec2(u - 0.13, uv.y - H*0.47); float rr = length(h*vec2(1.0, 0.92))/(H*0.36), th = atan(h.y, h.x), y = uv.y - cur; th += th < -1.57 ? 6.2831 : 0.0; float hu = smoothstep(0.98, 1.03, rr + (ruido(vec2(th*5.0, uT*4.0)) - 0.5)*0.08), al = smoothstep(0.0, 0.3, f)*fin;
    float m = sale(-0.005, 0.005, y)*al, ve = pow(1.0 - abs(ruido(vec2(rr*6.5 + fi*5.0, th*1.6 + uT*2.4))*2.0 - 1.0), 3.0); // el agua corre siguiendo el rizo
    pon(o, uC1*0.13, m*(1.0 - hu)*0.75); m *= hu;
    vec3 c = mix(uC1*0.95, uC1*0.28, clamp(-y*1.7, 0.0, 1.0))*(0.6 + 0.2*fi) + mix(uC1, uC2, 0.6)*ve*0.55*sale(1.0, 3.2, rr) + uC2*causticas(uv*6.0 + fi)*0.14 + uC2*0.35*sale(0.0, 0.05, -y);
    pon(o, c, m*0.97);
    float es = fbm(vec2(rr*7.0, th*4.5 + uT*2.6) + fi*5.0), lab = sale(1.0, 1.42, rr)*smoothstep(-0.7, 0.7, th)*sale(2.2, 3.0, th), cre = sale(0.0, 0.045, -y)*smoothstep(-0.5, 0.0, u), ce = max(lab, cre); // espuma en el labio y la cresta
    pon(o, vec3(0.94,0.99,1.05), smoothstep(0.5, 0.62, es*0.75 + ce*0.42)*step(0.03, ce)*m);
    luz(o, vec3(1.0), motas(vec2(x, uv.y), 21.0 - fi*4.0, vec2(-2.8, 1.6), 0.6, 0.2)*sale(0.0, 0.2, abs(length(h) - H*0.36))*step(-0.05, u)*al); }
  float k = clamp((f - 0.5)/0.4, 0.0, 1.0); if(k > 0.0 && k < 1.0){ for(int i=0;i<8;i++){ vec4 h = dado(vec2(float(i), 21.0)); float a = 0.5 + h.x*2.1; vec2 c = vec2(cos(a), sin(a))*(0.6 + h.y*0.6)*k - vec2(0.0, 0.9*k*k); vec4 b = orbe(p - c, 0.045*(0.4 + h.z)); pon(o, b.rgb, b.a*(1.0-k)); } }
}`,
/* rayo */ `
float quiebre(float x, float se){ float q = floor(uT*22.0); return (ruido(vec2(x*6.0 + se*7.0, q + se*3.0)) - 0.5) + (ruido(vec2(x*19.0 + se, q*1.7)) - 0.5)*0.42 + (ruido(vec2(x*52.0, q + se)) - 0.5)*0.16; }
// rayo entre dos puntos, con ramitas
float rayo(vec2 uv, vec2 a, vec2 b, float amp, float w, float se){
  vec2 v = b - a; float L = length(v); v /= max(L, 0.001); float k = dot(uv - a, v), l = dot(uv - a, vec2(-v.y, v.x)), u = k/L, env = sin(clamp(u, 0.0, 1.0)*PI)*0.8 + 0.2*step(0.04, u)*step(u, 0.96);
  float en = smoothstep(-0.01, 0.01, k)*sale(L - 0.01, L + 0.01, k), z = quiebre(k*2.4, se)*amp*env, m = glow(l - z, w)*en;
  for(int i=0;i<2;i++){ float fi = float(i), u0 = 0.2 + 0.33*fi + 0.12*dado(vec2(se, floor(uT*22.0) + fi)).x, r = u - u0, sg = fi < 0.5 ? 1.0 : -1.0; float z2 = quiebre(u0*L*2.4, se)*amp + sg*r*L*0.75 + quiebre(k*3.0, se + 5.0 + fi)*amp*0.6*min(1.0, r*6.0); m += glow(l - z2, w*0.55)*step(0.0, r)*sale(0.0, 0.26, r)*0.8*en; }
  return m; }
vec3 electro(float m){ return uC1*0.9*m + uC2*0.9*m*m + vec3(1.3)*m*m*m; }
vec4 orbe(vec2 p, float r){ float d = length(p)/r, m = glow(d, 0.32); for(int i=0;i<4;i++){ float a = float(i)*1.57 + floor(uT*16.0)*2.4; vec2 e = vec2(cos(a), sin(a)); m += rayo(p, vec2(0.0), e*r*1.5, r*0.9, r*0.05, float(i))*0.8; } return vec4(electro(min(m, 1.6)), clamp(m, 0.0, 1.0)); }
vec4 estela(vec2 q, float w){ return vec4(0.0); }
void estalla(inout vec4 o, vec2 p, float k){
  for(int i=0;i<6;i++){ float a = float(i)*1.047 + dado(vec2(float(i), floor(uT*12.0))).x*0.9; vec2 e = vec2(cos(a), sin(a)); float m = rayo(p, e*0.03, e*(0.14 + 0.34*k), 0.16, 0.0035, float(i) + 3.0); luz(o, electro(min(m, 1.4)), min(m, 1.0)*(1.0-k)*1.4); }
  luz(o, uC2, glow(length(p), 0.09)*(1.0-k)*(1.0-k)*1.8);
}
void remate(inout vec4 o, vec2 uv, vec2 p, float d, float f, float s, float fin){
  float nu = fbm(vec2(uv.x*3.6 + uT*0.35, uv.y*6.0 - uT*0.12)), te = smoothstep(0.62, 1.0, uv.y + (nu - 0.5)*0.55)*smoothstep(0.0, 0.22, f)*fin; // techo de nubes
  float q = floor(uT*9.0), fl = step(0.55, dado(vec2(q, 40.0)).x), lx = dado(vec2(q, 41.0)).x;
  pon(o, mix(vec3(0.05,0.05,0.12), vec3(0.3,0.29,0.42), smoothstep(0.35, 0.75, nu)) + uC1*fl*glow(uv.x - lx, 0.2)*0.8*nu, te*0.97);
  for(int i=0;i<3;i++){ float fi = float(i); vec4 h = dado(vec2(q + fi*5.0, 50.0 + fi)); float on = step(0.45, h.z)*smoothstep(0.12 + fi*0.06, 0.16 + fi*0.06, f)*fin; vec2 pie = vec2(0.06 + 0.88*h.x, uB.y - 0.2 + 0.1*h.y); // rayos sueltos
    float m = rayo(uv, vec2(h.x*0.7 + 0.15, 0.92), pie, 0.3, 0.0028, fi + h.w*4.0); luz(o, electro(m), m*on*0.8); }
  float g = smoothstep(0.4, 0.47, f)*fin; // el bueno
  if(g > 0.0){ vec2 techo = vec2(uB.x + 0.05*s, 1.02), pie = uB - vec2(0.0, 0.17); float pu = 0.75 + 0.25*sin(uT*50.0), gr = 1.0 - smoothstep(0.6, 0.95, f)*0.7;
    float m = rayo(uv, techo, pie, 0.17, 0.014*gr*pu, 2.0) + rayo(uv, techo, pie, 0.4, 0.005, 6.0)*0.9 + rayo(uv, techo, pie, 0.4, 0.005, 9.0)*0.9; luz(o, electro(min(m, 1.7)), min(m, 1.3)*g);
    luz(o, uC1, glow(uv.x - uB.x, 0.1)*smoothstep(uB.y - 0.25, uB.y, uv.y)*0.55*g*pu);
    for(int i=0;i<5;i++){ vec4 h = dado(vec2(float(i), floor(uT*13.0))); float sg = h.x > 0.5 ? 1.0 : -1.0; vec2 e = pie + vec2(sg*(0.12 + 0.32*h.y), (h.z - 0.5)*0.12); float z = rayo(uv, pie, e, 0.13, 0.0032, float(i) + 11.0); luz(o, electro(min(z, 1.3)), z*g); } // corre por el piso
    luz(o, uC2, glow(suelo(p, 0.3), 0.4)*0.9*g + chispas(p, 44.0, 2.0, 0.6)*1.4*g); }
}`,
/* hielo */ `
vec3 celdas(vec2 p){ vec2 c = floor(p), f = p - c; float a = 9.0, b = 9.0, id = 0.0; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g = vec2(float(x), float(y)); vec4 h = dado(c + g); float d = length(g + h.xy - f); if(d < a){ b = a; a = d; id = h.z; } else if(d < b) b = d; } return vec3(a, b - a, id); }
vec4 orbe(vec2 p, float r){ // copo de cristal
  vec2 q = gira(uT*1.8)*p/r; float a = atan(q.y, q.x), se = PI/3.0; a = abs(mod(a, se) - se*0.5); float d = length(q); vec2 w = d*vec2(cos(se*0.5 - a), sin(se*0.5 - a));
  float m = sale(0.05, 0.11, w.y)*sale(1.25, 1.4, w.x); for(int i=0;i<3;i++){ float x = 0.45 + float(i)*0.3; vec2 e = w - vec2(x, 0.0); float t = dot(e, vec2(0.6, 0.8)); m = max(m, sale(0.035, 0.09, abs(dot(e, vec2(-0.8, 0.6))))*step(0.0, t)*sale(0.0, 0.34 - 0.06*float(i), t)*1.4); }
  float he = sale(0.34, 0.38, d*cos(a)); m = max(m, he); vec3 c = mix(uC1*0.9, uC2*1.15, 0.45 + 0.55*sin(a*9.0 + d*7.0)) + vec3(0.5)*he; float ha = glow(d, 0.55)*sale(1.0, 2.2, d); return vec4(mix(uC1*1.2, c, min(m, 1.0)), clamp(m + ha*0.55, 0.0, 1.0)); }
vec4 estela(vec2 q, float w){ float n = fbm(vec2(q.x*5.0 + uT*2.0, q.y*2.0)); float t = (1.0 - q.x) - abs(q.y)*0.8 + (n - 0.5)*0.8; vec3 v = celdas(vec2(q.x*9.0 + uT*4.0, q.y*2.2)); float es = sale(0.18, 0.24, v.x)*step(0.45, v.z)*sale(0.4, 1.0, q.x + abs(q.y)*0.4);
  return vec4(mix(uC1*0.9, vec3(1.25), es), clamp(smoothstep(0.1, 0.9, t)*0.75 + es, 0.0, 1.0)); }
// un pico de hielo con sus caras; devuelve color y máscara
vec4 pico(vec2 p, vec2 base, float ang, float alto, float an, float se){ vec2 q = gira(ang)*(p - base); float k = q.y/max(alto, 0.001), w = an*(k < 0.72 ? 0.8 + 0.28*k : (1.0 - k)/0.28), x = q.x/max(w, 0.0005); float m = sale(0.92, 1.0, abs(x))*step(0.0, k)*step(k, 1.0);
  float cara = x < -0.3 + 0.2*sin(se) ? 0.95 : x < 0.35 ? 0.62 : 0.3; vec3 c = mix(uC1*0.42, mix(uC1, uC2, 0.35 + 0.65*cara)*1.05, cara)*(0.72 + 0.33*k); c += uC2*0.25*pow(ruido(vec2(q.x*30.0 + se, q.y*13.0)), 3.0) + vec3(0.45)*sale(0.0, 0.1, abs(x + 0.3 - 0.2*sin(se)))*k + vec3(0.35)*sale(0.0, 0.14, 1.0 - abs(x)); return vec4(c, m); }
void estalla(inout vec4 o, vec2 p, float k){
  for(int i=0;i<8;i++){ float fi = float(i); vec4 h = dado(vec2(fi, 31.0)); float a = (fi + h.x*0.7)*0.785, al = (0.13 + 0.14*h.y)*sqrt(min(1.0, k*5.0)); vec2 e = vec2(sin(a), cos(a)); vec4 b = pico(p, e*(0.015 + 0.26*max(0.0, k - 0.3)), a, al, 0.026, fi); pon(o, b.rgb, b.a*sale(0.55, 1.0, k)); }
  luz(o, uC1, glow(length(p), 0.13)*(1.0-k)*0.8); luz(o, vec3(1.0), motas(p, 16.0, vec2(0.0, 0.7), 0.4, 0.15)*sale(0.1, 0.42, length(p))*(1.0-k)*1.5);
}
void remate(inout vec4 o, vec2 uv, vec2 p, float d, float f, float s, float fin){
  luz(o, uC1, glow(suelo(p, 0.42), 0.6)*0.55*smoothstep(0.0, 0.4, f)*fin);
  for(int i=0;i<9;i++){ float fi = float(i), j = i < 4 ? fi*2.0 - 3.0 : fi - 6.0; vec4 h = dado(vec2(fi, 61.0)); float at = i < 4 ? 0.0 : 1.0; // atrás los chicos, enfrente los grandes
    float su = smoothstep(0.1 + abs(j)*0.05 + at*0.05, 0.3 + abs(j)*0.05 + at*0.12, f), al = (at > 0.5 ? 0.6 - abs(j)*0.12 : 0.44 - abs(j)*0.05 + 0.1*h.x)*su*(1.0 + 0.04*sin(su*20.0)*(1.0-su));
    vec4 b = pico(uv, vec2(uB.x + j*(at > 0.5 ? 0.062 : 0.075), uB.y - 0.2 - at*0.02), j*(0.13 + 0.05*h.y), al, 0.034 + 0.014*h.z + at*0.016, fi*2.0); pon(o, b.rgb*(0.62 + 0.38*at), b.a*fin*0.97);
    luz(o, vec3(1.0), brillito(uv - vec2(uB.x + j*(0.062 + al*0.13), uB.y - 0.2 + al*0.93), 0.06)*pow(max(0.0, sin(uT*3.0 + fi*2.3)), 8.0)*su*fin); }
  float ni = fbm(vec2(p.x*6.0 - uT*0.9, p.y*9.0 + uT*0.2)); pon(o, mix(uC1, uC2, 0.75), smoothstep(0.35, 0.85, ni + 0.5 - abs(p.y + 0.21)*5.5 - abs(p.x)*0.8)*smoothstep(0.1, 0.4, f)*fin*0.95); // niebla que tapa la base
  float bo = max(abs(uv.x - 0.5), abs(uv.y - 0.5))*2.0, cu = smoothstep(0.3, 0.6, f); vec3 v = celdas(uv*9.0), w = celdas(uv*21.0 + 4.0); float es = smoothstep(1.12 - 0.42*cu, 1.16 - 0.2*cu, bo + (v.z - 0.5)*0.3 + (w.z - 0.5)*0.1); // escarcha en el vidrio
  pon(o, mix(uC1*0.85, uC2, v.z*0.7 + 0.3*w.z) + vec3(0.7)*sale(0.0, 0.07, v.y) + vec3(0.25)*sale(0.0, 0.06, w.y), es*(0.5 + 0.4*sale(0.0, 0.1, v.y))*cu*fin);
  luz(o, vec3(1.0), (motas(uv, 9.0, vec2(1.0, 1.5), 0.4, 0.12) + motas(uv, 17.0, vec2(1.6, 2.6), 0.35, 0.13)*0.8 + motas(uv, 29.0, vec2(2.0, 3.6), 0.3, 0.15)*0.5)*smoothstep(0.0, 0.2, f)*fin);
}`,
/* planta */ `
// hoja con su nervadura: punta hacia +x, largo 1
vec4 hoja(vec2 q){ float w = 0.36*sin(clamp(q.x, 0.0, 1.0)*PI)*(1.15 - 0.55*q.x), m = sale(w - 0.05, w, abs(q.y))*step(0.0, q.x)*step(q.x, 1.0); float ve = sale(0.0, 0.05, abs(q.y)) + 0.5*sale(0.0, 0.13, abs(fract(q.x*5.0 - abs(q.y)*3.0) - 0.5)); return vec4(mix(uC1*(0.5 + 0.45*step(0.0, q.y)), uC2*0.9, 0.12 + 0.45*clamp(ve, 0.0, 1.0)), m); }
vec4 orbe(vec2 p, float r){ // flor
  vec4 z = vec4(0.0); float d = length(p)/r; for(int j=0;j<2;j++){ float fj = float(j), n = 7.0 - 2.0*fj, R = 1.5 - 0.5*fj; vec2 q = gira(uT*(2.4 - fj*4.0))*p/r; float a = mod(atan(q.y, q.x), 6.2831/n) - PI/n; float pe = R*(0.45 + 0.55*pow(cos(a*n*0.5), 0.55)); float m = sale(pe - 0.07, pe, d); vec3 c = mix(uC2*1.15, fj < 0.5 ? uC1 : mix(uC1, vec3(1.0,0.45,0.7), 0.75), smoothstep(0.2, R, d))*(0.6 + 0.35*cos(a*n*0.5)); pon(z, c, m); }
  pon(z, vec3(1.35,1.1,0.4)*(0.7 + 0.5*ruido(p/r*14.0)), sale(0.34, 0.4, d)); return vec4(z.rgb/max(z.a, 0.001), z.a); }
vec4 estela(vec2 q, float w){ vec4 z = vec4(0.0); for(int i=0;i<6;i++){ float fi = float(i); vec4 h = dado(vec2(fi, 71.0)); float x = fract(h.x + uT*(0.9 + h.y)); vec2 e = q - vec2(x, sin(x*9.0 + fi*2.1 + uT*3.0)*0.65); e.x *= 4.0; e = gira(uT*6.0*(h.z - 0.5) + fi)*e; vec4 b = hoja(e*1.05 + vec2(0.5, 0.0)); pon(z, b.rgb*1.15, b.a*sale(0.6, 1.0, x)); } float br = (1.0 - q.x)*sale(0.0, 1.0, abs(q.y)); luz(z, uC2, br*0.5); return vec4(z.rgb/max(z.a, 0.001), z.a); }
void estalla(inout vec4 o, vec2 p, float k){
  luz(o, uC2, glow(length(p), 0.12)*(1.0-k)*0.9); for(int i=0;i<10;i++){ float fi = float(i); vec4 h = dado(vec2(fi, 81.0)); float a = fi*0.628 + h.x; vec2 c = vec2(cos(a), sin(a))*(0.15 + 0.35*h.y)*sqrt(k) - vec2(0.0, 0.12*k*k); vec4 b = hoja(gira(-a - uT*4.0*(h.z - 0.5))*(p - c)/(0.13*(0.6 + 0.6*h.w)) + vec2(0.5, 0.0)); pon(o, b.rgb, b.a*sale(0.6, 1.0, k)); }
  vec4 b = orbe(p, 0.002 + 0.11*sin(min(k*1.6, 1.0)*PI*0.5)); pon(o, b.rgb, b.a*sale(0.45, 0.95, k));
}
void remate(inout vec4 o, vec2 uv, vec2 p, float d, float f, float s, float fin){
  float g = smoothstep(0.45, 0.58, f), brota = smoothstep(0.06, 0.5, f), pie = uB.y - 0.21;
  luz(o, uC2, glow(suelo(p, 0.4), 0.6)*0.45*brota*fin);
  for(int i=0;i<6;i++){ float fi = float(i), le = floor(fi/3.0); vec4 h = dado(vec2(fi, 91.0)); float al = 0.5 + 0.22*h.x, k = (uv.y - pie)/al, su = clamp(brota*1.35 - 0.12*h.y, 0.0, 1.0); // enredaderas, unas atrás y otras adelante
    float an = (0.2 - 0.1*g)*(1.0 - 0.35*k)*smoothstep(-0.1, 0.35, k), x0 = uB.x + (fi - 2.5)*0.055*(1.0-k) + sin(k*6.5 + fi*2.4 - uT*1.1)*an, dx = cos(k*6.5 + fi*2.4 - uT*1.1)*an*6.5/al, gr = 0.027*(1.0 - 0.8*k/max(su, 0.01))*(0.7 + 0.3*le), l = (uv.x - x0)/sqrt(1.0 + dx*dx);
    float m = sale(gr - 0.004, gr, abs(l))*step(k, su)*step(0.0, k)*fin, n = clamp(l/max(gr, 0.001), -1.0, 1.0); vec3 c = mix(uC1*0.3, uC1*1.05, 0.5 - 0.5*n) + uC2*0.65*sale(0.0, 0.4, abs(n + 0.45)); c *= (0.55 + 0.45*le)*(0.82 + 0.3*ruido(vec2(n*2.0, k*45.0)));
    pon(o, c, m); float es = fract(k*11.0 + fi*0.3), t = gr + 0.02*sale(0.0, 0.3, es)*(1.0 - k); pon(o, uC2*0.7, step(gr, abs(l))*sale(t - 0.003, t, abs(l))*step(k, su - 0.05)*step(0.05, k)*fin); // espinas
    for(int j=0;j<2;j++){ float kj = 0.3 + 0.3*float(j) + 0.1*h.z, ab = smoothstep(kj, kj + 0.2, su), lado = j == 0 ? 1.0 : -1.0; vec2 c0 = vec2(uB.x + (fi - 2.5)*0.055*(1.0-kj) + sin(kj*6.5 + fi*2.4 - uT*1.1)*(0.2 - 0.1*g)*(1.0 - 0.35*kj), pie + kj*al); vec2 q = uv - c0; q.x *= lado; vec4 b = hoja(gira(0.5 + 0.2*sin(uT*2.0 + fi))*q/max(0.11*ab, 0.001)); pon(o, b.rgb*(0.6 + 0.45*le), b.a*step(0.05, ab)*fin); } }
  float ti = fbm(vec2(p.x*11.0, p.y*14.0)); pon(o, mix(vec3(0.16,0.09,0.05), vec3(0.42,0.27,0.13), ti), smoothstep(0.42, 0.55, ti + 0.45 - abs(p.y + 0.23)*7.0 - abs(p.x)*1.7)*brota*fin); // tierra que se levanta
  float fl = smoothstep(0.42, 0.62, f); fl *= 1.0 + 0.25*sin(fl*PI); vec2 q = p - vec2(0.0, 0.3); luz(o, uC2, glow(length(q), 0.17)*0.8*fl*fin); vec4 b = orbe(q, 0.15*max(fl, 0.02)); pon(o, b.rgb, b.a*step(0.02, fl)*fin); // florezota
  for(int i=0;i<9;i++){ float fi = float(i); vec4 h = dado(vec2(fi, 101.0)); float x = fract(h.x + uT*0.35), a = h.y*6.28 + x*4.0; vec2 c = vec2(cos(a)*(0.15 + 0.4*x), sin(a)*0.18 + 0.1 + (h.z - 0.5)*0.4); vec4 e = hoja(gira(a + uT*3.0*h.w)*(p - c)/0.07 + vec2(0.5, 0.0)); pon(o, e.rgb*1.1, e.a*g*sin(x*PI)*fin); }
  luz(o, uC2, (motas(uv, 12.0, vec2(0.4, -0.7), 0.4, 0.13) + motas(uv, 22.0, vec2(-0.5, -1.2), 0.3, 0.14))*brota*fin*1.3);
}`,
/* sombra */ `
vec4 orbe(vec2 p, float r){ float d = length(p)/r, a = atan(p.y, p.x), n = fbm(vec2(cos(a), sin(a))*2.2 + vec2(d*2.0 - uT*2.0, d*1.5)); float br = 0.5 + 0.5*sin(a*3.0 + d*5.0 - uT*8.0), t = 1.55 - d - 0.35*br + (n - 0.5)*1.1; vec3 c = mix(uC2*1.25, uC1*0.8, smoothstep(0.1, 0.7, t)); c = mix(c, vec3(0.015,0.0,0.03), smoothstep(0.55, 0.85, t)); return vec4(c + uC2*glow(d - 0.72, 0.07), smoothstep(0.05, 0.35, t)); }
vec4 estela(vec2 q, float w){ float n = remolino(vec2(q.x*4.5 + uT*3.0, q.y*1.6), 0.0), t = 1.0 - q.x - q.y*q.y*0.6 + (n - 0.5)*1.4; vec3 c = mix(uC2*1.1, vec3(0.03,0.0,0.06), smoothstep(0.12, 0.5, t)); return vec4(c, smoothstep(0.02, 0.2, t)); }
void estalla(inout vec4 o, vec2 p, float k){ // tres garras
  for(int i=0;i<3;i++){ float fi = float(i) - 1.0; vec2 q = gira(0.65)*(p - vec2(fi*0.085, fi*0.02)); float u = q.y/0.26, ab = smoothstep(0.0, 0.22, k - 0.04*(fi + 1.0)), w = 0.022*(1.0 - u*u)*sale(0.3, 1.0, k); q.x += q.y*q.y*0.7; float vi = step(1.0 - 2.0*ab, u)*step(abs(u), 1.0); luz(o, uC2*1.3, glow(max(0.0, abs(q.x) - w), 0.009)*vi*(1.0-k)*1.3); pon(o, vec3(0.02,0.0,0.04), sale(w*0.6, w, abs(q.x))*vi*sale(0.5, 1.0, k)); }
  float n = remolino(p*8.0, uT*0.7), hu = 1.0 - length(p)/(0.08 + 0.3*sqrt(k)) + (n - 0.5)*1.5; pon(o, mix(uC2*0.8, vec3(0.04,0.0,0.08), smoothstep(0.1, 0.4, hu)), smoothstep(0.05, 0.35, hu)*(1.0-k)*0.75);
}
void disco(inout vec4 o, vec2 p, float r, float parte, float fin, float s){ // parte: 1 lo de atrás, -1 lo de adelante
  vec2 q = gira(-0.2*s)*p; q.y *= 4.2; float dq = length(q)/r, a = atan(q.y, q.x), n = fbm(vec2(dq*7.0 - uT*0.5, 0.0) + vec2(cos(a + uT*4.0/dq), sin(a + uT*4.0/dq))*2.4);
  float m = smoothstep(1.15, 1.5, dq)*sale(1.9, 3.3, dq)*pow(n*1.75, 2.0), dop = 1.0 + 0.75*cos(a); vec3 c = mix(uC1*1.1, uC2*1.2, smoothstep(3.2, 1.8, dq)); c = mix(c, vec3(1.5,1.2,1.5), sale(1.3, 1.9, dq)*0.8); luz(o, c, m*dop*fin*smoothstep(-0.02, 0.02, q.y*parte)); }
void remate(inout vec4 o, vec2 uv, vec2 p, float d, float f, float s, float fin){
  float r = 0.15*smoothstep(0.05, 0.5, f)*(1.0 + 0.09*sin(uT*9.0)*smoothstep(0.4, 0.5, f))*sale(0.84, 0.97, f), a = atan(p.y, p.x), e = smoothstep(0.0, 0.3, f)*fin;
  float br = fbm(vec2(cos(a - log(d + 0.02)*2.6 + uT*1.4), sin(a - log(d + 0.02)*2.6 + uT*1.4))*2.0 + d*3.0); luz(o, mix(uC1, uC2, 0.35), pow(br, 3.0)*3.2*e*sale(0.15, 0.95, d)*0.7); // todo gira hacia el centro
  luz(o, uC2*1.2, (chispas(p, 60.0, -1.5, 0.85) + chispas(gira(0.4)*p, 34.0, -0.9, 0.95))*e*1.3);
  if(r > 0.004){ disco(o, p, r, 1.0, fin, s); luz(o, uC2, glow(d - r*1.35, r*0.16)*0.75*fin*smoothstep(-0.4, 0.6, p.y/r)); // el disco se ve doblado por arriba
    pon(o, vec3(0.0), sale(r*0.97, r*1.02, d)); luz(o, mix(uC2, vec3(1.0), 0.65), glow(d - r*1.05, r*0.045)*1.5*fin); disco(o, p, r, -1.0, fin, s); }
  float k = smoothstep(0.84, 0.97, f)*sale(0.96, 1.0, f); luz(o, vec3(1.3,1.0,1.4), glow(length(p*vec2(0.22, 1.6)), 0.03)*k*1.5); // se cierra de golpe
}`,
/* cosmico */ `
vec3 nebula(vec2 p){ float a = remolino(p*2.4, uT*0.12), b = fbm(p*3.1 + 7.0 - uT*0.1); return uC1*pow(a*1.25, 3.0)*0.8 + uC2*pow(b*1.25, 5.0)*0.55; }
vec4 orbe(vec2 p, float r){ float d = length(p)/r, a = atan(p.y, p.x) - log(d + 0.08)*2.6 + uT*4.0, n = fbm(p/r*3.0 + uT); float br = pow(0.5 + 0.5*cos(a*2.0), 2.0)*(0.5 + n), m = br*sale(0.3, 1.9, d) + glow(d, 0.24)*1.4 + motas(gira(uT)*p, 1.0/r*5.0, vec2(0.0), 0.35, 0.2)*sale(0.6, 1.7, d)*1.5; return vec4(mix(uC1*1.2, uC2*1.2, clamp(br, 0.0, 1.0)) + vec3(1.0,0.9,1.0)*glow(d, 0.2)*1.4, clamp(m, 0.0, 1.0)); }
vec4 estela(vec2 q, float w){ float n = remolino(vec2(q.x*3.5 + uT*2.0, q.y*1.3), 0.0), t = (1.0 - q.x)*1.1 - abs(q.y)*0.8 + (n - 0.5)*1.1, e = motas(vec2(q.x*1.2 + uT*0.4, q.y*0.4), 9.0, vec2(0.0), 0.6, 0.2)*sale(0.4, 1.0, abs(q.y)); return vec4(mix(uC1, uC2, n*1.3)*(0.6 + t*0.6) + vec3(1.5)*e, clamp(smoothstep(0.1, 0.9, t)*0.85 + e*(1.0 - q.x), 0.0, 1.0)); }
void estalla(inout vec4 o, vec2 p, float k){
  luz(o, nebula(p*2.4 + 3.0)*1.5, sale(0.05, 0.12 + 0.34*sqrt(k), length(p))*(1.0-k));
  for(int i=0;i<9;i++){ float fi = float(i); vec4 h = dado(vec2(fi, 111.0)); float a = fi*0.698 + h.x*0.6; vec2 c = vec2(cos(a), sin(a))*(0.12 + 0.36*h.y)*sqrt(k); luz(o, i == i/2*2 ? uC2*1.3 : vec3(1.2), brillito(gira(uT*2.0*(h.z - 0.5))*(p - c), 0.09*(1.0-k)*(0.5 + h.w) + 0.001)*(1.0-k)); }
}
void remate(inout vec4 o, vec2 uv, vec2 p, float d, float f, float s, float fin){
  float e = smoothstep(0.0, 0.25, f)*fin; vec2 q = p*(1.0 + 0.6*sale(0.0, 0.5, f)); luz(o, nebula(q*1.2 + 2.0)*(0.6 + 0.4*smoothstep(0.5, 0.6, f)), e); // el cielo se vuelve galaxia
  luz(o, vec3(1.1), (motas(uv, 13.0, vec2(0.0), 0.35, 0.08) + motas(uv, 27.0, vec2(0.0), 0.3, 0.1))*e);
  float ju = sale(0.5, 0.54, f), k = clamp((f - 0.51)/0.49, 0.0, 1.0);
  if(ju > 0.0){ float c = smoothstep(0.1, 0.5, f), r = 0.13*(1.0 - c*0.75); luz(o, uC2*1.2, chispas(p, 54.0, -1.6, 0.8)*smoothstep(0.02, 0.25, f)*1.6*ju); vec4 b = orbe(p, r + 0.05); pon(o, b.rgb*(0.9 + c), b.a*ju);
    for(int i=0;i<3;i++){ float x = fract(f*5.0 + float(i)/3.0); luz(o, uC1*1.3, glow(d - (1.0 - x)*0.42, 0.006)*x*ju*smoothstep(0.05, 0.2, f)); } luz(o, vec3(1.4), glow(d, 0.03 + 0.03*c)*c*ju*1.6); }
  if(k > 0.0){ float ap = 1.0 - k, a = atan(p.y, p.x); vec2 u = p/max(d, 0.001);
    float ra = pow(ruido(u*5.0 + vec2(uT*0.5, 0.0))*0.6 + ruido(u*15.0 - uT*0.7)*0.55, 4.0); luz(o, mix(uC2, vec3(1.2), 0.3), ra*2.6*sale(0.1, 0.6 + 0.6*k, d)*ap); // rayos
    float cas = d/(0.1 + 0.5*pow(k, 0.55)), n = remolino(p*6.0, uT*0.3); luz(o, mix(uC1*1.4, uC2*1.4, n), pow(max(0.0, 1.0 - abs(cas - 0.85)*2.4 + (n - 0.5)*1.4), 2.0)*1.2*sale(0.55, 1.0, k)); // cáscara de gas
    vec2 g = gira(0.35*s)*p; g.y *= 3.4; luz(o, uC2*1.2, onda(g, k*1.35, 0.03)*ap*1.5); luz(o, uC1*1.5, onda(p, k*0.95, 0.018)*ap*1.3);
    luz(o, vec3(1.3,1.15,1.3), glow(d, 0.07*ap + 0.01)*1.7*sqrt(ap) + glow(length(p*vec2(0.13, 1.0)), 0.014)*1.3*ap + glow(length(p*vec2(1.0, 0.16)), 0.01)*ap); }
}`,
/* cristal */ `
vec4 orbe(vec2 p, float r){ // gema tallada que descompone la luz
  vec2 q = gira(uT*1.6)*p/r; float a = atan(q.y, q.x), d = length(q), se = PI/3.0, b = mod(a, se) - se*0.5, h = d*cos(b)/0.92, id = floor(a/se); float m = sale(0.95, 1.0, h), me = step(h, 0.52); float bri = fract(sin(id*3.7 + me*1.9)*9.0 + uT*0.35); bri = 0.5 + 0.5*cos(bri*6.28); if(me < 0.5 && b > 0.0) bri = 1.0 - bri*0.8;
  vec3 c = arcoiris(id*0.13 + d*0.3 + uT*0.25 + me*0.35)*(0.55 + 0.6*bri) + vec3(0.55)*bri*bri; c += vec3(1.0)*(sale(0.0, 0.05, abs(h - 0.52)) + sale(0.0, 0.07, abs(h - 0.96)) + (1.0-me)*sale(0.0, 0.05, abs(abs(b) - se*0.5)*d))*0.7; float ha = glow(d, 0.5)*sale(1.0, 2.0, d)*0.7; return vec4(mix(arcoiris(a/6.2831 + uT*0.4)*1.1, c, m), max(m, ha)); }
vec4 estela(vec2 q, float w){ float t = 1.0 - q.x - abs(q.y)*0.55, n = ruido(vec2(q.x*9.0 + uT*8.0, q.y*3.0)); return vec4(arcoiris(q.y*0.42 + 0.3)*(0.9 + 0.5*n) + vec3(0.9)*glow(q.y, 0.16)*(1.0 - q.x), smoothstep(0.0, 0.45, t)*sale(0.8, 1.0, abs(q.y))); }
void estalla(inout vec4 o, vec2 p, float k){
  float a = atan(p.y, p.x), d = length(p); vec2 u = p/max(d, 0.001); luz(o, arcoiris(d*3.2 - k*1.6), pow(ruido(u*7.0 + 3.0), 3.0)*2.4*sale(0.05, 0.12 + 0.42*k, d)*(1.0-k));
  for(int i=0;i<8;i++){ float fi = float(i); vec4 h = dado(vec2(fi, 121.0)); float z = fi*0.785 + h.x*0.7; vec2 c = vec2(cos(z), sin(z))*(0.14 + 0.34*h.y)*sqrt(k) - vec2(0.0, 0.14*k*k); vec4 b = orbe(p - c, 0.045*(0.5 + h.z)*(1.0 - 0.6*k)); pon(o, b.rgb, b.a*(1.0-k)); luz(o, vec3(1.2), brillito(p - c, 0.08*(1.0-k) + 0.001)*step(0.5, h.w)*(1.0-k)); }
}
void remate(inout vec4 o, vec2 uv, vec2 p, float d, float f, float s, float fin){
  vec2 v = uB - uA; v /= max(length(v), 0.001); vec2 bo = uA + v*0.07; float a = dot(uv - bo, v), l = dot(uv - bo, vec2(-v.y, v.x)), ab = smoothstep(0.36, 0.46, f)*sale(0.86, 0.98, f), g = 0.17*ab*(1.0 + 0.05*sin(uT*45.0)), en = smoothstep(-0.01, 0.03, a), cre = smoothstep(0.0, 0.33, f);
  float ca = sale(0.36, 0.46, f); luz(o, arcoiris(uT*0.4 + length(uv - bo)*2.0), chispas(uv - bo, 46.0, -1.7, 0.6)*cre*ca*1.8); luz(o, vec3(1.2), glow(l, 0.0025)*en*cre*ca*0.8); // apunta
  if(g > 0.002){ float w = g*smoothstep(-0.02, 0.16, a), x = l/max(w, 0.001) + (ruido(vec2(a*16.0 - uT*17.0, 2.0)) - 0.5)*0.12, fl = fbm(vec2(a*5.0 - uT*8.0, l*18.0));
    pon(o, arcoiris(x*0.42 + 0.33)*(0.6 + 0.6*fl), sale(0.88, 1.0, abs(x))*en); luz(o, vec3(1.35), exp(-x*x*45.0)*en*1.1 + sale(0.0, 0.07, abs(abs(x) - 0.93))*en*0.5);
    for(int i=0;i<3;i++){ float z = sin(a*17.0 - uT*13.0 + float(i)*2.09), dl = l - z*g*1.3; luz(o, arcoiris(float(i)*0.33 + a*0.5)*1.2, glow(dl, 0.006)*en*ab*(0.45 + 0.55*cos(a*17.0 - uT*13.0 + float(i)*2.09))); } // listones que lo envuelven
    luz(o, arcoiris(x*0.2 + a), motas(vec2(a, l), 17.0, vec2(-7.0, 0.0), 0.45, 0.15)*sale(g, g*2.6, abs(l))*en*1.3);
    float cho = smoothstep(0.42, 0.52, f)*sale(0.86, 0.98, f), an = atan(p.y, p.x); luz(o, vec3(1.3), glow(d, 0.05)*cho*1.1); luz(o, arcoiris(an/6.2831*2.0 + uT*0.5)*1.2, pow(ruido(p/max(d, 0.001)*6.0 + uT*3.0), 3.0)*3.0*sale(0.05, 0.42, d)*cho);
    for(int i=0;i<7;i++){ float fi = float(i); vec4 h = dado(vec2(fi, 131.0)); float k = fract(uT*0.9 + h.x), z = fi*0.9 + h.y; vec2 c = vec2(cos(z), sin(z))*k*0.42; vec4 b = orbe(p - c, 0.04*(1.0-k)*(0.6 + h.z) + 0.001); pon(o, b.rgb, b.a*cho*(1.0-k)); } }
  vec4 b = orbe(uv - bo, 0.12*max(cre, 0.02)*(1.0 + 0.08*sin(uT*30.0)*ab)); pon(o, b.rgb*(1.0 + 0.4*ab), b.a*fin*step(0.01, cre)); luz(o, vec3(1.0), brillito(uv - bo - vec2(-0.03, 0.04), 0.16)*cre*fin);
}`
  ];

  // --- El guion, igual para todos: carga, ataque y remate ---
  const GUION = `
void main(){
  vec2 uv = vUv; vec4 o = vec4(0.0); float f = clamp(uF, 0.0, 1.0), s = uA.x < uB.x ? 1.0 : -1.0;
  if(uModo < 0.5){ // la arena se apaga y la energía se junta en quien ataca
    vec2 p = uv - uA; float d = length(p), e = smoothstep(0.0, 0.25, f), su = suelo(p, 0.26), an = atan((p.y + 0.2)*3.2, p.x);
    pon(o, vec3(0.02,0.0,0.07), 0.8*e*smoothstep(0.06, 0.42, d));
    luz(o, uC2, (lineas(p, 90.0, 0.42)*0.35 + chispas(p, 52.0, -1.5, 0.65)*1.5 + chispas(gira(1.0)*p, 30.0, -1.0, 0.75))*f);
    luz(o, uC1*1.3, (glow(su - 1.0, 0.035) + glow(su - 0.72, 0.02) + sale(0.1, 0.13, abs(su - 0.86))*step(0.5, fract(an*2.546 + uT*0.5))*0.6 + glow(su, 0.5)*0.35)*e); // círculo en el piso
    for(int i=0;i<3;i++){ float k = fract(uT*1.2 + float(i)/3.0); luz(o, uC1*1.2, onda(p, (1.0-k)*0.48, 0.008)*k*f); }
    float n = remolino(vec2(p.x*7.0, p.y*3.6), -uT*1.7), au = 1.0 - abs(p.x)/(0.15 + 0.05*f) + (n - 0.5)*1.5 - max(p.y, 0.0)*1.7 - smoothstep(-0.12, -0.24, p.y)*2.0; // aura
    luz(o, mix(uC1, uC2, smoothstep(0.2, 0.9, au)), smoothstep(0.05, 0.9, au)*smoothstep(0.05, 0.16, d)*f*0.95);
    luz(o, uC2, motas(uv, 15.0, vec2(0.0, -2.2), 0.4, 0.14)*sale(0.08, 0.26, abs(p.x))*f*1.4);
    vec2 q = p - vec2(0.0, 0.23); luz(o, uC1, glow(length(q), 0.11*f)*0.8*f); vec4 b = orbe(q, 0.012 + 0.075*f*(1.0 + 0.06*sin(uT*25.0))); pon(o, b.rgb, b.a*smoothstep(0.0, 0.2, f));
  } else if(uModo < 1.5){ // viaja hasta el rival y revienta
    float vi = smoothstep(0.06, 0.5, f); vec2 dir = uB - uA; float D2 = max(dot(dir, dir), 0.0001), k = (f - 0.49)/0.51;
    pon(o, vec3(0.02,0.0,0.07), 0.62*smoothstep(0.0, 0.12, f)*sale(0.72, 1.0, f));
    if(f < 0.54 && D2 > 0.001){
      vec2 c = uA + dir*vi + vec2(0.0, sin(vi*PI)*0.13); float va = smoothstep(0.02, 0.1, f)*sale(0.49, 0.54, f);
#if TIPO == 2
      float lle = smoothstep(0.08, 0.26, f)*va; vec2 fi_ = uA + dir*min(1.0, vi*1.8 + 0.1); for(int i=0;i<3;i++){ float m = rayo(uv, uA, fi_, i == 0 ? 0.16 : 0.34, i == 0 ? 0.0085 : 0.0035, float(i)*3.0 + 1.0); luz(o, electro(min(m, 1.6)), min(m, 1.2)*lle*(i == 0 ? 1.0 : 0.85)); }
      vec4 g = orbe(uv - uA, 0.075); luz(o, g.rgb, g.a*va); g = orbe(uv - fi_, 0.06); luz(o, g.rgb, g.a*lle);
#else
      float w = 0.112, kk = clamp(dot(uv - uA, dir)/D2, max(0.0, vi - 0.62), vi); vec2 cu = uA + dir*kk + vec2(0.0, sin(kk*PI)*0.13), ta = normalize(dir + vec2(0.0, cos(kk*PI)*PI*0.13)); float at = (vi - kk)/0.62, la = dot(uv - cu, vec2(-ta.y, ta.x))/w; vec2 r_ = uv - uA; // la cola
      if(abs(la) < 1.5 && dot(r_, dir) > 0.0 && dot(uv - c, ta) < 0.02){ vec4 z = estela(vec2(at, la), w); pon(o, z.rgb, z.a*va*smoothstep(0.0, 0.05, dot(r_, dir)/D2)); }
      luz(o, uC1, glow(length(uv - c), 0.12)*0.65*va); vec4 b = orbe(uv - c, 0.108); pon(o, b.rgb, b.a*va);
#endif
      luz(o, uC2, chispas(uv - uA, 40.0, 1.9, 0.35)*sale(0.1, 0.35, f)*1.3);
    }
    if(k > 0.0){ vec2 p = uv - uB; estalla(o, p, k); luz(o, uC2, (onda(p, k*0.55, 0.013) + chispas(p, 42.0, 1.7, 0.6)*1.5)*(1.0-k)); luz(o, uC1*1.2, glow(suelo(p, 0.06 + 0.5*k) - 1.0, 0.09)*(1.0-k)); luz(o, vec3(1.2), glow(length(p), 0.09)*exp(-k*18.0)*1.3); }
  } else { // el remate: exagerado a propósito
    float fin = sale(0.84, 1.0, f); vec2 p = uv - uB; float d = length(p), k = clamp((f - 0.52)/0.48, 0.0, 1.0);
    pon(o, mix(vec3(0.015,0.0,0.05), uC1*0.13, 1.0 - uv.y), 0.88*smoothstep(0.0, 0.12, f)*fin);
    luz(o, uC2, lineas(p, 110.0, 0.4)*0.4*(sale(0.0, 0.5, abs(f - 0.55)*2.4))*fin);
    remate(o, uv, p, d, f, s, fin);
    if(k > 0.0){ luz(o, uC2, (onda(p, k*1.05, 0.016) + onda(p, k*0.7, 0.008)*0.7)*pow(1.0-k, 1.5)); luz(o, uC1*1.2, glow(suelo(p, 0.1 + 1.3*k) - 1.0, 0.07)*(1.0-k)); luz(o, vec3(1.0), glow(d, 0.2)*exp(-k*18.0)*1.1 + exp(-k*34.0)*0.3); }
  }
  gl_FragColor = vec4(max(o.rgb, 0.0), min(o.a, 1.0)); // premultiplicado, con luz de más
}`;

  // --- La evolución: 3 el capullo que lo envuelve, 4 el estallido y la corona que le queda detrás ---
  const GALA = `
uniform sampler2D uM; // la silueta del Mono
float cuerpo(vec2 p){ return length(p/vec2(0.2, 0.25)); } // 1 es la orilla del Mono, para no taparlo
#if TIPO == 0
void capullo(inout vec4 o, vec2 p, float f, float c){ float n = remolino(vec2(p.x*7.0, p.y*4.5), -uT*2.0), e = cuerpo(p*vec2(0.86, 0.84)), t = f*1.25 - abs(e - 1.0)*2.0 + (n - 0.5)*1.7 + c*1.6*sale(0.9, 1.25, e); pon(o, brasa(t), smoothstep(0.08, 0.45, t)); }
void corona(inout vec4 o, vec2 p, float k, float ap, float h){ // alas de fénix
  vec2 q = vec2(abs(p.x), p.y + 0.02); float al = 0.13*sin(uT*3.2); for(int i=0;i<7;i++){ float fi = float(i), an = -0.35 + fi*0.24 + al*(0.4 + fi*0.12), L = (0.36 + 0.13*sin(fi*0.55))*ap; vec2 g = gira(an)*(q - vec2(0.09, 0.0)); float u = g.x/max(L, 0.01), w = 0.055*sin(clamp(u, 0.0, 1.0)*2.7 + 0.25); float n = remolino(vec2(u*4.0 - uT*2.6, g.y*22.0 + fi*3.0), 0.0), t = (1.15 - u*0.75) - abs(g.y)/max(w, 0.004)*0.75 + (n - 0.5)*1.1; t *= smoothstep(-0.05, 0.1, u)*step(u, 1.25); pon(o, brasa(t*0.95), smoothstep(0.1, 0.4, t)*ap*h); }
  luz(o, uC2, motas(p, 14.0, vec2(0.0, -2.0), 0.35, 0.13)*ap*1.4); }
#elif TIPO == 1
void capullo(inout vec4 o, vec2 p, float f, float c){ float e = cuerpo(p*vec2(0.78, 0.82)) + (ruido(p*7.0 + uT*1.6) - 0.5)*0.12, m = sale(0.98, 1.0, e), z = sqrt(max(0.0, 1.0 - e*e)); vec3 k = mix(uC1, uC2, pow(1.0 - z, 2.0)) + uC2*causticas(p*9.0)*0.7; pon(o, k, m*smoothstep(0.1, 0.5, f)*(0.2 + 0.65*pow(1.0 - z, 2.0) + c*0.8)); luz(o, vec3(1.2), sale(0.03, 0.09, length((p - vec2(-0.1, 0.15))*vec2(1.0, 1.7)))*m*f*0.9);
  float an = atan(p.y, p.x); luz(o, uC2, glow(e - 1.04 - 0.05*sin(an*5.0 + uT*6.0), 0.03)*f); }
void aro(inout vec4 o, vec2 p, float ap, float lado, float h){ vec2 g = gira(-0.2)*p; g.y *= 3.1; float d = length(g), an = atan(g.y, g.x), w = 0.055 + 0.02*sin(an*4.0 + uT*4.0), x = (d - 0.44*ap)/w; float v = pow(1.0 - abs(ruido(vec2(an*5.0 - uT*4.0, x*1.5))*2.0 - 1.0), 3.0), es = fbm(vec2(an*9.0 - uT*5.0, x*2.0)); float m = sale(0.85, 1.0, abs(x))*smoothstep(-0.01, 0.01, g.y*lado)*h*ap; pon(o, mix(uC1*0.8, uC2, v*0.8 + 0.2*x) + vec3(0.8)*smoothstep(0.5, 0.65, es + abs(x)*0.18), m*0.95); }
void corona(inout vec4 o, vec2 p, float k, float ap, float h){ aro(o, p, ap, 1.0, h); aro(o, p, ap, -1.0, 1.0); // cinta de agua que le da la vuelta
  for(int i=0;i<7;i++){ vec4 a = dado(vec2(float(i), 141.0)); float y = fract(a.y + uT*0.22); vec2 c = vec2((a.x - 0.5)*0.95, y*0.9 - 0.42); vec4 b = orbe(p - c, 0.022 + 0.02*a.z); pon(o, b.rgb, b.a*ap*sin(y*PI)); } }
#elif TIPO == 2
void capullo(inout vec4 o, vec2 p, float f, float c){ float m = 0.0; for(int i=0;i<6;i++){ float fi = float(i), q = floor(uT*(7.0 + 9.0*f)); vec4 a = dado(vec2(fi, q)); float z = fi*1.047 + a.x*1.2; vec2 A = vec2(cos(z), sin(z))*vec2(0.25, 0.3), B = vec2(cos(z + 1.3 + a.y), sin(z + 1.3 + a.y))*vec2(0.25, 0.3); m += rayo(p, A, B, 0.2, 0.0045, fi)*step(fi*0.13, f); } luz(o, electro(min(m, 1.5)), min(m, 1.2)); float e = cuerpo(p*vec2(0.8, 0.82)); luz(o, uC1, glow(e - 1.0, 0.13)*f*0.55); luz(o, uC2*1.4, sale(0.5, 1.15, e)*c*1.2); }
void corona(inout vec4 o, vec2 p, float k, float ap, float h){ vec2 q = vec2(abs(p.x), p.y); float m = 0.0; for(int i=0;i<5;i++){ float fi = float(i), an = -0.15 + fi*0.33; m += rayo(q, vec2(0.1, 0.0), vec2(0.1, 0.0) + vec2(cos(an), sin(an))*(0.34 + 0.05*sin(fi*2.0 + uT*4.0))*ap, 0.13, 0.0055, fi + 2.0); } luz(o, electro(min(m, 1.6)), min(m, 1.3)*ap*h); // alas de rayo
  vec2 g = p - vec2(0.0, 0.33); g.y *= 3.4; float hn = (ruido(g*24.0 + uT*9.0) - 0.5)*0.03; luz(o, uC2*1.2, glow(length(g) - 0.13 + hn, 0.012)*ap*1.3); luz(o, uC2, chispas(p, 38.0, 0.8, 0.55)*ap*h); } // y su aureola
#elif TIPO == 3
void capullo(inout vec4 o, vec2 p, float f, float c){ vec2 q = abs(p)*vec2(1.0, 0.86); float e = max(q.x*1.05 + q.y*0.42, q.y*0.98)/0.27, m = sale(0.98, 1.0, e)*step(p.y, -0.34 + f*0.85 + (ruido(vec2(p.x*22.0, 3.0)) - 0.5)*0.12); vec3 v = celdas(p*8.0 + 3.0); vec3 k = mix(uC1*0.8, uC2, v.z) + vec3(0.6)*sale(0.0, 0.07, v.y); pon(o, k, m*(0.22 + 0.3*v.z + 0.6*sale(0.0, 0.06, v.y) + c*0.7)); luz(o, uC2, glow(e - 1.0, 0.05)*f*0.8*step(p.y, -0.3 + f*0.85)); }
void corona(inout vec4 o, vec2 p, float k, float ap, float h){ for(int j=0;j<2;j++) for(int i=0;i<9;i++){ float fi = float(i) - 4.0, fj = float(j); vec4 a = dado(vec2(fi + 20.0, 151.0 + fj)); float an = (fi + 0.5*fj)*0.36, L = (0.47 - 0.1*fj - abs(fi)*0.012 + a.x*0.05)*ap; vec4 b = pico(p, vec2(sin(an), cos(an))*0.05, an, L, 0.034, fi*2.0 + fj); pon(o, b.rgb*(0.7 + 0.35*fj), b.a*h*ap*0.96); luz(o, vec3(1.0), brillito(p - vec2(sin(an), cos(an))*(0.04 + L*0.95), 0.05)*pow(max(0.0, sin(uT*2.6 + fi*2.0 + fj)), 6.0)*ap); } // abanico de cristales
  luz(o, vec3(1.0), motas(p, 13.0, vec2(0.7, 1.4), 0.4, 0.13)*ap); }
#elif TIPO == 4
void capullo(inout vec4 o, vec2 p, float f, float c){ vec2 b = p + vec2(0.0, 0.31); for(int i=0;i<7;i++){ float fi = float(i), l = (i == i/2*2 ? 1.0 : -1.0)*(3.0 - floor(fi*0.5)), ab = mix(0.62, 0.13, smoothstep(0.15, 0.95, f)), an = 1.5708 + l*ab; vec4 z = hoja(gira(an)*b*vec2(1.0, 1.0)/(0.66*smoothstep(0.0, 0.4, f) + 0.001)); pon(o, z.rgb*(0.7 + 0.09*fi), z.a*(0.55 + 0.4*max(c, abs(l)/3.0))); } luz(o, uC2, glow(cuerpo(p) - 1.1, 0.25)*f*0.35); }
void corona(inout vec4 o, vec2 p, float k, float ap, float h){ float R = 0.3*ap*(1.0 + 0.03*sin(uT*2.5)) + 0.002; vec4 b = orbe(p, R); pon(o, b.rgb*0.95, b.a*h*ap); // la flor se abre detrás de él
  for(int i=0;i<10;i++){ vec4 a = dado(vec2(float(i), 161.0)); float y = fract(a.y + uT*0.17); vec2 c = vec2((a.x - 0.5)*1.1 + 0.06*sin(uT*2.0 + a.z*6.0), 0.5 - y); vec4 z = hoja(gira(a.w*6.0 + uT*1.6*(a.z - 0.5))*(p - c)/0.075 + vec2(0.5, 0.0)); pon(o, mix(z.rgb, vec3(1.0, 0.55, 0.75), 0.6*step(0.5, a.w)), z.a*ap*sin(y*PI)); } luz(o, uC2, motas(p, 12.0, vec2(0.3, -0.8), 0.4, 0.13)*ap); }
#elif TIPO == 5
void capullo(inout vec4 o, vec2 p, float f, float c){ float e = cuerpo(p*vec2(0.82, 0.8)), n = remolino(vec2(p.x*6.0, p.y*6.0), uT*0.8), t = 1.0 - abs(e - 0.95)*1.7 + (n - 0.5)*1.3 + c*1.6*sale(0.9, 1.1, e); t *= smoothstep(0.0, 0.4, f); pon(o, mix(uC2*1.1, vec3(0.03,0.0,0.06), smoothstep(0.2, 0.5, t)), smoothstep(0.05, 0.3, t)); float gr = abs(ruido(p*13.0 + 4.0) - 0.5) + abs(ruido(p*5.0) - 0.5)*0.3; luz(o, uC2*1.8 + 0.3, sale(0.0, 0.09, gr)*sale(0.85, 1.05, e)*c*1.6); } // huevo negro que se cuartea
void corona(inout vec4 o, vec2 p, float k, float ap, float h){ float d = length(p), R = 0.33*ap; vec2 u = p/max(d, 0.001); vec2 q = vec2(abs(p.x), p.y); for(int i=0;i<4;i++){ float fi = float(i); vec2 g = gira(0.05 + fi*0.32 + 0.1*sin(uT*2.4))*(q - vec2(0.12, -0.02)); float x = g.x/(0.4*ap + 0.001), n = remolino(vec2(x*3.5 - uT*1.3, g.y*11.0 + fi), 0.0), t = sin(clamp(x, 0.0, 1.0)*PI)*1.1 - abs(g.y)/0.06 + (n - 0.5)*1.3; pon(o, mix(uC2, vec3(0.05,0.0,0.09), smoothstep(0.1, 0.4, t)), smoothstep(0.02, 0.2, t)*ap*h*step(0.0, x)); } // alas de humo
  pon(o, vec3(0.03,0.0,0.05), sale(R - 0.01, R, d)*h*0.9*ap); luz(o, uC2*1.3, (glow(d - R, 0.014) + pow(ruido(u*6.0 + uT*0.35), 3.0)*1.8*sale(R, R + 0.2, d)*step(R, d))*ap*h); luz(o, vec3(1.2,1.0,1.3), brillito(p - vec2(0.7071, 0.7071)*R, 0.2)*ap); } // eclipse
#elif TIPO == 6
float hh = 1.0;
void anillo(inout vec4 o, vec2 p, float an, float R, float ap, float lado, float h){ vec2 g = gira(an)*p; g.y *= 3.6; float d = length(g), a = atan(g.y, g.x); float m = smoothstep(-0.01, 0.01, g.y*lado)*h*ap; luz(o, mix(uC1, uC2, 0.5 + 0.5*sin(a*2.0 + uT))*1.2, (glow(d - R, 0.012) + 0.45*glow(d - R*0.9, 0.007))*m); luz(o, vec3(1.3), brillito(vec2(g.x, g.y/3.6) - vec2(cos(uT*2.2 + an*5.0), sin(uT*2.2 + an*5.0)/3.6)*R, 0.09)*m); }
void capullo(inout vec4 o, vec2 p, float f, float c){ hh = 1.0 - smoothstep(0.3, 0.8, texture2D(uM, vUv).a); float e = cuerpo(p*vec2(0.8, 0.8)); luz(o, nebula(p*3.0 + 1.0)*1.5, sale(0.55, 1.35, e)*f*0.8); for(int i=0;i<3;i++){ float z = float(i)*1.05 + uT*0.5*(1.0 + f); anillo(o, p, z, 0.36 - 0.06*f, smoothstep(0.1*float(i), 0.3 + 0.1*float(i), f), 1.0, hh); anillo(o, p, z, 0.36 - 0.06*f, smoothstep(0.1*float(i), 0.3 + 0.1*float(i), f), -1.0, 1.0); } luz(o, vec3(1.3,1.15,1.35), glow(e, 0.6)*c*1.6); }
void corona(inout vec4 o, vec2 p, float k, float ap, float h){ float d = length(p); luz(o, nebula(p*1.6 + 2.0)*0.9, sale(0.2, 0.62, d)*ap*h); vec4 b = orbe(gira(0.3)*p*vec2(1.0, 1.35), 0.27*ap + 0.002); luz(o, b.rgb, b.a*0.6*h*ap*smoothstep(0.12, 0.25, d)); anillo(o, p, 0.25, 0.46, ap, 1.0, h); anillo(o, p, 0.25, 0.46, ap, -1.0, 1.0); luz(o, vec3(1.0), (motas(p, 12.0, vec2(0.0), 0.4, 0.09) + motas(p, 23.0, vec2(0.0), 0.3, 0.1))*ap*h); // galaxia y anillo de planeta
  for(int i=0;i<5;i++){ vec4 a = dado(vec2(float(i), 171.0)); luz(o, uC2*1.2, brillito(p - vec2(a.x - 0.5, a.y - 0.4)*0.95, 0.12)*pow(max(0.0, sin(uT*1.8 + a.z*6.3)), 3.0)*ap*h); } }
#else
void capullo(inout vec4 o, vec2 p, float f, float c){ float R = 0.35*smoothstep(0.0, 0.45, f) + 0.002; vec4 b = orbe(p, R); float d = length(p)/R; pon(o, b.rgb, b.a*sale(0.98, 1.1, d)*(0.2 + 0.4*smoothstep(0.5, 0.95, d) + c*0.75)); luz(o, arcoiris(atan(p.y, p.x)/6.2831 + uT*0.4), glow(d - 1.0, 0.07)*f*0.8); }
void corona(inout vec4 o, vec2 p, float k, float ap, float h){ float d = length(p); vec2 u = gira(uT*0.25)*p/max(d, 0.001); float a = atan(u.y, u.x), ra = pow(0.5 + 0.5*cos(a*12.0), 5.0) + 0.5*pow(0.5 + 0.5*cos(a*12.0 + PI), 12.0); luz(o, arcoiris(a/6.2831*2.0 + d*1.2 - uT*0.3)*1.05, ra*sale(0.12, 0.6*ap, d)*h*ap*1.1); // sol de prisma
  for(int i=0;i<6;i++){ float z = float(i)*1.047 + uT*0.9, de = sin(z); vec2 c = vec2(cos(z)*0.4, de*0.13 + 0.02)*ap; vec4 b = orbe(p - c, 0.042*(1.0 - de*0.25)); pon(o, b.rgb*(0.85 - 0.2*de), b.a*ap*(de > 0.0 ? h : 1.0)); } } // gemas que orbitan
#endif
void main(){
  vec2 p = vUv - uB; float f = clamp(uF, 0.0, 1.0), d = length(p), su = suelo(p - vec2(0.0, -0.04), 0.3), h = 1.0 - smoothstep(0.3, 0.8, texture2D(uM, vUv).a); vec4 o = vec4(0.0);
  if(uModo < 3.5){
    float e = smoothstep(0.0, 0.18, f), c = smoothstep(0.8, 0.97, f), an = atan((p.y + 0.24)*3.2, p.x);
    pon(o, mix(vec3(0.02,0.0,0.06), uC1*0.2, 0.6*sale(0.0, 0.75, d)), 0.86*e*mix(0.35, 1.0, h));
    float co = sale(0.1, 0.32 + 0.05*f, abs(p.x))*smoothstep(-0.3, -0.18, p.y); luz(o, mix(uC1, uC2, 0.4), co*(0.35 + 0.65*fbm(vec2(p.x*16.0, p.y*2.5 - uT*2.8)))*f*0.55*mix(0.3, 1.0, h)); // columna de luz
    luz(o, uC1*1.3, (glow(su - 1.0, 0.03) + glow(su - 1.28, 0.02) + sale(0.08, 0.11, abs(su - 1.14))*step(0.45, fract(an*2.546 + uT*(0.4 + f)))*0.7 + sale(0.03, 0.05, abs(su - 0.86))*step(0.6, fract(an*3.82 - uT*(0.5 + f)))*0.7)*e);
    luz(o, uC2, (chispas(p, 54.0, -0.8 - 1.1*f, 0.75)*1.5 + lineas(p, 100.0, 0.45)*0.4*f)*e*h);
    float R = 0.42 - 0.12*c, gi = uT*0.7 + f*f*9.0; // esferas de su elemento que giran cada vez más rápido
    for(int i=0;i<5;i++){ float z = gi + float(i)*1.2566, de = sin(z); if(de > 0.0){ vec4 b = orbe(p - vec2(cos(z)*R, de*0.12 + 0.03), 0.036); pon(o, b.rgb*0.75, b.a*h*smoothstep(0.08*float(i), 0.08*float(i) + 0.15, f)); } }
    capullo(o, p, f, c);
    for(int i=0;i<5;i++){ float z = gi + float(i)*1.2566, de = sin(z); if(de <= 0.0){ vec4 b = orbe(p - vec2(cos(z)*R, de*0.12 + 0.03), 0.046); pon(o, b.rgb, b.a*smoothstep(0.08*float(i), 0.08*float(i) + 0.15, f)); } }
    for(int i=0;i<2;i++){ float k = fract(uT*(0.6 + 0.6*f) + float(i)*0.5); luz(o, uC2, onda(p, (1.0-k)*0.62, 0.007)*k*f*h); }
    luz(o, vec3(1.2), glow(d, 0.2)*smoothstep(0.93, 1.0, f)*1.3);
  } else {
    float ap = smoothstep(0.02, 0.16, f), va = sale(0.72, 1.0, f), k = min(f*4.2, 1.0); ap *= 1.0 + 0.18*sin(ap*PI);
    pon(o, mix(vec3(0.02,0.0,0.06), uC1*0.28, sale(0.0, 0.8, d)), 0.8*va*mix(0.0, 1.0, h));
    vec4 z = vec4(0.0); corona(z, p, f, ap, h); o = z*va + o*(1.0 - z.a*va);
    luz(o, uC1*1.2, glow(su - 1.0, 0.04)*va*0.8);
    if(k < 1.0){ vec4 y = vec4(0.0); estalla(y, p/1.7, k); float q = 1.0 - k; y *= mix(1.0, h, 0.6); o = y + o*(1.0 - y.a);
      luz(o, uC2, (onda(p, k*0.95, 0.018) + onda(p, k*0.65, 0.01)*0.8)*q); luz(o, uC1*1.3, onda(p, k*0.42, 0.012)*q + glow(suelo(p, 0.1 + 1.1*k) - 1.0, 0.07)*q);
      luz(o, uC2, (chispas(p, 60.0, 1.3, 0.85) + chispas(gira(0.5)*p, 34.0, 0.9, 0.95))*q*1.7); luz(o, vec3(1.2), glow(d, 0.28)*exp(-k*9.0)*1.4 + exp(-k*20.0)*0.4); }
  }
  gl_FragColor = vec4(max(o.rgb, 0.0), clamp(o.a, 0.0, 1.0));
}`;

  // --- Resplandor y onda de choque ---
  const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const SACA = 'precision highp float; varying vec2 vUv; uniform sampler2D uX; uniform vec2 uP; void main(){ vec3 c = vec3(0.0); for(int i=0;i<4;i++){ vec2 e = vec2(i < 2 ? -1.0 : 1.0, i == i/2*2 ? -1.0 : 1.0); c += min(texture2D(uX, vUv + e*uP).rgb, 4.0); } c *= 0.25; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c*smoothstep(0.75, 1.7, l), 1.0); }';
  const BORRA = 'precision highp float; varying vec2 vUv; uniform sampler2D uX; uniform vec2 uP; void main(){ vec3 c = texture2D(uX, vUv).rgb*0.227; c += (texture2D(uX, vUv + uP*1.385).rgb + texture2D(uX, vUv - uP*1.385).rgb)*0.316; c += (texture2D(uX, vUv + uP*3.231).rgb + texture2D(uX, vUv - uP*3.231).rgb)*0.0703; gl_FragColor = vec4(c, 1.0); }';
  const JUNTA = `precision highp float; varying vec2 vUv; uniform sampler2D uX, uL1, uL2; uniform vec2 uB; uniform float uRadio, uGolpe, uHalo;
void main(){ vec2 p = vUv - uB; float d = length(p), an = exp(-pow((d - uRadio)*11.0, 2.0))*uGolpe; vec2 e = p/max(d, 0.001)*an*0.035; // el aire se dobla y los colores se separan
  vec4 g = texture2D(uX, vUv - e); vec3 c = vec3(texture2D(uX, vUv - e*1.25).r, g.g, texture2D(uX, vUv - e*0.75).b);
  vec3 h = (texture2D(uL1, vUv - e).rgb*0.3 + texture2D(uL2, vUv - e).rgb*0.34)*uHalo; c += h; float a = g.a + (1.0 - g.a)*min(1.0, max(h.r, max(h.g, h.b)))*0.85;
  float m = max(c.r, max(c.g, c.b)), b = m < 0.6 ? m : 0.6 + 0.4*(1.0 - exp(-(m - 0.6)/0.7)); c *= min(1.0, b*1.08)/max(m, 0.001); c = mix(c, vec3(b), smoothstep(1.4, 3.6, m)*0.85); // se comprime sin perder el color; solo lo más fuerte se va a blanco
  a = min(1.0, a); gl_FragColor = vec4(min(c, vec3(1.0)), a); }`;

  let capa = null, molde, camFx, u, plano, escenaFx, hojas, pasos, rt, lado = 0, nivel = 0, prendida = false;
  const programas = [];
  const material = (fragmentShader, uniforms, defines) => new THREE.ShaderMaterial({ uniforms, ...(defines && { defines }), vertexShader: VERT, fragmentShader, blending: THREE.NoBlending, depthTest: false, depthWrite: false });
  // nivel 0 todo · 1 y 2 con menos puntos · 3 además sin resplandor
  const ESCALA = [1, 0.75, 0.55, 0.45];
  function medir() {
    lado = Math.round(Math.min(720, Math.max(384, ($('lcd').clientWidth || 360) * devicePixelRatio)) * ESCALA[nivel]);
    capa.setSize(lado, lado, false); hojas?.forEach(h => h.dispose());
    const op = { type: rt, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false };
    hojas = [1, 4, 4, 10, 10].map(k => new THREE.WebGLRenderTarget(Math.ceil(lado / k), Math.ceil(lado / k), op));
  }
  function preparar() {
    capa = new THREE.WebGLRenderer({ alpha: true, antialias: false, depth: false }); capa.setPixelRatio(1); capa.outputColorSpace = THREE.LinearSRGBColorSpace;
    capa.domElement.id = 'magia'; capa.domElement.hidden = true; caja.append(capa.domElement);
    rt = capa.capabilities.isWebGL2 && (capa.extensions.has('EXT_color_buffer_float') || capa.extensions.has('EXT_color_buffer_half_float')) ? THREE.HalfFloatType : THREE.UnsignedByteType;
    let x = 77777; const d = new Uint8Array(256 * 256 * 4).map(() => (x = Math.imul(x ^ x >>> 15, 2246822519) + 1013904223 | 0, x >>> 24));
    const tr = new THREE.DataTexture(d, 256, 256); tr.wrapS = tr.wrapT = THREE.RepeatWrapping; tr.minFilter = tr.magFilter = THREE.LinearFilter; tr.needsUpdate = true;
    const V = n => ({ value: n });
    molde = Object.assign(document.createElement('canvas'), { width: 256, height: 256 }).getContext('2d'); const tm = new THREE.CanvasTexture(molde.canvas); tm.generateMipmaps = false; tm.minFilter = THREE.LinearFilter;
    u = { uM: V(tm), uR: V(tr), uModo: V(0), uF: V(0), uT: V(0), uA: V(new THREE.Vector2()), uB: V(new THREE.Vector2()), uC1: V(new THREE.Vector3()), uC2: V(new THREE.Vector3()) };
    const P = () => ({ uX: V(null), uP: V(new THREE.Vector2()) });
    pasos = { saca: material(SACA, P()), borra: material(BORRA, P()), junta: material(JUNTA, { uX: V(null), uL1: V(null), uL2: V(null), uB: u.uB, uRadio: V(0), uGolpe: V(0), uHalo: V(1) }) };
    escenaFx = new THREE.Scene(); plano = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), pasos.saca); plano.frustumCulled = false; escenaFx.add(plano);
    camFx = new THREE.Camera(); medir();
  }
  const programa = (n, gala) => programas[n + (gala ? 8 : 0)] ??= material(COMUN + ELEM[n] + (gala ? GALA : GUION), u, { TIPO: n });
  const pasa = (mat, a) => { plano.material = mat; capa.setRenderTarget(a); capa.render(escenaFx, camFx); };
  // deja listos los shaders al empezar la pelea, para que no se trabe a la hora buena
  const calentar = (...els) => compilar(els.map(e => [e.n])), calentarGala = el => compilar([[el.n, true]]);
  function compilar(lista) {
    try { if (!capa) preparar(); for (const m of [...lista.map(x => programa(...x)), ...Object.values(pasos)]) { plano.material = m; capa.compile(escenaFx, camFx); } } catch { /* sin gráficos: la pelea sigue sin poderes */ }
  }
  const punto = new THREE.Vector3();
  const enPantalla = (v, p) => { camara.updateMatrixWorld(); punto.set(p.x, p.y + 0.8, p.z).project(camara); return v.set(punto.x * 0.5 * mx_ + 0.5, punto.y * 0.5 * my_ + 0.5); };
  const rgb = (v, hex) => v.set(...[1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255));

  // si el teléfono no alcanza, baja la calidad solito
  let ultimo = 0, lentos = 0, vistos = 0;
  function vigilar() {
    const ya = performance.now(), dt = ya - ultimo; ultimo = ya;
    if (dt > 250) { lentos = vistos = 0; return; } // apenas empezó
    vistos++; if (dt > 30) lentos++;
    if (vistos >= 24) { if (lentos > 11 && nivel < 3) { nivel++; medir(); } lentos = vistos = 0; }
  }
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  let mx_ = 1, my_ = 1; const marco = (x = 1, y = 1) => { mx_ = x; my_ = y; }; // en la película el lienzo es más grande que la pantalla y la cámara se sacude sola
  function sacudir(modo, f) { // la cámara se acerca y pega el brinco
    const k = f - ({ 2: 0.53, 4: 0 }[modo] ?? 0.5), z = modo === 1 ? 0.45 : 1, g = modo && modo !== 3 && k > 0 ? Math.exp(-k * ({ 2: 9, 4: 22 }[modo] ?? 11)) * z : 0;
    if (quieto.matches || mx_ + my_ < 2) return g;
    const cerca = 1 + (modo === 2 && k <= 0 || modo === 3 ? f * 0.07 : 0) + g * 0.09, m = g * 2.6; // nunca más de lo que da el acercamiento, para no enseñar la orilla
    caja.style.transform = `translate(${(Math.sin(t * 71) * m).toFixed(2)}%,${(Math.cos(t * 83) * m).toFixed(2)}%) scale(${cerca.toFixed(4)})`;
    return g;
  }

  // modo: 0 carga, 1 ataque, 2 remate, 3 capullo y 4 corona de la evolución. de / a: posiciones en la arena
  function cuadro(el, modo, f, de, a) {
    if (!capa) try { preparar(); } catch { capa = null; return; }
    vigilar();
    u.uModo.value = modo; u.uF.value = f; u.uT.value = t % 100;
    enPantalla(u.uA.value, de); enPantalla(u.uB.value, a);
    rgb(u.uC1.value, el.colores[0]); rgb(u.uC2.value, el.colores[1]);
    const { saca, borra, junta } = pasos, halo = nivel < 3, [h0, h1, h2, h3, h4] = hojas;
    pasa(programa(el.n, modo > 2), h0);
    if (halo) {
      const filtra = (m, de_, a_, x, y) => { m.uniforms.uX.value = de_.texture; m.uniforms.uP.value.set(x / de_.width, y / de_.height); pasa(m, a_); };
      filtra(saca, h0, h1, 1, 1); filtra(borra, h1, h2, 1, 0); filtra(borra, h2, h1, 0, 1);
      filtra(borra, h1, h3, 1.2, 0); filtra(borra, h3, h4, 0, 1.2); filtra(borra, h4, h3, 1.4, 0); filtra(borra, h3, h4, 0, 1.4);
    }
    const j = junta.uniforms, k = modo === 4 ? f : Math.max(0, f - (modo === 2 ? 0.53 : 0.5));
    j.uX.value = h0.texture; j.uL1.value = h1.texture; j.uL2.value = h4.texture; j.uHalo.value = halo ? 1 : 0;
    j.uRadio.value = k * ({ 2: 2, 4: 4 }[modo] ?? 1.1); j.uGolpe.value = sacudir(modo, f);
    pasa(junta, null);
    capa.domElement.hidden = false; prendida = true; $('lcd').classList.add('hechizo');
  }
  // guarda la silueta de lo que hay en escena (sin el piso), para dibujar detrás de ella
  function recortar() {
    if (!capa) try { preparar(); } catch { capa = null; return; }
    const piso = suelo.visible, sombra_ = sombra.visible; suelo.visible = sombra.visible = false; render.render(escena, camara); suelo.visible = piso; sombra.visible = sombra_;
    molde.clearRect(0, 0, 256, 256); molde.drawImage(render.domElement, 0, 0, 256, 256); u.uM.value.needsUpdate = true;
  }
  function apagar() { if (prendida) { capa.domElement.hidden = true; prendida = false; caja.style.transform = ''; $('lcd').classList.remove('hechizo'); } }
  function grito(texto, el) {
    document.querySelectorAll('.gritazo').forEach(e => e.remove());
    const d = Object.assign(document.createElement('div'), { className: 'gritazo', textContent: texto });
    d.style.setProperty('--c', el.colores[0]); $('lcd').append(d); setTimeout(() => d.remove(), 1700);
  }
  return { ELEMENTOS, marco, elemento, calentar, calentarGala, recortar, cuadro, apagar, grito, get nivel() { return nivel; } };
})();
