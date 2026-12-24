'use strict';
(()=>{
const panel=document.createElement('dialog');
panel.id='after-dark';
panel.innerHTML=`
<canvas class="shards" aria-hidden="true"></canvas>
<button class="exit-cosmos" type="button" hidden>Back to rain</button>
<div class="rebuild">
  <span>Move to scatter · Hold to pull</span>
  <button type="button">Reassemble</button>
</div>
<div class="fault">
  <div class="terminal">
    <div class="os-bar"><b>▣ PushkarOS</b><span>Recovery mode</span></div>
    <div class="console">
      <canvas class="mascot" width="144" height="56" aria-hidden="true"></canvas>
      <div class="stopcode">SYSTEM ERROR &nbsp; 0xRAIN</div>
      <h2 id="fault-title">Too many ideas.</h2>
      <p>Not enough sleep. The cat is on the keyboard again.</p>
      <div class="boot">
        <div class="boot-line"><span role="status"></span><span class="percent"></span></div>
        <div class="meter"><i></i></div>
      </div>
      <div class="recover">
        <button class="brew" type="button">Brew coffee</button>
        <button class="quit" type="button">Exit prank</button>
      </div>
    </div>
  </div>
</div>`;
document.body.append(panel);
const pick=s=>panel.querySelector(s);
const sheet=pick('.shards'),bar=pick('.rebuild'),fault=pick('.fault');
const brew=pick('.brew'),restore=pick('.rebuild button');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=x=>(x=clamp(x),x*x*(3-2*x));
const mouse={x:0,y:0,active:false,hold:false};
const outpost=document.getElementById('outpost');
const rain=document.getElementById('storm'),moon=document.getElementById('launch');
const exitSpace=pick('.exit-cosmos');
let cosmos=null,aim=null;
let mode='',frame=0,oldScroll='',lastTarget=null,reversing=false,closeTime=0;
let start=0,end=0,previous=0,world=null,coffee=false;
const makeCanvas=(w,h)=>{
  const c=document.createElement('canvas');c.width=w;c.height=h;return c
};

// Paint the visible page into a private canvas. Read only our own artwork,
// text ranges, icons and layout. No screenshots, permissions or network calls.
function capture(w,h,glyphs){
  const scale=Math.min(1,Math.sqrt(2100000/(w*h)));
  const surface=makeCanvas(Math.ceil(w*scale),Math.ceil(h*scale)),c=surface.getContext('2d');
  c.scale(scale,scale);c.imageSmoothingEnabled=false;
  const box=(x,y,width,height,color)=>{
    c.fillStyle=color;c.fillRect(x,y,width,height)
  };
  box(0,0,w,h,getComputedStyle(document.body).backgroundColor);
  const visible=r=>r.width>0&&r.height>0&&r.bottom>0&&r.right>0&&r.top<h&&r.left<w;
  const range=document.createRange();
  function letters(node,s){
    const text=node.nodeValue;
    if(!text.trim())return;
    c.fillStyle=s.color;
    c.font=[s.fontStyle,s.fontWeight,s.fontSize,s.fontFamily].join(' ');
    if('letterSpacing' in c)c.letterSpacing=s.letterSpacing==='normal'?'0px':s.letterSpacing;
    c.textBaseline='middle';
    if(glyphs&&glyphs.length<750){
      for(const letter of text.matchAll(/\S/gu)){
        range.setStart(node,letter.index);range.setEnd(node,letter.index+letter[0].length);
        const r=range.getBoundingClientRect();
        if(visible(r))glyphs.push({text:letter[0],x:r.x+r.width/2,y:r.y+r.height/2,width:r.width,
          color:s.color,font:c.font,seed:Math.random()})
      }
      return
    }
    // Each word uses its actual line position, including responsive wrapping.
    for(const word of text.matchAll(/\S+/gu)){
      range.setStart(node,word.index);range.setEnd(node,word.index+word[0].length);
      const r=range.getBoundingClientRect();
      if(visible(r))c.fillText(word[0],r.x,r.y+r.height*.5,r.width+1);
    }
  }
  function icon(el,r,s){
    if(typeof Path2D==='undefined')return;
    const use=el.querySelector('use');
    const art=use?document.getElementById(use.getAttribute('href').slice(1)):el;
    if(!art)return;
    const vb=art.viewBox.baseVal;
    if(!vb.width||!vb.height)return;
    const k=Math.min(r.width/vb.width,r.height/vb.height);
    c.translate(r.x+(r.width-vb.width*k)/2,r.y+(r.height-vb.height*k)/2);
    c.scale(k,k);c.translate(-vb.x,-vb.y);
    for(const path of art.querySelectorAll('path')){
      if(getComputedStyle(path).display==='none')continue;
      const color=path.getAttribute('fill');
      c.fillStyle=color&&color!=='currentColor'?color:s.color;
      c.fill(new Path2D(path.getAttribute('d')),path.getAttribute('fill-rule')||'nonzero');
    }
  }
  function paint(el){
    if(el===panel||el.matches('[data-brush],dialog:not([open]),script,style,template,.defs,iframe'))return;
    const s=getComputedStyle(el);
    if(s.display==='none'||s.visibility==='hidden'||+s.opacity===0)return;
    const r=el.getBoundingClientRect();
    if(!visible(r)&&!el.matches('body,main,.outpost-hud,#bases'))return;
    c.save();c.globalAlpha*=+s.opacity;
    const {x,y,width,height}=r;
    if(el.localName==='canvas'){
      if(el.width&&el.height)c.drawImage(el,x,y,width,height);
    }else if(el.localName==='svg'){
      icon(el,r,s);
    }else{
      box(x,y,width,height,s.backgroundColor);
      if(el.classList.contains('veil')){
        const vertical=width<760;
        const gradient=c.createLinearGradient(x,y,x+(vertical?0:width),y+(vertical?height:0));
        gradient.addColorStop(0,'#080f25bf');gradient.addColorStop(.31,'#0916339c');
        gradient.addColorStop(vertical ? .75 : .62,'#070a1b00');box(x,y,width,height,gradient);
      }
      for(const side of ['Top','Bottom','Left','Right']){
        const n=parseFloat(s['border'+side+'Width']);
        if(!n)continue;
        const horizontal=side==='Top'||side==='Bottom';
        box(side==='Right'?r.right-n:x,side==='Bottom'?r.bottom-n:y,
          horizontal?width:n,horizontal?n:height,s['border'+side+'Color']);
      }
      if(s.overflowY==='auto'||s.overflowY==='hidden'){
        c.beginPath();c.rect(x,y,width,height);c.clip()
      }
      for(const node of el.childNodes){
        if(node.nodeType===3)letters(node,s);
        if(node.nodeType===1&&(!el.matches('details:not([open])')||node.localName==='summary'))paint(node)
      }
    }
    c.restore()
  }
  if(outpost?.open){
    paint(outpost);
    const report=document.getElementById('field-notes');
    if(report?.open){box(0,0,w,h,'#05091aca');paint(report)}
  }else{
    for(const child of document.body.children)if(child.localName!=='dialog')paint(child)
  }
  return surface
}

const reader=document.getElementById('journal');
if(reader)reader.snapshot=capture;

// A tile starts with its original texture. As the wave passes, it shrinks
// into a single colored pixel, then unfolds back at its own coordinates.
function scatter(viewWidth,viewHeight,origin,gravity=false){
  const glyphs=gravity?[]:null;
  const source=capture(viewWidth,viewHeight,glyphs);
  const w=source.width,h=source.height;
  const sx=w/viewWidth,sy=h/viewHeight;
  const texture=new Uint32Array(source.getContext('2d').getImageData(0,0,w,h).data.buffer);
  const size=Math.max(5,Math.ceil(Math.sqrt(w*h/17000)));
  const cols=Math.ceil(w/size),rows=Math.ceil(h/size);
  const palette=makeCanvas(cols,rows),colors=palette.getContext('2d');
  colors.imageSmoothingQuality='high';
  colors.drawImage(source,0,0,w/size,h/size);
  const pixels=colors.getImageData(0,0,cols,rows).data;
  const packed=new Uint32Array(pixels.buffer);
  const bits=[],radius=Math.min(210,Math.max(94,Math.min(w,h)*.22));
  const diagonal=Math.hypot(w,h);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const k=(j*cols+i)*4;
    const x=i*size,y=j*size,dx=x-origin.x*sx,dy=y-origin.y*sy;
    const d=Math.hypot(dx,dy),theta=Math.atan2(dy,dx)+(Math.random()-.5)*2.8;
    const kick=(.11+Math.random()*.38)*Math.min(840,w,h);
    // Keep even the dark sky legible against the space between fragments.
    for(let n=k;n<k+3;n++)pixels[n]=pixels[n]*1.27+6;
    pixels[k+3]=255;
    const color=packed[k/4];
    bits.push({x,y,delay:.58*d/diagonal+Math.random()*.085,
      ax:Math.cos(theta)*kick,ay:Math.sin(theta)*kick,
      ox:0,oy:0,vx:0,vy:0,phase:Math.random()*6.28,
      side:Math.max(2,Math.round(size*(.32+Math.random()*.5))),color});
  }
  sheet.width=w;sheet.height=h;
  const c=sheet.getContext('2d');c.imageSmoothingEnabled=false;
  c.drawImage(source,0,0,w,h);
  const frame=c.createImageData(w,h);
  const buffer=new Uint32Array(frame.data.buffer);
  const blank=new Uint32Array(new Uint8ClampedArray([3,6,23,255]).buffer)[0];
  const streaks=[];
  if(gravity&&rain&&!outpost?.open){
    const box=rain.getBoundingClientRect();
    for(const d of drops){
      const x=d.x+box.left,y=d.y+box.top;
      if(y>0&&y<viewHeight&&x>0&&x<viewWidth)streaks.push({x:x*sx,y:y*sy,len:d.len,alpha:d.alpha})
    }
  }
  return {w,h,texture,sx,sy,size,c,bits,radius,frame,buffer,blank,glyphs,streaks}
}
const mirror=(v,span)=>span-Math.abs(Math.abs(v%(span*2))-span);
function drawBits(elapsed,dt,back){
  const {w,h,texture,sx,sy,size,c,bits,radius,frame,buffer,blank}=world;
  const mx=mouse.x*sx,my=mouse.y*sy;
  const slow=reduce.matches,spread=slow ? .13 : 1;
  buffer.fill(blank);
  const drag=Math.exp(-4.8*dt);
  for(const b of bits){
    const t=slow?1:smooth((elapsed-b.delay)/.84);
    const u=t*(1-smooth((back-b.delay*.36)/.8));

    const drift=slow?0:elapsed;
    const ax=b.ax+Math.sin(drift*.67+b.phase)*28,ay=b.ay+Math.cos(drift*.85+b.phase)*23;
    const x=b.x+(ax*spread+b.ox)*u,y=b.y+(ay*spread+b.oy)*u;
    const dx=x-mx,dy=y-my,dd=dx*dx+dy*dy;
    const range=mouse.hold?radius*2:radius;
    if(mouse.active&&dd<range*range){
      const d=Math.max(2,Math.sqrt(dd));
      const push=(1-d/range)*dt*(slow?850:3400)/d;
      const dir=mouse.hold?-1:1,turn=mouse.hold ? .7 : .13;
      b.vx+=(dx*dir-dy*turn)*push;b.vy+=(dy*dir+dx*turn)*push;
    }
    b.vx=(b.vx-b.ox*5*dt)*drag;b.vy=(b.vy-b.oy*5*dt)*drag;
    b.ox+=b.vx*dt;b.oy+=b.vy*dt;
    const left=Math.round(mirror(x,w)),top=Math.round(mirror(y,h));
    const n=Math.round(size-(size-b.side)*u);
    const cols=Math.min(n,w-left,w-b.x),rows=Math.min(n,h-top,h-b.y);
    for(let row=0;row<rows;row++){
      const dst=(top+row)*w+left;
      if(u<.5){
        const src=(b.y+row)*w+b.x;
        for(let j=0;j<cols;j++)buffer[dst+j]=texture[src+j]
      }else{
        for(let j=0;j<cols;j++)buffer[dst+j]=b.color
      }
    }
  }
  c.putImageData(frame,0,0)
}

// A small culprit for the very fictional PushkarOS crash.
function cat(t,awake){
  const c=pick('.mascot').getContext('2d');
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)};
  const ink='#070c20',fur='#20294a',edge='#879abd',shine='#ced5ec',yellow='#ffcd79',coral='#ff7767';
  c.clearRect(0,0,144,56);
  for(const [x,y] of [[8,20],[17,34],[36,8],[106,10],[133,17],[95,22]]){
    rect(x,y,1,5,edge);rect(x-2,y+2,5,1,edge);rect(x,y+2,1,1,shine)
  }
  rect(6,49,132,2,'#344568');rect(25,51,95,2,'#161f3e');
  // Keyboard, keycaps and a status light.
  rect(22,40,78,9,ink);rect(24,40,74,7,'#4e668d');rect(24,46,74,1,edge);
  for(let n=0;n<12;n++){rect(26+n*6,39,5,4,edge);rect(26+n*6,39,5,2,shine)}
  rect(92,44,3,1,'#adf9c2');
  // Tail and sleepy body.
  const rise=Math.round(Math.sin(t*3));
  rect(31,33,14,6,edge);rect(28,29,7,8,edge);rect(26,24+rise,7,9,edge);
  rect(32,34,15,5,fur);rect(29,30,5,6,fur);rect(27,25+rise,5,8,fur);
  rect(38,27,39,12,edge);rect(41,23,32,8,edge);rect(46,20+rise,23,6,edge);
  rect(39,28,38,11,fur);rect(42,24,32,8,fur);rect(47,21+rise,23,6,fur);
  rect(48,21+rise,7,4,'#39436a');rect(56,21+rise,5,6,'#39436a');
  // Stepped ears, whiskers and white socks.
  const dy=awake?-3:0;
  c.save();c.translate(0,dy);
  for(let j=0;j<5;j++){
    rect(58+j*2,12+j*2,4,11,edge);rect(84-j*2,12+j*2,4,11,edge);
    rect(60+j*2,15+j*2,2,10,coral);rect(84-j*2,15+j*2,2,10,coral);
  }
  rect(62,19,22,3,edge);rect(57,22,32,14,edge);rect(55,27,36,7,edge);
  rect(58,23,30,13,fur);rect(56,28,34,5,fur);rect(62,20,22,4,fur);
  rect(61,34,24,4,fur);rect(70,20,5,5,'#3c466a');rect(72,32,3,2,coral);
  for(const x of [63,78]){
    if(awake){rect(x,26,6,6,yellow);rect(x+2,26,2,6,ink);rect(x,26,2,2,'white')}
    else{rect(x,30,5,1,yellow);rect(x-1,29,1,1,yellow);rect(x+5,29,1,1,yellow)}
  }
  rect(52,31,8,1,shine);rect(51,34,9,1,edge);rect(86,31,8,1,shine);rect(86,34,9,1,edge);
  c.restore();
  for(const x of [55,80]){rect(x,37,10,5,ink);rect(x+1,37,8,4,shine);rect(x+2,36,6,2,shine)}
  if(!awake){
    for(let j=0;j<2;j++){
      const x=91+j*7,y=14-j*8+rise;
      rect(x,y,5,1,yellow);rect(x,y+4,5,1,yellow);
      for(let q=1;q<=3;q++)rect(x+4-q,y+q,1,1,yellow)
    }
  }else{
    rect(93,10,6,4,coral);rect(94,12,4,3,coral);rect(95,15,2,1,coral);rect(95,10,2,1,'#0a122b')
  }
  rect(120,34,8,9,yellow);rect(121,36,5,5,ink);rect(108,32,15,14,yellow);
  rect(110,45,11,3,'#e38e56');rect(108,32,15,2,'#fff0c4');rect(110,32,11,1,'#713c44');
  rect(114,36,2,6,coral);rect(112,38,6,2,coral);
  for(let j=0;j<11;j++)for(const a of [112,118])rect(a+Math.sin(t*3+j*.62)*1.4,29-j,1,1,'#b8cce6');
}
const bootMessages=['Checking sleep levels…','Saving unfinished ideas…','Moving cat to pillow…','Brewing coffee…','Restoring the rain…'];
let lastStage=-1,lastCat=-1;
function crash(now){
  const fraction=clamp((now-start)/(end-start));
  const step=Math.min(4,Math.floor(fraction*5));
  if(step!==lastStage){pick('.boot-line span').textContent=bootMessages[step];lastStage=step}
  pick('.percent').textContent=Math.floor(fraction*100)+'%';
  pick('.meter i').style.width=Math.round(fraction*100)+'%';
  const pose=reduce.matches?Number(coffee||step>=3):Math.floor(now/110);
  if(pose!==lastCat){cat(reduce.matches?0:now/1000,coffee||step>=3);lastCat=pose}
  if(now>=end)finish()
}
function tick(now){
  if(!mode)return;
  const dt=clamp((now-previous)/1000,0,.04);previous=now;
  const elapsed=Math.max(0,(now-start)/1000);
  if(mode==='crash')crash(now);
  else if(mode==='drop'){
    const back=reversing?(now-closeTime)/760:0;
    if(back>=1)return finish();
    cosmos.lagoon(elapsed,dt,back)
  }else if(mode==='eye'){
    if(elapsed>7.53)return finish();
    cosmos.eye(elapsed,dt)
  }else if(mode==='gravity'){
    if(elapsed>6.91)return finish();
    cosmos.gravity(world,elapsed,dt)
  }
  else{
    const back=reversing?(now-closeTime)/890:0;
    if(back>=1)return finish();
    drawBits(((reversing?closeTime:now)-start)/1000,dt,back);
  }
  if(mode)frame=requestAnimationFrame(tick)
}
function finish(){
  if(!mode)return;
  mode='';cancelAnimationFrame(frame);world=null;down=null;
  mouse.active=false;mouse.hold=false;
  cosmos=null;
  if(rain)rain.rainFrozen=false;
  if(panel.open)panel.close();
  panel.classList.remove('windowed','void');
  exitSpace.hidden=true;
  if(outpost)outpost.removeAttribute('data-paused');
  document.documentElement.style.overflow=oldScroll;
  sheet.width=sheet.height=1;
  if(lastTarget?.isConnected)lastTarget.focus({preventScroll:true});
  lastTarget=null
}
function assemble(){
  if(reduce.matches||!['drop','pixels'].includes(mode)||reversing)return finish();
  reversing=true;closeTime=performance.now();mouse.active=false;mouse.hold=false;
  bar.hidden=exitSpace.hidden=true;
}
function begin(which,point){
  if(mode||rain?.inHistory||reader?.open||document.getElementById('gameview')?.open)return;
  const w=document.documentElement.clientWidth,h=innerHeight;
  if(!w||!h)return;
  cancelCatch();clearMoon();
  const pixels=which==='pixels',crashed=which==='crash',gravity=which==='gravity';
  const windowed=which==='eye'||which==='drop';
  point=point||{x:w/2,y:h/2};
  lastTarget=document.activeElement;
  if(pixels||gravity)world=scatter(w,h,point,gravity);
  if(windowed){sheet.width=w;sheet.height=h}
  if(windowed||gravity){
    cosmos=new RainCosmos(sheet,w,h,point,reduce.matches);
    if(gravity)cosmos.aim=point
  }
  oldScroll=document.documentElement.style.overflow;
  document.documentElement.style.overflow='hidden';
  if(outpost?.open)outpost.setAttribute('data-paused','');
  if(rain)rain.rainFrozen=true;
  mode=which;reversing=false;coffee=false;lastStage=lastCat=-1;
  bar.hidden=!pixels;sheet.hidden=crashed;fault.hidden=!crashed;
  exitSpace.hidden=!cosmos;exitSpace.textContent=which==='drop'?'Back to rain':'Skip';
  panel.classList.toggle('windowed',windowed);panel.classList.toggle('void',gravity);
  const title={pixels:'Scattered pixels',crash:'PushkarOS prank',eye:'The forbidden moon',
    drop:'The islands inside the rain. Move to steer the plane.',gravity:'Black hole'};
  panel.setAttribute('aria-label',title[which]+'. Press Escape to exit.');
  brew.textContent='Brew coffee';
  panel.showModal();panel.scrollTop=0;
  (pixels?restore:crashed?brew:exitSpace).focus({preventScroll:true});
  start=previous=performance.now();end=start+12500;
  if(crashed)crash(start);
  if(gravity)cosmos.gravity(world,0,0);
  frame=requestAnimationFrame(tick)
}
brew.onclick=()=>{
  if(coffee)return finish();
  coffee=true;brew.textContent='Resume now';
  const now=performance.now();
  end=Math.min(end,now+1450);start=Math.min(start,now-(end-now)*1.7);
  crash(now)
};
pick('.quit').onclick=finish;restore.onclick=exitSpace.onclick=assemble;
panel.oncancel=e=>{e.preventDefault();assemble()};
panel.onclose=()=>{if(!panel.open)finish()};
window.addEventListener('resize',()=>{
  cancelCatch();clearMoon();
  if(mode==='pixels'||cosmos)finish()
});
window.addEventListener('pagehide',finish);
window.addEventListener('blur',()=>{mouse.active=false;mouse.hold=false});
let down=null;
function track(e){
  if(reversing||!e.isPrimary)return;
  if(cosmos)cosmos.aim={x:e.clientX,y:e.clientY};
  mouse.x=e.clientX;mouse.y=e.clientY;mouse.active=true
}
sheet.onpointermove=track;
sheet.onpointerleave=()=>{mouse.active=false};
sheet.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||reversing)return;
  track(e);sheet.setPointerCapture(e.pointerId);mouse.hold=true;
  down={x:mouse.x,y:mouse.y,time:performance.now()}
};
sheet.onpointerup=e=>{
  if(!e.isPrimary)return;
  mouse.hold=false;if(e.pointerType==='touch')mouse.active=false;
  if(mode==='pixels'&&down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<7&&performance.now()-down.time<280)assemble();
  down=null
};
sheet.onpointercancel=()=>{mouse.active=false;mouse.hold=false;down=null};
window.addEventListener('keydown',e=>{
  if(e.isComposing||e.ctrlKey||e.altKey||e.metaKey||e.target.isContentEditable||
     e.target.closest?.('input,textarea,select'))return;
  const key=e.key.toLowerCase();
  const secret=e.shiftKey&&['p','x','b'].includes(key);
  if(key==='escape'){cancelCatch();clearMoon()}
  if(mode){
    // Keep arrows, E and Escape away from the scene under the dialog.
    e.stopImmediatePropagation();
    if(key==='escape'||secret){
      e.preventDefault();if(!e.repeat)assemble()
    }
    return
  }
  if(!e.repeat&&secret){
    e.preventDefault();e.stopImmediatePropagation();
    begin({p:'pixels',x:'crash',b:'gravity'}[key],key==='b'?aim:null)
  }
},true);

// A three-tap signature gives touch users the same shortcuts.
const name=document.querySelector('#home h1');
if(name){
  let previousTap=0,count=0,line='';
  name.addEventListener('click',e=>{
    const next=e.target.closest('strong')?'crash':'pixels';
    const now=performance.now();
    count=now-previousTap<520&&next===line?count+1:1;
    previousTap=now;line=next;
    if(count===3){count=0;begin(line,{x:e.clientX,y:e.clientY})}
  })
}

// A single deliberate click still leaves for the Moon. Only the seventh
// uninterrupted tap opens the eye. The keyboard launch has no delay.
let hits=0,moonTimer=0,moonStart=0;
function clearMoon(){
  clearTimeout(moonTimer);
  if(hits&&moon){moon.removeAttribute('data-count');moon.querySelector('span').textContent='Explore moon'}
  hits=0
}
if(moon){
  const launch=moon.onclick;
  moon.onclick=e=>{
    if(mode||outpost?.open)return;
    if(!e||e.detail===0){clearMoon();launch();return}
    const now=performance.now();
    if(!hits||now-moonStart>2800){clearMoon();moonStart=now}
    clearTimeout(moonTimer);
    hits++;
    moon.setAttribute('data-count',hits);
    if(hits>1)moon.querySelector('span').textContent='◆'.repeat(hits)+'◇'.repeat(7-hits);
    if(hits===7){
      const box=moon.getBoundingClientRect();
      begin('eye',{x:box.left+box.width/2,y:box.top+box.height/2,r:box.height*.39});
      return
    }
    moonTimer=setTimeout(()=>{clearMoon();if(!mode&&!outpost.open)launch()},hits===1?360:480)
  }
  window.addEventListener('pointerdown',e=>{if(!moon.contains(e.target))clearMoon()},true)
}

// Freeze an actual drop at the instant it is caught. Above the umbrella the
// cursor has cleared a dry patch, so search a little farther up the canopy.
let catching=null;
if(rain)rain.clearSecrets=()=>{clearMoon();cancelCatch()};
function cancelCatch(){
  if(!catching)return;
  clearTimeout(catching.timer);catching.badge.remove();catching=null;
  rain.rainFrozen=false
}
if(rain){
  const lake=rain.parentElement;
  lake.addEventListener('pointerdown',e=>{
    if(mode||rain.painting||e.button!==0||!e.isPrimary||e.target.closest('a,button,header,h1,.hello,summary'))return;
    cancelCatch();
    const box=rain.getBoundingClientRect();
    const x=e.clientX-box.left,y=e.clientY-box.top;
    const hit=e.pointerType==='touch'?57:37;
    let nearest=null,best=Infinity;
    for(const d of drops){
      if(d.x<0||d.x>box.width||d.y<0||d.y>box.height||d.y+box.top<0||d.y+box.top>innerHeight)continue;
      const dx=d.x-x,dy=d.y-y;
      const edge=Math.max(0,dy-d.len,-dy);
      const score=Math.hypot(dx,edge);
      const above=Math.abs(x-px)<=rad&&Math.abs(dx)<hit&&dy<0&&dy>-rad-32;
      if((score<=hit||above)&&score<best){best=score;nearest=d}
    }
    if(!nearest)return;
    const point={x:nearest.x+box.left,y:nearest.y+box.top-nearest.len*.24};
    const badge=document.createElement('div');badge.className='caught-drop';
    badge.style.left=point.x+'px';badge.style.top=point.y+'px';
    badge.setAttribute('aria-hidden','true');document.body.append(badge);
    rain.rainFrozen=true;
    catching={badge,id:e.pointerId,x:e.clientX,y:e.clientY,timer:setTimeout(()=>begin('drop',point),580)};
  },true);
  lake.addEventListener('contextmenu',e=>{if(catching)e.preventDefault()});
  const release=e=>{if(catching?.id===e.pointerId)cancelCatch()};
  window.addEventListener('pointerup',release,true);
  window.addEventListener('pointercancel',release,true)
}
window.addEventListener('pointermove',e=>{
  if(!e.isPrimary)return;
  aim={x:e.clientX,y:e.clientY};
  if(catching?.id===e.pointerId&&Math.hypot(e.clientX-catching.x,e.clientY-catching.y)>14)cancelCatch()
},true);
function cancelPending(){clearMoon();cancelCatch()}
window.addEventListener('scroll',cancelPending,{passive:true});
window.addEventListener('blur',cancelPending);
window.addEventListener('pagehide',cancelPending);
const hello=document.querySelector('#home .hello');
if(hello){
  let count=0,last=0;
  hello.addEventListener('click',e=>{
    const now=performance.now();
    count=now-last<520?count+1:1;last=now;
    if(count===3){count=0;begin('gravity',{x:e.clientX,y:e.clientY})}
  })
}
})();
