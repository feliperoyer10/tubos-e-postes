/* Concretos Royer: catálogo, visor 3D com ficha técnica e tabela de medidas.
   Usa os produtos de pecas.js e a lista de orçamento de app.js. */
(function(){
const {F,info,secSVG,fm,nm,n1}=PECAS;
const {$,$$,esc,clampQ,add,go,fill,WA}=Q;

let fi=0,vi=0;
const h0=location.hash.slice(1),hi=F.findIndex(f=>f.id==h0);if(hi>=0)fi=hi;
vi=F[fi].th||0;

/* item da lista: nome da peça, medidas resumidas e peso de uma unidade */
const item=(v,q)=>{const x=info(v);return{name:v.n,v:x.sum,q,kg:x.kgN}};
const codeOf=f=>{
 if(f.aj)return n1(f.aj[0])+' a '+n1(f.aj[1])+' m';
 const d=f.v.filter(v=>v.t=='tubo'||v.t=='meia').map(v=>Math.round(v.di*100));
 if(d.length&&d.length==f.v.length){const a=Math.min(...d),b=Math.max(...d);return'Ø '+a+(b>a?' a '+b:'')}
 return fm(f.v[0].L);
};
const CUBE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/></svg>';
const QTY=n=>`<div class="qty"><button type="button" data-d="-1" aria-label="Menos uma unidade">−</button><input type="number" min="1" max="999" value="1" inputmode="numeric" aria-label="Quantidade: ${esc(n)}"><button type="button" data-d="1" aria-label="Mais uma unidade">+</button></div>`;
/* barra de comprimento das peças sob medida (f.aj): a mesma no cartão e no visor 3D */
const lenHTML=(f,H,id)=>`<div class="len"><label for="${id}">Comprimento${f.id=='curvado'?' (medido por dentro)':''}: <b>${fm(H)}</b></label><input id="${id}" type="range" min="${f.aj[0]}" max="${f.aj[1]}" step="0.1" value="${H}"><small>Arraste para escolher, de ${fm(f.aj[0])} até ${fm(f.aj[1])}</small></div>`;
const lenOf=r=>Math.round(+r.value*100)/100;
/* a peça num comprimento escolhido: as medidas da primeira, com outro comprimento */
const atLen=(f,H)=>({...f.v[0],n:f.pre+nm(H),k:fm(H),H});

/* ---------- catálogo ---------- */
function card(f,i){
 const d=f.th||0,v=f.v[d],x=info(v);
 /* postes (comprimento sob medida, f.aj) têm a barra de comprimento;
    tubos e calhas com mais de uma medida têm a lista para escolher */
 const pick=f.aj?lenHTML(f,v.H,'len-'+f.id)
  :f.v.length>1?`<label class="f"><span>Medida</span><select data-v>${f.v.map((y,j)=>`<option value="${j}"${j==d?' selected':''}>${esc(y.k)}</option>`).join('')}</select></label>`
  :`<p class="one">${esc(v.k)}</p>`;
 return`<article class="card" data-f="${i}" data-cat="${f.cat}">
  <button class="th ok" type="button" data-open="${f.id}" aria-label="Ver ${esc(f.nome)} em 3D"><img src="thumbs/${f.id}.webp" width="800" height="600" alt="" loading="lazy" decoding="async"><span class="code">${esc(codeOf(f))}</span><span class="v3d">${CUBE}Ver em 3D</span></button>
  <div class="bd"><div><p class="cat">${f.cat}</p><h3>${esc(f.nome)}</h3></div>
   <p class="use">${esc(f.uso)}</p>${pick}
   <p class="sum">${esc(x.sum)} · ${x.kg}</p>
   <div class="buy">${QTY(f.nome)}<button class="btn btn-g btn-sm" type="button" data-add>Adicionar</button></div>
  </div></article>`;
}
$('#grid').innerHTML=F.map(card).join('');
$$('#grid .len input').forEach(fill);
/* as fotos dos cartões ficam em thumbs/<id>.webp, renderizadas a partir dos mesmos modelos 3D;
   ao criar ou mudar o modelo de uma peça, gere a foto dela de novo. Sem a foto, fica só o fundo do cartão. */
$('#grid').addEventListener('error',e=>{if(e.target.tagName==='IMG')e.target.remove()},true);
let catF='';
function filt(c,focus){
 catF=c;
 $$('#tabs [role=tab]').forEach(b=>{const on=b.dataset.cat===c;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;if(on&&focus)b.focus()});
 $('#grid').setAttribute('aria-labelledby','t-'+(c||'todos'));
 $$('#grid .card').forEach(el=>el.classList.toggle('hide',!!c&&el.dataset.cat!==c));
}
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('[role=tab]');if(b)filt(b.dataset.cat)});
$('#tabs').addEventListener('keydown',e=>{
 if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
 const t=$$('#tabs [role=tab]'),i=t.findIndex(b=>b.dataset.cat===catF);
 filt(t[(i+(e.key==='ArrowRight'?1:t.length-1))%t.length].dataset.cat,true);
});
$('#grid').addEventListener('click',e=>{
 const c=e.target.closest('.card');if(!c)return;
 const q=$('.qty input',c),d=e.target.closest('[data-d]');
 if(d){q.value=clampQ(+q.value + +d.dataset.d);return}
 if(!e.target.closest('[data-add]'))return;
 const f=F[+c.dataset.f],s=$('select',c),r=$('.len input',c);
 add(item(r?atLen(f,lenOf(r)):f.v[s?+s.value:(f.th||0)],clampQ(+q.value)));
 c.classList.remove('added');void c.offsetWidth;c.classList.add('added');
 q.value=1;
});
$('#grid').addEventListener('change',e=>{
 if(e.target.matches('.qty input'))e.target.value=clampQ(+e.target.value);
 if(e.target.matches('select[data-v]')){const c=e.target.closest('.card'),x=info(F[+c.dataset.f].v[+e.target.value]);$('.sum',c).textContent=x.sum+' · '+x.kg}
});
$('#grid').addEventListener('input',e=>{
 if(!e.target.matches('.len input'))return;
 const c=e.target.closest('.card'),H=lenOf(e.target),x=info(atLen(F[+c.dataset.f],H));
 fill(e.target);$('.len b',c).textContent=fm(H);$('.sum',c).textContent=x.sum+' · '+x.kg;
});

/* ---------- tabela de medidas ---------- */
$('#tb').innerHTML=F.flatMap((f,i)=>f.v.map((v,j)=>{const x=info(v);return`<tr tabindex="0" data-f="${i}" data-v="${j}"><td>${esc(v.n)}</td><td>${f.cat}</td><td>${x.sum}</td><td class="num">${x.kg}</td><td class="pa"><button class="plus" type="button" aria-label="Adicionar ${esc(v.n)} ao orçamento">+</button></td></tr>`})).join('');
const rowGo=e=>{
 const r=e.target.closest('tr[data-f]');if(!r)return;
 const f=+r.dataset.f,v=+r.dataset.v;
 if(e.target.closest('.plus')){add(item(F[f].v[v],1));return}
 select(f,v);goV();
};
{/* a tabela começa recolhida (5 linhas) e o botão abre o resto */
 const tbl=$('#tb').closest('table'),n=$$('#tb tr').length,more=`Ver todas as ${n} medidas`;
 tbl.classList.add('short');
 tbl.closest('.scroll').insertAdjacentHTML('afterend',`<button class="btn btn-o more" type="button" aria-expanded="false" aria-controls="tb">${more}</button>`);
 const b=$('#medidas .more');
 b.addEventListener('click',()=>{const open=tbl.classList.toggle('short')===false;b.setAttribute('aria-expanded',open);b.textContent=open?'Mostrar menos':more;if(!open)go('medidas')});
}
$('#tb').addEventListener('click',rowGo);
$('#tb').addEventListener('keydown',e=>{if(e.target.closest('.plus'))return;if(e.key=='Enter'||e.key==' '){e.preventDefault();rowGo(e)}});

/* ---------- visor: ficha técnica ---------- */
$('#psel').innerHTML=['Tubos','Calhas','Postes'].map(c=>`<optgroup label="${c}">${F.map((f,i)=>f.cat===c?`<option value="${i}">${esc(f.nome)}</option>`:'').join('')}</optgroup>`).join('');
const getV=()=>{const f=F[fi];return f.aj&&f.hc!=null?atLen(f,f.hc):f.v[vi]};
const specs=x=>{$('#specs').innerHTML=x.rows.map(([k,val])=>`<tr><th>${k}</th><td>${val}</td></tr>`).join('')};
const ask=v=>{$('#vask').href=`https://wa.me/${WA}?text=${encodeURIComponent('Olá! Vim pelo site e quero saber mais sobre: '+v.n+' ('+info(v).sum+').')}`};
$('#chips').addEventListener('input',e=>{
 if(e.target.type!='range')return;
 const f=F[fi];f.hc=Math.round(+e.target.value*100)/100;fill(e.target);
 const v=getV();$('#pname').textContent=v.n;specs(info(v));ask(v);
 e.target.parentNode.querySelector('b').textContent=fm(v.H);
 if(GL)GL.load();
});
$('#chips').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b)select(fi,+b.dataset.i)});
let showSec=false;
$('#bSec').addEventListener('click',()=>{showSec=!showSec;$('#bSec').setAttribute('aria-pressed',showSec);$('#sec').hidden=!showSec||!$('#sec').innerHTML});
let GL=null;
function panel(){
 const f=F[fi],v=getV(),x=info(v);
 $('#psel').value=fi;
 $('#pcat').textContent=f.cat;$('#pname').textContent=v.n;$('#puso').textContent=f.uso;
 $('#chips').innerHTML=f.aj?lenHTML(f,v.H,'vlen'):f.v.length>1?f.v.map((y,i)=>`<button class="chip" type="button" aria-pressed="${i==vi}" data-i="${i}">${esc(y.k)}</button>`).join(''):'';
 const r=$('#chips input[type=range]');if(r)fill(r);
 specs(x);ask(v);
 {const sv=secSVG(v),el=$('#sec');$('#bSec').hidden=!sv;el.hidden=!sv||!showSec;el.innerHTML=sv}
}
function select(f,v,H){
 fi=f;vi=v||0;if(F[f].aj)F[f].hc=H!=null?H:F[f].v[vi].H;
 panel();if(GL)GL.load();
 try{history.replaceState(null,'','#'+F[fi].id)}catch(e){}
}
$('#psel').addEventListener('change',e=>{const i=+e.target.value;select(i,F[i].th||0)});
$('#prev').addEventListener('click',()=>{const i=(fi+F.length-1)%F.length;select(i,F[i].th||0)});
$('#next').addEventListener('click',()=>{const i=(fi+1)%F.length;select(i,F[i].th||0)});
$('.info .qty').addEventListener('click',e=>{const d=e.target.closest('[data-d]');if(d){const q=$('#vq');q.value=clampQ(+q.value + +d.dataset.d)}});
$('#vq').addEventListener('change',e=>{e.target.value=clampQ(+e.target.value)});
$('#vadd').addEventListener('click',()=>{add(item(getV(),clampQ(+$('#vq').value)));$('#vq').value=1});

/* atalhos: [data-open] abre a peça no visor; a[data-cat] filtra o catálogo */
const goV=()=>$('.viewer').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
function open(id,v,H){
 const i=F.findIndex(f=>f.id===id);if(i<0)return;
 select(i,v!=null?v:(F[i].th||0),H);goV();
}
document.addEventListener('click',e=>{
 const o=e.target.closest('[data-open]');
 if(o){e.preventDefault();const c=o.closest('.card'),s=c&&$('select',c),r=c&&$('.len input',c);open(o.dataset.open,s?+s.value:null,r?lenOf(r):null);return}
 const k=e.target.closest('a[data-cat]');
 if(k){e.preventDefault();filt(k.dataset.cat);go('produtos')}
});
Q.open=open;Q.item=item;

/* ---------- visor: cena 3D ---------- */
function initGL(){
 const T=THREE,K=PECAS.kit(),{make,lights,fit,dispose,V}=K;
 const stage=$('#stage'),cv=$('#vcv'),tags=$('#vtags');
 const ren=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
 ren.setPixelRatio(Math.min(devicePixelRatio||1,2));ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.outputEncoding=T.sRGBEncoding;
 let raf=0,vis=true;
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.01,100),sun=lights(scene),piv=new T.Group();scene.add(piv);piv.rotation.y=-.45;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let cur=null,spin=!reduce,showP=false,zoom=1.08,drag=false,px=0,py=0,elev=Math.atan2(.42,Math.hypot(.85,1.3)),last=performance.now();
 const AZ=Math.atan2(.85,1.3),eDir=()=>V(Math.cos(elev)*Math.sin(AZ),Math.sin(elev),Math.cos(elev)*Math.cos(AZ));
 const tilt=dv=>{const ne=Math.min(1.45,Math.max(.02,elev+dv));if(ne!=elev){elev=ne;if(cur)fit(cam,piv,cur.g,sun,zoom,eDir())}};
 const setSpin=s=>{spin=s;$('#bSpin').setAttribute('aria-pressed',s)};setSpin(spin);
 const setP=s=>{showP=s;$('#bPerson').setAttribute('aria-pressed',s)};setP(showP);
 let showF=false;const bF=$('#bFerro');bF.addEventListener('click',()=>{showF=!showF;bF.setAttribute('aria-pressed',showF);load()});
 /* um botão só: "Deitar" nos postes e "Em pé" nos tubos e drenos */
 let showL=false,showU=false;const bL=$('#bLie');bL.addEventListener('click',()=>{if(getV().t=='tubo'){showU=!showU;if(showU&&elev<.55)elev=.55}else showL=!showL;load()});
 let showD=true;const bD=$('#bDim');bD.addEventListener('click',()=>{showD=!showD;bD.setAttribute('aria-pressed',showD);tags.classList.toggle('nodim',!showD);if(cur)cur.dg.visible=showD});
 let showT=false;const bT=$('#bTxt');tags.classList.add('nofe');bT.addEventListener('click',()=>{showT=!showT;bT.setAttribute('aria-pressed',showT);tags.classList.toggle('nofe',!showT)});
 function load(){
  if(cur){piv.remove(cur.g);dispose(cur.g)}
  const vv=getV(),isP=F[fi].cat=='Postes',isT=vv.t=='tubo',rot=isP?showL:isT&&showU;bF.hidden=!(vv.qf||vv.fp);
  bL.hidden=!(isP||isT);bL.textContent=isT?'Em pé':'Deitar';bL.setAttribute('aria-pressed',rot);
  bT.hidden=!(showF&&(vv.qf||vv.fp));cur=make(vv,{dims:true,person:showP,ferro:showF&&!!(vv.qf||vv.fp),lie:rot});cur.dg.visible=showD;piv.add(cur.g);fit(cam,piv,cur.g,sun,zoom,eDir());
  tags.innerHTML='';cur.els=cur.TG.map(t=>{const e=document.createElement('span');e.className='vt'+(t.soft?' soft':'')+(/ferro|estribo|da base/.test(t.text)?' fe':'');e.textContent=t.text;tags.appendChild(e);return e});
 }
 const ro=new ResizeObserver(()=>{const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;ren.setSize(w,h,false);cam.aspect=w/h;if(cur)fit(cam,piv,cur.g,sun,zoom,eDir())});ro.observe(stage);
 const tv=V(0,0,0);
 /* etiquetas das medidas: ficam dentro do visor e não se encostam; a que está mais abaixo desce até desencostar,
    deslizando aos poucos (_d) para não pular enquanto a peça gira */
 function place(dt){
  const w=stage.clientWidth,h=stage.clientHeight,M=4,G=3;
  const P=cur.TG.map((g,i)=>{const e=cur.els[i],ew=e.offsetWidth,eh=e.offsetHeight;tv.copy(g.p).applyMatrix4(cur.tg.matrixWorld).project(cam);
   let x=(tv.x+1)/2*w;if(ew)x=Math.min(w-ew/2-M,Math.max(ew/2+M,x));return{e,ew,eh,x,y:(1-tv.y)/2*h}});
  const S=P.filter(p=>p.ew).sort((a,b)=>a.y-b.y);
  S.forEach((p,i)=>{p.ty=p.y;for(let k=0,moved=1;moved&&k<S.length;k++){moved=0;
   for(let j=0;j<i;j++){const q=S[j];if(Math.abs(p.x-q.x)<(p.ew+q.ew)/2+G&&Math.abs(p.ty-q.ty)<(p.eh+q.eh)/2+G){p.ty=q.ty+(p.eh+q.eh)/2+G;moved=1}}}});
  P.forEach(p=>{let y=p.y;if(p.ew){const e=p.e;e._d=(e._d||0)+((p.ty-p.y)-(e._d||0))*Math.min(1,dt*10);y=Math.min(h-p.eh/2-M,Math.max(p.eh/2+M,p.y+e._d))}
   p.e.style.transform=`translate(${p.x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`});
 }
 function tick(t){const dt=Math.min(.05,(t-last)/1000);last=t;if(spin&&!drag)piv.rotation.y+=dt*.3;
  ren.render(scene,cam);
  if(cur)place(dt);
  raf=vis&&!document.hidden?requestAnimationFrame(tick):0}
 const kick=()=>{if(!raf&&vis&&!document.hidden){last=performance.now();raf=requestAnimationFrame(tick)}};
 new IntersectionObserver(es=>{vis=es[0].isIntersecting;kick()}).observe(stage);document.addEventListener("visibilitychange",kick);
 cv.addEventListener('pointerdown',e=>{drag=true;px=e.clientX;py=e.clientY;setSpin(false);try{cv.setPointerCapture(e.pointerId)}catch(_){}});
 cv.addEventListener('pointermove',e=>{if(drag){piv.rotation.y+=(e.clientX-px)*.01;px=e.clientX;const dy=e.clientY-py;py=e.clientY;tilt(dy*.008)}});
 const up=()=>{drag=false};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 stage.addEventListener('keydown',e=>{if(e.key=='ArrowLeft'||e.key=='ArrowRight'){e.preventDefault();setSpin(false);piv.rotation.y+=e.key=='ArrowLeft'?-.2:.2}else if(e.key=='ArrowUp'||e.key=='ArrowDown'){e.preventDefault();setSpin(false);tilt(e.key=='ArrowUp'?.15:-.15)}});
 $('#bSpin').addEventListener('click',()=>setSpin(!spin));
 $('#bPerson').addEventListener('click',()=>{setP(!showP);load()});
 const zm=f=>{zoom=Math.min(1.5,Math.max(.08,zoom*f));if(cur)fit(cam,piv,cur.g,sun,zoom,eDir())};
 $('#bIn').addEventListener('click',()=>zm(.82));$('#bOut').addEventListener('click',()=>zm(1.22));
 cv.addEventListener('wheel',e=>{if(!e.ctrlKey&&document.activeElement!==stage)return;e.preventDefault();setSpin(false);zm(Math.exp(Math.max(-1,Math.min(1,e.deltaY*.0015))))},{passive:false});
 load();kick();
 return{load,setP};
}
panel();
if(window.THREE){try{GL=initGL()}catch(e){GL=null}}
if(!GL)$('#stage').insertAdjacentHTML('beforeend','<div class="nogl">Não foi possível abrir o visor 3D neste aparelho. As medidas estão ao lado e na tabela abaixo.</div>');
})();
