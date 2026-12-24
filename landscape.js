'use strict';
// The scenery is painted at a constant pixel scale. Render the lake from
// horizontal samples of the finished shoreline, then layer the near bank on top.
// Share the unlocked sky with the full-screen Rainfall scene when storage is available.
try{
  if(localStorage.getItem('after-rain.sky')==='sunrise')document.documentElement.classList.add('sunrise')
}catch{}
function landscape(canvas,width,height){
  const dawn=document.documentElement?.classList?.contains('sunrise');
  let H=Math.round(Math.min(510,Math.max(320,height/2.08))),W=Math.round(width*H/height);
  const narrow=width<760, shore=Math.round(H*(narrow?.73:.647));
  let seed=298;
  function rand(){seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296}
  const noiseBank=Array.from({length:65536},rand);
  function noise(x,y=0){
    const a=Math.floor(x),b=Math.floor(y),idx=a+257*b;
    let u=x-a,v=y-b; u=u*u*(3-2*u);v=v*v*(3-2*v);
    return (1-v)*((1-u)*noiseBank[idx&65535]+u*noiseBank[(idx+1)&65535])+v*((1-u)*noiseBank[(idx+257)&65535]+u*noiseBank[(idx+258)&65535])
  }
  function layer(){
    const el=document.createElement('canvas');el.width=W;el.height=H;
    return el.getContext('2d');
  }
  function blend(a,b,f){
    f=Math.min(1,Math.max(0,f))
    const c=a.map((n,i)=>Math.round(n+(b[i]-n)*f))
    return 'rgb('+c.join(',')+')'
  }
  canvas.width=W;canvas.height=H;
  const scene=canvas.getContext('2d',{alpha:false}),sky=layer(),bank=layer(),water=layer();
  let ctx=sky;
  function box(x,y,w,h,c){
    ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
  }
  function glow(x,y,r,color){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'rgba(255,156,88,0)');
    box(x-r,y-r,2*r,2*r,g)
  }
  // Backlit rainclouds with stepped colour bands and wind-sheared lower edges.
  const ramp=dawn?[[58,48,100],[106,76,136],[162,96,147],[210,110,141],[243,139,126],[255,167,119],[255,194,129],[255,214,144],[255,226,169],[255,236,196],[255,245,209]]:[[15,24,54],[21,35,72],[27,47,90],[34,60,107],[41,73,124],[51,89,145],[61,104,159],[77,125,178],[94,143,193],[118,163,207],[149,187,221]];
  const clouds=sky.createImageData(W,shore);
  let idx=0;
  for(let y=0;y<shore;y++){
    const v=y/H;
    for(let x=0;x<W;x++){
      const u=x/W;
      const n=noise(x/88,y/34+30)*.45+noise(x/40,y/12+1)*.27+noise(x/21,y/6)*.17+noise(x/10,y/3)*.08+noise(x/5,y/2)*.03;
      let lit=v*1.65+.022-0.29*Math.abs(u-.69)+(n-.5)*.54;
      let f=Math.min(9.99,Math.max(0,lit*10));
      const k=Math.floor(f);
      for(let c=0;c<3;c++)clouds.data[idx++]=ramp[k][c]+(ramp[k+1][c]-ramp[k][c])*(f-k)*.32;
      clouds.data[idx++]=255;
    }
  }
  sky.putImageData(clouds,0,0);
  // A crescent seen through the rain.
  const mx=Math.round(W*(narrow?.865:.611)),my=Math.round(H*(narrow?.135:.22)),mr=Math.round(H*(narrow?.024:.041));
  const halo=ctx.createRadialGradient(mx,my,1,mx,my,mr*3.5);
  halo.addColorStop(0,'#ffe4af52');halo.addColorStop(1,'#ffd6a800');
  box(mx-mr*4,my-mr*4,mr*8,mr*8,halo);
  for(let v=-mr;v<=mr;v++){
    for(let u=-mr;u<=mr;u++){
      if(Math.hypot(u,v)<mr&&Math.hypot(u-mr*.45,v+mr*.35)>mr*.91)
        box(mx+u,my+v,1,1,v>mr*.7?'#ffd090':'#fff2bf')
    }
  }
  for(let i=0;i<W/6;i++){
    const x=rand()*W,y=rand()*H*.395;
    if(Math.hypot(x-mx,y-my)<mr*1.4)continue;
    box(x,y,1,1,'#cce9ff92')
    if(rand()<.14){box(x-1,y,3,1,'#f6e8bb');box(x,y-2,1,5,'#f6e8bb')}
  }
  if(dawn){
    const sunX=W*.753,sunY=H*.351,r=H*.055;
    glow(sunX,sunY,r*4.6,'#fff595ed');
    for(let y=-Math.floor(r);y<=r;y++){
      const half=Math.round(Math.sqrt(r*r-y*y));
      box(sunX-half,sunY+y,half*2,1,y>r*.6?'#ffe9a5':'#fff9d0')
    }
    for(let i=0;i<11;i++){
      const x=W*(.43+.035*i),y=H*(.246+.05*Math.sin(i*2.13)+.007*i);
      box(x-2,y,2,1,'#593756');box(x,y+1,2,1,'#593756');box(x+2,y,2,1,'#593756')
    }
  }
  function pine(x,y,h,c,lit,ratio=.21){
    const half=h*ratio;
    const thick=Math.max(1,Math.round(h*.033));
    box(x-thick/2,y-h,thick,h,c)
    for(let depth=2;depth<h*.91;){
      const size=(.10+depth/h)*half;
      for(let side=-1;side<2;side+=2){
        const len=Math.ceil(size*(.65+rand()*.55));
        const dy=rand()*.34+.33;
        for(let i=0;i<=len;i++){
          const py=y-h+depth+i*dy+rand()*Math.max(1,h*.012);
          const ph=Math.ceil((len-i)*.48+rand()*len*.23+1);
          box(x+side*i,py,1,ph,c)
          if(lit&&rand()<.57)box(x+side*i,py,1,1+rand()*ph*.24,lit)
          if(rand()<.28)box(x+side*i,py-1,1,rand()*len*.4+2,c)
        }
      }
      depth+=Math.max(1,Math.round((.018+rand()*.034)*h))
    }
  }
  function ridge(i,left,right,base,amp,top,bottom,trees){
    if(dawn){
      top=[[201,118,133],[151,87,123],[98,69,111],[72,50,88]][i];
      bottom=[[255,186,141],[236,148,128],[188,109,132],[154,88,117]][i]
    }
    let offset=100+i*9;
    const colors=Array.from({length:shore+1},(_,y)=>blend(top,bottom,(y/H-base+.1)*4));
    const grad=ctx.createLinearGradient(0,(base-.1)*H,0,(base+.15)*H);
    grad.addColorStop(0,blend(top,bottom,0));grad.addColorStop(1,blend(top,bottom,1));
    for(let x=0;x<W;x++){
      const u=x/W,mid=.47+Math.sin(i*4)*.12;
      const slope=u<mid? left*(mid-u)/mid:right*(u-mid)/(1-mid);
      const jag=(noise(x/90,offset)-.5)*.57+(noise(x/29,offset)-.5)*.28+(noise(x/12,offset)-.5)*.09+(noise(x/6,offset)-.5)*.06;
      let y0=Math.floor(H*(base-slope+jag*amp)+rand()*1.7)
      if(trees&&rand()<.4)pine(x,y0+2,trees*(.24+rand()),colors[y0],null,.16);
      box(x,y0,1,shore+1-y0,grad)
    }
    for(let j=0;j<26;j++){
      const y=(base+.03-rand()*.125)*H;
      const x=rand()*W;
      for(let k=0;k<8;k++){
        box(x+(rand()-.5)*45,y+rand()*4,10+rand()*70,1,'#afdafe0a')
      }
    }
  }
  ridge(0,.16,.23,.51,.26,[58,89,143],[119,159,201],0);
  ridge(1,.23,.075,.565,.18,[43,73,125],[92,137,184],3);
  ridge(2,.075,.195,.62,.17,[29,57,105],[67,107,156],6);
  ridge(3,.18,.048,.661,.09,[21,42,83],[53,87,132],12);
  // Spruce islands and scattered far-shore lights.
  for(let i=0;i<3;i++){
    for(let x=0;x<W;x++){
      const a=Math.abs(x/W-.47)*2;
      let y=shore-1-(a*a*.07+.026*noise(x/66,10+i*33)-i*.008)*H
      const col=(dawn?['#653e60','#4f3457','#382542']:['#254774','#1b355d','#11264a'])[i];
      box(x,y,1,shore-y,col)
      if(rand()<.58)pine(x,y+2,(4+7*i)*(.25+rand())*(.32+a),col,null,.18)
    }
  }
  for(let i=0;i<W/23;i++){
    const x=rand()*W,y=shore-3-rand()*4;
    if(x/W>.61||x/W<.2)continue;
    for(let k=0;k<rand()*4;k++){
      const px=x+rand()*16;
      glow(px,y,5,'#ff99574d');box(px,y,1+rand(),1,rand()<.55?'#ffca86':'#e28d68')
    }
  }
  const houseX=Math.round(W*(narrow?.195:.52)),floor=shore-5;
  for(let x=houseX+36;x>houseX-50;x--){
    const a=(x-houseX)/(W-houseX);
    const y=floor-1-a*8+noise(x/15)*4;
    if((x>houseX+26||x<houseX-22)&&rand()<.26)pine(x,y+3,(10+rand()*23)*(.8+a*.4),'#0e1e3e','#19355a',.17);
    box(x,y,1,shore-y,'#0b1938')
    if(rand()<.45)box(x,y,2+rand()*3,1,'#2c486c')
  }
  function cabin(x,y){
    const wall='#382432',dark='#101429',edge='#88504a';
    box(x-23,y-16,45,16,wall)
    for(let j=0;j<8;j++)box(x-23,y-j*2,45,1,'#201d32')
    box(x+11,y-31,4,11,dark);box(x+10,y-31,6,2,'#293451')
    for(let j=0;j<15;j++){
      box(x-13-j,y-30+j,25+j*2,1,j%3?'#192340':'#263456');
      box(x-10-j,y-29+j,2*j+1,1,j%2?wall:'#522e33')
      box(x-12-j,y-31+j,3,3,dark);box(x-10+j,y-31+j,3,3,dark)
      box(x-12-j,y-31+j,2,1,'#6283a5');box(x-9+j,y-31+j,1,1,'#404f70');
      box(x-10+j,y-32,23,1,'#4c658c')
    }
    box(x+3,y-16,24,2,dark);
    box(x-21,y-15,1,16,edge);box(x+1,y-15,2,16,dark);
    box(x-25,y-1,49,2,dark)
    function light(dx,dy,w,h){
      box(x+dx-1,y+dy-1,w+2,h+2,'#191324')
      box(x+dx,y+dy,w,h,'#ff9243');box(x+dx+1,y+dy+1,w-2,h-2,'#ffdf8e');
      box(x+dx+Math.floor(w/2),y+dy,1,h,'#79352c')
      box(x+dx,y+dy+2,w,1,'#a34428')
      glow(x+dx+w/2,y+dy+h/2,w*1.85,'#ff7b2380')
    }
    light(-13,-22,5,5);light(-18,-12,7,8);light(-7,-12,5,11);light(6,-11,6,7);light(14,-11,6,7);
    glow(x-4,y-9,33,'#ff872724')
    for(let j=0;j<22;j++)box(x-28+rand()*54,y+rand()*2,1+rand()*4,1,'#09152a')
  }
  cabin(houseX,floor)
  for(let i=0;i<9;i++)pine(houseX-30-rand()*W*.18,floor+4,15+rand()*36,'#0b1934','#182d4d',.18)
  for(let x=0;x<W;x+=Math.ceil(rand()*12))box(x,shore-1,rand()*9,1,'#5478a4');
  ctx=water;
  const deep=ctx.createLinearGradient(0,shore,0,H);
  if(dawn){
    deep.addColorStop(0,'#ff98654f');deep.addColorStop(.46,'#b0496664');deep.addColorStop(1,'#321d48db')
  }else{
  deep.addColorStop(0,'#365c901f');deep.addColorStop(.24,'#2344748f');deep.addColorStop(.64,'#122c56bb');deep.addColorStop(1,'#081635ed');
  }
  box(0,shore,W,H-shore,deep);
  for(let i=0;i<W*2;i++){
    const x=rand()*W,y=shore+Math.pow(rand(),1.4)*(H-shore);
    box(x,y,rand()*17,1,rand()<.5?'#91caff14':'#06163537')
  }
  ctx=bank;
  // Near bank, rim-lit rocks, grass and trees.
  function bankSide(side,span,level,color,highlight,treeHeight){
    function X(j){return side>0?j:W-1-j}
    for(let j=0;j<span;j++){
      const z=1-j/span;
      const y=level-H*.12*z*z-noise(j/18,level)*6-rand()*1.6;
      const b=level+H*.065*z+rand()*2;
      box(X(j),y,1,b-y,color);
      if(rand()<.24&&z>.14)pine(X(j),y+4,treeHeight*(.4+rand())*Math.pow(z,1.32),color,highlight,.19)
      if(rand()<.45)box(X(j),y,rand()*4,1,highlight);
      if(rand()<.18)box(X(j),b+rand()*5,rand()*14,1,color)
    }
  }
  bankSide(1,.27*W,shore+H*.063,'#0c1b36','#172e50',H*.41);
  bankSide(-1,.145*W,shore+H*.108,'#09162d','#182848',H*.42);
  for(let side=0;side<2;side++){
    const extent=W*(side?.265:.335);
    for(let j=0;j<extent;j++){
      const x=side?W-1-j:j;
      const y=H-H*(side?.16:.21)*Math.pow(1-j/extent,1.14)-noise(j/17,side+5)*9-rand()*2;
      box(x,y,1,H-y,'#060f22')
      for(let k=0;k<3;k++){
        const len=rand()*14,s=(rand()-.5)*1.4;
        for(let t=0;t<len;t++)box(x+s*t,y-t,1,1,k===0?'#172d48':'#071226');
      }
      if(rand()<.085){
        const h=rand()*9;
        for(let k=0;k<h;k++)box(x+k*.6,y+2-k,2*h-k,1,k>h-2?'#1c3451':'#0a1529')
      }
    }
  }
  const coast=bank.getImageData(0,shore,W,H-shore).data;
  function onLake(x,y){
    const u=Math.floor(x*W/width),v=Math.floor(y*H/height)-shore;
    return v>=0&&u>=0&&u<W&&coast[(v*W+u)*4+3]<64;
  }
  const shade=ctx.createRadialGradient(W/2,H*.46,H*.17,W*.5,H*.48,Math.hypot(W*.53,H*.52));
  shade.addColorStop(0,'#05112600');shade.addColorStop(.7,'#020c211b');shade.addColorStop(1,'#04081d80');
  box(0,0,W,H,shade);
  function paint(t){
    scene.drawImage(sky.canvas,0,0)
    for(let y=shore;y<H;y++){
      const d=y-shore;
      const s=Math.round(Math.sin(d*.5+t*1.4)*1.6+Math.sin(d*2+t)*1.3+(noise(d*.32,t*.62+80)-.5)*(6+d*.18))
      const sample=Math.round(shore-1-d*.78+Math.min(d,5)*(noise(d*1.2,t*.6)-.5)*2);
      scene.drawImage(sky.canvas,0,Math.min(shore-1,sample),W,1,s-Math.abs(s),y,W+2*Math.abs(s),1)
    }
    scene.drawImage(water.canvas,0,0)
    for(let j=0;j<43;j++){
      const d=3+(j*23)%57, alpha=.48*(1-d/63)*(.58+.42*Math.cos(t*2+j));
      scene.fillStyle='rgba(255,161,76,'+alpha+')'
      scene.fillRect(Math.round(houseX+Math.cos(j*4)*18+Math.sin(t*2+j)*3),shore+d,1+(j%6),1)
    }
    if(dawn){
      for(let j=0;j<92;j++){
        const y=(H-shore)*j/92;
        scene.fillStyle='rgba(255,216,134,'+(.26+.24*Math.sin(t*2+j*23))+')';
        scene.fillRect(Math.round(W*.753+Math.cos(j*33+t*.54)*(14+y*.18)),shore+Math.round(y),3+j%9,1)
      }
    }
    scene.drawImage(bank.canvas,0,0)
  }
  paint(0)
  return {paint,onLake,shore:shore/H*height}
}
