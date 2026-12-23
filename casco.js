// Carcasas, botones, volante y pedal esculpidos con shaders: relieve, luz de estudio y reflejos.
// Cada pieza se dibuja UNA vez (al cambiar de Mono o de material) y se queda como imagen, así no cuesta nada al jugar.
// Si el teléfono no puede, se quedan las de CSS.
const Casco = (() => {
  const MATS = { brillante: 0, mate: 1, cromada: 2, clara: 3, negra: 4, huevo: 5 };
  const PIEZAS = { casco: 0, boton: 1, pedal: 2, aro: 3, radios: 4, marcas: 5, domo: 6, domol: 7 };
  const FRAG = `
precision highp float;
varying vec2 vUv;
uniform vec2 uTam, uEsq2, uB[3];   // medidas en px, con 460 de ancho como base
uniform float uEsqX, uMat, uBocina;
uniform vec4 uBisel;               // centro y mitades del marco de la pantalla
uniform vec3 uC, uCd, uCl;
uniform sampler2D uPlaca;
float az(vec2 p){ p = fract(p*vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y)*p.y*17.0); }
float ru(vec2 p){ vec2 i = floor(p), f = p - i; f = f*f*(3.0 - 2.0*f); return mix(mix(az(i), az(i + vec2(1.0,0.0)), f.x), mix(az(i + vec2(0.0,1.0)), az(i + vec2(1.0,1.0)), f.x), f.y); }
float fb(vec2 p){ return ru(p)*0.53 + ru(p*2.03 + 7.0)*0.27 + ru(p*4.1 + 3.0)*0.13 + ru(p*8.3)*0.07; }
float caja(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
float gl(float x, float w){ return exp(-x*x/(w*w)); }
// 0 en la orilla y 1 en el centro, siguiendo las mismas esquinas que el CSS
float borde(vec2 P){ float ry = P.y < uTam.y*0.5 ? uEsq2.x : uEsq2.y; float y = min(P.y, uTam.y - P.y), x = min(P.x, uTam.x - P.x);
  vec2 q = vec2(1.0 - x/uEsqX, 1.0 - y/ry); return 1.0 - (q.x > 0.0 && q.y > 0.0 ? length(q) : max(max(q.x, q.y), 0.0)); }
float domo(float u, float e){ return pow(max(0.0, 1.0 - pow(1.0 - clamp(u, 0.0, 1.0), e)), 1.0/e); }
// la grieta del huevo: qué tan lejos está P de ella
float grieta(vec2 P){ float x = P.x/uTam.x*21.0, k = floor(x), a = az(vec2(k, 3.0)), b = az(vec2(k + 1.0, 3.0)), lado = mod(k, 2.0)*2.0 - 1.0; float y = mix(lado*(5.0 + 12.0*a), -lado*(5.0 + 12.0*b), fract(x)); return P.y - uTam.y*0.5 - y - (ru(P*0.3) - 0.5)*3.0; }
float mancha(vec2 P, float esc){ vec2 q = P/esc; vec2 c = floor(q); float m = 9.0; for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g = c + vec2(float(i), float(j)); float h = az(g + 0.5); if(h < 0.42) continue; vec2 o = g + 0.5 + (vec2(az(g + 4.0), az(g + 9.0)) - 0.5)*0.7; float r = 0.14 + 0.3*(h - 0.42); vec2 d = q - o; d.x *= 0.8 + 0.5*az(g + 2.0); m = min(m, length(d) - r); } return (m + (fb(P/esc*5.0) - 0.5)*0.1)*esc; }

float alto(vec2 P){
#if PIEZA == 0
  float u = borde(P), h = 58.0*domo(u, 2.5); vec2 c = (P - uTam*0.5)/uTam; h -= dot(c, c)*(uMat > 1.5 && uMat < 2.5 ? 46.0 : 64.0);
  h -= 1.6*gl(u*uEsq2.x - 15.0, 1.3)*step(uBocina, 1.5); // la unión de las dos tapas
  float s = caja(P - uBisel.xy, uBisel.zw, 24.0); h += 3.2*gl(s - 7.0, 5.0) - 5.0*(1.0 - smoothstep(-1.0, 4.0, s));
  if(uBocina > 0.5){ for(int i=0;i<3;i++){ float d = length(P - uB[i]); h += 1.8*gl(d - 39.5, 3.0) - 6.0*(1.0 - smoothstep(32.0, 38.0, d)); } }
  if(uMat > 4.5){ float g = abs(grieta(P)); h -= 7.0*(1.0 - smoothstep(4.0, 9.0, g)); h += (fb(P*0.05) - 0.5)*2.4 - 0.12*smoothstep(0.7, 0.9, ru(P*0.6)); }
  return h;
#elif PIEZA == 1
  float d = length(P - uTam*0.5)/(uTam.x*0.5); return uTam.x*0.30*domo(1.0 - d, 2.2) - 2.6*(1.0 - smoothstep(0.0, 0.72, d))*uTam.x/60.0;
#elif PIEZA == 2
  float s = -caja(P - uTam*0.5, uTam*0.5 - 1.0, 28.0), h = 15.0*domo(s/17.0, 2.2); float z = 1.0 - smoothstep(-2.0, 3.0, caja(P - vec2(uTam.x*0.5, 63.0), vec2(uTam.x*0.5 - 15.0, 50.0), 14.0));
  h -= 3.0*z; float y = mod(P.y - 13.0, 20.0) - 10.0; float a = 1.0 - smoothstep(-1.0, 1.5, caja(vec2(P.x - uTam.x*0.5, y), vec2(uTam.x*0.5 - 23.0, 5.5), 5.5)); h += 5.5*a*z; return h;
#elif PIEZA == 3
  float r = length(P - uTam*0.5), R = uTam.x*0.5, t = (r - (R - 21.0))/19.0; float h = 19.0*sqrt(max(0.0, 1.0 - t*t)); if(uMat > 4.5) h += (fb(P*0.25) - 0.5)*1.0;
  float d = r/39.0; float m = d < 1.0 ? 20.0*domo(1.0 - d, 2.4) - 2.5*gl(r - 29.0, 1.6) : 0.0; return max(h, m);
#elif PIEZA == 4
  vec2 p = P - uTam*0.5; float m = 99.0; for(int i=0;i<3;i++){ float a = i == 0 ? 0.0 : i == 1 ? 3.14159 : 1.5708; vec2 q = vec2(p.x*cos(a) + p.y*sin(a), -p.x*sin(a) + p.y*cos(a)); float w = 21.0 - 9.0*smoothstep(25.0, 92.0, q.x); float s = max(abs(q.y) - w, max(-q.x, q.x - 106.0)); s = max(s, -caja(q - vec2(67.0, 0.0), vec2(15.0, 5.5), 5.5)); m = min(m, s); } m = min(m, length(p) - 47.0); return 8.0*domo(-m/5.0, 2.0);
#elif PIEZA == 5
  return 0.0;
#else
  float d = length(P - uTam*0.5)/(uTam.x*0.5), b = d*1.2; float h = 24.0*domo(1.0 - b, 2.1); return d > 0.835 ? 9.0*domo((1.0 - d)/0.16, 2.0) : h - 3.0*gl((d - 0.835)*56.0, 2.0);
#endif
}
float dentro(vec2 P){ // orilla suave de cada pieza
#if PIEZA == 0
  return smoothstep(0.0, 0.012, borde(P));
#elif PIEZA == 1 || PIEZA > 5
  return 1.0 - smoothstep(-1.2, 0.0, length(P - uTam*0.5) - uTam.x*0.5);
#elif PIEZA == 2
  return 1.0 - smoothstep(-1.4, 0.0, caja(P - uTam*0.5, uTam*0.5 - 0.5, 28.0));
#elif PIEZA == 3
  float r = length(P - uTam*0.5), R = uTam.x*0.5; return max((1.0 - smoothstep(R - 2.6, R - 1.4, r))*smoothstep(R - 40.6, R - 39.4, r), 1.0 - smoothstep(38.0, 39.2, r));
#else
  return smoothstep(0.0, 1.0, alto(P));
#endif
}
// lo que se refleja: un cuarto con una ventana arriba a la izquierda y una lámpara a la derecha
vec3 cuarto(vec3 r, float suave){
  vec3 c = mix(vec3(0.07,0.07,0.12), vec3(0.55,0.62,0.78), smoothstep(-0.5, 1.0, r.y)); c += vec3(0.32,0.2,0.24)*smoothstep(-0.1, -0.95, r.y);
  vec2 q = r.xy/(1.0 + max(r.z, -0.5)); vec2 w = q - vec2(-0.26, 0.36); w.x += w.y*0.18; float v = 1.0 - smoothstep(-suave, suave, caja(w, vec2(0.16, 0.12), 0.03)); v *= mix(1.0 - (1.0 - smoothstep(0.004, 0.012, min(abs(w.x), abs(w.y))))*0.75, 0.9, smoothstep(0.02, 0.08, suave));
  c += vec3(1.5,1.5,1.42)*v; c += vec3(0.75,0.85,1.1)*(1.0 - smoothstep(-suave, suave*1.5, caja(q - vec2(0.62, 0.05), vec2(0.035, 0.34), 0.03)))*0.8; return c; }
vec3 metal(vec3 r){ // para el cromo: cielo, horizonte y piso
  float y = r.y*0.95 + 0.42*r.x + 0.10*sin(r.x*3.4 + r.y*2.0 + 0.6); vec3 c = y > 0.0 ? mix(vec3(0.98,0.99,1.0), vec3(0.30,0.40,0.60), pow(clamp(y*1.15, 0.0, 1.0), 0.75)) : mix(vec3(0.07,0.07,0.12), vec3(0.88,0.84,0.86), smoothstep(0.0, 0.62, -y)); c = mix(vec3(0.07,0.07,0.12), c, smoothstep(0.0, 0.10, abs(y + 0.02)));
  vec2 q = r.xy/(1.0 + max(r.z, -0.5)); c += vec3(1.1)*(1.0 - smoothstep(-0.02, 0.02, caja(q - vec2(-0.26, 0.36), vec2(0.14, 0.085), 0.03))) + vec3(0.8,0.85,1.0)*(1.0 - smoothstep(-0.02, 0.03, caja(q - vec2(0.62, 0.05), vec2(0.04, 0.34), 0.03))); return c; }
float fibra(vec3 c){ return max(c.r, max(c.g, c.b)); }

void main(){
  vec2 P = vec2(vUv.x, 1.0 - vUv.y)*uTam; float al = dentro(P);
#if PIEZA == 5
  { // lo que gira con el volante: agarraderas con costura, marca de arriba y la carita del centro
    vec2 p = P - uTam*0.5; float r = length(p), R = uTam.x*0.5, a = atan(p.x, -p.y), t = (r - (R - 21.0))/19.0; vec4 o = vec4(0.0); float en = 1.0 - smoothstep(0.93, 1.0, abs(t));
    float g = min(abs(abs(a) - 1.15), 9.0), mg = (1.0 - smoothstep(0.40, 0.408, g))*en; float cos_ = gl(g*R - 0.36*R, 1.1)*step(0.5, fract(t*3.2 + 0.25)); float pun = step(0.9, 1.0 - length(fract(vec2(a*20.0, t*4.5)) - 0.5)*0.55)*step(g, 0.33);
    vec3 cg = uMat > 4.5 ? uC*0.55 : vec3(0.045, 0.045, 0.06); o = vec4(cg*mg*0.86, mg*0.86); o.rgb += vec3(0.9,0.85,0.7)*cos_*mg*0.75; o.rgb *= 1.0 - pun*0.5;
    float m = (1.0 - smoothstep(0.1, 0.106, abs(a)))*en; vec3 cm = vec3(1.0, 0.86, 0.32); o = mix(o, vec4(cm*0.9, 0.9), m); o.rgb *= 1.0 - 0.8*m*gl((abs(a) - 0.062)*R, 1.2);
    p.y += 1.0; float ca = min(length(p*vec2(1.0, 1.06)) - 13.5, min(length(p - vec2(-14.0, -1.0)) - 5.5, length(p - vec2(14.0, -1.0)) - 5.5)); float me = 1.0 - smoothstep(-0.6, 0.6, ca); vec3 cc = uMat > 1.5 && uMat < 2.5 || uMat > 4.5 ? vec3(0.16,0.12,0.16) : mix(uCd*0.45, vec3(0.1,0.05,0.12), 0.35);
    o = mix(o, vec4(cc*0.85, 0.85), me); vec2 q = vec2(abs(p.x), p.y); float ho = min(length((q - vec2(4.6, -2.5))*vec2(1.0, 0.85)) - 5.2, length((p - vec2(0.0, 5.0))*vec2(0.8, 1.15)) - 5.6); float mh = 1.0 - smoothstep(-0.6, 0.6, ho); o = mix(o, vec4(uCl, 1.0), mh); float oj = min(length(q - vec2(4.4, -1.8)) - 1.7, max(abs(length(p - vec2(0.0, 4.2)) - 3.4) - 0.7, 4.8 - p.y)); o = mix(o, vec4(cc*0.7, 1.0), 1.0 - smoothstep(-0.5, 0.5, oj));
    gl_FragColor = o; return; }
#endif
  if(al < 0.002){ gl_FragColor = vec4(0.0); return; }
  float e = 0.7, h = alto(P); vec2 G = vec2(alto(P + vec2(e, 0.0)) - alto(P - vec2(e, 0.0)), alto(P + vec2(0.0, e)) - alto(P - vec2(0.0, e)))/(2.0*e);
  vec3 N = normalize(vec3(-G.x, G.y, 1.0)), L = normalize(vec3(-0.45, 0.72, 0.62)), r = vec3(2.0*N.z*N.xy, 2.0*N.z*N.z - 1.0);
  float F = 0.04 + 0.96*pow(1.0 - N.z, 4.0), dif = max(dot(N, L), 0.0), wr = 0.5 + 0.5*dot(N, L), sp = pow(max(dot(N, normalize(L + vec3(0.0,0.0,1.0))), 0.0), 60.0);
  float vec_ = (alto(P + vec2(5.0, 0.0)) + alto(P - vec2(5.0, 0.0)) + alto(P + vec2(0.0, 5.0)) + alto(P - vec2(0.0, 5.0)))*0.25, ao = clamp(1.0 - max(0.0, vec_ - h)*0.16, 0.45, 1.0); // rincones oscuros
  vec3 col, base = uC; float a = 1.0, mat = uMat;
  float cen = clamp(length((P - uTam*0.5)/uTam)*1.6, 0.0, 1.0);
#if PIEZA == 4
  mat = uMat < 0.5 || uMat > 2.5 ? 6.0 : uMat; base = uMat > 0.5 && uMat < 1.5 ? uCd : uC;
#elif PIEZA == 6
  base = vec3(0.42,0.43,0.52); if(mat > 1.5) mat = 0.0;
#elif PIEZA == 7
  base = vec3(0.98,0.22,0.52); mat = 0.0;
#elif PIEZA == 1
  base = mix(uC, uCl, 0.45);
#endif
#if PIEZA > 5
  bool aroM = length(P - uTam*0.5)/(uTam.x*0.5) > 0.835; if(aroM) mat = 6.0;
#endif
  if(mat < 0.5){ // plástico brillante de juguete
    vec3 viva = mix(vec3(dot(base, vec3(0.33))), base, 1.22); col = viva*(0.30 + 0.86*wr*wr + 0.14*wr); col = mix(col, viva*viva*0.95, 0.5*(1.0 - wr)); col += uCl*0.16*gl(length((P - uTam*vec2(0.3, 0.16))/uTam), 0.3); col += base*vec3(0.5,0.3,0.5)*smoothstep(0.2, -0.9, N.y)*0.28; // rebote del piso
    col *= ao; col += cuarto(r, 0.014)*(F*0.95 + 0.085) + vec3(1.0)*sp*0.3;
  } else if(mat < 1.5){ // goma suave, como de control
    float gr = az(floor(P*2.0)) - 0.5 + (ru(P*1.3) - 0.5)*0.6; col = mix(base, vec3(dot(base, vec3(0.33))), 0.13)*(0.44 + 0.60*wr)*ao; col += vec3(0.9,0.92,1.0)*pow(1.0 - N.z, 2.5)*0.2*smoothstep(-0.7, 0.6, N.y); col += cuarto(r, 0.3)*0.045; col *= 1.0 + gr*0.055;
  } else if(mat < 2.5){ // cromo pintado
    vec3 R = metal(normalize(r + vec3((P.x/uTam.x - 0.5)*0.55, (0.5 - P.y/uTam.y)*0.75 + 0.16, 0.0))); col = R*mix(vec3(0.93,0.95,1.0), base*1.15 + 0.1, 0.42)*mix(0.7, 1.0, ao) + vec3(1.0)*sp*0.25;
  #if PIEZA == 1
    col = mix(col, vec3(0.86,0.88,0.94)*(0.5 + 0.55*wr), 0.62);
  #endif
  } else if(mat < 4.5){ // transparente: se ven las tripas a través del plástico
    bool neg = mat > 3.5; float orilla = 1.0 - N.z, grueso = 0.25 + 1.6*orilla;
  #if PIEZA == 0
    vec2 T = P/uTam + vec2(-N.x, N.y)*0.035; vec3 pl = texture2D(uPlaca, vec2(T.x, 1.0 - T.y)).rgb; float l0 = fibra(pl), l1 = fibra(texture2D(uPlaca, vec2(T.x - 0.007, 1.0 - T.y + 0.006)).rgb), l2 = fibra(texture2D(uPlaca, vec2(T.x - 0.0022, 1.0 - T.y + 0.0016)).rgb);
    float verde = smoothstep(0.03, 0.1, pl.g - max(pl.r, pl.b)); if(uEsqX < 50.0) verde = max(verde, 1.0 - smoothstep(0.16, 0.22, fibra(pl))); // en el marco de carreras la placa llega hasta la orilla
    vec3 fondo = neg ? vec3(0.05,0.42,0.34) : vec3(0.90,0.93,0.95); if(!neg) pl = mix(pl, vec3(0.62,0.40,0.10), smoothstep(0.2, 0.4, min(pl.r, pl.g) - pl.b)*(1.0 - verde)); pl = mix(pl, fondo*(0.92 + 0.14*ru(P*0.09)), verde*(neg ? 0.9 : 1.0)); pl += (l0 - l2)*0.55; pl *= 1.0 - 0.45*smoothstep(0.12, 0.4, l1 - l0)*step(verde, 0.5) - 0.25*verde*smoothstep(0.05, 0.4, abs(l1 - l0)); // chips con volumen y sombra
    pl *= 0.72 + 0.4*wr; pl *= mix(0.45, 1.0, smoothstep(0.02, 0.4, borde(P)));
  #elif PIEZA == 1
    vec3 pl = mix(vec3(0.75,0.72,0.66), vec3(0.3,0.3,0.34), smoothstep(0.2, 0.26, abs(length(P/uTam - 0.5) - 0.2)))*(0.8 + 0.3*wr); // el contacto de abajo
  #elif PIEZA == 3
    vec2 z = P - uTam*0.5; float an = atan(z.y, z.x); vec3 pl = mix(neg ? vec3(0.05,0.22,0.2) : vec3(0.85,0.88,0.9), neg ? vec3(0.95,0.75,0.3) : vec3(0.5,0.32,0.08), gl(abs(length(z) - (uTam.x*0.5 - 21.0) - 5.0*sin(an*24.0)) - 0.0, 1.5)); // un alambrito dorado por dentro
  #else
    vec3 pl = neg ? vec3(0.10,0.2,0.22) : vec3(0.85,0.88,0.9);
  #endif
    vec3 tin = neg ? vec3(0.42,0.44,0.52) : mix(vec3(1.0), uC*1.12, 0.9); col = pl*pow(tin, vec3(grueso*(neg ? 0.85 : 1.9) + (neg ? 0.0 : 0.25)));
    vec3 cu = neg ? vec3(0.055,0.055,0.08) : uC*0.8; float tu = neg ? 0.12 : 0.1; tu = clamp(tu + orilla*0.75, 0.0, 0.93);
  #if PIEZA != 0
    tu = clamp(tu + (neg ? 0.15 : 0.22), 0.0, 0.95);
  #endif
    col = mix(col, cu*(0.75 + 0.5*wr), tu); col += (neg ? vec3(0.22,0.25,0.36) : uCl*0.85)*pow(max(0.0, dot(N.xy, normalize(vec2(0.5, -0.8)))), 2.0)*(neg ? 0.5 : 0.6); // la luz sale por el lado contrario
    col *= mix(0.75, 1.0, ao); col += cuarto(r, 0.016)*(F*0.9 + 0.07) + vec3(1.0)*sp*0.3;
  } else if(mat < 5.5){ // cascarón
    float esc = uTam.x > 400.0 ? 92.0 : uTam.x > 200.0 ? 66.0 : uTam.x > 100.0 ? 50.0 : 40.0; float m = mancha(P + (uTam.x > 400.0 ? vec2(37.0, 11.0) : vec2(3.0, 60.0)), esc); vec3 cas = mix(vec3(1.0,0.975,0.91), vec3(0.97,0.92,0.82), fb(P*0.02)); cas = mix(cas, uC*0.95, (1.0 - smoothstep(-1.0, 1.0, m))*0.92); cas *= 1.0 - 0.16*(1.0 - smoothstep(0.0, 3.5, abs(m + 1.5)))*step(m, 1.0);
    cas *= 1.0 - 0.13*step(0.965, az(floor(P/2.4)))*smoothstep(0.5, 0.75, ru(P*0.08)); col = cas*(0.52 + 0.56*wr)*vec3(1.0, 0.985, 0.95); col += vec3(0.2,0.12,0.05)*smoothstep(0.1, -0.9, N.y)*0.4; col *= ao; col += cuarto(r, 0.13)*(0.05 + F*0.3) + sp*0.08;
  #if PIEZA == 0
    float g = grieta(P), ab = abs(g); float ra = 0.0; for(int i=0;i<6;i++){ float fi = float(i); vec2 o = vec2((0.06 + 0.176*fi)*uTam.x, uTam.y*0.5); float s = az(vec2(fi, 8.0)) > 0.5 ? 1.0 : -1.0; vec2 q = P - o; q.x -= q.y*0.4*s + (ru(vec2(P.y*0.11, fi*5.0)) - 0.5)*16.0; ra = max(ra, gl(q.x, 0.9)*step(0.0, q.y*s)*(1.0 - smoothstep(20.0, 55.0, abs(q.y)))); } col *= 1.0 - ra*0.6; // rajaditas
    float hueco = 1.0 - smoothstep(4.4, 5.4, ab); vec3 luz = uC*0.95 + uCl*0.5*gl(g, 2.0); col = mix(col, vec3(1.0,0.97,0.9), (1.0 - smoothstep(5.4, 7.6, ab))*(g > 0.0 ? 0.75 : 0.2)); col = mix(col, luz*(0.6 + 0.6*ru(P*0.05)), hueco); // adentro se asoma la luz de tu Mono
  #endif
  } else { // metal cepillado para rayos y aros
    vec2 z = P - uTam*0.5; float ce = ru(vec2(length(z)*2.2, atan(z.y, z.x)*2.0))*0.5 + ru(P*vec2(0.05, 1.7))*0.5; vec3 R = metal(normalize(r + vec3(0.0, 0.12 + (ce - 0.5)*0.25, 0.0))); vec3 to = uMat > 3.5 && uMat < 4.5 ? vec3(0.34,0.35,0.42) : uMat > 4.5 ? vec3(0.86,0.62,0.36) : vec3(0.74,0.76,0.84); col = (R*0.55 + 0.3 + 0.2*wr)*to*(0.88 + ce*0.2)*ao;
  }
#if PIEZA == 0
  if(uBocina > 0.5){ vec2 q = P - vec2(uTam.x*0.5, uTam.y - 45.0); vec2 c = floor(q/11.0 + 0.5); float hy = abs(c.y), hx = abs(c.x); float ok = step(hx, 4.0 - hy*1.0)*step(hy, 1.0); float d = length(q - c*11.0); float ho = (1.0 - smoothstep(2.6, 3.5, d))*ok; col = mix(col, vec3(0.03,0.03,0.05), ho*0.88); col += vec3(1.0)*gl(d - 3.7, 0.6)*ok*smoothstep(0.0, 3.0, q.y - c.y*11.0)*0.22; } // bocina
#endif
#if PIEZA == 2
  { float z = 1.0 - smoothstep(-1.0, 1.0, caja(P - vec2(uTam.x*0.5, 63.0), vec2(uTam.x*0.5 - 15.0, 50.0), 14.0)); float y = mod(P.y - 13.0, 20.0) - 10.0; float s = caja(vec2(P.x - uTam.x*0.5, y), vec2(uTam.x*0.5 - 23.0, 5.5), 5.5); if(z > 0.0){ float g = 0.35 + 0.65*wr; vec3 go = (uMat > 4.5 ? uC*0.62 : vec3(0.10,0.10,0.13))*(g + 0.12) + cuarto(r, 0.2)*0.07; col = mix(col, mix(col*0.42, go, 1.0 - smoothstep(-0.5, 1.0, s)), z); } } // hule antiderrapante
#endif
  col = max(col, 0.0); col = mix(col, 1.0 - exp(-col*1.35), smoothstep(0.75, 1.6, fibra(col))); col += (az(P*3.7) - 0.5)*0.008;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0)*al, al);
}`;
  let gl = null, malla, escenaC, camC, placa = null, placaT, rota = false;
  const mats = {}, urls = {}, hechas = {}, raiz = document.documentElement;
  async function preparar() {
    gl = new THREE.WebGLRenderer({ alpha: true, antialias: false, depth: false, preserveDrawingBuffer: true }); gl.setPixelRatio(1);
    gl.debug.checkShaderErrors = true;
    escenaC = new THREE.Scene(); camC = new THREE.Camera(); malla = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); malla.frustumCulled = false; escenaC.add(malla);
    const im = new Image(); im.src = PLACA; await im.decode();
    const c = Object.assign(document.createElement('canvas'), { width: 920, height: 1336 }); c.getContext('2d').drawImage(im, 0, 0, 920, 1336);
    placaT = new THREE.CanvasTexture(c); placaT.minFilter = THREE.LinearFilter; placaT.generateMipmaps = false;
  }
  const rgb = (el, v) => { const c = Object.assign(document.createElement('i'), { style: `color:var(${v})` }); el.append(c); const l = getComputedStyle(c).color.match(/[\d.]+/g).map(Number); c.remove(); return new THREE.Vector3(l[0] / 255, l[1] / 255, l[2] / 255); };
  // o: tam, esq [x, arriba, abajo], bisel [cx, cy, mitad, mitad], botones, bocina, escala (puntos por px)
  function dibujar(pieza, o) {
    const V = v => ({ value: v }), dev = $('device');
    const m = mats[pieza] ??= new THREE.ShaderMaterial({ defines: { PIEZA: PIEZAS[pieza] }, fragmentShader: FRAG, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', blending: THREE.NoBlending, depthTest: false,
      uniforms: { uTam: V(new THREE.Vector2()), uEsq2: V(new THREE.Vector2(1, 1)), uB: V([0, 1, 2].map(() => new THREE.Vector2(-999, -999))), uEsqX: V(1), uMat: V(0), uBocina: V(0), uBisel: V(new THREE.Vector4()), uC: V(null), uCd: V(null), uCl: V(null), uPlaca: V(placaT) } });
    const u = m.uniforms, e = o.escala || 2;
    u.uTam.value.set(...o.tam); u.uMat.value = MATS[material]; u.uC.value = rgb(dev, '--shell'); u.uCd.value = rgb(dev, '--shell-d'); u.uCl.value = rgb(dev, '--shell-l');
    if (o.esq) { u.uEsqX.value = o.esq[0]; u.uEsq2.value.set(o.esq[1], o.esq[2]); u.uBisel.value.set(...o.bisel); u.uBocina.value = o.bocina ? 1 : 0; (o.botones || []).forEach((b, i) => u.uB.value[i].set(...b)); }
    gl.setSize(Math.round(o.tam[0] * e), Math.round(o.tam[1] * e), false); malla.material = m; gl.render(escenaC, camC);
    const c = Object.assign(document.createElement('canvas'), { width: gl.domElement.width, height: gl.domElement.height }); c.getContext('2d').drawImage(gl.domElement, 0, 0);
    return c;
  }
  const poner = (v, c) => new Promise(ok => c.toBlob(async b => {
    const url = URL.createObjectURL(b), im = new Image(); im.src = url; await im.decode().catch(() => {}); // ya lista antes de cambiarla, para que no parpadee
    raiz.style.setProperty('--' + v, `url("${url}")`); if (urls[v]) setTimeout(URL.revokeObjectURL, 1500, urls[v]); urls[v] = url; ok();
  }));
  const donde = el => { let x = 0, y = 0, e = el; while (e && e !== $('device')) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return [x, y, el.offsetWidth, el.offsetHeight]; };

  let ocupada = false, otra = false;
  async function pintar() {
    if (rota) return;
    if (ocupada) { otra = true; return; }
    ocupada = true;
    try {
      if (!gl) await preparar();
      const dev = $('device'), corre = document.body.classList.contains('corriendo'), w = dev.offsetWidth, h = dev.offsetHeight, clave = [getComputedStyle(dev).getPropertyValue('--shell'), material].join();
      const nueva = (k, extra = '') => { const c = clave + extra; if (hechas[k] === c) return false; hechas[k] = c; return true; };
const e = Math.min(2, Math.max(1, devicePixelRatio * 0.9)), bw = $('bezel').offsetWidth, bh = $('bezel').offsetHeight;
      const hacer = async (p, o, extra = '') => { const c = clave + extra; if (hechas[p] === c || otra) return; /* si ya cambió de color, no termina esta tanda */ hechas[p] = c; await poner(p, dibujar(p.replace('cascok', 'casco'), o)); };
      if (!corre) {
        const [bx, by] = donde($('bezel')), botones = ['bA', 'bB', 'bC'].map(id => { const [x, y, a, b] = donde($(id)); return [x + a / 2, y + b / 2 + 2]; });
        await hacer('boton', { tam: [60, 60], escala: 3 });
        await hacer('casco', { tam: [w, h], esq: [w * 0.44, h * 0.26, h * 0.36], bisel: [bx + bw / 2, by + bh / 2, bw / 2, bh / 2], botones, bocina: true, escala: e }, [w, h]);
        raiz.classList.add('esculpido');
      }
      // y de una vez lo de las carreras, para que ya esté cuando entres
      await hacer('cascok', { tam: [460, bh + 60], esq: [40, 40, 40], bisel: [230, 34 + bh / 2, bw / 2, bh / 2], bocina: false, escala: e });
      for (const p of ['aro', 'radios', 'marcas']) await hacer(p, { tam: [240, 240], escala: 2 });
      await hacer('pedal', { tam: [128, 168], escala: 2 });
      for (const p of ['domo', 'domol']) await hacer(p, { tam: [112, 112], escala: 2 });
      raiz.classList.add('esculpido', 'esculpida');
    } catch (err) { console.log('CASCO', err); rota = true; raiz.classList.remove('esculpido', 'esculpida'); }
    ocupada = false; if (otra) { otra = false; pintar(); }
  }
  // la foto lleva su propia carcasa, más redonda
  async function paraFoto() {
    if (rota) return null;
    try { if (!gl) await preparar(); return dibujar('casco', { tam: [460, 578], esq: [230, 289, 289], bisel: [230, 271.6, 161.2, 161.2], botones: [[177.4, 492.8], [230, 512.5], [282.6, 492.8]], bocina: false, escala: 1050 / 460 }); } catch { return null; }
  }
  let espera = 0;
  const pronto = () => { clearTimeout(espera); espera = setTimeout(pintar, 30); };
  new MutationObserver(pronto).observe(raiz, { attributes: true, attributeFilter: ['style'] });
  new MutationObserver(pronto).observe($('device'), { attributes: true, attributeFilter: ['data-material'] });
  new MutationObserver(pronto).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  document.fonts?.ready.then(pronto); pronto();
  window.cascoFoto = paraFoto; window.cascoBoton = () => rota || !gl ? null : dibujar('boton', { tam: [60, 60], escala: 2 });
  return { pintar, paraFoto, get ocupada() { return ocupada; } };
})();
