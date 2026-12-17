(()=>{
"use strict";
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t;
const RM=matchMedia("(prefers-reduced-motion:reduce)").matches;
const WA="5586994739325",IG="https://www.instagram.com/bsqclube/",MAPS="https://www.google.com/maps/search/?api=1&query=-5.0638446,-42.8050222";
const wa=l=>`https://wa.me/${WA}?text=${encodeURIComponent(l.join("\n"))}`;
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const SPACES={
 lab:{n:"BSQ LAB",d:"Avaliações físicas, funcionais e de desempenho que direcionam a sua evolução."},
 studio:{n:"Body Studio",d:"Aulas coletivas planejadas, com movimento e intenção."},
 force:{n:"Body Force",d:"Musculação com metodologia, progressão e acompanhamento."},
 pilates:{n:"Pilates",d:"Reformer e Mat, com a Reformind."},
 recovery:{n:"Recovery",d:"Recuperar é parte da performance."},
 tech:{n:"Tecnologia",d:"Área de tecnologia, sempre com acompanhamento profissional."},
 lounge:{n:"Lounge e café",d:"Pausa e conexão."},
 camp:{n:"Training Camp",d:"Desenvolvimento atlético de 10 a 17 anos."}
};
/* ---------- horarios ---------- */
const HRS={wk:[[330,720],[900,1320]],sab:[[420,780]],dom:[]};
const fmt=m=>String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");
const nowFz=()=>new Date(new Date().toLocaleString("en-US",{timeZone:"America/Fortaleza"}));
const dtype=d=>d===0?"dom":d===6?"sab":"wk";
function statusAt(type,min){
 const w=HRS[type];if(!w.length)return{open:false,msg:"Domingo, pausa para descanso"};
 for(const[s,e]of w)if(min>=s&&min<e)return{open:true,msg:"Aberto, fecha às "+fmt(e)};
 for(const[s]of w)if(min<s)return{open:false,msg:(type==="wk"&&min>=720&&min<900?"Pausa do clube, volta às ":"Fechado, abre às ")+fmt(s)};
 return{open:false,msg:"Fechado por hoje"};
}
function nextOpen(d,min){
 for(let i=1;i<=7;i++){const dd=(d.getDay()+i)%7,t=dtype(dd),w=HRS[t];if(w.length)return(i===1?"amanhã":["domingo","segunda","terça","quarta","quinta","sexta","sábado"][dd])+" às "+fmt(w[0][0])}
 return"";
}
/* ---------- numeros que rolam ---------- */
function mkRoll(host,str){
 host.classList.add("rn");host.innerHTML="";const cols=[];
 for(const ch of str){
  if(/\d/.test(ch)){const dg=el("span","dg"),inn=el("div");for(let i=0;i<10;i++)inn.appendChild(el("span",null,i));dg.appendChild(inn);host.appendChild(dg);cols.push(inn)}
  else{host.appendChild(el("span","rs",ch));cols.push(null)}
 }
 const set=s=>{let i=0;for(const ch of s){if(cols[i])cols[i].style.transform=`translateY(${-ch}em)`;i++}};
 set(str);return set;
}
/* ---------- decodificar ---------- */
const CH="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/+";
function scramble(targets,text,dur,done){
 if(RM){targets.forEach(t=>t.textContent=text);done&&done();return}
 const t0=performance.now();
 (function f(now){
  const p=clamp((now-t0)/dur);let s="";
  for(let i=0;i<text.length;i++){const c=text[i];s+=c===" "||i<text.length*p?c:CH[Math.random()*CH.length|0]}
  targets.forEach(t=>t.textContent=s);
  if(p<1)requestAnimationFrame(f);else done&&done();
 })(t0);
}
/* ---------- pendulo ---------- */
function Pend(cv,host,o){
 const ctx=cv.getContext("2d");let W=0,H=0,L=0,Px=0,th=o.th0||0,om=0,drag=false,run=false,last=0,vx=0,lt=0,lx=0,sx=0,sy=0,moved=false,raf=0;
 const G=6.8,C=o.damp??.3;
 function size(){const r=host.getBoundingClientRect();if(!r.width)return;const d=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0);L=o.L(W,H);Px=o.px*W;draw()}
 function draw(){
  ctx.clearRect(0,0,W,H);const cx=Px+L*Math.sin(th),cy=L*Math.cos(th);
  ctx.strokeStyle="#fff";ctx.fillStyle="#fff";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(Px,0);ctx.lineTo(cx,cy);ctx.stroke();
  ctx.beginPath();ctx.arc(cx,cy,17,0,7);ctx.stroke();ctx.beginPath();ctx.arc(cx,cy,5,0,7);ctx.fill();
  ctx.beginPath();ctx.arc(Px,0,3,0,7);ctx.fill();
  const xe=Px+H*Math.tan(clamp(th,-1.45,1.45));
  o.clip.style.clipPath=o.live===false?"polygon(0 0,0 0,0 0)":`polygon(0 0,${Px}px 0,${xe}px ${H}px,0 ${H}px)`;
 }
 function frame(t){
  const dt=Math.min(.033,(t-last)/1000||.016);last=t;
  if(!drag){for(let i=0;i<3;i++){om+=(-G*Math.sin(th)-C*om)*dt/3;th+=om*dt/3}
   if(Math.abs(th)<.004&&Math.abs(om)<.012){th=0;om=0;run=false;draw();return}}
  draw();if(run)raf=requestAnimationFrame(frame);
 }
 function go(){if(!run){run=true;last=performance.now();raf=requestAnimationFrame(frame)}}
 const ang=e=>{const r=cv.getBoundingClientRect();return Math.atan2(e.clientX-r.left-Px,Math.max(14,e.clientY-r.top))};
 cv.addEventListener("pointerdown",e=>{cv.setPointerCapture(e.pointerId);sx=e.clientX;sy=e.clientY;moved=false;lt=performance.now();lx=ang(e)});
 cv.addEventListener("pointermove",e=>{
  if(!(e.buttons||e.pressure))return;
  if(!moved&&Math.hypot(e.clientX-sx,e.clientY-sy)>9)moved=true;
  if(moved){drag=true;const a=clamp(ang(e),-1.4,1.4),n=performance.now();vx=(a-lx)/Math.max(.008,(n-lt)/1000);lx=a;lt=n;th=a;om=0;draw();go()}
 });
 const up=()=>{if(moved){drag=false;om=clamp(vx,-6,6)*.9;go()}else if(o.onTap)o.onTap();moved=false};
 cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",()=>{drag=false;go()});
 new ResizeObserver(size).observe(host);size();
 return{release(a){o.live=true;th=a;om=0;go();draw()},size,go,get th(){return th}};
}
/* ---------- abertura ---------- */
const open=$("#open"),oca=$("#oca"),ocb=$("#ocb"),skip=$("#skip");
const oHTML=`<div class="ltw"><div class="lt gh" aria-hidden="true"><span>B</span><span>S</span><span>Q</span></div><div class="lt"><span>B</span><span>S</span><span>Q</span></div></div><div class="sub">CLUBE PRIME</div><div class="claim"></div><div class="tip">toque para montar</div>`;
oca.innerHTML=oHTML;ocb.innerHTML=oHTML;
let step=0,closed=false;
const CLAIM="PRIMEIRO WELLNESS CLUB PARA EMPRESÁRIOS DO BRASIL";
const DESK=()=>matchMedia("(min-width:900px)").matches;
const po=Pend($("#pend"),open,{px:.5,th0:-1.15,live:false,L:(W,H)=>W>=900?Math.min(H*.42,380):Math.min(W*.44,230),damp:.25,clip:$("#olb"),onTap:openTap});
function openTap(){
 if(step===0){step=1;open.classList.add("s1");scramble($$(".claim",open),CLAIM,1500);$$(".tip",open).forEach(t=>t.textContent="toque de novo para soltar o pêndulo")}
 else if(step===1){step=2;$$(".tip",open).forEach(t=>t.textContent="");po.release(-1.15);setTimeout(closeOpen,RM?300:1500)}
}
if(DESK()){setTimeout(openTap,RM?100:700);setTimeout(openTap,RM?400:3300)}
function closeOpen(){
 if(closed)return;closed=true;open.classList.add("go");document.body.classList.remove("lock");
 $("#menu").classList.add("on");setTimeout(()=>open.remove(),1400);
}
skip.addEventListener("click",e=>{e.stopPropagation();closeOpen()});
skip.addEventListener("pointerdown",e=>e.stopPropagation());
/* ---------- build: acoes ---------- */
const ACTS=[
 ["Quero conhecer o clube","whatsapp-logo",wa(["Olá, BSQ Wellness Club!","","Quero conhecer o clube.","Vi a página de vocês e gostaria de entender como funciona."]),1],
 ["Agendar uma visita","whatsapp-logo",wa(["Olá, BSQ Wellness Club!","","Quero agendar uma visita ao clube."]),0,"Agendar visita"],
 ["Falar com o clube","whatsapp-logo",wa(["Olá, BSQ Wellness Club!","","Tenho uma dúvida e gostaria de falar com o clube."])],
 ["Como chegar","map-pin",MAPS],
 ["@bsqclube no Instagram","instagram-logo",IG,0,"@bsqclube"]
];
ACTS.forEach(([t,i,h,p,s])=>{const a=el("a","btn"+(p?" pri":""),`<span>${s?`<span class="fl">${t}</span><span class="sh">${s}</span>`:t}</span>${icon(i)}`);a.href=h;a.target="_blank";a.rel="noopener";$("#acts").appendChild(a)});
$("#cts").append(...[ACTS[0],ACTS[3],ACTS[4]].map(([t,i,h],k)=>{const a=el("a","btn"+(k?"":" pri"),`<span>${t}</span>${icon(i)}`);a.href=h;a.target="_blank";a.rel="noopener";return a}));
/* palavras */
{const ws=$$("#pills span");let i=0;ws[0].classList.add("on");setInterval(()=>{ws[i].classList.remove("on");i=(i+1)%ws.length;ws[i].classList.add("on")},2000)}
/* fundo do inicio no desktop: fotos em carrossel */
{const D=DESK(),H=(D?[["h-reformer","Pilates Reformer"],["h-force","Body Force"],["h-pilates","Pilates"],["h-studio","Body Studio"],["h-arsenal","Body Force"]]:[["pilates4","Pilates Reformer"],["force3","Body Force"],["pilates5","Pilates"],["plank","Body Studio"],["force1","Body Force"]]),hb=$("#hbg");let made=false;
 function make(){if(made)return;made=true;
  hb.innerHTML=H.map((x,i)=>`<img src="img/${x[0]}.webp" alt="" class="${i?"":"on"}">`).join("")+`<div class="veil"></div><div class="hcap" id="hcap">${H[0][1]}</div><div class="hbar"><i id="hbi"></i></div><div class="hsegs">${H.map(()=>"<i><b></b></i>").join("")}</div>`;const sg=$$(".hsegs b",hb);
  const im=$$("img",hb),DUR=5200;let c=0,t0=performance.now(),vis=true;
  new IntersectionObserver(es=>vis=es[0].isIntersecting).observe(hb);
  function next(){const p=im[c];c=(c+1)%im.length;const n=im[c];
   n.style.transition="none";n.className="";void n.offsetWidth;n.style.transition="";n.className="on";p.className="out";
   $("#hcap").textContent=H[c][1];sg.forEach((x,i)=>x.style.width=i<c?"100%":"0");t0=performance.now()}
  (function f(now){if(vis&&!RM){const k=(now-t0)/DUR;$("#hbi").style.width=sg[c].style.width=clamp(k)*100+"%";if(k>=1)next()}else t0=now-0;requestAnimationFrame(f)})(t0);
 }
 make()}
/* status ao vivo */
function live(){const d=nowFz(),m=d.getHours()*60+d.getMinutes(),s=statusAt(dtype(d.getDay()),m),l=$("#live");l.classList.toggle("off",!s.open);
 $("#livet").textContent=s.open?s.msg:(s.msg.startsWith("Domingo")||s.msg.startsWith("Fechado por")?s.msg+", abre "+nextOpen(d,m):s.msg)}
live();setInterval(live,60000);
/* ---------- menu ---------- */
const menu=$("#menu");
const secs=$$("main > section");
secs.forEach(s=>{if(["acoes","circuito","painel","dia","espacos","contato"].includes(s.id)){const a=el("a","",icon(s.dataset.ic)+`<span class="lbl">${s.dataset.name}</span>`);a.href="#"+s.id;a.setAttribute("aria-label",s.dataset.name);a.dataset.t=s.id;menu.appendChild(a)}});
menu.addEventListener("click",e=>{const a=e.target.closest("a");if(!a)return;e.preventDefault();const t=$("#"+a.dataset.t);window.scrollTo({top:t.getBoundingClientRect().top+scrollY-(t.id==="mani"?0:8),behavior:RM?"auto":"smooth"})});
secs.forEach((s,i)=>s.style.zIndex=i+1);
/* revelar e secao ativa */
const rvIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");rvIO.unobserve(e.target)}}),{threshold:.08});
$$(".rv").forEach((e,i)=>{e.style.transitionDelay=(i%4)*60+"ms";rvIO.observe(e)});
let curSay=secs[0].dataset.say,curId="acoes",curDark=false;
const actIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){curSay=e.target.dataset.say||"";curId=e.target.id;
 $$("a",menu).forEach(a=>a.classList.toggle("act",a.dataset.t===e.target.id||(e.target.id==="tec"&&a.dataset.t==="espacos")||(["mani"].includes(e.target.id)&&a.dataset.t==="acoes")||(["eco","fases"].includes(e.target.id)&&a.dataset.t==="painel")||(["net","quem"].includes(e.target.id)&&a.dataset.t==="contato")));
 const b=e.target.classList.contains("b");curDark=b;menu.classList.toggle("dk",b||e.target.id==="acoes");if(mst){}}}),{rootMargin:"-8% 0px -85% 0px"});
secs.forEach(s=>actIO.observe(s));
/* mascote */
const mas=$("#mas"),masb=$("#masb");let mst=false;
function startMascot(){
 if(mst)return;mst=true;const order=["bl","tr","br","tl"];let i=0;
 (function cyc(){
  if(curId==="acoes"){i++;setTimeout(cyc,3000);return}
  mas.className="mas "+order[i%4]+(curDark?"":" inv");masb.textContent=curSay;
  setTimeout(()=>mas.classList.add("show"),80);
  setTimeout(()=>mas.classList.remove("show"),RM?4000:5400);
  i++;setTimeout(cyc,RM?9000:10600);
 })();
 }
addEventListener("scroll",function f(){if(scrollY>500){startMascot();removeEventListener("scroll",f)}},{passive:true});
/* ---------- manifesto ---------- */
{
 const mf=$("#mf");
 new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){mf.classList.add("in");o.disconnect()}},{threshold:.25}).observe(mf);
 $$(".ln>span",mf).forEach((x,i)=>x.style.transitionDelay=i*.14+"s");
 $$("p",mf).forEach((x,i)=>x.style.transitionDelay=.7+i*.25+"s");
 const ws=$$("#wd span");let i=0;setInterval(()=>{ws.forEach((w,j)=>w.classList.toggle("on",j===i));i=(i+1)%ws.length},1500);
}
/* ---------- triagem ---------- */
{
 const GOALS=[
  {id:"energia",t:"Mais energia",s:["lab","studio","force","recovery"]},
  {id:"foco",t:"Foco e clareza",s:["lab","pilates","recovery","lounge"]},
  {id:"recuperar",t:"Recuperar: dor, cansaço, sono",s:["lab","recovery","studio"]},
  {id:"forca",t:"Força e performance",s:["lab","force","tech","recovery"]},
  {id:"longevidade",t:"Longevidade",s:["lab","pilates","force","recovery"]},
  {id:"familia",t:"Para a família ou para um filho",s:["lab","camp","studio","lounge"]}
 ];
 const TIMES=[["Antes do dia começar","a partir das 5h30"],["Fim da manhã","até 12h"],["Depois do trabalho","15h às 22h"],["Sábado","7h às 13h"]];
 const MOMS=["Parado há um tempo","Treino sozinho","Já treino com método","Voltando de lesão"];
 const S={g:null,t:null,m:null,name:"",step:0},card=$("#tri");
 card.style.minHeight="480px";
 const prog=n=>`<div class="prog">${[0,1,2].map(i=>`<i class="${i<=n?"on":""}"></i>`).join("")}</div>`;
 function render(){
  if(S.step===0){
   card.innerHTML=prog(0)+`<div class="q"><span class="th">O que você quer</span> <b class="hv">sustentar?</b></div><div class="scale">${GOALS.map((g,i)=>`<button data-i="${i}" class="${S.g===i?"sel":""}"><span class="tq"></span><span>${g.t}</span></button>`).join("")}</div>`;
   $$(".scale button",card).forEach(b=>b.onclick=()=>{S.g=+b.dataset.i;$$(".scale button",card).forEach(x=>x.classList.toggle("sel",x===b));setTimeout(()=>{S.step=1;render()},650)});
  }else if(S.step===1){
   const pos=[10,37,63,90];
   card.innerHTML=prog(1)+`<div class="q"><span class="th">Qual é o seu</span> <b class="hv">horário?</b></div><div class="ruler"><div class="ln"></div>${TIMES.map((t,i)=>`<div class="st ${S.t===i?"sel":""}" style="left:${pos[i]}%">${t[0]}<br><span style="font-weight:300">${t[1]}</span></div>`).join("")}<div class="hd" style="left:${S.t==null?pos[0]:pos[S.t]}%"></div>${TIMES.map((t,i)=>`<button data-i="${i}" aria-label="${t[0]}" style="position:absolute;left:${pos[i]}%;top:0;width:70px;margin-left:-35px;height:84px"></button>`).join("")}</div>`;
   $$(".ruler button",card).forEach(b=>b.onclick=()=>{S.t=+b.dataset.i;$(".hd",card).style.left=pos[S.t]+"%";$$(".st",card).forEach((x,i)=>x.classList.toggle("sel",i===S.t));setTimeout(()=>{S.step=2;render()},900)});
  }else if(S.step===2){
   card.innerHTML=prog(2)+`<div class="q"><span class="th">Em que</span> <b class="hv">momento?</b></div><div class="bars">${MOMS.map((m,i)=>`<button data-i="${i}" class="${S.m!=null&&i<=S.m?"on":""} ${S.m===i?"sel":""}"><i style="height:${30+i*22}%"></i><span>${m}</span></button>`).join("")}</div>`;
   $$(".bars button",card).forEach(b=>b.onclick=()=>{S.m=+b.dataset.i;$$(".bars button",card).forEach((x,i)=>{x.classList.toggle("on",i<=S.m);x.classList.toggle("sel",i===S.m)});setTimeout(()=>{S.step=3;render()},800)});
  }else if(S.step===3){
   card.innerHTML=`<div class="calc"><span>Lendo o seu objetivo</span><span>Cruzando horário e momento</span><span>Montando o circuito</span></div>`;
   setTimeout(()=>{S.step=4;render()},1900);
  }else result();
 }
 function result(){
  const g=GOALS[S.g],seq=g.s.map(k=>SPACES[k]);
  card.innerHTML=`<div class="up" style="margin-bottom:12px">Seu circuito</div><ul class="tl" id="tl"><div class="fill" id="tfill"></div>${seq.map((s,i)=>`<li><b>${s.n}</b><span>${i===0&&S.m===3?"Tudo começa pela avaliação e pelo acompanhamento profissional.":s.d}</span></li>`).join("")}</ul>
  <div class="pass" id="pass"><div class="top"><div class="mark"><b>BSQ</b><i>CLUBE PRIME</i></div><div class="seq" style="text-align:right">Passe de<br>experiência</div></div><div><div class="pn" id="pn"><span class="th">Seu</span> <b>nome</b></div><div class="seq">${seq.map(s=>s.n).join(", ")}</div></div><div class="meta">${g.t}<br>${TIMES[S.t][0]}, ${TIMES[S.t][1]}<br>${MOMS[S.m]}</div><div class="bar" id="psh"></div></div>
  <div class="fld"><label for="nm">Como devemos chamar você?</label><input id="nm" autocomplete="given-name" placeholder="Seu nome" value="${S.name}"></div>
  <a class="btn pri" id="pwa" target="_blank" rel="noopener"><span>Agendar visita com este circuito</span>${icon("whatsapp-logo")}</a>
  <p class="note">É uma sugestão de experiência. Qualquer prescrição vem depois da avaliação com os profissionais do clube.</p>
  <button class="lnk" id="redo">Refazer</button>`;
  const lis=$$("#tl li");lis.forEach((l,i)=>setTimeout(()=>l.classList.add("in"),300+i*420));setTimeout(()=>$("#tfill").style.height="calc(100% - 12px)",250);
  const upd=()=>{
   const n=S.name.trim();$("#pn").innerHTML=n?`<span class="th">Passe de</span><br><b>${n.replace(/</g,"&lt;")}</b>`:`<span class="th">Seu</span> <b>nome</b>`;
   $("#pwa").href=wa(["Olá, BSQ Wellness Club!","","Meu objetivo: "+g.t,"Meu horário: "+TIMES[S.t][0]+", "+TIMES[S.t][1],"Meu momento: "+MOMS[S.m],"Circuito que montei: "+seq.map(s=>s.n).join(" > "),"Meu nome: "+(n||"(informo no chat)"),"","Quero agendar uma visita ao clube."]);
  };
  $("#nm").addEventListener("input",e=>{S.name=e.target.value;upd()});upd();
  $("#redo").onclick=()=>{S.g=S.t=S.m=null;S.step=0;render()};
  const ps=$("#pass");
  ps.addEventListener("pointermove",e=>{const r=ps.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;ps.style.transform=`perspective(700px) rotateY(${x*14}deg) rotateX(${-y*14}deg)`;$("#psh").style.setProperty("--sh",x*160+"%")});
  ps.addEventListener("pointerleave",()=>ps.style.transform="");
 }
 render();
}
/* ---------- painel ---------- */
{
 const hol=$("#hol");let touched=0;
 const mv=(x,y)=>{const r=hol.getBoundingClientRect();hol.style.setProperty("--x",x-r.left+"px");hol.style.setProperty("--y",y-r.top+"px")};
 hol.addEventListener("pointermove",e=>{touched=performance.now();mv(e.clientX,e.clientY)});
 let hv=false;new IntersectionObserver(es=>hv=es[0].isIntersecting).observe(hol);
 (function f(t){if(hv&&!RM&&performance.now()-touched>2200){const r=hol.getBoundingClientRect();hol.style.setProperty("--x",r.width*(.5+.42*Math.sin(t/1400))+"px");hol.style.setProperty("--y",r.height*(.5+.38*Math.sin(t/900+1))+"px")}requestAnimationFrame(f)})(0);
 const P=[
  {t:"Energia",d:"Energia é a disposição para sustentar a rotina, do primeiro ao último compromisso do dia.",i:[["Body Force","musculação com método"],["Body Studio","aulas coletivas"],["Eletroestimulação","sessões de 20 minutos"]]},
  {t:"Foco",d:"Foco é a clareza para decidir. Movimento com técnica e pausa ajudam a desacelerar a cabeça.",i:[["Pilates","Reformer e Mat"],["Lounge e café","a pausa entre uma etapa e outra"],["BSQ LAB","avaliações que guiam o treino"]]},
  {t:"Recuperação",d:"Recuperação é o que prepara o corpo para continuar evoluindo. Treinar é importante. Recuperar é indispensável.",i:[["Hidromassagem e banho de gelo","protocolo de recovery"],["Sauna","com a Reset"],["Botas pneumáticas e terapia manual","com acompanhamento profissional"]]}
 ];
 const dial=$("#dial"),rd=$("#pread"),CX=180,CY=190,RA=140;
 const pt=(a,r)=>[(CX+r*Math.cos(a*Math.PI/180)).toFixed(1),(CY-r*Math.sin(a*Math.PI/180)).toFixed(1)];
 const arc=(a1,a2,r)=>{const[x1,y1]=pt(a1,r),[x2,y2]=pt(a2,r);return`M${x1} ${y1}A${r} ${r} 0 0 1 ${x2} ${y2}`};
 let svgh=`<svg viewBox="-34 20 428 196" role="img" aria-label="Mostrador com os três sinais">`;
 for(let a=0;a<=180;a+=6){const[x1,y1]=pt(a,RA+14),[x2,y2]=pt(a,RA+(a%30?20:26));svgh+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#fff" stroke-opacity="${a%30?.25:.6}"/>`}
 P.forEach((p,k)=>{const a1=180-60*k-2,a2=180-60*(k+1)+2,mid=150-60*k,[lx,ly]=pt(mid,RA+44);
  svgh+=`<g class="sg" data-k="${k}"><path class="arc" d="${arc(a1,a2,RA)}"/><path class="hit" d="${arc(a1,a2,RA)}"/><text class="lb" x="${lx}" y="${+ly+4}" text-anchor="middle">${p.t.toUpperCase()}</text></g>`});
 svgh+=`<g class="nd" id="pnd"><line x1="${CX}" y1="${CY}" x2="${CX}" y2="${CY-RA+18}" stroke="#fff" stroke-width="1.5"/></g><circle cx="${CX}" cy="${CY}" r="7" fill="#fff"/><circle cx="${CX}" cy="${CY}" r="16" fill="none" stroke="#fff" stroke-opacity=".4"/></svg>`;
 dial.innerHTML=svgh;
 let cur=-1,userT=0;
 function sel(k,user){if(user)userT=performance.now();if(k===cur)return;cur=k;const p=P[k];
  $$(".sg",dial).forEach(g=>g.classList.toggle("sel",+g.dataset.k===k));$("#pnd").style.transform=`rotate(${-60+60*k}deg)`;
  rd.innerHTML=`<div class="fade"><div class="pw"><b>${p.t}</b></div><p class="pd">${p.d}</p><div class="pk">Como o clube trabalha</div><div class="list" style="margin-top:6px">${p.i.map(x=>`<div><b>${x[0]}</b><span>${x[1]}</span></div>`).join("")}</div></div>`}
 $$(".sg",dial).forEach(g=>g.addEventListener("click",()=>sel(+g.dataset.k,1)));
 sel(0);let dv=false;new IntersectionObserver(es=>dv=es[0].isIntersecting).observe(dial);
 setInterval(()=>{if(dv&&!RM&&performance.now()-userT>9000)sel((cur+1)%3)},4200);
}
/* ---------- dia ---------- */
{
 const c=$("#diac"),now=nowFz();let type=dtype(now.getDay());
 const photos=[["pilates1","Pilates Reformer",0],["lounge1","Lounge, pausa",720],["force3","Body Force",900],["plank","Body Studio",1080]];
 c.innerHTML=`<div class="chips">${[["wk","Seg a sex"],["sab","Sáb"],["dom","Dom"]].map(([k,t])=>`<button data-k="${k}"><span>${t}</span></button>`).join("")}</div>
 <div class="pic">${photos.map(p=>`<img src="img/${p[0]}.webp" alt="${p[1]}" loading="lazy">`).join("")}<em id="pcap"></em></div>
 <div class="clock" id="clk"></div><div class="st" id="dst"></div>
 <div class="trk"><div class="bgl"></div><div id="segs"></div><input id="rg" type="range" min="330" max="1320" step="5" aria-label="Horário do dia"></div>
 <div class="hrs"><span>05:30</span><span>12:00</span><span>15:00</span><span>22:00</span></div>`;
 const rg=$("#rg"),setC=mkRoll($("#clk"),"00:00");$("#clk").style.fontSize="72px";
 rg.value=clamp(now.getHours()*60+now.getMinutes(),330,1320);
 function draw(){
  const m=+rg.value,t=(m-330)/990,g=Math.round(lerp(252,8,clamp((t-.15)/.7))),dark=g<130;
  c.style.background=`rgb(${g},${g},${g})`;c.style.color=dark?"#fcfcfb":"#060606";c.style.setProperty("--tb",`rgb(${g},${g},${g})`);c.style.setProperty("--ink-inv",dark?"#060606":"#fcfcfb");c.style.borderColor=dark?"#fcfcfb":"#060606";
  setC(fmt(m));const s=statusAt(type,m);$("#dst").textContent=s.msg;
  const pi=photos.reduce((a,p,i)=>m>=p[2]?i:a,0);$$(".pic img",c).forEach((im,i)=>im.classList.toggle("on",i===pi));$("#pcap").textContent=photos[pi][1];
 }
 function segs(){
  $("#segs").innerHTML=HRS[type].map(([s,e])=>`<div class="seg" style="left:${(s-330)/9.9}%;width:${(e-s)/9.9}%"></div>`).join("");
  $$(".chips button",c).forEach(b=>b.classList.toggle("sel",b.dataset.k===type));rg.disabled=type==="dom";rg.style.opacity=type==="dom"?.4:1;
 }
 $$(".chips button",c).forEach(b=>b.onclick=()=>{type=b.dataset.k;segs();draw()});
 rg.addEventListener("input",draw);segs();draw();
}
/* ---------- espacos ---------- */
{
 const D=[
  ["Body Force","force3","Força construída com inteligência. Treinamento de musculação baseado em metodologia, progressão e acompanhamento profissional."],
  ["Body Studio","plank","Movimento com intenção gera resultado. Aulas coletivas planejadas para desenvolver força, resistência, mobilidade, condicionamento e qualidade de vida."],
  ["Pilates","pilates2","Reformer e Mat Pilates, em parceria com a Reformind: movimento que trabalha corpo e mente."],
  ["Recovery","tub","Treinar é importante. Recuperar é indispensável. A recuperação reduz a fadiga, acelera a regeneração e prepara o corpo para continuar evoluindo."],
  ["BSQ LAB","piso","Ciência aplicada ao movimento. Avaliações físicas, funcionais e de desempenho que direcionam todo o seu processo de evolução."],
  ["Lounge e café","lounge3","Pausa e conexão. O espaço para desacelerar entre uma etapa e outra."]
 ];
 const rail=$("#rail"),dots=$("#rdots");
 D.forEach(([n,im,t],i)=>{const [a,...b]=n.split(" ");const s=el("div","sp",`<img src="img/${im}.webp" alt="${n}" loading="lazy"><div class="nm"><span>${a}</span> <b>${b.join(" ")}</b></div><div class="pl">${icon("plus")}</div><div class="tx"><b>${n}</b><span>${t}</span></div>`);
  s.onclick=()=>s.classList.toggle("open");rail.appendChild(s);dots.appendChild(el("i"))});
 const cards=$$(".sp",rail);let tk=false;
 function upd(){tk=false;if(DESK()){cards.forEach(c=>{c.style.transform="";c.style.opacity=""});$$("i",dots).forEach(x=>x.classList.remove("on"));return}const r=rail.getBoundingClientRect(),cx=r.left+r.width/2;let best=0,bd=1e9;
  cards.forEach((c,i)=>{const q=c.getBoundingClientRect(),d=(q.left+q.width/2-cx)/q.width;if(Math.abs(d)<bd){bd=Math.abs(d);best=i}
   c.style.transform=`rotateY(${clamp(-d*22,-40,40)}deg) scale(${1-Math.min(1,Math.abs(d))*.08})`;c.style.opacity=1-Math.min(1,Math.abs(d))*.4});
  $$("i",dots).forEach((x,i)=>x.classList.toggle("on",i===best))}
 rail.addEventListener("scroll",()=>{if(!tk){tk=true;requestAnimationFrame(upd)}});setTimeout(upd,300);addEventListener("resize",upd);
}
/* ---------- tecnologia ---------- */
{
 const gn=$("#gn");
 gn.innerHTML=`<svg viewBox="0 0 300 165"><path d="M30 150A120 120 0 0 1 270 150" fill="none" stroke="#fff" stroke-opacity=".35"/>${Array.from({length:19},(_,i)=>{const a=i*10*Math.PI/180,r1=i%3?126:120;return`<line x1="${150+r1*Math.cos(a)}" y1="${150-r1*Math.sin(a)}" x2="${150+136*Math.cos(a)}" y2="${150-136*Math.sin(a)}" stroke="#fff" stroke-opacity="${i%3?.4:.9}"/>`}).join("")}<line x1="20" y1="150" x2="280" y2="150" stroke="#fff"/><path id="gar" d="" fill="rgba(255,255,255,.15)" stroke="#fff"/><line id="gal" x1="150" y1="150" x2="270" y2="150" stroke="#fff" stroke-width="2"/><circle id="gat" cx="270" cy="150" r="9" fill="#fff"/></svg><div class="rd"><span id="gdv"></span><small>°</small></div>`;
 const setA=v=>$("#gdv").textContent=+v;
 const svg=$("svg",gn);let ang=40;
 function setAng(a){ang=clamp(Math.round(a),0,180);const r=ang*Math.PI/180,x=150+120*Math.cos(r),y=150-120*Math.sin(r);$("#gal").setAttribute("x2",x);$("#gal").setAttribute("y2",y);$("#gat").setAttribute("cx",x);$("#gat").setAttribute("cy",y);
  $("#gar").setAttribute("d",`M210 150A60 60 0 0 0 ${150+60*Math.cos(r)} ${150-60*Math.sin(r)}L150 150Z`);setA(String(ang).padStart(3,"0"))}
 const fromE=e=>{const q=svg.getBoundingClientRect(),x=(e.clientX-q.left)/q.width*300,y=(e.clientY-q.top)/q.height*165;return Math.atan2(150-y,x-150)*180/Math.PI};
 let dr=false;svg.addEventListener("pointerdown",e=>{dr=true;svg.setPointerCapture(e.pointerId);setAng(fromE(e))});svg.addEventListener("pointermove",e=>{if(dr)setAng(fromE(e))});svg.addEventListener("pointerup",()=>dr=false);setAng(40);
 /* celula de carga */
 const lc=$("#lc");lc.innerHTML=`<div class="cvw"><canvas id="lcv"></canvas><div class="ghost" id="lgh">a curva da força aparece aqui</div></div><div class="pad" id="lpad">segure aqui</div><div class="out" id="lout"><div><b>--</b>membro A</div><div><b>--</b>membro B</div><div><b>--</b>assimetria</div></div>`;
 const cv=$("#lcv"),cx=cv.getContext("2d"),pad=$("#lpad");let holding=false,t0=0,pts=[],pts2=null,ratio=1;
 function fit(){const d=Math.min(2,devicePixelRatio||1),r=cv.getBoundingClientRect();cv.width=r.width*d;cv.height=r.height*d;cx.setTransform(d,0,0,d,0,0);dr2()}
 function dr2(){const r=cv.getBoundingClientRect(),W=r.width,H=r.height;cx.clearRect(0,0,W,H);cx.strokeStyle="rgba(255,255,255,.18)";cx.lineWidth=1;for(let i=1;i<4;i++){cx.beginPath();cx.moveTo(0,H*i/4);cx.lineTo(W,H*i/4);cx.stroke()}
  const line=(p,dash,k)=>{if(!p.length)return;cx.setLineDash(dash);cx.strokeStyle="#fff";cx.lineWidth=dash.length?1:2;cx.beginPath();p.forEach(([t,f],i)=>{const x=t/4*W,y=H-8-f*k*(H-24);i?cx.lineTo(x,y):cx.moveTo(x,y)});cx.stroke();cx.setLineDash([])};
  line(pts,[],1);if(pts2)line(pts2,[5,4],ratio)}
 const F=t=>(1-Math.exp(-t*5))*(.94-.05*t)+.02*Math.sin(t*31);
 function tick(){if(!holding)return;const t=(performance.now()-t0)/1000;if(t>=4){endHold();return}pts.push([t,Math.max(0,F(t))]);dr2();requestAnimationFrame(tick)}
 function startHold(e){if(holding)return;holding=true;pad.classList.add("hold");pad.textContent="medindo";$("#lgh").style.display="none";pts=[];pts2=null;t0=performance.now();$$("#lout b").forEach(b=>b.textContent="--");requestAnimationFrame(tick)}
 function endHold(){if(!holding)return;holding=false;pad.classList.remove("hold");pad.textContent="segure aqui";if(pts.length<8)return;
  ratio=.84+Math.random()*.1;pts2=pts;dr2();const pk=Math.max(...pts.map(p=>p[1])),a=Math.round(pk*100),b=Math.round(pk*ratio*100),as=a-b,o=$$("#lout b");o[0].textContent=a+"%";o[1].textContent=b+"%";o[2].textContent=as+"%"}
 pad.addEventListener("pointerdown",e=>{pad.setPointerCapture(e.pointerId);startHold()});pad.addEventListener("pointerup",endHold);pad.addEventListener("pointercancel",endHold);
 new ResizeObserver(fit).observe(cv);
 /* anel 20 min */
 const ring=$("#ring");ring.innerHTML=`<svg viewBox="0 0 130 130"><circle cx="65" cy="65" r="56" fill="none" stroke="#fff" stroke-opacity=".3" stroke-dasharray="2 5"/><circle id="rc" cx="65" cy="65" r="56" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="352" stroke-dashoffset="352" transform="rotate(-90 65 65)"/></svg><div><div class="tm" id="rtm"></div><div class="note" style="margin-top:6px">de 20:00</div></div>`;
 const setT=mkRoll($("#rtm"),"00:00");$("#rtm").style.fontSize="34px";let rv=false;new IntersectionObserver(es=>rv=es[0].isIntersecting).observe(ring);
 (function f(){if(rv){const r=ring.getBoundingClientRect(),p=RM?1:clamp(1-(r.top-innerHeight*.3)/(innerHeight*.55));$("#rc").style.strokeDashoffset=352*(1-p);const s=Math.round(p*1200);setT(String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0"))}requestAnimationFrame(f)})();
 /* lista */
 const T=[
  ["Avaliação por célula de carga","Transforma o desempenho muscular em dados objetivos: identifica assimetrias, compara os membros e mostra o comportamento da força durante a contração."],
  ["Eletroestimulação","20 minutos podem transformar a eficiência do seu treino. Intensifica a ativação muscular durante os exercícios, de forma segura e sempre acompanhada por um profissional."],
  ["Recovery","Treinar é importante. Recuperar é indispensável. Reduz a fadiga, acelera a regeneração e prepara o corpo para continuar evoluindo."],
  ["Hidromassagem, banho de gelo e sauna","Parte do protocolo de recuperação, com os parceiros Zeus e Reset."],
  ["Botas pneumáticas e terapia manual","Recursos de recuperação usados com acompanhamento profissional."],
  ["Área de tecnologia","Tecnologia, metodologia e cuidado integrado para potencializar resultados, acelerar a recuperação e prevenir lesões."]
 ];
 $("#acc").innerHTML=T.map(([t,d])=>`<div class="it"><button>${t}<span class="pl2">${icon("plus")}</span></button><div class="bd"><div><p>${d}</p></div></div></div>`).join("");
 $$("#acc .it").forEach(it=>$("button",it).onclick=()=>it.classList.toggle("open"));
}
/* ---------- ecossistema ---------- */
{
 const svg=$("#iso");svg.setAttribute("viewBox","0 22 400 236");
 const K=13,CX=192,CY=50,pr=(x,y,z)=>`${(CX+(x-y)*K).toFixed(1)} ${(CY+(x+y)*K*.5-z*10).toFixed(1)}`;
 const B=[
  {id:"bw",n:"Bosque Wellness",x:0,y:0,w:10,d:10,h:.3,t:"Bosque Wellness",d2:"Onde o clube fica: Av. Raul Lopes, 2355, Fátima, Teresina-PI.",lx:5,ly:9.4},
  {id:"bsq",n:"BSQ",x:2,y:2,w:4,d:4,h:3,t:"BSQ Clube Prime",d2:"O clube de performance, saúde e bem-estar. Não é academia. É um ecossistema de performance.",lx:4,ly:4},
  {id:"ref",n:"Reformind",x:6.4,y:1.6,w:2.6,d:2.6,h:1.5,t:"Reformind",d2:"Pilates, parceria citada pelo clube.",lx:7.7,ly:2.9},
  {id:"zeus",n:"Zeus",x:6.4,y:5,w:2.6,d:3.4,h:1.5,t:"Zeus FisioMov",d2:"Fisioterapia e recovery, em parceria com o clube.",lx:7.7,ly:6.7},
  {id:"reset",n:"Reset",x:2,y:6.6,w:3.4,d:2.6,h:1.5,t:"Reset Clinic e Wellness",d2:"Ciência, tecnologia e bem-estar. Sauna e tecnologias de recuperação.",lx:3.7,ly:7.9},
  {id:"cpb",n:"Club Prime",x:11.4,y:0,w:4,d:6,h:.3,fut:1,t:"Club Prime Bosque",d2:"Quadras de saibro e rápida. Ainda em construção.",lx:13.4,ly:3},
  {id:"hub",n:"Hub Paradisco",x:0,y:11.6,w:3,d:2.4,h:1.1,t:"Hub Paradisco",d2:"Parceiro de eventos, como o Café no Hub.",lx:1.5,ly:12.8},
  {id:"mp",n:"MP Sports",x:4.2,y:12,w:2.8,d:2.2,h:1,t:"MP Sports",d2:"Corridas de rua.",lx:5.6,ly:13.1},
  {id:"lenk",n:"Lenk",x:8.2,y:11.4,w:2.4,d:2.4,h:1,t:"Lenk",d2:"Ótica parceira do clube.",lx:9.4,ly:12.6},
  {id:"cfsc",n:"CFSC",x:11.8,y:8,w:2.6,d:2.6,h:1.1,t:"CFSC",d2:"Parceiro de evento citado pelo clube.",lx:13.1,ly:9.3}
 ];
 let html="";const c=[5,5];
 B.slice(6).forEach(b=>{html+=`<path class="lk" d="M${pr(c[0],c[1],0)}L${pr(b.x+b.w/2,b.y+b.d/2,0)}"/>`});
 B.forEach(b=>{const{x,y,w,d,h}=b;const top=`M${pr(x,y,h)}L${pr(x+w,y,h)}L${pr(x+w,y+d,h)}L${pr(x,y+d,h)}Z`,left=`M${pr(x,y+d,0)}L${pr(x+w,y+d,0)}L${pr(x+w,y+d,h)}L${pr(x,y+d,h)}Z`,right=`M${pr(x+w,y,0)}L${pr(x+w,y+d,0)}L${pr(x+w,y+d,h)}L${pr(x+w,y,h)}Z`;
  const lp=pr(b.lx,b.ly,h).split(" ");html+=`<g class="bk ${b.fut?"fut":""}" data-id="${b.id}"><path d="${top}" pathLength="1"/><path d="${left}" pathLength="1"/><path d="${right}" pathLength="1"/>${b.id==="bsq"?`<text x="${lp[0]}" y="${+lp[1]-4}" text-anchor="middle">BSQ</text>`:""}</g>`});
 svg.innerHTML=html;
 const info=$("#info"),gs=$$(".bk",svg);
 const ch=$("#ecochips");ch.innerHTML=B.map(b=>`<button data-id="${b.id}" class="${b.fut?"fut":""}">${b.n}</button>`).join("");
 function pick(id){const b=B.find(x=>x.id===id);gs.forEach(g=>g.classList.toggle("sel",g.dataset.id===id));$$("button",ch).forEach(x=>x.classList.toggle("sel",x.dataset.id===id));info.innerHTML=`<div class="fade"><b>${b.t}</b><span>${b.d2}</span></div>`}
 gs.forEach(g=>g.onclick=()=>pick(g.dataset.id));$$("button",ch).forEach(x=>x.onclick=()=>pick(x.dataset.id));pick("bsq");
 const ps=gs.map(g=>$$("path",g));ps.forEach((a,i)=>a.forEach(p=>{if(!B[i].fut){p.style.strokeDasharray=1;p.style.strokeDashoffset=RM?0:1}}));
 let v=false;new IntersectionObserver(es=>v=es[0].isIntersecting,{rootMargin:"10% 0px"}).observe(svg);
 (function f(){if(v&&!RM){const r=svg.getBoundingClientRect(),p=clamp((innerHeight*.9-r.top)/(innerHeight*.55));ps.forEach((a,i)=>{if(B[i].fut)return;const q=clamp(p*1.7-i*.09);a.forEach(pa=>pa.style.strokeDashoffset=1-q)})}requestAnimationFrame(f)})();
}
/* ---------- fases ---------- */
{
 const F=[
  ["Empresários","force3","Pessoas que lideram, constroem, decidem, empreendem e performam. Não existe alta performance sem corpo regulado, mente clara e ambiente certo."],
  ["Mulheres","pilates4","Cuidar da mulher é um compromisso diário. Movimento, fisioterapia, pilates e recovery, em parceria com a Zeus e a Reformind."],
  ["Jovens","camp1","Training Camp: desenvolvimento atlético de 10 a 17 anos, com habilidades, coordenação, força, agilidade e consciência corporal."],
  ["Retorno ao esporte","ball","Com acompanhamento multiprofissional, cada etapa da recuperação e da evolução acontece com mais segurança, até o retorno ao esporte."]
 ];
 const ph=$("#fph"),fs=$("#fs");
 ph.innerHTML=F.map(f=>`<img src="img/${f[1]}.webp" alt="${f[0]}" loading="lazy">`).join("");
 fs.innerHTML=F.map(f=>`<div><button>${f[0]}</button><div class="fd"><div><p>${f[2]}</p></div></div></div>`).join("");
 function pick(i){$$("img",ph).forEach((m,j)=>m.classList.toggle("on",i===j));$$("#fs button").forEach((b,j)=>b.classList.toggle("sel",i===j));$$("#fs .fd").forEach((d,j)=>d.classList.toggle("open",i===j))}
 $$("#fs button").forEach((b,i)=>b.onclick=()=>pick(i));pick(0);
}
/* ---------- ingressos e prova social ---------- */
{
 const E=[["BSQ Experience Day","24.01.2026","Um dia para viver o clube."],["BSQ Culture Day","07.09.2026","Imersão, conexão e novos insights."],["Bosque Day","sábado","Treinos, recovery, café da manhã e música."],["5AM Club","sábado","Yoga, pilates e bate-papo para começar o dia com intenção."],["Café no Hub","Setembro Amarelo","Conversa sobre saúde física e mental e performance."],["Training Camp","10 a 17 anos","Três semanas de desenvolvimento atlético."],["QG Wellness","17 a 19.07","Paradisco Weekend, em Barra Grande."]];
 const tkr=$("#tkr");
 E.forEach(([n,d,t])=>{const k=el("div","tk",`<div class="mn"><small>${d}</small><div><b>${n}</b><span>${t}</span></div></div><div class="sb" role="button" tabindex="0" aria-label="Destacar canhoto">destaque</div>`);tkr.appendChild(k);
  const sb=$(".sb",k);let sx=0,dr=false;
  sb.addEventListener("pointerdown",e=>{dr=true;sx=e.clientX;sb.setPointerCapture(e.pointerId);sb.style.transition="none"});
  sb.addEventListener("pointermove",e=>{if(!dr)return;const dx=clamp(e.clientX-sx,0,90);sb.style.transform=`translate(${dx}px,${dx*.3}px) rotate(${dx*.12}deg)`});
  const end=e=>{if(!dr)return;dr=false;sb.style.transition="";const dx=e.clientX-sx;if(dx>46){sb.style.transform="";sb.classList.add("out");$(".mn small",k).textContent="canhoto destacado"}else sb.style.transform=""};
  sb.addEventListener("pointerup",end);sb.addEventListener("pointercancel",end);
  sb.addEventListener("click",()=>{if(!sb.classList.contains("out")){sb.classList.add("out");$(".mn small",k).textContent="canhoto destacado"}});
 });
 const Q=[
  ["Maryana Isabela","Google, 5 estrelas","out/2026","Treinamento dinâmico e personalizado.","https://www.google.com/maps/search/?api=1&query=-5.0638446,-42.8050222"],
  ["Talyta César, Local Guide","Google, 5 estrelas","set/2026","Excelente atendimento e professores excepcionais.","https://www.google.com/maps/search/?api=1&query=-5.0638446,-42.8050222"],
  ["@dracynthiaassiss","Instagram","28/10/2026","Melhor equipe de profissionais.","https://www.instagram.com/p/DfDivw_kcyn/"],
  ["@larilay3","Instagram","28/10/2026","Muito enriquecedor! Eu amei.","https://www.instagram.com/p/DfDivw_kcyn/"],
  ["@socorrinhamportela20","Instagram","28/10/2026","Equipe Top. A melhor do Nordeste.","https://www.instagram.com/p/DfDivw_kcyn/"],
  ["@_marcosotz","Instagram","15/10/2026","Lugar de paz.","https://www.instagram.com/p/Deh0Ym5y-1j/"],
  ["@karine_frota_ciclista","Instagram","15/10/2026","Meu CT.","https://www.instagram.com/p/Deh0Ym5y-1j/"],
  ["@manoelfortunaa","Instagram","ago/2026","Saúde, qualidade de vida e performance sendo construídas juntas.","https://www.instagram.com/p/Db_rdnmGEqW/"],
  ["@vinicius.oc","Instagram","ago/2026","Referência!","https://www.instagram.com/p/Db_rdnmGEqW/"]
 ];
 const pf=$("#pf");
 pf.innerHTML=Q.map(([n,s,d,t,u])=>`<div class="pfi"><q>${t}</q><cite>${n}</cite><small>${s}, ${d}</small><a class="lnk" href="${u}" target="_blank" rel="noopener">Ver o original</a></div>`).join("")+`<div class="pbar"><i id="pbi"></i></div><div class="note" id="pcn"></div>`;
 const it=$$(".pfi",pf);let ci=0,tm=0;const DUR=6500;
 function show(i){ci=(i+it.length)%it.length;it.forEach((x,j)=>x.classList.toggle("on",j===ci));$("#pcn").textContent=`${ci+1} de ${it.length}`;tm=performance.now()}
 show(0);let pv=false;new IntersectionObserver(es=>pv=es[0].isIntersecting).observe(pf);
 (function f(n){if(pv&&!RM){const p=(n-tm)/DUR;$("#pbi").style.width=clamp(p)*100+"%";if(p>=1)show(ci+1)}requestAnimationFrame(f)})(0);
 let sx=0;pf.addEventListener("pointerdown",e=>sx=e.clientX);pf.addEventListener("pointerup",e=>{const dx=e.clientX-sx;if(Math.abs(dx)>50)show(ci+(dx<0?1:-1))});
}
/* ---------- equipe ---------- */
{
 const T=[["Dr. Carlos Portela","drcarlos.portela"],["Dr. Kelson Gomes","drkelsongomes"],["Dra. Marina Medeiros","dramarinamedeirosps"],["Caio Silvestre","caiosilvestre"],["Fabrício Rocha","fabriciorocha.perfomance"],["Valdinar Souza","valdinar_souza_"],["Caio Freitas","caiofreitas.personal"],["Lucas Oliveira","proflucas.oliveiram"],["Aelito","aelitonperformance"],["Tiago Ivan","tiagoivan10"],["Arthur Ferreira","arthurferreira_personaltrainer"]];
 const tm=$("#team");
 T.forEach(([n,h])=>{const a=el("a","",`<span>${n}</span><span>@${h}</span>`);a.href="https://www.instagram.com/"+h+"/";a.target="_blank";a.rel="noopener";tm.appendChild(a)});
}
/* ---------- contato: painel de letras ---------- */
{
 const R=[["Segunda a sexta",[["05:30","12:00"],["15:00","22:00"]]],["Sábado",[["07:00","13:00"]]],["Domingo",null]];
 const fl=$("#flap"),cells=[];
 R.forEach(([lb,ls])=>{const g=el("div");g.appendChild(el("div","fr",`<div class="lb">${lb}</div>`));
  if(!ls){g.appendChild(el("div","fr",`<span style="font-size:20px;font-weight:200">Pausa para descanso</span>`))}
  else ls.forEach(([a,b])=>{const row=el("div","fr");row.style.marginBottom="4px";
   const add=t=>[...t].forEach(ch=>{const c=el("div","fc",`<span>${RM?ch:" "}</span>`);c._ch=ch;cells.push(c);row.appendChild(c)});
   add(a);row.appendChild(el("span","as","às"));add(b);g.appendChild(row)});
  fl.appendChild(g)});
 let done=false;new IntersectionObserver(es=>{if(es[0].isIntersecting&&!done&&!RM){done=true;
  cells.forEach((c,i)=>{const sp=$("span",c);if(!/\d/.test(c._ch)){sp.textContent=c._ch;return}let n=0;setTimeout(()=>{const iv=setInterval(()=>{n++;c.classList.remove("fl");void c.offsetWidth;c.classList.add("fl");sp.textContent=n>5?c._ch:"0123456789"[Math.random()*10|0];if(n>5)clearInterval(iv)},70)},i*25)});
 }},{threshold:.4}).observe(fl);
}
/* ---------- faq ---------- */
{
 const Fq=[
  ["Onde fica o clube?","O BSQ fica no Bosque Wellness, Av. Raul Lopes, 2355, bairro Fátima, em Teresina-PI."],
  ["Quais são os horários?","Segunda a sexta, das 5h30 às 12h e das 15h às 22h. Sábado, das 7h às 13h. Domingo é pausa para descanso."],
  ["O que é o BSQ?","Um clube exclusivo de performance, saúde e bem-estar, criado para quem lidera, constrói, decide, empreende e performa."],
  ["Como agendar uma visita?","Pelo WhatsApp do clube. Use o botão desta página e a mensagem já sai pronta."],
  ["O circuito sugerido é uma prescrição?","Não. É uma sugestão de experiência. Qualquer prescrição vem depois da avaliação com os profissionais do clube."],
  ["Existe espaço para jovens?","Sim. O Training Camp é o programa de desenvolvimento atlético para jovens de 10 a 17 anos."]
 ];
 $("#faq").innerHTML=Fq.map(([q,a])=>`<div class="it"><button>${q}<span class="pl2">${icon("plus")}</span></button><div class="bd"><div><p>${a}</p></div></div></div>`).join("");
 $$("#faq .it").forEach(it=>$("button",it).onclick=()=>it.classList.toggle("open"));
 $("#faqld").textContent=JSON.stringify({"@context":"https://schema.org","@type":"FAQPage",mainEntity:Fq.map(([q,a])=>({"@type":"Question",name:q,acceptedAnswer:{"@type":"Answer",text:a}}))});
}
if(RM){$$(".rv").forEach(e=>e.classList.add("in"))}
})();
