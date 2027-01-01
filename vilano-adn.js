// El ADN de los Vilanos, tal como viene en su propio juego (Vilanos, del mismo Brujo): el código de 36 letras, sus medidas, sus manchas y sus colores.
// Aquí nada se dibuja; vilano.js lo convierte en un muñeco low-poly. Si allá cambia un gen, se cambia igual aquí.
const VGenoma=(()=>{
  // Gen discreto: alelos en orden de dominancia (el primero gana) y la frecuencia con que queremos VERLO.
  // Gen aditivo (sin alelos): cada copia vale 0–7 y se promedian.
  const G=[
    {id:'cuerpo',n:'Pancita',a:0},{id:'cabeza',n:'Cabeza',a:0},
    {id:'orejas',n:'Orejas',al:['de pétalo','de lirio','de amapola','caídas','rizadas'],f:[.24,.2,.2,.2,.16]},
    {id:'orejaT',n:'Tamaño de orejas',a:0},{id:'orejaA',n:'Apertura de orejas',a:0},
    {id:'cola',n:'Cola',al:['de diente de león','de borla','doble','de abanico'],f:[.38,.22,.2,.2]},
    {id:'colaT',n:'Tamaño de cola',a:0},
    {id:'ojo',n:'Ojos',al:['cacao','miel','musgo','laguna','lluvia','uva','pavo real'],f:[.17,.15,.15,.15,.12,.11,.15],c:['#8a4f2e','#d29038','#6f9a48','#35a0a4','#7d9cc4','#9468bd','#168c9c']},
    {id:'ojoT',n:'Tamaño de ojos',a:0},{id:'ojoS',n:'Separación de ojos',a:0},
    {id:'largo',n:'Largo del plumón',a:0},
    {id:'rizo',n:'Textura',al:['lacio','ondulado','rizado'],f:[.42,.32,.26]},
    {id:'pigmento',n:'Color base',al:['cacao','durazno','niebla','rosa té','salvia','avena','lila','ciruela'],f:[.12,.15,.14,.12,.12,.15,.11,.09],
      ok:[[.56,.065,48],[.83,.085,55],[.74,.04,245],[.8,.075,18],[.8,.05,155],[.91,.035,80],[.76,.065,305],[.46,.05,340]]},
    {id:'dilucion',n:'Intensidad',al:['plena','diluida'],f:[.68,.32]},
    {id:'patron',n:'Manchas',al:['motas','laberinto','nubes','lunares claros','lisas'],f:[.26,.22,.2,.18,.14]},
    {id:'manchaT',n:'Tamaño de manchas',a:0},
    {id:'tinta',n:'Color de manchas',al:['cacao','ciruela','terracota','pizarra','crema','coral','helecho'],f:[.17,.13,.15,.14,.17,.13,.11],
      ok:[[.45,.06,45],[.42,.06,335],[.62,.11,42],[.5,.04,240],[.95,.025,85],[.75,.11,28],[.6,.07,150]]},
    {id:'panza',n:'Panza y hocico',al:['claritos','del mismo tono'],f:[.7,.3]},
    {id:'puntas',n:'Marcas',al:['sin marcas','calcetines','antifaz','puntas oscuras'],f:[.4,.22,.18,.2]},
    {id:'copete',n:'Copete',al:['sin copete','despeinado','remolino'],f:[.4,.34,.26]},
    {id:'nariz',n:'Nariz',al:['rosita','cacao','ciruela'],f:[.5,.3,.2],c:['#e58d8a','#6e4335','#7a4a68']},
    {id:'curioso',n:'Curiosidad',a:0},{id:'inquieto',n:'Inquietud',a:0},{id:'carino',n:'Cariño',a:0},
    {id:'rareza',n:'Mutación',al:['ninguna','nácar','ojos dispares','quimera','flor en la pupila','luna','arcoíris legendario'],p:[.4,.12,.12,.12,.12,.12]}
  ];
  // De frecuencia visible a frecuencia de alelo (Hardy-Weinberg con dominancia en cadena)
  for(const g of G)if(g.f){let t=0;const S=g.f.map((_,i)=>Math.sqrt(g.f.slice(i).reduce((a,b)=>a+b,0)));S.push(0);g.p=g.f.map((_,i)=>S[i]-S[i+1])}
  const nv=g=>g.al?g.al.length:8;
  const rnd=()=>crypto.getRandomValues(new Uint32Array(1))[0]/2**32;
  function sortear(g){if(!g.al)return Math.min(7,rnd()*8|0);let r=rnd();for(let i=0;i<g.p.length;i++)if((r-=g.p[i])<0)return i;return 0}
  function azar(){return{pares:G.map(g=>[sortear(g),sortear(g)]),huella:rnd()*2**20|0}}
  // Código: 25 genes × 2 copias × 3 bits + huella de 20 bits + 10 bits de control = 36 letras
  const AB='0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  const control=b=>{let h=0x2f;for(const x of b)h=(Math.imul(h,33)^x^(h>>>7))&0x3fffff;return(h^h>>>10)&1023};
  function codigo(g){
    const b=[];const mete=(v,n)=>{for(let i=n-1;i>=0;i--)b.push(v>>i&1)};
    g.pares.forEach(p=>{mete(p[0],3);mete(p[1],3)});mete(g.huella,20);mete(control(b),10);
    let s='';for(let i=0;i<b.length;i+=5)s+=AB[parseInt(b.slice(i,i+5).join(''),2)];
    return s.match(/.{4}/g).join('-')
  }
  function leer(t){
    const s=String(t).toUpperCase().replace(/O/g,'0').replace(/[IL]/g,'1').replace(/[^0-9A-Z]/g,'');
    if(s.length!==36)return null;
    const b=[];for(const c of s){const v=AB.indexOf(c);if(v<0)return null;for(let i=4;i>=0;i--)b.push(v>>i&1)}
    const saca=(i,n)=>parseInt(b.slice(i,i+n).join(''),2);
    if(saca(170,10)!==control(b.slice(0,170)))return null;
    const pares=G.map((g,i)=>[saca(i*6,3),saca(i*6+3,3)]);
    if(pares.some((p,i)=>p.some(v=>v>=nv(G[i]))))return null;
    return{pares,huella:saca(150,20)}
  }
  // Fenotipo: lo que se expresa
  function fenotipo(g){
    const F={};G.forEach((l,i)=>{const[a,b]=g.pares[i];
      F[l.id]=!l.al?(a+b)/14:l.id==='rareza'?(a===b?a:0):Math.min(a,b)});
    return F
  }
  function semilla(g){let h=2166136261;for(const c of codigo(g))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
  const dado=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/2**32};
  function nombre(g){
    const r=dado(semilla(g)^77),e=a=>a[r()*a.length|0];
    const A=['Lu','Mi','No','Pi','Tu','Be','Fa','Ni','So','Mo','Li','Ku','Na','Pe','Ti','Bu','Ma','Yu','Do','Ne'],B=['mi','lo','pa','ne','ru','bi','la','po','ti','su','na','mo','li','fu','ya'],C=['','','','n','s','ta','lín','to','ca'];
    return e(A)+e(B)+e(C)
  }
  // Gustos: salen del mismo ADN
  function gustos(g){const s=semilla(g),fav=s%6;return{fav,guacala:(fav+1+(s>>>9)%5)%6}}
  // Cruza: cada papá da UNA de sus dos copias de cada gen, al azar. Muy de vez en cuando, una copia cambia sola.
  // 1 nácar, 2 ojos dispares, 4 flor en la pupila: entre los dos papás tienen que traer los tres, a la vista o escondidos
  const iR=G.length-1,copias=(A,B)=>[...A.pares[iR],...B.pares[iR]];
  const promesa=(A,B)=>{const c=copias(A,B);return[1,2,4].every(k=>c.includes(k))||A.pares[iR].includes(6)&&B.pares[iR].includes(6)};
  function cruza(A,B){const mut=[],pares=G.map((g,i)=>{const p=[A,B].map(x=>x.pares[i][rnd()*2|0]);p.forEach((_,k)=>{const N=g.id==='rareza'?6:nv(g);if(g.al&&p[k]<N&&rnd()<(g.id==='rareza'?.02:.0035)){const n=1+(rnd()*(N-1)|0);p[k]=(p[k]+n)%N;mut.push(i)}});return p});const c=copias(A,B);if([1,2,4].every(k=>c.includes(k))&&rnd()<1/3){pares[iR]=[6,6];if(!mut.includes(iR))mut.push(iR)}return{hijo:{pares,huella:rnd()*2**20|0},mut}}
  return{G,azar,codigo,leer,fenotipo,semilla,dado,nombre,gustos,cruza,promesa}
})();

const VCuerpo=(()=>{
  const {sqrt,abs,min,max,sin,cos,PI,exp,floor,hypot}=Math;
  const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x, ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)}, mz=(a,b,t)=>a+(b-a)*t;
  const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25};
  const nor=v=>{const l=hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]};
  // OKLCH → sRGB lineal
  function ok([L,C,h]){const a=C*cos(h*PI/180),b=C*sin(h*PI/180);return lab(L,a,b)}
  function lab(L,a,b){const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;
    return[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s].map(x=>max(0,x))}
  const mezcla=(p,q,t)=>{const c=x=>[x[0],x[1]*cos(x[2]*PI/180),x[1]*sin(x[2]*PI/180)];p=c(p);q=c(q);const L=mz(p[0],q[0],t),a=mz(p[1],q[1],t),b=mz(p[2],q[2],t);return[L,hypot(a,b),Math.atan2(b,a)*180/PI]};

  // g: 0 recién nacido … 1 adulto. A media adolescencia se estiran de más, quedan flacos y orejones.
  const estiron=g=>g<1?exp(-(((g-.68)/.17)**2)):0;
  function plano(F,g=1){const c=1-g,j=estiron(g); // medidas a partir de los genes
    const m={};
    m.bx=mz(.5,.66,F.cuerpo);m.by=mz(.52,.56,F.cuerpo);m.bz=mz(.48,.6,F.cuerpo);
    m.hs=mz(.92,1.08,F.cabeza);if(c){m.bx*=(1-.12*c)*(1-.13*j);m.by*=(1-.2*c)*(1+.13*j);m.bz*=(1-.1*c)*(1-.1*j);m.hs*=(1+.1*c)*(1-.05*j)}m.hx=.76*m.hs;m.hy=.62*m.hs;m.hz=.64*m.hs;
    m.hc=[0,m.by*1.42+m.hy*.86,.08];m.cuello=m.by*1.55;
    m.er=mz(.165,.225,F.ojoT);m.ex=mz(.3,.4,F.ojoS)*m.hs;m.ey=m.hc[1]-.1*m.hs;if(c){m.er*=1+.16*c;m.ex*=1+.04*c;m.ey-=.05*c}
    m.piel=mz(.1,.24,F.largo);
    return m
  }
  function sdfDe(m){
    const elip=(x,y,z,a,b,c)=>{const k0=hypot(x/a,y/b,z/c),k1=hypot(x/(a*a),y/(b*b),z/(c*c));return k1<1e-6?-min(a,b,c):k0*(k0-1)/k1};
    const cap=(x,y,z,A,B,ra,rb)=>{const bx=B[0]-A[0],by=B[1]-A[1],bz=B[2]-A[2],px=x-A[0],py=y-A[1],pz=z-A[2],h=cl((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz));return hypot(px-bx*h,py-by*h,pz-bz*h)-mz(ra,rb,h)};
    const hc=m.hc,h=m.hs;
    m.homb=[m.bx*.78,m.by*1.42,.16];m.mano=[m.bx*.56,m.by*.98,m.bz+.1];
    m.cad=[m.bx*.62,.24,.18];m.pie=[m.bx*.62+.1,.235,m.bz+.2];
    const tronco=(x,y,z)=>smin(elip(x,y-m.by*.98,z,m.bx,m.by,m.bz),elip(x,y-.26,z+.06,m.bx*1.05,.27,m.bz*1.02),.25);
    const cabeza=(ax,y,z)=>{
      let d=elip(ax,y-hc[1],z-hc[2],m.hx,m.hy,m.hz);
      d=smin(d,hypot(ax-.4*h,y-hc[1]+.22*h,z-hc[2]-.24*h)-.3*h,.22);           // cachetes
      d=smin(d,elip(ax,y-hc[1]+.21*h,z-hc[2]-.56*h,.17*h,.115*h,.13*h),.16);    // hocico
      return d};
    const brazo=(ax,y,z)=>smin(cap(ax,y,z,m.homb,m.mano,.12,.115),hypot(ax-m.mano[0],y-m.mano[1],z-m.mano[2])-.125,.06);
    const pierna=(ax,y,z)=>smin(cap(ax,y,z,m.cad,m.pie,.2,.17),elip(ax-m.pie[0],y-m.pie[1]-.03,z-m.pie[2],.2,.225,.13),.08);
    const f=(x,y,z)=>{const ax=abs(x);
      let d=smin(tronco(ax,y,z),cabeza(ax,y,z),.16);d=smin(d,brazo(ax,y,z),.07);d=smin(d,pierna(ax,y,z),.09);
      if(m.ojo){const e=m.ojo,q=hypot(ax-e[0],y-e[1],z-e[2])-m.er*.96;const k=.05,a=max(k-abs(d+q),0)/k;d=max(d,-q)+a*a*k*.25} // cuenca
      return d};
    f.partes={tronco,cabeza,brazo,pierna};
    f.pesos=(x,y,z)=>{const ax=abs(x),t=tronco(ax,y,z),c=cabeza(ax,y,z),b=brazo(ax,y,z),p=pierna(ax,y,z);
      const wh=ss(-.14,.14,t-c)*ss(m.cuello-.12,m.cuello+.16,y),r=min(t,c),wb=ss(.05,-.1,b-min(r,p))*(1-wh),wp=ss(.06,-.12,p-r)*(1-wb)*(1-wh);
      return[wh,x<0?wb:0,x>0?wb:0,x<0?wp:0,x>0?wp:0,(1-wh)*(1-wp)]};
    return f
  }
  const grad=(f,x,y,z,e=.004)=>nor([f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)]);
  function rayo(f,o,d,tm=6){let t=0;for(let i=0;i<120&&t<tm;i++){const h=f(o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t);if(h<.0015)return[o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t];t+=max(h*.8,.0015)}return null}

  // Redes de superficie: un vértice por celda que cruza la piel
  function malla(f,m,s=.037){
    const x0=-1.15,y0=-.08,z0=-.95,nx=s===.037?64:Math.ceil(2.4/s),ny=floor((m.hc[1]+m.hy+.2-y0)/s)+(s===.037?0:1),nz=s===.037?58:Math.ceil(2.2/s),N=nx*ny*nz,V=new Float32Array(N),id=new Int32Array(N).fill(-1);
    let q=0;for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)V[q++]=f(x0+i*s,y0+j*s,z0+k*s);
    const P=[],I=[],ar=[1,nx,nx*ny];
    const at=(i,j,k)=>i+nx*(j+ny*k);
    for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
      const o=at(i,j,k);let n=0,sx=0,sy=0,sz=0;
      for(let e=0;e<12;e++){const ax=e>>2,u=e&1,v=e>>1&1;const c=[0,0,0];c[(ax+1)%3]=u;c[(ax+2)%3]=v;
        const a=at(i+c[0],j+c[1],k+c[2]),va=V[a],vb=V[a+ar[ax]];
        if(va<0!==vb<0){c[ax]=va/(va-vb);sx+=c[0];sy+=c[1];sz+=c[2];n++}}
      if(n){id[o]=P.length/3;P.push(x0+(i+sx/n)*s,y0+(j+sy/n)*s,z0+(k+sz/n)*s)}}
    const lados=[];
    for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const o=at(i,j,k),va=V[o];
      for(let ax=0;ax<3;ax++){const vb=V[o+ar[ax]];if(va<0===vb<0)continue;const u=ar[(ax+1)%3],v=ar[(ax+2)%3];
        const a=id[o-u-v],b=id[o-v],c=id[o],d=id[o-u];if(a<0||b<0||c<0||d<0)continue;
        if(va<0)I.push(a,b,c,a,c,d);else I.push(a,c,b,a,d,c);lados.push(a,b,b,c,c,d,d,a)}}
    const n=P.length/3,pos=new Float32Array(P),nr=new Float32Array(P.length);
    for(let i=0;i<n;i++){let x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2],g;for(let r=0;r<2;r++){g=grad(f,x,y,z);const d=f(x,y,z);x-=g[0]*d;y-=g[1]*d;z-=g[2]*d}
      pos.set([x,y,z],i*3);nr.set(g,i*3)}
    // vecinos para la difusión
    const S=Array.from({length:n},()=>new Set);for(let i=0;i<lados.length;i+=2){S[lados[i]].add(lados[i+1]);S[lados[i+1]].add(lados[i])}
    S.forEach((c,i)=>{if(!c.size)c.add(i)})
    const ini=new Uint32Array(n+1),vec=[];S.forEach((c,i)=>{ini[i]=vec.length;vec.push(...c)});ini[n]=vec.length;
    return{n,pos,nor:nr,idx:new Uint32Array(I),ini,vec:new Uint32Array(vec)}
  }

  // Reacción-difusión de Gray-Scott corriendo directo sobre la piel (sin costuras)
  function turing(M,F,dado){
    const n=M.n,U=new Float32Array(n).fill(1),W=new Float32Array(n),U2=new Float32Array(n),W2=new Float32Array(n),pat=new Float32Array(n);
    const tipo=F.patron,[f,k]=[[.0345,.0625],[.029,.0565],[.026,.0545],[.0385,.0585],[0,0]][tipo],e=tipo===2?mz(1.1,1.35,F.manchaT):mz(.55,1.25,F.manchaT),Du=.16*e,Dv=.08*e,{ini,vec}=M;
    for(let c=0;c<130;c++){let i=dado()*n|0;for(let r=0;r<3;r++){W[i]=.5;U[i]=.4;for(let q=ini[i];q<ini[i+1];q++){W[vec[q]]=.4;U[vec[q]]=.5}i=vec[ini[i]+(dado()*(ini[i+1]-ini[i])|0)]}}
    const total=tipo===4?1:2600;let it=0;
    let u=U,w=W,u2=U2,w2=W2;
    const T={pat,avance:0,listo:false,paso(ms){
      if(T.listo)return false;const t0=performance.now();
      while(it<total&&performance.now()-t0<ms){
        for(let r=0;r<20&&it<total;r++,it++){
          for(let i=0;i<n;i++){let su=0,sw=0;const a=ini[i],b=ini[i+1];for(let q=a;q<b;q++){const v=vec[q];su+=u[v];sw+=w[v]}
            const g=4/max(1,b-a),ui=u[i],wi=w[i],x=ui*wi*wi;u2[i]=ui+Du*(su*g-4*ui)-x+f*(1-ui);w2[i]=wi+Dv*(sw*g-4*wi)+x-(f+k)*wi}
          let t=u;u=u2;u2=t;t=w;w=w2;w2=t}}
      T.avance=it/total;
      for(let i=0;i<n;i++)pat[i]=tipo===4?0:tipo===3?ss(.3,.17,w[i]):ss(.14,.26,w[i]);
      if(it>=total){T.listo=true;
        for(let r=0;r<(tipo===2?7:1);r++){const c=pat.slice();for(let i=0;i<n;i++){let s=0;for(let q=ini[i];q<ini[i+1];q++)s+=c[vec[q]];pat[i]=c[i]*.5+.5*s/(ini[i+1]-ini[i])}}}
      return true}};
    return T
  }

  // ── Paleta ──
  function paleta(F){
    const G=VGenoma.G,de=id=>G.find(g=>g.id===id);let b=[...de('pigmento').ok[F.pigmento]],t=[...de('tinta').ok[F.tinta]];
    if(F.dilucion){b=[mz(b[0],.93,.42),b[1]*.8,b[2]];t=[mz(t[0],.9,.3),t[1]*.8,t[2]]}
    if(abs(b[0]-t[0])<.16)t[0]=b[0]>.68?b[0]-.24:b[0]+.26;
    t=mezcla(t,b,.24);
    if(F.rareza===5){b=[.96,.012,250];t=[.88,.03,250]}if(F.rareza===6){b=[.95,.02,60];t=[.8,.05,300]}
    const claro=mezcla(b,[.97,.02,80],.72),osc=mezcla([b[0]*.55,b[1]*1.1,b[2]],t,.25);
    let q=null;if(F.rareza===3){q=mezcla([b[0]>.7?.5:.9,.06,b[2]+140],b,.1)}
    const oreja=mezcla([.8,.1,22],b,.42);
    return{b,t,claro,osc,q,oreja,lin:{b:ok(b),t:ok(t),claro:ok(claro),osc:ok(osc),q:q&&ok(q),oreja:ok(oreja)}}
  }

  const adultos=new Map;
  function adulto(gen,F,sem){const c=VGenoma.codigo(gen);let x=adultos.get(c);if(!x){const m=plano(F),f0=sdfDe(m),pe=rayo(f0,[m.ex,m.ey,3],[0,0,-1]),ne=grad(f0,...pe);m.ojoN=nor([ne[0]*.85,ne[1]*.35,ne[2]]);m.ojo=[0,1,2].map(i=>pe[i]-m.ojoN[i]*m.er*.32);const M=malla(sdfDe(m),m);x={m,M,T:turing(M,F,VGenoma.dado(sem^991))};adultos.set(c,x);if(adultos.size>8)adultos.delete(adultos.keys().next().value)}return x}
  function lleva(A,m,M,W){const{m:a,M:B}=A,n=M.n,s=.09,H=new Map,id=(x,y,z)=>(x+99)*40000+(y+99)*200+z+99;for(let i=0;i<B.n;i++){const k=id(floor(B.pos[i*3]/s),floor(B.pos[i*3+1]/s),floor(B.pos[i*3+2]/s));let l=H.get(k);if(!l)H.set(k,l=[]);l.push(i)}
    const idx=new Uint32Array(n*3),pe=new Float32Array(n*3),kh=a.hs/m.hs,med=(u,v)=>u.map((x,i)=>(x+v[i])/2),ba=med(a.homb,a.mano),bm=med(m.homb,m.mano);
    for(let i=0;i<n;i++){const x=M.pos[i*3],y=M.pos[i*3+1],z=M.pos[i*3+2],sg=x<0?-1:1,ax=abs(x),wh=W[i*8],wb=W[i*8+1]+W[i*8+2],wl=W[i*8+3]+W[i*8+4],wt=max(0,1-wh-wb-wl);
      const P=[0,0,0],u=(w,q)=>{for(let o=0;o<3;o++)P[o]+=w*q[o]};u(wh,[ax*kh,a.hc[1]+(y-m.hc[1])*kh,a.hc[2]+(z-m.hc[2])*kh]);u(wt,[ax*a.bx/m.bx,y*a.by/m.by,z*a.bz/m.bz]);u(wb,[ax-bm[0]+ba[0],y-bm[1]+ba[1],z-bm[2]+ba[2]]);u(wl,[ax-m.pie[0]+a.pie[0],y,z-m.pie[2]+a.pie[2]]);P[0]*=sg;
      const c=P.map(v=>floor(v/s)),me=[-1,-1,-1],D=[9e9,9e9,9e9];for(let r=1;r<6&&me[2]<0;r++){me.fill(-1);D.fill(9e9);for(let p=-r;p<=r;p++)for(let q=-r;q<=r;q++)for(let t=-r;t<=r;t++){const l=H.get(id(c[0]+p,c[1]+q,c[2]+t));if(l)for(const j of l){const d=(B.pos[j*3]-P[0])**2+(B.pos[j*3+1]-P[1])**2+(B.pos[j*3+2]-P[2])**2;if(d<D[0]){D[2]=D[1];me[2]=me[1];D[1]=D[0];me[1]=me[0];D[0]=d;me[0]=j}else if(d<D[1]){D[2]=D[1];me[2]=me[1];D[1]=d;me[1]=j}else if(d<D[2]){D[2]=d;me[2]=j}}}}
      let t=0;for(let k=0;k<3;k++){idx[i*3+k]=max(0,me[k]);t+=pe[i*3+k]=1/(D[k]+1e-4)}for(let k=0;k<3;k++)pe[i*3+k]/=t}
    const sale=new Float32Array(n);return pat=>{for(let i=0;i<n;i++)sale[i]=pat[idx[i*3]]*pe[i*3]+pat[idx[i*3+1]]*pe[i*3+1]+pat[idx[i*3+2]]*pe[i*3+2];return sale}}
  function oreja(F,m,pal,dado,lado){
    const C=pal.lin,k=F.orejas,es=mz(.82,1.18,F.orejaT)*(1+(dado()-.5)*.05),NU=4,NV=8;
    const K=[ // largo, ancho, punta, afuera inicial, curva afuera, curva atrás, cuenco, ondas
      [.8,.3,.6,.3,-.3,.2,.6,.015],[1.12,.2,.85,.22,-.4,.35,.65,.01],[.66,.42,.1,.42,-.1,.1,.42,.085],[1.08,.235,.4,1.45,1.05,-.2,.55,.015],[1.02,.25,.6,.25,-.2,1.75,.6,.03]][k];
    const Lg=K[0]*es,An=K[1]*es,pos=[],nr=[],uv=[],idx=[],fr=[];
    let p=[0,0,0],T=[0,1,0],S=[1,0,0],N=[0,0,1];const rot=(a,b,t)=>{const c=cos(t),s=sin(t);return[a.map((x,i)=>x*c+b[i]*s),b.map((x,i)=>x*c-a[i]*s)]};
    for(let j=0;j<=NV;j++){const v=j/NV;fr.push({p:[...p],T,S,N});const st=1/NV;
      [T,S]=rot(T,S,K[4]*st*(k===3?ss(0,.5,v)*1.3:1));[T,N]=rot(T,N,-K[5]*st*(k===4?v*1.9:1));T=nor(T);S=nor(S);N=nor(N);p=p.map((x,i)=>x+T[i]*Lg*st)}
    const ancho=v=>{const r=sqrt(max(0,sin(PI*Math.pow(v*.985+.015,.8)))),pt=Math.pow(max(0,1-v),.75)*1.5;return An*(mz(r,min(r,pt),K[2])*(.3+.7*ss(-.05,.45,v))+.04*(1-v))};
    const fase=dado()*6;
    const punto=(u,v,g=0)=>{const j=min(NV-1e-3,v*NV),a=fr[j|0],b=fr[(j|0)+1],t=j%1,w=ancho(v),cu=K[6]*mz(1.5,.55,v);
      const an=u*cu*1.25,x=w*sin(an)/(cu*1.25),z=w*(1-cos(an))/(cu*1.25)+K[7]*u*u*sin(v*17+fase+u*2)*ss(.1,.5,v)+g;
      return[0,1,2].map(i=>mz(a.p[i],b.p[i],t)+mz(a.S[i],b.S[i],t)*x+mz(a.N[i],b.N[i],t)*z)};
    const nrm=(u,v)=>{const e=.02,a=punto(u-e,v),b=punto(u+e,v),c=punto(u,max(0,v-e)),d=punto(u,min(1,v+e)),x=b.map((q,i)=>q-a[i]),y=d.map((q,i)=>q-c[i]);return nor([x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]])};
    for(let j=0;j<=NV;j++)for(let i=0;i<=NU;i++){const u=i/NU*2-1,v=j/NV;pos.push(...punto(u,v));nr.push(...nrm(u*.97,cl(v,.01,.96)));uv.push(u,v)}
    for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){const a=j*(NU+1)+i,b=a+1,c=a+NU+1,d=c+1;idx.push(a,b,d,a,d,c)}
    // dónde va
    const ap=mz(.36,.62,F.orejaA)+(k===3?.38:0),dir=nor([sin(ap)*.95,cos(ap),-.12]),o=[m.hc[0]+dir[0]*1.6,m.hc[1]+dir[1]*1.6,m.hc[2]+dir[2]*1.6];
    const base=rayo(sdfDe(m),o,dir.map(x=>-x))||[.4,m.hc[1]+.5,0];
    return{pos,nor:nr,uv,idx,NU,NV,base:base.map((x,i)=>x-dir[i]*.05),afuera:K[3]+(ap-.45)*.5,adelante:k===2?-.1:.05}
  }
  // color por zona
  const zonaDe=(F,m,C)=>{
    function zona(p,nr,w){
      const h=m.hs,dh=hypot(p[0]*.8,p[1]-m.boca[1],p[2]-m.boca[2]);
      let c=C.b.slice(),fuerza=1;const va=(d,t)=>{for(let i=0;i<3;i++)c[i]=mz(c[i],d[i],t)};
      if(C.q)va(C.q,ss(-.03,.03,p[0]+.05*sin(p[1]*9)+.03*sin(p[1]*23)));
      if(F.panza===0){const v=(1-w[0])*ss(.05,.6,nr[2])*ss(.55,.2,abs(p[0]))*(1-w[3]-w[4]);const u=max(v,w[0]*ss(.36*h,.17*h,dh));va(C.claro,u*.95);fuerza*=1-u*.9}
      if(F.puntas===1){const u=max(ss(.35,.8,w[1]+w[2])*ss(.25,.42,p[2]),ss(.4,.8,w[3]+w[4])*ss(.3,.5,p[2]));va(C.claro,u);fuerza*=1-u}
      if(F.puntas===2){const u=w[0]*ss(1.75,1.15,hypot(abs(p[0])-m.ojo[0]-.02,(p[1]-m.ojo[1])*1.05,p[2]-m.ojo[2])/m.er);va(C.osc,u*.85);fuerza*=1-u}
      if(F.puntas===3){const u=max(max(w[1]+w[2],w[3]+w[4])*ss(.2,.6,p[2]),w[0]*ss(.27*h,.13*h,hypot(p[0],p[1]-m.nariz[1],p[2]-m.nariz[2])));va(C.osc,u*.85);fuerza*=1-u}
      const ch=w[0]*ss(.2,.06,hypot(abs(p[0])-m.ojo[0]-.12*h,p[1]-m.ojo[1]+m.er*1.25,(p[2]-m.ojo[2])*.6));
      const r=[1,.36,.33];for(let i=0;i<3;i++)c[i]=mz(c[i],c[i]*.45+r[i]*.5,ch*.62);
      return[c,fuerza*(1-ch*.7)]}
    return zona};
  return{plano,sdfDe,malla,grad,rayo,turing,paleta,adulto,lleva,oreja,zonaDe,estiron,ok,lab,mezcla,ss,mz,cl,nor}
})();
