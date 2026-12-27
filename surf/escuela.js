// La escuelita de surf: el cerebrito con el que tu Mono aprende a manejar. Sirve igual en vivo (viéndolo) que en práctica rápida (en el worker).
// Es una red chiquita que le pone calificación a cada carril: «¿qué tan bien me va si me voy para allá?». Cada tropiezo y cada acierto la corrige (Q-learning).
(function(raiz){
const LX=[-3.8,0,3.8], HZ=3.2, HX=2.1, NF=13, NH=10, NP=NF*NH+NH+NH+1, GAMA=.55, MIRA=1.0;
// carácter: cada cuánto decide, qué tan pesada tiene la mano, qué tanto se distrae, qué tan rápido aprende, y cuánto le importa cada cosa
const GENIO={
  jugueton:{dec:.11,mano:.088,dis:.050,lr:.00042,pico:1.1,pierde:.6,racimo:.9},
  tragon:{dec:.12,mano:.092,dis:.042,lr:.00036,pico:.9,pierde:1.1,racimo:.4},
  tranquilo:{dec:.13,mano:.094,dis:.026,lr:.00026,pico:1.7,pierde:.7,racimo:.4},
  dormilon:{dec:.17,mano:.115,dis:.060,lr:.00030,pico:1.3,pierde:.7,racimo:.4}
};
const nuevo=sem=>{ let a=(sem>>>0)||1; const r=()=>{ a=(a+0x6D2B79F5)|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; const w=new Float32Array(NP); for(let i=0;i<NP;i++) w[i]=(r()+r()+r()-1.5)*.7; return w; };
const empacar=w=>{ const b=new Int16Array(NP); for(let i=0;i<NP;i++) b[i]=Math.max(-32767,Math.min(32767,Math.round(w[i]*2000))); let s=''; for(const x of new Uint8Array(b.buffer)) s+=String.fromCharCode(x); return btoa(s); };
const abrir=t=>{ try{ const s=atob(t); if(s.length!==NP*2) return null; const u=Uint8Array.from(s,c=>c.charCodeAt(0)), b=new Int16Array(u.buffer), w=new Float32Array(NP); for(let i=0;i<NP;i++) w[i]=b[i]/2000; return w; }catch(e){ return null; } };
const H=new Float32Array(NH);
function valor(w,f,o){ let y=w[NP-1]; for(let h=0;h<NH;h++){ let s=w[NF*NH+h]; for(let i=0;i<NF;i++) s+=w[h*NF+i]*f[o+i]; const z=H[h]=Math.tanh(s); y+=w[NF*NH+NH+h]*z; } return y; }
function corrige(w,f,o,meta,lr){ const y=valor(w,f,o), e=Math.max(-1.5,Math.min(1.5,meta-y))*lr; for(let h=0;h<NH;h++){ const v=w[NF*NH+NH+h], g=e*v*(1-H[h]*H[h]); for(let i=0;i<NF;i++) w[h*NF+i]+=g*f[o+i]; w[NF*NH+h]+=g; w[NF*NH+NH+h]+=e*H[h]; } w[NP-1]+=e; }
// lo que ve de los tres carriles: bloques que vienen, picos, qué tan lejos le queda y cómo va su pila
function ver(f,g){
  f.fill(0); const {beats,desde,t,x,board}=g; let n=0,pri=-1,priT=9,seg=-1; const pt=[9,9,9],gt=[9,9,9],pc=[-1,-1,-1];
  for(let i=desde;i<beats.length;i++){ const b=beats[i]; if(b.dead) continue; const d=b.time-t; if(d<-.05) continue; if(d>MIRA) break; if(b.grey){ if(gt[b.lane]>8) gt[b.lane]=d; continue; }
    if(pt[b.lane]>8){ pt[b.lane]=d; pc[b.lane]=b.colorIdx%4; } if(n===0){ pri=b.lane; priT=d; } else if(n===1) seg=b.lane; n++; }
  const c=d=>d>8?0:Math.exp(-Math.max(0,d)/.35);
  for(let l=0;l<3;l++){ const o=l*NF, lejos=Math.abs(LX[l]-x)/3.8, B=board[l]; let v=0; if(pc[l]>=0){ const r=B.length; if(r&&B[r-1]===pc[l]) v++; for(const q of [l-1,l+1]) if(q>=0&&q<3&&board[q][r]===pc[l]) v++; }
    f[o]=c(pt[l]); f[o+1]=c(gt[l]); f[o+2]=pri===l?1:0; f[o+3]=pri===l?c(priT):0; f[o+4]=seg===l?1:0; f[o+5]=gt[l]<pt[l]?c(gt[l]):0; f[o+6]=lejos; f[o+7]=lejos*c(priT); f[o+8]=v*.5; f[o+9]=B.length/7; f[o+10]=pri>=0&&pri!==l?c(priT):0; f[o+11]=lejos*c(gt[1]); f[o+12]=pri<0?1:0; }
}
// el que maneja. g = { beats, desde, t, x, board }; premio(q) le avisa qué pasó
class Piloto{
  constructor({w,genio,vueltas=0,cansado=0,aprende=true}){ this.w=w; this.G=GENIO[genio]||GENIO.tranquilo; this.vueltas=vueltas; this.aprende=aprende; this.dis=this.G.dis*(1+cansado*1.5); this.f=new Float32Array(NF*3); this.a=new Float32Array(NF); this.hay=false; this.r=0; this.toca=0; this.ido=0; this.carril=1; this.mem=[]; this.k=0; }
  get mano(){ return this.G.mano; }
  premio(q,n=1){ const G=this.G; this.r+=q==='bien'?1:q==='pico'?-G.pico*1.6:q==='pierde'?-G.pierde:G.racimo*Math.min(2,n/4); }
  decide(dt,g){
    this.toca-=dt; if(this.ido>0){ this.ido-=dt; return this.carril; } if(this.toca>0) return this.carril; this.toca+=this.G.dec*(.8+Math.random()*.4); if(this.toca<0) this.toca=this.G.dec;
    ver(this.f,g); const q=[0,1,2].map(l=>valor(this.w,this.f,l*NF)); let m=0; for(let l=1;l<3;l++) if(q[l]>q[m]) m=l;
    if(this.aprende&&this.hay){ const meta=this.r+GAMA*q[m]; corrige(this.w,this.a,0,meta,this.G.lr); const M=this.mem; if(M.length<1200) M.push([this.a.slice(),this.r,this.f.slice()]); else{ const s=M[this.k=(this.k+1)%1200]; s[0].set(this.a); s[1]=this.r; s[2].set(this.f); }
      for(let i=0;i<2;i++){ const [a,r,f]=M[Math.random()*M.length|0]; corrige(this.w,a,0,r+GAMA*Math.max(valor(this.w,f,0),valor(this.w,f,NF),valor(this.w,f,NF*2)),this.G.lr); } }
    this.r=0; const anda=this.aprende?.02+.38*Math.exp(-this.vueltas/16):0; if(Math.random()<anda) m=Math.random()*3|0;
    if(Math.random()<this.dis*(1+1.6*Math.exp(-this.vueltas/30))*this.G.dec/.1) this.ido=.25+Math.random()*.55;                 // se le fue el avión
    this.carril=m; this.a.set(this.f.subarray(m*NF,m*NF+NF)); this.hay=true; return m;
  }
}
// las pilas de colores, igual que en el juego
function racimos(B){ let total=0,bonus=0,cad=0,n=0; for(;;){ const vis=new Set(),rm=new Set(); for(let c=0;c<3;c++) for(let r=0;r<B[c].length;r++){ if(vis.has(c*100+r)) continue; const col=B[c][r],g=[],st=[[c,r]]; vis.add(c*100+r); while(st.length){ const [x,y]=st.pop(); g.push(x*100+y); for(const [i,j] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]) if(i>=0&&i<3&&j>=0&&j<B[i].length&&!vis.has(i*100+j)&&B[i][j]===col){ vis.add(i*100+j); st.push([i,j]); } } if(g.length>=3){ g.forEach(k=>rm.add(k)); if(!rm.cad){ rm.cad=1; cad++; } n++; total+=g.length; bonus+=g.length*g.length*20*cad; } } if(!rm.size) break; for(let c=0;c<3;c++) B[c]=B[c].filter((_,r)=>!rm.has(c*100+r)); } return {total,bonus,n}; }
// una vuelta completa sin dibujar nada
function vuelta(rola,P){
  const {prof,dur}=rola, PDT=.05, beats=rola.beats; for(const b of beats) b.dead=false; const g={beats,desde:0,t:0,x:0,board:[[],[],[]]}, dt=1/45; let hits=0,miss=0,picos=0,score=0,combo=0,max=0,clusters=0;
  for(let t=0;t<dur;t+=dt){ g.t=t; const l=P.decide(dt,g); g.x+=(LX[l]-g.x)*(1-Math.exp(-dt/P.mano)); const i0=Math.min(prof.n-1,t/PDT|0), v=prof.V[i0]||34, car=Math.max(0,Math.min(2,Math.round(g.x/3.8)+1));
    while(g.desde<beats.length&&beats[g.desde].dead) g.desde++;
    for(let i=g.desde;i<beats.length;i++){ const b=beats[i]; if(b.dead) continue; const d=(b.time-t)*v; if(d>HZ) break; const dx=Math.abs(LX[b.lane]-g.x);
      if(b.grey?(d<1.9&&dx<1.55):(b.lane===car&&dx<HX)){ b.dead=true; if(b.grey){ picos++; combo=0; P.premio('pico'); continue; } hits++; combo++; if(combo>max) max=combo; const mu=Math.min(8,1+Math.floor(combo/5)); score+=(b.pts||100)*mu; P.premio('bien');
        const B=g.board[b.lane]; B.push(b.colorIdx%4); if(B.length>7) B.shift(); const c=racimos(g.board); if(c.total){ score+=c.bonus*mu; clusters+=c.n; P.premio('racimo',c.total); } continue; }
      if(d<-HZ){ b.dead=true; if(!b.grey){ miss++; combo=0; P.premio('pierde'); } } } }
  P.vueltas++; for(const b of beats) b.dead=false; return {acc:Math.round(hits/Math.max(1,hits+miss)*100),score,picos,max,clusters};
}
raiz.Escuela={Piloto,vuelta,nuevo,empacar,abrir,GENIO,NP};
})(typeof self!=='undefined'?self:globalThis);
