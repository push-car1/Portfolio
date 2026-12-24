// Pixel scenes for the three hidden encounters. Draw in viewport coordinates,
// with a separate low-resolution buffer for the world inside the drop.
class RainCosmos {
  constructor(canvas,w,h,point,still){
    this.sheet=canvas;this.w=w;this.h=h;this.still=still;
    this.home=point;this.x=point.x;this.y=point.y;
    this.aim={x:w*.5,y:h*.5};
    this.ctx=canvas.getContext('2d');
    this.seed=1151;
    this.dust=Array.from({length:400},()=>[this.rand(),this.rand(),this.rand()]);
  }
  rand(){return (this.seed=(Math.imul(1664525,this.seed)+1013904223)>>>0)/4294967296}
  ease(x){x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
  follow(dt){
    const k=1-Math.exp(-dt*12);
    this.x+=(this.aim.x-this.x)*k;this.y+=(this.aim.y-this.y)*k
  }
  glow(c,x,y,r,fill){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,fill);g.addColorStop(1,fill.slice(0,7)+'00');
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
  }
  disk(c,x,y,r,color,ry=r){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,ry,0,0,Math.PI*2);c.fill()
  }
  // The bright side of a storm. A settlement suspended in the clouds.
  makeIsles(){
    const scale=Math.max(this.w/610,this.h/392,1.25);
    const w=Math.round(this.w/scale),h=Math.round(this.h/scale);
    const land=this.land=document.createElement('canvas');
    land.width=w;land.height=h;
    const c=land.getContext('2d'),rnd=()=>this.rand();
    const b=(x,y,a,d,f)=>{c.fillStyle=f;c.fillRect(Math.round(x),Math.round(y),Math.ceil(a),Math.ceil(d))};
    const oval=(x,y,r,d,f)=>{
      for(let j=-d;j<=d;j++){
        const n=Math.round(r*Math.sqrt(1-j*j/(d*d)));
        b(x-n,y+j,n*2+1,1,f)
      }
    };
    const sky=c.createLinearGradient(0,0,0,h);
    ['#15497a','#218fbb','#7fd5dc','#ffe3af','#ffa789','#db7481'].forEach((f,i)=>sky.addColorStop(i/5,f));
    b(0,0,w,h,sky);
    const sunX=w*.73,sunY=h*.334,R=Math.min(w,h)*.106;
    this.glow(c,sunX,sunY,R*3.8,'#ffe998ce');
    oval(sunX,sunY,Math.round(R),Math.round(R),'#fff6cf');
    for(let i=0;i<100;i++){
      const x=rnd()*w,y=rnd()*h*.48;
      b(x,y,1,1,'#fffdc396');
      if(i%12===0){b(x-1,y,3,1,'#fff6e0');b(x,y-1,1,3,'#fff6e0')}
    }
    const cloud=(x,y,r,tint)=>{
      for(let j=0;j<7;j++){
        const rr=1+Math.round(r*(.11+rnd()*.25));
        oval(x+j*r*.22,y-rr*.45,rr,Math.max(1,Math.round(rr*.6)),tint)
      }
      b(x-r*.23,y,r*1.94,1+r*.052,tint);b(x+r*.45,y+r*.15,r*1.2,1,tint)
    };
    for(let i=0;i<23;i++)cloud(rnd()*w-30,h*(.12+.58*rnd()),7+Math.floor(rnd()*36),'#fff4c98f');
    for(let j=0;j<3;j++){
      for(let x=0;x<w;x++){
        const m=Math.sin(x*.044+j*4)+Math.sin(x*.084+j)*.58+Math.sin(x*.28+j)*.15;
        const y=h*(.65+j*.095)-Math.abs(m)*h*.08;
        b(x,y,1,h,['#8695af','#687c9d','#545e83'][j])
      }
      for(let i=0;i<22;i++)cloud(rnd()*w-40,h*(.69+.1*j+rnd()*.12),14+Math.floor(rnd()*45),['#ffddb6','#ffc79e','#ffad94'][j])
    }
    this.falls=[];
    const S=this.S=Math.min(w/255,h/210);
    const island=(x,y,s,main)=>{
      const rect=(u,v,a,d,f)=>b(x+u*s,y+v*s,a*s,d*s,f);
      const hill=(u,v,r,d,f)=>oval(x+u*s,y+v*s,Math.round(r*s),Math.max(1,Math.round(d*s)),f);
      // Faceted basalt, hanging vines and turf.
      for(let i=-58;i<=58;i++){
        const m=Math.sqrt(1-(i/59)**2);
        const depth=m*(35+8*Math.sin(i*.22)+6*Math.cos(i*.55)+5*rnd());
        rect(i,0,1.2,depth+1,i<0?'#29244b':'#5c3d5c');
        rect(i,0,1.2,depth*(.4+.4*rnd()),i%8<3?'#373052':'#83536b');
        rect(i,0,1.2,3+5*rnd()+4*(1+Math.cos(i*.27)),'#194757');
        if(rnd()<.125)rect(i,1,1,8+rnd()*20,'#26705d')
      }
      hill(0,-1,58,9,'#207567');hill(1,-3,56,8,'#71ba67');hill(5,-5,50,6,'#cdd879');
      for(let j=0;j<14;j++){
        const u=-53+rnd()*102,t=6+rnd()*22;
        if(Math.abs(u)<17)continue;
        rect(u,-t-5,2,t,'#623553');
        hill(u,-t,7,9,'#115162');hill(u+2,-t-3,6,8,'#23816a');hill(u+4,-t-7,4,5,'#8ccc69')
      }
      if(main){
        // Lighthouse with a copper roof, balconies and a little keeper's cottage.
        const dark='#30274d',cream='#fff0be',red='#df4748';
        for(let j=0;j<46;j++){
          const r=10-Math.floor(j/11);
          rect(-r,-8-j,r*2,1.1,dark);
          rect(1-r,-8-j,r*2-2,1.1,Math.floor((j+3)/10)%2?red:cream);
          rect(1-r,-8-j,4,1.1,Math.floor((j+3)/10)%2?'#993956':'#cf96a0')
        }
        rect(-10,-56,20,4,dark);rect(-7,-67,14,11,dark);rect(-5,-65,10,8,'#ffac4a');
        rect(-1,-65,5,7,'#fffddd');rect(-9,-68,18,2,dark);
        for(let i=0;i<7;i++)rect(-8+i,-69-i,16-2*i,1.1,i===6?dark:red);
        rect(-1,-82,1,9,dark);rect(0,-82,9,4,red);
        for(const j of [18,30,43])rect(1,-j,3,5,dark);
        rect(-22,-19,21,13,cream);rect(-22,-18,4,12,'#b4798b');
        for(let i=0;i<9;i++)rect(-26+i,-20-i,28-2*i,1.1,i<2?dark:'#ec5743');
        rect(-17,-14,5,8,dark);rect(-8,-16,4,4,'#d96841');
        this.beam={x,y:y-61*s};
      }
      const f=x+21*s;
      this.falls.push([f,y,s]);
      hill(20,-3,11,3,'#6adce4');
      for(let i=-6;i<7;i++){
        const g=c.createLinearGradient(0,y,0,y+s*113);
        g.addColorStop(0,['#40c0d1','#d9ffea','#8ae8d9'][Math.abs(i)%3]);g.addColorStop(1,'#d5fef900');
        rect(21+i,-2,1.2,118,g)
      }
      for(let j=0;j<34;j++)rect(-48+rnd()*94,-5+rnd()*5,1.4,1.4,j%3?'#fffdb5':'#f56b53')
    };
    if(w>h*1.16){island(w*.132,h*.38,S*.39,false);island(w*.838,h*.57,S*.56,false)}
    else{island(w*.12,h*.304,S*.43,false);island(w*.78,h*.79,S*.46,false)}
    island(w*.477,h*.604,S,true);
    for(let i=0;i<14;i++)cloud(rnd()*w-50,h*(.94+.09*rnd()),24+Math.floor(rnd()*53),'#ffd19e')
  }
  lagoon(time,dt,back){
    if(!this.land)this.makeIsles();
    const c=this.ctx,{w,h,land,S}=this;
    const W=land.width,H=land.height;
    const t=this.still?0:time;
    const zoom=this.still?1:this.ease(time/1.82)*(1-this.ease(back));
    const x=this.home.x+zoom*(w*.5-this.home.x),y=this.home.y+zoom*(h*.5-this.home.y);
    const r=7+Math.pow(zoom,2.3)*Math.hypot(w,h)*.56;
    c.clearRect(0,0,w,h);
    c.fillStyle='rgba(5,11,34,'+(.25*(1-zoom))+')';c.fillRect(0,0,w,h);
    this.glow(c,x,y,r+40,'#8eeeffc2');
    c.save();c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.clip();
    const size=Math.min(1,Math.max(.06,r*2/Math.min(w,h)));
    c.translate(x,y);c.scale(size*w/W,size*h/H);c.translate(-W/2,-H/2);
    c.imageSmoothingEnabled=false;c.drawImage(land,0,0);
    const b=(u,v,a,d,f)=>{c.fillStyle=f;c.fillRect(Math.round(u),Math.round(v),a,d)};
    this.glow(c,this.beam.x,this.beam.y,S*(14+Math.cos(t*2)*3),'#fff8a4d9');
    for(const [u,v,s] of this.falls){
      for(let i=0;i<32;i++){
        const [p,q]=this.dust[i],z=(q+t*.7)%1;
        c.globalAlpha=(1-z)*.83;b(u+(p-.5)*12*s,v+z*z*s*96,1,1+6*z*s,'#eafffa')
      }
    }
    c.globalAlpha=1;
    // A flight of swifts in front of the sun.
    for(let i=0;i<8;i++){
      const u=(t*12+i*7+W*.66)%(W+16)-8,v=H*.28+Math.sin(t*1.3+i)*4+Math.abs(i-3)*4;
      b(u,v,2,1,'#29416a');b(u-2,v+Math.sin(t*6+i),2,1,'#29416a');b(u+2,v+Math.sin(t*6+i),2,1,'#29416a')
    }
    // The paper plane follows the visitor between the islands.
    this.follow(dt);
    const px=this.x*W/w,py=this.y*H/h+Math.sin(t*2)*2;
    for(let i=0;i<10;i++)b(px-i*3*S-9*S,py+Math.sin(t*2+i*.6)*2,1,1,'#fff1b1');
    c.save();c.translate(px,py);c.scale(S,S);
    for(let i=0;i<18;i++){
      const u=i-9,n=6-i*.32;
      b(u,-n,1.2,n,'#fff8d9');b(u,0,1.2,n*.85,'#ed6852')
    }
    b(-6,0,10,1,'#803d56');c.restore();c.restore();
    if(zoom<.55){
      const shine=c.createRadialGradient(x,y,1,x,y,r);
      shine.addColorStop(0,'#b4faff00');shine.addColorStop(.76,'#4287bf33');shine.addColorStop(1,'#cbffffbd');
      this.disk(c,x,y,r,shine)
    }
    if(zoom<1){
      c.lineWidth=3;c.strokeStyle='#beffff';c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();
      c.strokeStyle='#ffffffd4';c.lineWidth=Math.min(8,r*.095);c.beginPath();c.arc(x,y,r*.81,3.55,4.32);c.stroke()
    }
  }
  makeMoon(){
    const moon=this.moon=document.createElement('canvas');
    moon.width=moon.height=160;
    const c=moon.getContext('2d');
    const rock=['#fff6c7','#ffe89c','#f3bb76','#c87a5b','#794567','#36264c'];
    for(let y=-80;y<80;y++)for(let x=-80;x<80;x++){
      const d=(x*x+y*y)/6320;if(d>1)continue;
      const z=Math.sqrt(1-d),a=.83*z-.004*x-.006*y;
      c.fillStyle=rock[d>.973?1:Math.max(0,Math.min(5,Math.floor(3.6-3.9*a+this.rand()*.6)))];
      c.fillRect(x+80,y+80,1,1)
    }
    for(let i=0;i<67;i++){
      const a=this.rand()*Math.PI*2,r=this.rand()*62,x=80+r*Math.cos(a),y=80+r*Math.sin(a);
      const size=1+this.rand()**3*10;
      this.disk(c,x,y+1,size,'#fff2a970',size*.78);this.disk(c,x,y,size,'#753e663d',size*.78)
    }
  }
  eye(time,dt){
    const {w,h,ctx:c,home}=this;
    if(!this.moon)this.makeMoon();
    const grow=this.still?1:this.ease(time/1.23)*(1-this.ease((time-6.7)/.83));
    const radius=home.r+grow*(Math.min(w*.37,h*.32)-home.r);
    const x=home.x+(w/2-home.x)*grow,y=home.y+(h/2-home.y)*grow;
    c.clearRect(0,0,w,h);c.fillStyle='rgba(6,3,26,'+grow*.77+')';c.fillRect(0,0,w,h);
    c.save();c.translate(x,y);c.scale(radius/80,radius/80);
    const open=this.still?1:this.ease((time-.84)/.62)*(1-this.ease((time-6.15)/.65));
    const blink=this.still?1:Math.min(...[2.76,4.95,5.29].map(t=>this.ease(Math.abs(time-t)/.16)));
    const height=open*(.08+.92*blink);
    this.glow(c,0,0,145,'#fb825ab8');
    const seam=[[0,0],[-13,-7],[-25,3],[-35,-6],[-49,3],[-59,-2],[-67,3],[-81,-1]];
    const crack=()=>{
      c.moveTo(-81,-1);
      for(let i=seam.length-1;i>=0;i--)c.lineTo(...seam[i]);
      for(const [u,v] of seam)c.lineTo(-u,-v)
    };
    for(const side of [-1,1]){
      c.save();c.translate(0,side*17*height);
      c.beginPath();crack();c.lineTo(82,side*82);c.lineTo(-82,side*82);c.closePath();c.clip();
      c.imageSmoothingEnabled=false;c.drawImage(this.moon,-80,-80);
      if(time>.24){
        c.strokeStyle='#542643';c.lineWidth=1.8;c.beginPath();crack();c.stroke();
        c.lineWidth=1;
        for(const sign of [-1,1]){
          c.beginPath();c.moveTo(35*sign,0);c.lineTo(32*sign,side*13);
          c.lineTo(45*sign,side*22);c.lineTo(41*sign,side*34);c.lineTo(55*sign,side*50);c.stroke()
        }
      }
      c.restore()
    }
    if(open>0){
      const lid=height*44;
      c.save();c.beginPath();c.moveTo(-82,0);
      c.bezierCurveTo(-24,-1.32*lid,24,-1.32*lid,82,0);
      c.bezierCurveTo(24,1.32*lid,-24,1.32*lid,-82,0);c.closePath();
      c.strokeStyle='#250f32';c.lineWidth=6;c.stroke();c.clip();
      const sclera=c.createLinearGradient(0,-42,0,42);
      sclera.addColorStop(0,'#9c3f58');sclera.addColorStop(.42,'#ffecd0');sclera.addColorStop(.65,'#fff4c6');sclera.addColorStop(1,'#dd735e');
      c.fillStyle=sclera;c.fillRect(-84,-45,168,90);
      this.follow(dt);
      c.translate(Math.max(-34,Math.min(34,(this.x-x)/w*82)),Math.max(-17,Math.min(17,(this.y-y)/h*40)));
      this.disk(c,0,0,34,'#150e28');this.disk(c,0,0,31,'#12486d');this.disk(c,0,0,28,'#27adae');
      for(let i=0;i<135;i++){
        const a=i*.047,j=18+this.dust[i][1]*12;
        c.strokeStyle=['#b2ffe7','#086583','#0f3053','#f2ed92'][i%4];c.lineWidth=.84;
        c.beginPath();c.moveTo(13*Math.cos(a),13*Math.sin(a));c.lineTo(j*Math.cos(a),j*Math.sin(a));c.stroke()
      }
      this.disk(c,0,0,17,'#0a0a26');this.disk(c,-11,-14,6,'#ffffeb');this.disk(c,-3,-21,2,'white');
      this.disk(c,10,11,2.5,'#6cd6ef');c.restore()
    }
    if(!this.still)for(let i=0;i<52;i++){
      const [a,b,d]=this.dust[i],q=(time*.22+b)%1;
      c.globalAlpha=open*(1-q);c.fillStyle=i%2?'#ffe597':'#f5975f';
      c.fillRect((a-.5)*160*(1+q*.77),Math.sign(d-.5)*(q*120+7),2,2)
    }
    c.restore()
  }
  // Tiles, type and rain have different infall times. The same home positions
  // serve as the end points of the expanding wave after the collapse.
  gravity(world,t,dt){
    const {w,h,sx,sy,size,c,bits,frame,buffer,texture,blank,glyphs,streaks}=world;
    if(t<4.35)this.follow(dt);
    const x=this.x*sx,y=this.y*sy;
    const span=Math.min(w,h),diagonal=Math.hypot(w,h);
    const blast=t>4.64;
    const event=this.ease(t/.56)*(1-this.ease((t-4.08)/.54));
    const core=span*.078*event,spin=this.still?0:1;
    buffer.fill(blank);
    for(const b of bits){
      const dx=b.x-x,dy=b.y-y;
      const u=blast?1-this.ease((t-4.64-b.delay*.91)/1.54):
        this.ease((t-.3-b.delay*3.48)/1.67);
      if(u>=1)continue;
      const angle=spin*(blast?-.9*u*u:4.22*u*u);
      const co=Math.cos(angle),sn=Math.sin(angle),r=blast?1-u:(1-u*u);
      const a=Math.round(x+(dx*co-dy*sn)*r),d=Math.round(y+(dx*sn+dy*co)*r);
      if(a<0||d<0||a>=w||d>=h)continue;
      const n=Math.max(1,Math.round(size*(1-u*.83)));
      const cols=Math.min(n,w-a,w-b.x),rows=Math.min(n,h-d,h-b.y);
      for(let k=0;k<rows;k++){
        const dst=(d+k)*w+a,src=(b.y+k)*w+b.x;
        if(u<.42)for(let j=0;j<cols;j++)buffer[dst+j]=texture[src+j];
        else for(let j=0;j<cols;j++)buffer[dst+j]=b.color
      }
    }
    c.putImageData(frame,0,0);
    c.save();c.translate(x,y);
    if(t<2.85){
      c.fillStyle='#bfeaff';
      for(const streak of streaks){
        const dx=streak.x-x,dy=streak.y-y;
        const u=this.ease((t-Math.hypot(dx,dy)/diagonal*.85)/1.86);
        if(u===1)continue;
        const a=spin*u*u*4,co=Math.cos(a),sn=Math.sin(a);
        c.globalAlpha=streak.alpha*(1-u);
        c.fillRect((dx*co-dy*sn)*(1-u),(dx*sn+dy*co)*(1-u),2,streak.len*(1-u))
      }
      c.globalAlpha=1
    }
    for(const glyph of glyphs){
      const dx=glyph.x*sx-x,dy=glyph.y*sy-y;
      const u=blast?1-this.ease((t-5.23-glyph.seed*.31)/1.25):
        this.ease((t-glyph.seed*.96-Math.hypot(dx,dy)/diagonal*.98)/1.88);
      if(u>.997)continue;
      c.save();c.rotate(spin*u*u*(blast?-1.15:4.6));c.translate(dx*(1-u*u),dy*(1-u*u));
      c.rotate(u*2*spin);c.scale(sx*(1-u*.86),sy*(1-u*.86));
      c.fillStyle=glyph.color;c.font=glyph.font;c.textBaseline='middle';c.textAlign='center';
      c.fillText(glyph.text,0,0,glyph.width+1);c.restore()
    }
    if(!blast&&event>0){
      for(const [a,b,seed] of this.dust){
        const q=(b+t*.39)%1,r=(1-q)*(1-q)*diagonal*.68;
        const angle=a*6.283+spin*q*q*3.6;
        c.globalAlpha=event*(.4+.6*seed);
        c.fillStyle=seed>.45?'#eee2b2':'#bbe1ff';
        const dx=Math.cos(angle)*r,dy=Math.sin(angle)*r;
        c.fillRect(dx,dy,2,seed>.7?2:6*(1-q)+1);
        if(seed>.91)c.fillRect(dx-2,dy,6,1)
      }
      c.globalAlpha=1;this.glow(c,0,0,core*3.9,'#b341a3dd');
      c.rotate(-.24);c.scale(core/60,core/60);
      this.glow(c,0,0,110,'#ff9554');
      // The far side of the tilted disk bends over the event horizon.
      for(let layer=0;layer<2;layer++){
        for(let band=0;band<9;band++){
          const r=65+band*8;
          c.beginPath();
          for(let k=0;k<=72;k++){
            const a=k*Math.PI/72,u=r*Math.cos(a);
            const v=(layer?1:-1)*Math.sin(a)*(r*.17+(layer?0:57*Math.exp(-u*u/3200)));
            c.lineTo(u,v)
          }
          c.lineWidth=band<3?2.8:1.6;
          c.strokeStyle=band<2?'#ffcc72':'#fe7658';
          c.globalAlpha=.69/(1+band*.45);c.stroke()
        }
        for(let i=0;i<1100;i++){
          const [a,b,d]=this.dust[i%400];
          const theta=(a+i*.021)*6.28+spin*t*(2+3*b),r=64+112*b*b;
          const u=Math.cos(theta)*r;
          const front=Math.sin(theta)>0;
          if(front!==Boolean(layer))continue;
          const lift=front?0:56*Math.exp(-u*u/3150);
          c.globalAlpha=(1-b*.72)*.95;
          c.fillStyle=d>.8?'#fff8c7':d>.42?'#ffba62':d>.24?'#ff6962':'#df83ec';
          c.fillRect(u,Math.sin(theta)*r*.177-lift+(d-.5)*7,4.5,1.7)
        }
        c.globalAlpha=1;
        if(!layer){
          this.disk(c,0,0,60,'#ff9351');this.disk(c,0,0,57,'#fff6c2');this.disk(c,0,0,54,'#01010b')
        }
      }
    }else if(blast){
      const q=Math.min(1,(t-4.64)/1.52),r=diagonal*q;
      c.globalAlpha=(1-q)*(this.still ? .28 : 1);
      this.glow(c,0,0,span*.24+r*.34,'#ffdb90');
      c.strokeStyle='#ffd59e';c.lineWidth=(1-q)*5+.5;
      c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke();
      for(const [a,b,d] of this.dust){
        const angle=a*6.28,v=r*(.12+.88*b);
        c.strokeStyle=d>.6?'#a6f6ff':'#fff9cc';c.lineWidth=1+d;
        c.beginPath();c.moveTo(Math.cos(angle)*v,Math.sin(angle)*v);
        c.lineTo(Math.cos(angle)*v*1.12,Math.sin(angle)*v*1.12);c.stroke()
      }
    }else this.disk(c,0,0,2,'#fff1cc');
    c.restore()
  }
}
