/* Self-contained snowfall. Coordinates and velocities are in CSS pixels and seconds. */
(() => {
  'use strict';
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const random = seed => () => {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const makeCanvas = (w, h) => {
    const surface = document.createElement('canvas');
    surface.width = w;
    surface.height = h;
    return surface;
  };
  // Prepaint the depth planes and branching ice crystals only when the palette changes.
  function snowTextures(light, surface) {
    const rgb = light ? '95,162,210' : '223,245,255';
    const center = light ? '#7eb9db' : '#f8fdff';
    return ['powder','round','near','six','fern'].map((shape,k)=>{
      const tile = surface(64,64), pen = tile.getContext('2d');
      pen.translate(32,32);
      if (k < 3) {
        const g = pen.createRadialGradient(0,0,0,0,0,31);
        g.addColorStop(0,center);
        g.addColorStop([.26,.48,.12][k], 'rgba('+rgb+',.94)');
        g.addColorStop([.67,.67,.51][k], 'rgba('+rgb+','+[.4,.74,.49][k]+')');
        g.addColorStop(1, 'rgba('+rgb+',0)');
        pen.fillStyle=g;
        pen.fillRect(-32,-32,64,64);
      } else {
        pen.strokeStyle=center;pen.lineCap='round';pen.lineJoin='round';
        for(let i=0;i<6;i++) {
          pen.beginPath();pen.lineWidth=k===3?4.8:3.3;
          pen.moveTo(0,0);pen.lineTo(0,-28);
          pen.moveTo(-7,-22);pen.lineTo(0,-15);pen.lineTo(7,-22);
          if(k===4) {
            pen.moveTo(-6,-15);pen.lineTo(0,-9);pen.lineTo(6,-15);
            pen.moveTo(-4,-26);pen.lineTo(0,-22);pen.lineTo(4,-26);
          }
          pen.stroke();pen.rotate(TAU/6);
        }
      }
      return tile;
    });
  }
  // Each ledge holds a height field. Deposited mass spreads to the two neighbouring slopes.
  class Drift {
    constructor(rec, dpr, light, surface, old) {
      Object.assign(this,rec);
      this.dpr=dpr; this.light=light;
      this.max=rec.type==='line'?4.5:rec.type==='tiny'?4.1:clamp(this.w*.048,7,15);
      this.peak=Math.ceil(this.max)+3;
      this.step=1.6;
      this.n=Math.max(2,Math.ceil(this.w/this.step));
      this.step=this.w/this.n;
      this.heights=new Float32Array(this.n+1);
      this.rest=new Float32Array(this.n+1);
      this.relief=new Float32Array(this.n+1);
      this.ice=new Float32Array(this.n+1);
      this.surface=surface(Math.ceil((this.w+8)*dpr),Math.ceil((this.peak+9)*dpr));
      this.dirty=true;this.last=-99;
      const r=random(3359+this.id*8191);
      const lumps=Array.from({length:Math.max(4,Math.round(this.w/37))},(_,j)=>{
        return {center:(j+.1+.77*r())*36, size:8+r()*24, weight:.18+.45*r()};
      });
      const p=r()*TAU,q=r()*TAU;
      for(let i=0;i<=this.n;i++){
        const x=i*this.step,u=i/this.n;
        let h=.17+.08*Math.sin(x/47+p)+.08*Math.sin(x/12+q)+.036*Math.sin(x/4+p);
        for(const lump of lumps){
          const z=(x-lump.center)/lump.size;
          h+=lump.weight*Math.exp(-2*z*z);
        }
        const fade=clamp(Math.min(u,1-u)*this.w/6,0,1);
        this.relief[i]=(r()-.47)*.76+Math.sin(x*.52+p)*.23+Math.sin(x*.2+q)*.26;
        this.ice[i]=.38+r()*.44+.26*Math.cos(x*.17+p)+.49*Math.pow(Math.sin(x*.27+q),8);
        if(this.type==='line')h=(h-.48)*.8;
        if(this.type==='tiny')h*=.76;
        h=clamp(h,0,.79)*this.max*fade;
        this.rest[i]=h;
        this.heights[i]=old?old.heights[Math.round(u*old.n)]*this.max/old.max:h;
      }
    }
    index(x){return clamp(Math.round(x/this.step),0,this.n)}
    at(x){return this.heights[this.index(x)]}
    land(x,mass) {
      const j=this.index(x);
      const bare=clamp((this.rest[j]-this.heights[j])/3,0,1);
      const radius=3+Math.min(mass,.95)*2+3.3*bare;
      mass*=1+bare*.96;
      for(let i=Math.max(1,j-9);i<=Math.min(this.n-1,j+9);i++) {
        const z=(i-j)*this.step/radius;
        const limit=this.max*Math.min(1,Math.min(i,this.n-i)*.3);
        this.heights[i]=Math.min(limit,this.heights[i]+mass*Math.exp(-z*z));
      }
      this.dirty=true;
    }
    sweep(x,radius,amount) {
      let removed=0;
      const from=Math.max(1,this.index(x-radius)),to=Math.min(this.n-1,this.index(x+radius));
      for(let i=from;i<=to;i++){
        const distance=(i*this.step-x)/radius;
        const part=Math.max(0,1-distance*distance);
        const loss=this.heights[i]*part*amount;
        this.heights[i]-=loss;removed+=loss;
      }
      if(removed>0){this.last=-99;this.dirty=true;}
      return removed;
    }
    compact(dt){
      let prev=this.heights[0];
      for(let i=1;i<this.n;i++) {
        const now=this.heights[i];
        const diff=prev+this.heights[i+1]-2*now;
        const thaw=Math.max(0,(now-.8*this.rest[i])/this.max-.07)*dt*.48;
        this.heights[i]=Math.max(0,now+.071*diff-thaw);
        prev=now;
      }
      this.dirty=true;
    }
    bake(t){
      const ctx=this.surface.getContext('2d');
      ctx.setTransform(this.dpr,0,0,this.dpr,4*this.dpr,this.peak*this.dpr);
      ctx.clearRect(-4,-this.peak,this.w+8,9+this.peak);
      const amount=this.type==='line'?.26:this.type==='tiny'?.74:1.55;
      const snow=ctx.createLinearGradient(0,-this.max*.6,0,amount*1.6);
      snow.addColorStop(0,'#ffffff');
      snow.addColorStop(.51,'#f3fcff');
      snow.addColorStop(.82,this.light?'#c2e2f4':'#cfeaff');
      snow.addColorStop(1,this.light?'#80adcf':'#85b9e3');
      // Deliberate breaks in the rim leave dark substrate visible after a brush stroke.
      const ridge=i=>-Math.max(0,this.heights[i]+this.relief[i]*Math.min(1,this.heights[i]/1.8));
      const lip=i=>amount*this.ice[i]*Math.min(1,this.heights[i]/2.8);
      let i=0;
      while(i<=this.n){
        while(i<=this.n && this.heights[i]<.38) i++;
        const start=i;
        while(i<=this.n && this.heights[i]>=.38) i++;
        const end=i-1;
        if(end-start<2)continue;
        ctx.beginPath();ctx.moveTo((start-1)*this.step,0);
        for(let k=start;k<end;k++){
          ctx.quadraticCurveTo(k*this.step,ridge(k),(k+.5)*this.step,(ridge(k)+ridge(k+1))/2);
        }
        ctx.lineTo((end+1)*this.step,0);
        for(let k=end;k>start;k--){
          ctx.quadraticCurveTo(k*this.step,lip(k),(k-.5)*this.step,(lip(k)+lip(k-1))/2);
        }
        ctx.closePath();
        ctx.shadowColor=this.light?'rgba(26,80,142,.40)':'rgba(0,18,44,.68)';
        ctx.shadowBlur=2*this.dpr;ctx.shadowOffsetY=1.1*this.dpr;
        ctx.fillStyle=snow;ctx.fill();
        ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.shadowColor='transparent';
        for(let k=start;k<=end;k++){
          // Keep the ice crystal pattern fixed when another part of the drift changes.
          const rng=random(this.id*9221+1285+Math.imul(k,2654435761));
          const x=k*this.step, h=-ridge(k), radius=rng();
          if(h>1.3 && radius>.56){
            ctx.beginPath();ctx.fillStyle='rgba(255,255,255,.92)';
            ctx.arc(x,-h+radius*.53,.36+radius*.58,0,TAU);ctx.fill();
          }
          if(h>2.4){
            ctx.fillStyle=rng()>.57?'rgba(92,162,216,.25)':'rgba(255,255,255,.89)';
            ctx.fillRect(x+rng(),-rng()*h,.45+rng(),.5+rng()*.55);
          }
          if(h>3 && rng()>.964){
            ctx.beginPath();ctx.fillStyle='#cae9fb';
            ctx.ellipse(x,.15,1.05,1.6+rng()*2.2,0,0,TAU);ctx.fill();
          }
        }
      }
      this.dirty=false;this.last=t;
    }
  }
  class SnowEngine {
    constructor(ctx, surface=makeCanvas) {
      this.ctx=ctx;this.surface=surface;this.r=random(495531);
      this.flakes=[];this.dust=[];this.banks=[];this.masks=[];
      this.t=0;this.nextSettle=.8;this.pointer=null;this.light=null;
    }
    layout({w,h,dpr,light,banks,masks}){
      if(this.light!==light)this.textures=snowTextures(light,this.surface);
      if(this.w && this.h && (w!==this.w || h!==this.h)){
        for(const f of this.flakes){f.x*=w/this.w; f.y*=h/this.h;}
      }
      this.w=w;this.h=h;this.dpr=dpr;this.light=light;
      this.ctx.setTransform(dpr,0,0,dpr,0,0);
      this.masks=masks;
      const last=new Map(this.banks.map(b=>[b.id,b]));
      this.banks=banks.map(rec=>{
        const old=last.get(rec.id);
        if(old && Math.abs(old.w-rec.w)<.5 && old.light===light && old.dpr===dpr) {
          old.x=rec.x;old.y=rec.y;return old;
        }
        return new Drift(rec,dpr,light,this.surface,old);
      });
      const count=clamp(Math.round(w*h/(w<600?3210:3600)),68,650);
      this.flakes.length=Math.min(count,this.flakes.length);
      while(this.flakes.length<count)this.flakes.push(this.newFlake(true));
    }
    newFlake(fill=false,target={}){
      const r=this.r,depth=r(),kind=depth<.44?0:depth<.79?1:depth<.936?2:(r()<.4?3:4);
      const x=r()*this.w;
      const size=[.76+r()*.85,1.1+r()*1.25,2.4+r()*3.32,3.8+r()*3.2,4.2+r()*4.1][kind];
      const y=fill?r()*this.h:-size-r()*16;
      const speed=(10.5+depth*35+r()*13)*(this.w<600?.83:1);
      return Object.assign(target,{x,y,depth,kind,speed,sz:size*(this.w<600?.86:1),spin:(r()-.5)*1.12,phase:r()*TAU,
        freq:.52+r()*.86,drift:(r()-.52)*10,spread:3+r()*8,vx:0,vy:0,
        opacity:[.4+r()*.38,.59+r()*.39,.27+r()*.34,.57+r()*.32,.55+r()*.36][kind]});
    }
    touch(x,y,dx=0,dy=0){
      this.pointer={x,y,dx:clamp(dx,-28,28),dy:clamp(dy,-21,21),time:this.t};
      for(const b of this.banks) {
        if(x<b.x-5 || x>b.x+b.w+5 || y<b.y-b.max-6 || y>b.y+8) continue;
        const size=clamp(10+Math.abs(dx)*.93,11,45);
        const at=x-b.x;
        const removed=b.sweep(at,size,.83);
        if(removed<1)continue;
        const num=Math.min(23,Math.ceil(removed*.22));
        for(let i=0;i<num && this.dust.length<145;i++) {
          const r=this.r,life=.35+r()*.61;
          this.dust.push({x:x+(r()-.5)*size*1.45,y:b.y-2-r()*4,vx:dx*2.7+(r()-.5)*88,vy:-15-r()*54,life,total:life,size:.5+r()*1.37});
        }
      }
    }
    step(dt) {
      dt=clamp(dt,0,.065);
      this.t+=dt;
      const t=this.t,r=this.r;
      const cursor=this.pointer && t-this.pointer.time<.44?this.pointer:null;
      const wind=4.2+Math.sin(t*.44)*7.3+Math.sin(t*.18+1.1)*4.7;
      const gust=17*Math.pow(Math.max(0,Math.sin(.46*t-.93)),4);
      if(t>=this.nextSettle) {
        this.nextSettle=t+.85;
        for(const b of this.banks) if(b.y>=-20 && b.y<this.h+35)b.compact(.85);
      }
      for(const p of this.flakes) {
        const prev=p.y;
        if(cursor){
          const sx=p.x-cursor.x,sy=p.y-cursor.y,d2=sx*sx+sy*sy;
          if(d2<12000){
            const force=(1-d2/12000)*Math.exp(-6*(t-cursor.time))*dt*(.24+p.depth);
            p.vx+=(cursor.dx*15+sx*2.8)*force;
            p.vy+=(cursor.dy*8+sy*1.6-22)*force;
          }
        }
        p.vx*=Math.exp(-dt*3.1);p.vy*=Math.exp(-dt*3.7);
        p.x+=dt*(p.vx+p.drift+Math.sin(t*p.freq+p.phase)*p.spread+
           (wind+gust+4*Math.sin(p.y*.009+t*.56))*(.35+p.depth));
        p.y+=dt*(p.speed+p.vy+3*Math.sin(p.phase+t*.9));
        if(p.x>this.w+12)p.x=-10;
        if(p.x<-12)p.x=this.w+10;
        if(p.y>this.h+10){this.newFlake(false,p);continue;}
        // Some flakes pass behind objects. Others physically meet the snow surface.
        if(p.depth<.23 || p.y<prev) continue;
        for(const b of this.banks) {
          if(p.x<b.x || p.x>b.x+b.w || p.y<b.y-b.max-4 || prev>b.y+2)continue;
          const x=p.x-b.x;
          const surfaceY=b.y-b.at(x)-Math.min(p.sz*.36,2);
          if(prev<=surfaceY && p.y>surfaceY && r()<(b.type==='line'?.077:b.type==='tiny'?.37:.56)){
            const mass=(.45+r()*.85)*(b.type==='line'?.48:b.type==='tiny'?.72:1.5);
            b.land(x,mass);
            this.newFlake(false,p);
            if(r()<.59 && b.y<this.h-70){
              p.y=b.y+30+r()*Math.max(1,this.h-b.y-53);
              p.opacity*=.9;
            }
            break;
          }
        }
      }
      for(let i=this.dust.length-1;i>=0;i--){
        const q=this.dust[i];q.life-=dt;
        if(q.life<=0){this.dust.splice(i,1);continue;}
        q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=177*dt;q.vx*=Math.exp(-1.6*dt);
      }
    }
    paint(still=false){
      const c=this.ctx,t=this.t;
      c.clearRect(0,0,this.w+1,this.h+1);
      c.globalCompositeOperation='source-over';
      for(let i=0;i<this.flakes.length;i++){
        if(still && i%4)continue;
        const p=this.flakes[i], s=p.sz;
        c.globalAlpha=p.opacity*(this.light?.94:1)*(.87+.13*Math.cos(t*1.17+p.phase));
        const texture=this.textures[p.kind];
        if(p.kind>2){
          c.save();c.translate(p.x,p.y);c.rotate(p.phase+t*p.spin);
          c.drawImage(texture,-s,-s,2*s,2*s);c.restore();
        } else c.drawImage(texture,p.x-s,p.y-s,2*s,2*s);
      }
      c.globalAlpha=1;
      for(const m of this.masks) c.clearRect(m.x,m.y,m.w,m.h);
      for(const b of this.banks){
        if(b.y<-12 || b.y>this.h+32)continue;
        if(b.dirty && t-b.last>.08)b.bake(t);
        const a=b.surface;
        c.drawImage(a,b.x-4,b.y-b.peak,a.width/b.dpr,a.height/b.dpr);
      }
      c.fillStyle=this.light?'#84bde9':'#f1faff';
      for(const q of this.dust) {
        c.globalAlpha=clamp(q.life/q.total*1.45,0,1);
        c.beginPath();c.arc(q.x,q.y,q.size,0,TAU);c.fill();
      }
      c.globalAlpha=1;
    }
  }
  globalThis.SoyuzSnow=SnowEngine;
})();
