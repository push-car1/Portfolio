'use strict';
(()=>{
const get=id=>document.getElementById(id);
const records=[
  {
    label:'Ice survey',name:'Lunar ice & rover routes',field:'Remote sensing',
    question:'Where could a rover look for ice near the Moon’s south pole, and how would it reach the site?',
    parts:[
      ['Two views of the same crater','I used radar data from Chandrayaan-2’s dual-frequency synthetic aperture radar (DFSAR) alongside high-resolution images from its orbiter camera (OHRC). The radar helps investigate parts of a crater that receive no direct sunlight. The images give the surrounding terrain context.'],
      ['From radar returns to candidates','I calculated the degree of polarization and the circular polarization ratio. They describe how the reflected radar signal changes. A strong response can also come from rough rock, so I marked these areas as candidates for further investigation.'],
      ['Planning the traverse','The strongest radar candidate might sit inside a steep crater. I combined the candidate areas with terrain analysis to propose a landing site and a rover route for a future mission.']
    ],
    tools:'Chandrayaan-2 · DFSAR · OHRC · Radar polarimetry · Terrain analysis'
  },
  {
    label:'Rover lab',name:'Autonomous maze rover',field:'Robotics',
    question:'How can a robot navigate a maze when its only view is the stretch of corridor around it?',
    parts:[
      ['A rover in simulation','I built a differential-drive robot simulation in Gazebo and connected it to ROS 2. The robot turns by changing the relative speeds of its left and right wheels. A simulated LiDAR measures distances to nearby walls.'],
      ['Mapping while moving','I used SLAM Toolbox to build a map from successive scans while estimating where the rover was on that map. The two problems depend on each other. If the robot estimates a turn incorrectly, a straight wall can appear twice.'],
      ['Choosing a route','I integrated Nav2 for autonomous navigation. A planner chooses a route across the map, then a controller translates that route into motion. At a corner, local sensor readings help keep the wheels clear of the inside wall. The portfolio rover is a visual guide. The actual navigation project ran in Gazebo.']
    ],
    tools:'ROS 2 · Gazebo · LiDAR · SLAM Toolbox · Nav2'
  },
  {
    label:'Life support',name:'Life Support ENV',field:'Reinforcement learning',
    question:'Should a lunar habitat spend its remaining power making oxygen or recycling water? The right choice depends on what happens next.',
    parts:[
      ['A habitat with five linked systems','I led Team BigByte at the 2026 OpenEnv Hackathon final. We built a simulated habitat where an agent monitors oxygen, carbon dioxide, food, water and electricity. A power shortage can slow water recycling and eventually affect food production.'],
      ['Teaching the agent','We trained a policy with Proximal Policy Optimization (PPO). The agent tried actions, observed how the habitat changed and earned rewards for keeping conditions stable. We then used successful decisions as training examples for a smaller language model, Qwen2.5.'],
      ['What we measured','In our reported 20-episode evaluation on the medium task, the trained policy averaged 152.4 steps before failure or completion. Random actions averaged 31.2 steps. Each simulated mission lasted at most 168 steps.']
    ],
    tools:'Python · OpenEnv · Stable-Baselines3 · PPO · LoRA',
    source:'https://huggingface.co/spaces/tsrinath/Scaler-Round-2/blob/main/README.md',link:'Read the experiment'
  },
  {
    label:'Hydro Alert',name:'Hydro Alert',field:'Computer vision',
    question:'If water quality changes at just one campus tap, how can a team spot it during a routine check?',
    parts:[
      ['A camera and a test strip','Ankita Kumari, Vivek Khandelwal and I built Hydro Alert around an inexpensive chemical strip and a smartphone. A sample changes the colors of the test pads. We used image processing and machine learning to translate those colors into estimates for indicators such as pH and chlorine.'],
      ['Why the location matters','A reading from the main supply can miss a change at an individual outlet. Keeping the readings tied to each tap makes it possible to compare locations and flag a change for follow-up. Lighting can affect a photograph, so the readings are screening signals.'],
      ['Taking it to the finals','The goal was to make routine monitoring affordable enough to repeat across a campus. We placed in Bengaluru’s top three and presented the project at the BECon 2026 Blueprint 6.0 national finals at IIT Delhi.']
    ],
    tools:'TypeScript · Smartphone imaging · Computer vision · Machine learning',
    source:'https://github.com/push-car1/Hydro-Alert',link:'Explore on GitHub'
  },
  {
    label:'Industrial AI',name:'Industrial Brain',field:'Knowledge graphs',
    question:'A pump has failed twice. The manual, the work orders and the incident report each tell a different part of the story. How can an operator see them together?',
    parts:[
      ['Connecting the records','I worked on Industrial Brain for the ET AI Hackathon 2.0. The platform processes documents, tables and scanned pages. A knowledge graph in Neo4j represents how equipment, procedures and maintenance events relate to each other.'],
      ['Finding evidence','ChromaDB stores numerical representations of text passages. That lets a search find related wording even when the question uses different terms. The graph adds precise links, such as which work orders refer to the same pump.'],
      ['An example investigation','An operator can ask about a pump’s maintenance history, compare the retrieved records with the procedure and follow up on recurring faults. Specialist agents coordinate the search, and a local language model summarizes the relevant material for review.']
    ],
    tools:'Python · FastAPI · Neo4j · ChromaDB · LangGraph · Ollama',
    source:'https://github.com/push-car1/Industrial-Brain',link:'Explore on GitHub'
  }
];
const root=get('outpost'),flight=get('flight-line'),launch=get('launch'),canvas=get('lunar-view');
const art=new MoonArt(canvas),notes=get('field-notes'),inspect=get('inspect'),guide=get('guide');
const held=new Set(),state={bases:[],car:null,target:null,near:-1,trail:[],dust:[],read:new Set()};
let phase='idle',start=0,prev=0,frame=0,drag=null,stepDistance=0,overflow='',wasPlaying=false;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const isReduced=()=>motion.matches;
const controls=['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright'];
const limit=(v,min,max)=>Math.max(min,Math.min(max,v));
const skyDots=Array.from({length:245},()=>[Math.random()*6.2832,Math.random(),Math.random()]);
const pins=records.map((record,i)=>{
  const pin=document.createElement('button'),label=document.createElement('span');
  pin.type='button';pin.className='base-target';label.className='base-title';
  label.textContent=record.label;pin.append(label);pin.style.setProperty('--beam',art.colors[i]);
  pin.setAttribute('aria-label','Drive to '+record.name);pin.setAttribute('aria-haspopup','dialog');
  pin.onclick=()=>route(i);
  get('bases').append(pin);
  const diamond=document.createElement('i');diamond.style.setProperty('--beam',art.colors[i]);get('lights').append(diamond);
  return pin
});
function size(){
  const width=root.clientWidth,height=root.clientHeight;
  if(!width||!height)return;
  const old=state.car,oldW=art.W,oldH=art.H;
  const small=width<680&&height>width*1.12;
  art.resize(width,height,small);
  const {W,H,unit}=art;
  const low=height<525;
  const coords=small?[[.23,.424],[.5,.608],[.77,.424],[.23,.792],[.77,.792]]:
    [[.154,.475],[.5,.46],[.846,.475],[.292,.765],[.708,.765]];
  if(low&&!small)coords.forEach((p,i)=>{p[1]=i<3?.465:.725});
  const lowerEdge=H-(low?48:Math.max(65,height*.092))*H/height;
  if(small)coords.forEach(p=>{p[1]=Math.min(p[1],lowerEdge/H-15*unit/H)});
  state.bases=coords.map(([u,v],i)=>{
    const x=u*W,y=v*H,pin=pins[i];
    Object.assign(pin.style,{left:u*100+'%',top:v*100+'%',width:Math.round(68*unit*width/W)+'px',height:Math.round(43*unit*height/H)+'px'});
    return {i,x,y,caption:y-Math.max(44*H/height,43*unit)-3*H/height}
  });
  state.bounds={x:18*unit,top:art.horizon+Math.max(8,unit*10),bottom:lowerEdge};
  state.car={x:old?old.x/oldW*W:W*.5,y:old?old.y/oldH*H:H*(small?.388:.638),face:old?.face||1,dist:0};
  state.target=null;state.trail=[];state.dust=[];held.clear();drag=null;
  update(0);
}
function stats(){
  get('score').textContent=state.read.size===5?'5 / 5 explored':state.read.size+' / 5 stations';
  pins.forEach((pin,i)=>{
    pin.classList.toggle('seen',state.read.has(i));get('lights').children[i].classList.toggle('lit',state.read.has(i))
  });
}
function openBrief(index){
  if(phase!=='drive'||notes.open)return;
  state.read.add(index);state.target=null;held.clear();drag=null;
  stats();
  const record=records[index];
  notes.style.setProperty('--beam',art.colors[index]);
  get('report-kicker').textContent=record.field;
  get('report-name').textContent=record.name;
  const icon=get('report-icon').getContext('2d');icon.clearRect(0,0,92,62);
  art.c=icon;art.lab(index,46,51,1,false,false,1.1);art.c=art.ctx;
  const body=get('report-details');
  const put=(tag,copy)=>{const node=document.createElement(tag);node.textContent=copy;body.append(node);return node};
  body.replaceChildren();put('p',record.question);
  for(const [heading,text] of record.parts){put('h3',heading);put('p',text)}
  put('p',record.tools).className='project-tools';
  const ref=get('report-ref');ref.href=record.source||'Pushkar-Koppeti-Resume.pdf';ref.textContent=record.link||'Download résumé';
  if(!record.source){
    const original=document.querySelector('#resume a[download]');
    ref.href=original.href;ref.download=original.download;ref.removeAttribute('target');
  }else{ref.removeAttribute('download');ref.target='_blank'}
  art.map(state,isReduced()?1:(performance.now()-start)/1000);
  notes.showModal();notes.scrollTop=0;
}
function statusBar(){
  const {near,target}=state;
  const active=target?.i??near;
  pins.forEach((pin,i)=>pin.classList.toggle('current',i===active));
  inspect.hidden=near<0||!!target;guide.hidden=!inspect.hidden;
  if(!inspect.hidden)inspect.textContent='Read '+records[near].label;
  else if(target?.i!=null)guide.textContent='Driving to '+records[target.i].label;
  else if(state.read.size===5)guide.textContent='All stations visited. Mission complete!';
  else guide.textContent=matchMedia('(pointer: coarse)').matches?'Tap a station or drag to drive':'Drive to a beacon or select a station';
}
function route(i){
  if(phase!=='drive')return;
  if(state.near===i){openBrief(i);return}
  const base=state.bases[i];held.clear();drag=null;
  state.target={x:base.x,y:Math.min(base.y+art.unit*15,state.bounds.bottom),i};
  statusBar();
}
function update(dt){
  const {car,bounds,target}=state,unit=art.unit;
  const has=(a,b)=>held.has(a)||held.has(b);
  let dx=Number(has('d','arrowright'))-Number(has('a','arrowleft'));
  let dy=Number(has('s','arrowdown'))-Number(has('w','arrowup'));
  if(target){dx=target.x-car.x;dy=target.y-car.y}
  const dist=Math.hypot(dx,dy),speed=Math.max(art.W*.235,art.H*.32);
  const step=Math.min(target?dist:Infinity,speed*dt);
  const ox=car.x,oy=car.y;
  if(dist>0){
    car.x+=dx*step/dist;car.y+=dy*step/dist;
    if(Math.abs(dx)>.01)car.face=Math.sign(dx);
  }
  car.x=limit(car.x,bounds.x,art.W-bounds.x);
  car.y=limit(car.y,bounds.top,bounds.bottom);
  const mx=car.x-ox,my=car.y-oy,len=Math.hypot(mx,my);
  car.dist+=len;stepDistance+=len;
  if(stepDistance>3*unit&&len>0){
    state.trail.push({x:ox,y:oy,nx:-my/len*4*unit,ny:mx/len*4*unit});
    if(state.trail.length>240)state.trail.shift();
    stepDistance=0;
    if(!isReduced())state.dust.push({x:ox-mx/len*11*unit,y:oy,life:.43,v:Math.random()*15});
  }
  state.dust=state.dust.filter(p=>{p.life-=dt;p.y-=p.v*dt;return p.life>0});
  let nearest=-1,score=Infinity;
  for(const b of state.bases){
    // Let the player remain visible while driving beneath a label.
    const across=Math.abs(car.x-b.x)<(art.w<760?64:83)*art.W/art.w+12*unit &&
      car.y>b.caption-34*art.H/art.h && car.y<b.caption+26*Math.max(unit,.74);
    if(b.across!==across){pins[b.i].classList.toggle('crossing',across);b.across=across}
    const d=Math.hypot(car.x-b.x,(car.y-b.y)*1.2);
    if(d<score&&d<Math.max(39*unit,23)){nearest=b.i;score=d}
  }
  const changed=state.near!==nearest;
  state.near=nearest;
  if(target&&dist<=step+.01){
    state.target=null;statusBar();
    if(target.i!=null)openBrief(target.i)
  }else if(changed||!dt)statusBar();
}
function drivePointer(e){
  const rect=canvas.getBoundingClientRect(),b=state.bounds;
  state.target={x:limit((e.clientX-rect.left)*art.W/rect.width,b.x,art.W-b.x),y:limit((e.clientY-rect.top)*art.H/rect.height,b.top,b.bottom)};
  statusBar();
}
canvas.onpointerdown=e=>{
  if(phase!=='drive'||!e.isPrimary||e.button!==0)return;
  canvas.setPointerCapture(e.pointerId);drag=e.pointerId;held.clear();drivePointer(e)
};
canvas.onpointermove=e=>{if(drag===e.pointerId)drivePointer(e)};
canvas.onlostpointercapture=()=>{drag=null};
function keys(e){
  if(!root.open||notes.open||e.metaKey||e.altKey||e.ctrlKey)return;
  const key=e.key.toLowerCase();
  if(phase!=='drive')return;
  if(controls.includes(key)){
    e.preventDefault();state.target=null;held.add(key);statusBar();
  }else if((key==='e'||(key==='enter'&&document.activeElement===canvas))&&state.near>=0){
    e.preventDefault();openBrief(state.near)
  }
}
document.addEventListener('keydown',keys);
document.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()));
window.addEventListener('blur',()=>{held.clear();drag=null});
inspect.onclick=()=>{if(state.near>=0)openBrief(state.near)};
get('drive-again').onclick=get('close-report').onclick=()=>notes.close();
notes.onclose=()=>{if(root.open){statusBar();canvas.focus({preventScroll:true})}};

// Launch from the position of the crescent. Accelerate through a starfield,
// approach the lunar limb, then lower the rover to the surface.
function flightFrame(seconds){
  const {W,H,ctx:c}=art;art.c=c;
  const smooth=n=>{n=limit(n,0,1);return n*n*(3-2*n)};
  const zoom=smooth((seconds-1.04)/1.53);
  const sky=c.createRadialGradient(W*.5,H*.44,0,W*.5,H*.44,Math.max(W,H)*.75);
  sky.addColorStop(0,'#333679');sky.addColorStop(.34,'#141836');sky.addColorStop(1,'#020619');
  art.b(0,0,W,H,sky);
  const mid=Math.min(W,H);
  for(const [angle,seed,sp] of skyDots){
    const d=(seed+Math.pow(seconds,2)*.23*(.65+sp*.6))%1;
    const r=mid*.025+d*d*Math.hypot(W,H)*.62;
    const streak=Math.round((.01+smooth(seconds/.85)*.08)*(1-zoom)*r);
    for(let i=0;i<=streak;i++){
      c.globalAlpha=(.38+i/(streak+1)*.6)*(.52+sp*.48);
      art.b(W*.5+(r+i)*Math.cos(angle),H*.44+(r+i)*Math.sin(angle),1,1,sp<.6?'#b4cdff':'#ffefbc')
    }
  }
  c.globalAlpha=1;
  const radius=Math.round(mid*.038+Math.pow(zoom,3)*Math.hypot(W,H)*.9),y=H*(.44+.43*zoom);
  art.glow(W/2,y,radius*1.5,'#d2ddff98');
  art.oval(W/2,y,radius,radius,'#e4eaff');
  art.oval(W/2+radius*.02,y+radius*.03,radius*.96,radius*.96,'#939bc3');
  for(let k=0;k<32;k++){
    const [rot,d,size]=skyDots[k];
    const r=radius*d*.78;
    art.oval(W/2+r*Math.cos(rot),y+r*Math.sin(rot),Math.max(1,radius*size*.14),Math.max(1,radius*size*.11),'#71799d');
  }
  if(seconds<2.32){
    const t=seconds;
    c.save();c.translate(W*.5,H*(1.22-.53*smooth(t/.73)-.23*smooth((t-.85)/1.47)));
    const scale=Math.max(.4,mid/180)*(1-.86*smooth((t-.65)/1.72));
    c.scale(scale,scale);
    const b=art.b.bind(art);
    art.glow(0,14,20,'#ff9039ae');
    for(let j=0;j<17;j++){
      const fw=Math.ceil((17-j)*.25);
      b(-fw,10+j+Math.floor(1.6*Math.sin(t*42+j*.2)),fw*2,2,j>9?'#ff623e':'#ffe072');
    }
    b(-5,-8,10,18,'#f5e6d3');b(-5,6,10,4,'#737fab');
    b(-4,-11,8,5,'#ff674f');b(-2,-14,4,4,'#ff9270');
    b(-3,-5,6,6,'#18264b');b(-2,-4,3,3,'#83efff');
    b(-8,3,3,8,'#ef4b44');b(5,3,3,8,'#ef4b44');
    c.restore()
  }
  c.globalAlpha=smooth((seconds-2.14)/.39);
  art.b(0,0,W,H,'#e6eaff');c.globalAlpha=1;
}
function land(){
  phase='drive';root.classList.remove('flying');root.style.clipPath='';
  flight.textContent='';canvas.focus({preventScroll:true});statusBar();prev=performance.now();
}
function tick(now){
  if(!root.open)return;
  // Pause the mission clock while a secret is open, including mid-flight.
  if(root.hasAttribute('data-paused')){
    start+=now-prev;prev=now;held.clear();drag=null;
    frame=requestAnimationFrame(tick);return;
  }
  const time=(now-start)/1000,dt=limit((now-prev)/1000,0,.05);prev=now;
  if(phase==='flight'){
    if(time<.55){
      const origin=launch.getBoundingClientRect();
      const radius=130*(1-Math.pow(1-time/.55,3));
      root.style.clipPath='circle('+radius+'vmax at '+(origin.x+origin.width*.5)+'px '+(origin.y+origin.height*.5)+'px)';
    }else root.style.clipPath='';
    if(time<2.53)flightFrame(time);
    else{
      const v=limit((time-2.53)/.8,0,1);
      art.map(state,time,art.H*.7*(1-v)**2);
      art.ctx.globalAlpha=Math.max(0,1-v*2.5);art.b(0,0,art.W,art.H,'#e6eaff');art.ctx.globalAlpha=1;
    }
    const caption=time<1.23?'Leaving the lake':time<2.45?'Approaching the Moon':'Rover landing';
    if(flight.textContent!==caption)flight.textContent=caption;
    if(time>=3.36)land();
  }else if(!notes.open){
    update(dt);art.map(state,isReduced()?1:time)
  }
  frame=requestAnimationFrame(tick);
}
launch.onclick=()=>{
  if(root.open)return;
  const origin=launch.getBoundingClientRect();
  overflow=document.documentElement.style.overflow;
  document.documentElement.style.overflow='hidden';
  held.clear();state.car=null;state.target=null;state.near=-1;
  phase='flight';root.classList.add('flying');
  root.style.clipPath='circle(0px at '+(origin.x+origin.width*.5)+'px '+(origin.y+origin.height*.5)+'px)';
  root.showModal();size();stats();
  wasPlaying=!!audio&&audio.state==='running';
  if(wasPlaying)audio.suspend();
  cancelAnimationFrame(raf);
  start=prev=performance.now();
  if(isReduced())land();
  frame=requestAnimationFrame(tick)
};
get('skip-flight').onclick=land;
get('leave-moon').onclick=()=>root.close();
root.onclose=()=>{
  cancelAnimationFrame(frame);held.clear();drag=null;phase='idle';
  document.documentElement.style.overflow=overflow;
  root.style.clipPath='';root.classList.remove('flying');
  if(wasPlaying&&audio)audio.resume();
  restart();launch.focus({preventScroll:true});
};
canvas.tabIndex=-1;
window.addEventListener('resize',()=>{if(root.open)size()});
})();
