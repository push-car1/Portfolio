'use strict';
// Both scenes load this file after their rain simulation. The same particles
// can pass from the downpour into the letters and back into the downpour.
(()=>{
const title=document.querySelector('#home h1');
const quiet=matchMedia('(prefers-reduced-motion: reduce)');
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
const letters={
  P:[30,17,17,30,16,16,16],U:[17,17,17,17,17,17,14],
  S:[15,16,16,14,1,1,30],H:[17,17,17,31,17,17,17],
  K:[17,18,20,24,20,18,17],A:[14,17,17,31,17,17,17],
  R:[30,17,17,30,20,18,17],O:[14,17,17,17,17,17,14],
  E:[31,16,16,30,16,16,31],T:[31,4,4,4,4,4,4],I:[31,4,4,4,4,4,31]
};
const words=['PUSHKAR','KOPPETI'];
let due=performance.now()+15000,phrase=null;
const board=document.createElement('canvas');
board.id='rain-writing';board.setAttribute('aria-hidden','true');
board.hidden=true;stage.append(board);
function layout(){
  const points=[];
  const bounds=canvas.getBoundingClientRect();
  const headline=title?.getBoundingClientRect();
  const inline=!title&&w>=780;
  const step=title?Math.min(headline.width/42,headline.height/17):
    Math.min(w*.86/(inline?85:41),h*(inline?.105:.195)/(inline?7:16));
  const left=title?headline.left-bounds.left:(w-step*(inline?85:41))/2;
  const top=title?headline.top-bounds.top+(headline.height-step*16)/2:
    Math.max(88,Math.min(h*.26,h*.44-step*(inline?7:16)));
  if(top+bounds.top<0||top+bounds.top+(inline?7:16)*step>innerHeight)return;
  words.forEach((word,line)=>{
    [...word].forEach((letter,index)=>{
      letters[letter].forEach((row,j)=>{
        for(let k=0;k<5;k++)if(row&(16>>k)){
          const col=index*6+k;
          points.push({x:left+step*(col+(inline?44*line:0)),y:top+step*(j+(inline?0:9*line)),
            line,phase:(col+line*16)/57})
        }
      })
    })
  });
  return {points,step}
}
function gather(now){
  const grid=layout();
  if(!grid)return;
  const {points,step}=grid;
  const density=step>=20?3:step>=11?2:1;
  const cell=step/density;
  const count=points.length*density*density;
  const available=drops.slice().sort((a,b)=>a.x-b.x);
  const targets=[];
  for(const point of points){
    for(let i=0;i<density;i++)for(let j=0;j<density;j++){
      targets.push({...point,x:point.x+(i+.5)*cell,y:point.y+(j+.5)*cell})
    }
  }
  // Keep some ordinary rain falling on small screens. Extra droplets split
  // from the nearest streak and leave the simulation when they land.
  const budget=Math.min(count,Math.floor(.56*available.length));
  const actors=[];
  targets.sort((a,b)=>a.x-b.x);
  let assigned=0;
  targets.forEach((goal,i)=>{
    const extra=assigned>=Math.floor((i+1)*budget/count);
    const source=extra?(i+.5)/count:(assigned+.5)/budget;
    const original=available[Math.floor(source*available.length)];
    const d=extra?{...original}:original;
    if(!extra)assigned++;
    d.letter=true;
    actors.push({d,extra,goal,fromX:d.x,fromY:d.y,seed:Math.random(),delay:goal.phase*.65+Math.random()*.37})
  });
  board.width=Math.round(w*dpr);board.height=Math.round(h*dpr);board.hidden=false;
  const pen=board.getContext('2d');
  pen.scale(dpr,dpr);
  phrase={actors,cell,pen,start:now,release:now+4820}
}
function clearWord(){
  if(!phrase)return;
  for(const {d} of phrase.actors)if(d.letter){d.letter=false;reset(d,false)}
  board.hidden=true;board.width=board.height=1;
  if(title)title.style.removeProperty('opacity');
  phrase=null
}
function activity(){
  const now=performance.now();
  due=now+15000;
  if(phrase)phrase.release=Math.min(phrase.release,now)
}
function dismiss(){clearWord();activity()}
canvas.clearWriting=dismiss;
for(const event of ['pointermove','pointerdown','pointerup','keydown','wheel'])window.addEventListener(event,activity,{capture:true,passive:true});
for(const event of ['scroll','resize','pagehide','blur','focus'])window.addEventListener(event,dismiss,{passive:true});
document.addEventListener('visibilitychange',dismiss);
quiet.addEventListener('change',dismiss);
canvas.writeRain=now=>{
  if(!phrase){
    if(now<due||quiet.matches||document.hidden)return;
    due=Infinity;
    gather(now);
    if(!phrase)return
  }
  const {actors,cell,pen,start,release}=phrase;
  const t=(now-start)/1000,fall=(now-release)/1000;
  if(fall>1.35){clearWord();return}
  pen.clearRect(0,0,w,h);
  if(title)title.style.opacity=String(1-smooth((t-.1)/1.1)*(1-smooth((fall-.22)/.83)));
  const size=Math.max(2,Math.round(cell*.80));
  for(const actor of actors){
    const {d,goal,extra,fromX,fromY,seed,delay}=actor;
    if(!d.letter)continue;
    const free=fall-seed*.48-goal.phase*.2;
    // Bend the original falling path into a bead. An early movement releases
    // each drop from its current position instead of jumping to the target.
    if(free<=0){
      const age=Math.max(0,Math.min(t,(release-start)/1000));
      const u=smooth((age-delay)/1.36);
      const drift=(1-u)*Math.min(age,.45)*d.v*.48;
      d.x=fromX+(goal.x-fromX)*u-drift*d.wind+Math.sin(u*Math.PI)*(seed-.5)*56;
      d.y=fromY+(goal.y-fromY)*u+drift;
      actor.form=u;actor.y=d.y
    }else{
      if(actor.y===undefined)actor.y=d.y;
      d.y=actor.y+free*free*d.v*1.65;
      d.x-=d.wind*(d.y-(actor.prevY??actor.y));
      actor.prevY=d.y;
      if(free>.32&&!extra){
        d.letter=false;
        if(d.y>=d.ground||d.y>=h)reset(d,false);
        continue
      }
    }
    const u=actor.form||0,shine=.5+.5*Math.sin(t*4.3+seed*23+goal.phase*7);
    const drop=Math.max(0,free);
    const a=u*(1-smooth(drop/(extra ? .52 : .32)));
    const r=Math.round(1+(size-1)*a);
    const wide=Math.max(1,Math.round(r*(.69+.14*shine)));
    const x=Math.round(d.x-wide/2),y=Math.round(d.y-r/2+Math.sin(t*2+seed*19)*a*.6);
    pen.globalAlpha=(.08+.1*shine)*a;
    pen.fillStyle=goal.line?'#38caff':'#94edff';
    pen.fillRect(x-1,y-r*.6,wide+2,r*1.9);
    pen.fillRect(Math.round(x+wide*.4),y-r*1.32,1,r*2.5);
    pen.globalAlpha=(d.alpha+(1-d.alpha)*a)*(extra?1-smooth(drop/.53):1);
    if(a<.95){
      pen.fillStyle='#9cdcff';pen.fillRect(x,y-(1-a)*d.len,Math.max(1,d.weight),(1-a)*d.len+r)
    }
    pen.fillStyle=goal.line?(shine>.75?'#c1ffff':'#6fdcff'):(shine>.66?'#fffde0':'#c6f7ff');
    pen.fillRect(x,y+1,wide,Math.max(1,r-1));
    pen.fillRect(x+Math.floor(wide/3),y-1,Math.ceil(wide/2),2);
    pen.fillStyle='#fff';pen.fillRect(x,y+1,Math.max(1,wide*.48),Math.max(1,r*.4));
    if(a>.95&&shine>.997&&seed>.47){
      pen.fillRect(x-r,y+Math.floor(r/2),r*3,1);pen.fillRect(x+Math.floor(wide/2),y-r,1,r*3)
    }
  }
  pen.globalAlpha=1
};

// A gray layer in the CSS "color" blend mode takes its luminance from
// the live page beneath. Brush strokes erase the layer, revealing the
// original moving artwork, controls and text without copying any of them.
const brand=document.querySelector('#home .brand')||document.querySelector('header h1');
const layer=document.createElement('div'),exit=document.createElement('button');
const spark=document.createElement('div');
for(const el of [layer,exit,spark])el.setAttribute('data-brush','');
layer.className='ink-veil';spark.className='ink-trail';exit.className='ink-restore';
layer.setAttribute('aria-hidden','true');spark.setAttribute('aria-hidden','true');
exit.type='button';exit.textContent='Restore color';exit.title='Restore color (Shift + C or Escape)';
const root=document.documentElement;
const screens=['outpost','field-notes','after-dark','gameview','journal'].map(id=>document.getElementById(id)).filter(Boolean);
let host=null,maps=new Map(),mask=null,trail=null,lastSpark=0,observer=null;
const unitScale=3;
function makeMask(){
  const paper=document.createElement('canvas');
  const brush=document.createElement('canvas');
  const b=brush.width=brush.height=96,ctx=brush.getContext('2d');
  const ink=ctx.createRadialGradient(b/2,b/2,0,b/2,b/2,b/2);
  for(const [at,alpha] of [[0,.98],[.28,.95],[.53,.59],[.78,.16],[1,0]]){
    ink.addColorStop(at,'rgba(0,0,0,'+alpha+')')
  }
  ctx.fillStyle=ink;ctx.fillRect(0,0,b,b);
  return {paper,brush,pen:paper.getContext('2d')}
}
function place(){
  if(!host)return;
  const page=host===document.body;
  const y=page?window.scrollY:host.scrollTop;
  mask.scroll=y;
  mask.paper.style.transform='translateY('+(-y)+'px)';
  trail=null
}
function sizeMask(){
  if(!host)return;
  const page=host===document.body;
  if(host.id==='field-notes'){
    const clip=host.getBoundingClientRect();
    Object.assign(layer.style,{left:clip.left+'px',top:clip.top+'px',width:clip.width+'px',height:clip.height+'px'})
  }else layer.removeAttribute('style');
  const width=page?root.clientWidth:host.clientWidth;
  const height=page?Math.max(root.scrollHeight,innerHeight):host.scrollHeight;
  if(!width||!height)return;
  const scale=Math.max(unitScale,Math.ceil(height/6400),Math.ceil(width/3200));
  const cols=Math.ceil(width/scale),rows=Math.ceil(height/scale);
  const {paper,pen}=mask;
  if(cols!==paper.width||rows!==paper.height||!mask.scale){
    let old;
    if(mask.scale){
      old=document.createElement('canvas');old.width=paper.width;old.height=paper.height;
      old.getContext('2d').drawImage(paper,0,0)
    }
    paper.width=cols;paper.height=rows;
    pen.fillStyle='#888';pen.fillRect(0,0,cols,rows);
    if(old){
      // Keep previous brushwork when the résumé opens or the phone rotates.
      const keep=old.width===cols?old.height:rows;
      pen.clearRect(0,0,cols,keep);pen.drawImage(old,0,0,cols,keep)
    }
    mask.scale=scale;
    paper.style.width=cols*scale+'px';paper.style.height=rows*scale+'px';
    pen.globalCompositeOperation='destination-out'
  }
  place()
}
function changeSurface(){
  if(!canvas.painting)return;
  const open=screens.filter(el=>el.open).pop();
  const next=open&&['gameview','after-dark','journal'].includes(open.id)?null:open||document.body;
  if(next===host)return;
  if(host)host.removeEventListener('scroll',place);
  layer.remove();exit.remove();spark.remove();
  host=next;
  if(!host)return;
  if(!maps.has(host))maps.set(host,makeMask());
  mask=maps.get(host);
  layer.replaceChildren(mask.paper);
  host.append(layer,spark,exit);
  host.addEventListener('scroll',place,{passive:true});
  sizeMask()
}
function disable(){
  if(!canvas.painting)return;
  canvas.painting=false;
  observer?.disconnect();observer=null;
  if(host)host.removeEventListener('scroll',place);
  exit.remove();layer.remove();spark.remove();layer.replaceChildren();spark.replaceChildren();
  root.classList.remove('restoring-color');
  maps.clear();host=mask=trail=null
}
function toggle(){
  if(canvas.painting){disable();return}
  if(canvas.inHistory||document.getElementById('after-dark')?.open)return;
  canvas.painting=true;
  root.classList.add('restoring-color');
  changeSurface();
  observer=new MutationObserver(changeSurface);
  for(const modal of screens)observer.observe(modal,{attributes:true,attributeFilter:['open']})
}
function paint(e){
  if(!host||!canvas.painting||!e.isPrimary||e.target===exit)return;
  const {pen,scale,brush,scroll}=mask;
  const r=layer.getBoundingClientRect();
  const x=e.clientX-r.left,y=e.clientY-r.top;
  if(x<0||y<0||x>r.width||y>r.height)return;
  const radius=Math.max(49,Math.min(106,Math.min(innerHeight,innerWidth)*.13));
  const a=trail||{x,y};
  const dist=Math.hypot(x-a.x,y-a.y);
  const steps=Math.max(1,Math.ceil(dist/(radius*.21)));
  for(let i=1;i<=steps;i++){
    const u=a.x+(x-a.x)*i/steps,v=a.y+(y-a.y)*i/steps;
    pen.drawImage(brush,(u-radius)/scale,(v+scroll-radius)/scale,2*radius/scale,2*radius/scale)
  }
  trail={x,y};
  const time=performance.now();
  if(!quiet.matches&&time-lastSpark>34){
    lastSpark=time;
    const glint=document.createElement('i');
    glint.style.left=(e.clientX+random(-11,11))+'px';glint.style.top=(e.clientY+random(-11,11))+'px';
    glint.style.color=['#ffe6a3','#ff978d','#8cefff','#fffbde'][Math.floor(Math.random()*4)];
    spark.append(glint);setTimeout(()=>glint.remove(),530)
  }
}
exit.onclick=disable;
if(brand){
  let taps=0,lastTap=0;
  brand.addEventListener('click',()=>{
    const now=performance.now();
    taps=now-lastTap<510?taps+1:1;lastTap=now;
    if(taps===3){taps=0;toggle()}
  })
}
window.addEventListener('keydown',e=>{
  if(e.isComposing||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.isContentEditable||
     e.target.closest?.('input,textarea,select'))return;
  if(canvas.inHistory||document.getElementById('after-dark')?.open)return;
  if((e.shiftKey&&e.key.toLowerCase()==='c')||(canvas.painting&&e.key==='Escape')){
    e.preventDefault();e.stopImmediatePropagation();toggle()
  }
},true);
for(const type of ['pointerdown','pointermove'])window.addEventListener(type,paint,{capture:true,passive:true});
for(const type of ['pointerup','pointercancel','blur'])window.addEventListener(type,()=>{trail=null});
document.addEventListener('pointerleave',()=>{trail=null});
window.addEventListener('resize',sizeMask);
window.addEventListener('scroll',place,{passive:true});
if(typeof ResizeObserver!=='undefined'){
  const sizes=new ResizeObserver(sizeMask);
  sizes.observe(document.body);
  for(const dialog of screens)sizes.observe(dialog)
}
window.addEventListener('pagehide',disable)
})();
