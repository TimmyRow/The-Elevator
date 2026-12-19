import R from '@dimforge/rapier3d-compat';
import {Ride} from './rides.js';
import {Trial} from './trials.js';
import {floors} from './floors.js';

export const upgrades=[
  {name:'Overcharge',desc:'+1 damage',cost:8,key:'power',max:4},
  {name:'Heart cell',desc:'+1 heart and capacity',cost:32,key:'hearts',max:4},
  {name:'Long jump',desc:'+10% jump height',cost:7,key:'boots',max:2}
];
export const clamp=(v,a,b)=>Math.min(b,Math.max(v,a));
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const phaseAngle=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const angle=(p,b)=>Math.atan2(b.x-p.x,p.z-b.z);
const points=(sections,coins)=>100*sections+10*coins;
export function run(bestScore=0){
  return {index:0,part:0,score:0,bestScore,power:0,hearts:3,hp:3,healthVersion:2,boots:0,coins:0,time:0,split:0,shop:false};
}
export const price=(s,u)=>u.cost+5*(s[u.key]-(u.key==='hearts'?3:0));
export function restore(json,firstFloor=0){
  try{
    const s=JSON.parse(json);
    if(!s||!Number.isInteger(s.index)||!Number.isInteger(s.part)||!floors[s.index]?.parts[s.part])return run();
    if(!Number.isInteger(s.coins)||s.coins<0||!Number.isFinite(s.time)||s.time<0||s.hearts<3)return run();
    // Map old four-to-eight-heart campaigns to the new base and single upgrade.
    if(!s.healthVersion&&Number.isInteger(s.hearts)&&s.hearts<=8){
      s.hearts=s.hearts>4?4:3;
      s.healthVersion=2;
    }
    if(upgrades.some(u=>!Number.isInteger(s[u.key])||s[u.key]<0||s[u.key]>u.max))return run();
    // A pre-record save mid-floor has no trustworthy first split.
    const split=Number.isFinite(s.split)&&s.split>=0&&s.split<=s.time?s.split:(s.part||s.shop?null:0);
    // Older saves recorded only the maximum number of hearts.
    const hp=Number.isInteger(s.hp)?clamp(s.hp,1,s.hearts):s.hearts;
    const shop=!!s.shop&&s.index<floors.length-1;
    // Old saves know completed sections and unspent coins, not lifetime spending.
    const cleared=floors.slice(firstFloor,s.index).reduce((sum,f)=>sum+f.parts.length,0);
    const score=Number.isSafeInteger(s.score)&&s.score>=0?s.score:points(cleared+s.part+Number(shop),s.coins);
    const bestScore=Number.isSafeInteger(s.bestScore)?Math.max(score,s.bestScore):score;
    return {...s,hp,split,shop,score,bestScore};
  }catch{return run()}
}
export function buy(s,i){
  const u=upgrades[i];
  if(!u||s[u.key]>=u.max||s.coins<price(s,u))return false;
  s.coins-=price(s,u);s[u.key]++;
  if(u.key==='hearts')s.hp++;
  return true;
}
export class Floor{
  constructor(s,emit=()=>{},touch=false){
    this.s=s;this.emit=emit;this.touch=touch;
    this.info=floors[s.index];this.spec=this.info.parts[s.part];
    const spec=this.spec;
    this.kind=spec.kind;this.length=spec.path?spec.path.length*3:spec.length||30;
    this.checkpoint=s.part+1<this.info.parts.length;
    this.limit=spec.limit?(touch?spec.limit*1.21:spec.limit):0;
    this.waveIn=2.7;this.stormIn=1.3;this.buffer=0;

    this.p={x:0,y:0,z:3.65,yaw:0,pitch:spec.count||spec.boss?-.04:-.18,hp:s.hp,ground:.1,cool:0,kick:0,immune:0,step:0};
    this.state='playing';this.time=0;this.clock=0;this.active=false;this.earn=0;
    this.tiles=[];this.gems=[];this.enemies=[];this.beams=[];this.shots=[];this.walls=[];this.waves=[];
    if(spec.game){
      this.ride=new Ride(this);
      return;
    }
    this.world=new R.World({x:0,y:spec.float?-15:-24,z:0});
    const L=this.length;
    for(const z of [3,-L-3]){
      this.block(0,-.32,z,6,.64,6);
      for(const k of [-1,1])this.block(k*3.13,2,z,.26,6,6);
    }
    this.block(0,2,6.1,6,6,.2);this.block(0,2,-L-6.1,6,6,.2);
    if(spec.path){
      spec.path.forEach((x,i)=>{
        if(x===null)return;
        const z=-1.5-i*3;
        const collider=this.block(x,-.26,z,3.6,.52,3);
        this.tiles.push({x,z,collider,age:0});
        if(i%2===1)this.gem(x,z);
      });
    }else{
      this.block(0,-.3,-L/2,11,.6,L);
      for(const k of [-1,1]){
        this.block(5.67*k,1,-L/2,.34,6,L);
        for(const z of [0,-L])this.block(k*4.15,2,z,2.7,5,.25);
      }
      if(spec.route)spec.route.forEach((x,i)=>this.gem(x,-3-i*(L-6)/(spec.route.length-1)));
      else if(spec.walls)spec.walls.forEach((base,i)=>{
        const z=-(i+1)*L/(spec.walls.length+1);
        this.walls.push({base,x:base,z,width:spec.width||3.55});
        this.gem(base,z-1.45);
      });
      else if(spec.setting==='foundry'){
        for(const z of spec.beams)this.gem(0,-z,2.23);
        this.gem(0,-L+1);
      }else if(spec.setting!=='dock'&&(!spec.mode||['signal','roll','spin'].includes(spec.mode))){
        for(let i=0;i<5;i++)this.gem(0,-3-i*(L-6)/4);
      }
      if(spec.count)for(let i=0;i<spec.count;i++)this.enemy((i%2?1:-1)*2,-5-i*(L-10)/(spec.count-1),4+Math.floor(s.index/3));
      if(spec.boss){
        this.enemy(0,-20,spec.hp,true);
        for(let i=0;i<(spec.escorts||0);i++)this.enemy(i%2?2:-2,-9-i*3,6+Math.floor(s.index/3));
      }
    }
    for(const depth of spec.beams||[])this.beams.push({base:-depth,z:-depth});
    this.trial=spec.mode?new Trial(this):null;
    this.armed=!!this.enemies.length||spec.mode==='range';
    this.gate=this.block(0,2,-L,6,6,.16);
    this.body=this.world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(0,.35,this.p.z).lockRotations().setCcdEnabled(true));
    this.world.createCollider(R.ColliderDesc.ball(.35).setFriction(0),this.body);
    this.world.step();
    this.checkGate();
  }
  block(x,y,z,w,h,d){
    return this.world.createCollider(R.ColliderDesc.cuboid(w/2,h/2,d/2).setTranslation(x,y,z).setFriction(0));
  }
  gem(x,z,y=1.05){this.gems.push({x,z,y,taken:false})}
  enemy(x,z,hp,boss=false){
    this.enemies.push({x,z,y:boss?2.65:1.65,base:x,hp,max:hp,boss,cool:2+this.enemies.length*.43,flash:0});
  }
  get remaining(){
    if(this.spec.route)return this.gems.filter(g=>!g.taken);
    return this.enemies.filter(e=>e.hp);
  }
  get target(){
    const p=this.p;
    if(this.trial?.target)return this.trial.target;
    if(this.spec.walls){
      const gap=this.walls.find(w=>w.z<p.z);
      if(gap)return gap;
    }
    return this.remaining.sort((a,b)=>dist(p,a)-dist(p,b))[0]??{x:0,z:-this.length-2};
  }
  checkGate(){
    if(!this.gate||this.trial?.locked||this.remaining.length||this.time<this.spec.duration)return;
    this.world.removeCollider(this.gate,true);this.gate=null;
    if(this.time)this.emit('unlock');
  }
  fire(){
    const p=this.p;
    if(!this.armed||p.cool>0||this.state!=='playing')return;
    this.active=true;
    p.kick=1;p.cool=.185;
    if(this.trial)return this.trial.fire();
    const hits=[];
    for(const e of this.enemies){
      if(!e.hp)continue;
      const d=dist(e,p),dx=Math.abs(phaseAngle(angle(p,e)-p.yaw))*d;
      const dy=Math.abs(e.y-(1.72+p.y+Math.tan(p.pitch)*d));
      const assist=this.touch?.134:.066;
      if(dx<(e.boss?2.3:.91)+assist*d&&dy<(e.boss?2.45:1.13)+(.06+assist)*d)hits.push(e);
    }
    const e=hits.sort((a,b)=>dist(p,a)-dist(p,b))[0];
    this.emit('fire',e);
    if(!e)return;
    e.hp=Math.max(0,e.hp-1-this.s.power);e.flash=.14;
    this.emit(e.hp?'hit':'pop',e);
    if(!e.hp){
      this.earn++;
      if(this.spec.setting==='dock'){this.earn++;this.emit('coin',e)}
      this.shots=this.shots.filter(a=>a.owner!==e);
      this.checkGate();
    }
  }
  hurt(cooldown=.85){
    const p=this.p;
    if(p.immune>0||this.state!=='playing')return;
    p.hp--;p.immune=cooldown;this.emit('hurt');
    if(!p.hp)this.finish('lost');
  }
  finish(state){
    if(this.state!=='playing')return;
    if(state==='clear'){
      this.s.score+=points(1,this.earn);
      this.s.bestScore=Math.max(this.s.score,this.s.bestScore);
      this.s.hp=this.p.hp;
      if(this.s.split!=null)this.s.split+=this.time;
      this.s.coins+=this.earn;this.s.time+=this.time;this.earn=0;
      if(this.checkpoint){this.s.part++;state='checkpoint'}
      else if(this.s.index===floors.length-1)state='won';
      else this.s.shop=true;
    }
    this.state=state;
    this.emit(state);
  }
  hazards(dt){
    const {spec,p,time}=this;
    for(const [i,b] of this.beams.entries()){
      if(spec.motion)b.z=b.base+Math.sin(time*1.65+i)*spec.motion;
      if(Math.abs(p.z-b.z)<.32&&p.y<.61)this.hurt(.66);
    }
    for(const [i,w] of this.walls.entries()){
      if(spec.swing)w.x=w.base+Math.sin(time*1.46+i)*spec.swing;
      if(Math.abs(p.z-w.z)<.35&&Math.abs(p.x-w.x)>w.width*.5-.14)this.hurt(.84);
    }
    if(!this.gate)return;
    if(spec.duration){
      this.checkGate();
      if(!this.gate){this.shots=[];this.waves=[];return}
    }
    if(spec.waves&&(this.waveIn-=dt)<=0){
      this.waves.push({z:-this.length});
      this.waveIn=spec.rapid?2.7:3.7;
      this.emit('bolt');
    }
    for(const w of this.waves){
      w.z+=dt*7;
      if(Math.abs(w.z-p.z)<.38&&p.y<.68)this.hurt();
    }
    this.waves=this.waves.filter(w=>w.z<6);
    if((spec.storm||spec.duration)&&(this.stormIn-=dt)<=0){
      const n=spec.rapid?2:1;
      for(let i=-n;i<=n;i++){
        this.shots.push({x:p.x+i*2.1,z:p.z-12,dx:0,dz:1,life:2});
      }
      this.stormIn=spec.rapid?.93:1.25;
      this.emit('bolt');
    }
  }
  tick(dt,input){
    if(this.state!=='playing')return;
    this.clock+=dt;
    if(this.ride){
      this.p.immune=Math.max(0,this.p.immune-dt);
      if(input.tap||input.down||input.hold||input.direction||input.axisX||input.axisY)this.active=true;
      if(this.active)this.time+=dt;
      this.ride.tick(dt,input);
      return;
    }
    const p=this.p;
    if(input.x||input.z||input.jump||input.fire)this.active=true;
    if(!this.active)return;
    this.time+=dt;
    if(this.limit&&this.time>this.limit){this.finish('lost');return}
    p.cool=Math.max(0,p.cool-dt);p.kick=Math.max(0,p.kick-dt*6);p.immune=Math.max(0,p.immune-dt);
    if(input.fire)this.fire();
    const length=Math.hypot(input.x,input.z),speed=6.6/Math.max(1,length);
    const sin=Math.sin(p.yaw),cos=Math.cos(p.yaw);
    this.buffer=input.jump?.17:Math.max(0,this.buffer-dt);
    const jumping=this.buffer>0&&p.ground>0;
    if(jumping)this.buffer=0;
    if(jumping){p.ground=0;this.emit('jump')}
    const vel=this.body.linvel(),grip=this.spec.ice?1-Math.exp(-dt*5.3):1;
    this.body.setLinvel({
      x:vel.x+((input.x*cos+input.z*sin)*speed+(this.trial?.wind||0)-vel.x)*grip,
      y:jumping?8.6*Math.sqrt(1+this.s.boots*.1):vel.y,
      z:vel.z+((input.x*sin-input.z*cos)*speed-vel.z)*grip
    },true);
    this.world.timestep=dt;this.world.step();
    const pos=this.body.translation();
    p.x=pos.x;p.y=pos.y-.35;p.z=pos.z;
    if(Math.abs(p.y)<.04&&Math.abs(this.body.linvel().y)<.1)p.ground=.105;
    else p.ground=Math.max(0,p.ground-dt);
    if(p.ground)p.step+=dt*length*10;
    if(p.y< -2.6){
      if(this.spec.path){
        const tile=this.tiles.find(t=>Math.abs(p.z-t.z)<1.5);
        this.reason=tile&&!tile.collider?'The boards collapsed. Keep moving.':
          !tile?'Missed the jump.':'Off the bridge. Follow the arrows around the bends.';
      }
      this.finish('lost');return;
    }
    for(const t of this.tiles){
      if(!t.age&&p.ground&&Math.abs(p.x-t.x)<1.87&&Math.abs(p.z-t.z)<1.5)t.age=dt;
      if(!t.age)continue;
      t.age+=dt;
      if(t.collider&&t.age>(this.spec.decay||1.17)){
        this.world.removeCollider(t.collider,true);t.collider=null;this.emit('drop');
      }
    }
    for(const g of this.gems){
      if(!g.taken&&dist(g,p)<(this.touch?1.48:1.22)&&p.y>(g.y>2?.61:-.5)){
        g.taken=true;this.earn++;this.emit('coin',g);this.checkGate();
      }
    }
    this.trial?.tick(dt,input);
    if(this.state!=='playing')return;
    this.hazards(dt);
    if(this.state!=='playing')return;
    for(const [i,e] of this.enemies.entries()){
      if(!e.hp)continue;
      e.flash=Math.max(0,e.flash-dt);
      e.x=e.base+Math.sin(this.time*(e.boss?.82:this.spec.fast?2.21:1.34)+i)*(e.boss?3.1:1.55);
      e.y=(e.boss?2.65:1.65)+Math.sin(this.time*2+i)*.3;
      if(dist(e,p)>24)continue;
      e.cool-=dt;
      if(e.cool>0)continue;
      e.cool=e.boss?(e.hp<e.max/2?.86:1.24):this.spec.fast?2.51:3.6;
      const spread=e.boss?this.spec.spread:0;
      for(let j=-spread;j<=spread;j++){
        const a=angle(e,p)+j*.14;
        this.shots.push({x:e.x,z:e.z,dx:Math.sin(a),dz:-Math.cos(a),owner:e,life:4});
      }
      this.emit('bolt');
    }
    this.shots=this.shots.filter(b=>{
      b.x+=b.dx*dt*9;b.z+=b.dz*dt*9;b.life-=dt;
      if(p.y<1.03&&dist(b,p)<.62){this.hurt();return false}
      return b.life>0&&Math.abs(b.x)<6;
    });
    if(!this.gate&&p.z< -this.length-1.45)this.finish('clear');
  }
  dispose(){this.world?.free()}
}
