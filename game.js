import R from '@dimforge/rapier3d-compat';

export const rooms={
  cloud:{name:'Skybreak',goal:'Cross the collapsing bridge'},
  laser:{name:'Hot Wire',goal:'Jump the laser beams'},
  hunt:{name:'Crystal Vault',goal:'Collect the crystals'},
  swarm:{name:'Drone Dock',goal:'Shoot the drones'},
  boss:{name:'The Warden',goal:'Destroy the Warden'}
};
export const upgrades=[
  {name:'Overcharge',desc:'+1 damage',cost:5,key:'power'},
  {name:'Heart cell',desc:'+1 max heart',cost:4,key:'hearts'},
  {name:'Long jump',desc:'+10% jump height',cost:3,key:'boots'}
];
export const clamp=(v,a,b)=>Math.min(b,Math.max(v,a));
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const phaseAngle=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const angle=(p,b)=>Math.atan2(b.x-p.x,p.z-b.z);
export function run(){
  const middle=['hunt','swarm','laser'];
  for(let i=2;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [middle[i],middle[j]]=[middle[j],middle[i]];
  }
  return {order:['cloud',...middle,'boss'],index:0,power:0,hearts:4,boots:0,coins:0,time:0};
}
export function buy(s,i){
  const item=upgrades[i];
  if(!item||s.coins<item.cost)return false;
  s.coins-=item.cost;s[item.key]++;return true;
}
export class Floor{
  constructor(s,emit=()=>{}){
    this.s=s;this.emit=emit;this.kind=s.order[s.index];this.info=rooms[this.kind];
    this.world=new R.World({x:0,y:-24,z:0});
    this.p={x:0,y:0,z:3.65,yaw:0,pitch:-.18,hp:s.hearts,ground:.1,cool:0,kick:0,immune:0,step:0};
    this.state='playing';this.time=0;this.clock=0;this.active=false;this.earn=0;
    this.tiles=[];this.gems=[];this.enemies=[];this.beams=[];this.shots=[];
    this.block(0,-.32,3,6,.64,6);this.block(0,-.32,-33,6,.64,6);
    for(const z of [3,-33]){
      for(const k of [-1,1])this.block(k*3.13,2,z,.26,6,6);
    }
    this.block(0,2,6.1,6,6,.2);this.block(0,2,-36.1,6,6,.2);
    if(this.kind==='cloud'){
      for(let i=0;i<10;i++){
        const x=[0,0,-1.4,-2.5,-1.1,.4,1.9,2.4,1.1,0][i],z=-1.5-i*3;
        const collider=this.block(x,-.26,z,3.6,.52,3);
        this.tiles.push({x,z,collider,age:0});
        if(i%2===1)this.gem(x,z);
      }
    }else{
      this.block(0,-.3,-15,11,.6,30);
      for(const k of [-1,1])this.block(5.67*k,1,-15,.34,6,30);
      if(this.kind==='hunt'){
        for(const [x,z] of [[-3,-3],[3,-7],[-3,-12],[3,-16],[-3,-21],[3,-25],[0,-28]])this.gem(x,z);
      }else for(let i=0;i<5;i++)this.gem(0,-3-6*i);
      if(this.kind==='laser')for(let i=0;i<5;i++)this.beams.push({z:-5-i*5});
      if(this.kind==='swarm')for(let i=0;i<5;i++)this.enemy((i%2?1:-1)*2,-5-i*5,4);
      if(this.kind==='boss')this.enemy(0,-23,58,true);
    }
    this.gate=this.block(0,2,-30,6,6,.16);
    this.body=this.world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(0,.35,this.p.z).lockRotations().setCcdEnabled(true));
    this.world.createCollider(R.ColliderDesc.ball(.35).setFriction(0),this.body);
    this.world.step();
    this.checkGate();
  }
  block(x,y,z,w,h,d){
    return this.world.createCollider(R.ColliderDesc.cuboid(w/2,h/2,d/2).setTranslation(x,y,z).setFriction(0));
  }
  gem(x,z){this.gems.push({x,z,taken:false})}
  enemy(x,z,hp,boss=false){
    this.enemies.push({x,z,y:boss?2.65:1.65,base:x,hp,max:hp,boss,cool:2+this.enemies.length*.43,flash:0});
  }
  get remaining(){
    if(this.kind==='hunt')return this.gems.filter(g=>!g.taken);
    return this.enemies.filter(e=>e.hp);
  }
  get target(){
    return this.remaining.sort((a,b)=>dist(this.p,a)-dist(this.p,b))[0]??{x:0,z:-32};
  }
  checkGate(){
    if(!this.gate||this.remaining.length)return;
    this.world.removeCollider(this.gate,true);this.gate=null;
    if(this.time)this.emit('unlock');
  }
  fire(){
    const p=this.p;
    if(p.cool>0||this.state!=='playing')return;
    this.active=true;
    p.kick=1;p.cool=.185;
    const hits=[];
    for(const e of this.enemies){
      if(!e.hp)continue;
      const d=dist(e,p),dx=Math.abs(phaseAngle(angle(p,e)-p.yaw))*d;
      const dy=Math.abs(e.y-(1.72+p.y+Math.tan(p.pitch)*d));
      if(dx<(e.boss?2.3:.91)+.066*d&&dy<(e.boss?2.45:1.13)+.12*d)hits.push(e);
    }
    const e=hits.sort((a,b)=>dist(p,a)-dist(p,b))[0];
    this.emit('fire',e);
    if(!e)return;
    e.hp=Math.max(0,e.hp-1-this.s.power);e.flash=.14;
    this.emit(e.hp?'hit':'pop',e);
    if(!e.hp){
      this.earn++;this.shots=this.shots.filter(a=>a.owner!==e);
      this.checkGate();
    }
  }
  hurt(cooldown=1.2){
    const p=this.p;
    if(p.immune>0)return;
    p.hp--;p.immune=cooldown;this.emit('hurt');
    if(!p.hp)this.finish('lost');
  }
  finish(state){
    if(this.state!=='playing')return;
    this.state=state;
    if(state==='clear'){
      this.s.coins+=this.earn;this.s.time+=this.time;
      if(this.s.index===this.s.order.length-1)this.state='won';
    }
    this.emit(this.state);
  }
  tick(dt,input){
    if(this.state!=='playing')return;
    this.clock+=dt;
    const p=this.p;
    if(input.x||input.z||input.jump||input.fire)this.active=true;
    if(!this.active)return;
    this.time+=dt;
    p.cool=Math.max(0,p.cool-dt);p.kick=Math.max(0,p.kick-dt*6);p.immune=Math.max(0,p.immune-dt);
    if(input.fire)this.fire();
    const length=Math.hypot(input.x,input.z),speed=6.6/Math.max(1,length);
    const sin=Math.sin(p.yaw),cos=Math.cos(p.yaw);
    const jumping=input.jump&&p.ground>0;
    if(jumping){p.ground=0;this.emit('jump')}
    this.body.setLinvel({x:(input.x*cos+input.z*sin)*speed,y:jumping?8.6*Math.sqrt(1+this.s.boots*.1):this.body.linvel().y,z:(input.x*sin-input.z*cos)*speed},true);
    this.world.timestep=dt;this.world.step();
    const pos=this.body.translation();
    p.x=pos.x;p.y=pos.y-.35;p.z=pos.z;
    if(Math.abs(p.y)<.04&&Math.abs(this.body.linvel().y)<.1)p.ground=.105;
    else p.ground=Math.max(0,p.ground-dt);
    if(p.ground)p.step+=dt*length*10;
    if(p.y< -2.6){this.finish('lost');return}
    for(const t of this.tiles){
      if(!t.age&&p.ground&&Math.abs(p.x-t.x)<1.87&&Math.abs(p.z-t.z)<1.5)t.age=dt;
      if(!t.age)continue;
      t.age+=dt;
      if(t.collider&&t.age>1.17){
        this.world.removeCollider(t.collider,true);t.collider=null;this.emit('drop');
      }
    }
    for(const g of this.gems){
      if(!g.taken&&dist(g,p)<1.22&&p.y>-.5){
        g.taken=true;this.earn++;this.emit('coin');this.checkGate();
      }
    }
    for(const b of this.beams)if(Math.abs(p.z-b.z)<.32&&p.y<.61)this.hurt(.66);
    for(const [i,e] of this.enemies.entries()){
      if(!e.hp)continue;
      e.flash=Math.max(0,e.flash-dt);
      e.x=e.base+Math.sin(this.time*(e.boss?.82:1.34)+i)*(e.boss?3.1:1.55);
      e.y=(e.boss?2.65:1.65)+Math.sin(this.time*2+i)*.3;
      if(dist(e,p)>24)continue;
      e.cool-=dt;
      if(e.cool>0)continue;
      e.cool=e.boss?(e.hp<e.max/2?.86:1.24):3.6;
      const spread=e.boss?2:0;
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
    if(!this.gate&&p.z< -31.45)this.finish('clear');
  }
  dispose(){this.world.free()}
}
