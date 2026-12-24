'use strict';
// A short circular buffer of particle coordinates. No screenshots or pointer
// events are stored outside this tab. Playback never mutates the live objects.
(()=>{
const origin=$('origin'),meter=$('counter'),button=$('rewind');
const root=document.documentElement,clock=meter.querySelector('output'),progress=meter.querySelector('progress');
const tape=[],capacity=142,limit=6;
let head=0,size=0,previous=-1,mark=null,frame=0,source='',start=0,before=null;
let homeWidth=0,homeHeight=0,lastPaint=-1,oldHeading=0;
const at=ago=>tape[(head+capacity-1-ago)%capacity];
const cursor=document.createElement('canvas');
cursor.width=13;cursor.height=17;
const cc=cursor.getContext('2d');
['#','##','#.#','#..#','#...#','#....#','#.....#','#......#','#.......#','#........#','#.....#####','#..##..#','#.#.#..#','##...#..#','.....#..#','......##'].forEach((row,i)=>{
  [...row].forEach((ch,j)=>{if(ch!==' '){cc.fillStyle=ch==='#'?'#0a1231':'#ffedb3';cc.fillRect(j,i,1,1)}})
});
stage.addEventListener('pointermove',e=>{
  if(!source&&!canvas.inHistory&&e.isPrimary){
    const rect=stage.getBoundingClientRect();
    mark=[e.clientX-rect.left,e.clientY-rect.top]
  }
});
stage.addEventListener('pointerleave',()=>{if(!source)mark=null});
function saveParticles(buf,items,fields){
  const len=items.length*fields.length;
  if(!buf||buf.length<len)buf=new Float32Array(len+64);
  let index=0;
  for(const p of items)for(const field of fields)buf[index++]=p[field];
  return buf
}
canvas.remember=(t,base)=>{
  if(reduced.matches||source)return;
  if(w!==homeWidth||h!==homeHeight||t-previous>.55){
    size=0;head=0;homeWidth=w;homeHeight=h
  }
  if(t-previous<.031)return;
  previous=t;
  const f=tape[head]??={};
  f.t=t;f.px=px;f.angle=angle;f.base=base;f.heart=loveUntil-t;f.cursor=mark;
  if(!f.rain||f.rain.length!==drops.length*5)f.rain=new Float32Array(drops.length*5);
  let j=0;
  for(const d of drops){
    if(d.letter||d.y<0)continue;
    f.rain[j++]=d.x;f.rain[j++]=d.y;f.rain[j++]=d.len;f.rain[j++]=d.weight;f.rain[j++]=d.alpha
  }
  f.length=j;
  f.spray=saveParticles(f.spray,splashes,['x','y','life','size']);f.s=splashes.length*4;
  f.lines=saveParticles(f.lines,drips,['x','y','v']);f.d=drips.length*3;
  f.water=saveParticles(f.water,rings,['x','y','life','r','duration']);f.r=rings.length*5;
  size=Math.min(size+1,capacity);head=(head+1)%capacity
};
function replay(age){
  if(!size)return;
  const target=at(0).t-age;
  let n=0;
  while(n<size-1&&at(n).t>target)n++;
  const f=at(n),extra=Math.max(f.t-target-.05,0);
  view.paint(target);canvas.reflection(target);
  ctx.clearRect(0,0,w,h);
  ctx.fillStyle='#a5d6ff';
  const water=f.water;
  for(let i=f.r-5;i>=0;i-=5){
    const x=water[i],y=water[i+1],q=(water[i+2]-extra)/water[i+4];
    if(q<=0||Math.abs(x-f.px)<rad*.96&&y>f.base)continue;
    drawRipple(x,y,water[i+3],q)
  }
  ctx.globalAlpha=1;dock(ctx,target);ctx.fillStyle='#b3dcff';
  const points=f.rain;
  for(let i=0;i<f.length;i+=5){
    const len=Math.ceil(points[i+2]),weight=points[i+3],a=points[i+4];
    // For an immediate rewind on a fresh page, continue the oldest drops
    // upwards until they leave the frame, without manufacturing a cursor path.
    const drift=extra*(.43+.037*len)*h;
    const x=Math.floor(points[i]+drift*.03),y=Math.floor(points[i+1]-drift);
    if(y<0)continue;
    ctx.globalAlpha=a*.62;ctx.fillRect(x+(len>=14?1:0),y-len,weight,len*.54);
    ctx.globalAlpha=a;ctx.fillRect(x,y-Math.ceil(len*.46),weight,Math.ceil(len*.46))
  }
  if(!extra){
    ctx.globalAlpha=.8;
    for(let i=f.d-3;i>=0;i-=3)ctx.fillRect(f.lines[i],f.lines[i+1],2,Math.min(14,f.lines[i+2]*.023));
    for(let i=f.s-4;i>=0;i-=4){
      ctx.globalAlpha=Math.min(1,f.spray[i+2]*9);
      ctx.fillRect(f.spray[i],f.spray[i+1],f.spray[i+3],f.spray[i+3]*1.45)
    }
  }
  ctx.globalAlpha=1;
  ctx.save();ctx.translate(f.px,f.base);ctx.rotate(f.angle);ctx.scale(scale,scale);
  ctx.drawImage(umbrella,-46,-35);ctx.restore();
  paintCat(ctx,cx,cy-unit*4,unit,target,f.heart);
  if(f.cursor&&!extra){
    for(let p=5;p>=0;p--){
      const point=at(Math.max(0,n-p)).cursor;
      if(!point)continue;
      ctx.globalAlpha=p===0?1:.36-p*.06;
      ctx.drawImage(cursor,point[0],point[1],20,26)
    }
    ctx.globalAlpha=1
  }
}
function resetScene(){
  cancelAnimationFrame(frame);meter.hidden=true;source='';
  root.classList.remove('reversing','flat');
  for(const key of ['widgets','world','weather','words','mono-time','paper-time','type-size'])root.style.removeProperty('--'+key);
  canvas.rainFrozen=false;canvas.inHistory=false;
  root.style.overflow=before.overflow;
  if(before.y)window.scrollTo({top:before.y,behavior:'instant'});
  before=null;lastPaint=-1;restart()
}
function stop(){
  if(!before)return;
  if(origin.open)origin.close();
  resetScene()
}
// A ShadowRoot keeps the browser's default HTML typography and link colors.
const bare=document.createElement('div');
origin.append(bare);
const page=bare.attachShadow({mode:'open'});
function add(tag,text,parent=page){
  const el=document.createElement(tag);el.textContent=text;parent.append(el);return el
}
function plain(){
  source='html';meter.hidden=true;
  root.classList.remove('reversing','flat');
  page.replaceChildren();
  const resume=add('button','Return to the present');resume.onclick=stop;
  add('h1',$('home').querySelector('h1').textContent);
  add('p',$('home').querySelector('.intro p').textContent);
  add('h2','Below the lake');
  const dive=add('a','Follow the moon’s reflection');
  dive.href='#abyss';dive.onclick=e=>{e.preventDefault();stop();$('reflection').click()};
  for(const id of ['projects','competitions','about','resume','contact']){
    const section=$(id);
    add('h2',section.querySelector('h2').textContent);
    for(const el of section.querySelectorAll(id==='resume'?'a[download]':'h3,p,a')){
      const copy=add(el.localName,el.textContent.trim());
      if(el.localName==='a'){
        copy.href=el.href;if(el.download)copy.download=el.download;
        if(el.target){copy.target=el.target;copy.rel='noopener'}
        if(el.classList.contains('play')||el.closest('.rainlink')){
          copy.onclick=e=>{e.preventDefault();stop();el.click()}
        }
        add('br','')
      }
    }
  }
  origin.showModal();origin.scrollTop=0;resume.focus({preventScroll:true})
}
function rewind(now){
  if(!source||source==='html')return;
  const t=Math.max(0,(now-start)/1000);
  if(t>=limit){plain();return}
  progress.value=t;clock.textContent=(limit-t).toFixed(1)+'s';
  if(!reduced.matches){
    if(t<4.75&&now-lastPaint>=30){replay(t);lastPaint=now}
    const ramp=(from,to)=>clamp((t-from)/(to-from),0,1);
    const prop=(name,value)=>root.style.setProperty('--'+name,String(value));
    prop('widgets',1-ramp(2.9,3.6));prop('world',1-ramp(3.55,4.65));prop('weather',1-ramp(3.85,4.71));
    prop('mono-time',ramp(3.5,4.9));prop('words',1-ramp(5.15,5.8));prop('paper-time',ramp(5.05,6));
    prop('type-size',(oldHeading-16)*(1-ramp(4.3,5.4))+16*ramp(4.3,5.4)+'px');
    root.classList.toggle('flat',t>=4.78)
  }
  frame=requestAnimationFrame(rewind)
}
function begin(kind){
  if(source||document.querySelector('dialog[open]'))return;
  canvas.clearSecrets?.();
  if(canvas.rainFrozen)return;
  canvas.clearWriting?.();
  before={overflow:root.style.overflow,y:window.scrollY};
  source=kind;start=performance.now();canvas.inHistory=true;canvas.rainFrozen=true;
  oldHeading=parseFloat(getComputedStyle(stage.querySelector('h1')).fontSize);
  root.style.overflow='hidden';
  if(before.y)window.scrollTo({top:0,behavior:'instant'});
  if(!reduced.matches)root.classList.add('reversing');
  meter.hidden=false;rewind(start)
}
window.addEventListener('keydown',e=>{
  if(source){
    e.stopImmediatePropagation();
    if(e.key==='Escape'){e.preventDefault();stop()}
    else if(e.key.toLowerCase()==='r'||source!=='html')e.preventDefault();
    return
  }
  if(e.key.toLowerCase()!=='r'||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.isComposing||
     e.target.isContentEditable||e.target.closest?.('input,textarea,select')||document.querySelector('dialog[open]'))return;
  e.preventDefault();e.stopImmediatePropagation();begin('keyboard')
},true);
window.addEventListener('keyup',e=>{
  if(source==='keyboard'&&e.key.toLowerCase()==='r')stop();
  if(source==='button'&&(e.key===' '||e.key==='Enter'))stop()
},true);
button.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  e.preventDefault();button.setPointerCapture(e.pointerId);begin('touch')
};
button.oncontextmenu=e=>e.preventDefault();
button.onpointerup=button.onpointercancel=button.onlostpointercapture=()=>{if(source==='touch')stop()};
button.onkeydown=e=>{
  if(!e.repeat&&(e.key===' '||e.key==='Enter')){e.preventDefault();begin('button')}
};
origin.oncancel=e=>{e.preventDefault();stop()};
function cancelHold(){if(source&&source!=='html')stop()}
window.addEventListener('blur',cancelHold);
window.addEventListener('resize',()=>{if(source&&source!=='html'&&stage.clientWidth!==homeWidth)cancelHold()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelHold()});
})();
