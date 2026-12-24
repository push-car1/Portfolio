'use strict';
const $=id=>document.getElementById(id);
const glyphs={m:[0,0,26,21,21,21,21],
 R:[30,17,17,30,20,18,17], M:[17,27,21,21,17,17,17],D:[30,17,17,17,17,17,30],
 a:[0,0,14,1,15,17,15],i:[1,0,1,1,1,1,1],n:[0,0,30,17,17,17,17],
 f:[3,4,4,15,4,4,4],l:[1,1,1,1,1,1,1],o:[0,0,14,17,17,17,14],
 v:[0,0,17,17,17,10,4],e:[0,0,14,17,31,16,15],y:[0,0,17,17,17,15,1,17,14],
 u:[0,0,17,17,17,17,15],r:[0,0,11,12,8,8,8],c:[0,0,15,16,16,16,15],
 s:[0,0,15,16,14,1,30],g:[0,0,15,17,17,15,1,1,14],t:[0,4,15,4,4,4,3],
 h:[16,16,30,17,17,17,17],b:[16,16,30,17,17,17,30],' ':[0]
};
function write(el,txt,size,bold){
  const data=Array.from(txt,ch=>({rows:glyphs[ch],width:ch===' '?3:Math.max(...glyphs[ch]).toString(2).length}));
  const advance=bold?2:1;
  el.width=size*(data.reduce((sum,d)=>sum+d.width+advance,0)-1);el.height=size*(bold?7:9);
  const pen=el.getContext('2d');pen.fillStyle=bold?'#f1f6ff':'#d6e7ff';
  let left=0;
  for(const {rows,width} of data){
    rows.forEach((row,y)=>{
      for(let i=0;i<width;i++)if(row&(1<<(width-i-1)))pen.fillRect(left+i*size,y*size,size+(bold?2:0),size)
    });
    left+=size*(width+advance);
  }
}
write($('brand'),'Rainfall',4,true);
const coarse=matchMedia('(pointer:coarse)').matches;
write($('instruction'),coarse?'Drag the umbrella':'Move your cursor',2,false);

const canvas=$('storm'),ctx=canvas.getContext('2d'),stage=document.querySelector('main');
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const random=(lo,hi)=>lo+Math.random()*(hi-lo);
let w,h,dpr,view,scale,rad,px,py,tx,ty,angle=0,started=false;
let drops=[],splashes=[],rings=[],drips=[];
const canopy=x=>35-30*Math.sqrt(Math.max(0,1-x*x));
function makeUmbrella(){
  const sprite=document.createElement('canvas');sprite.width=93;sprite.height=77;
  const c=sprite.getContext('2d');
  function rect(x,y,width,height,color){
    c.fillStyle=color;c.fillRect(46+Math.round(x),Math.round(y),width,height)
  }
  const dark='#300f28',wine='#781634',rose='#f83646';
  // Crook, polished metal shaft and finial.
  rect(-2,1,5,62,'#16172c');rect(-1,0,3,4,'#16172c');rect(-1,2,2,4,'#ffc297')
  rect(-1,27,3,33,'#717698');rect(0,33,1,25,'#f9ddd0')
  rect(-3,56,7,13,'#251328');rect(-13,63,6,6,'#251328');rect(-12,68,15,3,'#251328');rect(-10,70,11,3,'#251328');
  rect(-2,57,5,11,'#a3422c');rect(-11,67,13,3,'#bf562a');rect(-9,69,9,2,'#e17a37');
  rect(-12,64,4,4,'#e58740');rect(-2,58,2,10,'#ffc76b');rect(-10,68,9,1,'#ffba57');rect(-11,64,2,3,'#ffcd76');rect(-2,57,5,1,'#ffd885')
  for(let x=-44;x<=44;x++){
    const a=Math.abs(x)/44,y=Math.round(canopy(a));
    const panel=a<.545?a/.545:(a-.545)/.455;
    const bottom=Math.round(36-3.6*(1-panel*panel)*(a<.545?1:4*panel));
    rect(x,y-1,1,Math.max(2,bottom-y+3),dark)
  }
  for(let x=-43;x<=43;x++){
    const a=Math.abs(x)/44,top=Math.round(canopy(a));
    const panel=a<.545?a/.545:(a-.545)/.455;
    const bottom=Math.round(36-3.6*(1-panel*panel)*(a<.545?1:4*panel));
    for(let y=top;y<=bottom;y++){
      const depth=(y-5)/30, seam=.545*Math.sqrt(Math.max(0,1-(depth-1)**2));
      const edge=a-seam;
      let f;
      if(edge<0){
        f=depth<.18?'#ff8171':depth<.34?'#ff5d55':depth<.76?'#ff4144':depth<.86?'#f83040':'#d6233c';
        if(x>0&&a>.24&&depth>.45)f=depth>.8?'#cd1939':rose;
        if(edge>-.025)f='#ba1835';
      }else{
        f=x<0?'#ee293e':'#cf1c39';
        if(depth<.5)f=x<0?'#ff4a49':'#e7253c';
        if(edge<.1&&x<0)f='#ff5a51';
        if(depth>.73||a>.915)f=x<0?'#c71938':'#a91435';
        if(edge<.032)f=wine;
      }
      if(y===top)f=x<13?'#ffac83':'#fe615a';
      if(y===bottom)f=wine;
      rect(x,y,1,1,f)
    }
  }
  rect(-12,8,9,1,'#ffd3aa');rect(-15,9,6,1,'#ffae83');rect(-19,12,3,1,'#ff9f80');
  rect(-28,13,4,1,'#ff9676');rect(-31,15,3,1,'#ff9e77')
  for(const tip of [-44,-24,24,44])rect(tip-1,36,3,2,'#40162b')
  return sprite;
}
const umbrella=makeUmbrella();
function reset(d,fill){
  d.x=random(-5,w+45);d.y=fill?random(-15,h+16):random(-55,-5);
  const z=Math.random();
  d.v=(.49+.77*z)*clamp(h,640,1150);d.len=(4+z*z*18)*clamp(h/850,.8,1.25);
  d.weight=z>.90?2:1;d.alpha=.19+.55*z;d.wind=random(.018,.041);
  d.ground=Math.random()<.53?random(view.shore+5,h+12):h+40
  return d;
}
function resize(){
  const ow=w,oh=h;
  w=innerWidth;h=innerHeight;dpr=Math.min(devicePixelRatio,2);
  canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingEnabled=false;
  scale=clamp(Math.min(h*.00298,w*.0042),1.45,3.6);rad=44*scale;
  px=tx=started?tx*w/ow:w*.5;py=ty=started?ty*h/oh:h*.47;
  view=landscape($('valley'),w,h);
  drops=Array.from({length:Math.round(clamp(w*h/1020,300,3000))},()=>reset({},true));
  splashes=[];rings=[];drips=[];
}
resize();
let resizeTimer;
addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(resize,90)});
function move(x,y){
  if(!started){$('hint').classList.add('dismissed');started=true}
  tx=clamp(x,0,w);ty=clamp(y,0,h);
}
stage.addEventListener('pointermove',e=>{if(e.isPrimary)move(e.clientX,e.clientY)});
stage.addEventListener('pointerdown',e=>{
  if(e.isPrimary){stage.setPointerCapture(e.pointerId);move(e.clientX,e.clientY)}
});
addEventListener('keydown',e=>{
  const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(delta){e.preventDefault();move(tx+delta[0]*30,ty+delta[1]*30)}
});
function splash(x,y){
  const count=Math.random()<.55?2:4;
  for(let i=0;i<count;i++){
    const vx=random(-92,92);
    splashes.push({x,y,vx,vy:random(-123,-46),size:random(1,2.45),life:random(.11,.24)})
  }
}
function ring(x,y){
  if(y>h||y<view.shore||!view.onLake(x,y))return;
  rings.push({x,y,life:0,r:random(7,22)*(y/h),duration:random(.34,.76)})
}
let last=0,lakeFrame=-1;
function draw(now){
  // Leave the last painted frame intact while a particle is being caught.
  if(canvas.rainFrozen){requestAnimationFrame(draw);return}
  const t=now/1000,dt=clamp(t-last,0,.044);last=t;
  if(t-lakeFrame>1/24){lakeFrame=t;view.paint(t)}
  ctx.clearRect(0,0,w,h);
  const ease=1-Math.exp(-dt*27);
  angle+=(clamp((tx-px)*.0017,-.155,.155)-angle)*(1-Math.exp(-dt*11));
  px+=(tx-px)*ease;py+=(ty-py)*ease;
  const base=py+2*scale+(started?0:Math.sin(t*1.55)*2.5);
  const topAt=(dx)=>base+(canopy(dx/rad)-35)*scale+dx*angle;
  const gap=Math.max(rad*.96,1);
  ctx.fillStyle='#a5d6ff';
  for(let i=rings.length-1;i>=0;i--){
    const r=rings[i];r.life+=dt;
    const q=r.life/r.duration;
    if(q>=1){rings.splice(i,1);continue}
    if(Math.abs(r.x-px)<gap&&r.y>base)continue;
    ctx.globalAlpha=(1-q)*.59;
    const rx=r.r*Math.sqrt(q),ry=rx*.17;
    if(q<.19)ctx.fillRect(r.x,r.y-q*24,2,3);
    for(let s=-1;s<=1;s+=2){
      ctx.fillRect(r.x-rx*.54,r.y+ry*s,rx*1.08,1);
      ctx.fillRect(r.x+rx*s-1,r.y-1,2,2);
      ctx.fillRect(r.x+(s>0?.54:-.91)*rx,r.y-ry*.61,.38*rx,1);
      ctx.fillRect(r.x+(s>0?.54:-.91)*rx,r.y+ry*.61,.38*rx,1)
    }
  }
  ctx.fillStyle='#b3dcff';
  canvas.writeRain?.(now);
  for(const d of drops){
    if(d.letter)continue;
    const prev=d.y;
    d.y+=d.v*dt;d.x-=d.v*dt*d.wind;
    const dx=d.x-px;
    if(Math.abs(dx)<=rad){
      const edge=topAt(dx);
      if(d.y>=edge){
        if(prev<edge+3&&d.ground>edge&&Math.random()<.76)splash(d.x,edge-2);
        reset(d,false);continue;
      }
    }
    if(d.y>d.ground||d.y>h+d.len){
      ring(d.x,d.ground);reset(d,false);continue;
    }
    const x=Math.floor(d.x),y=Math.floor(d.y),len=Math.ceil(d.len);
    ctx.globalAlpha=d.alpha*.62;
    ctx.fillRect(x+(len>=14?1:0),y-len,d.weight,len*.54);
    ctx.globalAlpha=d.alpha;
    ctx.fillRect(x,y-Math.ceil(len*.46),d.weight,Math.ceil(len*.46));
  }
  for(let s=-1;s<=1;s+=2){
    if(Math.random()<dt*13)drips.push({x:px+s*rad,y:base+rad*s*angle,vx:s*random(12,66),v:random(45,175),end:random(Math.max(view.shore,base+90),h+65)})
  }
  for(let i=drips.length-1;i>=0;i--){
    const d=drips[i];d.x+=d.vx*dt;d.v+=1650*dt;d.y+=d.v*dt;
    if(d.y>d.end||d.y>h+10||Math.abs(d.x-px)<rad-2&&d.y>topAt(d.x-px)){drips.splice(i,1);if(d.y>d.end)ring(d.x,d.y);continue}
    ctx.globalAlpha=.8;ctx.fillRect(d.x,d.y,2,Math.min(14,d.v*.023))
  }
  for(let i=splashes.length-1;i>=0;i--){
    const p=splashes[i];p.life-=dt;p.x+=p.vx*dt;p.vy+=720*dt;p.y+=p.vy*dt;
    if(p.life<=0||(Math.abs(p.x-px)<rad&&p.y>base)){splashes.splice(i,1);continue}
    ctx.globalAlpha=Math.min(1,p.life*9);ctx.fillRect(p.x,p.y,p.size,p.size*1.45)
  }
  ctx.globalAlpha=1;
  ctx.save();ctx.translate(px,base);ctx.rotate(angle);ctx.scale(scale,scale);
  ctx.drawImage(umbrella,-46,-35);ctx.restore();
  requestAnimationFrame(draw)
}
requestAnimationFrame(draw);

function state(el,enabled,label){
  el.setAttribute('aria-pressed',String(enabled));el.setAttribute('aria-label',label);el.title=label
}
let audio,output;
function rainSound(){
  audio=new (window.AudioContext||window.webkitAudioContext)();
  output=audio.createGain();output.gain.value=0;output.connect(audio.destination);
  const rate=audio.sampleRate;
  function bed(duration,mode,hz,Q,volume){
    const track=audio.createBuffer(2,Math.ceil(duration*rate),rate);
    for(let channel=0;channel<2;channel++){
      const data=track.getChannelData(channel);
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    }
    const sound=audio.createBufferSource(),tone=audio.createBiquadFilter(),gain=audio.createGain();
    tone.type=mode;tone.frequency.value=hz;tone.Q.value=Q;
    gain.gain.value=volume;sound.buffer=track;sound.loop=true;sound.connect(tone).connect(gain).connect(output);sound.start();
    const lfo=audio.createOscillator(),depth=audio.createGain();
    lfo.frequency.value=random(.07,.2);depth.gain.value=.12*volume;lfo.connect(depth).connect(gain.gain);lfo.start()
  }
  bed(5.75,'lowpass',420,.5,.65);bed(6.7,'bandpass',1600,.62,.145);bed(4.4,'highpass',5200,.5,.048);
  const beats=audio.createBuffer(2,rate*13,rate);
  for(let ch=0;ch<2;ch++){
    const data=beats.getChannelData(ch);
    for(let j=0;j<1650;j++){
      let start=Math.floor(random(0,data.length-rate*.08)),freq=random(570,3900),amp=.17*Math.pow(Math.random(),3);
      for(let k=0;k<.06*rate;k++){
        const t=k/rate;
        data[start+k]+=amp*Math.exp(-t*random(95,210))*(Math.sin(6.283*freq*t*(1+t*2))*.6+Math.random()-.5)
      }
    }
  }
  const clicks=audio.createBufferSource();clicks.buffer=beats;clicks.loop=true;clicks.connect(output);clicks.start();
}
$('sound').onclick=async()=>{
  if(!audio)rainSound();
  await audio.resume();
  const on=$('sound').getAttribute('aria-pressed')==='false';
  output.gain.setTargetAtTime(on?.62:0,audio.currentTime,on?.18:.045);
  state($('sound'),on,on?'Mute rain sound':'Turn on rain sound')
};
const full=$('screen');
full.hidden=!document.fullscreenEnabled;
full.onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  }catch{full.hidden=true}
};
document.addEventListener('fullscreenchange',()=>state(full,!!document.fullscreenElement,document.fullscreenElement?'Exit fullscreen':'Enter fullscreen'));
