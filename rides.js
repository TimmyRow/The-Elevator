import {board,gridTick} from './boards.js';

export const gridModes=['paint','twins','links','slide','lights','sneak','traffic','sink','push'];
export const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const series=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const around=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const wrapped=x=>Math.atan2(Math.sin(x),Math.cos(x));
const seq=[2,0,3,1,0,2,3,0,1,2,1,3,2,0,2];
function mixed(a){
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
const rocketParts=['fuel','balance','countdown','debris','dock'];
const rocketGoals=['Balance fuel across all tanks','Keep the needle in the green','Launch at zero','Avoid the asteroids','Dock with the station'];
const hints={
  fuel:'Tap a source, then a destination',balance:'Hold left or right to stabilize',
  countdown:'Tap to start a five-second count',debris:'Drag to dodge',
  shutter:'Tap to ready the camera',stack:'Tap to drop',paint:'Step on a nearby tile',catch:'Drag the basket',beat:'Tap with the beat',
  twins:'Swipe or tap to move the gold sun',flap:'Tap to rise',sneak:'Gold marks the next patrol',
  cups:'Tap to start',links:'Tap to rotate',slide:'Tap a direction',lights:'Tap to flip a cross',
  traffic:'Tap to step',lander:'Hold to lift and steer',pairs:'Tap two tags',ski:'Drag to carve',salvage:'Tap to launch the claw',
  curl:'Tap in the gold zone',lock:'Tap to stop',pop:'Tap the bloom',sum:'Tap to add or remove',
  wire:'Tap the matching plug',magnet:'Drag away from the vortex',echo:'Tap to listen',
  push:'Step behind a crate',order:'Start with 1',spot:'Drag to follow the light',
  sink:'Step off flashing tiles',rail:'Tap a matching station',dock:'Drag to align the ship'
};
export class Ride{
  constructor(f){
    this.f=f;this.round=f.spec.round;this.mode=f.spec.game;
    this.goal=f.spec.goal;
    if(this.mode==='rocket'){
      this.mode=rocketParts[this.round];this.goal=rocketGoals[this.round];this.round=2;
    }
    const m=this.mode,k=this.round;
    this.hint=hints[m];
    this.grid=gridModes.includes(m);
    this.score=0;this.time=0;this.cue='';this.delay=0;
    this.x=0;this.y=0;this.v=0;this.items=[];
    if(this.grid){board(this);gridTick(this,0,{});return}
    if(m==='fuel')this.tanks=[8,3,1];
    if(m==='balance'){this.angle=.58;this.inside=0}
    if(m==='debris'){
      this.items=series(16,i=>[-4,-2,0,2,4].filter((_,j)=>Math.abs(j-seq[i%15])>1).map(x=>({x,y:4+i*3.55}))).flat();
    }
    if(m==='shutter'){this.need=3+k;this.flash=1.6+Math.random()*2.4}
    if(m==='stack'){
      this.tower=[{x:0,w:5.2}];this.x=-3;this.need=9;this.snap=.21;this.streak=0;this.phase=-1.55;
    }
    if(m==='catch'){
      this.items=series(18,i=>({x:(seq[i%15]-1.5)*2.34,y:4+i*3.16,bomb:i%4===2}));
      this.need=10;
    }
    if(m==='beat'){this.need=8+k*2;this.period=.97-k*.13;this.beat=1.5}
    if(m==='flap'){
      this.need=7+k*2;
      this.items=series(this.need,i=>({offset:(seq[i%15]-1.5)*1.07,pos:6.3+i*5.6}));
    }
    if(m==='ski'){
      const runs=[
        [-1.3,2.7,1.4,-2.9,-1.4,2.9,0],
        [2.2,-2.8,-3.4,.3,3.1,-2.5,2.9,-2.4,0],
        [-2.5,3.3,-2.6,2.8,3.4,-3.4,.8,-3.1,3.2,-2.8,0]
      ];
      this.items=runs[k].map((offset,i)=>({offset,pos:12+i*12}));
      this.speed=9.4+k*1.42;this.width=1.84-k*.2;
      this.distance=0;this.lean=0;this.passed=0;
    }
    if(m==='salvage'){
      const layout=k?[[-4.35,-1.1],[-1.74,-3.32],[1.78,-3.35],[4.36,-1.12],[0,-1.64],[-3,-2.72],[3,-2.72]]:
        [[-3.92,-1.61],[0,-3.15],[3.92,-1.61],[-1.95,-2.54],[1.95,-2.54]];
      this.need=k?4:3;
      this.items=layout.map(([x,y],i)=>({x,y,mine:i>=this.need}));
      this.arm=.88;this.angle=0;this.phase=0;this.winch=0;this.left=k?28:24;
    }
    if(m==='lander'){this.y=3.55;this.x=k===1?3:-3;this.pad=[2.5,-2.6,2.28][k];this.fuel=6.8;this.cue='Hold for thrust'}
    if(m==='cups'){
      this.items=[-3,0,3].map(x=>({x,y:0}));
      this.star=Math.floor(Math.random()*3);
      this.swaps=series(4+k*2,()=>Math.floor(Math.random()*3));this.cue='Watch the star';
    }
    if(m==='lock'){this.need=4+k;this.angle=-1;this.zone=1.4;this.halfArc=.38}
    if(m==='curl'){this.y=-3.6;this.line=1.6+k*.69;this.cue='Stop the power meter'}
    if(m==='pairs'||m==='pop'||m==='order'||m==='sum'){
      const n=m==='pairs'?8+2*k:m==='pop'?9:m==='sum'?9:6+k*2;
      const cols=n===8||n===12?4:n===10?5:3;
      this.items=mixed(series(n,i=>({n:m==='pairs'?Math.floor(i/2):i+1}))).map((o,i)=>({...o,
        x:(i%cols-(cols-1)*.5)*(cols===5?2:2.38),y:((n/cols-1)*.5-Math.floor(i/cols))*2.34}));
      if(m==='pop'){this.open=4;this.delay=1.3;this.need=9}
      if(m==='sum'){this.total=12+k*3;this.cue='Sum 0 / '+this.total}
      if(m==='order')this.cue='Next: 1';
    }
    if(m==='wire'){
      this.wires=mixed([0,1,2,3]);this.hot=Math.floor(Math.random()*4);
      this.need=3+k;
    }
    if(m==='magnet'||m==='spot'){
      this.need=7+k;
      this.items=series(this.need,i=>({x:3.65*Math.sin(i*2.3+.4),y:3.3*Math.cos(i*1.73)}));
      this.vx=0;this.vy=0;this.inside=0;
    }
    if(m==='echo'){
      this.sequence=series(4+k*2,()=>Math.floor(Math.random()*4));
      this.cue='Listen';this.lit=-1;
    }
    if(m==='rail'){this.need=7+k*2;this.track=0;this.y=3.9;this.station=2}
    if(m==='spot'||m==='dock')this.dest={x:0,y:m==='spot'?0:2.9};
    if(m==='dock'){this.x=-3.7;this.y=-2.7;this.inside=0}
  }
  // Intersect the aim ray with the nearest target, including grazing shots.
  castPath(){
    const dx=Math.sin(this.angle),dy=Math.cos(this.angle);
    let length=Math.min(5.1/Math.abs(dx),7.05/dy),target;
    for(const o of this.items){
      if(o.hit)continue;
      const depth=3-o.y,along=o.x*dx+depth*dy,across=o.x*dy-depth*dx;
      const radius=o.mine?.58:.72;
      if(Math.abs(across)>radius)continue;
      const contact=along-Math.sqrt(radius*radius-across*across);
      if(contact>0&&contact<length){length=contact;target=o}
    }
    return {length,target};
  }
  sound(type='tick'){this.f.emit(type)}
  win(){
    if(this.f.state!=='playing')return;
    this.f.earn+=5;
    this.f.finish('clear');
  }
  fail(message){this.f.reason=message;this.f.finish('lost')}
  point(){
    this.score++;this.sound('coin');
    if(this.score>=this.need)this.win();
  }
  tick(dt,a){
    const m=this.mode,k=this.round;
    if(!this.f.active&&!['stack','lock','curl','salvage'].includes(m))return;
    this.time+=dt;this.delay=Math.max(0,this.delay-dt);
    const t=this.time;
    if(this.grid)return gridTick(this,dt,a);
    const dx=a.axisX||0,dy=a.axisY||0;
    const steer=(pos,target,step)=>pos+clamp(target-pos,-step,step);
    const horizontal=()=>clamp(a.down?steer(this.x,a.x,dt*13):this.x+dx*dt*8,-4.7,4.7);
    if(m==='stack'){
      const last=this.tower.at(-1);
      if(a.tap){
        // Judge the position the player actually saw, before advancing the oscillator.
        const delta=this.x-last.x,perfect=Math.abs(delta)<=this.snap;
        const w=perfect?last.w:last.w-Math.abs(delta);
        if(w<.22)return this.fail('The block missed the tower.');
        const x=perfect?last.x:last.x+delta/2;
        const trim={x:x+Math.sign(delta)*last.w/2,delta};
        this.tower.push({x,w,perfect,trim,at:t});
        this.streak=perfect?this.streak+1:0;
        this.phase=this.score%2?1.55:-1.55;
        this.x=3.32*Math.sin(this.phase);
        this.score++;this.sound(perfect?'perfect':'stack');
        if(this.score>=this.need)this.win();
      }else{
        this.phase+=dt*(1.34+.071*this.score);
        this.x=3.32*Math.sin(this.phase);
      }
      const streak=this.streak>1?'Perfect x'+this.streak:'Perfect';
      this.cue=(this.streak?streak+'  ·  ':'')+this.score+' / '+this.need;
      return;
    }
    if(m==='catch'){
      this.x=horizontal();
      for(const o of this.items){
        o.y-=dt*5;
        if(o.hit||o.y< -3.8)continue;
        if(o.y< -2.78&&Math.abs(o.x-this.x)<1.18){
          o.hit=true;
          if(o.bomb)this.f.hurt();else this.point();
        }
      }
      if(this.items.at(-1).y< -4)this.fail('Not enough stars caught.');
    }
    if(m==='beat'){
      const d=this.beat-t;
      if(a.tap&&Math.abs(d)<.22){
        this.beat+=this.period;this.point();
      }else if(d<-.22||a.tap&&d<this.period-.24&&d>.35){
        this.f.hurt();this.beat+=this.period;
      }
    }
    if(m==='flap'){
      if(a.tap){this.v=5.76;this.sound('jump')}
      this.v-=dt*14;this.y+=dt*this.v;
      if(Math.abs(this.y)>4.72)return this.fail('The balloon left the skyway.');
      for(const o of this.items){
        o.pos-=dt*(4.35+k*.52);
        if(!o.hit&&o.pos<0){
          o.hit=true;
          if(Math.abs(this.y-o.offset)>1.49)return this.fail('The balloon clipped the cliff.');
          this.point();
        }
      }
    }
    if(m==='ski'){
      if((a.down||a.tap)&&Number.isFinite(a.x))this.aim=clamp(a.x,-4.7,4.7);
      if(dx)this.aim=undefined;
      const old=this.x;
      this.x=this.aim===undefined?horizontal():steer(old,this.aim,dt*10);
      this.lean+=((this.x-old)/(dt*10)-this.lean)*(1-Math.exp(-11*dt));
      this.distance+=dt*this.speed;
      for(const gate of this.items){
        gate.pos-=dt*this.speed;
        if(gate.hit||gate.pos>0)continue;
        gate.hit=true;this.passed++;
        gate.clear=Math.abs(this.x-gate.offset)<=this.width;
        this.delay=.58;
        if(gate.clear){this.score++;this.sound('gate')}
        else{
          this.f.reason='Missed a gate. Pass between the flags.';
          this.f.hurt();
        }
        if(this.passed===this.items.length)this.win();
      }
      const last=this.items[this.passed-1];
      this.cue=(this.delay>0?(last.clear?'Clear!':'Missed!')+'  ·  ':'')+'Gate '+Math.min(this.passed+1,this.items.length)+' / '+this.items.length;
      return;
    }
    if(m==='salvage'){
      if(this.f.active)this.left-=dt;
      if(this.left<=0)return this.fail('Out of air.');
      if(!this.winch){
        if(a.tap){this.cast=this.castPath();this.winch=1;this.sound('cast')}
        else{
          this.phase+=dt*(1.14+.25*k);
          this.angle=.93*Math.sin(this.phase);
        }
      }else if(this.winch>0){
        const {length,target:obj}=this.cast;
        this.arm=Math.min(length,this.arm+dt*9.4);
        if(this.arm===length){
          this.winch=-1;
          if(obj?.mine){
            this.f.reason='The claw hit a mine.';this.f.hurt();
          }else if(obj){this.cargo=obj;obj.hit=true;this.sound()}
        }
      }else{
        this.arm=Math.max(.88,this.arm-dt*7.6);
        if(this.arm===.88){
          this.winch=0;
          if(this.cargo){this.cargo=null;this.point()}
        }
      }
      this.cue=this.score+' / '+this.need+'  ·  '+Math.ceil(this.left)+'s';
      return;
    }
    if(m==='lander'){
      if(k===2)this.pad=2.28*Math.cos(.69*t);
      this.x=clamp(this.x+(a.down?clamp((a.x-this.x)*2,-4,4):dx*4)*dt,-4.6,4.6);
      this.thrust=(a.down||a.hold)&&this.fuel>0;
      if(this.thrust)this.fuel-=dt;
      this.v+=dt*(this.thrust?5.3:-3.65);
      this.y+=dt*this.v;
      if(this.y>4){this.y=4;this.v=Math.min(0,this.v)}
      this.cue=Math.abs(this.v).toFixed(1)+' m/s  ·  Land under 2.5';
      if(this.y<=-3.13){
        if(Math.abs(this.x-this.pad)<1.15&&Math.abs(this.v)<=2.5)this.win();
        else this.fail('Touch down on gold below 2.5 m/s.');
      }
    }
    if(m==='cups'){
      const frame=(t-1.3)/(.77-k*.13),i=Math.floor(frame);
      const seats=[0,1,2];
      const swap=j=>{const u=this.swaps[j],v=(u+1)%3;[seats[u],seats[v]]=[seats[v],seats[u]]};
      for(let j=0;j<Math.min(i,this.swaps.length);j++)swap(j);
      seats.forEach((index,seat)=>{this.items[index].x=3*(seat-1);this.items[index].y=0});
      if(i>=0&&i<this.swaps.length){
        const u=this.swaps[i],v=(u+1)%3,part=frame-i;
        for(const [a,b] of [[u,v],[v,u]]){
          this.items[seats[a]].x+=3*(b-a)*part;
          this.items[seats[a]].y=(a===u?1:-1)*Math.sin(part*Math.PI)*1.32;
        }
      }else if(i>=this.swaps.length){
        this.cue='Find the star';
        const pick=this.items.find(o=>around(o,a)<1.48);
        if(a.tap&&pick){
          if(pick===this.items[this.star])this.win();else this.fail('The star was under a different cup.');
        }
      }
    }
    if(m==='lock'){
      // Judge the displayed hand before advancing or reversing it.
      if(a.tap){
        if(Math.abs(wrapped(this.angle-this.zone))<=this.halfArc){
          this.zone=this.angle+2.65;this.delay=.22;this.point();
        }else this.f.hurt();
      }
      this.angle+=dt*(this.score%2?-1:1)*(1.55+k*.4+this.score*.16);
    }
    if(m==='curl'){
      if(!this.launched)this.power=.5-.5*Math.cos(t*2.5);
      if(!this.launched&&a.tap){this.launched=true;this.v=3.8+this.power*4.8}
      if(this.launched){
        this.y+=this.v*dt;this.v=Math.max(0,this.v-4*dt);
        if(!this.v){
          if(Math.abs(this.y-this.line)<.81)this.win();
          else this.fail(this.y<this.line?'Too little power.':'Too much power.');
        }
      }
    }
    if(['pairs','pop','order','sum'].includes(m)){
      const o=this.items.find(o=>around(o,a)<1.02&&!o.hit);
      if(m==='pop'){
        if(a.tap&&o===this.items[this.open]){this.point();this.delay=0}
        if(this.delay===0){
          this.open=(this.open+2+Math.floor(Math.random()*6))%9;
          this.delay=Math.max(.65,1.23-.05*this.score);
        }
      }
      if(m==='pairs'){
        if(!this.delay&&this.mismatch){
          this.first.shown=this.mismatch.shown=false;
          this.first=this.mismatch=null;
        }
        if(a.tap&&o&&!this.delay&&!o.shown){
          o.shown=true;this.sound();
          if(!this.first)this.first=o;
          else if(this.first.n===o.n){
            this.first.hit=o.hit=true;this.first=null;this.sound('coin');
            if(this.items.every(o=>o.hit))this.win();
          }else{this.mismatch=o;this.delay=.72}
        }
      }
      if(m==='sum'&&o&&a.tap){
        o.on=!o.on;
        const sum=this.items.reduce((v,o)=>v+(o.on?o.n:0),0);
        this.cue='Sum '+sum+' / '+this.total;this.sound();
        if(sum===this.total)this.win();
      }
      if(m==='order'){
        this.delay=this.score?this.delay:0;
        if(this.score&&this.delay===0)return this.fail('The fuse went out.');
        if((a.tap||a.down)&&o&&o.n===this.score+1){
          this.score++;this.delay=2.7-.25*k;o.hit=true;this.sound('coin');
          if(this.score===this.items.length)this.win();
        }
        this.cue='Next: '+(this.score+1)+(this.score?'  ·  '+this.delay.toFixed(1)+' s':'');
      }
    }
    if(m==='wire'&&a.tap&&a.x>2.95&&!this.delay){
      const n=Math.round((3-a.y)/2);
      if(n>=0&&n<4){
        if(this.wires[this.hot]===n){
          this.point();this.wires=mixed([0,1,2,3]);this.hot=(this.hot+1)%4;this.delay=.32;
        }else this.f.hurt();
      }
    }
    if(m==='magnet'||m==='spot'||m==='dock'){
      const tx=a.down?a.x:this.x+dx,ty=a.down?a.y:this.y+dy;
      if(m==='magnet'){
        this.vx+=(clamp(tx-this.x,-1,1)*20-this.vx*2.3)*dt;
        this.vy+=(clamp(ty-this.y,-1,1)*20-this.vy*2.3)*dt;
        this.x=clamp(this.x+dt*this.vx,-4.8,4.8);this.y=clamp(this.y+dt*this.vy,-4,4);
        for(const o of this.items){
          if(!o.hit&&around(o,this)<.89){o.hit=true;this.point()}
        }
        if(Math.hypot(this.x,this.y)<1.22&&t>1.45)this.f.hurt();
      }else{
        this.x=clamp(steer(this.x,tx,8*dt),-4.9,4.9);
        this.y=clamp(steer(this.y,ty,8*dt),-4,4);
        this.dest=m==='spot'?{x:3.48*Math.sin(t*(.81+.1*k)),y:2.9*Math.sin(t*1.3)}:
          {x:3.76*Math.sin(.75*t),y:2.9*Math.cos(.53*t)};
        const aligned=around(this,this.dest)<(m==='spot'?1.65:.9);
        this.inside=aligned?this.inside+dt:Math.max(0,this.inside-dt*.76);
        const goal=m==='spot'?7+k:2.45;
        this.cue=Math.floor(100*this.inside/goal)+'%';
        if(this.inside>=goal)this.win();
      }
    }
    if(m==='echo'){
      const i=Math.floor(t/.69);
      if(i<this.sequence.length){
        const lit=t% .69<.49?this.sequence[i]:-1;
        if(this.lit!==lit&&lit>=0)this.sound('note'+lit);
        this.lit=lit;
      }else{
        this.cue='Your turn  '+this.score+' / '+this.sequence.length;
        if(!this.delay)this.lit=-1;
        if(a.tap&&Math.abs(a.y)<1.6&&Math.abs(a.x)<4.8){
          const pad=Math.floor((a.x+4.8)/2.4);
          if(pad!==this.sequence[this.score])return this.fail('Wrong note.');
          this.lit=pad;this.sound('note'+pad);this.delay=.23;
          if(++this.score>=this.sequence.length)this.win();
        }
      }
    }
    if(m==='rail'){
      if(a.tap)this.track=a.x< -1.45?-1:a.x>1.45?1:0;
      this.y-=dt*(2.1+k*.61);
      if(this.y<.31&&this.branch===undefined)this.branch=this.track;
      if(this.y< -3){
        if(this.branch+1===this.station)this.point();else this.f.hurt();
        this.y=3.9;this.branch=undefined;
        this.station=(this.station+1+Math.round(Math.random()))%3;
      }
    }
    if(m==='fuel'){
      if(a.tap&&Math.abs(a.x)<4.5){
        const i=Math.floor((a.x+4.5)/3);
        if(this.selected===undefined){
          if(this.tanks[i])this.selected=i;
        }else{
          if(i!==this.selected&&this.tanks[i]<8){
            this.tanks[this.selected]--;this.tanks[i]++;this.sound();
          }
          this.selected=undefined;
        }
        if(this.tanks.every(n=>n===4))this.win();
      }
      this.cue=this.selected===undefined?'Choose a tank':'Transfer one bar';
    }
    if(m==='balance'){
      const axis=a.down?Math.sign(a.x):dx;
      this.v+=(Math.sin(2.3*t)*2.7+this.angle*2.4+axis*5.4-this.v*2.9)*dt;
      this.angle=clamp(this.angle+dt*this.v,-1.2,1.2);
      this.inside=Math.max(0,this.inside+dt*(Math.abs(this.angle)<.28?1:-.25));
      this.cue=Math.floor(100*this.inside/5)+'%';
      if(this.inside>=5)this.win();
    }
    if(m==='countdown'){
      this.cue=t<3?'Launch in '+Math.ceil(5-t):'Signal lost';
      if(a.tap&&t>.35){
        if(Math.abs(t-5)<.55)this.win();
        else this.fail(t<5?'Early launch. Count five seconds.':'Late launch. Count five seconds.');
      }else if(t>5.55)this.fail('Missed launch. Count five seconds.');
    }
    if(m==='debris'){
      this.x=horizontal();
      for(const o of this.items){
        o.y-=dt*5;
        if(!o.hit&&Math.hypot(o.x-this.x,o.y+2.95)<1.1){
          o.hit=true;this.f.hurt();
        }
      }
      this.cue=Math.ceil(Math.max(0,this.items.at(-1).y+4)/5)+' s';
      if(this.items.at(-1).y< -4)this.win();
    }
    if(m==='shutter'){
      const lit=t>=this.flash;
      if(lit&&!this.lightning)this.sound('bolt');
      if(a.tap&&this.ready&&t>.4){
        if(lit)this.point();else this.f.hurt();
        this.flash=t+1+Math.random()*2.5;
      }else if(t-this.flash>.63-k*.16){
        this.f.hurt();this.flash=t+1+Math.random()*2.5;
      }
      this.ready=true;this.lightning=t>=this.flash;
    }
    if(this.need)this.cue=this.score+' / '+this.need;
  }
}
