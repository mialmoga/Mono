// WAVESURFER v5, de Brujo: surfea tu música. Aquí vive dentro del MoNo y maneja tu Mono de verdad.
// Se carga solo al entrar. sh: su rincón de la página (nada se mezcla con lo demás); opt: lo que le presta el MoNo.
window.MotorSurf=function(sh,opt){
const CA=new AbortController(), oye=(d,t,f,o)=>d.addEventListener(t,f,{...(typeof o==='object'?o:{}),signal:CA.signal});
const addEventListener=(t,f,o)=>oye(window,t,f,o), alDoc=(t,f,o)=>oye(document,t,f,o), donde=e=>e.composedPath()[0]||e.target, TACTIL=opt.tactil; let pidioFs=false;
/*
  WAVESURFER v5 — motor visual nuevo

  MODELO DEL MUNDO:
  - La pista es una curva 3D real, construida una vez por canción (buildTrack).
  - Todo se ubica por DISTANCIA recorrida: la nave está en D(t) y cada bloque en D(su beat).
  - La cámara y la nave viajan; la pista, los aros y los monolitos están quietos en la GPU.
*/
const AUDIO_FIX=true;   // true = mezcla corregida de las demos (sidechain, risers y bombos)

const G=id=>sh.getElementById(id);

// ── CONSTANTES ────────────────────────────────────────────────
const SPEED=34;
const LANE_X=[-3.8,0,3.8];
const HIT_Z=3.2, HIT_X=2.1;

// ── AUDIO EN VIVO ─────────────────────────────────────────────
let rtBass=0,rtMid=0,rtHigh=0,rtVol=0,bAvg=0,kickCd=0;
const _fBuf=new Uint8Array(256);
function updateRT(dt){
  let b=0,m=0,h=0; const B=UN.uBands.value;
  if(analyser&&phase==='playing'){
    analyser.getByteFrequencyData(_fBuf);
    for(let i=0;i<4;i++) b+=_fBuf[i]; for(let i=4;i<13;i++) m+=_fBuf[i]; for(let i=13;i<40;i++) h+=_fBuf[i];
    b/=4*255; m/=9*255; h/=27*255;
    const E=[1,3,5,9,16,28,50,85,140];
    for(let k=0;k<8;k++){ let s=0; for(let i=E[k];i<E[k+1];i++) s+=_fBuf[i]; const v=Math.min(1,s/((E[k+1]-E[k])*255)*(1+k*.11)); B[k]+=(v-B[k])*(1-Math.exp(-dt*(v>B[k]?26:7))); }
  }else if(phase==='menu'||phase==='ended'){                       // en el menú la escena respira sola
    const t=UN.uT.value,p=Math.pow(1-(t*1.6%1),3); b=.3+.35*p; m=.35; h=.25;
    for(let k=0;k<8;k++) B[k]=.4+.3*Math.sin(t*(1.1+k*.37)+k*1.7);
  }
  const f=(a,v)=>a+(v-a)*(1-Math.exp(-dt*(v>a?14:4)));             // suavizado por tiempo real: igual a 60 que a 120 Hz
  bAvg+=(b-bAvg)*(1-Math.exp(-dt*2.5)); kickCd-=dt;
  if(b>bAvg+.09&&kickCd<=0&&b>rtBass){ UN.uKick.value=1; if(UN.uWave.value>90) UN.uWave.value=0; kickCd=.2; }
  rtBass=f(rtBass,b); rtMid=f(rtMid,m); rtHigh=f(rtHigh,h); rtVol=(rtBass+rtMid+rtHigh)/3;
}

// ── ESTADO MUTABLE ────────────────────────────────────────────
let modo='tu', pil=null, vaPor='';   // modo: 'tu' | 'practica' | 'compite'; pil: el cerebrito cuando maneja solo
let phase='menu';   // 'menu' | 'playing' | 'paused' | 'ended'
let score=0,combo=0,maxCombo=0,mult=1,hits=0,misses=0;
let songDur=0,laneTarget=1,laneX=0;
let beats=[];       // [{time,lane,colorIdx,pts,grey,D,dead}]
let comboTid=null,endTid=null;

// Audio
let actx=null,srcNode=null,analyser=null;
let salida=null,mudoAqui=opt.mudo;
let audioStart=0,pauseAt=0,clk=0;
let savedBuf=null;


// ── RENDER (Three.js r185) ────────────────────────────────────
const canvas=G('canvas');
const {EffectComposer,RenderPass,ShaderPass,UnrealBloomPass}=TresPos;
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
renderer.setClearColor(0x02020a);
const scene=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(68,1,.3,1600);

// Uniformes compartidos: todos los shaders leen los MISMOS objetos, así que se actualizan una sola vez por cuadro.
const UN={
  uT:{value:0}, uS:{value:0}, uX:{value:0},                      // tiempo, distancia de la nave, posición lateral
  uBass:{value:0}, uMid:{value:0}, uHigh:{value:0}, uKick:{value:0},
  uWave:{value:999},                                             // pulso de energía que corre por la pista con cada bombo
  uShock:{value:999}, uShockC:{value:new THREE.Color(1,1,1)},    // onda de choque al limpiar un cluster
  uHue:{value:.55}, uSpd:{value:1}, uBands:{value:new Float32Array(8)}, uSky:{value:null}, uPx:{value:1}
};
const mkU=(...k)=>{ const o={}; for(const n of k) o[n]=UN[n]; return o; };
const GL_HUE=`
  vec3 neon(float h){ vec3 c=clamp(abs(fract(h+vec3(0.,.6667,.3333))*6.-3.)-1.,0.,1.); return mix(vec3(1.),c,.985); }`;
const GL_NOISE=`
  float h31(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
  float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
  float fbm(vec3 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n3(p); p=p*2.03+7.1; a*=.5; } return s; }`;
const VIEW=430, BEHIND=60;                                       // cuánta pista se dibuja adelante y atrás
const GL_FADE=`float viewFade(float d){ return 1.-smoothstep(290.,425.,d); }`;

// ── POSTPROCESO: bloom + aberración + viñeta ──────────────────
const composer=new EffectComposer(renderer);
composer.addPass(new RenderPass(scene,cam));
// tu Mono va en su propia escena, con su luz de siempre: así no le cambia los colores a la nave (comparten profundidad)
const monoScene=new THREE.Scene(), monoPass=new RenderPass(monoScene,cam); monoPass.clear=false; monoPass.clearDepth=false;
{ const l=new THREE.DirectionalLight(0xffffff,.95*Math.PI); l.position.set(2.5,6,5); monoScene.add(new THREE.AmbientLight(0xffffff,.5*Math.PI),l,l.target); }
const bloom=new UnrealBloomPass(new THREE.Vector2(256,256),.3,.45,.85); composer.addPass(bloom);
composer.addPass(monoPass);   // después del brillo: un Mono clarito no se vuelve foco
const finalPass=new ShaderPass({
  uniforms:{tDiffuse:{value:null},uCh:{value:0},uFlash:{value:new THREE.Color(0,0,0)},uT:UN.uT},
  vertexShader:`varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader:`uniform sampler2D tDiffuse; uniform float uCh,uT; uniform vec3 uFlash; varying vec2 v;
    void main(){
      vec2 d=v-.5; float r2=dot(d,d); vec2 o=d*r2*uCh;
      vec3 c=vec3(texture2D(tDiffuse,v-o).r,texture2D(tDiffuse,v).g,texture2D(tDiffuse,v+o).b);
      c+=uFlash*smoothstep(.02,.45,r2);
      c*=1.-r2*.75;
      float m=max(max(c.r,c.g),max(c.b,1e-4)), t=1.-exp(-m*1.35); c=mix(c/m*t,vec3(t),smoothstep(1.6,7.,m)*.55);   // conserva el color: el neón brilla sin volverse blanco
      c=pow(c,vec3(1./2.2));
      c+=(fract(sin(dot(v*913.+uT,vec2(12.9898,78.233)))*43758.5453)-.5)/160.;   // grano mínimo: evita bandas en el cielo
      gl_FragColor=vec4(c,1.); }`
});
composer.addPass(finalPass);

// Calidad automática: si el teléfono no llega, baja un escalón (y lo recuerda)
const Q=[{pr:.7,bloom:false},{pr:.85,bloom:true},{pr:1.2,bloom:true},{pr:2,bloom:true}];
const TOPE_Q=TACTIL?2:3, nivelQ=()=>({alta:TOPE_Q,media:1,baja:0})[opt.graficos.modo]??TOPE_Q; let qLevel=nivelQ(), vigila=opt.graficos.vigia(23,100);
let camBack=15, camUp=7.4;
function resize(){
  const w=innerWidth,h=innerHeight, pr=Math.min(devicePixelRatio||1,Q[qLevel].pr);
  renderer.setPixelRatio(pr); renderer.setSize(w,h);
  composer.setPixelRatio(pr); composer.setSize(w,h); bloom.enabled=Q[qLevel].bloom;
  UN.uPx.value=h*pr;
  cam.aspect=w/h; cam.userData.fov=w<h?76:66; cam.fov=cam.userData.fov;
  // la pista completa siempre cabe a lo ancho, también en vertical
  camBack=Math.max(14.5,7.1/(Math.tan(cam.fov*Math.PI/360)*cam.aspect));
  camUp=6.2+camBack*.13;
  cam.updateProjectionMatrix();
}
addEventListener('resize',resize);
addEventListener('orientationchange',()=>setTimeout(resize,300));
function tuneQuality(dt){ const q=vigila(dt*1000),n=Math.max(0,Math.min(TOPE_Q,qLevel+q)); if(n!==qLevel){ qLevel=n; resize(); } }
function cambiaQ(){ opt.graficos.sigue(); qLevel=nivelQ(); vigila=opt.graficos.vigia(23,100); resize(); G('btn-graf').textContent='🎨 '+opt.graficos.texto; }

// ── TRAZO 3D: LA MONTAÑA RUSA ─────────────────────────────────
// La pista es una curva real en el espacio, calculada UNA vez por canción y parametrizada por distancia:
//   cabeceo  ← intensidad (fuerte = picada, calma = subida)     peralte ← qué tan cerrada va la curva
//   loops y tirabuzones ← los momentos donde la música "explota"
// Los bloques viven en distancia D(t), así que llegan exactos a su beat aunque la pista esté de cabeza.
const S0=-90, LOOP_L=270, CORK_L=175;
let trackStyle='loca';
try{ const v=localStorage.getItem('mono-surf-track'); if(v==='loca'||v==='suave') trackStyle=v;
     else if(matchMedia('(prefers-reduced-motion:reduce)').matches) trackStyle='suave'; }catch(e){}
const TRK={n:0,P:null,T:null,U:null,R:null,hue:null,en:null,man:[],maxPitch:0};
const smooth01=x=>{ x=Math.max(0,Math.min(1,x)); return x*x*(3-2*x); };

function planManeuvers(p){
  if(trackStyle==='suave') return [];
  const E=t=>lerpArr(p.E,t), c=[];
  for(let t=6;t<p.dur-9;t+=.5){
    let a=0,b=0; for(let k=1;k<=5;k++){ a+=E(t+k*.4); b+=E(t-k*.4); }
    c.push({t,rise:(a-b)/5,sc:(a-b)/5*2+a/5});
  }
  c.sort((x,y)=>y.sc-x.sc);
  const out=[];
  for(const k of c){                                              // de más a menos explosivo, sin encimarse
    if(k.sc<.55) break;
    const s0=distAt(k.t), loop=out.filter(m=>m.loop).length<Math.max(1,Math.floor(p.dur/32)) && (k.rise>.12||out.length<1);
    const len=loop?LOOP_L:CORK_L;
    if(s0+len>distAt(p.dur)-120) continue;
    if(out.every(m=>s0>m.s0+m.len+130||s0+len+130<m.s0)) out.push({t:k.t,s0,len,loop,dir:out.length%2?1:-1});
  }
  return out.sort((a,b)=>a.s0-b.s0);
}

function buildTrack(){
  const p=prof, wild=trackStyle==='loca', end=distAt(p.dur)+VIEW+120, n=Math.ceil(end-S0);
  const P=new Float32Array(n*3),T=new Float32Array(n*3),U=new Float32Array(n*3),R=new Float32Array(n*3);
  const hue=new Float32Array(n),en=new Float32Array(n),th=new Float32Array(n),psi=new Float32Array(n);
  const man=planManeuvers(p); let mi=0,q=0,maxPitch=0;
  const seed=(p.dur*7.13)%6.28, yA=wild?.78:.42, tA=wild?1.75:1.05;
  const inMan=s=>{ while(mi<man.length&&s>man[mi].s0+man[mi].len) mi++; const m=man[mi]; return m&&s>=m.s0?m:null; };
  for(let i=0;i<n;i++){
    const s=S0+i,t=Math.max(0,Math.min(p.dur,timeAtDist(Math.max(0,s))));
    const live=s>0&&t<p.dur, g=live?lerpArr(p.G,t):0;
    en[i]=live?lerpArr(p.E,t):.2; hue[i]=secHueAt(t);
    th[i]=-Math.atan(g*tA)+Math.sin(s*.043)*.075*(.3+en[i]);
    const m=inMan(s), x=m?(s-m.s0)/m.len:0;
    if(!(m&&m.loop)) q+=1; else q+=1-Math.min(1,Math.sin(Math.PI*x)*2.2);   // en el loop la curva lateral se congela
    psi[i]=yA*Math.sin(q/165+seed)+yA*.42*Math.sin(q/67+seed*2.1);
  }
  const ths=smoothMA(th,13);
  mi=0; let x=0,y=0,z=0,bank=0;
  for(let i=0;i<n;i++){
    const s=S0+i,m=inMan(s),u=m?(s-m.s0)/m.len:0;
    let pitch=ths[i],roll=0,shift=0;
    maxPitch=Math.max(maxPitch,-pitch);
    const kap=i>4&&i<n-4?(psi[i+4]-psi[i-4])/8:0;
    bank+=(Math.max(-.85,Math.min(.85,kap*(wild?72:34)))-bank)*.06;
    roll=bank;
    if(m&&m.loop){ pitch+=2*Math.PI*(u-.85*Math.sin(2*Math.PI*u)/(2*Math.PI)); shift=m.dir*25*6*u*(1-u)/m.len; roll*=1-Math.min(1,Math.sin(Math.PI*u)*2); }
    else if(m) roll+=m.dir*2*Math.PI*smooth01(u);
    const cy=Math.cos(psi[i]),sy=Math.sin(psi[i]),cp=Math.cos(pitch),sp=Math.sin(pitch),cr=Math.cos(roll),sr=Math.sin(roll);
    const tx=-sy*cp,ty=sp,tz=-cy*cp, rx=cy,rz=-sy, ux=-rz*ty,uy=rz*tx-rx*tz,uz=rx*ty;   // U0 = R0 × T
    const o=i*3;
    T[o]=tx;T[o+1]=ty;T[o+2]=tz;
    R[o]=rx*cr+ux*sr;R[o+1]=uy*sr;R[o+2]=rz*cr+uz*sr;
    U[o]=ux*cr-rx*sr;U[o+1]=uy*cr;U[o+2]=uz*cr-rz*sr;
    P[o]=x;P[o+1]=y;P[o+2]=z;
    x+=tx+rx*shift;y+=ty;z+=tz+rz*shift;
  }
  Object.assign(TRK,{n,P,T,U,R,hue,en,man,maxPitch});
  buildTrackMeshes(); buildScenery();
}

// marco de la pista en la distancia s
const mkF=()=>({p:new THREE.Vector3(),t:new THREE.Vector3(),u:new THREE.Vector3(),r:new THREE.Vector3()});
function frameAt(s,f){
  const x=Math.max(0,Math.min(TRK.n-1.001,s-S0)),i=Math.floor(x)*3,k=x-Math.floor(x);
  const L=(a,v)=>v.set(a[i]+(a[i+3]-a[i])*k,a[i+1]+(a[i+4]-a[i+1])*k,a[i+2]+(a[i+5]-a[i+2])*k);
  L(TRK.P,f.p);L(TRK.T,f.t).normalize();L(TRK.U,f.u).normalize();L(TRK.R,f.r).normalize();return f;
}
const _nz=new THREE.Vector3();
const frameMat=(f,m)=>m.makeBasis(f.r,f.u,_nz.copy(f.t).negate());
const onTrack=(f,x,y,v)=>v.copy(f.p).addScaledVector(f.r,x).addScaledVector(f.u,y);

// ── PISTA: vidrio oscuro con energía que la recorre ───────────
const roadMat=new THREE.ShaderMaterial({
  uniforms:mkU('uT','uS','uX','uBass','uHigh','uKick','uWave','uShock','uShockC','uSky','uHue'),
  side:THREE.DoubleSide,transparent:true,
  vertexShader:`attribute vec3 aUp; attribute vec2 aL; attribute vec2 aH; varying vec2 L,H; varying vec3 W,N;
    void main(){ L=aL; H=aH; W=position; N=aUp; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
  fragmentShader:`uniform float uT,uS,uX,uBass,uHigh,uKick,uWave,uShock,uHue; uniform vec3 uShockC; uniform samplerCube uSky;
    varying vec2 L,H; varying vec3 W,N; ${GL_HUE}${GL_FADE}
    float ln(float d,float w){ float a=fwidth(d)*1.2; return (1.-smoothstep(w,w+a+.001,abs(d)))*min(1.,w*3./(w+a)); }
    float hexd(vec2 p){ p=abs(p); return max(dot(p,vec2(.5,.8660254)),p.x); }
    void main(){
      float d=L.y-uS, ax=abs(L.x); vec3 V=normalize(W-cameraPosition), nn=normalize(N);
      vec3 c1=neon(H.x), c2=neon(H.x+.42);
      float top=gl_FrontFacing?1.:0.;
      // vidrio: reflejo real del cielo con fresnel
      vec3 rf=reflect(V,nn); vec3 sk=textureCube(uSky,rf).rgb;
      float fr=pow(1.-abs(dot(V,nn)),4.);
      vec3 c=vec3(.006,.008,.02)+c1*.012;
      c+=(neon(uHue+.08)*sk.r+neon(uHue+.5)*sk.g)*(.10+.75*fr);
      // panel hexagonal tenue, se enciende con el bajo
      vec2 q=L*vec2(.62,.62), r=vec2(1.,1.7320508), a=mod(q,r)-r*.5, b=mod(q-r*.5,r)-r*.5;
      vec2 g=dot(a,a)<dot(b,b)?a:b; float hx=smoothstep(.44,.5,hexd(g));
      float near=1.-smoothstep(.12,.45,fwidth(q.x)+fwidth(q.y));
      c+=c1*hx*near*(.05+.30*uBass);
      // carriles
      float dash=step(fract(L.y/7.),.6);
      c+=mix(c1,vec3(1.),.45)*ln(ax-1.9,.045)*dash*1.0;
      for(int i=-1;i<2;i++){ float cx=L.x-float(i)*3.8, vv=fract((L.y-abs(cx)*.9)/14.); c+=c2*.45*step(abs(cx),.8)*smoothstep(.0,.03,vv)*(1.-smoothstep(.05,.08,vv)); }
      // orillas
      float e=6.-ax; c+=c1*(exp(-e*3.2)*.55+ln(e-.14,.07)*1.5)*(1.+uKick*.5);
      // compás
      c+=c1*ln(fract(L.y/28.)*28.-.2,.06)*.5;
      // pulso del bombo que sale disparado hacia adelante, y onda de choque de los clusters
      float w=d-uWave; c+=c2*exp(-w*w*.02)*step(-2.,d)*(1.-smoothstep(80.,230.,uWave))*(.18+.8*hx);
      float r2=length(vec2(L.x-uX,d*.6)), sw=r2-uShock; c+=uShockC*exp(-sw*sw*.35)*(1.-smoothstep(10.,70.,uShock))*1.1*smoothstep(-3.,1.,d);
      // sombra y resplandor de la nave
      float o=length(vec2(L.x-uX,(d-.2)*.55)); c*=1.-.6*exp(-o*o*.6)*top; c+=neon(uHue)*exp(-o*1.1)*(.25+.35*uBass)*top;
      c*=mix(.45,1.,top);
      gl_FragColor=vec4(c,viewFade(d)*mix(.9,.94,top)); }`
});
// Estructura: rieles tubulares, espina y vigas en V
const strMat=new THREE.ShaderMaterial({
  uniforms:mkU('uS','uT','uBass','uKick','uWave','uHue'),transparent:true,
  vertexShader:`attribute vec2 aH; attribute vec2 aG; varying vec2 H,Gg; varying vec3 N,W;
    void main(){ H=aH; Gg=aG; N=normal; W=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
  fragmentShader:`uniform float uS,uT,uBass,uKick,uWave,uHue; varying vec2 H,Gg; varying vec3 N,W; ${GL_HUE}${GL_FADE}
    void main(){
      float d=Gg.x-uS; vec3 n=normalize(N),V=normalize(cameraPosition-W);
      vec3 c1=neon(H.x+.08), c2=neon(uHue+.5);
      float f=pow(1.-max(0.,dot(n,V)),2.5), l=max(0.,dot(n,normalize(vec3(.4,.8,.3))));
      vec3 metal=vec3(.02,.025,.05)+vec3(.07,.09,.14)*l+c2*f*.35;
      float run=pow(.5+.5*sin(Gg.x*.16-uT*9.),12.), w=d-uWave;
      vec3 glow=c1*(.5+uBass*.45+run*1.1+3.*exp(-w*w*.012)*(1.-smoothstep(80.,230.,uWave)));
      gl_FragColor=vec4(mix(metal,glow,Gg.y),viewFade(d)); }`
});
const roadMesh=new THREE.Mesh(new THREE.BufferGeometry(),roadMat);
const strMesh=new THREE.Mesh(new THREE.BufferGeometry(),strMat);
const tieMesh=new THREE.Mesh(new THREE.BufferGeometry(),strMat);
roadMesh.renderOrder=2; strMesh.renderOrder=1; tieMesh.renderOrder=1;
for(const m of [roadMesh,strMesh,tieMesh]){ m.frustumCulled=false; scene.add(m); }
const ROW_S=2, TIE_S=7;                                          // unidades entre filas de estructura / vigas

function buildTrackMeshes(){
  const {n,P,U,R,T,hue,en}=TRK, f=(a)=>new THREE.BufferAttribute(a,3);
  {                                                              // superficie
    const pos=new Float32Array(n*6),up=new Float32Array(n*6),l=new Float32Array(n*4),h=new Float32Array(n*4),ix=new Uint32Array((n-1)*6);
    for(let i=0;i<n;i++) for(let k=0;k<2;k++){
      const v=i*2+k,x=k?6:-6,o=i*3;
      for(let c=0;c<3;c++){ pos[v*3+c]=P[o+c]+R[o+c]*x; up[v*3+c]=U[o+c]; }
      l[v*2]=x;l[v*2+1]=S0+i;h[v*2]=hue[i];h[v*2+1]=en[i];
    }
    for(let i=0;i<n-1;i++) ix.set([i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2],i*6);
    const g=roadMesh.geometry; g.dispose(); const G2=roadMesh.geometry=new THREE.BufferGeometry();
    G2.setAttribute('position',f(pos));G2.setAttribute('aUp',f(up));
    G2.setAttribute('aL',new THREE.BufferAttribute(l,2));G2.setAttribute('aH',new THREE.BufferAttribute(h,2));
    G2.setIndex(new THREE.BufferAttribute(ix,1));
  }
  {                                                              // rieles + espina (anillos de 6 lados)
    const tubes=[[-6.25,.05,.24,1],[6.25,.05,.24,1],[0,-2.1,.5,0]],M=6,rows=Math.floor((n-1)/ROW_S)+1,vr=tubes.length*M;
    const pos=new Float32Array(rows*vr*3),nor=new Float32Array(rows*vr*3),h=new Float32Array(rows*vr*2),g2=new Float32Array(rows*vr*2),ix=new Uint32Array((rows-1)*vr*6);
    let w=0;
    for(let r=0;r<rows;r++){ const i=r*ROW_S,o=i*3;
      tubes.forEach((tb,ti)=>{ for(let k=0;k<M;k++){ const v=r*vr+ti*M+k,a=k/M*6.2832,ca=Math.cos(a),sa=Math.sin(a);
        for(let c=0;c<3;c++){ const nn=R[o+c]*ca+U[o+c]*sa; nor[v*3+c]=nn; pos[v*3+c]=P[o+c]+R[o+c]*tb[0]+U[o+c]*tb[1]+nn*tb[2]; }
        h[v*2]=hue[i];h[v*2+1]=en[i];g2[v*2]=S0+i;g2[v*2+1]=tb[3];
        if(r<rows-1){ const k2=(k+1)%M,A=v,B=r*vr+ti*M+k2,C=A+vr,D=B+vr; ix.set([A,B,C,B,D,C],w); w+=6; }
      }});
    }
    strMesh.geometry.dispose(); const g=strMesh.geometry=new THREE.BufferGeometry();
    g.setAttribute('position',f(pos));g.setAttribute('normal',f(nor));g.setAttribute('aH',new THREE.BufferAttribute(h,2));g.setAttribute('aG',new THREE.BufferAttribute(g2,2));
    g.setIndex(new THREE.BufferAttribute(ix,1)); strMesh.userData.per=vr*6;
  }
  {                                                              // vigas en V: riel → espina → riel
    const rows=Math.floor((n-1)/TIE_S),pos=[],nor=[],h=[],g2=[],ix=[];
    for(let r=0;r<rows;r++){ const i=r*TIE_S,o=i*3;
      for(const sx of [-1,1]){
        const b=pos.length/3,A=[6.1*sx,-.1],B=[.3*sx,-2.1],dx=B[0]-A[0],dy=B[1]-A[1],q=Math.hypot(dx,dy),nx=-dy/q,ny=dx/q;
        for(const e of [A,B]) for(const [a,t] of [[.13,-.16],[.13,.16],[-.13,.16],[-.13,-.16]]){
          for(let c=0;c<3;c++) pos.push(P[o+c]+R[o+c]*(e[0]+nx*a)+U[o+c]*(e[1]+ny*a)+T[o+c]*t);
          for(let c=0;c<3;c++) nor.push((R[o+c]*nx+U[o+c]*ny)*Math.sign(a)*.7+T[o+c]*Math.sign(t)*.7);
          h.push(hue[i],en[i]); g2.push(S0+i,e===A?.35:0);
        }
        for(let k=0;k<4;k++){ const k2=(k+1)%4; ix.push(b+k,b+k2,b+4+k,b+k2,b+4+k2,b+4+k,b+k,b+4+k,b+k2,b+k2,b+4+k,b+4+k2); }
      }
    }
    tieMesh.geometry.dispose(); const g=tieMesh.geometry=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
    g.setAttribute('aH',new THREE.Float32BufferAttribute(h,2));g.setAttribute('aG',new THREE.Float32BufferAttribute(g2,2));
    g.setIndex(ix); tieMesh.userData.per=96;
  }
}
function windowTrack(s){                                         // la GPU solo dibuja el tramo visible
  const a=Math.max(0,s-BEHIND-S0),b=s+VIEW-S0;
  const set=(m,st,per)=>{ const r0=Math.floor(a/st),r1=Math.ceil(b/st); m.geometry.setDrawRange(r0*per,(r1-r0)*per); };
  set(roadMesh,1,6); set(strMesh,ROW_S,strMesh.userData.per); set(tieMesh,TIE_S,tieMesh.userData.per);
}

// ── ESCENARIO: aros, monolitos-ecualizador y estelas de velocidad ──
const hoopGeo=new THREE.TorusGeometry(13.5,.2,4,6); hoopGeo.rotateZ(Math.PI/6);
const hoopMat=new THREE.ShaderMaterial({
  uniforms:mkU('uS','uT','uBass','uKick','uWave'),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  vertexShader:`attribute vec3 aI; uniform float uS,uT,uKick,uBass; varying vec3 I; varying float A;
    void main(){ I=aI; vec3 p=position; A=atan(p.y,p.x);
      float r=.35*sin(aI.x*.011+uT*.35)+(aI.z>.5?uT*.5:0.), c=cos(r),s=sin(r); p.xy=mat2(c,s,-s,c)*p.xy;
      p.xy*=(aI.z>.5?1.22:1.)*(1.+uKick*.05); if(aI.z>.5) p.z*=3.;
      p.y+=2.5; gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(p,1.); }`,
  fragmentShader:`uniform float uS,uT,uBass,uKick,uWave; varying vec3 I; varying float A; ${GL_HUE}${GL_FADE}
    void main(){ float d=I.x-uS,w=d-uWave;
      float seg=smoothstep(.35,.5,abs(fract(A*.95493+.5+uT*.25)-.5)*2.);
      vec3 c=mix(neon(I.y),neon(I.y+.42),seg)*(.3+uBass*.45+1.6*exp(-w*w*.01)*(1.-smoothstep(80.,230.,uWave))+(I.z>.5?1.3:0.));
      gl_FragColor=vec4(c*viewFade(d)*smoothstep(-16.,4.,d),1.); }`
});
const towGeo=new THREE.CylinderGeometry(.72,1,1,6,1); towGeo.translate(0,.5,0);
const towMat=new THREE.ShaderMaterial({
  uniforms:mkU('uS','uT','uBands','uHue','uKick'),
  vertexShader:`attribute vec4 aI; varying vec4 I; varying vec3 N,W; varying float Y,Hh;
    void main(){ I=aI; Y=position.y; vec4 w=instanceMatrix*vec4(position,1.); W=w.xyz; Hh=length(instanceMatrix[1].xyz);
      N=normalize(mat3(instanceMatrix)*(normal/vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz))));
      gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader:`uniform float uS,uT,uBands[8],uHue,uKick; varying vec4 I; varying vec3 N,W; varying float Y,Hh; ${GL_HUE}${GL_FADE}
    void main(){ float d=I.x-uS; if(d>425.) discard;
      vec3 n=normalize(N),V=normalize(cameraPosition-W); float f=pow(1.-max(0.,dot(n,V)),3.);
      float b=uBands[int(I.z+.5)]; vec3 c1=neon(I.y+.42),c2=neon(I.y);
      float row=Y*Hh/1.7, on=step((floor(row)+.5)*1.7/Hh,b*.95+.06), bar=smoothstep(.12,.2,fract(row))*(1.-smoothstep(.62,.7,fract(row)));
      vec3 c=vec3(.004,.005,.014)+c2*f*.22+mix(c1,c2,Y)*mix(bar,.45,smoothstep(.2,.6,fwidth(row)))*(on*(.32+Y*.6)+.012);
      c+=c1*smoothstep(.985,1.,Y)*(.4+uKick*.6);
      gl_FragColor=vec4(c*viewFade(d),1.); }`
});
let hoops=null,towers=null;
const strkMat=new THREE.ShaderMaterial({
  uniforms:mkU('uS','uSpd','uHue','uHigh'),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  vertexShader:`attribute vec3 aT; attribute vec2 aI; uniform float uS,uSpd; varying float D,E;
    void main(){ D=aI.x-uS; E=aI.y; vec3 p=position+aT*aI.y*(1.+uSpd*uSpd*5.); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
  fragmentShader:`uniform float uHue,uHigh,uSpd; varying float D,E; ${GL_HUE}
    void main(){ float a=(1.-smoothstep(120.,230.,D))*smoothstep(-25.,0.,D)*E; gl_FragColor=vec4(mix(neon(uHue+.5),vec3(1.),.35)*a*(.35+uHigh*1.2),1.); }`
});
const strk=new THREE.LineSegments(new THREE.BufferGeometry(),strkMat); strk.frustumCulled=false; strk.renderOrder=3; scene.add(strk);

function rngOf(a){ return ()=>{ a=(a+0x6D2B79F5)|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function buildScenery(){
  const rnd=rngOf(Math.round(prof.dur*1000)),{n,en,hue,man,P}=TRK,f=mkF(),M=new THREE.Matrix4(),end=S0+n-60;
  for(const m of [hoops,towers]) if(m){ scene.remove(m); m.dispose(); }
  // aros: túnel donde la canción pega fuerte, en cada acrobacia, y un portal al cambiar de sección
  const H=[]; const idx=s=>Math.max(0,Math.min(n-1,Math.round(s-S0)));
  const gates=prof.sec.slice(1).map(x=>distAt(x.t0));
  for(const g of gates) H.push([g,1]);
  for(const m of man) if(!m.loop) H.push([m.s0,1]);
  for(let s=40;s<end;s+=16){
    const mv=man.some(m=>s>=m.s0&&s<=m.s0+m.len), leg=man.some(m=>m.loop&&((s>m.s0-40&&s<m.s0+m.len*.24)||(s>m.s0+m.len*.76&&s<m.s0+m.len+40)));
    if(leg) continue;                                            // entrada y salida del loop pasan juntas: ahí sin aros
    if((en[idx(s)]>.66||mv)&&H.every(h=>h[1]===0||Math.abs(h[0]-s)>9)) H.push([s,0]);
  }
  const hg=hoopGeo.clone(),hi=new Float32Array(H.length*3);
  hoops=new THREE.InstancedMesh(hg,hoopMat,Math.max(1,H.length)); hoops.count=H.length;
  H.forEach(([s,g],i)=>{ frameAt(s,f); frameMat(f,M).setPosition(f.p); hoops.setMatrixAt(i,M); hi.set([s,hue[idx(s+3)],g],i*3); });
  hg.setAttribute('aI',new THREE.InstancedBufferAttribute(hi,3)); hoops.frustumCulled=false; hoops.renderOrder=3; scene.add(hoops);
  // monolitos: nunca atraviesan la pista (se comprueba contra el trazo completo cercano)
  const tw=[],a=new THREE.Vector3(),dir=new THREE.Vector3(),pt=new THREE.Vector3();
  for(let s=0;s<end;s+=7){
    frameAt(s,f); const side=rnd()<.5?-1:1,h=26+rnd()*rnd()*90,w=1.6+rnd()*3.4,x=side*(24+rnd()*rnd()*85),y=-h*(.35+rnd()*.35);
    onTrack(f,x,y,a); dir.copy(f.u);
    let ok=true;
    for(let k=0;k<=4&&ok;k++){ pt.copy(a).addScaledVector(dir,h*k/4); const c=idx(s);
      for(let j=Math.max(0,c-420);j<Math.min(n,c+420);j+=6){ const dx=P[j*3]-pt.x,dy=P[j*3+1]-pt.y,dz=P[j*3+2]-pt.z; if(dx*dx+dy*dy+dz*dz<(19+w)*(19+w)){ ok=false; break; } } }
    if(!ok) continue;
    tw.push({m:frameMat(f,new THREE.Matrix4()).setPosition(a).scale(new THREE.Vector3(w,h,w)),i:[s,hue[idx(s)],Math.floor(rnd()*8),0]});
  }
  const tg=towGeo.clone(),ti=new Float32Array(tw.length*4);
  towers=new THREE.InstancedMesh(tg,towMat,Math.max(1,tw.length)); towers.count=tw.length;
  tw.forEach((t,i)=>{ towers.setMatrixAt(i,t.m); ti.set(t.i,i*4); });
  tg.setAttribute('aI',new THREE.InstancedBufferAttribute(ti,4)); towers.frustumCulled=false; scene.add(towers);
  // estelas de velocidad
  const N=Math.floor((end)/1.6),sp=new Float32Array(N*6),st=new Float32Array(N*6),si=new Float32Array(N*4);
  for(let i=0;i<N;i++){ const s=i*1.6; frameAt(s,f); const an=rnd()*6.283,r=9+rnd()*rnd()*40; onTrack(f,Math.cos(an)*r,Math.sin(an)*r+2,a);
    for(let k=0;k<2;k++){ sp.set([a.x,a.y,a.z],(i*2+k)*3); st.set([f.t.x,f.t.y,f.t.z],(i*2+k)*3); si.set([s,k],(i*2+k)*2); } }
  strk.geometry.dispose(); const g=strk.geometry=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(sp,3)); g.setAttribute('aT',new THREE.BufferAttribute(st,3)); g.setAttribute('aI',new THREE.BufferAttribute(si,2));
}

// ── CIELO: nebulosa horneada una vez en un cubemap (barato) + hoyo negro ──
{
  const rt=new THREE.WebGLCubeRenderTarget(512,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
  const s=new THREE.Scene(),cc=new THREE.CubeCamera(.1,10,rt);
  const m=new THREE.Mesh(new THREE.SphereGeometry(5,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,
    vertexShader:`varying vec3 P; void main(){ P=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`varying vec3 P; ${GL_NOISE}
      void main(){ vec3 d=normalize(P); vec3 w=vec3(fbm(d*2.+3.),fbm(d*2.+9.),fbm(d*2.+17.));
        float a=fbm(d*2.4+w*2.2), b=fbm(d*3.1+w.zxy*2.6+20.), band=exp(-pow(dot(d,normalize(vec3(.25,.9,.2)))*2.2,2.));
        float r=pow(smoothstep(.42,.85,a),1.6)*(.35+band), g=pow(smoothstep(.45,.85,b),1.7)*(.25+band);
        float dust=smoothstep(.45,.7,fbm(d*6.+w*3.)); r*=1.-dust*.6; g*=1.-dust*.4;
        gl_FragColor=vec4(r,g,band*fbm(d*14.)*.5,1.); }`}));
  s.add(m); cc.update(renderer,s); m.geometry.dispose(); m.material.dispose(); UN.uSky.value=rt.texture;
}
const skyMat=new THREE.ShaderMaterial({uniforms:mkU('uSky','uHue','uBass'),side:THREE.BackSide,depthWrite:false,depthTest:false,
  vertexShader:`varying vec3 P; void main(){ P=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader:`uniform samplerCube uSky; uniform float uHue,uBass; varying vec3 P; ${GL_HUE}
    void main(){ vec3 k=textureCube(uSky,P).rgb;
      vec3 c=vec3(.004,.004,.014)+neon(uHue+.08)*k.r*(.24+uBass*.16)+neon(uHue+.5)*k.g*.30+vec3(.5,.55,.8)*k.b*.10;
      gl_FragColor=vec4(c,1.); }`});
const sky=new THREE.Mesh(new THREE.SphereGeometry(1000,32,20),skyMat); sky.renderOrder=-10; sky.frustumCulled=false; scene.add(sky);
const stars=(()=>{ const N=2200,p=new Float32Array(N*3),a=new Float32Array(N),v=new THREE.Vector3(),r=rngOf(5);
  for(let i=0;i<N;i++){ v.set(r()*2-1,r()*2-1,r()*2-1).normalize().multiplyScalar(900); p.set([v.x,v.y,v.z],i*3); a[i]=r(); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(p,3)); g.setAttribute('aR',new THREE.BufferAttribute(a,1));
  const m=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:mkU('uT','uHigh','uPx'),transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,
    vertexShader:`attribute float aR; uniform float uT,uPx; varying float B; void main(){ B=pow(aR,7.)*1.6+.18; B*=.75+.25*sin(uT*(1.+aR*3.)+aR*90.); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_PointSize=(1.3+pow(aR,12.)*4.)*max(1.,uPx/900.); }`,
    fragmentShader:`varying float B; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(vec3(.85,.92,1.)*B*(1.-smoothstep(.1,.5,d)),1.); }`}));
  m.renderOrder=-9; m.frustumCulled=false; scene.add(m); return m; })();
// Hoyo negro al fondo: crece conforme avanza la canción
const holeMat=new THREE.ShaderMaterial({uniforms:mkU('uT','uHue','uBass','uKick'),transparent:true,depthWrite:false,depthTest:false,
  blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
  vertexShader:`varying vec2 v; void main(){ v=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader:`uniform float uT,uHue,uBass,uKick; varying vec2 v; ${GL_HUE}${GL_NOISE}
    float sw(float r,float a){ return .35+1.1*n3(vec3(cos(a+uT*.5/r)*r*7.,sin(a+uT*.5/r)*r*7.,r*16.)); }
    void main(){ float ti=.22; vec2 p=mat2(cos(ti),sin(ti),-sin(ti),cos(ti))*v; float r=length(p),a=atan(p.y,p.x);
      vec3 hot=mix(neon(uHue+.08),vec3(1.,.95,.85),.45), cold=neon(uHue+.14);
      float R=.2, inside=1.-smoothstep(R-.006,R+.004,r);
      float dop=1.+.75*(-p.x/max(r,.05));
      // disco lente: la parte de atrás se ve doblada por encima y por debajo
      float hr=r-R; float halo=exp(-hr*13.)*smoothstep(0.,.02,hr)*sw(r*1.4,a)*1.5+exp(-pow((r-R*1.06)*120.,2.))*2.4;
      vec3 c=mix(cold,hot,exp(-hr*14.))*halo*dop*(1.-inside);
      // disco frontal
      vec2 q=vec2(p.x,p.y*7.5); float rd=length(q),qa=atan(q.y,q.x);
      float disk=smoothstep(.23,.3,rd)*(1.-smoothstep(.45,.96,rd))*sw(rd,qa);
      float front=(p.y<0.?1.:1.-inside);
      vec3 dc=mix(hot*1.5,cold,smoothstep(.25,.75,rd))*disk*dop*1.6*front;
      c+=dc; c*=(1.+uBass*.5+uKick*.35)*(1.-smoothstep(.8,1.,r));
      gl_FragColor=vec4(c,max(inside,clamp(disk*front,0.,1.)*.6)); }`});
const hole=new THREE.Mesh(new THREE.PlaneGeometry(2,2),holeMat); hole.renderOrder=-8; hole.frustumCulled=false; scene.add(hole);

// ── NAVE: caza de carreras ────────────────────────────────────
const ship=new THREE.Group(); scene.add(ship);
const shipBody=new THREE.Group(); shipBody.scale.setScalar(.95); ship.add(shipBody);
{                                                                // estudio de luces neón que se refleja en el casco
  const s=new THREE.Scene(); s.background=new THREE.Color(0x03040a);
  const lamp=(c,k,x,y,z,w,h,d)=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k)})); m.position.set(x,y,z); s.add(m); };
  lamp(0xdfeaff,9,0,9,0,3,.2,14); lamp(0x18e0ff,8,-9,2,2,.2,3,12); lamp(0xff2aa8,8,9,1,-2,.2,3,12); lamp(0x6a4bff,5,0,-8,0,12,.2,12); lamp(0xffffff,5,0,3,10,9,.5,.2);
  const pm=new THREE.PMREMGenerator(renderer); scene.environment=pm.fromScene(s,.03).texture; scene.environmentIntensity=1.5; pm.dispose();
}
const sun=new THREE.DirectionalLight(0xcfe4ff,2.6); sun.position.set(3,10,6); shipBody.add(sun,sun.target);
const hullMat=new THREE.MeshPhysicalMaterial({clearcoat:1,clearcoatRoughness:.12});
const wingMat=new THREE.MeshPhysicalMaterial({clearcoat:.7,clearcoatRoughness:.2});
const darkMat=new THREE.MeshStandardMaterial({color:0x0b0d14,metalness:.9,roughness:.42});
const glassMat=new THREE.MeshPhysicalMaterial({color:0x05070c,metalness:.6,roughness:.05,clearcoat:1,envMapIntensity:1.8});
const neonMat=new THREE.MeshBasicMaterial(), neon2Mat=new THREE.MeshBasicMaterial();

function loft(sec,M,mat,x){                                       // casco por secciones superelípticas: [z, ancho, alto, y, cuadratura]
  const p=[],ix=[],sg=v=>v<0?-1:1;
  for(const [z,w,h,y,e] of sec) for(let k=0;k<=M;k++){ const a=k/M*Math.PI*2,c=Math.cos(a),s=Math.sin(a);
    p.push((x||0)+sg(c)*Math.pow(Math.abs(c),e)*w,y+sg(s)*Math.pow(Math.abs(s),e)*h,z); }
  for(let r=0;r<sec.length-1;r++) for(let k=0;k<M;k++){ const a=r*(M+1)+k,b=a+M+1; ix.push(a,b,a+1,a+1,b,b+1); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.setIndex(ix); g.computeVertexNormals();
  const n=g.attributes.normal;                                    // cierra la costura de normales
  for(let r=0;r<sec.length;r++){ const a=r*(M+1),b=a+M,v=new THREE.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize(); n.setXYZ(a,v.x,v.y,v.z); n.setXYZ(b,v.x,v.y,v.z); }
  mat.side=THREE.DoubleSide; const m=new THREE.Mesh(g,mat); shipBody.add(m); return m;
}
function plate(pts,th,mat){                                       // placa biselada: contorno en (x,z)
  const s=new THREE.Shape(pts.map(([x,z])=>new THREE.Vector2(x,-z)));
  const g=new THREE.ExtrudeGeometry(s,{depth:th,bevelEnabled:true,bevelThickness:.035,bevelSize:.035,bevelSegments:2}); g.rotateX(-Math.PI/2); g.translate(0,-th/2,0);
  return new THREE.Mesh(g,mat);
}
const tube=(pts,r,mat)=>new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)),false,'catmullrom',.1),Math.max(8,pts.length*6),r,6),mat);
loft([[-4.1,.015,.012,-.04,1],[-3.5,.13,.07,-.03,.9],[-2.5,.3,.16,0,.8],[-1.3,.47,.27,.05,.75],[-.2,.56,.36,.09,.75],[.9,.52,.36,.1,.7],[1.8,.4,.28,.08,.65],[2.1,.33,.2,.07,.6],[2.1,.01,.01,.07,1]],24,hullMat);
loft([[-1.95,.02,.01,.2,1],[-1.5,.17,.12,.24,1],[-.75,.27,.23,.31,1],[.0,.27,.22,.36,1],[.7,.18,.13,.38,1],[1.3,.03,.02,.38,1]],18,glassMat).visible=false;   // la cabina va abierta: ahí se sienta tu Mono
const CAB={y:.12,z:.15,r:.92};
{ const tina=new THREE.Mesh(new THREE.CylinderGeometry(CAB.r,.62,.62,24,1,true),darkMat); tina.position.set(0,CAB.y+.36,CAB.z); shipBody.add(tina); darkMat.side=THREE.DoubleSide;
  const aro=new THREE.Mesh(new THREE.TorusGeometry(CAB.r,.055,8,32),neonMat); aro.rotation.x=Math.PI/2; aro.position.set(0,CAB.y+.67,CAB.z); shipBody.add(aro);
  const borde=new THREE.Mesh(new THREE.TorusGeometry(CAB.r+.07,.1,8,32),hullMat); borde.rotation.x=Math.PI/2; borde.position.set(0,CAB.y+.6,CAB.z); shipBody.add(borde); }
const plumes=[],tips=[[-3.55,-.32,1.9],[3.55,-.32,1.9]];
for(const s of [-1,1]){
  const w=new THREE.Group(); w.rotation.z=-s*.1; shipBody.add(w);
  const wg=plate([[.4*s,-1.15],[1.25*s,-.35],[2.75*s,.75],[3.35*s,1.85],[2.9*s,1.75],[2.1*s,1.3],[1.3*s,1.6],[.4*s,1.5]],.07,wingMat); w.add(wg);
  w.add(tube([[.45*s,.06,-1.2],[1.25*s,.06,-.4],[2.77*s,.06,.72],[3.38*s,.06,1.88]],.028,neonMat));                    // filo de ala
  w.add(tube([[1.0*s,.09,1.25],[1.35*s,.09,.35],[2.3*s,.09,.95]],.016,neon2Mat));
  const fl=plate([[3.62*s,.2],[4.0*s,1.3],[3.95*s,2.5],[3.6*s,2.05],[3.5*s,1.1]],.06,hullMat); fl.position.y=.05; fl.rotation.z=s*.05; w.add(fl);   // winglet flotante
  w.add(tube([[3.58*s,.07,.3],[3.49*s,.07,1.1],[3.58*s,.07,2.0]],.022,neon2Mat));
  const cn=plate([[.2*s,-2.6],[1.15*s,-2.0],[1.05*s,-1.75],[.3*s,-2.0]],.04,wingMat); cn.rotation.z=s*.08; shipBody.add(cn);      // canard
  const fin=plate([[0,.4],[.75*s*0+.72,1.5],[.78,2.15],[.0,1.75]],.04,wingMat); fin.rotation.z=Math.PI/2-s*.42; fin.position.set(.5*s,.2,0); shipBody.add(fin);   // timón doble
  loft([[-.75,.2,.17,-.05,.7],[-.6,.27,.24,-.05,.7],[.5,.3,.27,-.04,.75],[1.7,.29,.26,-.02,.9],[2.25,.23,.22,0,1]],18,darkMat,.82*s);
  const ri=new THREE.Mesh(new THREE.TorusGeometry(.23,.045,8,24),neonMat); ri.position.set(.82*s,0,2.27); shipBody.add(ri);
  const inn=new THREE.Mesh(new THREE.RingGeometry(.05,.17,20),neon2Mat); inn.position.set(.82*s,-.05,-.77); inn.rotation.y=Math.PI; shipBody.add(inn);
  for(const [r,L,core] of [[.24,1,0],[.12,.72,1]]){
    const g=new THREE.CylinderGeometry(.02,r,1,16,12,true); g.rotateX(Math.PI/2); g.translate(0,0,.5);
    const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:Object.assign(mkU('uT','uBass'),{uC:{value:new THREE.Color()},uK:{value:core},uL:{value:1}}),
      transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
      vertexShader:`varying float z; varying vec3 N,V; void main(){ z=position.z; N=normalMatrix*normal; vec4 m=modelViewMatrix*vec4(position,1.); V=-m.xyz; gl_Position=projectionMatrix*m; }`,
      fragmentShader:`uniform float uT,uK,uBass; uniform vec3 uC; varying float z; varying vec3 N,V;
        void main(){ float f=abs(dot(normalize(N),normalize(V))), d=.75+.25*sin(z*30.-uT*60.);
          vec3 c=mix(uC,vec3(1.),uK*.7)*pow(1.-z,1.6)*d*mix(pow(f,1.5),1.,uK)*(1.3+uBass*1.4); gl_FragColor=vec4(c,1.); }`}));
    m.position.set(.82*s,0,2.25); m.userData.L=L; m.renderOrder=5; shipBody.add(m); plumes.push(m);
  }
}
shipBody.add(tube([[0,.09,-3.3],[0,.2,-2.1]],.018,neonMat));

// estelas de las puntas de ala: siguen el trazo por donde de verdad pasaste
const TR_N=46, trGeo=new THREE.BufferGeometry(), trPos=new Float32Array(TR_N*4*3), trA=new Float32Array(TR_N*4);
{ const ix=[]; for(let w=0;w<2;w++) for(let i=0;i<TR_N;i++){ const v=(w*TR_N+i)*2; trA[v]=trA[v+1]=Math.pow(1-i/(TR_N-1),1.6); if(i<TR_N-1) ix.push(v,v+1,v+2,v+1,v+3,v+2); }
  trGeo.setAttribute('position',new THREE.BufferAttribute(trPos,3).setUsage(THREE.DynamicDrawUsage)); trGeo.setAttribute('aA',new THREE.BufferAttribute(trA,1)); trGeo.setIndex(ix); }
const trMat=new THREE.ShaderMaterial({uniforms:{uC:{value:new THREE.Color()},uSpd:UN.uSpd},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
  vertexShader:`attribute float aA; varying float a; void main(){ a=aA; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
  fragmentShader:`uniform vec3 uC; uniform float uSpd; varying float a; void main(){ gl_FragColor=vec4(uC*a*(.25+uSpd*.55),1.); }`});
const trail=new THREE.Mesh(trGeo,trMat); trail.frustumCulled=false; trail.renderOrder=4; scene.add(trail);
const hist=[]; const fT=mkF(), vT=new THREE.Vector3();
function tickTrail(s,x,roll){
  if(hist.length&&s<hist[0].s) hist.length=0;
  if(!hist.length||s-hist[0].s>.34) hist.unshift({s,x,roll}); if(hist.length>TR_N) hist.length=TR_N;
  for(let i=0;i<TR_N;i++){ const h=i===0?{s,x,roll}:(hist[Math.min(i,hist.length-1)]||{s,x,roll}); frameAt(h.s-1.4,fT); const c=Math.cos(h.roll),q=Math.sin(h.roll);
    for(let w=0;w<2;w++) for(let k=0;k<2;k++){ const lx=(w?1:-1)*(3.4+k*.13); onTrack(fT,h.x+lx*c,1.0+lx*q-.2,vT); trPos.set([vT.x,vT.y,vT.z],((w*TR_N+i)*2+k)*3); } }
  trGeo.attributes.position.needsUpdate=true;
}

// ── BLOQUES: una sola llamada de dibujo por tipo ──────────────
const BMAX=260, VIEW_B=270, BLOCK_VS=`attribute vec4 aI; uniform float uS; varying vec3 C,N,W,P; varying float D;
    void main(){ C=aI.yzw; D=aI.x-uS; P=position; vec3 p=position*smoothstep(${VIEW_B}.,205.,D); vec4 w=instanceMatrix*vec4(p,1.); W=w.xyz; N=mat3(instanceMatrix)*normal; gl_Position=projectionMatrix*viewMatrix*w; }`;
const pillGeo=(()=>{ const w=2.9,d=1.7,r=.5,x=-w/2,y=-d/2,s=new THREE.Shape();
  s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+d-r);s.quadraticCurveTo(x+w,y+d,x+w-r,y+d);s.lineTo(x+r,y+d);s.quadraticCurveTo(x,y+d,x,y+d-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
  const g=new THREE.ExtrudeGeometry(s,{depth:.34,bevelEnabled:true,bevelThickness:.13,bevelSize:.13,bevelSegments:3,curveSegments:5}); g.rotateX(-Math.PI/2); g.translate(0,.2,0); return g; })();
const mineGeo=(()=>{ const gs=[]; for(const [x,h,r] of [[-.95,1.5,.55],[0,2.3,.75],[.95,1.5,.55]]){ const g=new THREE.ConeGeometry(r,h,4,1).toNonIndexed(); g.rotateY(Math.PI/4); g.translate(x,h/2,0); gs.push(g); }
  const p=[]; for(const g of gs) p.push(...g.attributes.position.array); const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.computeVertexNormals(); return g; })();
const pillMat=new THREE.ShaderMaterial({uniforms:mkU('uS','uT','uBass','uKick'),vertexShader:BLOCK_VS,
  fragmentShader:`uniform float uT,uBass,uKick; varying vec3 C,N,W,P; varying float D;
    void main(){ vec3 n=normalize(N),V=normalize(cameraPosition-W); float f=pow(1.-max(0.,dot(n,V)),2.);
      vec2 e=vec2(1.55,.95)-abs(P.xz); float ed=min(e.x,e.y), top=step(.5,P.y);
      float core=smoothstep(.12,.5,ed), rim=1.-smoothstep(.05,.26,ed), sc=.85+.15*sin(P.x*5.-uT*7.);
      vec3 c=C*(.62+core*.5*sc+uBass*.2+uKick*.2)+mix(C,vec3(1.),.3)*(rim*top*1.1+f*.25);
      gl_FragColor=vec4(c,1.); }`});
const mineMat=new THREE.ShaderMaterial({uniforms:mkU('uS','uT','uKick'),vertexShader:BLOCK_VS,
  fragmentShader:`uniform float uT,uKick; varying vec3 C,N,W,P; varying float D;
    void main(){ vec3 n=normalize(N),V=normalize(cameraPosition-W); float f=pow(1.-max(0.,dot(n,V)),1.6);
      float b=smoothstep(.0,.06,abs(fract(P.y*2.2-uT*.8)-.5)-.42);
      vec3 c=vec3(.03,.03,.04)+vec3(.12,.12,.15)*max(0.,n.y+.3)+vec3(1.,.05,.14)*(f*1.1+b*1.3+exp(-P.y*5.)*1.1);
      gl_FragColor=vec4(c,1.); }`});
const mkInst=(geo,mat)=>{ const m=new THREE.InstancedMesh(geo,mat,BMAX); m.aI=new THREE.InstancedBufferAttribute(new Float32Array(BMAX*4),4).setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aI',m.aI);
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.count=0; m.frustumCulled=false; scene.add(m); return m; };
const pills=mkInst(pillGeo,pillMat), mines=mkInst(mineGeo,mineMat);

// ── PARTÍCULAS: 100 % en la GPU, un solo búfer que se recicla ─
const PN=640,pp=new Float32Array(PN*3),pv=new Float32Array(PN*3),pc=new Float32Array(PN*4).fill(-99),pGeo=new THREE.BufferGeometry();
pGeo.setAttribute('position',new THREE.BufferAttribute(pp,3)); pGeo.setAttribute('aV',new THREE.BufferAttribute(pv,3)); pGeo.setAttribute('aC',new THREE.BufferAttribute(pc,4));
const pPts=new THREE.Points(pGeo,new THREE.ShaderMaterial({uniforms:mkU('uT','uPx'),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  vertexShader:`attribute vec3 aV; attribute vec4 aC; uniform float uT,uPx; varying vec4 c;
    void main(){ float a=(uT-aC.w)/.75; c=vec4(aC.rgb,1.-a); vec4 m=viewMatrix*vec4(position+aV*(uT-aC.w),1.); gl_Position=(a<0.||a>1.)?vec4(2.,2.,2.,1.):projectionMatrix*m; gl_PointSize=max(1.5,uPx*.42*(1.-a)/-m.z); }`,
  fragmentShader:`varying vec4 c; void main(){ float d=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4((c.rgb*1.6+pow(max(0.,1.-d),4.))*max(0.,1.-d)*c.a,1.); }`}));
pPts.frustumCulled=false; pPts.renderOrder=6; scene.add(pPts);
let pHead=0; const _c=new THREE.Color();
function burst(pos,fwd,hex,n){
  _c.setHex(hex); const sp=curV*.8;
  for(let i=0;i<n;i++){ const k=pHead; pHead=(pHead+1)%PN; pp.set([pos.x,pos.y,pos.z],k*3);
    pv.set([fwd.x*sp+(Math.random()-.5)*26,fwd.y*sp+(Math.random()-.5)*26,fwd.z*sp+(Math.random()-.5)*26],k*3); pc.set([_c.r,_c.g,_c.b,UN.uT.value-Math.random()*.08],k*4); }
  for(const a of ['position','aV','aC']) pGeo.attributes[a].needsUpdate=true;
}


// ── PILAS DE COLORES (estilo Audiosurf) ───────────────────────
// Cada píldora capturada cae en la columna de su carril. Grupos conectados de 3+ del
// mismo color se limpian; al caer el resto puede formarse una CADENA.
const PAL=[0xff2058,0x14ff6e,0xffd000,0x00d0ff];   // neón: canales más puros   // 4 colores: más cruces, más cadenas
const BC=3, BR=7;
let board=[[],[],[]], ghosts=[], clusters=0, badHits=0;

function resetBoard(){ board=[[],[],[]]; ghosts=[]; clusters=0; badHits=0; }

function findClusters(){
  const seen=new Set(), out=[];
  for(let c=0;c<BC;c++) for(let r=0;r<board[c].length;r++){
    if(seen.has(c*100+r)) continue;
    const col=board[c][r], grp=[], st=[[c,r]]; seen.add(c*100+r);
    while(st.length){
      const [x,y]=st.pop(); grp.push([x,y]);
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
        const nx=x+dx, ny=y+dy;
        if(nx<0||nx>=BC||ny<0||ny>=board[nx].length||seen.has(nx*100+ny)||board[nx][ny]!==col) continue;
        seen.add(nx*100+ny); st.push([nx,ny]);
      }
    }
    if(grp.length>=3) out.push({col,cells:grp});
  }
  return out;
}

function resolveBoard(){
  let chain=0, total=0, bonus=0;
  for(;;){
    const cl=findClusters(); if(!cl.length) break;
    chain++;
    const rm=new Set();
    for(const g of cl){
      clusters++; total+=g.cells.length; bonus+=g.cells.length*g.cells.length*20*chain;
      for(const [c,r] of g.cells){ rm.add(c*100+r); ghosts.push({c,r,col:g.col,t:0}); }
    }
    for(let c=0;c<BC;c++) board[c]=board[c].filter((_,r)=>!rm.has(c*100+r));
  }
  return {chain,total,bonus};
}

function boardPush(lane,col){
  const c=Math.max(0,Math.min(BC-1,lane));
  board[c].push(col);
  if(board[c].length>BR) board[c].shift();        // columna llena: se pierde la de abajo
  return resolveBoard();
}
// Tablero 3D: 21 casillas + destellos, todo en una sola llamada de dibujo.
// Fila 0 = la más cercana a la cámara; la pila crece hacia la nave.
const BOARD_D0=7.6, BOARD_DZ=.95, GH_N=24, BD_N=BC*BR+GH_N;
const bdGeo=new THREE.PlaneGeometry(3.1,.84); bdGeo.rotateX(-Math.PI/2);
const bdI=new THREE.InstancedBufferAttribute(new Float32Array(BD_N*4),4).setUsage(THREE.DynamicDrawUsage); bdGeo.setAttribute('aI',bdI);
const bdMesh=new THREE.InstancedMesh(bdGeo,new THREE.ShaderMaterial({uniforms:mkU('uT','uKick'),transparent:true,depthWrite:false,side:THREE.DoubleSide,
  vertexShader:`attribute vec4 aI; varying vec4 I; varying vec2 v; void main(){ I=aI; v=(uv-.5)*vec2(3.1,.84); gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.); }`,
  fragmentShader:`uniform float uT,uKick; varying vec4 I; varying vec2 v;
    void main(){ vec2 q=abs(v)-vec2(1.48,.36)+.2; float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.2, w=fwidth(d);
      float in_=1.-smoothstep(-w,w,d), ln=1.-smoothstep(.02,.02+w*1.5,abs(d+.04));
      if(I.w<-.5){ gl_FragColor=vec4(I.rgb,ln*.4+in_*.05); return; }                            // casilla vacía
      if(I.w<.5){ vec3 c=I.rgb*(.62+.3*smoothstep(.36,-.36,v.y)+uKick*.2)+vec3(1.)*ln*.6; gl_FragColor=vec4(c,in_*.95); return; }   // llena
      float a=2.-I.w; gl_FragColor=vec4(I.rgb*1.5+1.2*a,in_*a); }`}),BD_N);
bdMesh.frustumCulled=false; bdMesh.renderOrder=4; bdMesh.visible=false; scene.add(bdMesh);
const fB=mkF(),mB=new THREE.Matrix4(),vB=new THREE.Vector3(),scB=new THREE.Vector3(),ZERO=new THREE.Matrix4().makeScale(0,0,0);
function drawBoard(dt){
  bdMesh.visible=true; const rows=[];
  for(let r=0;r<BR;r++) rows.push(frameAt(curS-BOARD_D0+r*BOARD_DZ,mkF()));
  const put=(i,c,r,h,k,hex,st)=>{ const f=rows[r]; frameMat(f,mB).setPosition(onTrack(f,LANE_X[c],h,vB)).scale(scB.set(k,1,k)); bdMesh.setMatrixAt(i,mB); _c.setHex(hex); bdI.setXYZW(i,_c.r,_c.g,_c.b,st); };
  let i=0;
  for(let c=0;c<BC;c++){ const danger=board[c].length>=BR-1;
    for(let r=0;r<BR;r++,i++){ const on=r<board[c].length; put(i,c,r,.12,1,on?PAL[board[c][r]]:(danger?0xff2244:0x9fc8ff),on?0:-1); } }
  for(let g=ghosts.length-1;g>=0;g--){ ghosts[g].t+=dt; if(ghosts[g].t>.4) ghosts.splice(g,1); }
  for(let g=0;g<GH_N;g++,i++){ const o=ghosts[g]; if(!o||o.r>=BR){ bdMesh.setMatrixAt(i,ZERO); continue; } const p=o.t/.4; put(i,o.c,o.r,.15+p*2.2,1+p*.3,PAL[o.col],1+p); }
  bdMesh.instanceMatrix.needsUpdate=true; bdI.needsUpdate=true;
}
function hideBoard(){ bdMesh.visible=false; }


// ── BLOQUES EN JUEGO ──────────────────────────────────────────
const fA=mkF(),mA=new THREE.Matrix4(),vA=new THREE.Vector3();
let bLo=0,bHi=0,bDirty=true;                                      // ventana [bLo,bHi) de bloques visibles
function prepBeats(){ for(const b of beats){ b.D=distAt(b.time); b.dead=false; } bLo=0; bHi=0; bDirty=true; }
function drawBlocks(){
  while(bHi<beats.length&&beats[bHi].D-curS<VIEW_B){ bHi++; bDirty=true; }
  while(bLo<bHi&&(beats[bLo].dead&&beats[bLo].D<curS)){ bLo++; }
  if(!bDirty) return; bDirty=false;
  let np=0,nm=0;
  for(let i=bLo;i<bHi;i++){ const b=beats[i]; if(b.dead&&!b.missed) continue;
    const M=b.grey?mines:pills,k=b.grey?nm++:np++; if(k>=BMAX) break;
    frameAt(b.D,fA); frameMat(fA,mA).setPosition(onTrack(fA,LANE_X[b.lane],b.grey?.05:.35,vA)); M.setMatrixAt(k,mA);
    _c.setHex(b.grey?0xff2244:PAL[b.colorIdx%4]); M.aI.setXYZW(k,b.D,_c.r,_c.g,_c.b); }
  pills.count=Math.min(np,BMAX); mines.count=Math.min(nm,BMAX);
  for(const M of [pills,mines]){ M.instanceMatrix.needsUpdate=true; M.aI.needsUpdate=true; }
}
const flash=(hex,k)=>{ finalPass.uniforms.uFlash.value.setHex(hex).multiplyScalar(k); };
function missFlash(){ flash(0xff0033,.4); }

function hitTest(){
  const lane=Math.max(0,Math.min(2,Math.round(laneX/LANE_X[2])+1));   // solo cuenta el carril donde VA la nave: ya no se agarran dos a la vez
  for(let i=bLo;i<bHi;i++){
    const b=beats[i]; if(b.dead) continue;
    const d=b.D-curS; if(d>HIT_Z) break;
    const dx=Math.abs(LANE_X[b.lane]-laneX);
    if(b.grey?(d<1.9&&dx<1.55):(b.lane===lane&&dx<HIT_X)){
      b.dead=true; bDirty=true; frameAt(b.D,fA); onTrack(fA,LANE_X[b.lane],.8,vA);
      if(b.grey){ pil?.premio('pico'); burst(vA,fA.t,0xff2244,26); combo=0; mult=1; badHits++; shk=1.6; missFlash(); evMono('pico'); showCombo('¡PICOS!'); updateHUD(); continue; }
      burst(vA,fA.t,PAL[b.colorIdx%4],16);
      pil?.premio('bien'); combo++; hits++; if(combo>maxCombo) maxCombo=combo;
      mult=Math.min(8,1+Math.floor(combo/5)); score+=(b.pts||100)*mult;
      const res=boardPush(b.lane,b.colorIdx%4);
      if(res.total){ pil?.premio('racimo',res.total);
        score+=res.bonus*mult; const hex=ghosts.length?PAL[ghosts[ghosts.length-1].col]:0xffffff;
        UN.uShock.value=0; UN.uShockC.value.setHex(hex); flash(hex,.08+.07*res.chain); shk=Math.max(shk,.5+.3*res.chain); chroma=1; evMono('racimo');
        showCombo(res.chain>1?('CADENA x'+res.chain+' · '+res.total):(res.total+'× CLUSTER'));
      }else if(combo%10===0){ evMono('combo'); showCombo(combo+'× COMBO!'); }
      updateHUD(); continue;
    }
    if(d<-HIT_Z){ b.dead=true; if(!b.grey){ b.missed=true; pil?.premio('pierde'); evMono('pierde'); misses++; combo=0; mult=1; missFlash(); updateHUD(); } }
  }
}

// ── NAVE Y CÁMARA ─────────────────────────────────────────────
let shk=0,chroma=0,shipRoll=0,shipYaw=0;
const fS=mkF(),fC=mkF(),fL=mkF(),mS=new THREE.Matrix4(),vC=new THREE.Vector3(),vL=new THREE.Vector3();
function tickShip(dt,auto){
  const tx=auto?Math.sin(UN.uT.value*.55)*2.6:pil?LANE_X[pil.carril]:auto?Math.sin(UN.uT.value*.55)*2.6:(ctrlMode==='mouse'?mouseTarget():(ctrlMode==='swipe'?dragX:ctrlMode==='stick'?stickX*LANE_X[2]:LANE_X[laneTarget]));
  const dx=tx-laneX;
  laneX+=dx*(auto?1-Math.exp(-dt*3):pil?1-Math.exp(-dt/pil.mano):ctrlMode!=='arrows'?1-Math.pow(.8,dt*60):1-Math.pow(.0004,dt));
  shipRoll+=(Math.max(-1,Math.min(1,-dx*.36))-shipRoll)*(1-Math.exp(-dt*11));
  shipYaw+=(Math.max(-.3,Math.min(.3,-dx*.1))-shipYaw)*(1-Math.exp(-dt*10));
  frameAt(curS,fS); const h=1.05+Math.sin(UN.uT.value*2.6)*.06;
  ship.matrixAutoUpdate=false; frameMat(fS,ship.matrix).setPosition(onTrack(fS,laneX,h,vA)); ship.matrixWorldNeedsUpdate=true;
  shipBody.rotation.set(.03-rtBass*.03,shipYaw,shipRoll);
  const L=1.1+UN.uSpd.value*1.5+rtBass*1.7;
  for(const p of plumes){ p.scale.set(1,1,L*p.userData.L*(1+Math.sin(UN.uT.value*50+p.position.x)*.06)); p.material.uniforms.uC.value.copy(plumeC); }
  tickTrail(curS,laneX,shipRoll);
}
function tickCam(dt,orbit){
  shk*=Math.exp(-dt*5); const k=shk+rtBass*.10+UN.uKick.value*.06, J=()=>(Math.random()-.5)*k*.5;
  const far=UN.uSpd.value;
  frameAt(curS-camBack,fC); frameAt(curS+24,fL); frameAt(curS-2,fA);
  let x=laneX*.3,up=camUp;
  if(orbit){ x=Math.sin(UN.uT.value*.23)*6; up=camUp-1.6+Math.sin(UN.uT.value*.31)*1.4; }
  // mezcla: casi rígida a la nave (nunca se sale de cuadro, ni de cabeza) + un poco de la curva real, que da el vaivén
  onTrack(fC,x+J(),up+J(),vC); vA.copy(fS.p).addScaledVector(fS.t,-camBack).addScaledVector(fS.r,x).addScaledVector(fS.u,up); vC.lerp(vA,.8);
  onTrack(fL,laneX*.12,1.2,vL); vA.copy(fS.p).addScaledVector(fS.t,24).addScaledVector(fS.r,laneX*.12).addScaledVector(fS.u,1.2); vL.lerp(vA,.72);
  cam.position.copy(vC); cam.up.copy(fA.u); cam.lookAt(vL);
  const fv=cam.userData.fov+Math.max(0,far-.6)*9;                 // la velocidad abre el lente
  cam.fov+=(fv-cam.fov)*(1-Math.exp(-dt*3)); cam.updateProjectionMatrix();
  // cielo y hoyo negro viajan con la cámara
  sky.position.copy(vC); stars.position.copy(vC);
  const pr=songDur>0&&phase!=='menu'?Math.min(1,curT/songDur):.35;
  hole.position.set(vC.x-90,vC.y+150,vC.z-800); hole.scale.setScalar(190+pr*pr*330); hole.lookAt(vC);
}


// ── TU MONO AL VOLANTE ────────────────────────────────────────
const MO={m:null,mira:Math.PI,feliz:0,pena:0,susto:0,brinco:0,volt:0,toca:0,habla:0,ojea:0,sig:5}, vD=new THREE.Vector3(), silla=new THREE.Group(), lomo=new THREE.Group(), mR=new THREE.Matrix4(); silla.matrixAutoUpdate=false; silla.add(lomo); monoScene.add(silla);
{ const {m,alto,cx}=opt.mono(), k=2.95/alto; lomo.add(m.grupo); m.grupo.scale.multiplyScalar(k); m.grupo.position.set(0,0,0); lomo.position.set(0,CAB.y+.02,CAB.z); MO.m=m; MO.base=m.grupo.scale.clone(); }
// No voltea por cada cosita: junta 3 picos, 5 que se le escaparon o 5 combos, y con un respiro entre una y otra
const cuenta={pico:0,pierde:0,combo:0}, DICHOS={pico:['¡ay, ay, ay!','¡esos pican!','¡cuidado!'],pierde:['oh oh…','oh oh, se nos van','¡oh oh!'],combo:['¡eso!','¡vamos!','¡wiiii!','¡otra, otra!'],gana:['¡lo logramos!'],pocos:['uf… otra vez, ¿no?']};
function dice(x,s){ const e=G('dice'); e.textContent=x; e.classList.add('on'); MO.habla=s||1.5; }
function voltea(q,s){ MO.volt=s; MO.lado=Math.random()<.5?-1:1; MO.toca=UN.uT.value+7; if(q==='combo'||q==='gana'){ MO.feliz=s; MO.pena=0; } else { MO.pena=s; MO.feliz=0; } dice(opt.escribe(DICHOS[q][Math.random()*DICHOS[q].length|0]),s); if(!mudoAqui) opt.voz(q==='pico'?'dolor':q==='pierde'||q==='pocos'?'ohoh':'euforia'); }
function evMono(q){
  if(q==='gana'||q==='pocos') return voltea(q,4); if(q==='pico') MO.susto=1; if(q==='racimo'||q==='combo'){ MO.brinco=.5; q='combo'; }
  if(++cuenta[q]<(q==='pico'?3:5)||UN.uT.value<MO.toca) return; cuenta.pico=cuenta.pierde=cuenta.combo=0; voltea(q,1.5);
}
function tickMono(dt){
  const m=MO.m,t=UN.uT.value,g=m.grupo,p=opt.pose(); MO.feliz=Math.max(0,MO.feliz-dt); MO.susto=Math.max(0,MO.susto-dt*1.1); MO.ojea=Math.max(0,MO.ojea-dt); for(const k of ['pena','brinco','volt']) MO[k]=Math.max(0,MO[k]-dt); if(phase!=='playing') MO.sig-=dt;
  if(MO.habla>0){ MO.habla-=dt; vD.set(0,CAB.y+3.5,CAB.z).applyMatrix4(silla.matrix).project(cam); const e=G('dice'); e.style.left=Math.max(70,Math.min(innerWidth-70,(vD.x*.5+.5)*innerWidth))+'px'; e.style.top=Math.max(90,(-vD.y*.5+.5)*innerHeight)+'px'; if(MO.habla<=0) e.classList.remove('on'); }
  const juega=phase==='playing', acro=juega&&TRK.man.some(k=>curS>k.s0-10&&curS<k.s0+k.len), feliz=MO.feliz>0, pena=MO.pena>0, susto=MO.susto>.15;
  if(MO.sig<0){ MO.ojea=juega?0:3.2; MO.sig=4.5+Math.random()*4; }                       // de vez en cuando voltea a verte
  const ve=MO.volt>0||MO.ojea>0&&!juega||phase==='ended', meta=ve?(MO.lado||(MO.lado=Math.random()<.5?-1:1))*.32:Math.PI*(MO.lado||1); if(!ve&&Math.abs(MO.mira-meta)<.05) { MO.lado=Math.random()<.5?-1:1; MO.mira=Math.PI*MO.lado; }
  MO.mira+=((ve?meta:Math.PI*(MO.lado||1))-MO.mira)*(1-Math.exp(-dt*9)); g.rotation.set(0,MO.mira,0);
  const br=feliz?Math.abs(Math.sin(t*9))*.22:MO.brinco>0?Math.sin(MO.brinco*2*Math.PI)*.14:0, resp=Math.sin(t*2.6)*.015+rtBass*.05;
  g.position.y=br; g.scale.set(MO.base.x*(1-resp*.4),MO.base.y*(1+resp),MO.base.z*(1-resp*.4));
  lomo.rotation.set(-.10*Math.max(0,UN.uSpd.value-.7)+(susto?.16:0),0,-shipRoll*.45+(susto?Math.sin(t*50)*.05:0));
  p.ladea=Math.sin(t*2.2)*.07+shipRoll*.25; p.cabeceo=susto?-.15:Math.sin(t*4)*.05*(.4+rtBass); opt.articula(m,p);
  const arriba=acro||feliz?2.2+Math.sin(t*14)*.35:susto?1.7:.5+Math.sin(t*2.6)*.08; for(const b of m.brazos) b.g.rotation.z+=((b.base+b.ph*arriba)-b.g.rotation.z)*(1-Math.exp(-dt*12));
  m.alas.forEach(x=>x.g.rotation.y=x.sx*(.5+Math.sin(t*(acro?22:9))*.4)); if(m.cola) m.cola.rotation.y=Math.sin(t*5)*.3;
  const pest=t%3.3<.12?.1:susto?1.4:feliz?.9:1; m.ojos.forEach(o=>o.scale.y=pest); opt.pupilas(m,susto||pena?.5:feliz||acro?1.5:1.25);
  const boca=pena?'sad':susto||acro||feliz?'open':'smile'; for(const k in m.boca) m.boca[k].visible=k===boca;
  shipBody.updateMatrix(); silla.matrix.multiplyMatrices(ship.matrix,shipBody.matrix); silla.matrixWorldNeedsUpdate=true;
}

// ── ESCUELITA: practica viéndolo, practica rápido, o compite ──
let cer=null; const cerebro=()=>cer||(cer=opt.escuela.lee());
function guardaCerebro(w,c){ c=c||cerebro(); c.w=w; if(c.h.length>80) c.h.splice(0,c.h.length-80); opt.escuela.guarda(c); }
function pintaCurva(){
  const cv=G('esc-cv'),c=cerebro(),dpr=Math.min(2,devicePixelRatio||1),w=cv.clientWidth||300,h=cv.clientHeight||150; cv.width=w*dpr; cv.height=h*dpr; const g=cv.getContext('2d'); g.scale(dpr,dpr); const X=i=>34+i/Math.max(9,c.h.length-1)*(w-46),Y=v=>12+(100-v)/100*(h-26);
  g.font='10px "Share Tech Mono",monospace'; g.textAlign='right'; for(const v of [0,50,100]){ g.fillStyle='rgba(255,255,255,.5)'; g.fillText(v+'%',28,Y(v)+3); g.fillStyle='rgba(0,245,255,.14)'; g.fillRect(34,Y(v),w-46,1); }
  if(!c.h.length){ g.fillStyle='rgba(255,255,255,.6)'; g.textAlign='center'; g.fillText('Todavía no sabe ni para dónde es.',w/2+10,Y(50)-10); return; }
  const l=g.createLinearGradient(0,Y(0),0,Y(100)); l.addColorStop(0,'#ff2058'); l.addColorStop(.6,'#ffd000'); l.addColorStop(1,'#14ff6e'); g.strokeStyle=l; g.lineWidth=2.5; g.lineJoin='round'; g.beginPath(); c.h.forEach((v,i)=>i?g.lineTo(X(i),Y(v)):g.moveTo(X(i),Y(v))); g.stroke(); const i=c.h.length-1; g.fillStyle='#fff'; g.beginPath(); g.arc(X(i),Y(c.h[i]),4,0,6.3); g.fill();
}
function pintaEscuela(msg){
  const c=cerebro(),E=opt.escuela,R=opt.records()[songKey(vaPor,rolaYa.dur,rolaYa.bl.length)],u=c.h.slice(-5); G('esc-n').textContent=E.nombre; G('esc-g').textContent=E.modo;
  G('esc-v').textContent=c.v?'Vueltas: '+c.v+' · agarra '+Math.round(mean(u))+' %':'Nunca ha manejado solo.'; G('esc-r').textContent='Tu récord aquí: '+(R?.list?.[0]?.s||0).toLocaleString()+' · De los Monos: '+(R?.mono?.[0]?.s||0).toLocaleString(); G('esc-m').textContent=msg||'Práctica: '+E.energia()+' de energía le queda.'; pintaCurva();
}
const mean=a=>{ let s=0; for(const x of a) s+=x; return s/(a.length||1); };
let rolaYa=null, entrena=false;
function abreEscuela(){ cer=null; phase='menu'; G('end-ov').classList.remove('on'); G('sc-ov').classList.remove('on'); G('prof-ov').classList.remove('on'); clearTimeout(endTid); G('esc-ov').classList.add('on'); pintaEscuela(); }
function correSolo(m){ if(entrena) return; if(!opt.escuela.puede(4)) return pintaEscuela(opt.escuela.cansancio()); modo=m; pvStart=null; G('esc-ov').classList.remove('on'); startGame(rolaYa.buf,rolaYa.bl,rolaYa.dur,vaPor); }
async function practicaRapida(){
  if(entrena) return; if(!opt.escuela.puede(8)) return pintaEscuela(opt.escuela.cansancio()); entrena=true; const n=++pedido, c=cerebro(), btn=G('esc-rap'); btn.disabled=true; opt.escuela.gasta(8);
  try{
    const r=await alTaller({k:'practica',n:10,w:Array.from(c.w),v:c.v,genio:opt.escuela.genio,cansado:opt.escuela.cansado(),beats:rolaYa.bl.map(({time,lane,colorIdx,pts,grey})=>({time,lane,colorIdx,pts,grey})),prof:{n:prof.n,V:prof.V},dur:rolaYa.dur},[],(p,l,x)=>{ if(n!==pedido) return; c.v++; c.h.push(x.acc); guardaCerebro(Float32Array.from(x.w),c); pintaEscuela('Vuelta '+c.v+': agarró '+x.acc+' % y chocó con '+x.picos+(x.picos===1?' pico.':' picos.')); });
    if(n===pedido) pintaEscuela('¡10 vueltas más! '+(r.fin>r.ini+2?'Subió de '+r.ini+' a '+r.fin+' %.':'Va en '+r.fin+' %. A veces cuesta.'));
  }catch(e){ if(n===pedido) pintaEscuela('No se pudo practicar: '+e.message); } entrena=false; btn.disabled=false;
}
G('pv-esc').addEventListener('click',abreEscuela); G('e-esc').addEventListener('click',()=>{ hideBoard(); abreEscuela(); }); G('esc-ver').addEventListener('click',()=>correSolo('practica')); G('esc-com').addEventListener('click',()=>correSolo('compite')); G('esc-rap').addEventListener('click',practicaRapida);
G('esc-back').addEventListener('click',()=>{ pedido++; taller?.terminate(); taller=null; entrena=false; G('esc-rap').disabled=false; G('esc-ov').classList.remove('on'); showProfile(rolaYa.buf,rolaYa.bl,rolaYa.dur,vaPor); });

// ── GRÁFICA DE PERFIL (pantalla previa + minimapa del HUD) ────
const fmtTime=s=>{ s=Math.max(0,Math.round(s)); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); };

// t = segundo actual (null = sin avance). o.mini = versión compacta · o.label = "You" y meta
function drawProfile(cv,t,o){
  o=o||{}; const P=prof; if(!P) return;
  const dpr=Math.min(2,(typeof devicePixelRatio==='number'&&devicePixelRatio)||1);
  const w=cv.clientWidth||300, h=cv.clientHeight||120;
  if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){ cv.width=Math.round(w*dpr); cv.height=Math.round(h*dpr); }
  const g=cv.getContext('2d'); g.setTransform(dpr,0,0,dpr,0,0); g.clearRect(0,0,w,h);
  if(P.hmin===undefined){ let a=1e9,b=-1e9; for(let i=0;i<P.n;i++){ if(P.H[i]<a)a=P.H[i]; if(P.H[i]>b)b=P.H[i]; } P.hmin=a; P.hmax=b; }
  const mini=!!o.mini, px=mini?3:12, pt=mini?5:24, pb=mini?4:18;
  const W=w-2*px, Hh=h-pt-pb, span=(P.hmax-P.hmin)||1, Tt=(P.n-1)*PDT;
  const X=i=>px+i/(P.n-1)*W, Y=v=>pt+(P.hmax-v)/span*Hh;

  // relleno de "barras" bajo la curva, como en Audiosurf
  g.lineWidth=1; g.strokeStyle=mini?'rgba(255,255,255,.07)':'rgba(255,255,255,.14)'; g.beginPath();
  const step=mini?4:6;
  for(let x=px;x<=px+W;x+=step){ const i=Math.round((x-px)/W*(P.n-1)); g.moveTo(x+.5,Y(P.H[i])); g.lineTo(x+.5,h-pb); }
  g.stroke();
  if(!mini){                                         // rejilla con su tiempo; el paso se adapta a la duración para que las marcas no se amontonen
    g.strokeStyle='rgba(0,245,255,.12)'; g.fillStyle='rgba(255,255,255,.4)';
    g.font='10px "Share Tech Mono",monospace'; g.textAlign='center'; g.beginPath();
    const minGap=g.measureText(fmtTime(Tt)).width+16;
    let step=30; for(const c of [30,60,120,180,300,600,900,1800]){ step=c; if(W*c/Tt>=minGap) break; }
    for(let s=step;s<Tt-6;s+=step){ const x=px+s/Tt*W; g.moveTo(x+.5,pt); g.lineTo(x+.5,h-pb); g.fillText(fmtTime(s),x,h-4); }
    g.stroke();
  }

  // curva coloreada por sección de la canción
  const st=Math.max(1,Math.floor(P.n/(W*1.2)));
  const curve=alpha=>{
    g.lineWidth=mini?1.6:2.6; g.lineJoin='round'; g.lineCap='round'; g.globalAlpha=alpha;
    for(let k=0;k<P.sec.length;k++){
      const i0=Math.min(P.n-1,Math.floor(P.sec[k].t0/PDT)), i1=k+1<P.sec.length?Math.min(P.n-1,Math.floor(P.sec[k+1].t0/PDT)):P.n-1;
      g.strokeStyle='hsl('+Math.round(P.sec[k].hue*360)+',100%,62%)';
      g.shadowColor=g.strokeStyle; g.shadowBlur=mini?0:8;
      g.beginPath(); g.moveTo(X(i0),Y(P.H[i0]));
      for(let i=i0+st;i<i1;i+=st) g.lineTo(X(i),Y(P.H[i]));
      g.lineTo(X(i1),Y(P.H[i1])); g.stroke();
    }
    g.shadowBlur=0; g.globalAlpha=1;
  };
  if(t==null||t<=0){ curve(o.alpha||1); }
  else{                                              // recorrido: lo ya pasado brilla, lo que falta se apaga
    const xp=px+Math.max(0,Math.min(1,t/Tt))*W;
    curve(.32);
    g.save(); g.beginPath(); g.rect(0,0,xp,h); g.clip(); curve(1); g.restore();
  }

  // acrobacias: anillo = loop, rombo = tirabuzón
  for(const m of TRK.man){ const i=Math.min(P.n-1,Math.round(m.t/PDT)),x=X(i),y=Y(P.H[i]),q=mini?2.4:5; g.strokeStyle='#fff'; g.lineWidth=mini?1:1.6; g.beginPath();
    if(m.loop) g.arc(x,y,q,0,6.2832); else { g.moveTo(x,y-q); g.lineTo(x+q,y); g.lineTo(x,y+q); g.lineTo(x-q,y); g.closePath(); }
    g.stroke(); }

  // marcador "You" y meta
  if(o.bare) return;
  const ci=Math.max(0,Math.min(P.n-1,(t||0)/PDT)), cx=X(ci), cy=Y(P.H[Math.round(ci)]);
  g.fillStyle='#ffe14d'; g.shadowColor='#ffe14d'; g.shadowBlur=mini?6:10;
  g.beginPath(); g.arc(cx,cy,mini?3:4.5,0,6.2832); g.fill(); g.shadowBlur=0;
  if(o.label){
    g.fillStyle='#fff'; g.font='bold 11px "Orbitron",monospace'; g.textAlign='left'; g.fillText('You',cx+9,cy-7);
    const ex=X(P.n-1), ey=Y(P.H[P.n-1]);
    g.strokeStyle='#fff'; g.lineWidth=2; g.beginPath(); g.arc(ex,ey,6,0,6.2832); g.stroke();
    g.beginPath(); g.arc(ex,ey,2,0,6.2832); g.fillStyle='#fff'; g.fill();
  }
}

// ── cableado (DOM) ──
let pvStart=null;
function showProfile(buf,list,dur,name){
  rolaYa={buf,bl:list,dur};
  buildTrack(); menuT=0; pvInfo(); G('title-screen').classList.add('hidden');
  G('pv-name').textContent=name;
  G('pv-time').textContent=fmtTime(dur);
  G('pv-traffic').textContent=list.length;
  G('prof-ov').classList.add('on');
  G('esc-ov').classList.remove('on'); modo='tu'; vaPor=name; pvStart=()=>{ G('prof-ov').classList.remove('on'); startGame(buf,list,dur,name); };
  requestAnimationFrame(()=>drawProfile(G('pv-cv'),null,{label:true}));
}
G('pv-go').addEventListener('click',()=>{ if(pvStart){ const f=pvStart; pvStart=null; f(); } });
G('pv-back').addEventListener('click',()=>{ pvStart=null; G('prof-ov').classList.remove('on'); toMenu(); });
addEventListener('resize',()=>{ if(G('prof-ov').classList.contains('on')) drawProfile(G('pv-cv'),null,{label:true}); });
function pvInfo(){ G('pv-man').textContent=TRK.man.length; G('pv-slope').textContent=Math.round(TRK.maxPitch*57.3)+'°';
  for(const k of ['loca','suave']) G('tk-'+k).classList.toggle('act',trackStyle===k); }
for(const k of ['loca','suave']) G('tk-'+k).addEventListener('click',()=>{ if(trackStyle===k) return; trackStyle=k; try{ localStorage.setItem('mono-surf-track',k); }catch(e){}
  buildTrack(); pvInfo(); drawProfile(G('pv-cv'),null,{label:true}); });
let miniAcc=1;
let mLit=null,mDim=null,mKey='';
function miniTick(dt){                                // la curva se dibuja una sola vez en dos capas; después solo se copian
  miniAcc+=dt; if(miniAcc<.1) return; miniAcc=0;
  const cv=G('minimap'),dpr=Math.min(2,devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight,key=w+'|'+h+'|'+TRK.n+'|'+prof.dur;
  if(!w) return;
  if(key!==mKey){ mKey=key; const mk=(a)=>{ const c=document.createElement('canvas'); Object.defineProperty(c,'clientWidth',{value:w}); Object.defineProperty(c,'clientHeight',{value:h}); drawProfile(c,null,{mini:true,alpha:a,bare:true}); return c; };
    mDim=mk(.32); mLit=mk(1); cv.width=mLit.width; cv.height=mLit.height; }
  const g=cv.getContext('2d'),W=cv.width,Hh=cv.height,x=Math.max(1,(3+Math.min(1,curT/((prof.n-1)*PDT))*(w-6))*dpr);
  g.clearRect(0,0,W,Hh); g.drawImage(mDim,0,0); g.clearRect(0,0,x,Hh); g.drawImage(mLit,0,0,x,Hh,0,0,x,Hh);
  g.fillStyle='#ffe14d'; g.beginPath(); g.arc(x,(5+(prof.hmax-lerpArr(prof.H,curT))/((prof.hmax-prof.hmin)||1)*(h-9))*dpr,3.2*dpr,0,6.2832); g.fill();
}

// ── CONTROL v2: flechas o arrastre calibrado a la pantalla ────
// El arrastre mueve la nave lo MISMO que se ve moverse en pantalla (1:1 × sensibilidad),
// sin importar si el cel está en vertical u horizontal, y funciona en cualquier parte de la pantalla.
let ctrlMode=(!TACTIL)?'mouse':'swipe', ctrlGain=1, dragX=0, dragLast=null, dragId=null, mouseX=null, stickX=0, soltarPalo=null;
try{
  const v=localStorage.getItem('mono-surf-ctrl'); if((TACTIL?['swipe','stick']:['mouse','arrows']).includes(v)) ctrlMode=v;
  const g=parseFloat(localStorage.getItem('mono-surf-gain')); if(g>=.5&&g<=2) ctrlGain=g;
}catch(e){}
function setCtrl(m){
  ctrlMode=m; try{ localStorage.setItem('mono-surf-ctrl',m); }catch(e){}
  for(const k of ['swipe','stick','mouse','arrows']){ G('ct-'+k).classList.toggle('act',m===k); G('ct-'+k).style.display=(k==='swipe'||k==='stick')===TACTIL?'':'none'; }
  G('ct-sens').style.display=(m==='swipe'||m==='mouse')?'flex':'none';
  G('ct-hint').textContent={swipe:'Desliza en cualquier parte de la pantalla: la nave se mueve igual que tu dedo.',stick:'Pon el dedo en la mitad de abajo: ahí sale la palanca.',mouse:'Mueve el ratón, sin clic: la nave sigue tu cursor.',arrows:'Con las flechas del teclado, o A y D.'}[m];
}
function setGain(g){
  ctrlGain=g; try{ localStorage.setItem('mono-surf-gain',String(g)); }catch(e){}
  G('ct-gain').value=g; G('ct-gain-v').textContent=g.toFixed(1)+'×';
}
G('ct-arrows').addEventListener('click',()=>setCtrl('arrows'));
G('ct-stick').addEventListener('click',()=>setCtrl('stick'));
G('ct-swipe').addEventListener('click',()=>setCtrl('swipe'));
G('ct-mouse').addEventListener('click',()=>setCtrl('mouse'));
G('ct-gain').addEventListener('input',e=>setGain(parseFloat(e.target.value)));
setGain(ctrlGain); setCtrl(ctrlMode);

// píxeles de pantalla que ocupa 1 unidad del mundo a la altura de la nave 
const pxPerUnit=()=>(innerHeight/2)/Math.tan(cam.fov*Math.PI/360)/Math.hypot(camBack,camUp-1);
const dragStep=x=>{
  if(dragLast!==null&&ctrlMode==='swipe'&&phase==='playing')
    dragX=Math.max(LANE_X[0],Math.min(LANE_X[2],dragX+(x-dragLast)*ctrlGain/pxPerUnit()));
  dragLast=x;
};
const onUI=t=>!!(t&&t.closest&&t.closest('#ctl,#pause-ov,#end-ov,#prof-ov,#sc-ov,#esc-ov,#title-screen'));
addEventListener('touchstart',e=>{
  if(ctrlMode!=='swipe'||dragId!==null||onUI(donde(e))) return;
  const t=e.changedTouches[0]; dragId=t.identifier; dragLast=t.clientX;
},{passive:true});
addEventListener('touchmove',e=>{
  if(dragId===null) return;
  for(const t of e.changedTouches) if(t.identifier===dragId){ e.preventDefault(); dragStep(t.clientX); }
},{passive:false});
const dragEnd=e=>{ for(const t of e.changedTouches) if(t.identifier===dragId){ dragId=null; dragLast=null; } };
addEventListener('touchend',dragEnd); addEventListener('touchcancel',dragEnd);
addEventListener('mousedown',e=>{ if(ctrlMode==='swipe'&&!onUI(donde(e))) dragLast=e.clientX; });
addEventListener('mousemove',e=>{ if(dragLast!==null&&dragId===null&&(e.buttons&1)) dragStep(e.clientX); });
addEventListener('mouseup',()=>{ if(dragId===null) dragLast=null; });
// palanca: sale donde pongas el dedo, en la mitad de abajo
{ const palo=G('palo'),bola=palo.firstElementChild; let id=null,x0=0,y0=0;
  const suelta=()=>{ id=null; stickX=0; palo.classList.remove('ya'); palo.style.left=palo.style.top=''; bola.style.transform=''; };
  addEventListener('pointerdown',e=>{ if(ctrlMode!=='stick'||phase!=='playing'||id!==null||onUI(donde(e))||e.clientY<innerHeight*.45) return; id=e.pointerId; x0=Math.max(62,Math.min(innerWidth-62,e.clientX)); y0=e.clientY; palo.classList.add('ya'); palo.style.left=x0+'px'; palo.style.top=y0+'px'; });
  addEventListener('pointermove',e=>{ if(e.pointerId!==id) return; let dx=e.clientX-x0,dy=e.clientY-y0; const l=Math.hypot(dx,dy),k=l>48?48/l:1; bola.style.transform='translate('+dx*k+'px,'+dy*k+'px)'; stickX=Math.max(-1,Math.min(1,dx/44)); });
  for(const n of ['pointerup','pointercancel']) addEventListener(n,e=>{ if(e.pointerId===id) suelta(); }); soltarPalo=suelta; }
// modo ratón: la nave sigue al cursor SIN clic. Como el cursor va oculto, el mapa es proporcional a la ventana:
// con 1.0× el cursor recorre el 25 % del ancho a cada lado del centro para cubrir toda la pista (más sensibilidad = menos recorrido).
// pointerType==='mouse' ignora los falsos mousemove que algunos celulares generan al tocar.
const MOUSE_SPAN=0.25;
addEventListener('pointermove',e=>{ if(e.pointerType==='mouse') mouseX=e.clientX; },{passive:true});
const mouseTarget=()=>mouseX===null?0:Math.max(LANE_X[0],Math.min(LANE_X[2],(mouseX-innerWidth/2)/(MOUSE_SPAN*innerWidth)*LANE_X[2]*ctrlGain));
// el cursor se oculta solo mientras juegas en modo ratón (sobre los botones sigue apareciendo, porque ellos fijan su propio cursor)
let cursorHidden=false;
function syncCursor(){
  const want=(ctrlMode==='mouse'&&phase==='playing'&&!pil);
  if(want!==cursorHidden){ cursorHidden=want; sh.host.style.cursor=want?'none':''; }
}
// teclado también mueve la nave en modo deslizar (el otro handler ya cambió laneTarget)
addEventListener('keydown',e=>{
  if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)) setTimeout(()=>{ dragX=LANE_X[laneTarget]; if(ctrlMode==='mouse') mouseX=null; },0);
});

// ── RÉCORDS: por canción y con el nombre de tu Mono ────────────
const SC_MAX=5; let curSong=null, scFromList=false;
const songKey=(name,dur,n)=>name.slice(0,60)+'|'+Math.round(dur)+'|'+n, fmtDate=ts=>{ const d=new Date(ts); return String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0'); };
const mk=(tag,cls,txt)=>{ const e=document.createElement(tag); if(cls) e.className=cls; if(txt!==undefined) e.textContent=txt; return e; };
function scShow(mode){ G('sc-ov').classList.add('on'); G('sc-table').style.display=mode==='table'?'block':'none'; G('sc-songs').style.display=mode==='songs'?'flex':'none'; G('sc-close').textContent=scFromList&&mode==='table'?'← VOLVER':'CERRAR'; scMode=mode; }
let scMode='table';
function renderTable(key,mine,solo){
  const rec=opt.records()[key]||{}, fila=(c,l)=>{ const r=mk('div','sc-row'+c); r.append(...l.map(x=>mk('span','',x))); return r; };
  const parte=(t,l,m)=>[mk('div','sc-parte',t),...Array.from({length:Math.max(3,l.length)},(_,i)=>{ const e=l[i]; return e?fila(i===m?' me':'',[i+1,e.n,e.s.toLocaleString(),fmtDate(e.d)]):fila(' dim',[i+1,'---','—','']); })];
  G('sc-song').textContent=rec.name||curSong?.name||''; G('sc-table').replaceChildren(...parte('👤 CONTIGO AL MANDO',rec.list||[],solo?-1:mine),...parte('🐾 SOLITOS',rec.mono||[],solo?mine:-1));
}
function scAfterGame(){ if(!curSong||phase!=='ended'||curSong.lugar<0) return; scFromList=false; G('sc-title').textContent=curSong.gana?'🏆 ¡TE GANÓ!':curSong.lugar===0?'🏆 ¡NUEVO RÉCORD!':modo==='tu'?'🏆 ¡ENTRASTE A LA TABLA!':'🏆 ¡ENTRÓ A LA TABLA!'; G('sc-sub').textContent=(modo==='tu'?'Tu puntaje: ':'Su puntaje: ')+score.toLocaleString(); renderTable(curSong.key,curSong.lugar,modo!=='tu'); scShow('table'); }
function scBrowse(){
  const R=opt.records(), keys=Object.keys(R).filter(k=>R[k].list?.length||R[k].mono?.length).sort((a,b)=>R[a].name.localeCompare(R[b].name)), box=G('sc-songs'); scFromList=false; G('sc-title').textContent='🏆 RÉCORDS'; G('sc-sub').textContent=G('sc-song').textContent='';
  box.replaceChildren(...keys.map(k=>{ const b=mk('button','sc-songbtn'); b.append(mk('span','',R[k].name),mk('b','',Math.max(R[k].list?.[0]?.s||0,R[k].mono?.[0]?.s||0).toLocaleString())); b.addEventListener('click',()=>{ scFromList=true; renderTable(k,-1); scShow('table'); }); return b; }),...(keys.length?[]:[mk('div','sc-empty','Todavía no hay récords. ¡Échate una rolita!')])); scShow('songs');
}
G('sc-close').addEventListener('click',()=>{ if(scMode==='table'&&scFromList) scBrowse(); else G('sc-ov').classList.remove('on'); });
G('scores-btn').addEventListener('click',scBrowse);

// ── SKINS DE NAVE ─────────────────────────────────────────────
const SKINS={
  original:{name:'Original',hull:0xc9dcf2,hm:.75,hr:.22,wing:0x0b4fd0,wm:.7,wr:.28,n1:0x00e5ff,n2:0xff2bd6,pl:0x19a8ff},
  rosa:    {name:'Rosa',    hull:0xffd3ea,hm:.55,hr:.2, wing:0xf0238f,wm:.55,wr:.25,n1:0xff8ae2,n2:0xffffff,pl:0xff2bb0},
  negra:   {name:'Negra',   hull:0x0c0d13,hm:.95,hr:.26,wing:0x14070b,wm:.9,wr:.3, n1:0xff1a3c,n2:0xff6a1a,pl:0xff3314},
  prisma:  {name:'Prisma',  hull:0xffffff,hm:1,  hr:.08,wing:0x8f7bff,wm:1,wr:.12, n1:0xb6ff3c,n2:0x7a5cff,pl:0x7dff6a,irid:1}
};
let SKIN=SKINS.original, skinKey='original';
const plumeC=new THREE.Color();
function applySkin(k){
  if(!SKINS[k]) k='original'; skinKey=k; const S=SKIN=SKINS[k];
  hullMat.color.setHex(S.hull); hullMat.metalness=S.hm; hullMat.roughness=S.hr;
  wingMat.color.setHex(S.wing); wingMat.metalness=S.wm; wingMat.roughness=S.wr;
  for(const m of [hullMat,wingMat]){ m.iridescence=S.irid||0; m.iridescenceIOR=1.9; m.iridescenceThicknessRange=[180,520]; m.needsUpdate=true; }
  neonMat.color.setHex(S.n1).multiplyScalar(2.2); neon2Mat.color.setHex(S.n2).multiplyScalar(1.9);
  plumeC.setHex(S.pl); trMat.uniforms.uC.value.setHex(S.n1);
}
const hexCss=n=>'#'+n.toString(16).padStart(6,'0');
function skinIcon(cv,S){                       // mini nave vista desde arriba, con los colores de la skin
  const g=cv.getContext('2d'),w=cv.width,h=cv.height,X=x=>w/2+x*w*.115,Y=z=>h*.55+z*h*.115; g.clearRect(0,0,w,h); g.lineJoin='round';
  const poly=(p,f,s)=>{ g.beginPath(); p.forEach(([x,z],i)=>i?g.lineTo(X(x),Y(z)):g.moveTo(X(x),Y(z))); g.closePath(); g.fillStyle=f; g.fill(); if(s){ g.strokeStyle=s; g.lineWidth=1.5; g.stroke(); } };
  const W=hexCss(S.wing),Hh=hexCss(S.hull),N=hexCss(S.n1);
  for(const s of [-1,1]){
    poly([[.4*s,-1.15],[1.25*s,-.35],[2.75*s,.75],[3.35*s,1.85],[2.1*s,1.3],[1.3*s,1.6],[.4*s,1.5]],W,N);
    poly([[3.6*s,.2],[4*s,1.3],[3.9*s,2.5],[3.55*s,1.1]],Hh);
    g.fillStyle=hexCss(S.pl); g.shadowColor=g.fillStyle; g.shadowBlur=6; g.fillRect(X(.82*s)-2.5,Y(2.1),5,h*.12); g.shadowBlur=0;
  }
  poly([[0,-4.1],[.45,-1.3],[.55,.2],[.35,2.1],[-.35,2.1],[-.55,.2],[-.45,-1.3]],Hh,N);
  poly([[0,-1.9],[.25,-.6],[0,1.1],[-.25,-.6]],'#05070c');
}
function setSkin(k,save){
  applySkin(k); if(save!==false){ try{ localStorage.setItem('mono-surf-skin',k); }catch(e){} }
  sh.querySelectorAll('.skinb').forEach(b=>b.classList.toggle('act',b.dataset.k===skinKey));
}
(function(){
  const row=G('skin-row');
  Object.keys(SKINS).forEach(k=>{
    const b=document.createElement('button'); b.className='skinb'; b.dataset.k=k;
    const cv=document.createElement('canvas'); cv.width=84; cv.height=52; skinIcon(cv,SKINS[k]);
    const sp=document.createElement('span'); sp.textContent=SKINS[k].name;
    b.append(cv,sp); b.addEventListener('click',()=>setSkin(k)); row.append(b);
  });
  let saved='original'; try{ saved=localStorage.getItem('mono-surf-skin')||'original'; }catch(e){}
  setSkin(SKINS[saved]?saved:'original',false);
})();

// ── HELPERS UI ────────────────────────────────────────────────
const setP=(id,pct)=>{ G(id).style.width=(pct*100)+'%'; };
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

function setAnalyzeUI(show, label='', pct=0){
  G('abox').style.display        = show ? '' : 'none';
  G('upload-zone').style.display = show ? 'none' : '';
  G('demo-wrap').style.display=G('abajo').style.display=show?'none':'';
  if(show){ G('aplabel').textContent=label; setP('apfill',pct); }
}

function showMenu(){
  phase='menu';
  hideBoard();
  G('hud').classList.remove('on'); G('dice').classList.remove('on');
  G('pbtn').classList.remove('on');
  G('palo').classList.remove('on'); soltarPalo();
  G('pause-ov').classList.remove('on');
  G('end-ov').classList.remove('on');
  G('title-screen').classList.remove('hidden');
  setAnalyzeUI(false);
  G('file-input').value='';
  setP('apfill',0);
}

function stopAudio(){
  if(pil&&modo==='practica'&&(phase==='playing'||phase==='paused')) guardaCerebro(pil.w);   // aunque te salgas a medias, lo aprendido se queda
  if(srcNode){ srcNode.onended=null; try{srcNode.stop();}catch(e){} srcNode=null; }
  if(actx){ try{actx.close().catch(()=>{});}catch(e){} actx=null; }
  analyser=null;
}

function clearBlocks(){
  beats=[]; bLo=bHi=0; bDirty=true; pills.count=mines.count=0;
}

function toMenu(){
  pedido++; taller?.terminate(); taller=null; G('end-ov').classList.remove('on'); G('sc-ov').classList.remove('on'); G('esc-ov').classList.remove('on'); entrena=false; G('esc-rap').disabled=false;
  clearTimeout(endTid); menuT=curT;
  stopAudio(); clearBlocks();
  showMenu();
}

// ── GAME START ────────────────────────────────────────────────
const AC=window.AudioContext||window.webkitAudioContext;
function startGame(audioBuf, beatList, dur, name){
  lastBeats=beatList;
  stopAudio(); clearBlocks(); clearTimeout(endTid);
  curSong={key:songKey(name,dur,beatList.length),name};

  // reset state
  score=0; combo=0; maxCombo=0; mult=1; hits=0; misses=0;
  songDur=dur; beats=beatList; laneTarget=1; laneX=0; dragX=0;
  savedBuf=audioBuf; clk=0; pauseAt=0; hist.length=0; mKey=''; resetBoard(); prepBeats();

  // audio
  actx    = new AC();
  analyser= actx.createAnalyser(); analyser.fftSize=512; analyser.smoothingTimeConstant=.55;
  srcNode = actx.createBufferSource();
  srcNode.buffer=audioBuf;
  srcNode.connect(analyser); salida=actx.createGain(); salida.gain.value=mudoAqui?0:1; analyser.connect(salida).connect(actx.destination);
  opt.empieza(modo);
  audioStart = actx.currentTime;
  srcNode.start(0);
  srcNode.onended = ()=>{ if(phase==='playing') endGame(); };

  // ui
  G('title-screen').classList.add('hidden');
  G('hud').classList.add('on');
  G('pbtn').classList.add('on');
  cuenta.pico=cuenta.pierde=cuenta.combo=0; pil=null;
  if(modo!=='tu'){ const c=cerebro(); pil=new Escuela.Piloto({w:c.w,genio:opt.escuela.genio,vueltas:c.v,cansado:opt.escuela.cansado(),aprende:modo==='practica'}); }
  G('h-modo').textContent=modo==='practica'?'🎓 PRACTICANDO · vuelta '+(pil.vueltas+1):modo==='compite'?'🏁 VA SOLITO':'';
  if(ctrlMode==='stick'&&!pil) G('palo').classList.add('on');
  G('pbtn').textContent='⏸';
  G('h-track').textContent=name.substring(0,38);
  updateHUD();
  phase='playing';
}

function endGame(){
  phase='ended';
  const tot=hits+misses, acc=tot>0?Math.round(hits/tot*100):0;
  G('e-score').textContent = score.toLocaleString();
  G('e-combo').textContent = maxCombo;
  G('e-acc').textContent   = acc+'%';
  G('e-clus').textContent  = clusters;
  { let nota=''; if(modo==='practica'){ const c=cerebro(), a=c.h.at(-1); c.v++; c.h.push(acc); guardaCerebro(pil.w,c); nota='Vuelta '+c.v+': agarró '+acc+' %'+(a===undefined?'. ¡Fue la primera!':a<acc?'. La anterior: '+a+' %. ¡Va mejorando!':'. La anterior: '+a+' %.'); }
    G('e-t').textContent=modo==='practica'?'¡PRACTICÓ!':modo==='compite'?'¡LLEGÓ SOLITO!':'¡COMPLETADO!'; const f=opt.termina({modo,nota,key:curSong.key,name:curSong.name,score,acc,maxCombo,clusters,dur:songDur}); curSong.lugar=f.lugar; curSong.gana=f.gana; G('e-cup').textContent=f.dice; evMono(acc>=50?'gana':'pocos'); }
  G('hud').classList.remove('on'); G('dice').classList.remove('on');
  G('pbtn').classList.remove('on');
  G('palo').classList.remove('on'); soltarPalo();
  G('end-ov').classList.add('on');
  hideBoard(); pills.count=mines.count=0; menuT=curT;
  endTid=setTimeout(scAfterGame,2600);
}

// ── PAUSA ─────────────────────────────────────────────────────
function pauseGame(){
  if(phase!=='playing') return;
  phase='paused';
  pauseAt = actx.currentTime - audioStart;
  srcNode.onended=null; try{srcNode.stop();}catch(e){}
  G('pause-ov').classList.add('on');
  G('pbtn').textContent='▶';
}

function resumeGame(){
  if(phase!=='paused') return;
  if(actx.state==='suspended') actx.resume();
  clk=pauseAt;
  // Rebuild source from saved buffer at offset
  srcNode = actx.createBufferSource();
  srcNode.buffer = savedBuf;
  srcNode.connect(analyser);
  audioStart = actx.currentTime - pauseAt;
  srcNode.start(0, pauseAt);
  srcNode.onended = ()=>{ if(phase==='playing') endGame(); };
  phase='playing';
  G('pause-ov').classList.remove('on');
  G('pbtn').textContent='⏸';
}

// ── HUD ───────────────────────────────────────────────────────
function updateHUD(){
  G('h-score').textContent = score.toLocaleString();
  G('h-mult').textContent  = 'x'+mult;
  G('h-combo').textContent = combo;
  G('h-hits').textContent  = hits;
  G('h-miss').textContent  = misses;
}

function showCombo(txt){
  const el=G('combo-pop');
  el.textContent=txt; el.classList.add('on');
  clearTimeout(comboTid);
  comboTid=setTimeout(()=>el.classList.remove('on'), 1300);
}
// Si cambias de app o se apaga la pantalla, el juego se pausa solo
alDoc('visibilitychange',()=>{ if(document.hidden) pauseGame(); });
function replay(){ if(modo!=='tu'&&!opt.escuela.puede(4)){ G('e-cup').textContent=opt.escuela.cansancio(); return; } G('end-ov').classList.remove('on'); G('sc-ov').classList.remove('on'); startGame(savedBuf,beats.length?beats:lastBeats,songDur,curSong.name); }
let lastBeats=[];

// ── ANÁLISIS v4 (estilo Audiosurf) ────────────────────────────
// La pista es una función del TIEMPO de la canción:
//  G(t) pendiente según la intensidad (calma = sube suave, fuerte = picada)
//  E(t) intensidad 0..1 → decide túneles, loops y tirabuzones      H(t) altura para la gráfica de perfil
//  V(t) velocidad → bajando va más rápido, subiendo más lento
//  D(t) distancia acumulada → los bloques llegan EXACTO en su beat
const PDT=0.05;
let prof=null, curT=0, curV=SPEED;

// Reloj suave: currentTime avanza a saltitos en muchos celulares; aquí corre continuo y se corrige poco a poco
function songTime(dt){
  if(phase==='paused') return pauseAt;
  if(!actx) return 0;
  if(dt){ const raw=actx.currentTime-audioStart; clk+=dt; const e=raw-clk; clk=Math.abs(e)>.12?raw:clk+e*Math.min(1,dt*6); }
  return clk;
}
function lerpArr(a,t){
  const x=Math.max(0,Math.min(prof.n-1,t/PDT)), i=Math.floor(x);
  return a[i]+(a[Math.min(prof.n-1,i+1)]-a[i])*(x-i);
}
function distAt(t){
  if(!prof||t<=0) return t*SPEED;
  const T=(prof.n-1)*PDT;
  return t>=T ? prof.D[prof.n-1]+(t-T)*SPEED : lerpArr(prof.D,t);
}
function speedAt(t){ return lerpArr(prof.V,t); }
function timeAtDist(d){
  const D=prof.D; let lo=0, hi=prof.n-1;
  if(d>=D[hi]) return hi*PDT+(d-D[hi])/SPEED;
  while(hi-lo>1){ const m=(lo+hi)>>1; if(D[m]<d) lo=m; else hi=m; }
  return (lo+(d-D[lo])/Math.max(1e-6,D[hi]-D[lo]))*PDT;
}
function secHueAt(t){
  let h=prof.sec[0].hue; for(const s of prof.sec) if(t>=s.t0) h=s.hue; return h;
}

const smoothMA=(a,w)=>{
  const n=a.length, cs=new Float64Array(n+1), o=new Float32Array(n);
  for(let i=0;i<n;i++) cs[i+1]=cs[i]+a[i];
  for(let i=0;i<n;i++){ const l=Math.max(0,i-w), r=Math.min(n,i+w+1); o[i]=(cs[r]-cs[l])/(r-l); }
  return o;
};

// ── PEDIR UNA ROLA AL TALLER (worker) ─────────────────────────
let taller=null, pedido=0;
function alTaller(m,pasa,onProg){
  return new Promise((ok,no)=>{
    const w=taller=new Worker(window.PIEZA?PIEZA(opt.base+'rolas.js'):opt.base+'rolas.js'), fin=()=>{ w.terminate(); if(taller===w) taller=null; };
    w.onmessage=({data:d})=>{ if(d.r){ fin(); ok(d.r); } else if(d.e){ fin(); no(new Error(d.e)); } else onProg(d.p,d.l,d.x); };
    w.onerror=e=>{ fin(); no(new Error(e.message||'No se pudo abrir el taller de rolitas.')); }; w.postMessage(m,pasa);
  });
}
const aBuffer=(L,R,sr)=>{ const b=new AudioBuffer({length:L.length,numberOfChannels:2,sampleRate:sr}); b.copyToChannel(L,0); b.copyToChannel(R||L,1); return b; };
const falla=(n,err)=>{ if(n!==pedido) return; console.error(err); showMenu(); G('aviso').textContent='No se pudo: '+(err&&err.message||err); };
async function handleFile(file){
  const n=++pedido, name=file.name.replace(/\.[^.]+$/,'').slice(0,80); G('aviso').textContent=''; setAnalyzeUI(true,'Cargando...',.05); const pinta=(p,l)=>{ if(n===pedido) setAnalyzeUI(true,l||'Escuchando tu rola...',p); };
  try{
    const ab=await file.arrayBuffer(); let c;
    if(/\.midi?$/i.test(file.name)){ const b=new Uint8Array(ab), r=await alTaller({k:'midi',b},[b.buffer],pinta); c={buf:aBuffer(r.L,null,r.sr),bl:r.beats,prof:r.prof,dur:r.dur}; }
    else { const x=new AC(); let d; try{ pinta(.08,'Decodificando...'); d=await x.decodeAudioData(ab); }catch(e){ throw new Error('ese archivo no se deja abrir como música.'); }finally{ x.close().catch(()=>{}); }
      if(d.duration>900) throw new Error('la canción dura más de 15 minutos.'); if(n!==pedido) return;
      const L=d.getChannelData(0).slice(), R=d.numberOfChannels>1?d.getChannelData(1).slice():null, r=await alTaller({k:'rola',L,R,sr:d.sampleRate},[L.buffer,...(R?[R.buffer]:[])],(p,l)=>pinta(.1+p*.9,l)); c={buf:d,bl:r.beats,prof:r.prof,dur:d.duration}; }
    if(n!==pedido) return; prof=c.prof; showProfile(c.buf,c.bl,c.dur,name);
  }catch(err){ falla(n,err); }
}

// ── INPUT ─────────────────────────────────────────────────────
G('upload-zone').addEventListener('click',()=>G('file-input').click()); G('file-input').addEventListener('click',e=>e.stopPropagation()); G('cancela').addEventListener('click',()=>toMenu());
G('upload-zone').addEventListener('dragover',e=>{e.preventDefault();G('upload-zone').classList.add('drag-over');});
G('upload-zone').addEventListener('dragleave',()=>G('upload-zone').classList.remove('drag-over'));
G('upload-zone').addEventListener('drop',e=>{
  e.preventDefault(); G('upload-zone').classList.remove('drag-over');
  if(e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
});
G('file-input').addEventListener('change',e=>{ if(e.target.files[0]) handleFile(e.target.files[0]); });


// ── MENÚ DE DEMOS (desplegable) ───────────────────────────────
// El nombre completo es la clave de los scores: Electronic Rush conserva el suyo de siempre.
// Orden = dificultad creciente, medida con el propio analizador del juego (bloques/s, cambios de carril, cambios rápidos).
// `diff` = puntos del 1 al 5 que se muestran en el menú.
const DEMOS=[
  {name:'🌑 Event Horizon',   title:'Event Horizon',   ico:'🌑', info:'140 BPM · Dubstep · Fa menor',          render:'renderVoidV2',   diff:1, col:'#ff2a3a'},
  {name:'⚡ Electronic Rush', title:'Electronic Rush', ico:'⚡',  info:'128 BPM · Electro · La menor',            render:'renderDemo',     diff:2, col:'#00f5ff'},
  {name:'☁️ Marshmallow Sky', title:'Marshmallow Sky', ico:'☁️', info:'150 BPM · Future bass dulce · Do mayor',  render:'renderCottonV2', diff:2, col:'#9fd8ff'},
  {name:'🕳️ The Void',        title:'The Void',        ico:'🕳️', info:'174 BPM · Dark DnB / Dubstep · Re menor', render:'renderVoid',     diff:3, col:'#a06bff'},
  {name:'🌌 Dark Matter',     title:'Dark Matter',     ico:'🌌', info:'174 BPM · Dark DnB + growl · Re menor',   render:'renderDarkMatter', diff:3, col:'#ff8a3a'},
  {name:'🍬 Cotton Sugar',    title:'Cotton Sugar',    ico:'🍬', info:'140 BPM · Pop pastel · Do mayor',         render:'renderCotton',   diff:5, col:'#ff7ad9'}
];
const demoMenu=G('demo-menu'), demoCache=new Map();
async function playDemo(d){
  const n=++pedido, lbl='Componiendo '+d.title+'...'; G('aviso').textContent=''; setAnalyzeUI(true,lbl,.02);
  try{
    let c=demoCache.get(d.title);                             // la última queda lista: repetirla es inmediato
    if(!c){ const r=await alTaller({k:'demo',fn:d.render,sr:44100},[],(p,l)=>{ if(n===pedido) setAnalyzeUI(true,l||lbl,p); }); if(n!==pedido) return;
      c={buf:aBuffer(r.L,r.R,44100),bl:r.beats,prof:r.prof}; demoCache.clear(); demoCache.set(d.title,c); }
    prof=c.prof; showProfile(c.buf,c.bl,c.buf.duration,d.name);
  }catch(err){ falla(n,err); }
}
DEMOS.forEach(d=>{
  const b=document.createElement('button'); b.className='demo-item'; b.style.setProperty('--dc',d.col);
  const ic=document.createElement('span'); ic.className='di-ico'; ic.textContent=d.ico;
  const tx=document.createElement('span'); tx.style.flex='1';
  const t=document.createElement('span'); t.className='di-t'; t.textContent=d.title;
  const i=document.createElement('span'); i.className='di-i'; i.textContent=d.info;
  const df=document.createElement('span'); df.className='di-d'; df.title='Dificultad '+d.diff+' de 5';
  df.textContent='●'.repeat(d.diff)+'○'.repeat(5-d.diff);
  tx.append(t,i); b.append(ic,tx,df);
  b.addEventListener('click',()=>playDemo(d)); demoMenu.append(b);
});
G('pbtn').addEventListener('click',()=>{ if(phase==='playing')pauseGame(); else if(phase==='paused')resumeGame(); });
{
  const fsb=G('fsbtn'), de=document.documentElement, ctl=G('ctl');
  const reqFs=de.requestFullscreen||de.webkitRequestFullscreen;
  const exitFs=document.exitFullscreen||document.webkitExitFullscreen;
  const isFs=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
  const svg=p=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+p+'"/></svg>';
  const ICON_IN=svg('M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'), ICON_OUT=svg('M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5');
  const sync=()=>{ fsb.innerHTML=isFs()?ICON_OUT:ICON_IN; };
  if(!reqFs) fsb.style.display='none';             // p. ej. iPhone no permite pantalla completa en páginas
  fsb.addEventListener('click',()=>{ pidioFs=true;
    try{ const p=isFs()?exitFs.call(document):reqFs.call(de); if(p&&p.catch) p.catch(()=>{}); }catch(e){}
  });
  alDoc('fullscreenchange',sync); alDoc('webkitfullscreenchange',sync);
  sync();
  new MutationObserver(()=>ctl.classList.toggle('ingame',G('pbtn').classList.contains('on')))
    .observe(G('pbtn'),{attributes:true,attributeFilter:['class']});
}
G('btn-resume').addEventListener('click',resumeGame);
G('btn-graf').textContent='🎨 '+opt.graficos.texto; G('btn-graf').addEventListener('click',cambiaQ);
G('btn-tomenu1').addEventListener('click',toMenu);
G('btn-tomenu2').addEventListener('click',toMenu);
for(const k of ['salir1','salir2','salir3']) G(k).addEventListener('click',()=>opt.salir());
const pintaSon=()=>{ G('sndbtn').textContent=mudoAqui?'🔇':'🔊'; }; pintaSon();
G('sndbtn').addEventListener('click',()=>{ mudoAqui=!mudoAqui; if(salida) salida.gain.value=mudoAqui?0:1; pintaSon(); });
G('btn-again').addEventListener('click',replay);

// Teclado
addEventListener('keydown',e=>{
  if(e.code==='ArrowLeft'||e.code==='KeyA'){if(phase==='playing')laneTarget=Math.max(0,laneTarget-1);}
  if(e.code==='ArrowRight'||e.code==='KeyD'){if(phase==='playing')laneTarget=Math.min(2,laneTarget+1);}
  if(e.code==='Space'){
    e.preventDefault();
    if(phase==='playing')pauseGame(); else if(phase==='paused')resumeGame();
  }
});

// Swipe canvas
let tx0=0,tt0=0;
canvas.addEventListener('touchstart',e=>{e.preventDefault();tx0=e.touches[0].clientX;tt0=Date.now();},{passive:false});
canvas.addEventListener('touchend',e=>{
  e.preventDefault(); if(phase!=='playing')return;
  const dx=e.changedTouches[0].clientX-tx0;
  if(ctrlMode==='arrows'&&Date.now()-tt0<300&&Math.abs(dx)>28)
    laneTarget=dx<0?Math.max(0,laneTarget-1):Math.min(2,laneTarget+1);
},{passive:false});

// ── BUCLE PRINCIPAL ───────────────────────────────────────────
let lastTS=0,curS=0,menuT=0;
function frame(dt){
  const play=phase==='playing', live=play||phase==='paused';
  if(live) curT=songTime(dt); else { menuT+=dt*.8; curT=menuT%Math.max(8,prof.dur-6); }
  curV=speedAt(curT); curS=distAt(curT);
  updateRT(dt);
  // uniformes
  UN.uT.value+=dt; UN.uS.value=curS; UN.uBass.value=rtBass; UN.uMid.value=rtMid; UN.uHigh.value=rtHigh;
  UN.uKick.value*=Math.exp(-dt*7); UN.uWave.value+=dt*210; UN.uShock.value+=dt*62;
  UN.uSpd.value+=(curV/SPEED-UN.uSpd.value)*(1-Math.exp(-dt*4));
  const dh=((secHueAt(curT)-UN.uHue.value+1.5)%1)-.5; UN.uHue.value=(UN.uHue.value+dh*Math.min(1,dt*1.8)+1)%1;
  windowTrack(curS);
  if(play&&pil) pil.decide(dt,{beats,desde:bLo,t:curT,x:laneX,board});
  if(phase!=='paused') tickShip(dt,!play);
  if(play){ hitTest(); drawBlocks(); miniTick(dt); }
  if(live) drawBoard(play?dt:0);
  if(phase!=='paused') tickCam(dt,!play);
  UN.uX.value=laneX;
  chroma*=Math.exp(-dt*4); finalPass.uniforms.uCh.value=.006+Math.max(0,UN.uSpd.value-1)*.02+chroma*.05+UN.uKick.value*.006;
  finalPass.uniforms.uFlash.value.multiplyScalar(Math.exp(-dt*6));
  bloom.strength=.26+rtBass*.12+UN.uKick.value*.08;
}
let rafId=0, vive=true;
function loop(ts){
  if(!vive) return; rafId=requestAnimationFrame(loop); syncCursor(); opt.reloj(ts/1000);
  const raw=Math.max(0,(ts-lastTS)/1000), dt=Math.min(raw,.05); lastTS=ts;
  frame(dt); tickMono(dt); composer.render(dt);
  if(phase==='playing'&&raw<.25) tuneQuality(raw);
}
// pista de exhibición para el menú
(function(){
  const dur=150,n=Math.floor(dur/PDT)+1,E=new Float32Array(n),G0=new Float32Array(n),V=new Float32Array(n),D=new Float32Array(n),H=new Float32Array(n);
  for(let i=0;i<n;i++){ const t=i*PDT; E[i]=Math.max(0,Math.min(1,.5+.55*Math.sin(t*.32)+.2*Math.sin(t*.83))); G0[i]=E[i]<.4?-.2*(1-E[i]/.4):.5*(E[i]-.4)/.6; }
  for(let i=0;i<n;i++){ V[i]=SPEED*(1+G0[i]); if(i){ D[i]=D[i-1]+(V[i]+V[i-1])/2*PDT; H[i]=H[i-1]-G0[i]*V[i]*PDT; } }
  const sec=[]; for(let k=0;k<9;k++) sec.push({t0:k*17,hue:(.52+k*.13)%1});
  prof={n,H,G:G0,V,D,E,sec,dur}; buildTrack();
})();
resize();
rafId=requestAnimationFrame(loop);
// al salir se suelta todo: hilo, sonido, controles y tarjeta gráfica
function apagar(){
  vive=false; cancelAnimationFrame(rafId); pedido++; taller?.terminate(); clearTimeout(endTid); clearTimeout(comboTid); stopAudio(); CA.abort(); demoCache.clear(); savedBuf=null;
  if(pidioFs&&document.fullscreenElement) document.exitFullscreen?.().catch(()=>{});
  silla.removeFromParent(); for(const e of [scene]) e.traverse(o=>{ o.geometry?.dispose(); [o.material].flat().forEach(m=>m?.dispose?.()); }); scene.environment?.dispose(); UN.uSky.value?.dispose(); composer.passes.forEach(p=>p.dispose?.()); composer.dispose(); renderer.dispose(); renderer.forceContextLoss();
}
function atras(){ if(phase==='playing') pauseGame(); else if(phase==='paused') resumeGame(); }
return { apagar, atras, probar:{ get phase(){return phase}, playDemo, get d(){return {score,hits,misses,combo,curT,curS,n:beats.length,q:qLevel}}, ir(t){ audioStart=actx.currentTime-t; clk=t; srcNode.onended=null; srcNode.stop(); srcNode=actx.createBufferSource(); srcNode.buffer=savedBuf; srcNode.connect(analyser); srcNode.start(0,t); srcNode.onended=()=>{ if(phase==='playing') endGame(); }; for(const b of beats) if(b.time<t) b.dead=true; }, piloto(){ const b=beats.find(b=>!b.dead&&!b.grey&&b.D>curS-1); if(b){ laneTarget=b.lane; dragX=LANE_X[b.lane]; } }, evMono, TRK, renderer } };
};
