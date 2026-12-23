'use strict';
// Draw the near pier in the same pixel grid as the cat.
function pier(width,height,x,y,unit){
  const wood=document.createElement('canvas');
  const left=-56;
  const end=Math.ceil((width-x)/unit)+3;
  wood.width=end-left;wood.height=100;
  const g=wood.getContext('2d');
  let seed=214;
  const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
  function box(a,b,w,h,col){g.fillStyle=col;g.fillRect(Math.round(a)-left,Math.round(b)+28,Math.round(w),Math.round(h))}
  const dark='#080e20';
  for(let p=-43;p<end;p+=51){
    box(p,1,9,47,dark);box(p+1,7,2,34,'#273753');box(p+4,9,2,35,'#121b37');
    for(let j=0;j<20;j++)box(p+1+j,25-j,4,5,dark)
    for(let j=0;j<11;j++)box(p-5+rand()*10,42+rand()*8,rand()*14,1,j%2?'#31466c':dark)
  }
  box(-54,0,end+54,7,dark);box(-53,1,end+53,3,'#382637');
  for(let i=0;i<60;i++)box(-51+rand()*(end+51),1+rand()*3,rand()*11,1,rand()<.5?'#201d36':'#503343')
  for(let j=-54;j<end;j+=11){
    for(let k=0;k<9;k++){
      const a=j+Math.round((8-k)*(.53-j*.003));
      box(a,k-8,11,1,'#0b1124');box(a+1,k-8,10,1,k===0?'#7084a3':k===8?'#715264':rand()<.37?'#443748':'#354061')
      box(a+1,k-8,1,1,'#67617a')
      if(Math.abs(a-54)<33&&rand()<.85)box(a+1,k-8,rand()*10,1,'#ae6551')
      if(k===6)box(a+3,k-8,1,1,dark)
    }
  }
  for(const p of [-48,52]){
    const level=p<0?-16:-19;
    box(p,level,9,-level+5,dark);box(p+1,level,2,-level+2,'#423146');box(p+3,level,3,-level+2,'#212037')
    box(p+1,level-1,7,2,p<0?'#6c708e':'#fca85a');
    for(let j=0;j<3;j++){box(p,level+4+j*2,9,1,'#765248');box(p,level+4+j*2,4,1,'#ad7870')}
  }
  box(-22,-6,50,4,'#10162d');box(-16,-7,34,6,'#0c1224');
  return function paintDock(ctx,t){
    ctx.save();ctx.translate(x,y);ctx.scale(unit,unit);
    ctx.drawImage(wood,left,-28);
    ctx.translate(56,-20);
    const rect=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(a,b,w,h)}
    const glow=ctx.createRadialGradient(0,-7,1,0,-7,31+Math.sin(t*3)*1.5);
    glow.addColorStop(0,'#ffbe5ace');glow.addColorStop(.36,'#ff772358');glow.addColorStop(1,'#ff6b0800')
    rect(-34,-41,68,68,glow);
    rect(-3,-18,6,6,dark);rect(-2,-17,4,4,'#ad6246');rect(-2,-16,4,2,'#743833');
    rect(-4,-14,8,13,dark);rect(-5,-12,10,2,dark);rect(-5,-2,10,2,dark);
    rect(-3,-10,6,8,'#ff922b');rect(-2,-9,4,6,'#ffea73');rect(-1,-8,2,5,'#ffffc8');
    rect(-4,-12,7,1,'#754039');rect(-4,-2,8,1,'#994d32');
    rect(-4,-9,1,6,'#893c29');rect(3,-9,1,6,'#8e3d2a');
    ctx.restore()
  }
}
function paintCat(ctx,x,y,unit,t,love=0){
  ctx.save();ctx.translate(x,y);ctx.scale(unit,unit);
  const line='#080d20',fur='#15182d',light='#303959',rim='#6376a4',warm='#8b5357';
  const b=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
  // A curling tail and a white tip.
  const sway=Math.sin(t*1.3)*2.4;
  for(let i=0;i<=21;i++){
    let a=Math.round(7+18*Math.sin(i*.088)+sway*i/21),d=Math.round(-4-15*(1-Math.cos(i*.069)));
    b(a,d,6,6,line);b(a+1,d+1,4,4,i>16?'#afb9de':fur);b(a+4,d+1,1,3,i>16?'#f4e6df':warm)
  }
  b(-9,-24,20,24,line);b(-11,-15,24,15,line);b(-12,-10,26,9,line);
  b(-9,-18,18,15,fur);b(6,-13,5,10,fur);b(9,-15,2,5,light);b(11,-11,1,5,warm);
  b(-10,-14,2,10,light);b(-11,-10,1,6,rim);b(-6,-17,9,10,light);
  b(-6,-14,3,12,fur);b(-1,-13,3,11,fur);b(3,-10,1,9,line);
  for(const f of [-9,-2]){b(f,-3,6,3,line);b(f+1,-3,4,2,'#b4bed7');b(f+1,-3,3,1,'#fff4dd')}
  b(-10,-21,20,5,'#721e3d');b(-10,-21,18,3,'#f43e47');b(-10,-20,7,1,'#ff8662');
  b(8,-20,5,5,'#bb2442');b(10,-17,4,6,'#ed3946');b(12,-12,4,4,'#f75648');
  b(-4,-18,5,5,'#592935');b(-4,-18,4,4,'#ffa535');b(-3,-18,2,2,'#fff59a');
  ctx.translate(-1,Math.round(Math.sin(t*1.85)*.72));
  for(const s of [-1,1]){
    for(let i=0;i<11;i++){
      const a=s<0?-12:12-i;
      b(a,-43+i,i+2,1,line);
      if(i>1)b(a+1,-43+i,i,1,light);
      if(i>3)b(a+2,-43+i,i-3,1,'#b76878')
    }
  }
  b(-9,-38,19,18,line);b(-13,-34,27,12,line);b(-14,-31,29,6,line);b(-11,-36,23,15,line);
  b(-9,-36,19,14,fur);b(-12,-33,25,9,fur);b(-10,-35,21,12,fur);
  b(-8,-37,17,2,light);b(-11,-35,6,2,light);b(-12,-33,3,3,light);b(-13,-31,1,5,rim);
  b(-12,-36,2,2,rim);b(-12,-42,1,7,rim);b(13,-31,1,6,warm);b(12,-34,1,4,warm);b(12,-42,1,7,warm);
  const blink=t%4.8<.155||love>0;
  for(const a of [-9,4]){
    if(blink){b(a,-28,5,1,'#ffcb65');b(a+1,-29,3,1,'#ffcb65')}
    else{
      b(a,-31,5,6,line);b(a,-30,5,4,'#ffc24e');b(a+1,-31,3,6,'#ffd75c');b(a+1,-30,2,4,line);b(a+1,-30,1,1,'white')
    }
    b(a-1,-25,3,1,'#804156')
  }
  b(-1,-27,2,1,'#f89692');b(-2,-25,2,1,'#9994b0');b(1,-25,2,1,'#9994b0')
  b(-16,-26,5,1,rim);b(11,-26,5,1,warm);b(-15,-24,4,1,light);b(12,-24,4,1,warm)
  if(love>0){
    const dy=Math.round(-58+love*6);
    ctx.globalAlpha=Math.min(1,love*4);
    for(const [j,k] of [10,10,10,8,6,4,2].entries())b(-k/2,dy+j,k,1,'#ff5863')
    b(-4,dy-1,3,1,'#ff5863');b(1,dy-1,3,1,'#ff5863');b(-1,dy,2,1,line);b(-4,dy,2,1,'#ffb095')
  }
  ctx.restore()
}
