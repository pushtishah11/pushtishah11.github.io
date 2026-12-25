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
  e.preventDefault();
  if(a.hasAttribute('data-dive')){diveIn();return;}
  navigate(a.getAttribute('href'));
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
  help:(p)=>p('<span class="m">available commands:</span>\n  <span class="c">whoami</span>      - who is this\n  <span class="c">now</span>         - what I\'m doing currently\n  <span class="c">home</span>        - back to start\n  <span class="c">about</span>       - the longer story\n  <span class="c">projects</span>    - jump to projects\n  <span class="c">experience</span>  - jump to experience\n  <span class="c">skills</span>      - the toolbox\n  <span class="c">beyond</span>      - life outside the editor\n  <span class="c">contact</span>     - how to reach me\n  <span class="c">resume</span>      - download my resume\n  <span class="c">ls</span>          - what\'s in here\n  <span class="c">dive</span>        - take a dive\n  <span class="c">ascend</span>      - back to the surface\n  <span class="c">torch</span>       - toggle your dive light\n  <span class="c">warriors</span>    - go dubs\n  <span class="c">shoot</span>       - open the pool court\n  <span class="c">clear</span>       - clear terminal'),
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
  shoot:(p,after)=>{p('<span class="m">opening the pool court…</span> drag back from the ball and let go.');setTimeout(()=>{after&&after();openCourt();},300);},
  dive:(p,after)=>{
    p('<span class="m">checking gear… tank ok, regulator ok</span>');
    setTimeout(()=>{p('<span class="p">descending…</span>');after&&after();diveIn();},reduced?0:450);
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
  if(!v){runCmd('dive',out);return;} // empty enter = dive in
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
       setTimeout(()=>line('<span class="m">type</span> <span class="c">dive</span> <span class="m">or press enter to descend ↴ · `help` for everything else</span>'),400);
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

// the way in: from the surface terminal down to the first zone
const splash=$('splash');
for(let i=0;i<22;i++){const b=document.createElement('i');const d=6+Math.random()*22;
  b.style.cssText='left:'+(Math.random()*100)+'%;top:'+(30+Math.random()*70)+'%;width:'+d+'px;height:'+d+'px;animation-delay:'+(Math.random()*.5).toFixed(2)+'s';
  splash.appendChild(b);}
let diving=false;
function diveIn(){
  const target=document.getElementById('p-about');
  say('descending…',2200);
  if(reduced){target.scrollIntoView();return;}
  if(diving)return;diving=true;
  splash.classList.remove('go');void splash.offsetWidth;splash.classList.add('go');
  // jump while the screen is under water, so it feels like sinking, not scrolling
  setTimeout(()=>{root.style.scrollBehavior='auto';target.scrollIntoView();root.style.scrollBehavior='';},620);
  setTimeout(()=>{splash.classList.remove('go');diving=false;},1500);
}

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
const specs=[...document.querySelectorAll('#p-proj .specimen')];
const specEl=$('spec-n');
let found=0;
specEl.textContent='0/'+specs.length;
specs.forEach((c,i)=>{
  c.querySelector('.spec-no').textContent='SP-'+String(i+1).padStart(2,'0');
  c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();c.style.setProperty('--gx',(e.clientX-r.left)+'px');c.style.setProperty('--gy',(e.clientY-r.top)+'px');});
  c.addEventListener('pointerenter',()=>discover(c));
});
function discover(c){
  if(c.classList.contains('found'))return;
  c.classList.add('found','just-found');
  found++;
  specEl.textContent=found+'/'+specs.length;
  lightStrips();
  const name=c.querySelector('h3').textContent.split(':')[0];
  say(found===specs.length?'full survey: every specimen found 🐙':'new specimen: '+name);
  if(found===specs.length)burst(innerWidth/2,innerHeight/2,26);
}
// sticker strip: a silhouette per specimen that lights up when found
const strips=[];
function buildStrip(el,size){
  const items=specs.map((c,i)=>{
    const src=c.querySelector('.spec-art svg,.spec-icon');
    const b=document.createElement('button');b.type='button';b.className='sticker';
    const name=c.querySelector('h3').textContent.split(':')[0];
    b.setAttribute('aria-label',name+' (not found yet)');b.title=name;
    if(src){const svg=src.cloneNode(true);svg.removeAttribute('class');svg.setAttribute('width',size);svg.setAttribute('height',size);b.appendChild(svg);}
    b.addEventListener('click',()=>{c.scrollIntoView({behavior:reduced?'auto':'smooth',block:'center'});});
    el.appendChild(b);return b;
  });
  strips.push(items);
}
function lightStrips(){specs.forEach((c,i)=>{const on=c.classList.contains('found');strips.forEach(items=>{const b=items[i];if(b.classList.contains('lit')!==on){b.classList.toggle('lit',on);b.setAttribute('aria-label',b.title+(on?' (found)':' (not found yet)'));}});});}
buildStrip($('dc-strip'),13);
buildStrip($('lb-strip'),26);
const seen=new Map();
const io=new IntersectionObserver(es=>es.forEach(e=>{
  if(e.isIntersecting){seen.set(e.target,setTimeout(()=>discover(e.target),900));}
  else{clearTimeout(seen.get(e.target));}
}),{threshold:.75});
specs.forEach(c=>io.observe(c));

/* ---------- hoops: an underwater pool court ---------- */
let att=+(localStorage.getItem('fgA')||0),mk=+(localStorage.getItem('fgM')||0);
function fgText(){return mk+'/'+att;}
const fgEl=$('fg');
function showFg(){
  const t=fgText()+(att?' · '+Math.round(mk/att*100)+'%':'');
  if(fgEl)fgEl.textContent=t;
  $('court-fg').textContent='FG '+t;
}
const court=$('court'),ccv=$('court-cv'),cc=ccv.getContext('2d'),courtMsg=$('court-msg');
const CW=720,CH=420,FLOOR=396,RIM_Y=170,RIM_F=556,RIM_B=616,BB_X=628,BB_TOP=96,BB_BOT=196,BR=13,PX_FT=17;
const G=640,DRAG=.38,REST=.55; // underwater: lighter gravity, water drag
let ball=null,aim=null,shot=null,courtRAF=0,lastT=0,courtOpen=false;
function sizeCourt(){const d=Math.min(2,devicePixelRatio||1);ccv.width=CW*d;ccv.height=CH*d;cc.setTransform(d,0,0,d,0,0);}
function newSpot(){
  const x=70+Math.random()*(RIM_F-170);
  ball={x,y:FLOOR-BR,vx:0,vy:0,rot:0,trail:[]};shot=null;
  const ft=Math.round((RIM_F+30-x)/PX_FT);
  courtMsg.textContent='new spot · '+ft+' ft'+(ft>=24?' (that\u2019s a three)':'');
}
function openCourt(){
  court.hidden=false;courtOpen=true;sizeCourt();newSpot();
  document.body.classList.add('court-open');
  $('court-close').focus();
  lastT=performance.now();cancelAnimationFrame(courtRAF);courtRAF=requestAnimationFrame(courtLoop);
}
function closeCourt(){court.hidden=true;courtOpen=false;cancelAnimationFrame(courtRAF);document.body.classList.remove('court-open');if(shootBtn)shootBtn.focus();}
$('court-close').addEventListener('click',closeCourt);
court.addEventListener('click',e=>{if(e.target===court)closeCourt();});
document.addEventListener('keydown',e=>{if(courtOpen&&e.key==='Escape'){e.stopPropagation();closeCourt();}},true);

function toCourt(e){const r=ccv.getBoundingClientRect();return {x:(e.clientX-r.left)*CW/r.width,y:(e.clientY-r.top)*CH/r.height};}
ccv.addEventListener('pointerdown',e=>{
  if(shot)return;
  const p=toCourt(e);
  if(Math.hypot(p.x-ball.x,p.y-ball.y)>70)return;
  aim={x:p.x,y:p.y};ccv.setPointerCapture(e.pointerId);
});
ccv.addEventListener('pointermove',e=>{if(aim){const p=toCourt(e);aim.x=p.x;aim.y=p.y;}});
ccv.addEventListener('pointerup',e=>{
  if(!aim)return;
  let vx=(ball.x-aim.x)*4.4,vy=(ball.y-aim.y)*4.4;
  const sp=Math.hypot(vx,vy),MAX=980;
  if(sp>MAX){vx*=MAX/sp;vy*=MAX/sp;}
  aim=null;
  if(sp<60)return; // too gentle, treat as a tap
  ball.vx=vx;ball.vy=vy;
  shot={t:0,made:false,touched:false,board:false,from:ball.x,drift:(Math.random()-.5)*40,done:false};
  courtMsg.textContent='';
});

function hitPoint(px,py){
  const dx=ball.x-px,dy=ball.y-py,d=Math.hypot(dx,dy),min=BR+3;
  if(d>=min||d===0)return false;
  const nx=dx/d,ny=dy/d;ball.x=px+nx*min;ball.y=py+ny*min;
  const vn=ball.vx*nx+ball.vy*ny;
  if(vn<0){ball.vx-=(1+REST)*vn*nx;ball.vy-=(1+REST)*vn*ny;}
  return true;
}
function step(dt){
  const py=ball.y;
  ball.vy+=G*dt;ball.vx+=shot.drift*dt;
  ball.vx*=1-DRAG*dt;ball.vy*=1-DRAG*dt;
  ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;ball.rot+=ball.vx*dt/BR;
  if(hitPoint(RIM_F,RIM_Y)||hitPoint(RIM_B,RIM_Y))shot.touched=true;
  if(ball.x+BR>BB_X&&ball.x<BB_X+10&&ball.y>BB_TOP&&ball.y<BB_BOT){ball.x=BB_X-BR;ball.vx=-Math.abs(ball.vx)*.6;shot.board=true;}
  if(!shot.made&&py<RIM_Y&&ball.y>=RIM_Y&&ball.x>RIM_F+2&&ball.x<RIM_B-2&&ball.vy>0){shot.made=true;}
  if(ball.y>FLOOR-BR){ball.y=FLOOR-BR;ball.vy*=-.45;ball.vx*=.75;}
  if(ball.x<BR){ball.x=BR;ball.vx=Math.abs(ball.vx)*.5;}
}
function finishShot(){
  shot.done=true;
  const ft=Math.round((RIM_F+30-shot.from)/PX_FT);
  att++;if(shot.made)mk++;
  localStorage.setItem('fgA',att);localStorage.setItem('fgM',mk);
  recordShot(ft,shot.made);
  showFg();
  const kind=!shot.made?(shot.touched?'rimmed out.':shot.board?'off the glass, no good.':'airball. the current got it.')
    :(!shot.touched&&!shot.board?'swish.':shot.board?'bank shot.':'in off the rim.');
  courtMsg.textContent=kind+(shot.made&&ft>=24?' that\u2019s a three.':'');
  if(shot.made&&!reduced)burst(innerWidth/2,innerHeight/2,10);
  setTimeout(()=>{if(courtOpen)newSpot();},1300);
}
function courtLoop(now){
  const dt=Math.min(.033,(now-lastT)/1000);lastT=now;
  if(shot&&!shot.done){
    for(let i=0;i<4;i++)step(dt/4);
    shot.t+=dt;
    if(!reduced&&Math.random()<.5)ball.trail.push({x:ball.x,y:ball.y,r:1.5+Math.random()*2.5,l:1});
    const resting=ball.y>=FLOOR-BR-1&&Math.hypot(ball.vx,ball.vy)<40;
    if(resting||shot.t>5||ball.x>CW+40)finishShot();
  }
  drawCourt();
  courtRAF=requestAnimationFrame(courtLoop);
}
function drawCourt(){
  const g=cc.createLinearGradient(0,0,0,CH);g.addColorStop(0,'#0c4253');g.addColorStop(1,'#061a24');
  cc.fillStyle=g;cc.fillRect(0,0,CW,CH);
  // light rays
  cc.fillStyle='rgba(150,235,230,.05)';
  for(let i=0;i<5;i++){cc.beginPath();cc.moveTo(80+i*150,0);cc.lineTo(140+i*150,0);cc.lineTo(40+i*150,CH);cc.lineTo(0+i*150,CH);cc.fill();}
  // floor + three-point mark
  cc.fillStyle='#0a2a35';cc.fillRect(0,FLOOR,CW,CH-FLOOR);
  cc.strokeStyle='rgba(142,197,240,.35)';cc.setLineDash([4,6]);cc.beginPath();
  const three=RIM_F+30-24*PX_FT;cc.moveTo(three,FLOOR+2);cc.lineTo(three,FLOOR+18);cc.stroke();cc.setLineDash([]);
  cc.fillStyle='rgba(142,197,240,.5)';cc.font='11px IBM Plex Mono, monospace';cc.fillText('3PT',three-12,FLOOR+20);
  // backboard, pole, square
  cc.fillStyle='#0f3a48';cc.fillRect(BB_X+10,BB_TOP+30,8,FLOOR-BB_TOP-30);
  cc.fillStyle='rgba(255,255,255,.10)';cc.strokeStyle='#e0eaec';cc.lineWidth=2.5;
  cc.fillRect(BB_X,BB_TOP,10,BB_BOT-BB_TOP);cc.strokeRect(BB_X,BB_TOP,10,BB_BOT-BB_TOP);
  // net
  cc.strokeStyle='rgba(224,234,236,.7)';cc.lineWidth=1.3;cc.beginPath();
  for(let i=0;i<=4;i++){const x=RIM_F+i*(RIM_B-RIM_F)/4;cc.moveTo(x,RIM_Y);cc.lineTo(RIM_F+10+i*(RIM_B-RIM_F-20)/4,RIM_Y+40);}
  cc.moveTo(RIM_F+4,RIM_Y+14);cc.lineTo(RIM_B-4,RIM_Y+14);cc.moveTo(RIM_F+8,RIM_Y+28);cc.lineTo(RIM_B-8,RIM_Y+28);cc.stroke();
  // rim
  cc.strokeStyle='#f08a3c';cc.lineWidth=4;cc.beginPath();cc.moveTo(RIM_F,RIM_Y);cc.lineTo(BB_X,RIM_Y);cc.stroke();
  // bubbles behind the ball
  for(let i=ball.trail.length-1;i>=0;i--){const b=ball.trail[i];b.y-=.6;b.l-=.02;if(b.l<=0){ball.trail.splice(i,1);continue;}
    cc.strokeStyle='rgba(200,250,245,'+b.l*.7+')';cc.lineWidth=1;cc.beginPath();cc.arc(b.x,b.y,b.r,0,6.28);cc.stroke();}
  // aim
  if(aim){
    const dx=ball.x-aim.x,dy=ball.y-aim.y,pw=Math.min(1,Math.hypot(dx,dy)*4.4/980);
    cc.strokeStyle='rgba(63,208,192,.9)';cc.lineWidth=2;cc.setLineDash([6,6]);cc.beginPath();
    cc.moveTo(ball.x,ball.y);cc.lineTo(ball.x+dx*.9,ball.y+dy*.9);cc.stroke();cc.setLineDash([]);
    cc.strokeStyle='rgba(63,208,192,.35)';cc.beginPath();cc.arc(ball.x,ball.y,BR+8,-1.57,-1.57+pw*6.28);cc.lineWidth=3;cc.stroke();
  }
  // ball
  cc.save();cc.translate(ball.x,ball.y);cc.rotate(ball.rot);
  cc.fillStyle='#e07a34';cc.beginPath();cc.arc(0,0,BR,0,6.28);cc.fill();
  cc.strokeStyle='#5a2a10';cc.lineWidth=1.4;cc.beginPath();
  cc.moveTo(-BR,0);cc.lineTo(BR,0);cc.moveTo(0,-BR);cc.lineTo(0,BR);
  cc.moveTo(-BR*.7,-BR*.7);cc.quadraticCurveTo(-BR*.15,0,-BR*.7,BR*.7);
  cc.moveTo(BR*.7,-BR*.7);cc.quadraticCurveTo(BR*.15,0,BR*.7,BR*.7);cc.stroke();
  cc.restore();
  if(!shot&&!aim){cc.fillStyle='rgba(224,234,236,.55)';cc.font='12px IBM Plex Mono, monospace';cc.fillText('drag back from the ball ↶',Math.max(10,ball.x-40),ball.y-28);}
}
// shot chart: every attempt, plotted by distance and a random angle (top-down)
let shots=[];try{shots=JSON.parse(localStorage.getItem('fgShots')||'[]');}catch(e){shots=[];}
function drawChart(){
  const g=$('chart-dots');g.innerHTML='';
  let threes=0,threesM=0;
  shots.forEach(s=>{
    const r=s.ft*5.2,x=186-Math.cos(s.a)*r,y=60+Math.sin(s.a)*r;
    if(s.ft>=24){threes++;if(s.m)threesM++;}
    const c=document.createElementNS('http://www.w3.org/2000/svg',s.m?'circle':'path');
    if(s.m){c.setAttribute('cx',x.toFixed(1));c.setAttribute('cy',y.toFixed(1));c.setAttribute('r','3.2');c.setAttribute('fill','#3fd0c0');}
    else{c.setAttribute('d','M'+(x-2.6)+' '+(y-2.6)+' l5.2 5.2 M'+(x+2.6)+' '+(y-2.6)+' l-5.2 5.2');c.setAttribute('stroke','#e0674f');c.setAttribute('stroke-width','1.6');}
    g.appendChild(c);
  });
  $('chart-cap').textContent=shots.length?'your shot chart · 3PT '+threesM+'/'+threes:'your shot chart';
}
function recordShot(ft,m){
  shots.push({ft,m,a:(Math.random()-.5)*1.9});
  if(shots.length>40)shots.shift();
  localStorage.setItem('fgShots',JSON.stringify(shots));
  drawChart();
}
drawChart();
const shootBtn=$('shoot-btn');
if(shootBtn)shootBtn.addEventListener('click',openCourt);
showFg();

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
    :'you swam past '+miss+' specimen'+(miss>1?'s':'')+'. the faint ones above are still down there: tap one to swim back, or just ask me about them.';
}
new IntersectionObserver(es=>es.forEach(e=>{
  logVisible=e.isIntersecting;
  if(logVisible){fillLog();setTimeout(()=>logbook.classList.add('stamped'),500);}
}),{threshold:.5}).observe(logbook);
setInterval(()=>{if(logVisible)fillLog();},1000);

/* ---------- boot ---------- */
measure();update();
