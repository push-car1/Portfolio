'use strict';
(()=>{
const get=id=>document.getElementById(id);
const make=(tag,cls='',text='')=>{
  const el=document.createElement(tag);el.className=cls;el.textContent=text;return el
};
const book=get('journal'),spread=get('spread'),picker=get('chapters');
const prev=get('earlier'),next=get('later'),close=get('close-journal');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const single=matchMedia('(max-width: 760px)');
const chapters=[
  ['home','Pushkar Koppeti','The cat gets the umbrella when you leave.'],
  ['projects','Projects','It all started with one raindrop.'],
  ['competitions','Competitions','Three builds, three very different problems.'],
  ['about','About me','One last pixel before bed…'],
  ['resume','Résumé','The whole journey on a single scroll.'],
  ['contact','Get in touch','What should we build next?']
];
const two=n=>String(n).padStart(2,'0');
const artCache=new Map();
let page=0,pending=0,oldOverflow='',touch=null,fold=null;
chapters.forEach(([id,label],i)=>{
  const opt=make('option','',two(i+1)+' · '+(i?label:'Home'));opt.value=i;picker.append(opt)
});
function canvasOf(w,h){
  const c=make('canvas');c.width=w;c.height=h;return c
}
function grain(){
  const paper=canvasOf(168,164),pen=paper.getContext('2d');
  for(let i=0;i<3200;i++){
    pen.fillStyle=i%3?'#73462814':'#fffce76e';
    pen.fillRect(Math.floor(Math.random()*168),Math.floor(Math.random()*164),i%13?1:4,1)
  }
  book.style.setProperty('--fiber','url('+paper.toDataURL()+')')
}
// Small, fixed-resolution illustrations for the six plates.
function plate(i){
  const day=document.documentElement.classList.contains('sunrise');
  const key=i+':'+day;
  if(artCache.has(key))return artCache.get(key);
  const panel=canvasOf(224,144),c=panel.getContext('2d');
  c.imageSmoothingEnabled=false;
  const box=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
  const gold='#ffcf68',honey='#e38a44',red='#ed6159',paper='#ffefbb',shade='#263056',black='#111831';
  const halo=(x,y,r,f)=>{
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,f);g.addColorStop(1,'transparent');box(x-r,y-r,2*r,2*r,g)
  };
  const sky=c.createLinearGradient(0,0,0,144);
  sky.addColorStop(0,day?'#734573':'#0a173b');sky.addColorStop(.62,day?'#ff935f':'#465799');
  sky.addColorStop(1,day?'#fbd28c':'#fc8b78');box(0,0,224,144,sky);
  for(let j=0;j<130;j++){
    const x=j*173%224,y=(j*71+j*j)%112;
    box(x,y,1,1,'#fff9d481');
    if(j%10===0){box(x-1,y,3,1,paper);box(x,y-1,1,3,paper)}
  }
  for(let j=0;j<3;j++)for(let x=0;x<224;x++){
    const y=91+j*17-7*Math.sin(x*.11+j)-9*Math.cos(x*.074+j*7)-4*Math.sin(x*.32);
    box(x,y,1,144,['#68609a','#32396a','#192746'][j])
  }
  halo(112,66,76,'#ffb77269');
  if(i===0){
    // Keep the journal's first view connected to the current lake.
    const still=canvasOf(896,576);landscape(still,896,576);
    c.drawImage(still,0,0,224,144);
    const drawPier=pier(224,144,155,118,.94);
    drawPier(c,1.2);paintCat(c,155,114,.93,1);
    c.drawImage(umbrella,119,41,71,59);
    for(let n=0;n<87;n++)box(n*31%224,n*n*23%144,1,3+n%5,'#c7e7ff62')
  }else if(i===1){
    for(const [j,id] of ['hydro','industrial','space'].entries()){
      const x=[6,120,63][j],y=[32,16,65][j];
      box(x-2,y-2,103,68,black);box(x,y,99,64,paper);c.drawImage(get(id),x+3,y+3,93,54);
      box(x+36,y-4,26,8,'#dbaf78db')
    }
  }else if(i===2){
    for(const x of [66,135]){
      box(x,30,24,6,gold);box(x+2,36,6,17,honey);box(x+16,34,7,20,gold);
      box(x+6,51,14,7,honey);box(x+9,58,12,5,gold)
    }
    box(108,72,9,28,honey);box(109,76,4,21,paper);
    for(let y=0;y<56;y++){
      const n=30-Math.floor(25*(y/56)**3);
      box(112-n,y+23,n*2,1,honey);box(114-n,y+23,n*1.52,1,gold);box(117-n,y+23,4,1,paper)
    }
    box(78,21,68,6,paper);box(79,26,66,3,honey);
    for(let j=0;j<2;j++)box(97-6*j,96+6*j,30+12*j,6,gold);
    box(85,107,54,18,black);box(90,110,44,13,shade);box(102,112,20,9,honey);
    box(105,113,16,6,gold);
    for(const [j,row] of [4,4,31,14,14,27,17].entries())for(let k=0;k<5;k++)if(row&(16>>k))box(104+3*k,39+3*j,3,3,red);
    for(let n=0;n<5;n++)box(40+n*29,127+n%2*5,22,2,'#9f85a5')
  }else if(i===3){
    c.drawImage(get('desk'),0,0,224,144)
  }else if(i===4){
    box(66,29,95,98,black);box(63,24,95,94,'#e7ac62');box(68,22,85,94,paper);
    for(const y of [16,110]){
      box(56,y,110,13,'#ae563e');box(57,y+1,106,7,gold);box(61,y+1,96,2,paper);
      for(const x of [53,163])box(x,y-2,6,17,'#673643')
    }
    box(81,37,49,6,shade);for(let j=0;j<7;j++)box(81,52+j*7,40+(j*13%22),2,'#bf885b');
    box(133,102,7,28,'#9a3147');box(145,99,7,28,red);
    box(128,88,28,19,'#ac3e43');box(132,83,20,29,'#ac3e43');
    box(132,88,20,19,red);box(139,92,6,11,paper);box(136,95,12,5,paper)
  }else{
    box(56,57,114,67,black);box(58,58,110,62,paper);
    for(let j=0;j<53;j++){
      const u=Math.round(j*.75);
      box(58+j,58-u,110-j*2,2,gold);
      box(58+j,58+u,110-j*2,2,'#dc8754')
    }
    box(71,36,82,47,'#ffc87e');box(74,33,76,46,paper);
    for(const [j,row] of [54,127,127,127,62,28,8].entries())for(let k=0;k<7;k++)if(row&(64>>k))box(98+4*k,42+4*j,4,4,red);
    for(let j=0;j<54;j++){
      box(58+j,58+j*.71,1,62-j*.71,gold);box(167-j,58+j*.71,1,62-j*.71,honey);
      box(58+j,119-j*.55,110-j*2,2,'#ffe498')
    }
  }
  artCache.set(key,panel.toDataURL());return artCache.get(key)
}
function pages(index){
  const [id,label,note]=chapters[index],source=get(id);
  const art=make('div','journal-paper plate'),copy=make('div','journal-paper entry');
  const frame=make('div','print'),image=make('img');
  image.alt=['The umbrella on the dock','Three project postcards','A gold trophy in the mountains','My desk at night','A scroll with a red seal','A letter with a heart'][index];
  image.src=plate(index);frame.append(image);
  art.append(make('span','plate-label','AFTER RAIN  /  '+two(index+1)),frame,make('p','scrawl',note));
  const chapter=make('div','entry-body');chapter.tabIndex=0;
  chapter.setAttribute('aria-label',label);
  chapter.append(make('h2','',label));
  function add(tag,text,css=''){chapter.append(make(tag,css,text))}
  function link(from,text){
    const a=make('a','',text||from.textContent.trim());
    a.href=from.href;
    if(from.download)a.download=from.download;
    if(from.target){a.target=from.target;a.rel='noopener'}
    if(from.classList.contains('play')){
      a.onclick=e=>{e.preventDefault();leave();from.click()}
    }
    chapter.append(a)
  }
  if(id==='home'){
    add('p',source.querySelector('.intro p').textContent);
    add('p','The first thing I built here was an umbrella for the cursor. The lake, the cabin and the cat came later.');
    link(source.querySelector('.play'));
    const moon=make('button','page-action','Explore the Moon');
    moon.onclick=()=>{leave();get('home').scrollIntoView({behavior:'instant'});get('launch').click()};chapter.append(moon)
  }else if(id==='projects'||id==='competitions'){
    for(const row of source.querySelectorAll('article, .rainlink, li')){
      add('h3',row.querySelector('h3').textContent);add('p',row.querySelector('p').textContent);
      if(row.querySelector('small'))add('small',row.querySelector('small').textContent);
      link(row.classList.contains('rainlink')?document.querySelector('#home .play'):row.querySelector('a'))
    }
  }else if(id==='about'){
    for(const p of source.querySelectorAll('p'))add('p',p.textContent)
  }else if(id==='resume'){
    link(source.querySelector('a[download]'));
    for(const element of source.querySelector('.ink').children){
      if(element.localName==='a')link(element);
      else if(element.localName==='p'){
        const lines=Array.from(element.childNodes,n=>n.nodeName==='BR'?'\n':n.textContent);
        add('p',lines.join(''))
      }
      else add('h3',element.textContent)
    }
  }else{
    add('p',source.querySelector('p').textContent);
    for(const a of source.querySelectorAll('a'))link(a);
    const copyMail=make('button','page-action','Copy email');
    copyMail.onclick=async()=>{
      try{await navigator.clipboard.writeText(source.querySelector('.email a').textContent);copyMail.textContent='Email copied'}
      catch{copyMail.textContent='Select the address above to copy'}
    };chapter.append(copyMail)
  }
  copy.append(chapter,make('span','folio',two(index+1)+' / '+two(chapters.length)));
  const group=make('div','leaf-pair');group.append(art,copy);
  return group
}
function status(){
  picker.value=page;
  prev.disabled=page===0;
  next.textContent=page===chapters.length-1?'Credits →':'Next →'
}
function settle(){
  clearTimeout(pending);pending=0;
  const target=spread.querySelector('.flap')?.finalPage;
  if(target)spread.replaceChildren(target);
  for(const node of spread.querySelectorAll('.flap,.facing'))node.remove()
}
function turn(index){
  if(index>=chapters.length){
    leave();get('ending').scrollIntoView({behavior:reduce.matches?'instant':'smooth'});return
  }
  if(index<0||index===page)return;
  settle();
  const forward=index>page,old=spread.firstElementChild,fresh=pages(index);
  page=index;status();spread.replaceChildren(fresh);
  if(reduce.matches)return;
  const flap=make('div','flap '+(forward?'ahead':'back'));
  flap.inert=true;flap.setAttribute('aria-hidden','true');
  if(single.matches){
    if(forward)flap.append(old);
    else{spread.replaceChildren(old);flap.append(fresh)}
    const sheet=forward?old:fresh;
    sheet.scrollTop=0;
    spread.append(flap);
    const finish=()=>{spread.replaceChildren(fresh);pending=0};
    pending=setTimeout(finish,540);
    flap.finalPage=fresh
  }else{
    const front=forward?old.lastElementChild:old.firstElementChild;
    const facing=forward?old.firstElementChild:old.lastElementChild;
    const back=(forward?fresh.firstElementChild:fresh.lastElementChild).cloneNode(true);
    facing.classList.add('facing');facing.inert=true;
    back.classList.add('reverse');
    flap.append(front,back);spread.append(facing,flap);
    pending=setTimeout(settle,550)
  }
}
// Use a live rendering of the current viewport as the two folding panels.
function foldIn(snapshot){
  if(!snapshot)return;
  fold=make('div','fold-screen');fold.setAttribute('aria-hidden','true');
  for(let side=0;side<2;side++){
    const half=canvasOf(Math.ceil(snapshot.width/2),snapshot.height);
    half.getContext('2d').drawImage(snapshot,-side*half.width,0);
    fold.append(half)
  }
  book.append(fold);
  const node=fold;
  setTimeout(()=>node.remove(),940)
}
function openJournal(){
  if(canvas.inHistory||book.open||document.querySelector('dialog[open]'))return;
  let snapshot;
  if(!reduce.matches&&book.snapshot){
    try{snapshot=book.snapshot(document.documentElement.clientWidth,innerHeight)}catch{}
  }
  const center=innerHeight*.45;
  page=chapters.findIndex(([id])=>{
    const rect=get(id).getBoundingClientRect();
    return rect.top<=center&&rect.bottom>=center
  });
  if(page<0)page=0;
  oldOverflow=document.documentElement.style.overflow;
  document.documentElement.style.overflow='hidden';
  canvas.rainFrozen=true;
  if(!book.style.getPropertyValue('--fiber'))grain();
  spread.replaceChildren(pages(page));status();book.showModal();
  close.focus({preventScroll:true});foldIn(snapshot)
}
function leave(){
  if(!book.open)return;
  settle();fold?.remove();fold=null;touch=null;
  book.close();canvas.rainFrozen=false;
  document.documentElement.style.overflow=oldOverflow
}
for(const link of document.querySelectorAll('.journal-link'))link.onclick=openJournal;
close.onclick=leave;
book.oncancel=e=>{e.preventDefault();leave()};
book.onclick=e=>{if(e.target===book)leave()};
prev.onclick=()=>turn(page-1);next.onclick=()=>turn(page+1);
picker.onchange=()=>turn(Number(picker.value));
spread.addEventListener('touchstart',e=>{
  touch=e.touches.length===1?e.touches[0]:null
},{passive:true});
spread.addEventListener('touchend',e=>{
  if(!touch)return;
  const finger=e.changedTouches[0],dx=finger.clientX-touch.clientX,dy=finger.clientY-touch.clientY;
  if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.55)turn(page+(dx<0?1:-1));
  touch=null
},{passive:true});
single.addEventListener('change',()=>{if(book.open){settle();spread.replaceChildren(pages(page))}});
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||e.target.isContentEditable||
    e.target.closest?.('input,textarea'))return;
  if(e.shiftKey&&e.key.toLowerCase()==='j'){
    e.stopImmediatePropagation();e.preventDefault();
    if(!e.repeat)book.open?leave():openJournal();
    return
  }
  if(!book.open)return;
  e.stopImmediatePropagation();
  if(e.key==='Escape'){e.preventDefault();leave()}
  if(e.target===picker)return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();if(!e.repeat)turn(page+(e.key==='ArrowRight'?1:-1))
  }
},true);

// The credits stay in the document so the visitor can still scroll up.
const ending=get('ending'),roll=get('roll'),plus=get('plus');
const reel=ending.querySelector('.credit-strip');
let phase='waiting',painted=false;
function paintEnding(){
  const lake=get('credit-lake'),c=lake.getContext('2d');
  const poster=canvasOf(1280,600);landscape(poster,1280,600);
  c.imageSmoothingEnabled=false;c.drawImage(poster,0,0,640,300);
  const dock=pier(640,300,463,240,1.7);
  dock(c,1);paintCat(c,463,234,1.7,1);c.drawImage(umbrella,393,86,142,113);
  painted=true
}
function labelTheme(){
  const day=document.documentElement.classList.contains('sunrise');
  plus.textContent=day?'Return to night':'New Game+';
  plus.title=day?'Restore the moonlit lake':'Play again at sunrise'
}
function finishCredits(){
  phase='finished';ending.classList.remove('rolling');ending.classList.add('complete');
  plus.hidden=false;roll.textContent='Replay credits';labelTheme()
}
function playCredits(){
  if(reduce.matches){finishCredits();return}
  phase='rolling';ending.classList.remove('complete');plus.hidden=true;roll.textContent='Skip credits';
  ending.classList.add('rolling');reel.style.animationPlayState='running'
}
roll.onclick=()=>{if(phase==='finished')playCredits();else finishCredits()};
reel.addEventListener('animationend',e=>{if(e.animationName==='roll-names')finishCredits()});
reduce.addEventListener('change',()=>{if(reduce.matches)finishCredits()});
const watch=new IntersectionObserver(([item])=>{
  if(item.isIntersecting&&!painted)paintEnding();
  const visible=item.isIntersecting&&item.intersectionRatio>=.55;
  if(visible&&phase==='waiting')playCredits();
  if(phase==='rolling')reel.style.animationPlayState=visible?'running':'paused'
},{threshold:[0,.55]});
if(reduce.matches)finishCredits();
watch.observe(ending);
plus.onclick=()=>{
  if(canvas.painting)document.querySelector('.ink-restore')?.click();
  const day=document.documentElement.classList.toggle('sunrise');
  try{localStorage.setItem('after-rain.sky',day?'sunrise':'night')}catch{}
  labelTheme();resize();restart();paintEnding();
  const home=get('home');
  home.scrollIntoView({behavior:'instant'});
  document.querySelector('.brand').focus({preventScroll:true});
  if(!reduce.matches&&home.animate)home.animate([{opacity:.36},{opacity:1}],{duration:940,easing:'ease-out'})
}
})();
