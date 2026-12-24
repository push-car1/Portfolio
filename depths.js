'use strict';
(()=>{
const portal=$('reflection'),sea=$('abyss'),art=$('deep-water'),exit=$('surface');
const down=$('deeper'),gate=$('lunar-gate'),gauge=$('depth-line');
const c=art.getContext('2d'),{sin,cos,round,PI}=Math;
const smooth=(a,b,v)=>{const n=clamp((v-a)/(b-a),0,1);return n*n*(3-2*n)};
const wrap=(x,n)=>((x%n)+n)%n;
const lerp=(a,b,v)=>a+(b-a)*v;
const offscreen=(w,h)=>{const v=document.createElement('canvas');v.width=w;v.height=h;return v};
let W,H,U,frame=0,prior='',fly=null,lastFrame=-1;
const hideMotion=()=>reduced.matches;
function tools(c){
  const box=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(round(x),round(y),round(w),round(h))};
  const glow=(x,y,r,col)=>{
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');box(x-r,y-r,2*r,2*r,g)
  };
  const row=(x,y,half,color)=>box(x-half,y,half*2+1,1,color);
  return {box,glow,row}
}
function glimmer(t){
  const c=$('crescent').getContext('2d'),{box,glow}=tools(c);
  c.clearRect(0,0,64,40);glow(32,19,20,'#78e6ff74');
  for(let y=-10;y<=10;y++){
    const off=round(sin(y*1.35+t*2)*1.6+sin(y*.7+t)*.8);
    for(let x=-11;x<=11;x++)if(x*x+y*y<116&&(x-5)**2+(y-4)**2>91){
      box(32+x+off,18+y,1,1,(y+9)%4?'#fff1b9':'#ffc383ba')
    }
  }
  for(let i=0;i<16;i++){
    const a=sin(t*1.9+i*31);
    box(28+cos(i*13)* (10+i*.65)+a*3,6+i*2,3+(i%5),1,a>0?'#ffeda8b4':'#a2ebff72')
  }
  for(const [x,y] of [[13,18],[49,10],[41,30]])if(sin(t*2+y)>.05){box(x-2,y,5,1,'#faffff');box(x,y-2,1,5,'#faffff')}
}
glimmer(1);
canvas.reflection=glimmer;
function medusa(c,x,y,s,t,pink){
  const {box,glow,row}=tools(c);
  const hi=pink?'#ffdbf8':'#c3fffb',mid=pink?'#fc89d9':'#6af5ee',shadow=pink?'#a950bb':'#4288dd';
  c.save();c.translate(round(x),round(y));c.scale(s,s);
  glow(0,1,38,pink?'#f741cc5a':'#29fcff7c');
  for(let k=-4;k<=4;k++){
    for(let j=0;j<18+7*cos(k*4)+4*sin(k*3+t)+10;j++){
      const u=2.6*k+sin(j*.26+t*2+k)*1.9+j*.13*sin(t+k*.25+j*.17);
      box(u,j+2,1+(k%3===0&&j<13?1:0),1,(j+k)%7===0?hi:j>19?shadow:mid)
    }
  }
  const a=sin(t*2.5);
  for(let j=-13;j<5;j++){
    const span=round(Math.sqrt(Math.max(0,1-(j/14)**2))*(14+a*1.3));
    row(0,j,span,hi);row(0,j,span-1,j<-8?mid:shadow);
    for(let i=-span+1;i<span;i++)if((i+j*2)%5===0||Math.abs(i)<span*.34)box(i,j,1,1,mid+'aa');
  }
  for(let j=-12;j<=12;j+=6){box(j-2,4,5,2,mid);box(j,5,2,2,hi)}
  box(-7,-9,4,2,'#ffffff');box(-9,-7,2,3,hi);box(4,-6,2,2,hi);
  c.restore()
}

// One depth unit is one screen. The scenery and particle fields share this
// coordinate system, so even a partial swipe travels through continuous water.
const {box,glow,row}=tools(c);
const depths=[100,500,1000,4000,10000];
let z=0,target=0,elapsed=0,eyesAt=null,fallAt=null,drag=null,wall,drifter,stars;
const torch={x:.5,y:.49,tx:.5,ty:.49};
function randomStream(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
function line(g,x,y,X,Y,col,size=1){
  const count=Math.ceil(Math.hypot(X-x,Y-y))||1;
  g.fillStyle=col;
  for(let n=0;n<=count;n++)g.fillRect(round(lerp(x,X,n/count)),round(lerp(y,Y,n/count)),size,size)
}
function withPose(g,x,y,s,angle,paint){
  g.save();g.translate(round(x),round(y));g.scale(s,s);g.rotate(angle);paint();g.restore()
}
function wreck(g,random){
  const {box,glow}=tools(g);
  const rust='#854857',hull='#10253d',edge='#70909b',light='#ffd48e';
  const wire=(a,b,x,y)=>line(g,a,b,x,y,'#173246');
  // A listing liner with split deck plates, rigging and a lit bridge.
  withPose(g,W*.49,H*1.41,Math.min(W/346,H/214),-.23,()=>{
    for(let x=-151;x<153;x++){
      const d=Math.abs(x/152),rim=round(7-12*d**3),keel=round(68-67*d**8);
      box(x,rim,2,keel-rim,hull);box(x,rim,1,3,'#61898e');
      if(keel>28)box(x,28,2,keel-28,'#512f42');
      if(keel>33)box(x,31,1,2,rust);
      if(random()>.6)box(x,rim+4,1,random()*15,'#1a3449')
    }
    for(let x=-137;x<139;x+=9){
      box(x,13,4,4,'#070f25');box(x,13,3,2,random()<.17?light:'#286275');
      if(random()<.25)box(x,33,3,random()*18,'#312339')
    }
    for(let j=0;j<3;j++){
      const x=-114+j*32,y=-8-j*12,b=202-j*45;
      box(x,y,b,14,'#31536a');box(x-3,y,b+6,2,edge);
      for(let k=3;k<b-4;k+=7)box(x+k,y+4,4,5,random()<.18?'#d2966d':'#0a1e38')
    }
    for(const x of [-36,-5,26]){
      box(x,-55,16,23,rust);box(x,-59,16,10,hull);box(x+4,-48,9,16,'#613944');
      box(x-1,-61,18,3,'#436475')
    }
    for(const x of [-106,91]){
      const y=x<0?-62:-76;
      box(x,y,3,-y+6,hull);box(x-9,y+13,21,2,hull);
      wire(x,y,x-38,4);wire(x,y,x+53,3);wire(x,y,0,-44)
    }
    // Jagged breach and a slack anchor chain.
    for(let i=0;i<45;i++){
      const u=70+sin(i*.38)*3-i*.42;
      box(u,4+i,3+i*.24,2,'#070f27')
    }
    for(let i=0;i<19;i++)box(125+sin(i*.22)*6,17+i*3,i%2?4:2,3,hull);
    glow(18,-26,20,'#ffb16355');
    for(let j=0;j<98;j++)box(random()*250-131,random()*10-4,random()*3,random()*9,'#246064')
  });
  // A smaller abandoned submarine caught below the stern.
  withPose(g,W*.36,H*1.75,Math.min(W/258,H/208),.15,()=>{
    for(let k=-18;k<=18;k++){
      const rx=round(60*Math.sqrt(1-k*k/325));
      box(-rx,k,rx*2,1,k<-14?'#c48b61':k<-3?'#9d614e':k<6?'#583947':'#241e36')
    }
    box(-75,-12,5,23,'#678795');box(-69,-2,12,4,hull);box(-53,-23,10,22,'#6f4651');
    box(-17,-28,23,12,'#995853');box(-19,-29,26,3,edge);box(-6,-41,4,12,edge);box(-4,-41,9,4,edge);
    for(let x=-30;x<=32;x+=15){box(x,-9,9,9,'#d49963');box(x+1,-8,7,7,'#0a203a');box(x+2,-7,3,2,'#72abb0')}
    box(48,-8,9,8,light);glow(53,-4,25,'#ffc16999');
    for(let j=0;j<21;j++)box(54+j*3,-6-j*.35,3,4+j*.7,'#ffc97525')
  })
}
function bones(g){
  // Fossil ribs wait in the torch beam.
  const {box}=tools(g),bone='#5892a1',rim='#a3cebf',shadow='#183550';
  withPose(g,W*.5,H*2.5,Math.min(W/272,H/173),-.21,()=>{
    for(let k=0;k<48;k++){
      const x=-143+k*4,y=11*cos(k*.12);
      box(x,y,4,7,bone);box(x,y,3,2,rim)
    }
    for(let k=0;k<12;k++){
      const x=-95+k*11,y=11*cos((x+143)*.03);
      for(let j=0;j<52;j++){
        const u=x-12*sin(j*.08)-j*.1,v=y+j*(.36+k*.061);
        box(u,v,4,2,bone);box(u,v,1,1,rim);
        if(j<32)box(u,y-(v-y),3,2,bone)
      }
    }
    for(let i=-30;i<27;i++){
      const r=round(33*Math.sqrt(1-i*i/1000));
      box(60-r,i,r*2,1,i<0?rim:bone)
    }
    for(let x=0;x<56;x++){
      box(70+x,-17+x*.24,1,25-x*.3,bone);box(61+x,28+sin(x*.07)*4,1,6,rim);
      if(x%5===0)box(70+x,6-x*.05,2,9-x*.1,rim)
    }
    for(let j=-13;j<=13;j++)box(56-Math.sqrt(180-j*j),j-6,2*Math.sqrt(180-j*j),1,shadow);
    box(109,-2,7,4,shadow)
  })
}
function buildOcean(){
  wall=offscreen(W,H*6);
  const g=wall.getContext('2d'),{box,glow}=tools(g),random=randomStream(8794);
  const sky=g.createLinearGradient(0,0,0,H*6);
  for(const [y,color] of [[0,'#62dfdb'],[.1,'#128eab'],[.48,'#105086'],[.87,'#143863'],[1.35,'#1c4562'],[1.9,'#09182e'],[2.5,'#0f2440'],[3,'#030916'],[3.38,'#133747'],[3.84,'#050e20'],[4.27,'#010311'],[4.84,'#050621'],[5.3,'#161542'],[5.75,'#362862'],[6,'#8f668a']])sky.addColorStop(y/6,color);
  box(0,0,W,H*6,sky);
  glow(.51*W,0,H*.83,'#6afff978');
  for(let i=0;i<60;i++){
    const x=random()*W,r=1+random()*W*.09;
    const shaft=g.createLinearGradient(0,0,0,H*1.37);
    shaft.addColorStop(0,'#b7fffb2b');shaft.addColorStop(1,'#6edfff00');
    g.fillStyle=shaft;g.beginPath();g.moveTo(x,0);g.lineTo(x+r,0);
    g.lineTo((x-W*.65)*1.4+W*.55+r*2,H*1.4);g.lineTo((x-W*.65)*1.4+W*.55,H*1.4);g.fill()
  }
  for(let j=0;j<W*2;j++)box(random()*W,H*.12*random()**2,random()*26+2,1+random()*2,['#9df1eb99','#458bac66','#04658463','#c2fff847'][j%4]);
  // Layered basalt walls. Sparse ledges with branching coral frame the descent.
  function coral(x,y,s,shade){
    for(let k=-2;k<=2;k++){
      const b=s*(.45+random()*.6),u=x+k*b*.26,v=y-b*.64;
      line(g,x,y,u,v,shade,2);line(g,u,v,u+k*.2*b,v-b*.42,shade,2);
      for(let j=0;j<3;j++){
        const dx=u+(j%2?1:-1)*b*.16;
        line(g,u,v+j*2,dx,v-b*.15+j*2,shade);box(dx,v-b*.15+j*2,2,2,'#ffbdaf')
      }
    }
  }
  for(let layer=0;layer<3;layer++){
    if(layer===1){wreck(g,random);bones(g)}
    for(let side=0;side<2;side++){
      for(let y=0;y<H*4.9;y+=3){
        const d=y/H,a=d*5+side*5+layer*2;
        const rough=.07*sin(a*1.7)+.048*cos(a*4)+random()*.025;
        const span=(.13-layer*.055+rough+.06*cos(a*.8)+.18*Math.exp(-((d-1.93)**2)/.013))*smooth(.05,.8,d)*(1-smooth(2.9,4.86,d));
        const len=round(W*span);
        if(len<=0)continue;
        const edge=side?W-len:len;
        box(side?edge:0,y,len,4,['#112e49','#081831','#040c21'][layer]);
        if(random()>.44)box(edge-(side?0:7),y,7,2,['#275476','#163549','#0c1f3a'][layer]);
        if(layer===2&&d<2&&random()<.1)coral(edge,y,7+random()*18,random()<.5?'#cc5d89':'#329890')
      }
    }
  }
  for(let k=0;k<48;k++)coral(random()*W,H*(1.93+.03*sin(k)),4+random()*11,k%2?'#346276':'#884563');
  stars=Array.from({length:220},()=>[random(),random(),random()]);
  drifter=Array.from({length:135},()=>[random(),random(),random(),random()*6.28])
}

function shallows(t){
  for(let i=0;i<135;i++){
    const x=wrap(i*73+t*6,W),y=(i*37)%Math.max(6,round(H*.08));
    box(x,y-z*H,4+sin(t+i)*5,1,'#b0fff77d')
  }
  const pods=[[.12,.35,.94],[.33,.64,.49],[.68,.22,.62],[.81,.59,1.1],[.49,.29,.32],[.59,.81,.73],[.16,.95,.37],[.88,1.17,.4]];
  pods.forEach(([x,y,s],i)=>{
    const v=t*.53+i*1.6;
    medusa(c,W*x+sin(v)*W*.034,H*(y-z+cos(v)*.043),Math.max(.39,s*U/167),v,i%3===0||i===4)
  });
  for(let k=0;k<42;k++){
    const side=k<23?1:-1,j=k*7.16;
    const u=wrap(.5+.14*sin(j)-t*.044*side,1.42)-.21;
    const y=(side>0?.46:.77)+cos(j*2.9)*.05+.04*sin(t*.75+j*.12);
    const color=['#ffc766','#ff8977','#57e4ed','#93b1ff'][k%4];
    withPose(c,u*W,(y-z)*H,.48+U/590,0,()=>{
      c.scale(side,1);box(-4,-2,8,5,'#102b51');box(-3,-2,6,4,color);
      box(-2,-2,1,4,'#fff2c6');box(-4,-1,1,1,'#ffffff');
      box(4,-1,2,3,color);box(6,-2,1,5,color)
    })
  }
}
// One long silhouette, with a sinuous tail and a trail of luminous spots.
function leviathan(t){
  const transit=wrap((t-(creatureAt??0))*.255+.8,2.94)-.38;
  const x=W*(hideMotion()?.64:transit),y=H*(3.46-z+.062*sin(t*.56));
  const s=Math.min(H/230,W/226);
  withPose(c,x,y,s,-.09+.04*sin(t*.48),()=>{
    const dark='#02091b';
    glow(0,0,145,'#20bee242');
    for(let u=-296;u<60;u++){
      const f=(u+296)/356;
      const wave=(1-f)**2*29*sin(t*2+u*.024);
      const b=Math.sqrt(Math.max(0,1-(u/61)**2));
      const r=u<0?6+43*f*f*1.46:49*b;
      const v=wave+.015*u;
      box(u,v-r,2,r*2,dark);box(u,v-r,1,2,'#20566c');
      if(u<-245)box(u,v-(-245-u)*1.45,1,(-245-u)*2.45,dark);
      if(u>-137&&u<-68)box(u,v-r-(u+137)*.81,1,(u+137)*.81+1,dark);
      if(u>-120&&u<-36)box(u,v+r-7,1,(-u-35)*.87,dark);
      if(u>-74&&u<47){
        const jaw=20+sin(u*.031)*7;
        box(u,jaw,1,1,'#3b6a7d');
        if(u%6===0)box(u,jaw+1,2,4+sin(u)*2,'#234453')
      }
      if(u%12===0&&u<0){
        const l=v-r*.46;
        box(u,l,3,2,'#49a7c5');box(u+4,l+4,2,2,'#3777a0')
      }
    }
    for(let j=0;j<4;j++)for(let i=0;i<18;i++)box(-28-j*9+sin(i*.15)*3,-6+i,2,1,'#163557');
    glow(16,-5,18,'#ffc2717a');box(11,-7,11,5,'#e48944');box(13,-9,7,9,'#ffda88');box(16,-8,2,7,'#18142b');box(14,-7,2,2,'#fff9d4')
  })
}
function eyes(t,open){
  const width=Math.min(W*.207,H*.39),height=width*.39;
  if(open<=.001)return;
  for(const side of [-1,1]){
    const x=W*.5+side*width*1.15,y=H*(4.47-z);
    const gaze=(torch.x-.5)*.14;
    withPose(c,x,y,1,0,()=>{
      glow(0,0,width*1.42,'#e959232e');
      for(let i=-round(width);i<=round(width);i++){
        const u=i/width,curve=1-u*u;
        if(curve<=0)continue;
        const half=height*open*curve**.68,offset=-u*side*width*.115;
        const iris=Math.abs(u-gaze);
        box(i,offset-half,1,2*half+1,'#c64f35');
        box(i,offset-half*.87,1,half*1.76+1,iris<.41?'#ffaf41':'#ed7221');
        if(iris<.36)box(i,offset-half*.6,1,half*1.38,'#ffe074');
        if(iris<.094)box(i,offset-half*.98*Math.sqrt(1-(iris/.094)**2),1,half*1.96*Math.sqrt(1-(iris/.094)**2)+1,'#170b1c');
        if(i%5===0&&iris>.105)box(i,offset-half*.7,1,half*(.37+.22*sin(i*13)),'#ab411ea8');
        box(i,offset-half-2,1,2,'#6a2b32');box(i,offset+half,1,1,'#ffd594')
      }
      if(open>.65){
        box(-width*.17,-height*.54,width*.12,height*.22,'#fffbd5');
        box(-width*.23,-height*.21,width*.05,height*.12,'#fffbd5')
      }
    })
  }
}
function lunarSky(z,t){
  const alpha=smooth(3.97,4.85,z);
  if(!alpha)return;
  c.save();c.globalAlpha=alpha;
  for(const [u,v,b] of stars){
    const x=u*W,y=wrap(v-(z-4)*(.22+b*.49),1)*H;
    box(x,y,1,1,b>.43?'#ffe7be':'#98a6f8');
    if(b>.91&&sin(t*2+u*903)>.2){box(x-2,y,5,1,'#eee4ff');box(x,y-2,1,5,'#fff8d4')}
  }
  const x=W*.5,y=H*(5.5-z),r=U*.163;
  glow(x,y,r*2.65,'#ffdab484');
  for(let j=-round(r);j<=round(r);j++){
    const span=round(Math.sqrt(Math.max(0,r*r-j*j)));
    row(x,y+j,span,'#fff6d4');
    if(span>3)row(x,y+j,span-2,j>r*.6?'#ffd18d':'#ffe8ab')
  }
  for(const [a,b,s] of [[-.42,-.34,.19],[-.18,-.52,.07],[.36,.39,.23],[.12,.56,.09],[.5,-.22,.11],[-.63,.2,.09],[-.34,.52,.09]]){
    const q=round(r*s);
    for(let j=-q;j<=q;j++)row(x+a*r,y+b*r+j,round(Math.sqrt(q*q-j*j)),'#eab67d88')
  }
  for(let i=0;i<48;i++){
    const a=i*PI/24+t*.13;
    box(x+cos(a)*r*1.2,y+sin(a)*r*1.2,1,1,'#ffe7ce')
  }
  c.restore()
}
function particles(t,seconds=0){
  const fall=smooth(.34,2.6,seconds);
  for(const [u,v,b,a] of drifter){
    const x=wrap(u*W+sin(t*.71+a)*5,W),y=wrap(v*H-z*H*(.56+b*.7)-t*(.008+b*.033)*H+fall*seconds*(.34+b*.56)*H,H);
    if(fall>.32){
      box(x,y,1,2+b*fall*H*.095,b>.7?'#ddedffcb':'#bdd9fd75')
    }else if(b>.88){
      box(x-1,y-1,3,3,'#77d9e49c');box(x,y,1,1,'#153450');box(x-1,y-1,1,1,'#fcffff')
    }else box(x,y,1,1,b>.5?'#94ebe9a8':'#b1d5ff66')
  }
}
function paint(t,age){
  c.imageSmoothingEnabled=false;
  c.drawImage(wall,0,round(z*H),W,H,0,0,W,H);
  if(z<1.36)shallows(t);
  if(z>2.05&&z<3.95)leviathan(t);
  const dark=smooth(1.43,1.99,z)*(1-smooth(2.28,2.93,z));
  if(dark){
    const x=torch.x*W,y=torch.y*H;
    const shade=c.createRadialGradient(x,y,U*.055,x,y,U*.46);
    shade.addColorStop(0,'#ffffbc20');shade.addColorStop(.47,'#00021a48');shade.addColorStop(1,'#010314fe');
    c.save();c.globalAlpha=dark;box(0,0,W,H,shade);c.restore()
  }
  if(z>3.4&&z<4.69){
    const open=hideMotion()||revealed&&target<5?1:smooth(0,.72,age)*(1-smooth(2.05,2.47,age));
    eyes(t,open*smooth(3.45,3.98,z))
  }
  lunarSky(z,t);if(!landing)particles(t)
}

// The moon opens into the very same landscape canvas, including New Game+.
function fall(t,seconds){
  const spin=smooth(.5,2.05,seconds),reach=smooth(0,1.32,seconds);
  c.save();
  c.fillStyle='#161542';c.fillRect(0,0,W,H);
  c.translate(W/2,H/2);c.rotate(spin*PI);c.scale(1+reach**3*10,1+reach**3*10);c.translate(-W/2,-H/2);
  paint(t,3);c.restore();
  const air=smooth(1.04,1.82,seconds),drop=smooth(1.25,3.8,seconds);
  if(air){
    c.save();c.globalAlpha=air;
    const sky=c.createLinearGradient(0,0,0,H);
    sky.addColorStop(0,'#070f28');sky.addColorStop(1,'#527ab5');
    box(0,0,W,H,sky);
    const top=round(H*(1-drop));
    c.drawImage($('valley'),0,top,W,H);
    const mist=c.createLinearGradient(0,top-24,0,top+17);
    mist.addColorStop(0,'#99b6ff00');mist.addColorStop(.58,'#7392d9');mist.addColorStop(1,'#8196da00');
    c.globalAlpha=air*(1-smooth(2.6,3.55,seconds));box(0,top-24,W,42,mist);
    for(let i=0;i<95;i++){
      const x=(i*17.7%1)*W,y=(i*13.297%1)*H-drop*H*1.2;
      box(x,y,5+i%17,2+i%3,'#b3c3ed64')
    }
    c.restore()
  }
  particles(t,seconds);
  sea.style.opacity=String(1-smooth(3.07,4.05,seconds));
  if(seconds>=4.05)surface(true)
}
let pass=false,lastZone=-1,landing=false;
let revealed=false,moonAt=null,creatureAt=null;
function announce(){
  const stop=Math.min(5,Math.round(z));
  if(stop===lastZone)return;
  lastZone=stop;
  const labels=['Jellyfish and reef fish','Sunken liner and abandoned submarine','Move the light to explore the bones','A giant creature swims past','The eyes of the deep','A moon below the ocean'];
  const name=stop===5?labels[stop]:depths[stop]+' metres. '+labels[stop];
  gauge.setAttribute('aria-valuenow',depths[Math.min(4,stop)]);
  gauge.setAttribute('aria-valuetext',name);
  down.setAttribute('aria-label',stop===5?'Pass through the moon':'Descend. '+name);
  Array.from(gauge.children).forEach((dot,i)=>dot.classList.toggle('reached',i<=stop));
  sea.classList.toggle('lantern',stop===2)
}
function render(now){
  if(!sea.open)return;
  const dt=lastFrame<0?0:Math.min(.08,Math.max(0,(now-lastFrame)/1000));
  lastFrame=now;elapsed+=dt;
  const quiet=hideMotion(),t=quiet?1:elapsed;
  if(fallAt!==null){if(quiet)surface(true);else fall(t,elapsed-fallAt);return}
  const age=eyesAt===null?0:elapsed-eyesAt;
  if(!quiet&&!revealed&&eyesAt!==null&&age>2.47&&target>=4){
    target=5;revealed=true
  }
  // Pause over the eyes even during a fling; reversing the scroll always works.
  const to=(!quiet&&target>4&&!revealed)?4:target;
  const delta=to-z;
  z=quiet||Math.abs(delta)<.002?to:z+clamp(delta*(1-Math.exp(-8*dt)),-2.4*dt,1.15*dt);
  if(z>=3.89&&target>=4&&eyesAt===null)eyesAt=elapsed;
  if(target<4&&!revealed)eyesAt=null;
  if(z<3.58){eyesAt=null;revealed=false}
  if(z>=2.49&&z<=3.7){creatureAt??=elapsed}else creatureAt=null;
  if(z>=4.96){moonAt??=elapsed}else moonAt=null;
  torch.x+=(torch.tx-torch.x)*(quiet?1:1-Math.exp(-16*dt));
  torch.y+=(torch.ty-torch.y)*(quiet?1:1-Math.exp(-16*dt));
  gauge.style.setProperty('--sink',Math.min(100,z*25)+'%');
  gate.hidden=z<4.96;
  announce();paint(t,age);
  if(moonAt!==null&&pass&&(quiet||elapsed-moonAt>.83))beginFall()
}
function loop(now){
  if(!sea.open)return;
  if(lastFrame<0||now-lastFrame>=24)render(now);
  if(sea.open&&!hideMotion())frame=requestAnimationFrame(loop)
}
function arrange(){
  const width=sea.clientWidth||innerWidth,height=sea.clientHeight||innerHeight;
  const step=Math.max(1.6,height/385,width/740);
  W=art.width=round(width/step);H=art.height=round(height/step);U=Math.min(W,H);
  buildOcean();render(performance.now())
}
function beginFall(){
  if(fallAt!==null||!sea.open)return;
  landing=true;drag=null;fallAt=elapsed;gate.hidden=true;
  sea.classList.add('falling');
  window.scrollTo({top:0,behavior:'instant'});
  if(hideMotion())surface(true)
}
function move(amount){
  if(fallAt!==null||!sea.open)return;
  if(amount>0&&target>=4.999)pass=true;
  if(amount<0){pass=false;if(z<=4&&target>4)target=4}
  target=clamp(target+amount,0,5);
  if(amount>0&&target>3.91&&target<4)target=4;
  if(hideMotion())render(performance.now())
}
function step(dir){
  if(dir>0&&z>=4.96){beginFall();return}
  const next=dir>0?Math.floor(target+.001)+1:Math.ceil(target-.001)-1;
  move(next-target)
}
function aim(e){
  const r=art.getBoundingClientRect();
  torch.tx=clamp((e.clientX-r.left)/r.width,0,1);
  torch.ty=clamp((e.clientY-r.top)/r.height,0,1)
}
sea.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.metaKey)return;
  e.preventDefault();
  const delta=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?innerHeight:1);
  move(clamp(delta/Math.max(440,innerHeight*.79),-.7,.7))
},{passive:false});
sea.onpointerdown=e=>{
  if(e.button!==0||e.isPrimary===false||e.target.closest('button')||landing)return;
  aim(e);drag={id:e.pointerId,y:e.clientY};sea.setPointerCapture(e.pointerId);
  if(hideMotion())render(performance.now())
};
sea.onpointermove=e=>{
  if(landing||e.isPrimary===false)return;
  aim(e);
  if(drag&&e.pointerId===drag.id){
    move((drag.y-e.clientY)/Math.max(200,sea.clientHeight*.52));drag.y=e.clientY
  }else if(hideMotion()&&lastZone===2)render(performance.now())
};
sea.onpointerup=sea.onlostpointercapture=sea.onpointercancel=e=>{if(drag?.id===e.pointerId)drag=null};
function surface(completed=false){
  if(!sea.open)return;
  cancelAnimationFrame(frame);fly?.remove();fly=null;drag=null;
  sea.close();sea.classList.remove('falling','lantern');sea.style.opacity='';
  canvas.rainFrozen=false;canvas.inHistory=false;wall=drifter=stars=null;
  document.documentElement.style.overflow=prior;
  if(completed){
    window.scrollTo({top:0,behavior:'instant'});
    document.querySelector('.brand').focus({preventScroll:true})
  }
  restart()
}
function dive(){
  if(document.querySelector('dialog[open]'))return;
  canvas.clearSecrets?.();
  let snapshot;
  if(!hideMotion()){
    try{snapshot=$('journal').snapshot(document.documentElement.clientWidth,innerHeight)}catch{}
  }
  prior=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';
  z=target=elapsed=0;landing=pass=revealed=false;eyesAt=moonAt=creatureAt=fallAt=null;lastFrame=lastZone=-1;
  torch.tx=torch.x=.5;torch.ty=torch.y=.49;
  canvas.clearWriting?.();canvas.rainFrozen=true;canvas.inHistory=true;
  sea.showModal();arrange();down.focus({preventScroll:true});
  if(snapshot&&snapshot.animate){
    snapshot.className='plunge';sea.append(snapshot);fly=snapshot;
    const spin=snapshot.animate([
      {transform:'perspective(125vh) rotateX(0deg) scale(1)',offset:0},
      {transform:'perspective(125vh) rotateX(85deg) scale(.82)',offset:.32},
      {transform:'perspective(125vh) rotateX(180deg) scale(1.06)',filter:'hue-rotate(-20deg)',opacity:1,offset:.6},
      {transform:'perspective(125vh) translateY(-116%) rotateX(180deg) scale(1.45)',filter:'blur(4px)',opacity:.25}
    ],{duration:1510,easing:'cubic-bezier(.28,.55,.25,1)',fill:'both'});
    spin.onfinish=()=>{snapshot.remove();if(fly===snapshot)fly=null};
    art.animate([{transform:'translateY(24%) scale(1.52)',filter:'brightness(2)'},{transform:'none',filter:'none'}],{duration:1880,easing:'ease-out'})
  }
  if(!hideMotion())frame=requestAnimationFrame(loop)
}
portal.onclick=dive;
exit.onclick=()=>surface();
down.onclick=()=>step(1);gate.onclick=beginFall;
sea.oncancel=e=>{e.preventDefault();surface()};
window.addEventListener('keydown',e=>{
  if(!sea.open)return;
  e.stopImmediatePropagation();
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Escape'){e.preventDefault();surface();return}
  const dir=['ArrowDown','PageDown'].includes(e.key)?1:['ArrowUp','PageUp'].includes(e.key)?-1:0;
  if(dir||e.key==='Home'||e.key==='End'||e.key===' '&&e.target===sea){
    e.preventDefault();
    if(e.key==='Home')move(-5);
    else if(e.key==='End')move(5-target);
    else if(!e.repeat||dir)step(dir||1)
  }
},true);
window.addEventListener('resize',()=>{if(sea.open)arrange()});
reduced.addEventListener('change',()=>{
  if(!sea.open)return;
  if(hideMotion()){fly?.remove();fly=null}
  cancelAnimationFrame(frame);lastFrame=-1;loop(performance.now())
});
})();
