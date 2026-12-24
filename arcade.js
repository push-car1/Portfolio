'use strict';
(()=>{
const lab=$('workbench'),body=$('lab-body'),name=$('lab-name'),closeKey=lab.querySelector('.lab-close');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const colors={
  space:['#171536','#523d91','#d69aef'],
  hydro:['#102947','#136687','#6de4df'],
  industrial:['#271942','#b85261','#ffac64']
};
const keys=Object.keys(colors);
const cards=[...document.querySelectorAll('[data-lab]')];
const names=cards.map(card=>card.querySelector('h3').textContent);
const prizes=[...document.querySelectorAll('.events li')];
const projects=$('projects'),competitions=$('competitions');
const {sin,cos,PI,round}=Math;
let tickLab=null,release=null,origin=null,oldOverflow='',drawTime=0,watching=false,travel=false,raf=0;
function open(title,category){
  if(!lab.open){
    if(document.querySelector('dialog[open]'))return false;
    canvas.clearSecrets?.();canvas.clearWriting?.();
    oldOverflow=document.documentElement.style.overflow;
    document.documentElement.style.overflow='hidden';
    origin=document.activeElement;
    lab.showModal()
  }
  resetLab();
  name.textContent=title;$('lab-label').textContent=category;
  lab.scrollTop=0;closeKey.focus({preventScroll:true});wake();
  return true
}
function resetLab(){
  if(release)release();
  release=tickLab=null;body.replaceChildren()
}
function close(){
  if(!lab.open)return;
  resetLab();lab.close();
  document.documentElement.style.overflow=oldOverflow;
  origin?.focus({preventScroll:true});origin=null
}
closeKey.onclick=close;
lab.oncancel=e=>{e.preventDefault();close()};
lab.onclick=e=>{
  if(e.target!==lab)return;
  const r=lab.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
};
window.addEventListener('keydown',e=>{
  if(!lab.open)return;
  // Keep portfolio shortcuts out of a running demo. Leave native controls intact.
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close()}
  else if(e.shiftKey&&['j','b','c','p','x'].includes(e.key.toLowerCase()))e.stopImmediatePropagation()
},true);
cards.forEach(card=>{
  const front=card.querySelector('.project-face'),back=card.querySelector('.project-back');
  const key=card.querySelector('.plan-key'),undo=card.querySelector('.turn-back');
  function turn(flipped){
    card.classList.toggle('flipped',flipped);
    front.inert=flipped;back.inert=!flipped;
    key.setAttribute('aria-expanded',String(flipped));
    (flipped?undo:key).focus({preventScroll:true});
    const rect=card.getBoundingClientRect();
    if(rect.top<0||rect.top>innerHeight*.6)card.scrollIntoView({block:'start',behavior:motion.matches?'instant':'smooth'})
  }
  key.onclick=()=>turn(true);undo.onclick=()=>turn(false);
  card.addEventListener('keydown',e=>{if(e.key==='Escape'&&front.inert)turn(false)})
});
function demo(id){
  const index=keys.indexOf(id);
  if(!open(names[index],'Interactive demo · Simulated data'))return;
  [habitat,water,investigate][index]()
}
for(const el of document.querySelectorAll('[data-demo]'))el.onclick=()=>demo(el.dataset.demo);
const action=(id,text)=>'<button type="button" class="lab-btn" id="'+id+'">'+text+'</button>';
const status=id=>'<p class="lab-note" id="'+id+'" role="status"></p>';
// A small resource-management game. All rates are illustrative game values.
function habitat(){
  const systems=['Oxygen','CO₂ removal','Water','Food','Battery'];
  const lanes=['Air loop','Recycler','Greenhouse'];
  body.innerHTML=`
    <p>Solar power is down. Keep all five reserves above zero for 30 seconds. Switch one emergency circuit at a time. The battery charges in standby.</p>
    <div class="mission">
      <div class="station"><canvas id="habitat-pic" width="204" height="118" aria-hidden="true"></canvas><strong id="mission-time">30s</strong></div>
      <div class="reserves">${systems.map((n,i)=>'<label>'+n+'<output id="amount-'+i+'"></output><meter id="tank-'+i+'" min="0" max="100" low="25" high="45" optimum="85"></meter></label>').join('')}</div>
    </div>
    <div class="circuit">${lanes.concat('Standby').map((v,i)=>'<button id="bank-'+i+'" aria-pressed="false" disabled>'+v+'</button>').join('')}</div>
    ${status('mission-result')}
    <div class="lab-foot">${action('mission-go','Start outage')}<button id="pause-mission" hidden>Pause</button></div>
    <details id="review"><summary>How Team BigByte trained the agent</summary>
      <p>Our PPO policy observed five linked systems, tried an action and earned a reward for stable conditions. We used successful decisions to train a smaller Qwen2.5 model.</p>
      <p>Across 20 medium-task episodes, our policy averaged 152.4 steps before failure or completion. Random actions averaged 31.2. This 30-second game simplifies the trade-offs for human players.</p></details>`;
  const go=$('mission-go'),pause=$('pause-mission'),message=$('mission-result');
  const switches=[0,1,2,3].map(i=>$('bank-'+i));
  let reserve,remaining,state,mode,stamp;
  function route(i){
    mode=i;switches.forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)));
    message.textContent=['Air loop restores oxygen and CO₂ removal.','Water recovery online. The greenhouse needs this supply.','Food production online. It draws on water.','Standby recharges the battery while other reserves decline.'][i]
  }
  function show(){
    reserve.forEach((v,i)=>{
      $('amount-'+i).textContent=Math.ceil(v)+'%';$('tank-'+i).value=v
    });
    $('mission-time').textContent=Math.ceil(remaining)+'s';
    poster('space',colors.space,motion.matches?0:30-remaining,$('habitat-pic'),state==='active'||state==='lost')
  }
  function init(active){
    reserve=[65,71,78,88,85];remaining=30;state=active?'active':'idle';stamp=performance.now();
    route(3);switches.forEach(el=>el.disabled=!active);pause.hidden=!active;pause.textContent='Pause';
    go.textContent=active?'Restart':'Start outage';
    if(!active)message.textContent='Try the air loop first. Watch the battery as you switch circuits.';
    $('review').open=false;show()
  }
  function finish(failure){
    state=failure<0?'won':'lost';
    message.textContent=failure<0?'Power restored! All five systems survived.':systems[failure]+' depleted. Try switching earlier or using standby.';
    go.textContent='Try again';switches.forEach(n=>n.disabled=true);
    pause.hidden=true;$('review').open=true
  }
  function advance(now){
    if(state!=='active')return;
    const dt=Math.min(remaining,Math.max(0,(now-stamp)/1000));stamp=now;
    remaining=Math.max(0,Math.round((remaining-dt)*1e6)/1e6);
    const rates=[-4.4,-4.6,-4,-3.7,mode===3?7:-4.8];
    if(mode===0){rates[0]+=13;rates[1]+=13}
    if(mode===1)rates[2]+=14;
    if(mode===2){rates[3]+=reserve[2]>15?13:6;rates[2]-=1.3}
    reserve=reserve.map((v,i)=>clamp(v+dt*rates[i],0,100));
    const empty=reserve.findIndex(v=>v<=0);
    if(empty>=0||remaining<=0)finish(empty);
    show()
  }
  init(false);
  go.onclick=()=>init(true);
  switches.forEach((el,i)=>el.onclick=()=>{
    advance(performance.now());if(state==='active')route(i)
  });
  pause.onclick=()=>{
    if(state==='active')advance(performance.now());
    if(!['paused','active'].includes(state))return;
    const on=state==='paused';
    state=on?'active':'paused';stamp=performance.now();pause.textContent=on?'Pause':'Resume';
    switches.forEach(el=>el.disabled=!on);show()
  };
  const autoPause=()=>{if(document.hidden&&state==='active')pause.click()};
  document.addEventListener('visibilitychange',autoPause);
  release=()=>document.removeEventListener('visibilitychange',autoPause);
  tickLab=advance
}
function water(){
  body.innerHTML=`
    <p>Change the sample, then drag the test strip into the water or choose Dip strip. The scanner reads two color pads.</p>
    <div class="chem">
      <div id="sample">
        <div class="glass"><div id="fluid"></div><i></i></div>
        <button id="strip" aria-label="Dip test strip"><i></i><i></i></button>
        <div class="laser"></div>
      </div>
      <div class="sample-controls">
        <label for="mix">Simulated change <output id="mix-val"></output></label>
        <input type="range" id="mix" min="0" max="100" value="35">
        <div class="assays"><span><i></i>pH <b id="ph">—</b></span><span><i></i>Chlorine <b id="cl">—</b></span></div>
        ${action('dip','Dip strip')}
      </div>
    </div>
    ${status('scan-result')}
    <p class="fine">Fictional samples for exploring color analysis. These readings cannot establish drinking water safety.</p>`;
  const mix=$('mix'),strip=$('strip'),sample=$('sample'),dip=$('dip'),result=$('scan-result');
  let dragging=null,offset=0,until=0,previous=null;
  function clear(){
    until=0;dragging=null;strip.style.top='4%';sample.classList.remove('scanning','tested');
    $('mix-val').textContent=mix.value+'%';
    sample.style.setProperty('--cloud',String(+mix.value/145));
    $('ph').textContent=$('cl').textContent='—';dip.disabled=false;dip.textContent='Dip strip';
    result.textContent=previous===null?'Ready for the first sample.':'New sample ready. Dip again to compare with the last scan.'
  }
  function scan(){
    if(until)return;
    dragging=null;strip.style.top='35%';dip.disabled=true;
    const v=mix.value/100;
    body.style.setProperty('--pad1','hsl('+round(156-v*130)+' 76% 62%)');
    body.style.setProperty('--pad2','hsl('+round(220+v*105)+' 85% 70%)');
    sample.classList.add('scanning');sample.classList.remove('tested');
    result.textContent='Scanning both pads…';until=performance.now()+(motion.matches?50:1240)
  }
  function complete(){
    until=0;const v=+mix.value,ph=7.6-v*.022,chlorine=.15+.013*v;
    sample.classList.remove('scanning');sample.classList.add('tested');strip.style.top='4%';
    $('ph').textContent=ph.toFixed(1);$('cl').textContent=chlorine.toFixed(2)+' mg/L';
    const delta=v-(previous??0);
    result.textContent=previous===null?'Baseline captured. Change the sample and try another scan.':delta===0?'Both colors match the last sample.':'Change detected. Compared with your last scan, pH '+(delta>0?'fell':'rose')+' by '+Math.abs(.022*delta).toFixed(2)+' and chlorine '+(delta>0?'rose':'fell')+' by '+Math.abs(.013*delta).toFixed(2)+' mg/L.';
    previous=v;dip.disabled=false;dip.textContent='Scan again'
  }
  mix.oninput=clear;dip.onclick=scan;strip.onclick=e=>{if(!e.detail)scan()};
  strip.onpointerdown=e=>{
    if(until||e.button!==0)return;
    strip.setPointerCapture(e.pointerId);dragging=e.clientY;offset=0;strip.classList.add('held')
  };
  strip.onpointermove=e=>{
    if(dragging===null)return;
    offset=clamp((e.clientY-dragging)/sample.clientHeight,0,.36);strip.style.top=(4+100*offset)+'%'
  };
  strip.onpointerup=()=>{
    strip.classList.remove('held');
    if(dragging===null)return;
    dragging=null;
    if(offset>=.18||offset<.025)scan();else strip.style.top='4%'
  };
  strip.onpointercancel=()=>{strip.classList.remove('held');if(dragging!==null){dragging=null;strip.style.top='4%'}};
  tickLab=now=>{if(until&&now>=until)complete()};clear()
}
function investigate(){
  const docs=[
    ['Manual','P-17 · Service manual','The original parts list specifies seal S4. A later revision replaces it with S7.'],
    ['Work orders','WO-83 · Maintenance log','The last two P-17 repairs both used S4. The second seal lasted only four days.'],
    ['Incident','IR-22 · Shift report','P-17 lost pressure after a seal leak. Operators saw the same pattern on the previous shift.']
  ];
  body.innerHTML=`
    <p>Start a fault at pump P-17. Follow its links to three records, then choose the explanation best supported by the evidence.</p>
    <div id="case" class="network">
      <button id="pump"><canvas id="plant" width="204" height="118" aria-hidden="true"></canvas><span>Trigger fault</span></button>
      <div class="edges" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="sources">${docs.map(([title],i)=>'<button id="doc-'+i+'" disabled>'+title+'</button>').join('')}</div>
    </div>
    ${status('record')}
    <div id="deduce" hidden><p>What connects the failures?</p>
      <div class="choices">${['A power outage','Repeated use of an old seal','A software update'].map((v,i)=>'<button id="theory-'+i+'">'+v+'</button>').join('')}</div>
    </div>
    ${status('finding')}`;
  const visited=new Set(),info=$('record'),answer=$('finding'),pump=$('pump');
  let live=false;
  const nodes=docs.map((_,i)=>$('doc-'+i));
  function reset(){
    visited.clear();live=false;$('case').classList.remove('alarm');
    pump.querySelector('span').textContent='Trigger fault';info.textContent='Pump P-17 is online.';
    answer.textContent='';$('deduce').hidden=true;
    nodes.forEach(el=>{el.disabled=true;el.className='';el.setAttribute('aria-pressed','false')})
  }
  reset();poster('industrial',colors.industrial,0,$('plant'));
  pump.onclick=()=>{
    if(live){reset();return}
    live=true;pump.querySelector('span').textContent='Reset fault';$('case').classList.add('alarm');
    info.textContent='Pressure lost. Open the records linked to P-17.';nodes.forEach(el=>el.disabled=false)
  };
  nodes.forEach((el,i)=>el.onclick=()=>{
    visited.add(i);el.classList.add('seen');
    nodes.forEach((n,j)=>n.setAttribute('aria-pressed',String(j===i)));
    info.textContent=docs[i][1]+' — '+docs[i][2];
    $('deduce').hidden=visited.size!==3;
    if(visited.size!==3)answer.textContent=visited.size+' of 3 records checked.';
    else if(answer.textContent.endsWith('checked.'))answer.textContent=''
  });
  [0,1,2].forEach(i=>$('theory-'+i).onclick=()=>{
    answer.textContent=i===1?'Evidence matched. WO-83 records S4 in both repairs, the manual supersedes S4, and IR-22 connects the pressure loss to a leaking seal.':'No record supports that explanation. Compare the seal codes in the manual and work orders.'
  });
  tickLab=now=>{if(!motion.matches)poster('industrial',colors.industrial,now/1000,$('plant'))}
}

// Light each voxel by its position on the rotating model. Orthographic
// projection plus a depth buffer keeps the far handle behind the cup.
const palettes=[
  ['#6f3549','#b45736','#ec8940','#ffbe58','#ffe18a','#fff9da'],
  ['#192e69','#225791','#228bbf','#58d6ef','#99fff5','#eeffff'],
  ['#682748','#943c4b','#de6046','#fa935d','#ffcb85','#fff7d5'],
  ['#151831','#242648','#4a5689','#828bb7','#b7cdf1','#eef7ff'],
  ['#341457','#5a3297','#9152c2','#b388ff','#e4ceff','#fff6ff']
];
function model(type){
  const cells=[];
  function dot(x,y,z,p=type,l=0){cells.push([x,y,z,p,l])}
  function lathe(y,r,p,l){
    for(let n=0;n<Math.ceil(7*r);n++){
      const a=n*2*PI/Math.ceil(7*r);
      dot(round(cos(a)*r),y,round(sin(a)*r),p,l)
    }
  }
  // Profile and panels on the front and reverse of each collectible.
  if(type===0){
    for(let y=-28;y<=23;y++){
      const r=y<-24?19:y<=5?Math.max(4,round(17*Math.sqrt(1-((y+24)/30)**2))):y<17?4:y<20?8:14;
      lathe(y,r,0,y===-27||y===18||y===21?1:0)
    }
    for(let x=-18;x<=18;x++)for(let z=-18;z<=18;z++)if(x*x+z*z<325)dot(x,-28,z,0,-1);
    for(const side of [-1,1])for(let i=0;i<=54;i++){
      const a=PI*i/54;
      for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++)dot(side*round(16+12*sin(a)-i*.095)+j,round(-11-12*cos(a)),k,0)
    }
    for(let f of [-1,1])for(let x=-7;x<=7;x++)for(let y=-7;y<=7;y++){
      if(x*x+y*y<56)dot(x,y-12,17*f,4,-1);
      if(f>0?x*x+y*y<31&&(x-2)**2+(y+2)**2>25:Math.abs(x*y)<5&&Math.abs(x)+Math.abs(y)<7)dot(x,y-12,18*f,0,2)
    }
  }else{
    for(let x=-26;x<=26;x++)for(let y=-26;y<=26;y++){
      const r=Math.sqrt(x*x+y*y),theta=Math.atan2(y,x);
      const edge=type===1?21:22+(cos(theta*10)>.28?4:0);
      if(r>edge)continue;
      for(let f of [-1,1]){
        const face=type===1?(y<0?Math.abs(x)<(10+y)*.67:x*x+(y-1)**2<44):(Math.abs(x)<9&&Math.abs(y)<9);
        dot(x,y-4,f*4,r>17?type:3,r>19?0:r>17?1:-2);
        if(face)dot(x,y-4,f*5,type,1);
        if(type===2&&Math.abs(x)<=5&&Math.abs(y)<=5)dot(x,y-4,f*6,3,0);
        if(type===2&&Math.abs(x)<4&&Math.abs(y)<4)dot(x,y-4,f*7,2,2);
        if(type===1&&x===-3&&y>=0&&y<4)dot(x,y-4,f*6,1,2)
      }
      if(r>edge-2||type===2&&r>20)for(let k=-3;k<=3;k++)dot(x,y-4,k,type,-1)
    }
    if(type===1)for(let side of [-1,1])for(let i=0;i<21;i++)for(let j=-5;j<=5;j++)dot(side*round(6+i*.56)+j,-17-i,-3,4,Math.abs(j)===4?1:-1);
    for(let y=13;y<25;y++)lathe(y,y<21?5:12,type,0)
  }
  for(let y=24;y<=33;y++)lathe(y,y===24?18:21,3,y===24?1:-1);
  for(let x=-9;x<=9;x++)for(let y=26;y<=30;y++)dot(x,y,22,type,0);
  return cells
}
const models=[0,1,2].map(model);
function award(pic,i,angle,t){
  const pen=pic.getContext('2d');
  const box=(x,y,w,h,col)=>{pen.fillStyle=col;pen.fillRect(round(x),round(y),w,h)};
  pen.clearRect(0,0,88,92);
  const g=pen.createRadialGradient(44,41,0,44,41,44);
  g.addColorStop(0,palettes[i][2]+'83');g.addColorStop(1,'#080f2200');box(0,0,88,92,g);
  for(let j=0;j<21;j++){
    const x=4+(j*67)%78,y=5+(j*41)%65;
    const a=sin(t*2+j*7);
    box(x,y,1,1,a>.4?'#fff5cd':'#8ba3d26e');
    if(a>.97){box(x-1,y,3,1,'#fffada');box(x,y-1,1,3,'#fffada')}
  }
  box(12,80,64,4,'#040c22');box(18,79,52,1,'#31426b');
  const depth=new Float32Array(88*92).fill(-100),s=sin(angle),co=cos(angle);
  const pixels=pen.getImageData(0,0,88,92),bytes=pixels.data;
  for(const v of models[i]){
    const [x,y,z,p,l]=v,rx=x*co+z*s,rz=z*co-x*s;
    const u=round(43+rx),w=round(43+y+rz*.11);
    const shine=Math.cos(rx*.28-.6+angle)*.55;
    const col=inks[p][clamp(round(2.2+l+shine-rx*.044+rz*.033-y*.019),0,5)];
    for(let j=0;j<2;j++)for(let k=0;k<2;k++){
      const id=(w+k)*88+u+j;if(depth[id]>rz)continue;
      depth[id]=rz;bytes[id*4]=col[0];bytes[id*4+1]=col[1];bytes[id*4+2]=col[2];bytes[id*4+3]=255
    }
  }
  pen.putImageData(pixels,0,0)
}
const inks=palettes.map(p=>p.map(color=>color.slice(1).match(/../g).map(v=>parseInt(v,16))));
const events=[
  {name:'OpenEnv Hackathon',place:'Bengaluru · Grand finale',result:'Finalist · 2026',role:'I led Team BigByte. We built a lunar habitat simulator and trained an agent to manage five connected systems.',problem:'How should the agent divide limited power between breathing air, water recycling and food production?',lesson:'A decision that protects one reserve can drain another. Training and testing the policy over whole episodes made that trade-off visible.',link:'Read the experiment'},
  {name:'BECon · Blueprint 6.0',place:'New Delhi · IIT Delhi',result:'National finalist · 2026',certificate:'certificates/blueprint-finals.webp',caption:'Blueprint 6.0 national finalist, eDC IIT Delhi',role:'I developed Hydro Alert with Ankita Kumari and Vivek Khandelwal. We presented our approach to monitoring campus water quality.',problem:'How can a campus check individual taps regularly without expensive equipment at every location?',lesson:'We paired a chemical strip with smartphone image analysis. Tying a reading to a tap lets the team compare that same outlet over time.',link:'View LinkedIn'},
  {name:'ET AI Hackathon 2.0',place:'Problem statement 8',result:'Participant · 2026',certificate:'certificates/et-ai-hackathon.webp',caption:'Certificate of participation, The Economic Times, 26 August 2026',role:'I worked on Industrial Brain, a tool for searching factory records and tracing answers to the documents behind them.',problem:'How can an operator investigate a repeated fault when clues are scattered across scans, tables and reports?',lesson:'Text search finds related wording. The equipment graph links those matches to a machine and its maintenance history.',link:'View project on GitHub'}
];
function showCertificate(i){
  const event=events[i];
  if(!event?.certificate||!open(event.name,event.result))return;
  body.innerHTML=`<div class="lab-foot">${action('to-trophy','Inspect trophy')}${action('zoom-proof','Zoom in')}<a id="save-proof">Download original</a></div>
    <div class="proof" tabindex="0" role="region" aria-label="Certificate viewer"><img id="proof-image" alt="Pushkar Koppeti · ${event.caption}"></div>
    <p class="fine">${event.caption}</p>`;
  const image=$('proof-image'),save=$('save-proof'),zoom=$('zoom-proof');
  image.src=save.href=event.certificate;
  save.download=i===1?'Pushkar-Koppeti-Blueprint.webp':'Pushkar-Koppeti-ET-AI.webp';
  $('to-trophy').onclick=()=>inspect(i,false);
  let enlarged=false;
  zoom.onclick=image.onclick=()=>{
    enlarged=!enlarged;
    image.classList.toggle('full-size',enlarged);
    zoom.textContent=enlarged?'Fit image':'Zoom in';
    const area=image.parentElement;
    area.scrollLeft=(area.scrollWidth-area.clientWidth)/2;
    area.scrollTop=(area.scrollHeight-area.clientHeight)/2
  }
}
for(const el of document.querySelectorAll('[data-cert]'))el.onclick=()=>showCertificate(+el.dataset.cert);
function inspect(i,regional){
  const event=events[i];
  const result=regional?'Bengaluru top three · 2026':event.result;
  const where=regional?'Bengaluru · Regional round':event.place;
  if(!open(event.name,'Trophy room · '+result))return;
  body.innerHTML=`<div class="showcase">
    <div class="plinth"><canvas id="trophy" width="88" height="92" role="img" aria-label="${['Lunar cup','Water drop medal','Industrial Brain participation badge'][i]}"></canvas>
    <label for="rotate">Drag to rotate</label><input type="range" id="rotate" min="-180" max="180" step="1" value="0" aria-label="Rotate collectible in degrees"></div>
    <div class="history"><b>${where}</b><p>${event.problem}</p>
    <h3>My part</h3><p>${event.role}</p><p>${event.lesson}</p>
    ${i===1?'<p>We placed in Bengaluru’s top three and advanced to the national finals at IIT Delhi.</p>':''}</div></div>
    <div class="lab-foot">${action('launch-demo','Try '+names[i])}${event.certificate&&!regional?action('show-proof','View certificate'):''}<a id="event-source" target="_blank" rel="noopener">${event.link}</a></div>`;
  if(event.certificate&&!regional)$('show-proof').onclick=()=>showCertificate(i);
  $('event-source').href=prizes[i].querySelector('a').href;
  $('launch-demo').onclick=()=>demo(keys[i]);
  const pic=$('trophy'),slider=$('rotate');
  let drag=null,angle=0;
  function spin(v){
    angle=((v+540)%360+360)%360-180;slider.value=round(angle);award(pic,i,angle*PI/180,0)
  }
  slider.oninput=()=>{angle=+slider.value;award(pic,i,angle*PI/180,0)};
  pic.onpointerdown=e=>{if(e.button!==0)return;drag=e.clientX;pic.setPointerCapture(e.pointerId)};
  pic.onpointermove=e=>{if(drag===null)return;spin(angle+(e.clientX-drag)*360/pic.clientWidth);drag=e.clientX};
  pic.onpointerup=pic.onlostpointercapture=pic.onpointercancel=()=>{drag=null};
  spin(0);tickLab=now=>{if(!motion.matches)award(pic,i,angle*PI/180,now/1000)}
}
for(const el of document.querySelectorAll('[data-prize]'))el.onclick=()=>inspect(+el.dataset.prize,el.dataset.round==='regional');


// A stylized travel map, with coordinates projected onto a 256 × 224 pixel grid.
const atlas=$('india'),map=atlas.getContext('2d');
const sheet=document.createElement('canvas');sheet.width=256;sheet.height=224;
const px=lon=>round(28+(lon-68)*6.6),py=lat=>round(10+(37-lat)*6.9);
const stops=[[px(77.59),py(12.97)],[px(77.21),py(28.61)]];
function terrain(){
  const pen=sheet.getContext('2d');
  let seed=3517;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function mark(x,y,w,h,col){pen.fillStyle=col;pen.fillRect(round(x),round(y),w,h)}
  const blue=pen.createLinearGradient(0,0,0,224);
  blue.addColorStop(0,'#0a122f');blue.addColorStop(1,'#10325a');mark(0,0,256,224,blue);
  for(let j=0;j<560;j++)mark(random()*256,random()*224,1+round(7*random()),1,'#57b2d834');
  for(let i=0;i<256;i+=16){
    mark(i,0,1,224,'#638aae1c');mark(0,i,256,1,'#638aae1c')
  }
  const path=[[68.2,23.7],[69,24.2],[71,24.4],[70.4,25.4],[69.5,26.7],[70.4,28.1],[71.9,27.9],[74.2,30.1],[74.7,32],[73.9,33.2],[74.3,34.6],[73.1,35.7],[74.9,36.6],[76,36.9],[77.4,35.7],[78.5,35.6],[79.2,34.7],[78.7,32.4],[79.6,31.2],[81,30.2],[80.2,28.8],[82.1,27.6],[84.1,27.4],[85.2,26.7],[88.1,26.4],[88.1,27.8],[88.8,28.2],[89,26.8],[92,26.8],[93.8,28.4],[95.2,28.9],[96,28.3],[97.3,28.3],[96.1,27.1],[95.5,26.8],[94.6,25.1],[94.1,24.2],[93.3,24],[92.8,22.1],[92.2,23.4],[91.5,23],[91.3,24],[92.4,25],[89.9,25.2],[89.7,26.1],[88.5,26.2],[89.1,25.6],[88.1,24.7],[88.9,23.4],[88.8,21.7],[87.2,21.6],[86.6,20.2],[83.4,18.2],[82.3,16.6],[80.3,15.8],[80,14.3],[80.3,12.1],[79.8,10.4],[79.2,9.4],[77.6,8.1],[76.5,8.8],[75.2,11.8],[74.1,14.8],[73.1,17],[72.7,19.2],[72.9,21.1],[72.6,22.3],[71.9,21],[70.9,20.7],[69.2,22.2],[70.4,22.8],[69,22.7],[68.2,23.7]].map(([x,y])=>[px(x),py(y)]);
  const land=(x,y)=>{
    let on=false;
    for(let k=1;k<path.length;k++){
      const [a,b]=path[k-1],[u,v]=path[k];
      if((b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a)on=!on
    }
    return on
  };
  for(let y=0;y<224;y+=2)for(let x=0;x<256;x+=2){
    if(!land(x,y))continue;
    const boundary=!land(x-2,y)||!land(x+2,y)||!land(x,y-2)||!land(x,y+2);
    const hill=sin(x*.19+y*.06)+cos(y*.26)+random()*.95;
    const snowy=y<41||x>187&&y<74;
    const color=snowy?(hill>1?'#d2e2ff':'#829ecc'):x<63&&y<102?(hill>1?'#cca362':'#b57d58'):hill>1.2?'#47997e':hill<0?'#255670':'#347a75';
    mark(x,y+3,2,3,'#123e60');mark(x,y,2,2,boundary?'#92dad0':color)
  }
  for(let j=0;j<180;j++){
    const x=round(random()*220),y=round(random()*209);
    if(!land(x-2,y)||!land(x+2,y))continue;
    if(y<46||x>185){
      for(let k=0;k<5;k++)mark(x-k,y-4+k,k*2+1,1,k<2?'#f5eee5':'#6277a4')
    }else if(random()<.74){
      mark(x,y-2,1,4,'#113756');mark(x-1,y,3,1,'#175b55');mark(x,y-2,1,2,'#86b77d')
    }else mark(x,y,1,1,'#fff1a9')
  }
  for(let j=0;j<12;j++){mark(192+sin(j)*1.5,171+j*3,2,2,'#66a99c');if(j<6)mark(56+sin(j)*4,181+j*3,1,1,'#76bbb4')}
  for(let j=0;j<34;j++){
    const x=10+round(random()*235),y=12+round(random()*200);
    if(land(x,y))continue;
    mark(x-2,y,5,1,'#8ad2f459');mark(x,y-2,1,5,'#8ad2f459')
  }
  mark(230,181,1,26,'#79b3d9');mark(218,193,25,1,'#79b3d9');
  for(let j=0;j<5;j++){mark(230-j,180+j*3,2*j+1,3,'#ffc674');mark(230,180+j*3,1+j,3,'#fb775f')}
  for(let j=0;j<100;j+=3){
    const [x,y]=flight(j/100);mark(x,y,2,2,'#ffe2a2')
  }
}
function flight(u){
  const [[x,y],[X,Y]]=stops;
  return [round(x+(X-x)*u-29*sin(PI*u)),round(y+(Y-y)*u)]
}
let city=0,from=0,position=0,departed=-10000;
const pins=[document.querySelector('.map-pin.south'),document.querySelector('.map-pin.north')];
function drawMap(now){
  map.drawImage(sheet,0,0);
  const f=motion.matches?1:clamp((now-departed)/1750,0,1);
  position=from+(city-from)*(f*f*(3-2*f));
  const [x,y]=flight(position);
  const plot=(u,v,w,h,col)=>{map.fillStyle=col;map.fillRect(round(u),round(v),w,h)};
  if(f<1){
    const [nx,ny]=flight(position+(city?.025:-.025));
    map.save();map.translate(x,y);map.rotate(Math.atan2(ny-y,nx-x)+PI/2);
    plot(-1,-7,3,14,'#fff6df');plot(-7,-1,15,3,'#ffe4a4');
    plot(-4,5,9,2,'#ff7167');plot(0,-4,1,3,'#4282b2');map.restore()
  }else{
    const bob=motion.matches?0:round(sin(now/380));
    const sprite=['..kkkkk..','.kkkkkkk.','.kfffffk.','.kfdfdfk.','..fffff..','rrrbbbrrr','..bbbbb..','..bbbbb..','..kk.kk..','..ww.ww..'];
    const ink={k:'#10112e',f:'#ffc184',r:'#ff745e',d:'#152145',b:'#648bff',w:'#fff6c9'};
    sprite.forEach((row,j)=>[...row].forEach((v,i)=>{if(ink[v])plot(x-8+i*2,y-26+j*2+bob,2,2,ink[v])}))
  }
}
terrain();
function visit(i){
  from=position;city=i;departed=performance.now();
  pins.forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
  $('south-stop').hidden=i===1;$('north-stop').hidden=i===0;
  drawMap(departed);wake()
}
pins.forEach((pin,i)=>{
  pin.style.left=(stops[i][0]/256*100)+'%';pin.style.top=(stops[i][1]/224*100)+'%';
  pin.onclick=()=>visit(i)
});
function refresh(now){
  raf=0;
  if(document.hidden)return;
  if(now-drawTime>=65){
    drawTime=now;
    if(lab.open)tickLab?.(now);
    else if(!motion.matches){
      if(watching)keys.forEach((key,i)=>{if(!cards[i].classList.contains('flipped'))poster(key,colors[key],now/1000)});
      if(travel)drawMap(now)
    }
  }
  if(lab.open&&tickLab||!motion.matches&&(watching||travel))wake()
}
function wake(){if(!raf)raf=requestAnimationFrame(refresh)}
function still(){
  drawMap(performance.now());
  models.forEach((_,i)=>award($('prize-'+i),i,0,i*.7));
  if(motion.matches)keys.forEach(key=>poster(key,colors[key]));
  wake()
}
const observer=new IntersectionObserver(entries=>{
  for(const e of entries){
    if(e.target===projects)watching=e.isIntersecting;
    if(e.target===competitions)travel=e.isIntersecting
  }
  wake()
});
observer.observe(projects);observer.observe(competitions);
document.addEventListener('visibilitychange',wake);motion.addEventListener('change',still);still()
})();
