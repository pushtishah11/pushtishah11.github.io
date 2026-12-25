/* =========================================================
   pushti's dive: one continuous descent from surface to seafloor
   ========================================================= */
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer=window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const MAX_DEPTH=18; // open water limit

/* ---------- sections & zones ---------- */
const routes={'/':'p-home','/about':'p-about','/experience':'p-exp','/projects':'p-proj','/skills':'p-skills','/beyond':'p-beyond','/contact':'p-contact'};
const hashOf=Object.fromEntries(Object.entries(routes).map(([h,id])=>[id,'#'+h]));
// [depth m, zone name]
const ZONE={'p-home':[0,'surface'],'p-about':[3,'sunlight zone'],'p-exp':[6,'the reef'],'p-proj':[9,'drop-off'],'p-skills':[12,'blue water'],'p-beyond':[15,'twilight'],'p-contact':[18,'seafloor']};
const ids=Object.values(routes);
const sections=ids.map(id=>document.getElementById(id));

// zone tag above each heading
sections.forEach(sec=>{
  if(sec.id==='p-home')return;
  const [d,name]=ZONE[sec.id];
  const t=document.createElement('div');t.className='zone-tag';
  t.innerHTML=String(d).padStart(2,'0')+' m · <b>'+name+'</b>';
  sec.querySelector('.wrap').prepend(t);
});

/* ---------- router: hashes scroll to depth ---------- */
let firstRoute=true;
function route(){
  const h=location.hash.replace('#','')||'/';
  const id=routes[h];
  if(!id){firstRoute=false;return;}
  if(firstRoute&&h==='/'){firstRoute=false;return;}
  document.getElementById(id).scrollIntoView({behavior:(firstRoute||reduced)?'auto':'smooth'});
  firstRoute=false;
}
function navigate(h){ if(location.hash===h||(h==='#/'&&!location.hash)) route(); else location.hash=h; }
window.addEventListener('hashchange',route);
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#/"]');
  if(!a||e.metaKey||e.ctrlKey)return;
  e.preventDefault();navigate(a.getAttribute('href'));
});
route();

/* ---------- depth rail ---------- */
const ticks=document.getElementById('rail-ticks');
ids.forEach(id=>{
  const [d,name]=ZONE[id];
  const a=document.createElement('a');a.className='rail-tick';a.href=hashOf[id];a.dataset.id=id;
  a.style.top=(d/MAX_DEPTH*100)+'%';
  a.innerHTML='<span>'+d+' m · '+name+'</span>';
  a.setAttribute('aria-label','Go to '+name+', '+d+' meters');
  ticks.appendChild(a);
});

/* ---------- terminal ---------- */
const out=document.getElementById('term-out');
const input=document.getElementById('term-input');
const P='<span class="p">➜</span> <span class="c">~</span> ';

function lineTo(el,html){const d=document.createElement('div');d.className='term-line';d.innerHTML=html;el.appendChild(d);el.scrollTop=el.scrollHeight;}
function line(html){lineTo(out,html);}

function typeLine(html,cmd,done){
  if(reduced){line(P+'<span>'+cmd+'</span>');line(html);done&&done();return;}
  const d=document.createElement('div');d.className='term-line';d.innerHTML=P;out.appendChild(d);
  let i=0;const cur=document.createElement('span');cur.className='cursor';d.appendChild(cur);
  const t=setInterval(()=>{
    if(i<cmd.length){cur.insertAdjacentText('beforebegin',cmd[i++]);out.scrollTop=out.scrollHeight;}
    else{clearInterval(t);cur.remove();setTimeout(()=>{line(html);done&&done();},220);}
  },55);
}

function goto(h,print,after){print('<span class="m">opening ~'+h.replace('#/','/')+'…</span>');setTimeout(()=>{navigate(h);after&&after();},350);}
const CMDS={
  help:(p)=>p('<span class="m">available commands:</span>\n  <span class="c">whoami</span>      - who is this\n  <span class="c">now</span>         - what I\'m doing currently\n  <span class="c">home</span>        - back to start\n  <span class="c">about</span>       - the longer story\n  <span class="c">projects</span>    - jump to projects\n  <span class="c">experience</span>  - jump to experience\n  <span class="c">skills</span>      - the toolbox\n  <span class="c">beyond</span>      - life outside the editor\n  <span class="c">contact</span>     - how to reach me\n  <span class="c">resume</span>      - download my resume\n  <span class="c">ls</span>          - what\'s in here\n  <span class="c">dive</span>        - take a dive\n  <span class="c">ascend</span>      - back to the surface\n  <span class="c">torch</span>       - toggle your dive light\n  <span class="c">warriors</span>    - go dubs\n  <span class="c">shoot</span>       - take a shot\n  <span class="c">clear</span>       - clear terminal'),
  whoami:(p)=>p('Pushti Shah, AI engineer. Math–CS @ UC San Diego \'27. I build retrieval systems, ML pipelines, and products that ship.'),
  now:(p)=>p('<span class="p">Tutor, DSC 198 @ UC San Diego</span>, Fall 2026 to present. Previously AI Engineering Intern @ Paramount / CBS News (NYC, summer 2026).'),
  home:(p,after)=>goto('#/',p,after),
  about:(p,after)=>goto('#/about',p,after),
  projects:(p,after)=>goto('#/projects',p,after),
  experience:(p,after)=>goto('#/experience',p,after),
  skills:(p,after)=>goto('#/skills',p,after),
  beyond:(p,after)=>goto('#/beyond',p,after),
  contact:(p,after)=>goto('#/contact',p,after),
  resume:(p)=>{p('<span class="m">opening resume…</span>');window.open('resume/Pushti_Shah_Resume.pdf','_blank','noopener');},
  ls:(p)=>p('<span class="c">about/</span>  <span class="c">experience/</span>  <span class="c">projects/</span>  <span class="c">skills/</span>  <span class="c">beyond/</span>  <span class="c">contact/</span>  resume.pdf'),
  'ls projects':(p)=>p('<span class="m">~/projects</span>\n  nba-game-predictor/\n  visual-fashion-recommender/\n  rag-search-engine/\n  thyma/\n  leicester-city-analytics/\n  networking-followup-automation/\n  autotask-extension/\n  http-chat-server-c/\n  sha256-pwcrack-c/\n  skill-clustering-engine/'),
  'cat resume':(p)=>CMDS.resume(p),
  'cat resume.pdf':(p)=>CMDS.resume(p),
  'sudo hire pushti':(p)=>p('<span class="m">[sudo] password for recruiter: ********</span>\n<span class="p">access granted.</span> sending offer letter to pushah@ucsd.edu…'),
  ascend:(p)=>{p('<span class="m">ascending slowly… safety stop at 5 m</span>');ascend();},
  torch:(p)=>{p(setTorch()?'torch on. move your cursor around down deep.':'torch off.');},
  warriors:(p)=>p('Dub Nation forever. Go Warriors! 🏀 (try `shoot`)'),
  shoot:(p)=>{const m=shoot(null);p(m?'<span class="p">swish.</span> '+fgText()+' (underwater, no less)':'<span class="m">rimmed out.</span> '+fgText()+'. run it back?');},
  dive:(p)=>{
    const steps=['<span class="m">checking gear… tank ok, regulator ok</span>','descending…','  5 m  · sunlight starts to fade','  10 m · it gets colder and quieter','  18 m · max depth for Open Water. stay calm, breathe slow','<span class="p">ascending slowly… surface. all good.</span>'];
    steps.forEach((s,i)=>setTimeout(()=>p(s),reduced?0:i*450));
  },
  clear:(p,_,el)=>{el.innerHTML='';}
};
function runCmd(v,el,after){
  const p=(h)=>lineTo(el,h);
  lineTo(el,P+v.replace(/</g,'&lt;'));
  const fn=CMDS[v];
  fn?fn(p,after,el):p('<span class="m">command not found: '+v.replace(/</g,'&lt;')+'. try `help`</span>');
}

input.addEventListener('keydown',e=>{
  if(e.key!=='Enter')return;
  const v=input.value.trim().toLowerCase();
  if(!v)return;
  runCmd(v,out);
  input.value='';
});
document.querySelector('#p-home .term-body').addEventListener('click',()=>input.focus());

/* ---------- drop-down console ---------- */
const qterm=document.getElementById('qterm');
const qout=document.getElementById('qterm-out');
const qinput=document.getElementById('qterm-input');
const qbtn=document.getElementById('qterm-toggle');
let qintro=false;
function qtoggle(force){
  const open=typeof force==='boolean'?force:!qterm.classList.contains('open');
  qterm.classList.toggle('open',open);
  qterm.setAttribute('aria-hidden',String(!open));
  if(open){
    if(!qintro){lineTo(qout,'<span class="m">console ready. type `help`, or a page name to jump there.</span>');qintro=true;}
    setTimeout(()=>qinput.focus(),120);
  } else {qinput.blur();}
}
qbtn.addEventListener('click',()=>qtoggle());
document.addEventListener('keydown',e=>{
  if(e.key==='`' && document.activeElement!==input && document.activeElement!==qinput){e.preventDefault();qtoggle();}
  if(e.key==='Escape' && qterm.classList.contains('open')) qtoggle(false);
});
qinput.addEventListener('keydown',e=>{
  if(e.key!=='Enter')return;
  const v=qinput.value.trim().toLowerCase();
  if(!v)return;
  runCmd(v,qout,()=>qtoggle(false));
  qinput.value='';
});

/* intro sequence */
typeLine('Pushti Shah, AI engineer.\n<span class="m">Math–CS @ UC San Diego · Data Science minor · class of 2027</span>',
 'whoami',()=>{
  setTimeout(()=>{
    typeLine('<span class="p">Tutor, DSC 198 @ UC San Diego</span> <span class="m">· fall 2026 – present</span>\n<span class="m">prev: AI Engineering Intern @ Paramount / CBS News · LLM extraction, risk scoring & video indexing</span>',
     'now',()=>{
       setTimeout(()=>line('<span class="m">type `help` to explore ↴</span>'),400);
     });
  },500);
});


/* ---------- bubbles ---------- */
if(!reduced){
  const b=document.getElementById('bubbles');
  for(let i=0;i<14;i++){
    const s=document.createElement('span');s.className='bubble';
    const d=7+Math.random()*14;
    s.style.cssText='left:'+(Math.random()*100)+'%;width:'+d+'px;height:'+d+'px;animation-duration:'+(14+Math.random()*16)+'s;animation-delay:-'+(Math.random()*24)+'s';
    b.appendChild(s);
  }
}



/* ---------- dive engine ---------- */
const $=id=>document.getElementById(id);
const root=document.documentElement;
const navLinks=[...document.querySelectorAll('.nav-links a')];
const critters=[...document.querySelectorAll('.critter')];
const hooks=[],resizers=[]; // features register here

let tops=[],depth=0,maxDepth=0,curIdx=0;
function measure(){tops=sections.map(s=>s.getBoundingClientRect().top+scrollY);}

function computeDepth(){
  const vh=innerHeight,max=root.scrollHeight-vh,y=scrollY;
  if(y>=max-2)return [MAX_DEPTH,sections.length-1];
  const pos=y+vh*.35;
  let i=0;while(i<tops.length-1&&pos>=tops[i+1])i++;
  const d0=ZONE[ids[i]][0];
  const last=i===tops.length-1;
  const d1=last?MAX_DEPTH:ZONE[ids[i+1]][0];
  const f=i===0?y/Math.max(1,tops[1]-vh*.35):(pos-tops[i])/Math.max(1,(last?max+vh*.35:tops[i+1])-tops[i]);
  return [d0+(d1-d0)*Math.min(1,Math.max(0,f)),i];
}

// water colour by depth
const STOPS=[[0,[20,98,122]],[.2,[13,68,88]],[.5,[8,42,58]],[.8,[4,20,30]],[1,[2,8,14]]];
function water(t){
  for(let k=1;k<STOPS.length;k++){
    if(t<=STOPS[k][0]){const [a,ca]=STOPS[k-1],[b,cb]=STOPS[k];const u=(t-a)/(b-a);
      return 'rgb('+ca.map((c,j)=>Math.round(c+(cb[j]-c)*u)).join(',')+')';}
  }
  return 'rgb(2,8,14)';
}
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));

function update(){
  [depth,curIdx]=computeDepth();
  maxDepth=Math.max(maxDepth,depth);
  const t=depth/MAX_DEPTH;
  root.style.setProperty('--water',water(t));
  root.style.setProperty('--glow',(.35*(1-t)**2).toFixed(3));
  root.style.setProperty('--ray',(.5*(1-t)**1.5).toFixed(3));
  root.style.setProperty('--bub',(1-t*.6).toFixed(3));
  root.style.setProperty('--fish',clamp(1-Math.abs(depth-5)/5).toFixed(3));
  root.style.setProperty('--dark',clamp((depth-12)/4).toFixed(3));
  const h=hashOf[ids[curIdx]].replace('#','');
  navLinks.forEach(a=>a.classList.toggle('on',a.dataset.r===h));
  if(!reduced){
    critters.forEach(c=>{const r=c.parentElement.getBoundingClientRect();c.style.setProperty('--cx',(r.top/innerHeight*-90).toFixed(1)+'px');});
  }
  hooks.forEach(fn=>fn());
}
let tick=false;
function onScroll(){if(!tick){tick=true;requestAnimationFrame(()=>{update();tick=false;});}}
addEventListener('scroll',onScroll,{passive:true});
addEventListener('resize',()=>{measure();resizers.forEach(fn=>fn());update();});
addEventListener('load',()=>{measure();update();});

/* ---------- dive computer ---------- */
const dc=document.querySelector('.dc');
const depthEl=$('depth-n'),tempEl=$('temp-n'),zoneEl=$('zone-n'),diver=$('diver'),msgEl=$('dc-msg');
const tickEls=[...document.querySelectorAll('.rail-tick')];
hooks.push(()=>{
  const id=ids[curIdx];
  depthEl.textContent=depth.toFixed(1);
  tempEl.textContent=Math.round(22-depth*.35);
  zoneEl.textContent=ZONE[id][1];
  diver.style.top=(depth/MAX_DEPTH*100)+'%';
  tickEls.forEach(a=>a.classList.toggle('on',a.dataset.id===id));
});
let msgT;
function say(text,ms=2600){msgEl.textContent=text;msgEl.classList.add('show');clearTimeout(msgT);msgT=setTimeout(()=>msgEl.classList.remove('show'),ms);}

function ascend(){say('ascending slowly… safety stop at 5 m',3000);window.scrollTo({top:0,behavior:reduced?'auto':'smooth'});}
$('ascend-btn').addEventListener('click',ascend);

/* ---------- air & bottom time ---------- */
const airFill=$('air-fill'),airEl=$('air-n');
let air=200,bottom=0,lowWarned=false,outWarned=false;
setInterval(()=>{
  if(document.hidden)return;
  if(depth>.5){
    bottom++;
    air=Math.max(0,air-(.5+depth*.05));
    if(air<50&&!lowWarned){lowWarned=true;say('low on air · ascend, or just email me',6000);}
    if(air===0&&!outWarned){outWarned=true;say("out of air. good thing this is a website",6000);}
  } else {
    air=Math.min(200,air+12);
    if(air>120){lowWarned=false;outWarned=false;}
  }
  airEl.textContent=Math.round(air);
  airFill.style.width=(air/2)+'%';
  dc.classList.toggle('low',air<50);
},1000);

/* ---------- marine snow + bubble bursts (canvas) ---------- */
const cv=$('snow'),cx=cv.getContext('2d');
let W=0,H=0,DPR=1;
function sizeCanvas(){DPR=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;cx.setTransform(DPR,0,0,DPR,0,0);}
sizeCanvas();resizers.push(sizeCanvas);
const snow=Array.from({length:80},()=>({x:Math.random(),y:Math.random(),r:.6+Math.random()*1.6,v:.00012+Math.random()*.00035,w:Math.random()*6.28}));
const pops=[];
function burst(x,y,n=7){if(reduced)return;for(let i=0;i<n;i++)pops.push({x:x+(Math.random()-.5)*16,y,r:2+Math.random()*5,vy:-(.6+Math.random()*1.3),w:Math.random()*6.28,life:1});}
let lastTrail=0;
addEventListener('pointermove',e=>{
  if(reduced||depth<1||e.pointerType!=='mouse')return;
  const now=performance.now();
  if(now-lastTrail>160&&Math.random()<.35){lastTrail=now;pops.push({x:e.clientX,y:e.clientY,r:1.5+Math.random()*2,vy:-.7,w:0,life:.8});}
},{passive:true});
addEventListener('pointerdown',e=>{if(!e.target.closest('a,button,input'))burst(e.clientX,e.clientY);});
function draw(){
  cx.clearRect(0,0,W,H);
  const t=depth/MAX_DEPTH;
  if(t>.15){
    cx.fillStyle='rgba(210,235,240,'+(Math.min(1,(t-.15)*1.4)*.5)+')';
    for(const p of snow){p.y+=p.v;p.w+=.01;if(p.y>1){p.y=0;p.x=Math.random();}
      cx.beginPath();cx.arc(p.x*W+Math.sin(p.w)*8,p.y*H,p.r,0,6.28);cx.fill();}
  }
  for(let i=pops.length-1;i>=0;i--){const b=pops[i];
    b.y+=b.vy;b.vy-=.02;b.w+=.08;b.life-=.006;
    if(b.life<=0||b.y<-20){pops.splice(i,1);continue;}
    cx.strokeStyle='rgba(200,250,245,'+(b.life*.8)+')';cx.lineWidth=1.2;
    cx.beginPath();cx.arc(b.x+Math.sin(b.w)*3,b.y,b.r,0,6.28);cx.stroke();}
  requestAnimationFrame(draw);
}
if(!reduced)requestAnimationFrame(draw);

/* ---------- torch ---------- */
const torchBtn=$('torch-btn'),torch=$('torch');
let torchOn=false,tipShown=false;
function setTorch(v){
  torchOn=typeof v==='boolean'?v:!torchOn;
  document.body.classList.toggle('torch-on',torchOn);
  torchBtn.setAttribute('aria-pressed',String(torchOn));
  if(torchOn&&depth<10)say('torch on. it kicks in below 12 m');
  return torchOn;
}
torchBtn.addEventListener('click',()=>setTorch());
addEventListener('pointermove',e=>{
  if(torchOn){torch.style.setProperty('--mx',e.clientX+'px');torch.style.setProperty('--my',e.clientY+'px');}
},{passive:true});
hooks.push(()=>{if(!tipShown&&finePointer&&depth>13&&!torchOn){tipShown=true;say("it's getting dark down here. try the torch",5000);}});

/* ---------- specimens: projects you discover on the way down ---------- */
const specs=[...document.querySelectorAll('#p-proj .card')];
const specEl=$('spec-n');
let found=0;
specEl.textContent='0/'+specs.length;
specs.forEach((c,i)=>{
  const tag=document.createElement('span');tag.className='spec-id';tag.textContent='SP-'+String(i+1).padStart(2,'0');
  c.appendChild(tag);
  c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();c.style.setProperty('--gx',(e.clientX-r.left)+'px');c.style.setProperty('--gy',(e.clientY-r.top)+'px');});
  c.addEventListener('pointerenter',()=>discover(c));
});
function discover(c){
  if(c.classList.contains('found'))return;
  c.classList.add('found','just-found');
  found++;
  specEl.textContent=found+'/'+specs.length;
  const name=c.querySelector('h3').textContent.split(':')[0];
  say(found===specs.length?'full survey: every specimen found 🐙':'new specimen: '+name);
  if(found===specs.length)burst(innerWidth/2,innerHeight/2,26);
}
const seen=new Map();
const io=new IntersectionObserver(es=>es.forEach(e=>{
  if(e.isIntersecting){seen.set(e.target,setTimeout(()=>discover(e.target),900));}
  else{clearTimeout(seen.get(e.target));}
}),{threshold:.75});
specs.forEach(c=>io.observe(c));

/* ---------- hoops easter egg ---------- */
let att=+(localStorage.getItem('fgA')||0),mk=+(localStorage.getItem('fgM')||0);
function fgText(){return mk+'/'+att;}
const fgEl=$('fg');
function showFg(){if(fgEl)fgEl.textContent=fgText()+(att?' · '+Math.round(mk/att*100)+'%':'');}
showFg();
const HOOP='<svg viewBox="0 0 90 80"><rect x="10" y="0" width="70" height="44" rx="3" fill="rgba(255,255,255,.12)" stroke="#e0eaec" stroke-width="2"/><rect x="32" y="16" width="26" height="20" fill="none" stroke="#e0eaec" stroke-width="2"/><g stroke="#e0eaec" stroke-width="1.4" opacity=".8"><path d="M27 46 L33 74 M37 46 L39 74 M45 46 L45 74 M53 46 L51 74 M63 46 L57 74 M30 58 H60 M33 70 H57"/></g><ellipse cx="45" cy="46" rx="20" ry="4" fill="none" stroke="#f08a3c" stroke-width="3.5"/></svg>';
function shoot(fromEl){
  const make=Math.random()<.62;
  att++;if(make)mk++;
  localStorage.setItem('fgA',att);localStorage.setItem('fgM',mk);
  showFg();
  const r=fromEl?fromEl.getBoundingClientRect():{left:60,top:innerHeight-120,width:0};
  const sx=r.left+r.width/2,sy=r.top;
  const hx=Math.min(innerWidth-70,sx+(innerWidth>700?300:120)),hy=Math.max(110,sy-240);
  const label=document.createElement('div');label.className='swish'+(make?'':' miss');
  label.textContent=make?'swish.':'rimmed out.';
  label.style.left=(hx-40)+'px';label.style.top=(hy-70)+'px';
  if(reduced){document.body.appendChild(label);setTimeout(()=>label.remove(),1400);return make;}
  const hoop=document.createElement('div');hoop.className='hoop';hoop.innerHTML=HOOP;
  hoop.style.left=(hx-45)+'px';hoop.style.top=(hy-46)+'px';
  const ball=document.createElement('div');ball.className='ball';ball.textContent='🏀';
  document.body.append(hoop,ball);
  const ex=make?hx:hx+(Math.random()<.5?-22:22),ey=hy-10,apex=170,frames=[];
  for(let k=0;k<=24;k++){const u=k/24;frames.push({transform:'translate('+(sx+(ex-sx)*u-17)+'px,'+(sy+(ey-sy)*u-4*apex*u*(1-u)-17)+'px) rotate('+(u*540)+'deg)'});}
  const dir=ex<hx?-1:1;
  frames.push(make?{transform:'translate('+(ex-17)+'px,'+(ey+70)+'px) rotate(600deg)',opacity:1}
                  :{transform:'translate('+(ex-17+dir*90)+'px,'+(ey+150)+'px) rotate(700deg)',opacity:0});
  // slower than on land: it's underwater
  ball.animate(frames,{duration:1500,easing:'linear',fill:'forwards'}).onfinish=()=>{
    document.body.appendChild(label);
    if(make)burst(hx,hy+20,12);
    setTimeout(()=>{ball.remove();hoop.style.opacity=0;label.remove();},1100);
    setTimeout(()=>hoop.remove(),1500);
  };
  return make;
}
const shootBtn=$('shoot-btn');
if(shootBtn)shootBtn.addEventListener('click',()=>shoot(shootBtn));

/* ---------- the visitor's dive log ---------- */
const logbook=$('logbook');
let logVisible=false;
$('lb-date').textContent=new Date().toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});
function fillLog(){
  $('lb-time').textContent=Math.floor(bottom/60)+':'+String(bottom%60).padStart(2,'0');
  $('lb-depth').textContent=maxDepth.toFixed(1)+' m';
  $('lb-spec').textContent=found+'/'+specs.length;
  $('lb-shots').textContent=fgText();
  const miss=specs.length-found;
  $('lb-note').textContent=miss===0
    ?"full survey. you've seen everything down here, so the only thing left is to say hi."
    :'you swam past '+miss+' specimen'+(miss>1?'s':'')+' on the way down. they\u2019re back at the drop-off (9 m), or just ask me about them.';
}
new IntersectionObserver(es=>es.forEach(e=>{
  logVisible=e.isIntersecting;
  if(logVisible){fillLog();setTimeout(()=>logbook.classList.add('stamped'),500);}
}),{threshold:.5}).observe(logbook);
setInterval(()=>{if(logVisible)fillLog();},1000);

/* ---------- boot ---------- */
measure();update();
