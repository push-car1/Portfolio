'use strict';
const menu=$('menu'),links=$('links');
function toggleMenu(open){
  links.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
}
menu.onclick=()=>{toggleMenu(!links.classList.contains('open'));if(links.classList.contains('open'))links.querySelector('a').focus()};
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&links.classList.contains('open')){toggleMenu(false);menu.focus()}
});
document.addEventListener('focusin',e=>{if(!links.contains(e.target)&&e.target!==menu)toggleMenu(false)});
$('year').textContent=new Date().getFullYear();
let notice;
$('copy').onclick=async()=>{
  const address=document.querySelector('.email a');
  try{
    await navigator.clipboard.writeText(address.textContent);
    $('message').textContent='Email copied!';
  }catch{
    const selection=getSelection(),range=document.createRange();
    range.selectNodeContents(address);selection.removeAllRanges();selection.addRange(range);
    $('message').textContent='Email selected. Use Copy to save it.';
  }
  clearTimeout(notice);notice=setTimeout(()=>$('message').textContent='',3500)
};

// Miniature landscapes, painted directly into the project covers.
function poster(id,colors,t=0,target=$(id),outage=false){
  const c=target.getContext('2d');
  c.save();c.scale(target.width/204,target.height/(id==='desk'?136:118));
  let seed=4515;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
  const disk=(x,y,r,col)=>{
    for(let j=-r;j<=r;j++){
      let half=Math.round(Math.sqrt(r*r-j*j));box(x-half,y+j,half*2+1,1,col)
    }
  };
  const shine=(x,y,r,color)=>{
    const g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');box(x-r,y-r,r*2,r*2,g)
  };
  const night='#091029',cream='#fff5cf';
  const bg=c.createLinearGradient(0,0,0,94);
  colors.forEach((color,i)=>bg.addColorStop(i/(colors.length-1),color));box(0,0,204,136,bg);
  for(let j=0;j<100;j++){
    const x=rnd()*204,y=rnd()*82;
    box(x,y,1,1,'#fff6ddaf')
    if(j%11===0){c.globalAlpha=.6+.4*Math.sin(t*3+j);box(x-1,y,3,1,cream);box(x,y-1,1,3,cream);c.globalAlpha=1}
  }
  function hills(y,amp,col){
    for(let x=0;x<204;x++){
      const level=y+amp*(Math.sin(x*.064+y)*.68+Math.cos(x*.157)*.23+Math.sin(x*.32)*.11)+rnd()*2;
      box(x,level,1,130,col)
    }
  }
  if(id==='space'){
    shine(148,39,49,'#a591ffb3');disk(148,39,24,'#ead4ff');disk(152,41,22,'#ad9aea');
    disk(155,42,6,'#9a83d4');disk(145,28,4,'#9a83d4');disk(165,35,3,'#9a83d4');
    for(let i=0;i<12;i++)box(16+rnd()*170,35+rnd()*41,12+rnd()*36,1,'#f7d6ff51')
    hills(77,13,'#736aba');hills(91,10,'#43487f');hills(101,9,'#171d44');
    for(let j=0;j<120;j++)box(rnd()*204,103+rnd()*15,1+rnd()*9,1,'#4c4871');
    box(29,82,94,16,night)
    for(const x of [88,56]){
      const r=x===56?19:13;
      disk(x,85,r,night);disk(x,85,r-2,'#e9e8ff');disk(x-3,87,r-3,'#7e85b6');
      box(x-r-2,84,2*r+4,16,night);box(x-r,86,2*r,9,'#53567f');
      for(let i=x-r+2;i<x+r-3;i+=6)box(i,87,4,4,outage?(Math.sin(t*4+i)>0?'#ed6159':'#242745'):'#ffe589')
      shine(x,90,18,'#ff993643')
    }
    box(55,45,2,22,night);box(56,46,1,20,'#aacafa');box(57,45,14,8,'#ff555d');box(59,47,4,2,cream)
    const slope=.2+.32*Math.sin(t*.75);
    for(let i=0;i<34;i++){
      const y=73-(i-16)*slope;
      box(131+i,y,1,10,i%6?'#14275b':'#a29bda');box(131+i,y,1,1,'#e2e7ff')
    }
    const x=105+Math.abs((t*6)%60-30),step=Math.sin(t*8)>0?1:0;
    box(x-1,92,9,9,night);box(x,93,7,7,cream);box(x+2,94,5,4,'#603b54');
    box(x+3,94,3,2,'#ffc369');box(x,101,7,6,'#b0b7ec');box(x-2,101,3,4,cream);
    box(x,107,2,2+step,cream);box(x+5,107,2,3-step,cream);
    box(146,84,3,18,night);
  }
  if(id==='hydro'){
    for(let j=0;j<35;j++)box(rnd()*204,25+rnd()*52,rnd()*42,1,'#a3fff950');
    hills(66,18,'#3486a2');hills(75,10,'#195576');hills(82,8,'#093851');
    box(0,86,204,32,'#154967');
    for(let j=0;j<250;j++)box(rnd()*204,86+rnd()*32,1+rnd()*13,1,j%3?'#2b819280':'#50ddde7a');
    c.save();c.translate(0,Math.round(Math.sin(t*2.3)*3));shine(102,62,67,'#47fbeed6');
    for(let i=0;i<62;i++){
      const s=i<34?Math.floor(i*.64):Math.round(Math.sqrt(22**2-(i-40)**2));
      box(102-s,16+i,2*s+1,1,'#d5fffa');
      if(s>2)box(104-s,16+i,2*s-3,1,i>57?'#1176bd':'#2ad6ea');
      if(s>5)box(107-s,16+i,2*s-9,1,i>45?'#1e8ad8':'#43ecf5')
    }
    for(let i=0;i<11;i++)box(95-i*.56,40+i,3,3,cream);
    box(86,56,3,4,cream);c.restore();
    for(let j=0;j<3;j++){
      const r=(t*14+j*12)%36;c.globalAlpha=1-r/36;
      box(102-r,90+r*.22,2*r,1,'#c6ffff');box(102-r,90-r*.16,2*r,1,'#c6ffff')
    }
    c.globalAlpha=1;box(88,88,28,1,cream);box(82,89,6,1,cream);box(116,89,6,1,cream);box(85,91,34,1,'#89f5ff')
  }
  if(id==='industrial'){
    shine(143,59,60,'#ffb757c9');disk(143,59,28,'#ffd37a');
    for(let j=0;j<20;j++)box(rnd()*163,30+rnd()*47,15+rnd()*55,1+rnd()*2,'#ec6c675b')
    for(let x=0;x<204;x+=8)box(x,65+rnd()*24,9,50,'#8c4657');
    for(const x of [24,54,77,168]){
      const y=26+rnd()*27;
      box(x,y,9,67,'#392644');box(x+7,y,2,62,'#bf5651');box(x-1,y,11,3,'#261e37');
      for(let i=0;i<3;i++)box(x,y+7+i*8,9,3,'#e78160');
      for(let i=0;i<16;i++)disk(x+3-i*1.85+Math.sin(t*2+i*.27)*i*.34,y-4-i+Math.sin(t*2+i)*1.1,Math.round(2+i*.24),'#a9799244')
    }
    for(let j=0;j<4;j++){
      for(let k=0;k<33;k++)box(j*33+k,69+k*.44,1,48,'#1d1c38');
      for(let k=0;k<5;k++)box(4+j*33+k*6,87,4,7,k%3?'#ff9d54':'#ffe183')
    }
    box(138,78,57,34,night);
    for(let i=0;i<5;i++)box(144+i*10,84,5,6,Math.cos(t*1.5+i)>-.55?'#ffb36a':'#7e4961');
    for(let x=0;x<204;x+=11)box(x,96+rnd()*8,12,24,night)
    for(let j=0;j<11;j++)shine(12+j*18,90,16,'#ff692944')
  }
  if(id==='desk'){
    disk(47,34,14,'#ffefbb');disk(52,30,13,'#303a69');
    hills(73,15,'#2c487d');hills(82,8,'#152c57');
    for(let j=0;j<72;j++)box(rnd()*204,85+rnd()*10,1+rnd()*4,1,'#ffb863')
    for(let x=0;x<205;x+=67)box(x,0,4,100,night)
    box(0,0,204,7,night);box(0,98,204,38,'#4a3147');box(0,98,204,4,night)
    for(let i=0;i<50;i++)box(rnd()*204,103+rnd()*30,rnd()*33,1,'#241c36');
    box(57,43,93,64,night);box(60,46,87,55,'#6878ae');box(63,49,81,49,'#0e1b38');
    for(let i=0;i<9;i++){box(70+(i%3)*4,56+i*4,7+rnd()*30,2,['#ffa16f','#75dfd8','#fc6c84'][i%3]);box(113,56+i*4,4+rnd()*19,2,'#6377c2')}
    box(49,105,109,7,night);box(50,105,107,3,'#8e9fd4');box(93,105,21,2,'#404567');
    shine(100,75,62,'#43a0ff24');
    box(25,88,23,23,night);box(27,90,19,17,'#e47455');box(23,91,4,12,'#fca981');box(21,93,3,8,'#fca981');
    for(let i=0;i<17;i++)box(34+Math.sin(i*.45)*2,67+i,2,1,'#ffe8d98b')
    paintCat(c,174,112,1.04,2)
  }
  c.restore()
}
poster('space',['#171536','#523d91','#d69aef']);
poster('hydro',['#102947','#136687','#6de4df']);
poster('industrial',['#271942','#b85261','#ffac64']);
poster('desk',['#181b43','#384780','#f7928a']);
