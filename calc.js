/* Concretos Royer: calculadora de quantidade (cerca e trechos de tubo e calha), com desenho que acompanha a conta. */
(function(){
const {F,info,fm,n1,nm}=PECAS;
const {$,$$,esc,clampQ,add,fill,kgf,item,toast,go}=Q;
const fam=id=>F.find(f=>f.id===id);
const P11=fam('p11'); /* poste dos cantos e portões: 11×14, na altura escolhida na barra */
const ENT=.3; /* parte de cada poste que fica enterrada, em metros (só no desenho) */
/* poste de linha: cerca, 10×10 ou curvado, na altura escolhida na barra (faixa "aj" de cada um em pecas.js) */
const alt={};['cerca','p10','curvado'].forEach(id=>{const f=fam(id);alt[id]=f.v[f.th||0].H});
let altC=P11.v[0].H;
const tipo=()=>fam($$('input[name=ct]').find(r=>r.checked).value);
const sob=(f,H)=>({...f.v[0],n:f.pre+nm(H),k:fm(H),H});
function poste(){const f=tipo();return{curvo:f.id==='curvado',v:sob(f,alt[f.id])}}
const canto=()=>({...sob(P11,altC),k:'11×14 · '+fm(altC)});
function faixa(el,tk,a,b,v){ /* limites da barra e as marcas embaixo dela (a do meio só quando cai num passo de 10 cm) */
 el.min=a;el.max=b;el.value=v;
 const m=(a+b)/2,meio=Math.abs(m*10-Math.round(m*10))<1e-9;
 tk.innerHTML=(meio?[a,m,b]:[a,b]).map(x=>`<span>${fm(x)}</span>`).join('');
}
function setTipo(){
 const f=tipo();faixa($('#cph'),$('#cpht'),f.aj[0],f.aj[1],alt[f.id]);
 $('#cphl').textContent=f.id==='curvado'?'Altura do poste (por dentro)':'Altura do poste';
}
const MAXL=10000;
let LEN=100; /* comprimento da cerca digitado, em metros */
const LINE=[];
F.forEach(f=>{if(f.cat!=='Postes')f.v.forEach(v=>LINE.push({v,f}))});
$('#lp').innerHTML=LINE.map((p,i)=>`<option value="${i}"${p.v.n==='Tubo de 40'?' selected':''}>${esc(p.v.n)} · ${fm(p.v.L)}</option>`).join('');

const fig=$('#cfig'),svg=$('#csvg'),res=$('#cres');
const int=n=>Math.round(n).toLocaleString('pt-BR');
let mode='cerca';

function cercaCalc(){
 const L=LEN,s=+$('#cs').value;
 const pos=Math.ceil(L/s-1e-9)+1,p=poste(),cv=canto();
 const cantos=Math.min(pos,Math.max(0,Math.round(+$('#cc').value)||0)),linha=pos-cantos;
 return{L,s,pos,p,cv,cantos,linha,kg:linha*info(p.v).kgN+cantos*info(cv).kgN};
}
function linhaCalc(){
 const L=+$('#ll').value,p=LINE[+$('#lp').value],n=Math.ceil(L/p.v.L-1e-9);
 return{L,p,n,kg:n*info(p.v).kgN};
}

/* desenho: vista de lado, comprimento comprimido e alturas em escala com uma pessoa de 1,70 m */
const cota=(x1,x2,y,t)=>{const w=t.length*7.4+14,m=(x1+x2)/2;return`<g><line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#c0281f" stroke-width="2"/><line x1="${x1}" y1="${y-6}" x2="${x1}" y2="${y+6}" stroke="#c0281f" stroke-width="2"/><line x1="${x2}" y1="${y-6}" x2="${x2}" y2="${y+6}" stroke="#c0281f" stroke-width="2"/><rect x="${m-w/2}" y="${y-11}" width="${w}" height="22" rx="5" fill="#d8392f"/><text x="${m}" y="${y+4.5}" text-anchor="middle" style="fill:#fff;stroke:none;font-weight:700">${t}</text></g>`};
const man=(x,G,s)=>{const u=s*.17;return`<g fill="currentColor" opacity=".45"><circle cx="${x}" cy="${G-u*9.3}" r="${u*.7}"/><rect x="${x-u*1.1}" y="${G-u*8.4}" width="${u*2.2}" height="${u*3.7}" rx="${u*.6}"/><rect x="${x-u}" y="${G-u*5}" width="${u*.85}" height="${u*5}" rx="${u*.3}"/><rect x="${x+u*.15}" y="${G-u*5}" width="${u*.85}" height="${u*5}" rx="${u*.3}"/></g><text x="${x}" y="${G-s*1.7-10}" text-anchor="middle">1,70 m</text>`};
function slots(n,max){ /* posições desenhadas: todas, ou as primeiras e as últimas com uma quebra no meio */
 if(n<=max)return{idx:[...Array(n).keys()],gap:-1,k:n};
 const h=Math.floor((max-1)/2);return{idx:[...Array(h).keys(),...Array.from({length:h},(_,i)=>n-h+i)],gap:h,k:2*h+1};
}
function draw(){
 const W=fig.clientWidth,H=fig.clientHeight;if(!W||!H)return;
 const narrow=W<560;fig.classList.toggle('narrow',narrow);
 const fr=fig.getBoundingClientRect(),rr=res.getBoundingClientRect(),top=rr.bottom-fr.top+52;
 const G=H-(mode==='cerca'?68:58),avail=Math.max(90,G-top),x0=64,x1=W-28;
 let o=`<rect x="0" y="${G}" width="${W}" height="${H-G}" fill="var(--soil)"/><rect x="0" y="${G}" width="${W}" height="5" fill="var(--soil2)"/>`;
 if(mode==='cerca'){
  /* alturas fora da terra (o poste curvado sobe reto e depois inclina a 45°), com uns 30 cm enterrados */
  const r=cercaCalc(),v=r.p.v,tip=r.p.curvo?(v.pi+v.po)/2:0,reto=v.H-tip-ENT,topo=reto+tip*Math.SQRT1_2,topoC=r.cv.H-ENT;
  const s=Math.min(avail/Math.max(topo,r.cantos?topoC:0,1.9)*.92,90),pw=Math.max(7,.12*s),d=ENT*s;
  const max=Math.max(5,Math.min(13,Math.floor((x1-x0)/34))),sl=slots(r.pos,max),dx=(x1-x0)/Math.max(1,sl.k-1);
  const xs=[];let k=0;sl.idx.forEach((pi,j)=>{if(j===sl.gap)k++;xs.push([pi,x0+k*dx]);k++});
  const cset=new Set();for(let c=0;c<r.cantos;c++)cset.add(c===0?0:c===1?r.pos-1:Math.round(c*(r.pos-1)/(r.cantos)));
  const hpx=topo*s,mpx=Math.max(topo,r.cantos?topoC:0)*s,wy=[.3,.5,.7,.88].map(f=>G-Math.min(reto,r.cantos?topoC:reto)*s*f);
  const seg=(a,b)=>wy.map(y=>`<line x1="${a}" y1="${y}" x2="${b}" y2="${y}" stroke="currentColor" stroke-opacity=".45" stroke-width="1.4"/>`).join('');
  if(sl.gap<0)o+=seg(xs[0][1],xs[xs.length-1][1]);
  else{const a=xs[sl.gap-1][1],b=xs[sl.gap][1],m=(a+b)/2;o+=seg(xs[0][1],m-14)+seg(m+14,xs[xs.length-1][1]);
   o+=`<text x="${m}" y="${G-hpx-14}" text-anchor="middle">+${int(r.pos-2*sl.gap)}</text><path d="M${m-12} ${G-hpx*.5+6}l8-12M${m+4} ${G-hpx*.5+6}l8-12" stroke="currentColor" stroke-width="2"/>`}
  o+=`<defs><clipPath id="cfora"><rect x="0" y="0" width="${W}" height="${G}"/></clipPath></defs>`;
  xs.forEach(([pi,x])=>{
   const c=cset.has(pi),w=c?pw*1.35:pw,cor=c?'#8d877c':'#cfc9bd';
   o+=`<rect x="${x-w/2}" y="${G}" width="${w}" height="${d}" fill="${cor}" fill-opacity=".3" stroke="#6f6a61" stroke-dasharray="3 3"/>`; /* parte enterrada */
   if(c||!r.p.curvo){
    const h=(c?topoC:topo)*s;
    o+=`<rect x="${x-w/2}" y="${G-h}" width="${w}" height="${h+8}" rx="${Math.min(w/2,4)}" fill="${cor}" stroke="#6f6a61" stroke-width="1" clip-path="url(#cfora)"/>`;
    if(c)o+=`<rect x="${x-w/2}" y="${G-h-6}" width="${w}" height="6" rx="2" fill="#d8392f"/>`;
   }else{ /* poste curvado: parte reta e a ponta inclinada a 45°, numa peça só */
    const a=tip*s*Math.SQRT1_2,p=`M${x} ${G+8}V${G-reto*s}l${a} ${-a}`;
    o+=`<g clip-path="url(#cfora)" fill="none" stroke-linecap="round" stroke-linejoin="miter"><path d="${p}" stroke="#6f6a61" stroke-width="${w+2}"/><path d="${p}" stroke="${cor}" stroke-width="${w}"/></g>`;
   }
  });
  const xl=xs[0][1]-(cset.has(xs[0][0])?pw*1.35:pw)/2-7; /* medida da parte enterrada, ao lado do primeiro poste */
  o+=`<path d="M${xl} ${G}V${G+d}M${xl-4} ${G}h8M${xl-4} ${G+d}h8" stroke="currentColor" stroke-opacity=".7" stroke-width="1.4"/><text x="${xl-7}" y="${G+d/2+4.5}" text-anchor="end" style="font-size:12px">${Math.round(ENT*100)} cm</text>`;
  if(xs.length>1)o+=cota(xs[0][1],xs[1][1],G-mpx-30,n1(r.s)+' m');
  o+=cota(xs[0][1],xs[xs.length-1][1],G+44,int(r.L)+' m');
  o+=man(x0-30,G,s);
  res.innerHTML=`<div><span>Você vai precisar de</span><b class="big">${int(r.pos)} postes</b></div>
   <div><span>De linha</span><b class="mid">${int(r.linha)}</b></div>
   <div><span>Cantos e portões</span><b class="mid">${int(r.cantos)}</b></div>
   <div><span>Peso aproximado</span><b class="mid">${kgf(r.kg)}</b></div>`;
  $('#cadd').textContent=`Adicionar ${int(r.pos)} postes à lista`;
 }else{
  const r=linhaCalc(),v=r.p.v,x=info(v);
  const D=v.t=='tubo'||v.t=='meia'?v.di+2*v.e:v.h,s=Math.min(avail/1.9*.92,90),dh=Math.max(10,D*s);
  const max=Math.max(4,Math.min(12,Math.floor((x1-x0)/48))),sl=slots(r.n,max),dx=(x1-x0)/sl.k;
  let k=0;sl.idx.forEach((pi,j)=>{if(j===sl.gap){const m=x0+k*dx+dx/2;o+=`<text x="${m}" y="${G-dh-14}" text-anchor="middle">+${int(r.n-2*sl.gap)}</text><path d="M${m-12} ${G-dh/2+6}l8-12M${m+4} ${G-dh/2+6}l8-12" stroke="currentColor" stroke-width="2"/>`;k++}
   const xa=x0+k*dx+1.5,w=dx-3;
   o+=v.t=='meia'?`<path d="M${xa} ${G-dh/2}h${w}v${dh/2}h${-w}z" fill="#cfc9bd" stroke="#6f6a61"/>`
    :`<rect x="${xa}" y="${G-dh}" width="${w}" height="${dh}" rx="${v.t=='tubo'?Math.min(6,dh/4):2}" fill="#cfc9bd" stroke="#6f6a61"/>`;
   if(v.furos)for(let f=1;f<4;f++)o+=`<circle cx="${xa+w*f/4}" cy="${G-dh*.55}" r="2" fill="#4f4b44"/>`;
   if(v.qf)o+=`<line x1="${xa+4}" y1="${G-dh*.35}" x2="${xa+w-4}" y2="${G-dh*.35}" stroke="#8a4a26" stroke-width="1.6" stroke-dasharray="4 3"/>`;
   k++});
  o+=cota(x0,x1,G+30,int(r.L)+' m');
  o+=man(x0-30,G,s);
  res.innerHTML=`<div><span>Você vai precisar de</span><b class="big">${int(r.n)} peças</b></div>
   <div><span>Peça</span><b class="mid">${esc(v.n.replace(/ 0,50m com ferro$/,' com ferro'))}</b></div>
   <div><span>Cobre</span><b class="mid">${n1(Math.round(r.n*v.L*100)/100).replace('.',',')} m</b></div>
   <div><span>Peso aproximado</span><b class="mid">${kgf(r.kg)}</b></div>`;
  $('#ladd').textContent=`Adicionar ${int(r.n)} peças à lista`;
 }
 svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML=o;
}
function out(){
 $('#cso').textContent=(+$('#cs').value).toFixed(1).replace('.',',')+' m';
 $('#cpho').textContent=fm(+$('#cph').value);$('#ccho').textContent=fm(+$('#cch').value);
 $('#llo').textContent=int(+$('#ll').value)+' m';
 $('#cch').disabled=!(Math.round(+$('#cc').value)>0); /* sem cantos, a altura do poste de canto não conta */
 ['#cs','#cph','#cch','#ll'].forEach(s=>fill($(s)));draw();
}
function setMode(m,focus){
 mode=m;
 $$('#ctabs [role=tab]').forEach(b=>{const on=b.dataset.p===m;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;if(on&&focus)b.focus()});
 $('#p-cerca').hidden=m!=='cerca';$('#p-linha').hidden=m!=='linha';
 out();
}
$('#ctabs').addEventListener('click',e=>{const b=e.target.closest('[role=tab]');if(b)setMode(b.dataset.p)});
$('#ctabs').addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight')setMode(mode==='cerca'?'linha':'cerca',true)});
$('.ctl').addEventListener('input',e=>{
 const t=e.target;
 if(t.name==='ct')setTipo();
 else if(t.id==='cph')alt[tipo().id]=+t.value;
 else if(t.id==='cch')altC=+t.value;
 else if(t.id==='cl'){const v=Math.round(+t.value);if(!(v>=1&&v<=MAXL))return;LEN=v} /* enquanto digita, só conta valor válido */
 out();
});
$('.ctl').addEventListener('change',e=>{
 const t=e.target;
 if(t.id==='cc'){t.value=Math.min(50,Math.max(0,Math.round(+t.value)||0));out()}
 if(t.id==='cl'){const v=Math.round(+t.value);if(v>=1)LEN=Math.min(MAXL,v);t.value=LEN;out()}
});
$('#cl').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.target.blur()}});
$('#p-cerca .qty').addEventListener('click',e=>{const d=e.target.closest('[data-d]');if(!d)return;const c=$('#cc');c.value=Math.min(50,Math.max(0,(+c.value||0)+ +d.dataset.d));out()});
$('#cadd').addEventListener('click',()=>{
 const r=cercaCalc();
 if(r.linha)add(item(r.p.v,r.linha));
 if(r.cantos)add(item(r.cv,r.cantos));
 toast(`${int(r.pos)} postes na lista`,'Ver lista',()=>go('orcamento'));
});
$('#ladd').addEventListener('click',()=>{const r=linhaCalc();add(item(r.p.v,r.n))});
new ResizeObserver(draw).observe(fig);
faixa($('#cch'),$('#ccht'),P11.aj[0],P11.aj[1],altC);
setTipo();
out();
})();
