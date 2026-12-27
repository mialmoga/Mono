// Wavesurfer, el taller de las rolitas (de Brujo). Corre en un hilo aparte: compone las canciones, las analiza y traza la pista sin trabar el juego.
const AUDIO_FIX=true, SPEED=34, PDT=0.05, sleep=()=>Promise.resolve();
function makeFFT(N){
  const lg=Math.log2(N), rev=new Uint16Array(N), cs=new Float32Array(N/2), sn=new Float32Array(N/2);
  for(let i=0;i<N;i++){ let r=0; for(let b=0;b<lg;b++) if(i&(1<<b)) r|=1<<(lg-1-b); rev[i]=r; }
  for(let i=0;i<N/2;i++){ cs[i]=Math.cos(2*Math.PI*i/N); sn[i]=-Math.sin(2*Math.PI*i/N); }
  return (re,im)=>{
    for(let i=0;i<N;i++){ const j=rev[i]; if(j>i){ let t=re[i];re[i]=re[j];re[j]=t; t=im[i];im[i]=im[j];im[j]=t; } }
    for(let s=2;s<=N;s<<=1){
      const h=s>>1, st=N/s;
      for(let i=0;i<N;i+=s) for(let k=0;k<h;k++){
        const wr=cs[k*st], wi=sn[k*st], a=i+k, b=a+h;
        const xr=re[b]*wr-im[b]*wi, xi=re[b]*wi+im[b]*wr;
        re[b]=re[a]-xr; im[b]=im[a]-xi; re[a]+=xr; im[a]+=xi;
      }
    }
  };
}
const mean=a=>{ let s=0; for(let i=0;i<a.length;i++) s+=a[i]; return s/(a.length||1); };
const pct=(a,p)=>{ const c=Float32Array.from(a).sort(); return c[Math.min(c.length-1,Math.floor(p*c.length))]||0; };
const smoothMA=(a,w)=>{
  const n=a.length, cs=new Float64Array(n+1), o=new Float32Array(n);
  for(let i=0;i<n;i++) cs[i+1]=cs[i]+a[i];
  for(let i=0;i<n;i++){ const l=Math.max(0,i-w), r=Math.min(n,i+w+1); o[i]=(cs[r]-cs[l])/(r-l); }
  return o;
};

async function analizar(c0,c1,sr,onProg){
  const N=1024, hop=1024, th=hop/sr;
  const nF=Math.max(16,Math.floor((c0.length-N)/hop));
  const fft=makeFFT(N), re=new Float32Array(N), im=new Float32Array(N), win=new Float32Array(N);
  for(let i=0;i<N;i++) win[i]=.5-.5*Math.cos(2*Math.PI*i/(N-1));
  const prev=new Float32Array(N/2);
  const L=new Float32Array(nF), lo=new Float32Array(nF), cen=new Float32Array(nF);
  const fl=new Float32Array(nF), fm=new Float32Array(nF), fh=new Float32Array(nF);
  const B1=7, B2=47, B3=186;            // ~260 Hz · ~2 kHz · ~8 kHz
  for(let f=0;f<nF;f++){
    const o=f*hop;
    for(let i=0;i<N;i++){ re[i]=(c0[o+i]+c1[o+i])*.5*win[i]; im[i]=0; }
    fft(re,im);
    let el=0,em=0,eh=0,dL=0,dM=0,dH=0,cw=0,ct=0;
    for(let k=1;k<B3;k++){
      const m=Math.sqrt(re[k]*re[k]+im[k]*im[k]), lm=Math.log1p(m*20), d=Math.max(0,lm-prev[k]);
      prev[k]=lm;
      if(k<B1){ el+=m; dL+=d; } else if(k<B2){ em+=m; dM+=d; } else { eh+=m; dH+=d; }
      cw+=k*m; ct+=m;
    }
    L[f]=el+em+eh; lo[f]=el; cen[f]=ct>0?cw/ct:0; fl[f]=dL; fm[f]=dM; fh[f]=dH;
    if(f%300===0){ onProg(f/nF*.7,'Escuchando el espectro...'); await sleep(0); }
  }

  // ── Perfil: la pendiente sale de la intensidad; la altura es su suma ──
  onProg(.75,'Trazando subidas y bajadas...'); await sleep(0);
  const p95=pct(L,.95)||1, Ln=L.map(v=>Math.min(1.2,v/p95));
  const Ls=smoothMA(Ln,Math.round(1.2/th));
  const Lloc=smoothMA(Ln,Math.round(12/th));
  const lo10=pct(Ls,.1), rng=Math.max(.05,pct(Ls,.8)-lo10);
  let sd=0; for(let f=0;f<nF;f++) sd+=(Ls[f]-Lloc[f])*(Ls[f]-Lloc[f]);
  sd=Math.sqrt(sd/nF)||.1;
  const T=nF*th, n=Math.floor(T/PDT)+1;
  const G0=new Float32Array(n), E0=new Float32Array(n), H=new Float32Array(n), D=new Float32Array(n);
  const clamp01=x=>Math.max(0,Math.min(1,x));
  for(let i=0;i<n;i++){
    const f=Math.min(nF-1,Math.round(i*PDT/th));
    const sAbs=clamp01((Ls[f]-lo10)/rng);                      // qué tan fuerte suena en absoluto
    const sLoc=clamp01(.5+(Ls[f]-Lloc[f])/(3*sd));              // qué tan fuerte vs. su entorno (±12 s)
    const sx=.45*sAbs+.55*sLoc;
    G0[i]= sx<.4 ? -.2*(1-sx/.4) : .5*Math.pow((sx-.4)/.6,1.1); // + = bajada, − = subida (más suave)
    E0[i]=sx;
  }
  const E=smoothMA(E0,Math.round(.5/PDT));
  const G=smoothMA(G0,Math.round(.6/PDT));
  const V=smoothMA(G.map(g=>SPEED*Math.max(.62,Math.min(1.9,1+1.8*g))),Math.round(.3/PDT));
  for(let i=1;i<n;i++){
    H[i]=H[i-1]-(G[i-1]*V[i-1]+G[i]*V[i])/2*PDT;
    D[i]=D[i-1]+(V[i-1]+V[i])/2*PDT;
  }

  // ── Secciones por novedad (color de pista) ──
  const sF=Math.max(1,Math.round(1/th)), ns=Math.max(1,Math.floor(nF/sF));
  const sL=[], sC=[], sB=[];
  for(let s=0;s<ns;s++){
    let a=0,c=0,b=0;
    for(let f=s*sF;f<(s+1)*sF&&f<nF;f++){ a+=Ls[f]; c+=cen[f]; b+=lo[f]/(L[f]+1e-6); }
    sL.push(a/sF); sC.push(c/sF); sB.push(b/sF);
  }
  const cLo=pct(sC,.1), cHi=pct(sC,.9);
  const c01=v=>Math.max(0,Math.min(1,(v-cLo)/Math.max(1e-6,cHi-cLo)));
  const avgR=(arr,a,b)=>{ let s=0,c=0; for(let i=Math.max(0,a);i<Math.min(ns,b);i++){ s+=arr[i]; c++; } return c?s/c:0; };
  const W=4, nov=new Float32Array(ns);
  for(let s=W;s<ns-W;s++){
    nov[s]=Math.abs(avgR(sL,s,s+W)-avgR(sL,s-W,s))*1.2
          +Math.abs(c01(avgR(sC,s,s+W))-c01(avgR(sC,s-W,s)))*.6
          +Math.abs(avgR(sB,s,s+W)-avgR(sB,s-W,s));
  }
  const nm=mean(nov), nsd=Math.sqrt(mean(nov.map(v=>(v-nm)*(v-nm)))), thr=nm+.8*nsd;
  const cand=[]; for(let s=W;s<ns-W;s++) if(nov[s]>thr) cand.push(s);
  cand.sort((a,b)=>nov[b]-nov[a]);
  const bounds=[0]; for(const s of cand) if(bounds.every(b=>Math.abs(b-s)>=8)) bounds.push(s);
  bounds.sort((a,b)=>a-b);
  const sec=bounds.map((b,i)=>{
    const e=i+1<bounds.length?bounds[i+1]:ns;
    const c=c01(avgR(sC,b,e)), l=Math.max(0,Math.min(1,(avgR(sL,b,e)-lo10)/rng));
    const hue=(((.68-c*.55-l*.12+i*.09)%1)+1)%1;
    return {t0:b*sF*th, hue};
  });

  // ── Beats por flujo espectral ──
  onProg(.9,'Colocando píldoras...'); await sleep(0);
  const nz=a=>{ const m=mean(a)||1; return a.map(v=>v/m); };
  const nl=nz(fl), nmid=nz(fm), nh=nz(fh), fx=new Float32Array(nF);
  for(let f=0;f<nF;f++) fx[f]=nl[f]*1.3+nmid[f]+nh[f]*.8;
  const avg=smoothMA(fx,Math.round(.5/th)), gm=mean(fx), gap=Math.ceil(.14/th);
  const gap2=gap, ons=[]; let last=-gap2;
  for(let f=2;f<nF-2;f++){
    if(fx[f]>avg[f]*1.5+gm*.25 && fx[f]>=fx[f-1] && fx[f]>fx[f+1] && f-last>=gap2){
      const dl=nl[f], dm=nmid[f]*1.3, dh=nh[f];
      ons.push({f, band:(dl>=dm&&dl>=dh)?0:(dm>=dh?1:2), st:fx[f]/(avg[f]+gm*.5+1e-6), c:cen[f]});
      last=f;
    }
  }
  // Reparto equilibrado: terciles de centroide y mediana de fuerza calculados sobre los beats
  const cp1=pct(ons.map(o=>o.c),.33), cp2=pct(ons.map(o=>o.c),.66);
  // Fuerza y color por RANGO dentro de la canción: siempre salen los 4 colores repartidos y los golpes fuertes de verdad valen más
  const rank=key=>{ const ix=ons.map((_,i)=>i).sort((a,b)=>key(ons[a])-key(ons[b])||a-b),r=new Float32Array(ons.length); ix.forEach((o,k)=>r[o]=k/Math.max(1,ons.length-1)); return r; };
  const rS=rank(o=>o.st), rC=rank(o=>o.c);
  const beats=ons.map((o,idx)=>{
    let lane=o.c<cp1?0:(o.c<cp2?1:2);
    const hsh=(idx*2654435761>>>0)%5;
    if(hsh===0) lane=Math.max(0,lane-1); else if(hsh===1) lane=Math.min(2,lane+1);
    return {time:(o.f*hop+N*.25)/sr, lane, colorIdx:(rC[idx]>.5?2:0)+(rS[idx]>.5?1:0),
      pts:Math.round(100+rS[idx]*rS[idx]*900), spawned:false,
      grey:(o.f*hop/sr)>6 && ((idx*2246822519>>>0)%9)===4};   // ~11% bloques grises, no en los primeros 6 s
  });
  if(beats.length<10){ beats.length=0; for(let t=1,i=0;t<T-1;t+=.5,i++) beats.push({time:t,lane:i%3,colorIdx:(i>>1)%4,pts:150,spawned:false}); }

  onProg(1,'¡Listo!');
  return {beats,prof:{n,H,G,V,D,E,sec,dur:T}};
}

// ── KIT DE SÍNTESIS PARA LAS DEMOS (DemoKit) ────
// Todo se calcula muestra a muestra en JavaScript: sin archivos de audio, sin librerías.
// ── KIT DE SÍNTESIS EVOLUCIONADO (Con SVF, Saturación y Unísono Estéreo) ────
function demoKit(sr,seconds,seed0){
  const n=Math.ceil(seconds*sr);
  const dr=[new Float32Array(n),new Float32Array(n)], mu=[new Float32Array(n),new Float32Array(n)];
  let seed=seed0||20261015;
  const rnd=()=>{ seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/2147483648-1; };
  const hz=m=>440*Math.pow(2,(m-69)/12);
  const lpc=fc=>1-Math.exp(-2*Math.PI*Math.min(fc,sr*.45)/sr);
  const soft = x => x < -3 ? -1 : x > 3 ? 1 : x * (27 + x * x) / (27 + 9 * x * x);
  function add(buf,t0,len,fn,amp,pan){
    const s0=Math.max(0,Math.floor(t0*sr)), N=Math.min(Math.floor(len*sr),n-s0); if(N<=0) return;
    const th=((pan||0)+1)*Math.PI/4, gl=amp*Math.cos(th)*1.414, gr=amp*Math.sin(th)*1.414;
    for(let i=0;i<N;i++){ const v=fn(i/sr); buf[0][s0+i]+=v*gl; buf[1][s0+i]+=v*gr; }
  }

  // ── 1. FILTRO DE ESTADO VARIABLE (Chamberlin SVF - 12dB/oct + Resonancia) ──
  function createSVF(sr) {
    let low = 0, band = 0, high = 0;
    return (input, fc, q) => {
      const f = 2 * Math.sin(Math.PI * Math.min(fc, sr * 0.45) / sr);
      const qInv = 1 / (q || 1.0);
      high = input - low - qInv * band;
      band += f * high;
      low += f * band;
      return low; // Retorna pasa-bajos
    };
  }

  // ── PERCUSIÓN EVOLUCIONADA ──
  const kick=(t0,a,o,dc)=>{
    if(typeof o==='number') o=AUDIO_FIX?{lo:o,dec:dc||8}:{};      // forma corta: kick(t, vol, grave, caída)
    o=o||{};
    const f1=o.lo||42, f0=o.hi||180, k=o.k||45, dec=o.dec||8.0;
    const drive = o.drive || 1.8;
    add(dr,t0,o.len||0.4,t=>{
      const phase = 2 * Math.PI * (f1 * t + (f0 - f1) / k * (1 - Math.exp(-k * t)));
      let signal = Math.sin(phase) * Math.exp(-t * dec);
      const click = Math.sin(2 * Math.PI * 800 * t) * Math.exp(-t * 150) * 0.35;
      let mixed = (signal + click) * drive;
      return Math.tanh(mixed) * Math.min(1, t * 1200);
    },a,0);
  };

  const snare=(t0,a,o)=>{
    o=o||{};
    const tn=o.tone||175, nd=o.nd||18, td=o.td||25;
    const filterNoise = createSVF(sr);
    add(dr,t0,o.len||0.3,t=>{
      const x = rnd();
      const noiseComponent = filterNoise(x, 2200, 1.2) * Math.exp(-t * nd) * 0.7;
      const toneComponent = Math.sin(2 * Math.PI * tn * t) * Math.exp(-t * td) * 0.4;
      return Math.tanh((noiseComponent + toneComponent) * 1.3);
    },a,0);
  };

  const clap=(t0,a)=>{ let p=0; add(dr,t0,.3,t=>{ const x=rnd(), v=x-p*.7; p=x;
    return v*(Math.exp(-(t%.011)*90)*(t<.033?1:0)+Math.exp(-t*14)*.7); },a,0); };
  const snap=(t0,a,pan)=>{ let p=0; add(dr,t0,.12,t=>{ const x=rnd(), v=x-p*.9; p=x;
    return v*Math.exp(-t*55)*.8+Math.sin(2*Math.PI*1900*t)*Math.exp(-t*90)*.5; },a,pan||0); };
  const hat=(t0,a,open,pan)=>{ let p=0; add(dr,t0,open?.3:.07,t=>{ const x=rnd(), v=x-p; p=x; return v*Math.exp(-t*(open?13:75)); },a,pan||0); };
  const crash=(t0,a,len)=>{ let p=0; add(dr,t0,len||2.4,t=>{ const x=rnd(), v=x-p*.5; p=x; return v*Math.exp(-t*2.2); },a,0); };

  // ── SINTETIZADOR PRO (Mantiene el nombre 'syn' para compatibilidad total) ──
  function syn(buf, t0, len, f, a, pan, o) {
    o = o || {};
    const out = AUDIO_FIX ? buf : dr;                          // con AUDIO_FIX la música va a su canal y el bombo la "agacha"
    const det = o.det || [-12, -5, 0, 5, 12], D = det.length;
    const inc = det.map(d => f * Math.pow(2, d / 1200) / sr);
    const ph = det.map(() => rnd() * 0.5 + 0.5);
    const partialPans = det.map((_, idx) => (idx % 2 === 0 ? -0.6 : 0.6));

    const atk = o.atk || 0.01, rel = o.rel || 0.1, w = o.w || 0, tot = len + rel;
    const dk = Math.exp(-(o.dec || 0) / sr), ak = 1 / (atk * sr), rk = 1 / (rel * sr);
    const iN = Math.floor(tot * sr), rS = iN - Math.floor(rel * sr);

    // Instanciar filtros avanzados para L y R
    const filterL = createSVF(sr), filterR = createSVF(sr);
    let e = 1, i = 0;

    const s0 = Math.max(0, Math.floor(t0 * sr)), N = Math.min(Math.floor(tot * sr), n - s0);
    if (N <= 0) return;

    for (let step = 0; step < N; step++) {
      const t = step / sr;
      let sigL = 0, sigR = 0;

      for (let k = 0; k < D; k++) {
        let p = ph[k] + inc[k]; p -= Math.floor(p); ph[k] = p;
        const wave = w === 0 ? 2 * p - 1 : w === 1 ? (p < 0.5 ? 1 : -1) : Math.sin(6.2831853 * p);
        const panFactor = partialPans[k];
        const th = (panFactor + 1) * Math.PI / 4;
        sigL += wave * Math.cos(th);
        sigR += wave * Math.sin(th);
      }

      sigL /= D; sigR /= D;
      const targetFc = typeof o.lp === 'function' ? o.lp(t) : (o.lp || 2500);

      let outL = filterL(sigL, targetFc, o.Q || 1.0);
      let outR = filterR(sigR, targetFc, o.Q || 1.0);

      const env = Math.min(1, i * ak) * e * (i > rS ? Math.max(0, (iN - i) * rk) : 1);
      e *= dk; i++;

      const masterTh = ((pan || 0) + 1) * Math.PI / 4;

      out[0][s0 + step] += outL * env * a * Math.cos(masterTh) * 1.414;
      out[1][s0 + step] += outR * env * a * Math.sin(masterTh) * 1.414;
    }
  }


  // campana / cajita de música
  function bell(t0,m,a,pan,len){
    const f=hz(m), L=len||1.4, P=[[1,2.5,1],[2.76,5,.35],[5.4,9,.15]];
    add(mu,t0,L,t=>{ let s=0; for(const [r,d,g] of P) s+=Math.sin(6.2831853*f*r*t)*Math.exp(-t*d)*g; return s*Math.min(1,t*600); },a,pan);
  }
   // sílaba cantada tipo "chop": sierra filtrada por dos resonadores (formantes de la vocal)
  const bp=(fc,Q)=>{ const w=2*Math.PI*fc/sr, al=Math.sin(w)/(2*Q), a0=1+al, b0=al/a0, b2=-al/a0, a1=-2*Math.cos(w)/a0, a2=(1-al)/a0;
    let x1=0,x2=0,y1=0,y2=0; return x=>{ const y=b0*x+b2*x2-a1*y1-a2*y2; x2=x1; x1=x; y2=y1; y1=y; return y; }; };
  const VOW={oh:[500,900],ah:[800,1200],ee:[300,2300],oo:[320,800]};
  function chop(t0,len,m,a,pan,v){
    const f=hz(m), F=VOW[v||'oh'], b1=bp(F[0],6), b2=bp(F[1],8); let ph=0; const L=len+.08;
    add(mu,t0,L,t=>{ ph+=f*(1+.004*Math.sin(t*38))/sr; ph-=Math.floor(ph); const s=2*ph-1;
      return (b1(s)*1.6+b2(s))*Math.min(1,t/.012)*Math.exp(-t*(2.2/len))*Math.min(1,(L-t)/.08); },a,pan);
  }
 // ── transiciones ──
  function riser(t0,len,a){ let y=0; add(mu,t0,len,t=>{ const p=t/len, x=rnd(); y+=lpc(250+9000*p*p)*(x-y); return y*(.05+p*p*.9); },a,0); }
  function sweep(t0,len,f0,f1,a){
    const r=f1/f0, c=2*Math.PI*f0*len/Math.log(r);
    add(mu,t0,len,t=>Math.sin(c*(Math.pow(r,t/len)-1))*(t/len)*(t/len),a,0);
  }

  // ── Mezcla Final ──
  function mix(duckAt){
    const L=new Float32Array(n), R=new Float32Array(n), total=n/sr; let peak=0;
    const soft=x=>x<-3?-1:x>3?1:x*(27+x*x)/(27+9*x*x);
    for(let i=0;i<n;i++){
      const t=i/sr, g=duckAt(t), fade=t>total-.6?Math.max(0,(total-t)/.6):1;
      L[i]=soft((dr[0][i]+mu[0][i]*g)*.9)*fade; R[i]=soft((dr[1][i]+mu[1][i]*g)*.9)*fade;
      const a=Math.max(Math.abs(L[i]),Math.abs(R[i])); if(a>peak) peak=a;
    }
    if(peak>.92){ const k=.92/peak; for(let i=0;i<n;i++){ L[i]*=k; R[i]*=k; } }
    return {L,R,dur:total};
  }
  return {n,dr,mu,rnd,hz,lpc,soft,add,kick,snare,clap,snap,hat,crash,syn,bell,chop,riser,sweep,mix};
}

demoKit.metric=function(sr,BPM,BARS,tail,seed){
  const beat=60/BPM, bar=beat*4, K=demoKit(sr,BARS*bar+(tail==null?2.5:tail),seed);
  const T=(b,p)=>b*bar+(p||0)*beat;
  const duckBars=(arr,dk)=>t=>{ const b=Math.min(BARS-1,Math.floor(t/bar)); return 1-(t<BARS*bar?(arr[b]||0):0)*Math.exp(-(t%beat)/(dk||.13)); };
  const rawMix=K.mix;
  const mix=(d,dk)=>rawMix(typeof d==='function'?d:duckBars(d||[],dk));
  return Object.assign(K,{BPM,BARS,beat,bar,T,duckBars,mix});
};

// ── 🍬 COTTON SUGAR ── 140 BPM · Pop pastel · Do mayor · dificultad ●●●●● ──
// Función: renderCotton(sr, onProg)  →  async, devuelve {L, R, dur} (Float32Array estéreo + segundos).
// Necesita: sleep(ms) y el kit makeKit (ver make_kit.js).
// Uso:  const r = await renderCotton(44100, p => console.log(p));   // p va de 0 a ~0.85
// ── 🍬 COTTON SUGAR ───────────────────────────────────────────
// 140 BPM · Do mayor (C–Am–F–G) · 52 compases (~89 s)
// intro(0-7) · build(8-15) · drop dulce(16-31) · breakdown caja de música(32-39) · drop final(40-51)

async function renderCotton(sr,onProg){
  const BARS=52, K=demoKit.metric(sr,140,BARS,2.5,20261015);
  const {beat,bar,hz,T,add,syn,kick,snare,clap,hat,crash,riser,mu}=K;
  // campanita / caja de música: parciales inarmónicos que se apagan rápido
  const bell=(t0,m,a,pan,len)=>{
    const f=hz(m);
    add(mu,t0,len||1.3,t=>{
      const w=6.2831853*f*t;
      return (Math.sin(w)*Math.exp(-t*3.2)+Math.sin(w*2.756)*.35*Math.exp(-t*7)+Math.sin(w*5.404)*.12*Math.exp(-t*12))*Math.min(1,t*1500);
    },a,pan);
  };
  const CH=[{r:48,s:36,tri:[60,64,67]},{r:45,s:33,tri:[57,60,64]},{r:41,s:29,tri:[57,60,65]},{r:43,s:31,tri:[55,59,62]}];
  // estribillo de 4 compases: [posición en pulsos, nota MIDI, duración en pulsos]
  const HK=[
    [[0,76,.5],[.5,79,.5],[1,84,1],[2.5,79,.5],[3,76,1]],
    [[0,76,.5],[.5,81,.5],[1,84,1],[2.5,81,.5],[3,76,1]],
    [[0,77,.5],[.5,81,.5],[1,84,1],[2.5,81,.5],[3,77,1]],
    [[0,79,.5],[.5,83,.5],[1,86,1],[2,83,.5],[2.5,79,.5],[3,74,1]]];
  const HK4B=[[0,79,.5],[.5,83,.5],[1,86,.5],[1.5,88,.5],[2,86,1],[3,83,1]];
  const ARP=[0,1,2,3,2,1,2,3], BASS=[[0,0],[.5,12],[1.5,0],[2,0],[2.5,12],[3.5,7]];
  const duck=new Float32Array(BARS);

  for(let b=0;b<BARS;b++){
    const S=b<8?0:b<16?1:b<32?2:b<40?3:4, g=b%4, ch=CH[g], t0=T(b,0), drop=(S===2||S===4);
    duck[b]= drop?.5 : S===1?.18 : 0;

    // pad de seno, suave y brillante
    const padA=[.42,.3,.2,.5,.2][S];
    for(const m of ch.tri) syn(mu,t0,bar,hz(m),padA*.3,((m%5)-2)*.2,{det:[-7,7],w:2,atk:.35,rel:.4,lp:3000});

    // sub + bajo pizzicato saltarín
    if(drop) syn(mu,t0,bar,hz(ch.s),.22,0,{w:2,atk:.02,rel:.1,lp:300});
    if(drop||(S===1&&b>=12)) for(const [p,o] of BASS)
      syn(mu,T(b,p),beat*.4,hz(ch.r+o),.17,0,{w:0,atk:.003,rel:.04,dec:7,lp:t=>300+1500*Math.exp(-t*16)});

    // arpegio de campanitas
    if((S===0&&b>=2)||S===1||drop||S===3){
      const pool=[ch.tri[0]+12,ch.tri[1]+12,ch.tri[2]+12,ch.tri[1]+24], aA=S===0?.09:S===3?.1:.07;
      for(let i=0;i<8;i++) bell(T(b,i/2),pool[ARP[i]],aA,i%2?.35:-.35,.9);
    }
    // estribillo: lead cuadrado + campanita en los drops; solo caja de música en el breakdown
    const lead=(S===2&&b>=20)||S===4;
    if(lead||S===3){
      const hk=(g===3&&((b>>2)&1))?HK4B:HK[g];
      for(const [p,m,d] of hk){
        const tt=T(b,p);
        if(lead){ syn(mu,tt,d*beat*.92,hz(m),.085,0,{det:[-8,8],w:1,atk:.005,rel:.08,dec:2,lp:4200}); bell(tt,m,.07,.2,1.1); }
        else bell(tt,m,.15,.15,1.8);
      }
    }
    // stabs de acorde a contratiempo
    if(drop) for(const p of [.5,2.5]) for(const m of ch.tri)
      syn(mu,T(b,p),beat*.18,hz(m+12),.03,0,{w:1,atk:.003,rel:.04,lp:3200});

    // batería pop
    if(S!==3&&b>=6) for(let k=0;k<4;k++) kick(T(b,k),S===0?.4:S===1?.65:.85,52,8);
    if(S===0&&b>=4) for(let i=0;i<8;i++) hat(T(b,i/2),.07,false,i%2?.3:-.3);
    if(S===1||drop) for(let i=0;i<16;i++){ const off=(i%4===2); hat(T(b,i/4),off?.15:.05,off,i%2?.3:-.3); }
    if(drop){ clap(T(b,1),.5); clap(T(b,3),.5); }
    if(b===14||b===15||b===38||b===39){          // redoble de tensión
      const dens=b%2===0?2:4, a0=b%2===0?.2:.3;
      for(let i=0;i<4*dens;i++) snare(T(b,i/dens),a0+.4*i/(4*dens));
    }
    if(b===16||b===40) crash(t0,.28);
    if(b%3===2){ if(onProg) onProg(b/BARS*.85); await sleep(0); }
  }
  if(AUDIO_FIX){ riser(T(12,0),4*bar,.32); riser(T(36,0),4*bar,.32); }
  kick(T(BARS,0),1,52,8); crash(T(BARS,0),.3);
  for(const m of [84,88,91]) bell(T(BARS,0),m,.14,0,2.2);   // acorde final de campanitas
  return K.mix(duck,.15);
}

// ── 🌌 DARK MATTER ── 174 BPM · Dark DnB + growl · Re menor · dificultad ●●●○○ ──
// Función: renderDarkMatter(sr, onProg)  →  async, devuelve {L, R, dur} (Float32Array estéreo + segundos).
// Necesita: sleep(ms) y el kit demoKit (ver demo_kit.js).
// Uso:  const r = await renderDarkMatter(44100, p => console.log(p));   // p va de 0 a ~0.85
// ── DARK MATTER · dark drum & bass con medio tiempo dubstep · 174 BPM · Re menor (Dm7–Bbmaj7–Gm7–A7) ──
// (la versión original de Ámbar que dio origen a The Void)
// intro(0-7) vacío · build(8-15) · drop DnB(16-31) · breakdown medio tiempo con growl(32-39) · drop final(40-55) · cierre pesado(56-63)
async function renderDarkMatter(sr,onProg){
  const BPM=174, beat=60/BPM, bar=beat*4, BARS=64, K=demoKit(sr,BARS*bar+2.5,20261017);
  const {mu,dr,hz,lpc,rnd,add,syn,kick,snare,clap,hat,crash,bell,riser,sweep}=K;
  const T=(b,p)=>b*bar+p*beat;
  const CH=[{r:38,t:[50,53,57,60]},{r:34,t:[46,50,53,57]},{r:31,t:[43,46,50,53]},{r:33,t:[45,49,52,55]}];
  const KS={lo:48,hi:140,k:45,dec:9,len:.3,click:.45};                 // bombo seco y rápido
  const sat=x=>x/(1+Math.abs(x));

  // reese: tres sierras desafinadas → filtro de 2 polos que se abre y se cierra → saturación
  function reese(t0,len,m,a,o){
    const f=hz(m), cents=[-17,0,17], inc=cents.map(c=>f*Math.pow(2,c/1200)/sr), ph=cents.map(()=>rnd()*.5+.5);
    const lfo=o.lfo||0, lo=o.lo||300, hi=o.hi||1400, drive=o.drive||2.2, L=len+.05; let y1=0,y2=0;
    add(mu,t0,L,t=>{ let s=0;
      for(let k=0;k<3;k++){ ph[k]+=inc[k]*(1+.002*Math.sin(t*2.1+k)); ph[k]-=Math.floor(ph[k]); s+=2*ph[k]-1; }
      const c=lpc(lo+(hi-lo)*(.5+.5*Math.sin(6.2831853*lfo*t))); y1+=c*(s/3-y1); y2+=c*(y1-y2);
      return sat(y2*drive)*Math.min(1,t/.01)*Math.min(1,(L-t)/.05)*1.2; },a,0);
  }
  // growl: FM con índice modulado por un LFO al ritmo (el "wob" dubstep) → saturación → filtro que respira
  function growl(t0,len,m,a,rate){
    const f=hz(m), L=len+.04; let pc=0,pm=0,y=0;
    add(mu,t0,L,t=>{ pc+=f/sr; pm+=f*2.01/sr; pc-=Math.floor(pc); pm-=Math.floor(pm);
      const lf=.5+.5*Math.sin(6.2831853*rate*t), x=sat(2.5*Math.sin(6.2831853*pc+(1.5+6*lf)*Math.sin(6.2831853*pm)));
      y+=lpc(500+3000*lf)*(x-y);
      return y*Math.min(1,t/.008)*Math.min(1,(L-t)/.04)*1.3; },a,0);
  }
  function rim(t0,a,pan){ let p=0; add(dr,t0,.1,t=>{ const x=rnd(), v=x-p*.5; p=x; return Math.sin(2*Math.PI*880*t)*Math.exp(-t*70)+v*Math.exp(-t*90)*.6; },a,pan); }   // clic seco
  function wash(t0,len,a,fc){ let y=0; add(mu,t0,len,t=>{ y+=lpc(fc)*(rnd()-y); return y*Math.min(1,t/.8)*Math.min(1,(len-t)/.8); },a,0); }
  function impact(t0,a){ add(mu,t0,1.1,t=>Math.sin(2*Math.PI*(35*t+(85/3)*(1-Math.exp(-3*t))))*Math.exp(-t*2.6),a,0); }   // sub que cae

  const mode=new Uint8Array(BARS);                                      // para el sidechain: 1 build · 2 DnB · 3 medio tiempo
  for(let b=0;b<BARS;b++){
    const S=b<8?0:b<16?1:b<32?2:b<40?3:b<56?4:5, ch=CH[b%4], t0=T(b,0), dnb=(S===2||S===4), half=(S===3||S===5);
    mode[b]= dnb?2 : half?3 : S===1&&b>=10?1 : 0;

    // pad oscuro y viento
    const padA=[.2,.15,.1,.14,.1,.12][S], padLp=S===0?300+b*40 : S===3?500+(b-32)*60 : 700;
    for(const m of ch.t) syn(mu,t0,bar,hz(m),padA*.3,((m%5)-2)*.2,{det:[-12,12],w:0,atk:.9,rel:.6,lp:padLp});
    if(S<=1||S===3) wash(t0,bar,S===3?.07:.05,S===3?2500:1500);
    if(S===0||S===3) bell(T(b,b%2?2.5:0),ch.t[(b>>1)%4]+24,.1,b%2?.35:-.35,2);   // campana lejana

    // graves: sub + reese
    if(S>=1||b>=6){
      const sA=S===0?.12:dnb?.45:S===3?.14:.2;
      add(mu,t0,bar*.97,t=>Math.sin(2*Math.PI*hz(ch.r)*t)*Math.min(1,t*40)*(dnb?Math.exp(-t*.9):1)*Math.min(1,(bar*.97-t)*30),sA,0);
    }
    if(dnb){
      reese(T(b,0),beat*2.4,ch.r+12,.42,{lfo:S===4?1/beat:1/(beat*2),lo:260,hi:S===4?1900:1400});
      reese(T(b,2.5),beat*1.4,ch.r+12,.4,{lfo:S===4?1/beat:1/(beat*2),lo:260,hi:S===4?1900:1400});
      for(const p of [1.5,3.5]) for(const m of ch.t.slice(0,3))
        syn(mu,T(b,p),beat*.22,hz(m+12),.1,((m%3)-1)*.3,{det:[-10,10],w:0,atk:.003,rel:.05,dec:6,lp:t=>300+2800*Math.exp(-t*12)});
      if(S===4&&b%8===7) growl(T(b,2),beat*1.9,ch.r+12,.2,3/beat);                    // relleno de "wob" antes de cambiar
    }
    if(half){
      growl(T(b,0),beat*1.85,ch.r+12,S===5?.18:.1,2/beat);
      growl(T(b,2),beat*1.85,ch.r+15,S===5?.18:.1,S===5?4/beat:2/beat);
    }
    if(S===1&&b>=12) reese(t0,bar,ch.r+12,.13,{lfo:1/(beat*2),lo:200,hi:300+(b-12)*220});

    // batería
    if(dnb){
      kick(T(b,0),1,KS); kick(T(b,2.5),.9,KS);
      snare(T(b,1),.85,{tone:235,nd:14,td:24}); snare(T(b,3),.85,{tone:235,nd:14,td:24});
      snare(T(b,1.75),.12,{tone:200,nd:22,td:40}); snare(T(b,3.75),.12,{tone:200,nd:22,td:40});
      for(let i=0;i<8;i++) hat(T(b,i/2),i%2?.16:.08,false,i%2?.3:-.3);
      hat(T(b,3.5),.18,true,.3);
    }
    if(S===4||(S===2&&b>=24)){                                   // arpegio oscuro (más tráfico en la segunda mitad)
      const pool=ch.t.map(m=>m+24), pat=(b%2)?[3,-1,2,3,-1,1,2,-1]:[2,3,-1,1,2,-1,3,1];
      for(let i=0;i<8;i++) if(pat[i]>=0) syn(mu,T(b,i/2),beat*.4,hz(pool[pat[i]]),.09,i%2?.4:-.4,{det:[-8,8],w:1,atk:.003,rel:.05,dec:7,lp:t=>700+3200*Math.exp(-t*13)});
    }
    if(S===4||(S===2&&b>=20)) for(const p of [.5,1.25,2,3.25]) rim(T(b,p),.16,(p>2?.4:-.4));   // sincopa extra = más tráfico
    if(half){
      kick(T(b,0),1,KS); snare(T(b,2),.95,{tone:210,nd:12,td:20,len:.3}); clap(T(b,2),.45);
      for(let i=0;i<8;i++) hat(T(b,i/2),i%2?.06:.03,false,i%2?.3:-.3);
      if(S===5&&b%2===1) kick(T(b,3.5),.8,KS);
    }
    if(S===1&&b>=8) for(let k=0;k<4;k++) kick(T(b,k),.3+.4*(b-8)/8,KS);
    if(S===1&&b>=10) for(let i=0;i<8;i++) hat(T(b,i/2),.06,false,i%2?.3:-.3);
    if(b===14||b===15||b===38||b===39){
      const dens=b%2===0?2:4, a0=b%2===0?.25:.32;
      for(let i=0;i<4*dens;i++) snare(T(b,i/dens),a0+.45*i/(4*dens),{tone:240,nd:15,td:26});
    }
    if(b===16||b===40||b===56){ crash(t0,.3,2.2); impact(t0,.55); }
    if(b%3===2){ if(onProg) onProg(b/BARS*.85); await sleep(0); }
  }
  for(const b of [12,36]){ riser(T(b,0),4*bar,.3); sweep(T(b,0),4*bar,120,1800,.05); }
  kick(T(BARS,0),1,KS); crash(T(BARS,0),.32); impact(T(BARS,0),.6);

  // sidechain "a la medida" de cada tipo de patrón (DnB: bombos en 1 y 2.5 · medio tiempo: solo el 1 · build: cada pulso)
  const KT={1:[0,1,2,3],2:[0,2.5],3:[0]};
  return K.mix(t=>{
    if(t>=BARS*bar) return 1;
    const b=Math.floor(t/bar), md=mode[b]; if(!md) return 1;
    const ph=(t-b*bar)/beat; let d=9; for(const k of KT[md]){ const x=ph-k; if(x>=0&&x<d) d=x; }
    return 1-(md===2?.78:md===3?.6:.35)*Math.exp(-d*beat/.09);
  });
}

// ── ⚡ ELECTRONIC RUSH · 128 BPM · Electro · La menor · dificultad ●●○○○ ──
// Misma canción que la versión original, reescrita para usar `demoKit.metric` (el kit de Demo Kit),
// de modo que el estudio pueda convertirla en un proyecto editable.
// 128 BPM · La menor (Am–F–C–G) · 48 compases (~92 s)
// intro(0-7) · build(8-15) · drop(16-31) · breakdown(32-39) · drop final(40-47)
// BPM = 128 | BARS = 48
async function renderDemo(sr, onProg) {
  const K = demoKit.metric(sr, 128, 48, 2.5, 20261012);
  const { BARS, beat, bar, T, mu } = K, hz = K.hz;

  const CH = [{ r: 33, tri: [57, 60, 64] }, { r: 29, tri: [57, 60, 65] }, { r: 36, tri: [55, 60, 64] }, { r: 31, tri: [55, 59, 62] }];
  const ARP = [0, 1, 2, 3, 2, 1, 2, 3, 0, 1, 2, 3, 3, 2, 1, 2];
  const MA = [3, -1, 2, 3, -1, 1, 2, -1], MB = [2, -1, 3, -1, 2, 1, 0, -1];
  const duck = new Array(BARS).fill(0);

  for (let b = 0; b < BARS; b++) {
    const S = b < 8 ? 0 : b < 16 ? 1 : b < 32 ? 2 : b < 40 ? 3 : 4, ch = CH[b % 4], drop = (S === 2 || S === 4);
    duck[b] = drop ? .72 : S === 1 ? .25 + (b - 8) * .05 : (S === 0 && b >= 6) ? .1 : 0;

    // pad (respira: abierto en intro/breakdown, discreto en drops)
    const padA = [.5, .32, .2, .5, .2][S];
    const padLp = S === 0 ? 500 + b * 180 : S === 3 ? 900 + (b - 32) * 250 : S === 1 ? 1800 : 2200;
    for (const m of ch.tri) K.syn(mu, T(b, 0), bar, hz(m), padA * .35, (m % 3 - 1) * .4, { det: [-8, 8], w: 0, atk: .5, rel: .4, lp: padLp });

    // sub + bajo a contratiempo
    if (S === 1 || drop) K.syn(mu, T(b, 0), bar, hz(ch.r), .28, 0, { w: 2, atk: .02, rel: .1, lp: 300 });
    if (drop || (S === 1 && b >= 12))
      for (let k = 0; k < 4; k++) K.syn(mu, T(b, k + .5), beat * .45, hz(ch.r + 12), .2, 0,
        { det: [-6, 6], w: 0, atk: .004, rel: .05, dec: 3, lp: t => 260 + 900 * Math.exp(-t * 14) });

    // arpegio de 16avos
    if ((S === 0 && b >= 2) || S === 1 || drop) {
      const oct = S >= 2 ? 12 : 0, pool = [ch.tri[0], ch.tri[1], ch.tri[2], ch.tri[0] + 12].map(m => m + oct);
      const aA = S === 0 ? .07 : S === 1 ? .1 : .12;
      for (let i = 0; i < 16; i++) K.syn(mu, T(b, i / 4), beat * .22, hz(pool[ARP[i]]), aA, i % 2 ? .35 : -.35,
        { w: 0, atk: .002, rel: .03, dec: 9, lp: S === 0 ? 1400 : 2800 });
    }
    // lead (a partir del compás 20 del primer drop y todo el drop final)
    if ((S === 2 && b >= 20) || S === 4) {
      const pool = [...ch.tri.map(m => m + 12), ch.tri[0] + 24], mo = b % 2 ? MB : MA;
      for (let i = 0; i < 8; i++) if (mo[i] >= 0)
        K.syn(mu, T(b, i / 2), beat * .42, hz(pool[mo[i]]), .1, 0, { det: [-10, 10], w: 1, atk: .006, rel: .08, dec: 2.5, lp: 3200 });
    }
    // melodía del breakdown
    if (S === 3) [[0, ch.tri[2] + 12], [2, ch.tri[0] + 24]].forEach(([p, m]) =>
      K.syn(mu, T(b, p), beat * 1.9, hz(m), .16, .2, { w: 2, atk: .004, rel: .4, dec: 1.4, lp: 2500 }));

    // batería
    if (S !== 3 && b >= 6) for (let k = 0; k < 4; k++) K.kick(T(b, k), S === 0 ? .5 : S === 1 ? .75 : 1);
    if (S === 0 && b >= 4) for (let i = 0; i < 8; i++) K.hat(T(b, i / 2), .1, false, i % 2 ? .3 : -.3);
    if (S === 1 || drop) for (let i = 0; i < 16; i++) {
      const off = (i % 4 === 2); K.hat(T(b, i / 4), (off ? .17 : .09) * (S === 1 ? .8 : 1), off, i % 2 ? .3 : -.3);
    }
    if (drop) { K.clap(T(b, 1), .55); K.clap(T(b, 3), .55); }
    if (b === 14 || b === 15 || b === 38 || b === 39) {          // redoble de tensión
      const dens = b % 2 === 0 ? 2 : 4, a0 = b % 2 === 0 ? .25 : .35;
      for (let i = 0; i < 4 * dens; i++) K.snare(T(b, i / dens), a0 + .45 * i / (4 * dens));
    }
    if (b === 16 || b === 40) K.crash(T(b, 0), .3);
    if (b % 3 === 2) { if (onProg) onProg(b / BARS * .85); await sleep(0); }   // cede el hilo: la UI no se congela
  }
  K.riser(T(12, 0), 4 * bar, .5); K.riser(T(36, 0), 4 * bar, .5);
  K.kick(T(BARS, 0), 1); K.crash(T(BARS, 0), .35);

  return K.mix(duck, .13);   // sidechain por compás (decae en cada pulso)
}

// ── 🌑 EVENT HORIZON ── 140 BPM · Dubstep · Fa menor · dificultad ●○○○○ ──
// Función: renderVoidV2(sr, onProg)  →  async, devuelve {L, R, dur} (Float32Array estéreo + segundos).
// Necesita: sleep(ms) y el kit demoKit (ver demo_kit.js).
// Uso:  const r = await renderVoidV2(44100, p => console.log(p));   // p va de 0 a ~0.85
// ── EVENT HORIZON · dubstep en medio tiempo · 140 BPM · Fa menor frigio (Fm7–Gb–Fm7–Ebm) ──
// Recorrido (la pista sigue el volumen: fuerte = caída, suave = subida):
//   0-8 subida (cadena de montaña rusa) · 9-15 acercamiento al horizonte · 16-21 caída corta y violenta
//   22-27 paz y segunda subida · 28-34 la caída al revés (drop A en reversa real) · 35-49 picada que escala sin parar · 50 singularidad
async function renderVoidV2(sr,onProg){
  const BPM=140, beat=60/BPM, bar=beat*4, BARS=51, K=demoKit(sr,BARS*bar+2.5,20261018);
  const {n,mu,dr,hz,lpc,rnd,add,syn,kick,snare,clap,hat,crash,chop,riser,sweep}=K;
  const T=(b,p)=>b*bar+p*beat;
  // acordes (F=pedal en el sub): Fm7 · Gb · Fm7 · Ebm  → el b2 (Gb) es lo que le da el color "frigio" amenazante
  const CH=[{t:[53,56,60,63]},{t:[54,58,61,65]},{t:[53,56,60,63]},{t:[51,54,58,61]}];
  const KS={lo:42,hi:130,k:40,dec:7,len:.42,click:.4};                  // bombo grave y largo (medio tiempo)
  const sat=x=>x/(1+Math.abs(x));

  // growl: FM con índice modulado (rate en ciclos/s; 0 = índice fijo) → saturación → filtro que respira
  function growl(t0,len,m,a,rate,i0,i1,ratio){
    const f=hz(m), L=len+.04, r=ratio||2.01; let pc=0,pm=0,y=0;
    add(mu,t0,L,t=>{ pc+=f/sr; pm+=f*r/sr; pc-=Math.floor(pc); pm-=Math.floor(pm);
      const lf=.5+.5*Math.sin(6.2831853*rate*t), ix=i0+(i1-i0)*lf;
      const x=sat(2.6*Math.sin(6.2831853*pc+ix*Math.sin(6.2831853*pm)));
      y+=lpc(450+3200*lf)*(x-y);
      return y*Math.min(1,t/.008)*Math.min(1,(L-t)/.04)*1.3; },a,0);
  }
  // sub senoidal: fall=true arranca una octava arriba y cae · rise=true sube desde media octava abajo
  function sub(t0,len,m,a,fall,rise){ const f=hz(m); let ph=0;
    add(mu,t0,len,t=>{ const fx=fall?f*(1+Math.exp(-t*6)) : rise?f*(.5+.5*(1-Math.exp(-t*2.2))) : f;
      ph+=fx/sr; ph-=Math.floor(ph);
      return Math.sin(6.2831853*ph)*Math.min(1,t*40)*Math.min(1,(len-t)*30); },a,0);
  }
  function tail(t0,a){ let y=0; add(dr,t0,1.1,t=>{ y+=lpc(5500)*(rnd()-y); return y*Math.exp(-t*4.5)*Math.min(1,t/.01); },a,0); }   // cola larga del snare
  function tom(t0,a,f0){ add(dr,t0,.35,t=>Math.sin(2*Math.PI*(f0*.55*t+(f0*.45/18)*(1-Math.exp(-18*t))))*Math.exp(-t*9)*Math.min(1,t*500),a,0); }
  function rev(t0,len,a){ let p=0; add(mu,t0,len,t=>{ const x=rnd(), v=x-p*.3; p=x; const q=t/len; return v*q*q*q; },a,0); }   // platillo invertido
  function wash(t0,len,a,fc){ let y=0; add(mu,t0,len,t=>{ y+=lpc(fc)*(rnd()-y); return y*Math.min(1,t/.8)*Math.min(1,(len-t)/.8); },a,0); }
  function impact(t0,a){ add(mu,t0,1.4,t=>Math.sin(2*Math.PI*(32*t+(80/3)*(1-Math.exp(-3*t))))*Math.exp(-t*2.2),a,0); }
  // clack de la cadena de la montaña rusa (clic seco con un "tonk" metálico)
  function clack(t0,a){ let p=0; add(dr,t0,.07,t=>{ const x=rnd(), v=x-p*.5; p=x;
    return v*Math.exp(-t*140)*.7+Math.sin(2*Math.PI*(1200+600*Math.exp(-t*90))*t)*Math.exp(-t*160)*.5; },a,((t0*7)%1)-.5); }
  // ping de sonar: seno puro con ecos que se van apagando y rebotando de lado a lado (sustituye a las campanitas)
  function ping(t0,m,a){ const f=hz(m);
    for(let k=0;k<5;k++) add(mu,t0+k*.62,1.8,t=>(Math.sin(6.2831853*f*t)+.18*Math.sin(6.2831853*f*2.01*t))*Math.exp(-t*(2.4+k*.8))*Math.min(1,t*800),a*Math.pow(.55,k),k%2?.5:-.5); }

  // ── efectos sobre lo ya renderizado (música y batería) ──
  const S_=t=>Math.floor(t*sr);
  function stutter(t0,len,slice){                      // glitch: repite un trocito
    const s0=S_(t0), sl=Math.max(1,S_(slice)), Ln=Math.min(S_(len),n-s0); if(Ln<=0) return;
    for(const buf of [mu,dr]) for(let c=0;c<2;c++){ const B=buf[c]; for(let i=sl;i<Ln;i++) B[s0+i]=B[s0+(i%sl)]; }
  }
  function tapeStop(t0,len){                           // la cinta se frena hasta detenerse
    const s0=S_(t0), Ln=Math.min(S_(len),n-s0); if(Ln<=0) return;
    for(const buf of [mu,dr]) for(let c=0;c<2;c++){ const B=buf[c], src=B.slice(s0,s0+Ln); let pos=0;
      for(let i=0;i<Ln;i++){ const q=i/Ln; pos+=(1-q)*(1-q); const p0=Math.floor(pos), fr=pos-p0;
        const x0=src[Math.min(Ln-1,p0)], x1=src[Math.min(Ln-1,p0+1)]; B[s0+i]=(x0+(x1-x0)*fr)*(1-q*q); } }
  }
  function silence(t0,t1){ const a=S_(t0), b=Math.min(S_(t1),n); for(const buf of [mu,dr]) for(let c=0;c<2;c++) buf[c].fill(0,a,b); }
  function reversePlace(a0,a1,d0,g){                   // pega el audio [a0,a1) al revés a partir de d0
    const s0=S_(a0), s1=Math.min(S_(a1),n), d=S_(d0);
    for(const buf of [mu,dr]) for(let c=0;c<2;c++){ const B=buf[c]; for(let i=0;i<s1-s0&&d+i<n;i++) B[d+i]+=B[s1-1-i]*g; }
  }

  const mode=new Uint8Array(BARS);                                      // sidechain: 1 cada pulso · 2 bombo en 1 · 3 en 1 y 2.5 · 4 en 1, 2.5 y 4.5 · 5 cada pulso (fuerte)
  const RID=[[1,0,1,1,0,1,1,0,1,0,0,0],[1,0,1,1,0,1,1,0,1,1,0,1],[1,0,1,1,0,0,1,0,1,1,0,0],[1,1,1,0,1,1,0,1,1,0,0,0]];
  const PING=[65,72,68,75];
  function riddim(b,t0,acc0,off0,oct){                                  // riddim en tresillos (12 casillas por compás)
    const P=RID[b%4], sl=beat/3;
    for(let i=0;i<12;i++) if(P[i]){ const acc=(i%3===0), m=(i===8||i===9)?42:41;
      growl(t0+i*sl,sl*.82,m,acc?acc0:off0,0,acc?3:6,acc?6:11,acc?2.01:3.01);
      if(oct) growl(t0+i*sl,sl*.82,m+12,acc?.13:.09,0,acc?2:4,acc?5:8,1.5); }
  }
  const stab=(t0,ch,pos)=>{ for(const m of ch.t.slice(0,3))
    syn(mu,t0+pos*beat,beat*.3,hz(m+12),.08,((m%3)-1)*.3,{det:[-12,12],w:0,atk:.003,rel:.08,dec:5,lp:t=>400+2600*Math.exp(-t*10)}); };

  for(let b=0;b<BARS;b++){
    const S=b<=8?0:b<=15?1:b<=21?2:b<=27?3:b<=34?4:b<=41?5:b<=47?6:b<=49?7:8, ch=CH[b%4], t0=T(b,0);
    mode[b]= (b>=14&&b<=15)?1 : S===2?((b%2)?3:2) : S===5?3 : S===6?4 : S===7?5 : 0;

    // pad oscuro (casi nada en la subida y la paz, se abre en el acercamiento)
    const padA=[.1,.16,.1,.2,.05,.1,.1,.1,.06][S], padLp=S===0?260+b*40 : S===1?700+(b-9)*130 : S===3?600+(b-22)*130 : 700;
    for(const m of ch.t) syn(mu,t0,bar,hz(m),padA*.3,((m%5)-2)*.2,{det:[-12,12],w:0,atk:.9,rel:.6,lp:padLp});

    // ── 0-8 · LA SUBIDA: drone que se abre y clacks de cadena que aceleran ──
    if(S===0){
      syn(mu,t0,bar,hz(29),.2,0,{det:[-14,0,14],w:0,atk:1.2,rel:1,lp:140+b*55});
      if(b>=3) sub(t0,bar,29,.06+.015*(b-3));
      const sp=b<4?1:b<7?.5:.25;
      for(let p=0;p<4;p+=sp) clack(T(b,p),.07+.008*b);
      wash(t0,bar,.035,800);
    }
    // ── 9-15 · EL ACERCAMIENTO: growls cada vez más rápidos y más graves, latido, redoble ──
    if(S===1){
      const k=b-9;
      syn(mu,t0,bar,hz(29),.2,0,{det:[-14,0,14],w:0,atk:.6,rel:.6,lp:500+k*140});
      sub(t0,bar,29,.16+.025*k);
      growl(t0,bar*.95,41-k,.07+.016*k,(1+k*.5)/beat,2,7+k*.4,2.01);
      wash(t0,bar,.05,1200+k*300);
      if(b<=11) for(let p=0;p<4;p+=.25) clack(T(b,p),.1);
      if(b>=12) kick(t0,.5,KS);
      if(b>=14) for(let q=1;q<4;q++) kick(T(b,q),.55+.1*(b-14),KS);
      if(b>=14) for(let i=0;i<16;i++) hat(T(b,i/4),.04+.06*i/16,false,i%2?.3:-.3);
      else if(b>=12) for(let i=0;i<8;i++) hat(T(b,i/2),.05,false,i%2?.3:-.3);
    }
    // ── 16-21 · TE ATRAPA: caída corta y violenta (drop A) ──
    if(S===2){
      const slow=b<19;
      sub(t0,bar*.98,29,.5,b===16||b===19);
      growl(T(b,0),beat*1.9,41,.3,slow?1/(beat*2):1/beat,2,7,2.01);
      growl(T(b,2),beat*1.9,(b%2?42:41),.3,slow?1/beat:2/beat,3,9,3.01);
      if(!slow) stab(t0,ch,1.5);
      kick(T(b,0),1,KS); if(b%2===1) kick(T(b,1.5),.85,KS);
      snare(T(b,2),.95,{tone:195,nd:11,td:18,len:.32}); clap(T(b,2),.5); tail(T(b,2),.22);
      for(let i=0;i<8;i++) hat(T(b,i/2),i%2?.07:.035,false,i%2?.3:-.3);
      if(b===21){ for(let i=0;i<8;i++) hat(T(b,3+i/8),.05+.1*i/8,false,i%2?.3:-.3); [3,3.33,3.66].forEach((p,i)=>tom(T(b,p),.5,150-i*20)); }
    }
    // ── 22-27 · LA PAZ: pad, sub, pings de sonar, coro grave y la cadena otra vez, más lenta ──
    if(S===3){
      const k=b-22;
      sub(t0,bar,29,.12);
      ping(T(b,b%2?2.5:0),PING[(b>>1)%4],.1);
      if(b%2===1) ping(T(b,3.25),71,.05);                                // Si natural: tritono contra el Fa
      chop(t0,bar*.95,ch.t[b%2?2:0],.09,b%2?.25:-.25,'oo');
      wash(t0,bar,.05,1500);
      const sp=b<=24?1:.5;
      for(let p=0;p<4;p+=sp) clack(T(b,p),.07+.01*k);
    }
    // ── 28-34 · AL REVÉS: el drop A en reversa real (se añade después del bucle) + sub que sube ──
    if(S===4){ sub(t0,bar*.98,29,.25,false,true); wash(t0,bar,.08,5200); growl(t0,bar*.97,41,b>=32?.26:.12,1/beat,2,8,2.01); }
    // ── 35-49 · LA PICADA: riddim que no se asienta; u (0→1) sube el volumen y el brillo compás a compás ──
    if(S>=5&&S<=7){
      const lvl=S===5?0:S===6?1:2, u=(b-35)/14;
      sub(t0,bar*.98,29,.5,b%4===3);
      wash(t0,bar,.16+.05*u,6500);                                      // ruido de banda ancha: es lo que más "suena fuerte" para el juego
      if(b%2===1) crash(t0,.1+.06*u,1.8);
      growl(t0,bar*.97,41,.27+.04*lvl,(1+lvl)/beat,2,8,2.01);                // cama continua de growl: da el cuerpo que le faltaba al riddim
      riddim(b,t0,.26+.03*lvl+.02*u,.2+.02*lvl+.01*u,lvl>=1);
      if(lvl>=1||b%2===1) stab(t0,ch,3);
      kick(T(b,0),1,KS); kick(T(b,1.5),.85,KS);
      if(lvl>=1) kick(T(b,3.5),.8,KS);
      if(lvl===2) for(const q of [1,2,3]) kick(T(b,q),.75,KS);
      snare(T(b,2),.95,{tone:195,nd:11,td:18,len:.32}); clap(T(b,2),.5); tail(T(b,2),.22);
      if(b%2===1) snare(T(b,3.5),.2,{tone:230,nd:20,td:32});
      if(lvl>=1&&b%2===1) [3,3.33,3.66].forEach((p,i)=>snare(T(b,p),.3+.1*i,{tone:215,nd:16,td:26}));
      if(lvl===2&&b===49) for(let i=0;i<16;i++) snare(T(b,i/4),.3+.55*i/16,{tone:210,nd:14,td:24});
      if(lvl<2) for(let i=0;i<12;i++) hat(t0+i*beat/3,i%3===0?.08:.045,i===5||i===11,i%2?.3:-.3);
      else for(let i=0;i<24;i++) hat(t0+i*beat/6,i%6===0?.09:.05,false,i%2?.3:-.3);
      if(b===41||b===47) [3,3.33,3.66].forEach((p,i)=>tom(T(b,p),.5,150-i*20));
    }
    // ── 50 · LA SINGULARIDAD: caída del sub (el golpe final se añade después del bucle) ──
    if(S===8) sub(t0,bar*1.5,29,.6,true);

    if(b===16){ crash(t0,.3,2.6); impact(t0,.6); }
    if(b===14||b===15){                                                  // redoble de tensión
      const dens=b%2===0?2:4, a0=b%2===0?.2:.28;
      for(let i=0;i<4*dens;i++) snare(T(b,i/dens),a0+.4*i/(4*dens),{tone:200,nd:13,td:22});
    }
    if(b===35){ crash(t0,.25,2.2); impact(t0,.5); }
    if(b%3===2){ if(onProg) onProg(b/BARS*.85); await sleep(0); }
  }
  // transiciones largas
  riser(T(12,0),3*bar,.25); sweep(T(12,0),3*bar,120,1800,.05); rev(T(13,0),2*bar,.16);
  rev(T(26,1.5),beat*5,.12);
  rev(T(34,0),bar,.2); rev(T(41,0),bar,.2);
  riser(T(47,0),3*bar,.3); sweep(T(47,0),3*bar,120,2400,.06); rev(T(47,0),bar,.22);

  // la caída al revés: el drop A (compases 16-21) pegado en reversa en los compases 28-34
  reversePlace(T(16,0),T(22,0),T(28,0),.9);
  // el horizonte: la cinta se frena y queda un instante de silencio antes de caer; otro silencio en la cresta de la segunda subida
  tapeStop(T(15,2),1.5*beat); silence(T(15,3.5),T(16,0));
  silence(T(27,3),T(28,0));
  stutter(T(21,3),beat,beat/4); stutter(T(41,3),beat,beat/6); stutter(T(49,2.5),1.5*beat,beat/8);
  kick(T(50,0),1,KS); crash(T(50,0),.4,3.5); impact(T(50,0),.9);

  const KT={1:[0,1,2,3],2:[0],3:[0,1.5],4:[0,1.5,3.5],5:[0,1,2,3]};
  return K.mix(t=>{
    if(t>=BARS*bar) return 1;
    const b=Math.floor(t/bar), md=mode[b]; if(!md) return 1;
    const ph=(t-b*bar)/beat; let d=9; for(const k of KT[md]){ const x=ph-k; if(x>=0&&x<d) d=x; }
    return 1-(md===1?.35:.7)*Math.exp(-d*beat/.1);
  });
}

// ── ☁️ MARSHMALLOW SKY ── 150 BPM · Future bass dulce · Do mayor · dificultad ●●○○○ ──
// Función: renderCottonV2(sr, onProg)  →  async, devuelve {L, R, dur} (Float32Array estéreo + segundos).
// Necesita: sleep(ms) y el kit demoKit (ver demo_kit.js).
// Uso:  const r = await renderCottonV2(44100, p => console.log(p));   // p va de 0 a ~0.85
// ── COTTON SUGAR · future bass dulce · 150 BPM · Do mayor (Cmaj7–Am7–Fmaj7–G6) ──
// intro(0-7) cajita de música · build(8-15) · drop(16-31) · breakdown(32-39) · drop final(40-55)
async function renderCottonV2(sr,onProg){
  const BPM=150, beat=60/BPM, bar=beat*4, BARS=56, K=demoKit(sr,BARS*bar+2.5,20261016);
  const {mu,hz,syn,kick,snare,clap,snap,hat,crash,bell,chop,riser,sweep}=K;
  const T=(b,p)=>b*bar+p*beat;
  const CH=[{r:36,t:[60,64,67,71]},{r:33,t:[57,60,64,67]},{r:29,t:[53,57,60,64]},{r:31,t:[55,59,62,64]}];
  const KS={lo:52,hi:125,k:35,dec:8,len:.4};                    // bombo suave y redondo
  const duck=new Float32Array(BARS);
  for(let b=0;b<BARS;b++){
    const S=b<8?0:b<16?1:b<32?2:b<40?3:4, ch=CH[b%4], t0=T(b,0), drop=(S===2||S===4);
    duck[b]= drop?.7 : S===1?.2+(b-8)*.05 : 0;

    // pad aireado que se abre con la sección
    const padA=[.3,.24,.2,.3,.2][S], padLp=S===0?900+b*120 : S===3?1100+(b-32)*150 : S===1?1900 : 2600;
    for(const m of ch.t) syn(mu,t0,bar,hz(m),padA*.3,((m%5)-2)*.18,{det:[-9,9],w:0,atk:.5,rel:.5,lp:padLp});

    // cajita de música (intro, inicio del build y breakdown)
    if(S===0||S===3||(S===1&&b<12)){
      const pool=ch.t.map(m=>m+24), pat=S===1?[0,-1,2,-1,1,-1,3,-1]:[0,2,1,3,2,1,3,2];
      for(let i=0;i<8;i++) if(pat[i]>=0) bell(T(b,i/2),pool[pat[i]],S===3?.11:.09,i%2?.35:-.35);
    }
    if(drop){
      // acordes supersaw sincopados (el "rebote" del future bass)
      for(const p of [0,1.5,2.5,3.25]) for(const m of ch.t)
        syn(mu,T(b,p),beat*.4,hz(m+12),.1,((m%3)-1)*.3,{det:[-20,-10,0,10,20],w:0,atk:.004,rel:.12,dec:2.5,lp:t=>1500+5500*Math.exp(-t*9)});
      // pluck brillante en corcheas
      const pool=ch.t.map(m=>m+24), pat=(b%2)?[3,-1,2,-1,3,2,-1,2]:[3,-1,1,2,-1,1,2,-1];
      for(let i=0;i<8;i++) if(pat[i]>=0) syn(mu,T(b,i/2),beat*.42,hz(pool[pat[i]]),.1,i%2?.4:-.4,{det:[-6,6],w:0,atk:.003,rel:.05,dec:6,lp:t=>900+4500*Math.exp(-t*14)});
      // bajo redondo: sub + capa de sierra
      for(const [p,l] of [[0,.9],[1.5,.5],[2,.9],[3.5,.45]]){
        syn(mu,T(b,p),beat*l,hz(ch.r),.42,0,{w:2,atk:.01,rel:.08,dec:1.2,lp:900});
        syn(mu,T(b,p),beat*l,hz(ch.r+12),.1,0,{w:0,atk:.008,rel:.08,dec:3,lp:t=>300+900*Math.exp(-t*10)});
      }
      // sílabas "oh" (segunda mitad del primer drop y todo el final)
      if(S===4||b>=24) for(const [p,i] of [[1,3],[3.5,2]]) chop(T(b,p),beat*.5,ch.t[i]+12,.14,p>2?.4:-.4,'oh');
    }
    // batería
    if(drop){ kick(T(b,0),1,KS); kick(T(b,2.5),.9,KS); clap(T(b,2),.5); snap(T(b,3),.2,.3);
      for(let i=0;i<8;i++) hat(T(b,i/2),i%2?.1:.05,false,i%2?.3:-.3);
      hat(T(b,1.5),.12,true,.3); hat(T(b,3.5),.12,true,-.3); }
    if(S===1&&b>=8){ kick(T(b,0),.55,KS); kick(T(b,2),.5,KS); }
    if(S===1&&b>=10) for(let i=0;i<8;i++) hat(T(b,i/2),.06,false,i%2?.3:-.3);
    if(b===14||b===15||b===38||b===39){                          // redoble de tensión
      const dens=b%2===0?2:4, a0=b%2===0?.22:.3;
      for(let i=0;i<4*dens;i++) snare(T(b,i/dens),a0+.4*i/(4*dens),{tone:220,td:34});
    }
    if(b===16||b===40){                                          // destello de campanas al caer el drop
      crash(t0,.28);
      for(let k=0;k<8;k++) bell(t0+k*.06,ch.t[k%4]+36-Math.floor(k/4)*12,.1,k%2?.4:-.4);
    }
    if(b%3===2){ if(onProg) onProg(b/BARS*.85); await sleep(0); }
  }
  riser(T(12,0),4*bar,.45);  sweep(T(12,0),4*bar,300,2400,.07);
  riser(T(36,0),4*bar,.45);  sweep(T(36,0),4*bar,300,2400,.07);
  kick(T(BARS,0),1,KS); crash(T(BARS,0),.3);
  return K.mix(t=>{ const b=Math.min(BARS-1,Math.floor(t/bar)); return 1-(t<BARS*bar?duck[b]:0)*Math.exp(-(t%beat)/.14); });
}

// ── 🕳️ THE VOID ── 174 BPM · Dark DnB / Dubstep · Re menor · dificultad ●●●○○ ──
// Función: renderVoid(sr, onProg)  →  async, devuelve {L, R, dur} (Float32Array estéreo + segundos).
// Necesita: sleep(ms) y el kit makeKit (ver make_kit.js).
// Uso:  const r = await renderVoid(44100, p => console.log(p));   // p va de 0 a ~0.85
// ── 🕳️ THE VOID ───────────────────────────────────────────────
// 174 BPM · Re menor (Dm–Bb–Gm–A) · 64 compases (~88 s)
// intro(0-7) · build(8-15) · drop(16-31) · breakdown half-time(32-39) · drop final(40-59) · outro(60-63)
async function renderVoid(sr,onProg){
  const BARS=64,  K=demoKit.metric(sr,174,BARS,2.5,20261016);
  const {beat,bar,hz,T,add,syn,kick,snare,hat,crash,riser,mu,lpc,soft,rnd}=K;
  // reese: 4 sierras desafinadas, filtro de 2 polos con wobble sincronizado al pulso (rate = ondas por pulso)
  function reese(t0,len,f,a,rate,open){
    const det=[-16,-6,5,16], D=4, inc=det.map(d=>f*Math.pow(2,d/1200)/sr), ph=det.map(()=>rnd()*.5+.5);
    const iN=Math.floor((len+.03)*sr), rS=Math.floor(len*sr), ak=1/(.004*sr);
    let y1=0, y2=0, i=0;
    add(mu,t0,len+.03,t=>{
      let s=0;
      for(let k=0;k<D;k++){ let p=ph[k]+inc[k]; p-=Math.floor(p); ph[k]=p; s+=2*p-1; }
      const lf=.5-.5*Math.cos(6.2831853*rate*t/beat), kk=lpc(rate>0?150+2600*lf*lf:open);
      y1+=kk*(s/D*1.8-y1); y2+=kk*(y1-y2);
      i++;
      return soft(y2*2.4)*Math.min(1,i*ak)*(i>rS?Math.max(0,(iN-i)/(iN-rS)):1);
    },a,0);
  }
  const CH=[{r:38,tri:[62,65,69]},{r:34,tri:[58,62,65]},{r:31,tri:[55,58,62]},{r:33,tri:[57,61,64]}];
  const RP=[[1,1],[1,2],[2,2],[2,4]];            // ondas de wobble por pulso (1ª y 2ª mitad del compás)
  const duck=new Float32Array(BARS);

  for(let b=0;b<BARS;b++){
    const S=b<8?0:b<16?1:b<32?2:b<40?3:4, ch=CH[b%4], t0=T(b,0);
    const outro=(S===4&&b>=60), drop=(S===2||(S===4&&!outro));
    duck[b]= drop?.78 : S===1?.3 : 0;

    // pad oscuro (se abre en el breakdown y en el outro)
    const padA=[.5,.4,.18,.6,outro?.6:.18][S];
    const padLp=S===0?350+b*110 : S===3?700+(b-32)*150 : S===1?1100 : outro?1200:900;
    for(const m of ch.tri) syn(mu,t0,bar,hz(m),padA*.3,(m%3-1)*.4,{det:[-10,10],w:0,atk:.5,rel:.4,lp:padLp});

    // sub + reese
    if(drop) syn(mu,t0,bar,hz(ch.r),.3,0,{w:2,atk:.02,rel:.1,lp:200});
    if(S===3) syn(mu,t0,bar,hz(ch.r),.16,0,{w:2,atk:.1,rel:.3,lp:200});
    if(S===0&&b>=6) reese(t0,bar,hz(ch.r+12),.1,0,300);
    if(S===1) reese(t0,bar,hz(ch.r+12),.14+(b-8)*.01,0,300+(b-8)*140);
    if(drop){
      const [r1,r2]=RP[b%4], f=hz(ch.r+12), f2=hz(ch.r+12+(b%2?7:0));
      reese(t0,2*beat*.98,f,.22,r1,0);
      reese(T(b,2),2*beat*.98,f2,.22,r2,0);
    }

    // batería drum & bass
    if(S===3){                                   // half-time
      kick(T(b,0),.9,44,6); snare(T(b,2),.7);
      for(let i=0;i<8;i++) hat(T(b,i/2),.06,false,0);
    }else{
      if(b>=4){
        const lvl=S===0?.45:S===1?.7:outro?.6:1;
        kick(T(b,0),lvl); kick(T(b,2.5),lvl*.85);
        if(b>=6){ snare(T(b,1),.8*lvl); snare(T(b,3),.8*lvl); }
        if(drop){ snare(T(b,1.75),.2); snare(T(b,3.75),.16); }
      }
      if(b>=2) for(let i=0;i<16;i++) hat(T(b,i/4),(i%4===2?.12:.06)*(S===0?.7:1),i===10||i===14,i%2?.35:-.35);
    }
    if(b===14||b===15||b===38||b===39){          // redoble de tensión
      const dens=b%2===0?2:4, a0=b%2===0?.25:.35;
      for(let i=0;i<4*dens;i++) snare(T(b,i/dens),a0+.45*i/(4*dens));
    }
    if(b===16||b===40) crash(t0,.3);

    // notas espectrales del breakdown
    if(S===3) [[0,ch.tri[2]+12],[2,ch.tri[0]+24]].forEach(([p,m])=>
      syn(mu,T(b,p),beat*1.9,hz(m),.13,.2,{w:2,atk:.05,rel:.6,dec:.9,lp:2500}));
    // stabs rasposos en el drop final
    if(S===4&&drop) [0,1.5,3].forEach((p,i)=>
      syn(mu,T(b,p),beat*.3,hz(ch.tri[i%3]+12),.07,(i-1)*.4,{det:[-12,12],w:0,atk:.003,rel:.05,dec:5,lp:2600}));

    if(b%3===2){ if(onProg) onProg(b/BARS*.85); await sleep(0); }
  }
  if(AUDIO_FIX){ riser(T(12,0),4*bar,.32); riser(T(36,0),4*bar,.32); }
  kick(T(BARS,0),1,40,4); crash(T(BARS,0),.35);
  return K.mix(duck,.11);
}


function parseMidi(bytes){
  const u32=i=>(bytes[i]<<24|bytes[i+1]<<16|bytes[i+2]<<8|bytes[i+3])>>>0;
  const u16=i=>(bytes[i]<<8|bytes[i+1]);
  if(u32(0)!==0x4d546864) return [];
  const nT=u16(10), tpq=u16(12); let tempo=500000, off=14;
  const notes=[];
  for(let t=0;t<nT;t++){
    if(off+8>bytes.length)break;
    if(u32(off)!==0x4d54726b){off+=8+u32(off+4);continue;}
    const te=off+8+u32(off+4); off+=8;
    let tick=0,rs=0; const act={};
    while(off<te){
      let d=0;
      while(off<te){const b=bytes[off++];d=(d<<7)|(b&0x7f);if(!(b&0x80))break;}
      tick+=d; if(off>=te)break;
      let st=bytes[off]; if(st<0x80){st=rs;}else{rs=st;off++;}
      const type=st>>4; const spt=tempo/1e6/tpq;
      if(type===0x9||type===0x8){
        const pitch=bytes[off++],vel=bytes[off++],tm=tick*spt;
        if(type===0x9&&vel>0){act[pitch]={pitch,tm,vel};}
        else if(act[pitch]){
          notes.push({...act[pitch],dur:Math.max(.05,tm-act[pitch].tm)});
          delete act[pitch];
        }
      }else if(type===0xa||type===0xb||type===0xe){off+=2;}
      else if(type===0xc||type===0xd){off+=1;}
      else if(type===0xf){
        if(st===0xff){
          const mt=bytes[off++];let ml=0;
          while(true){const b=bytes[off++];ml=(ml<<7)|(b&0x7f);if(!(b&0x80))break;}
          if(mt===0x51&&ml===3)tempo=(bytes[off]<<16)|(bytes[off+1]<<8)|bytes[off+2];
          off+=ml;
        }else{while(off<te&&bytes[off++]!==0xf7){}}
      }
    }
    off=te;
  }
  return notes.sort((a,b)=>a.tm-b.tm);
}


// MIDI: se toca con un sinte sencillo y sus notas son los bloques
function tocarMidi(bytes){
  const notes=parseMidi(bytes); if(!notes.length) throw new Error('Ese MIDI no trae notas.');
  const maxT=notes.reduce((m,n)=>Math.max(m,n.tm+n.dur),0), sr=44100; if(maxT>1200) throw new Error('Ese MIDI es larguísimo.');
  const d=new Float32Array(Math.ceil((maxT+2)*sr));
  for(const n of notes){ const f=440*Math.pow(2,(n.pitch-69)/12),ss=Math.floor(n.tm*sr),ds=Math.min(Math.floor(n.dur*sr),d.length-ss),amp=(n.vel/127)*.14;
    for(let s=0;s<ds;s++){ const ti=s/sr,env=Math.exp(-ti*3)*Math.min(1,ti*25),w=Math.sin(Math.PI*2*f*ti)*.7+Math.sin(Math.PI*2*f*2*ti)*.15; d[ss+s]=Math.max(-1,Math.min(1,d[ss+s]+w*env*amp)); } }
  return {d,sr,dur:maxT+1,beats:notes.filter((_,i)=>i%2===0).map(n=>({time:n.tm,lane:Math.abs(n.pitch*7)%3,colorIdx:n.pitch%4,pts:Math.round(100+(n.vel/127)*900)}))};
}
const TALLER={renderCotton,renderDarkMatter,renderDemo,renderVoidV2,renderCottonV2,renderVoid};
async function hacerRola(m,avisa){
  if(m.k==='demo'){ const r=await TALLER[m.fn](m.sr,p=>avisa(p*.8)); const a=await analizar(r.L,r.R,m.sr,(p,l)=>avisa(.8+p*.2,l)); return {L:r.L,R:r.R,...a}; }
  if(m.k==='midi'){ avisa(.1,'Leyendo el MIDI...'); const r=tocarMidi(m.b), a=await analizar(r.d,r.d,r.sr,(p,l)=>avisa(.5+p*.5,l)); return {L:r.d,dur:r.dur,sr:r.sr,beats:r.beats,prof:a.prof}; }
  if(m.k==='practica'){ importScripts('escuela.js'); const w=Float32Array.from(m.w), P=new Escuela.Piloto({w,genio:m.genio,vueltas:m.v,cansado:m.cansado}), l=[];
    for(let i=0;i<m.n;i++){ const t0=Date.now(), x=Escuela.vuelta(m,P); l.push(x.acc); avisa((i+1)/m.n,'',{...x,w:Array.from(w)}); await new Promise(r=>setTimeout(r,Math.max(0,260-(Date.now()-t0)))); }
    const med=a=>Math.round(a.reduce((x,y)=>x+y,0)/a.length); return {ini:med(l.slice(0,3)),fin:med(l.slice(-3))}; }
  return analizar(m.L,m.R||m.L,m.sr,avisa);
}
if(typeof document==='undefined') onmessage=async({data:m})=>{
  try{ const r=await hacerRola(m,(p,l,x)=>postMessage({p,l,x})); postMessage({r},[r.L,r.R].filter(Boolean).map(x=>x.buffer)); }catch(e){ postMessage({e:String(e&&e.message||e)}); }
};
