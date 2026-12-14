/* Concretos Royer: produtos, medidas, ficha técnica e modelos 3D de cada peça.
   Os produtos e as medidas ficam no array F. Cada item de "v" é uma medida do produto. */
(function(){
const $=s=>document.querySelector(s);
const R=v=>Math.round(v*1000)/10;
const n1=x=>Number.isInteger(x)?String(x):x.toFixed(1).replace('.',',');
const fcm=v=>n1(R(v))+' cm';
const fmm=v=>n1(Math.round(v*10000)/10)+' mm';
const fm=v=>v.toFixed(2).replace('.',',')+' m';
const nm=H=>Number.isInteger(H)?H+'m':H.toFixed(2).replace('.',',')+'m';
const sec=(a,b)=>n1(R(a))+' × '+n1(R(b))+' cm';
const secP=v=>v.a2?n1(R(v.a))+'/'+n1(R(v.a2))+' × '+n1(R(v.b))+' cm':sec(v.a,v.b);
const RHO=2400;
/* viga: vg é a medida dos 4 ferros por fora, um número (quadrada) ou [largura, altura da seção] */
const vgD=v=>Array.isArray(v.vg)?v.vg:[v.vg,v.vg];
const vgT=v=>{const[w,h]=vgD(v);return n1(R(Math.min(w,h)))+' × '+n1(R(Math.max(w,h)))+' cm'};
const fdT=v=>n1(Math.round((v.fd||.005)*10000)/10)+' mm';
const luzN=v=>v.t=='luz'&&v.Lf&&v.H<v.Lf?{...v,At:v.Ab+(v.At-v.Ab)*v.H/v.Lf,Bt:v.Bb+(v.Bt-v.Bb)*v.H/v.Lf,ht:v.hb+(v.ht-v.hb)*v.H/v.Lf}:v;

/* Medidas de cada diâmetro: [diâmetro, Ø interno, parede, encaixe macho e fêmea].
   Tubos, drenos e calhas meia-cana saem destas mesmas medidas (a calha é a metade do tubo). */
const DIAM=[[20,.20,.032,{m:.02,f:.024,me:.014,fe:.013}],[30,.30,.032,{m:.02,f:.02,me:.014,fe:.015}],[40,.40,.044,{m:.0185,f:.021,me:.019,fe:.019}],[60,.60,.062,{m:.033,f:.027,me:.030,fe:.021}]];
const tubo=(nome,t,x)=>DIAM.map(([d,di,e,enc])=>({n:nome+' de '+d,k:'Ø '+d,t,di,e,L:1,...enc,...x}));
const F=[
 {id:'tubos',nome:'Tubos de concreto',cat:'Tubos',uso:'Para bueiros, travessias de estradas e acessos, saída de água da chuva e redes pluviais.',v:tubo('Tubo','tubo')},
 {id:'dreno',nome:'Tubos de dreno',cat:'Tubos',uso:'Tubos com furos para tirar a água do solo: valas de drenagem, lavouras, pátios e muros de arrimo.',v:tubo('Dreno','tubo',{furos:1})},
 {id:'meiacana',nome:'Calhas meia-cana',cat:'Calhas',uso:'Calha meia-cana para conduzir água em valetas, beiras de estrada e pátios.',v:tubo('Calha','meia')},
 {id:'calhas',nome:'Calhas com ferro',cat:'Calhas',uso:'Canaleta armada em peças de 0,50 m, para escoar água em pátios, garagens e calçadas.',v:[{n:'Calha de 20 de meio metro com ferro',k:'De 20',t:'bloco',di:.20,w:.275,h:.135,L:.5,qf:[.21,.40]},{n:'Calha rasa 0,50m com ferro',k:'Rasa',t:'canal',w:.277,h:.07,e:.058,fb:.041,L:.5,qf:[.21,.40]}]},
 {id:'cerca',nome:'Postes de cerca',cat:'Postes',th:2,aj:[1,3],pre:'Poste ',uso:'Para cercas, parreirais e divisas de terreno. Comprimento sob medida, até 3 m.',v:[1.6,1.8,2,2.2,2.4,2.6,3].map(H=>({n:'Poste '+nm(H),k:fm(H),t:'poste',a:.118,a2:.095,b:.088,H,fp:1,fa:[.25,.30],rt:1}))},
 {id:'p10',nome:'Poste 10×10',cat:'Postes',aj:[1,3],pre:'Poste 10x10x',uso:'Poste mais robusto para mourões, cantos de cerca e portões.',v:[{n:'Poste 10x10x2,50m',k:'2,50 m',t:'poste',a:.108,a2:.10,b:.096,H:2.5,fp:1,vg:.07,est:.2}]},
 {id:'p11',nome:'Postes 11×14',aj:[1.5,3],pre:'Poste 11x14x',cat:'Postes',uso:'Postes reforçados, de seção maior, para mourões de canto, portões, alambrados e pequenas estruturas.',v:[[.14,2.5]].map(([s,H])=>({n:'Poste 11x'+n1(R(s))+'x'+nm(H),k:'11×'+n1(R(s))+' · '+fm(H),t:'poste',a:.16,a2:.136,b:.11,H,fp:1,fd:.006,est:.25}))},
 {id:'p16',nome:'Postes 16×14',aj:[1.5,4.3],pre:'Poste 16x14x',cat:'Postes',uso:'Poste reforçado de seção grande, para portões, cantos de alambrado e estruturas que pedem mais força.',v:[3.5,4].map(H=>({n:'Poste 16x14x'+nm(H),k:'16×14 · '+fm(H),t:'poste',a:.195,a2:.16,b:.135,H,fp:1,fd:.008,vg:[.12,.10],est:.2}))},
 {id:'curvado',nome:'Poste curvado',cat:'Postes',aj:[1.5,2.9],pre:'Poste curvado ',uso:'Poste com a ponta inclinada a 45°, para cercas de segurança com arame farpado ou concertina.',v:[2.3,2.7].map(H=>({n:'Poste curvado '+nm(H),k:fm(H),t:'curvo',a:.129,a2:.097,b:.085,H,pi:.285,po:.34,fp:1,rt:1}))},
 {id:'varal',nome:'Poste de varal',cat:'Postes',aj:[1.5,2.7],pre:'Poste de varal ',uso:'Poste em T para varal de roupas, com travessa no topo para prender os arames.',v:[{n:'Poste de varal 2,50m',k:'2,50 m',t:'varal',a:.115,a2:.092,b:.094,H:2.5,tr:.705,fu:.05,fp:1,fd:.006,vt:.62,fa:[.25,.30]}]},
 {id:'luz',nome:'Poste de luz',cat:'Postes',aj:[3,7],pre:'Poste de luz ',th:1,uso:'Poste para entrada de energia e iluminação de pátios, galpões e propriedades rurais.',v:[4.2,5,6,7].map(H=>({n:'Poste de luz '+nm(H),k:fm(H),t:'luz',Ab:.151,Bb:.14,hb:.137,At:.098,Bt:.105,ht:.107,ch:.012,Lf:7,H,fp:1,fd:.01,cob:.02,est:.2}))}
];

function info(v){v=luzN(v);
 const r=[];let vol,s;
 if(v.t=='tubo'||v.t=='meia'){const ri=v.di/2,ro=ri+v.e;vol=Math.PI*(ro*ro-ri*ri)*v.L*(v.t=='meia'?.5:1);
  if(v.m){const rm=ri+(v.me||v.e/2),rf=ro-(v.fe||v.e/2);vol-=Math.PI*((ro*ro-rm*rm)*v.m+(rf*rf-ri*ri)*(v.f||0))*(v.t=='meia'?.5:1)}
  r.push(['Diâmetro interno',fcm(v.di)],[v.t=='meia'?'Largura externa':'Diâmetro externo',fcm(2*ro)],['Parede',fcm(v.e)],['Comprimento',fm(v.L)]);
  if(v.m||v.me)r.push(['Encaixe macho',[v.m&&fmm(v.m),v.me&&'esp. '+fmm(v.me)].filter(Boolean).join(' · ')]);if(v.f||v.fe)r.push(['Encaixe fêmea',[v.f&&fmm(v.f)+' de fundo',v.fe&&'esp. '+fmm(v.fe)].filter(Boolean).join(' · ')]);
  if(v.furos)r.push(['Furos','Sim, para drenagem']);
  s='Ø int. '+fcm(v.di)+' · '+(v.t=='meia'?'larg. ':'Ø ext. ')+fcm(2*ro)+' · '+fm(v.L)+(v.m?(v.f?' · macho e fêmea':' · com macho'):'')+(v.furos?' · com furos':'');}
 else if(v.t=='canal'){const cc=v.w/2-v.e,sg=v.h-(v.fb||v.e);if(v.fb){const Rr=(cc*cc+sg*sg)/(2*sg),th=2*Math.asin(cc/Rr);vol=(v.w*v.h-Rr*Rr/2*(th-Math.sin(th)))*v.L}else vol=(v.w*v.h-2*cc*sg)*v.L;
  r.push(['Largura',fcm(v.w)],['Altura',fcm(v.h)],['Parede',fcm(v.e)]);if(v.fb)r.push(['Canal',fcm(2*cc)+' larg. · '+fcm(sg)+' fundo, curvo']);r.push(['Comprimento',fm(v.L)],['Armação',v.qf?'Quadro de ferro 5 mm, '+n1(R(v.qf[0]))+' × '+n1(R(v.qf[1]))+' cm no fundo':'Com ferro']);
  s=fcm(v.w)+' larg. · '+fcm(v.h)+' alt. · '+fm(v.L);}
 else if(v.t=='bloco'){const rr=v.di/2;vol=(v.w*v.h-Math.PI*rr*rr/2)*v.L;
  r.push(['Meia-cana','Ø '+fcm(v.di)],['Largura',fcm(v.w)],['Altura',fcm(v.h)],['Fundo',fcm(v.h-rr)],['Comprimento',fm(v.L)],['Armação','Quadro de ferro 5 mm, 21 × 40 cm no fundo']);
  s='meia-cana Ø '+fcm(v.di)+' · '+n1(R(v.w))+' × '+n1(R(v.h))+' cm · '+fm(v.L);}
 else if(v.t=='poste'){vol=(v.a+(v.a2||v.a))/2*v.b*v.H;if(!v.a2)r.push(['Seção',sec(v.a,v.b)]);else r.push(['Seção','Trapézio'],['Lado maior',fcm(v.a)],['Lado menor',fcm(v.a2)],['Altura da seção',fcm(v.b)],['Acabamento','Lado maior áspero, demais lados lisos']);if(v.rt)r.push(['Ponta','Arredondada em cima']);if(v.fp&&v.vg)r.push(['Armação','Viga com 4 ferros de '+fdT(v)+', amarrados em '+vgT(v)+(v.est?', estribo a cada '+fcm(v.est):'')]);else if(v.fp)r.push(['Armação','4 ferros de '+fdT(v)+' de '+fm(v.H-.08)+', a 1,5 cm das faces e 1 cm das laterais'+(v.est?', estribo a cada '+fcm(v.est):'')+(v.fa?' + 2 ferros de apoio de '+fcm(v.fa[1])+' no centro da largura, entre os outros ferros, a '+fcm(v.fa[0])+' da base':'')]);r.push(['Comprimento',fm(v.H)]);s=secP(v)+' · '+fm(v.H);}
 else if(v.t=='curvo'){vol=(v.a+(v.a2||v.a))/2*v.b*(v.pi?v.H+v.po-v.pi:v.H);if(v.a2)r.push(['Seção','Trapézio'],['Lado maior',fcm(v.a)],['Lado menor',fcm(v.a2)],['Altura da seção',fcm(v.b)]);else r.push(['Seção',sec(v.a,v.b)]);if(v.pi)r.push(['Comprimento por dentro',fm(v.H)],['Parte reta por dentro',fm(v.H-v.pi)],['Ponta a 45°',fcm(v.pi)+' por dentro · '+fcm(v.po)+' por fora'+(v.rt?', arredondada':'')]);else r.push(['Comprimento total',fm(v.H)],['Parte reta',fm(v.H-v.c)],['Ponta inclinada',fcm(v.c)+' a 45°']);if(v.fp)r.push(['Armação','4 ferros de '+fdT(v)]);s=secP(v)+' · '+fm(v.H)+(v.pi?' por dentro':'')+' · ponta a 45°';}
 else if(v.t=='varal'){const bb=v.b||v.a;vol=(v.a+(v.a2||v.a))/2*bb*(v.H+v.tr-v.a);if(v.a2)r.push(['Seção','Trapézio'],['Lado maior',fcm(v.a)],['Lado menor',fcm(v.a2)],['Altura da seção',fcm(bb)]);else r.push(['Seção',sec(v.a,v.a)]);r.push(['Altura do poste',fm(v.H)],['Cabeça (fora a fora)',fcm(v.tr)]);if(v.fu)r.push(['Furos na cabeça','3: a '+fcm(v.fu)+' de cada ponta e 1 no meio']);if(v.fp)r.push(['Armação','4 ferros de '+fdT(v)+' dobrados, que sobem no poste e entram na cabeça'+(v.vt?' + 2 ferros de '+fcm(v.vt)+' em cima dos furos':'')+(v.fa?' + 2 ferros de apoio de '+fcm(v.fa[1])+', a '+fcm(v.fa[0])+' da base':'')]);s=secP(v)+' · '+fm(v.H)+' · cabeça '+fcm(v.tr)+(v.fu?' · 3 furos':'');}
 else{const ar=(a,b,h)=>(a+b)/2*h-2*((v.ch||0)/Math.SQRT2)**2,A0=ar(v.Ab,v.Bb,v.hb),A1=ar(v.At,v.Bt,v.ht),Am=ar((v.Ab+v.At)/2,(v.Bb+v.Bt)/2,(v.hb+v.ht)/2);vol=v.H*(A0+4*Am+A1)/6;const fs=(a,b,h)=>n1(R(a))+' / '+n1(R(b))+' × '+n1(R(h))+' cm';r.push(['Seção na base',fs(v.Ab,v.Bb,v.hb)],['Seção no topo',fs(v.At,v.Bt,v.ht)],['Como ler','face A / face B × altura'],['Cantos','Chanfrados, uns '+fcm(v.ch)]);if(v.fp)r.push(['Armação','Viga com 4 ferros de '+fdT(v)+', '+fcm(v.cob)+' para dentro de cada face, afinando junto com o poste até a ponta'+(v.est?', estribo a cada '+fcm(v.est):'')]);r.push(['Comprimento',fm(v.H)]);s='base '+fs(v.Ab,v.Bb,v.hb)+' · topo '+fs(v.At,v.Bt,v.ht)+' · '+fm(v.H);}
 const kg='≈ '+Math.round(vol*RHO)+' kg';r.push(['Peso aproximado',kg]);
 return{rows:r,sum:s,kg,kgN:Math.round(vol*RHO)};
}

function secSVG(v){
 if(v.t!='poste'&&v.t!='curvo'&&v.t!='varal')return'';
 const a=v.a,a2=v.a2||a,b=v.b||a,tz=!!v.a2,s=Math.min(120/a,100/b),cx=130,y0=46,y1=y0+b*s,hA=a*s/2,hB=a2*s/2,Y='#d8392f';
 const lab=(x,y,t,r)=>{const w=t.length*7+12;return`<g${r?` transform="rotate(-90 ${x} ${y})"`:''}><rect x="${x-w/2}" y="${y-9}" width="${w}" height="18" rx="3" fill="#d8392f"/><text x="${x}" y="${y+4}" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">${t}</text></g>`};
 const L=(x1,y1,x2,y2)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${Y}" stroke-width="2.5"/>`;
 const hd=(x1,x2,y,ty,t)=>L(x1,y,x2,y)+L(x1,y-6,x1,y+6)+L(x2,y-6,x2,y+6)+lab((x1+x2)/2,ty,t);
 let o=`<polygon points="${cx-hA},${y0} ${cx+hA},${y0} ${cx+hB},${y1} ${cx-hB},${y1}" fill="var(--conc)" stroke="var(--ink)" stroke-width="1.5"/>`;
 o+=hd(cx-hA,cx+hA,y0-12,y0-27,(tz?'lado maior ':'largura ')+fcm(a));
 if(tz)o+=hd(cx-hB,cx+hB,y1+12,y1+27,'lado menor '+fcm(a2));
 const xs=cx-hA-16;o+=L(xs,y0,xs,y1)+L(xs-6,y0,xs+6,y0)+L(xs-6,y1,xs+6,y1)+lab(xs-15,(y0+y1)/2,(v.b?'altura ':'lado ')+fcm(b),1);
 if(v.fp){const fr=(v.fd||.005)/2,hw=d=>a2/2+(a-a2)/2*d/b;
  if(v.est&&!v.vg){const P=[.015+fr,b-.015-fr].map(d=>[(hw(d)-.01-fr)*s,y1-d*s]);o+=`<polygon points="${cx-P[0][0]},${P[0][1]} ${cx+P[0][0]},${P[0][1]} ${cx+P[1][0]},${P[1][1]} ${cx-P[1][0]},${P[1][1]}" fill="none" stroke="#8a4a26" stroke-width="1.5"/>`}
  if(v.vg){const[vw,vh]=vgD(v),hx=vw/2-fr,hz=vh/2-fr,P=[[-hx,b/2+hz],[hx,b/2+hz],[hx,b/2-hz],[-hx,b/2-hz]].map(([x,d])=>[cx+x*s,y1-d*s]);o+=`<polygon points="${P.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#8a4a26" stroke-width="1.5"/>`;for(const[x,y]of P)o+=`<circle cx="${x}" cy="${y}" r="${Math.max(3,fr*s)}" fill="#8a4a26"/>`}
  else for(const d of[.015+fr,b-.015-fr]){const x=(hw(d)-.01-fr)*s,y=y1-d*s;for(const sx of[-1,1])o+=`<circle cx="${cx+sx*x}" cy="${y}" r="${Math.max(3,fr*s)}" fill="#8a4a26"/>`}}
 if(v.fa)for(const d of[.0175,b-.0175])o+=`<circle cx="${cx}" cy="${y1-d*s}" r="${Math.max(3,(v.fd||.005)/2*s)}" fill="#8a4a26"/>`;
 return`<p>Seção da ponta do poste</p><svg viewBox="0 0 260 ${y1+(tz?42:14)}" role="img" aria-label="Medidas da seção">${o}</svg>`+(v.fp?'<p>● 4 ferros de '+fdT(v)+(v.vg?', amarrados em '+vgT(v):'')+(v.est?', estribo a cada '+fcm(v.est):'')+(v.fa?' + 2 de apoio':'')+'</p>':'');
}

/* Materiais e montagem 3D das peças. KO.color muda o tom do concreto; KO.edges=false tira os contornos. */
function kit(KO){KO=KO||{};
 const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z);
 const tex=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#d6d4cd';x.fillRect(0,0,256,256);
  for(let i=0;i<6000;i++){const g=140+Math.random()*100|0;x.fillStyle=`rgba(${g},${g},${g-6},${.2+Math.random()*.35})`;const s=Math.random()*2+.5;x.fillRect(Math.random()*256,Math.random()*256,s,s)}
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2,2);t.encoding=T.sRGBEncoding;return t})();
 const mat=new T.MeshStandardMaterial({color:KO.color||0xe4e2dc,map:tex,roughness:.92,metalness:0});
 const matD=mat.clone();matD.side=T.DoubleSide;
 const roughMat=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#bcb9b1';x.fillRect(0,0,256,256);
  for(let i=0;i<1400;i++){const r=1+Math.random()*6,px=Math.random()*256,py=Math.random()*256,g=120+Math.random()*120|0;x.fillStyle=`rgba(${g},${g},${g-6},.6)`;x.beginPath();x.ellipse(px,py,r,r*(.5+Math.random()*.7),Math.random()*3,0,7);x.fill()}
  for(let i=0;i<700;i++){x.fillStyle='rgba(60,60,56,.7)';x.fillRect(Math.random()*256,Math.random()*256,1.5,1.5)}
  const tm=new T.CanvasTexture(c),tb=new T.CanvasTexture(c);for(const t of[tm,tb])t.wrapS=t.wrapT=T.RepeatWrapping;tm.encoding=T.sRGBEncoding;
  return new T.MeshStandardMaterial({color:KO.color||0xe4e2dc,map:tm,bumpMap:tb,bumpScale:.003,roughness:1,metalness:0})})();
 const edgeMat=new T.LineBasicMaterial({color:0x8e8c85,transparent:true,opacity:.55});
 const dimMat=new T.LineBasicMaterial({color:0xc79a00});
 const dimM=new T.MeshBasicMaterial({color:0xf0c000});
 const pmat=new T.MeshStandardMaterial({color:0x56616d,roughness:.8});
 const holeMat=new T.MeshBasicMaterial({color:0x2b2b29});
 const matT=mat.clone();matT.transparent=true;matT.opacity=.28;matT.depthWrite=false;
 const matTD=matT.clone();matTD.side=T.DoubleSide;
 const ferroMat=new T.MeshStandardMaterial({color:0x8a4a26,roughness:.55,metalness:.4});
 const ext=(s,d)=>new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:56});
 const poly=pts=>{const s=new T.Shape();pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return s};
 const rect=(a,b)=>poly([[-a/2,-b/2],[a/2,-b/2],[a/2,b/2],[-a/2,b/2]]);
 const post=(a,b,H,a2)=>{const g=ext(a2?poly([[-a/2,-b/2],[a/2,-b/2],[a2/2,b/2],[-a2/2,b/2]]):rect(a,b),H);g.rotateX(-Math.PI/2);return g};
 const rProf=(a,H)=>{const r=a/2,s=new T.Shape();s.moveTo(-r,0);s.lineTo(r,0);s.lineTo(r,H-r);s.absarc(0,H-r,r,0,Math.PI,false);s.closePath();return s};
 const postG=(a,b,H,a2,rd)=>{if(!rd)return post(a,b,H,a2);const g=ext(rProf(a,H),b);g.translate(0,0,-b/2);const p=g.attributes.position,k=(a2||a)/a;for(let i=0;i<p.count;i++){const z=p.getZ(i);p.setX(i,p.getX(i)*(k+(1-k)*(z+b/2)/b))}g.computeVertexNormals();return g};

 function person(){const g=new T.Group();const part=(geo,x,y,rz)=>{const o=new T.Mesh(geo,pmat);o.position.set(x,y,0);if(rz)o.rotation.z=rz;o.castShadow=true;g.add(o)};
  part(new T.CylinderGeometry(.06,.05,.84,14),-.085,.42);part(new T.CylinderGeometry(.06,.05,.84,14),.085,.42);
  part(new T.CylinderGeometry(.18,.14,.6,18),0,1.12);part(new T.SphereGeometry(.13,22,16),0,1.57);
  part(new T.CylinderGeometry(.045,.04,.6,12),-.23,1.1,-.12);part(new T.CylinderGeometry(.045,.04,.6,12),.23,1.1,.12);return g}

 function make(v,o){v=luzN(v);
  const g=new T.Group(),P=[],TG=[];let tk=.02;
  const add=(geo,mm)=>{const m=new T.Mesh(geo,mm||mat);m.castShadow=m.receiveShadow=true;g.add(m);if(KO.edges!==false)g.add(new T.LineSegments(new T.EdgesGeometry(geo,25),edgeMat))};
  const dim=(a,b,off,text)=>{const has=off.lengthSq()>1e-9,d=b.clone().sub(a).normalize(),n=has?off.clone().normalize():V(0,1,0);
   const a2=a.clone().add(off),b2=b.clone().add(off);
   if(has){const ex=n.clone().multiplyScalar(tk*1.4),st=n.clone().multiplyScalar(tk*.5);P.push(a.clone().add(st),a2.clone().add(ex),b.clone().add(st),b2.clone().add(ex))}
   P.push(a2,b2);const t=d.clone().add(n).normalize().multiplyScalar(tk);for(const q of[a2,b2])P.push(q.clone().sub(t),q.clone().add(t));
   TG.push({p:a2.clone().add(b2).multiplyScalar(.5),text})};
  const tag=(p,text)=>TG.push({p,text,soft:1});
  /* rod: um ferro reto de p até q. estribos: um quadro a cada "step", centrados no comprimento; ring(y,er) dá os 4 cantos do quadro na altura y */
  const rod=(p,q,r)=>{const d=q.clone().sub(p),l=d.length(),m=new T.Mesh(new T.CylinderGeometry(r,r,l,r>.003?10:8),ferroMat);m.position.copy(p).add(q).multiplyScalar(.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());m.castShadow=true;g.add(m)};
  const estribos=(H,step,ring)=>{const er=.0021,n=Math.floor((H-.1)/step+1e-6),y0=(H-n*step)/2;
   for(let k=0;k<=n;k++){const C=ring(y0+k*step,er);for(let i=0;i<4;i++){const p=C[i],q=C[(i+1)%4],e=q.clone().sub(p).normalize().multiplyScalar(er);rod(p.clone().sub(e),q.clone().add(e),er)}}
   return y0};
  if(v.t=='tubo'||v.t=='meia'){const ri=v.di/2,ro=ri+v.e,L=v.L,zf=L/2+.003;tk=Math.max(.012,ro*.08);
   if(v.m){const hm=v.t=='meia',rm=ri+(v.me||v.e/2),rf=ro-(v.fe||v.e/2),z0=-L/2,z1=L/2-v.m,z2=L/2,zb=z0+(v.f||0);
    const pr=[[ro,z0],[ro,z1],[rm,z1],[rm,z2],[ri,z2],[ri,zb],[rf,zb],[rf,z0],[ro,z0]];
    for(let i=0;i<pr.length-1;i++){const gg=new T.LatheGeometry([new T.Vector2(pr[i][0],pr[i][1]),new T.Vector2(pr[i+1][0],pr[i+1][1])],hm?36:72,hm?-Math.PI/2:0,hm?Math.PI:Math.PI*2);gg.rotateX(Math.PI/2);gg.translate(0,ro,0);add(gg,matD)}
    if(hm)for(const sx of[1,-1]){const sg=new T.ShapeGeometry(poly(pr.slice(0,-1)));sg.rotateX(Math.PI/2);sg.scale(sx,1,1);sg.translate(0,ro,0);add(sg,matD)}
    const ty=(hm?ro:2*ro)+.07;tag(V(0,ty,z2-v.m/2),'macho '+fmm(v.m));if(v.f)tag(V(0,ty,z0),'fêmea '+fmm(v.f));
   }else{const s=new T.Shape();
   if(v.t=='tubo'){s.absarc(0,ro,ro,0,Math.PI*2,false);const h=new T.Path();h.absarc(0,ro,ri,0,Math.PI*2,true);s.holes.push(h)}
   else{s.absarc(0,ro,ro,Math.PI,Math.PI*2,false);s.lineTo(ri,ro);s.absarc(0,ro,ri,0,Math.PI,true);s.closePath()}
   const geo=ext(s,L);geo.translate(0,0,-L/2);add(geo);}
   if(v.furos)for(let i=0;i<5;i++)for(const ang of[50,90,130]){const th=ang*Math.PI/180,nx=Math.cos(th),ny=Math.sin(th),z=(i-2)*L/5.5+(ang==90?L/11:0);
    const m=new T.Mesh(new T.CircleGeometry(.013,18),holeMat);m.position.set(nx*ro*1.004,ro+ny*ro*1.004,z);m.lookAt(nx*2,ro+ny*2,z);g.add(m)}
   dim(V(ro,0,-L/2),V(ro,0,L/2),V(Math.max(.12,ro*.7),0,0),fm(L));
   dim(V(-ri,ro,zf),V(ri,ro,zf),V(0,v.t=='meia'?Math.max(.06,ro*.5):0,0),'Ø int. '+fcm(v.di));
   if(v.t=='tubo')dim(V(-ro,0,zf),V(-ro,2*ro,zf),V(-Math.max(.08,ro*.45),0,0),'Ø ext. '+fcm(2*ro));
  }else if(v.t=='bloco'){const{w,h,L}=v,rr=v.di/2;tk=.012;const s=new T.Shape();
   s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h);s.lineTo(rr,h);s.absarc(0,h,rr,0,Math.PI,true);s.lineTo(-w/2,h);s.closePath();
   const geo=ext(s,L);geo.translate(0,0,-L/2);add(geo,o.ferro&&v.qf?matT:mat);
   dim(V(w/2,0,-L/2),V(w/2,0,L/2),V(.1,0,0),fm(L));dim(V(-w/2,0,L/2),V(w/2,0,L/2),V(0,0,.1),fcm(w));dim(V(-w/2,0,L/2),V(-w/2,h,L/2),V(-.08,0,0),fcm(h));dim(V(-rr,h,L/2+.003),V(rr,h,L/2+.003),V(0,.06,0),'Ø '+fcm(v.di));
  }else if(v.t=='canal'){const{w,h,e}=v,L=v.L;tk=.012;let sh;
   if(v.fb){const cc=w/2-e,sg=h-v.fb,Rr=(cc*cc+sg*sg)/(2*sg),cy=v.fb+Rr;sh=new T.Shape();sh.moveTo(-w/2,0);sh.lineTo(w/2,0);sh.lineTo(w/2,h);sh.lineTo(cc,h);sh.absarc(0,cy,Rr,Math.atan2(h-cy,cc),Math.atan2(h-cy,-cc),true);sh.lineTo(-w/2,h);sh.closePath()}
   else sh=poly([[-w/2,0],[w/2,0],[w/2,h],[w/2-e,h],[w/2-e,e],[-w/2+e,e],[-w/2+e,h],[-w/2,h]]);
   const geo=ext(sh,L);geo.translate(0,0,-L/2);add(geo,o.ferro&&v.qf?matT:mat);
   dim(V(w/2,0,-L/2),V(w/2,0,L/2),V(.1,0,0),fm(L));dim(V(-w/2,0,L/2),V(w/2,0,L/2),V(0,0,.1),fcm(w));dim(V(-w/2,0,L/2),V(-w/2,h,L/2),V(-.08,0,0),fcm(h));
  }else if(v.t=='poste'){const{a,b,H}=v;tk=Math.max(.02,H*.012);add(postG(a,b,H,v.a2,v.rt),o.ferro&&v.fp?matT:mat);
   if(o.ferro&&v.fp){const fr=(v.fd||.005)/2,a2=v.a2||a,hw=y=>a2/2+(a-a2)/2*(b/2-y)/b,Lf=H-.08;
    if(v.vg){const[vw,vh]=vgD(v),hx=vw/2-fr,hz=vh/2-fr;for(const z of[-hz,hz])for(const sx of[-1,1])rod(V(sx*hx,.04,z),V(sx*hx,H-.04,z),fr);
     TG.push({p:V(hx,H*.62,hz),text:'viga: 4 ferros de '+fdT(v)+' em '+vgT(v)});
     /* estribos da viga: quadros em volta dos 4 ferros, a cada v.est (20 cm) */
     if(v.est){const y0=estribos(H,v.est,(y,er)=>{const qx=vw/2+er,qz=vh/2+er;return[V(-qx,y,-qz),V(qx,y,-qz),V(qx,y,qz),V(-qx,y,qz)]});
      TG.push({p:V(vw/2,y0+v.est,vh/2),text:'estribo a cada '+fcm(v.est)})}}
    else for(const s of[.015+fr,b-.015-fr]){const y=b/2-s,x=hw(y)-.01-fr;for(const sx of[-1,1]){const c=new T.Mesh(new T.CylinderGeometry(fr,fr,Lf,10),ferroMat);c.position.set(sx*x,H/2,-y);c.castShadow=true;g.add(c)}}
    const yt=-b/2+.015+fr;if(!v.vg)TG.push({p:V(hw(yt)-.01-fr,H*.62,-yt),text:'4 ferros de '+fdT(v)});
    if(v.est&&!v.vg){const yb=b/2-.015-fr,xb=hw(yb)-.01-fr,xt=hw(yt)-.01-fr,C=[V(-xb,0,-yb),V(xb,0,-yb),V(xt,0,-yt),V(-xt,0,-yt)],er=.0021,up=V(0,1,0);
     for(let h=.06;h<=H-.06;h+=v.est)for(let i=0;i<4;i++){const p=C[i].clone(),q=C[(i+1)%4].clone();p.y=q.y=h;const d=q.clone().sub(p),l=d.length(),m=new T.Mesh(new T.CylinderGeometry(er,er,l+2*fr,8),ferroMat);m.position.copy(p).add(q).multiplyScalar(.5);m.quaternion.setFromUnitVectors(up,d.normalize());g.add(m)}
     TG.push({p:V(xt,.06+v.est,-yt),text:'estribo a cada '+fcm(v.est)})}
    if(v.fa){const[f0,fl]=v.fa;for(const y of[b/2-.015-fr,yt]){const c=new T.Mesh(new T.CylinderGeometry(fr,fr,fl,10),ferroMat);c.position.set(0,f0+fl/2,-y);c.castShadow=true;g.add(c)}TG.push({p:V(0,f0+fl/2,-yt),text:'2 ferros de apoio '+fcm(fl)});dim(V(-a/2,0,b/2),V(-a/2,f0,b/2),V(-.12,0,0),fcm(f0)+' da base')}}
   if(v.a2&&!(o.ferro&&v.fp)){let pg;if(v.rt){pg=new T.ShapeGeometry(rProf(a,H),32);pg.translate(0,-H/2,0);const uv=pg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/a+.5,uv.getY(i)/a)}else{pg=new T.PlaneGeometry(a,H);const uv=pg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)*H/a)}const pm=new T.Mesh(pg,roughMat);pm.position.set(0,H/2,b/2+.0006);pm.receiveShadow=true;g.add(pm)}
   dim(V(a/2,0,b/2),V(a/2,H,b/2),V(Math.max(.15,H*.06),0,0),'comprimento '+fm(H));
  }else if(v.t=='curvo'){const{a,b,H}=v,ee=v.pi?(v.po-v.pi)/2:0,c=v.pi?v.pi+ee:v.c,Hs=v.pi?H-v.pi+ee:H-v.c,s2=Math.SQRT1_2,tx=c*s2,ty=Hs+c*s2;tk=Math.max(.02,H*.012);
   if(v.a2){const e=a/2*Math.tan(Math.PI/8),mm=o.ferro&&v.fp?matT:mat;add(post(a,b,Hs+e,v.a2),mm);const gi=postG(a,b,c+e,v.a2,v.rt);gi.translate(0,-e,0);gi.rotateZ(-Math.PI/4);gi.translate(0,Hs,0);add(gi,mm)}
   else{const geo=ext(poly([[-a/2,0],[a/2,0],[a/2,Hs+a*(.5-s2)],[tx+s2*a/2,ty-s2*a/2],[tx-s2*a/2,ty+s2*a/2],[-a/2,Hs+a*(s2-.5)]]),b);geo.translate(0,0,-b/2);add(geo)}
   if(o.ferro&&v.fp){const fr=(v.fd||.005)/2,a2=v.a2||a,hw=y=>a2/2+(a-a2)/2*(b/2-y)/b,t8=Math.tan(Math.PI/8),up=V(0,1,0),dI=V(s2,s2,0);
    const cyl=(p,q)=>{const d=q.clone().sub(p),l=d.length(),m=new T.Mesh(new T.CylinderGeometry(fr,fr,l,10),ferroMat);m.position.copy(p).add(q).multiplyScalar(.5);m.quaternion.setFromUnitVectors(up,d.normalize());m.castShadow=true;g.add(m)};
    for(const sv of[.015+fr,b-.015-fr]){const y=b/2-sv,x=hw(y)-.01-fr;for(const sx of[-1,1]){const x0=sx*x,pb=V(x0,Hs-x0*t8,-y),pe=pb.clone().add(dI.clone().multiplyScalar(c-x0*t8-.04));cyl(V(x0,.04,-y),pb);cyl(pb,pe)}}
    const yt=-b/2+.015+fr;TG.push({p:V(-(hw(yt)-.01-fr),Hs*.6,-yt),text:'4 ferros de '+fdT(v)})}
   dim(V(-a/2,0,b/2),V(-a/2,Hs,b/2),V(-Math.max(.15,H*.06),0,0),'parte reta '+fm(v.pi?H-v.pi:Hs));tag(V(tx+.2,ty+.08,0),v.pi?'ponta '+fcm(v.pi)+' por dentro · '+fcm(v.po)+' por fora':'ponta '+fcm(c)+' a 45°');
  }else if(v.t=='varal'){const{a,H,tr}=v,b=v.b||a,k=(v.a2||a)/a;tk=Math.max(.02,H*.012);const mm=o.ferro&&v.fp?matT:mat;add(post(a,b,H-a/2,v.a2),mm);
   const bs=new T.Shape();bs.moveTo(-tr/2,H-a);bs.lineTo(tr/2,H-a);bs.lineTo(tr/2,H);bs.lineTo(-tr/2,H);bs.closePath();const bar=ext(bs,b);bar.translate(0,0,-b/2);
   {const p=bar.attributes.position,yc=H-a/2;for(let i=0;i<p.count;i++){const z=p.getZ(i);p.setY(i,yc+(p.getY(i)-yc)*(k+(1-k)*(z+b/2)/b))}bar.computeVertexNormals()}add(bar,mm);
   if(o.ferro&&v.fp){const fr=(v.fd||.005)/2,a2=v.a2||a,hw=y=>a2/2+(a-a2)/2*(b/2-y)/b,yc=H-a/2,up=V(0,1,0);
    const cyl=(p,q)=>{const d=q.clone().sub(p),l=d.length(),m=new T.Mesh(new T.CylinderGeometry(fr,fr,l,10),ferroMat);m.position.copy(p).add(q).multiplyScalar(.5);m.quaternion.setFromUnitVectors(up,d.normalize());m.castShadow=true;g.add(m)};
    for(const y of[b/2-.015-fr,-b/2+.015+fr]){const h=hw(y),x0=h-.01-fr,yb=yc-h+.015+fr,yt=yc+h-.015-fr,z=-y;
     for(const sx of[-1,1]){cyl(V(sx*x0,.04,z),V(sx*x0,yb,z));cyl(V(sx*x0,yb,z),V(sx*(tr/2-.04),yb,z))}
     if(v.vt)cyl(V(-v.vt/2,yt,z),V(v.vt/2,yt,z));
     if(v.fa)cyl(V(0,v.fa[0],z),V(0,v.fa[0]+v.fa[1],z))}
    const yf=-b/2+.015+fr;TG.push({p:V(hw(yf)-.01-fr,H*.45,-yf),text:'4 ferros de '+fdT(v)+' dobrados'});if(v.vt)TG.push({p:V(v.vt/2-.06,yc+hw(yf)-.015,-yf),text:'2 ferros de '+fcm(v.vt)});if(v.fa)TG.push({p:V(0,v.fa[0]+v.fa[1]/2,-yf),text:'2 ferros de apoio '+fcm(v.fa[1])})}
   if(v.fu){for(const x of[-tr/2+v.fu,0,tr/2-v.fu])for(const sz of[1,-1]){const m=new T.Mesh(new T.CircleGeometry(.006,20),holeMat);m.position.set(x,H-a/2,sz*(b/2+.001));if(sz<0)m.rotation.y=Math.PI;g.add(m)}tag(V(0,H-a-.1,b/2),'3 furos: a '+fcm(v.fu)+' das pontas e no meio')}
   dim(V(a/2,0,b/2),V(a/2,H,b/2),V(tr/2-a/2+.15,0,0),'altura '+fm(H));dim(V(-tr/2,H,b/2),V(tr/2,H,b/2),V(0,.12,0),'cabeça '+fcm(tr));
  }else{const{H}=v,d=(v.ch||0)/Math.SQRT2;tk=Math.max(.03,H*.012);
   const ring=(wA,wB,h,y)=>{const P=[[-wA/2,h/2],[wA/2,h/2],[wB/2,-h/2],[-wB/2,-h/2]],o=[];for(let i=0;i<4;i++){const p=P[i];for(const q of[P[(i+3)%4],P[(i+1)%4]]){const dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz);o.push(V(p[0]+dx/l*d,y,p[1]+dz/l*d))}}return o};
   const R0=ring(v.Ab,v.Bb,v.hb,0),R1=ring(v.At,v.Bt,v.ht,H),n=R0.length,pts=[];
   for(let i=0;i<n;i++){const j=(i+1)%n;pts.push(R0[i],R0[j],R1[j],R0[i],R1[j],R1[i])}
   for(let i=1;i<n-1;i++){pts.push(R0[0],R0[i+1],R0[i],R1[0],R1[i],R1[i+1])}
   const geo=new T.BufferGeometry().setFromPoints(pts);geo.setAttribute('uv',new T.Float32BufferAttribute(pts.flatMap(p=>[(p.x+p.z)*3,p.y*3]),2));geo.computeVertexNormals();add(geo,o.ferro&&v.fp?matTD:matD);
   /* viga do poste de luz: 4 ferros com o estribo a v.cob (2 cm) para dentro de cada face, afinando junto com o poste até a ponta.
      K(y,c) dá os 4 cantos a "c" para dentro das faces na altura y (face A em z>0, face B em z<0, lados inclinados) */
   if(o.ferro&&v.fp){const fr=(v.fd||.005)/2,
     K=(y,c)=>{const t=y/H,wA=v.Ab+(v.At-v.Ab)*t,wB=v.Bb+(v.Bt-v.Bb)*t,h=v.hb+(v.ht-v.hb)*t,k=Math.hypot(h,(wA-wB)/2)/h,z=h/2-c,hw=zz=>wB/2+(wA-wB)/2*(zz+h/2)/h-c*k;return[V(-hw(-z),y,-z),V(hw(-z),y,-z),V(hw(z),y,z),V(-hw(z),y,z)]},
     ob=v.cob+2*.0021+fr,B0=K(.04,ob),B1=K(H-.04,ob);
    for(let i=0;i<4;i++)rod(B0[i],B1[i],fr);
    TG.push({p:K(H*.55,ob)[2],text:'viga: 4 ferros de '+fdT(v)+', '+fcm(v.cob)+' para dentro'});
    if(v.est){const y0=estribos(H,v.est,(y,er)=>K(y,v.cob+er));TG.push({p:K(y0+v.est,v.cob)[2],text:'estribo a cada '+fcm(v.est)})}}
   const fs=(a,b,h)=>n1(R(a))+'/'+n1(R(b))+' × '+n1(R(h))+' cm';
   dim(V(v.Ab/2,0,v.hb/2),V(v.At/2,H,v.ht/2),V(Math.max(.2,H*.06),0,0),'comprimento '+fm(H));tag(V(0,H+.22,0),'topo '+fs(v.At,v.Bt,v.ht));tag(V(v.Ab/2+.55,.45,0),'base '+fs(v.Ab,v.Bb,v.hb));}
  if(o.ferro&&v.qf){const[fw,fl]=v.qf,fy=(v.t=='bloco'?v.h-v.di/2:(v.fb||v.e))/2,fr=.0025;
   const bar=(len,ax,x,z)=>{const c=new T.Mesh(new T.CylinderGeometry(fr,fr,len,10),ferroMat);if(ax=='z')c.rotation.x=Math.PI/2;else c.rotation.z=Math.PI/2;c.position.set(x,fy,z);c.castShadow=true;g.add(c)};
   bar(fl+2*fr,'z',-fw/2,0);bar(fl+2*fr,'z',fw/2,0);bar(fw,'x',0,-fl/2);bar(fw,'x',0,fl/2);
   TG.push({p:V(fw/2,fy,fl/2),text:'ferro 5 mm · '+n1(R(fw))+' × '+n1(R(fl))+' cm'})}
  const DG=new T.Group();g.add(DG);if(o.dims&&P.length){const dr=tk*.3,up=V(0,1,0);for(let i=0;i<P.length;i+=2){const p=P[i],q=P[i+1],d=q.clone().sub(p),l=d.length();if(l<1e-6)continue;const c=new T.Mesh(new T.CylinderGeometry(dr,dr,l,6),dimM);c.position.copy(p).add(q).multiplyScalar(.5);c.quaternion.setFromUnitVectors(up,d.normalize());DG.add(c)}}
  let G=g;if(o.lie){g.rotation.x=-Math.PI/2;g.updateMatrixWorld(true);const bb=new T.Box3().setFromObject(g);g.position.y=-bb.min.y;G=new T.Group();G.add(g)}
  if(o.person){G.updateMatrixWorld(true);const bb=new T.Box3().setFromObject(G),p=person();p.position.set(bb.min.x-.6,0,o.lie?(bb.min.z+bb.max.z)/2:-.2);G.add(p)}
  return{g:G,tg:g,dg:DG,TG:o.dims?TG:[]};
 }

 function lights(sc){sc.add(new T.HemisphereLight(0xffffff,0x8d8a80,.8));const d=new T.DirectionalLight(0xffffff,.9);d.castShadow=true;d.shadow.mapSize.set(2048,2048);d.shadow.bias=-.0004;d.shadow.normalBias=.01;sc.add(d,d.target);
  const gr=new T.Mesh(new T.PlaneGeometry(400,400),new T.ShadowMaterial({opacity:.22}));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;sc.add(gr);return d}
 const DIR=V(.85,.42,1.3).normalize();
 function fit(cam,piv,inner,light,zoom,dir){
  const ry=piv.rotation.y;piv.rotation.y=0;inner.position.set(0,0,0);piv.updateMatrixWorld(true);
  const box=new T.Box3().setFromObject(inner),c=box.getCenter(V(0,0,0)),r=box.getBoundingSphere(new T.Sphere()).radius;
  inner.position.set(-c.x,0,-c.z);piv.rotation.y=ry;
  const hv=cam.fov*Math.PI/360,hh=Math.atan(Math.tan(hv)*cam.aspect),d=r/Math.sin(Math.min(hv,hh))*zoom;
  cam.position.copy(dir||DIR).multiplyScalar(d).add(V(0,c.y,0));cam.near=d/100;cam.far=d*10;cam.updateProjectionMatrix();cam.lookAt(0,c.y,0);
  light.position.set(r*1.4,c.y+r*3,r*1.9);const s=light.shadow.camera;s.left=s.bottom=-r*1.6;s.right=s.top=r*1.6;s.near=.05;s.far=r*8+c.y*2;s.updateProjectionMatrix();
 }
 const dispose=g=>g.traverse(o=>{if(o.geometry)o.geometry.dispose()});
 return{make,lights,fit,dispose,V};
}
window.PECAS={F,info,secSVG,luzN,fm,fcm,nm,n1,R,kit};
})();
