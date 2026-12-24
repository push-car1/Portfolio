// The landscape is cached. Only the lights, rover and tracks need to move.
class MoonArt {
  constructor(canvas) {
    this.canvas=canvas;
    this.ctx=canvas.getContext('2d');
    this.colors=['#71e6ff','#ffac60','#8dffc2','#cf9cff','#ff847f'];
  }
  resize(w,h,small) {
    this.w=w;this.h=h;this.small=small;
    this.p=Math.max(1.4,Math.min(3.25,Math.max(w/780,h/442)));
    const W=this.W=this.canvas.width=Math.round(w/this.p);
    const H=this.H=this.canvas.height=Math.round(h/this.p);
    this.ctx.imageSmoothingEnabled=false;
    this.unit=Math.max(.52,Math.min(1.6,W/(small?238:453),H/(small?427:348)));
    const bg=this.bg=document.createElement('canvas');
    bg.width=W;bg.height=H;
    this.c=bg.getContext('2d');
    let seed=34018;
    const rnd=this.rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const y0=Math.round(H*(small?.237:.32));
    this.horizon=y0;
    const sky=this.c.createLinearGradient(0,0,0,y0);
    sky.addColorStop(0,'#050a21');sky.addColorStop(.6,'#131b46');sky.addColorStop(.9,'#423875');sky.addColorStop(1,'#d77989');
    this.b(0,0,W,H,sky);
    this.stars=[];
    for(let i=0;i<W*y0/98;i++){
      const x=rnd()*W,y=rnd()*y0;
      this.b(x,y,1,1,['#506091','#516194','#a4b5f5','#fae5d2'][i%4]);
      if(i%23===0)this.stars.push([x,y]);
    }
    const earthX=W*(small?.74:.704),earthY=y0*.515,er=Math.max(10,Math.round(Math.min(W*.081,y0*.285)));
    this.earth(earthX,earthY,er);
    for(let j=0;j<3;j++){
      let level=0;
      for(let x=0;x<W;x++){
        level=level*.86+rnd()*1.85-.92;
        const d=Math.sin(x*.023+j*7)+.67*Math.sin(.068*x+j*3)+.28*Math.cos(x*.17+j);
        const y=y0+(j-1)*.048*H+H*.02*d+level;
        this.b(x,y,1,H,['#56578c','#373962','#202544'][j]);
        this.b(x,y,1,1+Math.max(0,Math.sin(x*.07+j*3+1.65))*(1+rnd()*5),['#9e89bb','#656091','#434772'][j]);
      }
    }
    // The ground is seen at a low angle. Features grow toward the foreground.
    const regolith=this.c.createLinearGradient(0,y0,0,H);
    regolith.addColorStop(0,'#8586a7');regolith.addColorStop(.18,'#636888');regolith.addColorStop(.67,'#414965');regolith.addColorStop(1,'#222944');
    this.b(0,y0,W,H-y0,regolith);
    for(let i=0;i<W*2;i++){
      const y=y0+rnd()*(H-y0);
      this.b(rnd()*W,y,rnd()*W*.11,1,i%2?'#dbe3ff10':'#151d381a');
    }
    for(let i=0;i<W*H/90;i++){
      const x=rnd()*W,y=y0+rnd()*(H-y0),s=(y-y0)/(H-y0);
      this.b(x,y,1+rnd()*6*s,1,rnd()<.5?'#bec1df3d':'#19223d5c');
    }
    for(let i=0;i<W/9;i++){
      const x=rnd()*W,y=y0+Math.pow(rnd(),1.5)*(H-y0);
      const size=Math.round(2+(y-y0)/H*rnd()*32);
      this.crater(x,y,size);
    }
    for(let i=0;i<W/2;i++){
      const x=rnd()*W,y=y0+rnd()*(H-y0);
      const r=Math.max(1,Math.round((y-y0)/H*rnd()**3*10));
      this.b(x-r*2,y,r*3,1,'#1a1f3f88');this.b(x-r,y-r,r*1.6,r,'#292f4c');
      this.b(x-r*.55,y-r-1,r,1,'#9295b0');this.b(x,y-r,r*.65,r*.65,'#606781');
    }
    this.c=this.ctx;
  }
  b(x,y,w,h,col) {
    this.c.fillStyle=col;this.c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  }
  oval(x,y,rx,ry,col){
    ry=Math.round(ry);
    for(let i=-ry;i<=ry;i++){
      const r=Math.round(rx*Math.sqrt(1-i*i/(ry+.15)**2));this.b(x-r,y+i,r*2+1,1,col)
    }
  }
  glow(x,y,r,color){
    const a=this.c.createRadialGradient(x,y,0,x,y,r);
    a.addColorStop(0,color);a.addColorStop(1,color.slice(0,7)+'00');this.b(x-r,y-r,r*2,r*2,a);
  }
  crater(x,y,r){
    const depth=Math.round(.255*r);
    this.oval(x,y,r,depth,'#b0b2ce70');this.oval(x-1,y-1,r,depth,'#30375499');
    this.oval(x+1,y,r*.85,depth*.66,'#1e25416f');
    if(r>9)this.b(x-r*.39,y+depth-1,r*.83,1,'#a1a4c674');
  }
  earth(x,y,r){
    this.glow(x,y,r*1.9,'#4889ffbe');
    this.oval(x,y,r,r,'#a3ecff');
    for(let j=-r+1;j<r;j++){
      for(let i=-r+1;i<r;i++){
        let u=i/r,v=j/r;if(u*u+v*v>.92)continue;
        let sea=Math.sin(5*u+3*v)+Math.cos(10*v-3*u)+.35*Math.cos(u*16+v*12);
        let cloud=Math.sin(23*v+Math.sin(5*u)*1.9+u*3)+.5*Math.sin(u*9+v*11);
        let color=sea>.25?'#47b5af':'#3477d1';
        if(sea>1.05)color='#86dcbe';
        if(cloud>.94||v<-.8)color='#e6f8ff';
        else if(cloud>.67)color='#94d6fb';
        if(u-.37*v>.23-.55*v*v)color=sea>.25?'#24457a':'#162958';
        if(u-.37*v>.65-.55*v*v)color='#101c43';
        this.b(x+i,y+j,1,1,color);
      }
    }
  }
  // Each lab has its own silhouette, instrument and beacon color.
  lab(index,x,y,t,read,near,s=this.unit){
    const c=this.c,a=this.colors[index],ink='#101631',steel='#637297',lit='#e0edf9',dark='#303953';
    const b=this.b.bind(this),o=this.oval.bind(this);
    c.save();c.translate(Math.round(x),Math.round(y));c.scale(s,s);
    o(-5,1,35,5,'#12183288');
    this.glow(0,0,29,a+(near?'80':'2b'));
    if(near||read){
      for(let j=0;j<50;j++)b(Math.cos(j*.126)*33,1+Math.sin(j*.126)*7,2,1,a)
    }
    const module=(x,y,w,h)=>{
      b(x-1,y-1,w+2,h+2,ink);b(x,y,w,h,steel);b(x,y,w,2,lit);
      b(x+1,y+2,w-2,h-5,dark);b(x+1,y+4,w-2,2,a);
      for(let i=x+4;i<x+w-2;i+=5)b(i,y+3,1,5,ink);
      b(x+1,y+h-2,w-2,2,steel);
    }
    const panels=(x,y)=>{
      b(x+7,y,2,-y,ink);
      for(let k=0;k<18;k++){
        const d=y+Math.floor(k/5);
        b(x+k,d,1,9,ink);b(x+k,d+1,1,7,k%5?'#415bba':'#a5cafa');b(x+k,d+4,1,1,'#829be4')
      }
    }
    const dome=(x,y,r)=>{
      o(x,y,r,r,ink);o(x,y,r-1,r-1,lit);o(x-1,y+1,r-2,r-2,steel);
      o(x,y,r-4,r-4,a);o(x-2,y+2,r-5,r-5,'#24426a');
      b(x-1,y-r+2,2,r,lit);b(x-r+3,y-r*.5,2*r-5,1,lit);
      b(x-r,y,r*2+2,r+1,'#00000000')
    }
    b(-21,-4,42,5,ink);b(-19,-3,39,2,steel);
    if(index===0){
      // Survey instrument and a tracking dish.
      module(-21,-15,35,12);b(-9,-24,4,10,ink);b(-6,-24,2,9,lit);
      for(let j=0;j<18;j++){
        const depth=Math.round(Math.sqrt(8.5**2-(j-8.5)**2)*.68);
        b(-15+j-depth,-40+j,depth+2,2,ink);
        b(-14+j-depth,-40+j,depth+1,2,steel);
        b(-15+j,-40+j,2,2,lit);
        b(-15+j,-40+j+2,1,1,a);
      }
      b(-9,-36,12,1,lit);b(1,-36,1,10,lit);b(0,-37,3,3,a);
      panels(15,-13);
    }else if(index===1){
      // Rover garage, striped doors and a radio mast.
      panels(-33,-15);module(-15,-23,35,20);b(-12,-26,30,3,ink);b(-11,-25,27,2,a);
      b(-6,-16,18,14,ink);
      for(let j=0;j<3;j++)b(-5,-15+j*3,16,2,steel);
      b(-8,-16,2,14,a);b(12,-16,2,14,a);b(15,-35,2,12,lit);b(13,-35,6,3,ink);b(14,-34,4,1,a);
    }else if(index===2){
      dome(0,-16,17);module(-17,-16,34,14);module(-29,-12,12,10);module(17,-12,12,10);
      b(-4,-11,9,10,ink);b(-2,-9,5,8,a);b(0,-9,1,8,steel);
      this.glow(0,-6,10,a+'99')
    }else if(index===3){
      // Water sampling tanks with narrow glass windows.
      for(let n=0;n<3;n++){
        const x=n*13-18,h=[21,34,26][n];
        b(x-1,-h,12,h-3,ink);b(x,-h-2,10,h-1,steel);b(x+2,-h-4,6,3,lit);
        b(x,-h,2,h-5,lit);b(x+4,-h+2,5,h-8,ink);b(x+5,-h+5,3,h-13,a);
        for(let k=0;k<3;k++)b(x+5,-9-k*4,2,1,lit);
      }
      module(-23,-11,15,9);b(19,-13,7,3,lit);b(24,-13,2,12,steel)
    }else{
      module(-23,-17,46,14);module(-14,-28,21,10);
      for(let n=0;n<3;n++){const h=29-n*5;b(9+n*6,-h,5,h-16,ink);b(10+n*6,-h+1,2,h-17,steel);b(9+n*6,-h,5,3,a)}
      b(-9,-36,1,8,lit);b(-11,-35,5,1,a);b(-7,-11,14,9,ink);
      for(let i=0;i<3;i++)b(-6,-10+i*3,12,1,a);
    }
    b(-25,-21,1,21,ink);b(-28,-22,7,6,ink);b(-27,-21,5,3,read?'#eeffeb':a);
    this.glow(-25,-20,7+2*Math.cos(t*3+index),a+'bb');
    b(-2,1,4,2,a);b(-4,4,8,1,a);
    c.restore()
  }
  rover(x,y,face,distance,scale,landing=0){
    const c=this.c,b=this.b.bind(this),o=this.oval.bind(this),ink='#0a1028',gold='#ffac43',milk='#fff6dc';
    c.save();c.translate(Math.round(x),Math.round(y));c.scale(face*scale,scale);
    o(0,1,20,3,'#161932af');
    c.translate(0,-landing);
    b(-14,-9,27,5,ink);b(-12,-8,24,2,'#75839e');
    for(let i=-1;i<=1;i++){
      const a=i*11;o(a,-4,5,5,ink);o(a,-4,3,3,'#495077');o(a,-4,1,1,'#dce4e8');
      const turn=distance*.18;
      b(a+Math.cos(turn)*3,-4+Math.sin(turn)*3,1,1,milk)
    }
    b(-15,-17,30,9,ink);b(-14,-16,27,6,gold);b(-13,-16,26,2,milk);b(-13,-11,27,1,'#cb5a30');
    b(-16,-14,3,4,ink);b(-16,-13,2,2,'#fa5d4f');
    b(-9,-14,6,3,'#543855');b(2,-14,4,3,'#f56836');
    b(-11,-26,1,10,milk);b(-12,-27,3,3,'#ff7967');
    b(3,-24,3,8,ink);b(4,-24,1,7,milk);
    b(0,-29,13,7,ink);b(1,-28,11,5,milk);b(4,-27,9,4,ink);
    b(5,-26,2,2,'#93f4ff');b(10,-26,2,2,'#93f4ff');
    this.glow(14,-13,8,'#ffc15aaf');b(12,-14,3,3,'#fffacc');
    c.restore()
  }
  map(game,t,landing=0){
    const c=this.c=this.ctx;
    c.drawImage(this.bg,0,0);
    for(let i=0;i<this.stars.length;i++){
      const [x,y]=this.stars[i];
      if(Math.sin(t*2+i*12)>.7){this.b(x-1,y,3,1,'#ffeac6');this.b(x,y-1,1,3,'#ffeac6')}
    }
    const a=this.unit;
    // Broken guide lights mark the traversable paths.
    for(const [i,j] of [[0,1],[1,2],[2,4],[4,3],[3,0],[1,3],[1,4]]){
      const first=game.bases[i],second=game.bases[j];
      let dx=second.x-first.x,dy=second.y-first.y,d=Math.hypot(dx,dy);
      for(let k=a*26;k<d-a*26;k+=9*a){
        this.b(first.x+dx*k/d,first.y+dy*k/d,Math.max(1,2*a),1,'#d3e0ff85');
      }
    }
    for(const step of game.trail){
      for(let s of [-1,1])this.b(step.x+step.nx*s,step.y+step.ny*s,2,1,'#1a203a9c');
    }
    const target=game.target;
    if(target){
      this.oval(target.x,target.y,6,2,'#ffde82');
      this.oval(target.x,target.y,4,1,'#3d4259');
    }
    const hero=game.car;
    let shown=false;
    const paint=()=>this.rover(hero.x,hero.y,hero.face,hero.dist,Math.max(.74,a*.97),landing);
    for(const base of game.bases.slice().sort((a,b)=>a.y-b.y)){
      if(!shown&&hero.y<base.y){paint();shown=true}
      const behind=hero.y<base.y&&base.y-hero.y<41*a&&Math.abs(hero.x-base.x)<45*a;
      if(behind)c.globalAlpha=.36;
      this.lab(base.i,base.x,base.y,t,game.read.has(base.i),base.i===game.near);
      c.globalAlpha=1;
    }
    if(!shown)paint();
    for(const dust of game.dust){
      c.globalAlpha=dust.life*1.5;
      this.b(dust.x,dust.y,2,2,'#c8c9db')
    }
    c.globalAlpha=1;
  }
}
