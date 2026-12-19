import {playRide} from './rides.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import R from '@dimforge/rapier3d-compat';
import {Floor,run,angle,dist,buy,restore} from '../game.js';
import {floors} from '../floors.js';
await R.init();
const tick=(f,inp={})=>f.tick(1/60,{x:0,z:0,...inp});

function playTrial(f,jump){
  const t=f.trial,p=f.p;
  if(t.done)return false;
  if(t.arena){
    const aim={x:0,z:-5};
    if(t.mode==='colors'&&t.started)aim.x=t.safe*3.55;
    if(t.mode==='rain'&&t.started)aim.x=t.impact.x>0?-3:3;
    p.yaw=angle(p,aim);
    tick(f,{z:dist(p,aim)>.19?1:0,jump});
    return true;
  }
  if(t.mode==='range'){
    const o=t.points.find(o=>!o.hit&&t.valid(o));
    p.yaw=angle(p,o);p.pitch=Math.atan2(o.y-p.y-1.72,dist(p,o));
    tick(f,{fire:true});
    return true;
  }
  if(t.mode==='signal'&&t.phase!=='go'){
    // Finish crossing a laser during amber instead of waiting on the beam.
    const crossing=t.phase==='wait'&&f.beams.some(b=>Math.abs(p.z-b.z)<.5);
    tick(f,{z:crossing?1:0});return true;
  }
  if(['doors','memory','hoops','charge'].includes(t.mode)){
    const aim=t.next;
    if(t.mode==='charge'){
      jump=f.beams.some(b=>(p.z-b.z)*(aim.z-b.z)<0&&Math.abs(p.z-b.z)<2.15);
    }
    if(aim.high&&p.z-aim.z<2.55)jump=true;
    p.yaw=angle(p,aim);
    tick(f,{z:1,jump});
    return true;
  }
  if(t.mode==='roll'){
    const next=t.points.find(o=>o.z<p.z);
    if(!next)return false;
    const d=p.z-next.z;
    const side=Math.sin((f.time+d/6.6)*(f.spec.fast?2.39:1.76)+next.base+t.points.indexOf(next))>0?-1:1;
    tick(f,{x:Math.max(-1,Math.min(1,side*2.2-p.x)),z:1,jump});
    return true;
  }
  if(t.mode==='spin'){
    // Approach off-center and jump about one jump-apex ahead of the sweep.
    const lane=1.5,lead=.36;
    jump=t.points.some((o,i)=>{
      const rotation=o.rotation+(i%2?1:-1)*(f.spec.fast?2.2:1.38)*lead;
      const dz=p.z-o.z-6.6*lead;
      return Math.abs(dz)<5.82&&Math.abs(p.x*Math.sin(rotation)+dz*Math.cos(rotation))<.53;
    });
    tick(f,{x:Math.max(-1,Math.min(1,lane-p.x)),z:1,jump});
    return true;
  }
  return false;
}

// Drive normal controls at 60 Hz. No teleporting, damage overrides or timer resets.
function play(f){
  if(f.ride)return playRide(f);
  let tile=0;
  const p=f.p;
  for(let j=0;j<60*90&&f.state==='playing';j++){
    let jump=f.shots.some(b=>dist(p,b)<3.35&&(b.z-p.z)*b.dz<0)
      ||f.waves.some(w=>p.z>w.z&&p.z-w.z<2.68)
      ||f.beams.some(b=>p.z-b.z>1.6&&p.z-b.z<2.36);
    if(f.trial&&playTrial(f,jump))continue;
    if(f.gate&&f.enemies.length){
      const e=f.target,d=dist(e,p);
      p.yaw=angle(p,e);p.pitch=Math.atan2(e.y-p.y-1.72,d);
      tick(f,{fire:true,jump,z:d>13?1:0});
    }else if(f.gate&&f.spec.duration){
      tick(f,{jump,x:Math.sin(j/39)*.37});
    }else{
      if(f.tiles[tile]&&dist(f.tiles[tile],p)<.48)tile++;
      const dest=f.tiles[tile]||f.target;
      if(f.tiles[tile]&&f.tiles[tile-1]?.z-dest.z>4&&p.z-dest.z<5.38)jump=true;
      p.yaw=angle(p,dest);
      tick(f,{z:1,jump});
    }
  }
}
test('50 different floors',()=>{
  assert.equal(floors.length,50);assert.equal(new Set(floors.map(f=>f.name)).size,50);
});
for(const [index,info] of floors.entries()){
  if(index===24)continue; // Warden is covered by the fully equipped run below.
  test('Floor '+(index+1)+' '+info.name,()=>{
    let s={...run(),index};
    for(let j=0;j<info.parts.length;j++){
      const f=new Floor(s);
      play(f);
      assert.equal(f.state,f.checkpoint?'checkpoint':index===floors.length-1?'won':'clear',
        'section '+(j+1)+' '+f.kind+' at '+f.p.x+', '+f.p.z+' hp '+f.p.hp+' time '+f.time+' remaining '+f.remaining.map(e=>e.hp));
      const restored=restore(JSON.stringify(s));
      assert.deepEqual(restored,s);
      s=restored;
      if(f.checkpoint)assert.equal(s.part,j+1);
      f.dispose();
    }
  });
}
test('continuous campaign through the Warden with earned upgrades and checkpoint restores',()=>{
  let s=run();
  let sections=0;
  for(const [index,info] of floors.entries()){
    assert.equal(s.index,index);
    for(let j=0;j<info.parts.length;j++){
      const f=new Floor(s,()=>{},true);
      play(f);
      sections++;
      assert.equal(f.state,f.checkpoint?'checkpoint':index===floors.length-1?'won':'clear',
        info.name+' '+j+' time '+f.time+' hp '+f.p.hp+' z '+f.p.z+' remaining '+f.remaining.map(e=>e.hp));
      f.dispose();
      s=restore(JSON.stringify(s));
      if(s.shop){
        for(const item of [0,1,2])buy(s,item);
        s.index++;s.part=0;s.shop=false;
      }
    }
  }
  console.log(sections+' sections, '+Math.round(s.time)+' play seconds');
});
test('bridges fall and unjumped lasers cost health; retries do not farm coins',()=>{
  for(const index of [0,2]){
    const s={...run(),index};
    const f=new Floor(s);
    for(let j=0;j<600;j++)tick(f,{z:index===2||j<74?1:0});
    assert.equal(f.state,'lost');assert.equal(s.coins,0);f.dispose();
  }
});
test('shop upgrades apply once and have limits',()=>{
  const s=run();assert.equal(buy(s,0),false);s.coins=31;assert.equal(buy(s,1),false);s.coins=32;assert.ok(buy(s,1));
  const f=new Floor(s);assert.equal(f.p.hp,4);assert.equal(s.coins,0);f.dispose();
  s.coins=200;assert.equal(buy(s,1),false);for(let i=0;i<10;i++)buy(s,0);assert.equal(s.power,4);
});
test('checkpoint survives timeout, retry and reload; invalid saves ignored',()=>{
  const s={...run(),index:26,part:1,coins:3};
  const f=new Floor(s);
  tick(f,{z:1});
  for(let i=0;i<1600;i++)tick(f);
  assert.equal(f.state,'lost');f.dispose();
  const retry=new Floor(restore(JSON.stringify(s)));
  assert.equal(retry.s.part,1);assert.equal(retry.s.coins,3);assert.equal(retry.time,0);retry.dispose();
  assert.deepEqual(restore('invalid'),run());
});

test('moving through a red light ends the attempt',()=>{
  const f=new Floor({...run(),index:25});
  for(let j=0;j<300&&f.state==='playing';j++)tick(f,{z:1});
  assert.equal(f.state,'lost');assert.match(f.reason,/red/);f.dispose();
});
test('wrong door cannot be bypassed with a jump',()=>{
  const f=new Floor({...run(),index:26});
  for(let j=0;j<300&&f.state==='playing';j++)tick(f,{z:1,jump:true});
  assert.equal(f.state,'lost');assert.match(f.reason,/doorway/);f.dispose();
});
test('timed rides wait for input and save only on success',()=>{
  const s={...run(),index:48},f=new Floor(s);
  for(let i=0;i<900;i++)tick(f);
  assert.equal(f.ride.time,0);assert.equal(f.p.hp,3);
  for(let i=0;i<900;i++)tick(f,{tap:i===0});
  assert.equal(f.state,'lost');assert.equal(s.part,0);assert.equal(s.coins,0);
  f.dispose();
});
test('the alternate chapter is beatable on touch with no shop upgrades',()=>{
  for(let index=25;index<floors.length;index++){
    const s={...run(),index};
    for(let j=0;j<floors[index].parts.length;j++){
      const f=new Floor(s,()=>{},true);play(f);
      assert.ok(['won','clear','checkpoint'].includes(f.state),f.info.name+' '+f.state+' '+f.reason);
      f.dispose();
    }
  }
});

test('floor times retain completed sections across reload and exclude unsuccessful attempts',()=>{
  const s={...run(),index:15};
  const a=new Floor(s);
  play(a);
  assert.ok(s.split>0);
  const resumed=restore(JSON.stringify(s));
  const b=new Floor(resumed);
  play(b);
  assert.equal(resumed.split,a.time+b.time);
  assert.equal(resumed.split,resumed.time);
  const legacy={...s};
  delete legacy.split;
  const old=restore(JSON.stringify(legacy));
  play(new Floor(old));
  assert.equal(old.split,null);
  const lost={...run(),index:0};
  const falling=new Floor(lost);
  for(let i=0;i<360;i++)tick(falling,{z:1});
  assert.equal(falling.state,'lost');
  assert.equal(lost.split,0);
  falling.dispose();
});

test('Twin Suns can undo a one-sided move without losing the previous step',()=>{
  const f=new Floor({...run(),index:28}),r=f.ride;
  tick(f,{direction:-5});
  tick(f,{direction:1});
  assert.deepEqual([r.player,r.twin],[16,19]);
  tick(f,{undo:true});
  assert.deepEqual([r.player,r.twin],[15,19]);
  tick(f,{undo:true});
  assert.deepEqual([r.player,r.twin],[20,24]);
  tick(f,{direction:5});
  assert.equal(r.history.length,0);
  f.dispose();
});

test('Hot Wire takeoff marks clear each beam and collect all five coins',()=>{
  for(const hz of [30,60,120]){
    const f=new Floor({...run(),index:2});
    for(let i=0;i<10*hz&&f.state==='playing';i++){
      const jump=f.beams.some(b=>f.p.z-b.z<=2.36&&f.p.z-b.z>2.1);
      f.tick(1/hz,{x:0,z:1,jump});
    }
    assert.equal(f.state,'clear');assert.equal(f.p.hp,3);assert.equal(f.s.coins,5);
    f.dispose();
  }
});
test('Drone Dock awards its ten coins only through drone hits',()=>{
  const f=new Floor({...run(),index:3});
  assert.equal(f.gems.length,0);
  play(f);assert.equal(f.state,'clear');assert.equal(f.s.coins,10);
  f.dispose();
});
test('High Rise trims overhangs but preserves the entire block on a perfect landing',()=>{
  const f=new Floor({...run(),index:4});
  const r=f.ride;
  for(let i=0;i<180&&r.x<-.17;i++)tick(f);
  tick(f,{tap:true});
  assert.equal(r.streak,1);assert.equal(r.tower.at(-1).w,r.tower[0].w);
  for(let i=0;i<180&&r.x< -1;i++)tick(f);
  const delta=r.x;
  tick(f,{tap:true});
  assert.equal(r.streak,0);assert.equal(r.tower.at(-1).trim.delta,delta);
  assert.equal(r.tower.at(-1).w,r.tower[0].w-Math.abs(delta));
  f.dispose();
});

test('remaining hearts carry through checkpoints, the shop, new floors and reloads',()=>{
  const s={...run(),index:15,coins:32};
  const first=new Floor(s);
  first.hurt();play(first);
  assert.equal(first.state,'checkpoint');
  const next=new Floor(restore(JSON.stringify(s)));
  assert.equal(next.p.hp,2);
  next.hurt();play(next);
  assert.equal(next.state,'clear');
  const shop=restore(JSON.stringify(next.s));
  assert.equal(shop.hp,1);
  assert.ok(buy(shop,1));
  assert.equal(shop.hearts,4);assert.equal(shop.hp,2);
  shop.index++;shop.part=0;shop.shop=false;
  const floor=new Floor(restore(JSON.stringify(shop)));
  assert.equal(floor.p.hp,2);
  floor.dispose();next.dispose();first.dispose();
});
test('losing the last heart retries at entry health, and old saves keep upgrades',()=>{
  const legacy={...run(),index:15,part:1,hearts:6};
  delete legacy.hp;delete legacy.healthVersion;
  assert.equal(restore(JSON.stringify({...legacy,hearts:4})).hearts,3);
  assert.equal(restore(JSON.stringify({...legacy,hp:1})).hp,1);
  const s=restore(JSON.stringify(legacy));
  assert.equal(s.hp,4);assert.equal(s.index,15);assert.equal(s.part,1);
  s.hp=1;
  const attempt=new Floor(s);attempt.hurt();
  assert.equal(attempt.state,'lost');
  assert.equal(new Floor(s).p.hp,1);
  assert.equal(restore(JSON.stringify({...s,hp:0})).hp,1);
  assert.equal(restore(JSON.stringify({...s,hp:99})).hp,4);
  assert.equal(run().hp,3);
});

test('legacy eight-heart saves keep their floor and checkpoint but not excess health',()=>{
  const s={...run(),index:20,part:2,hearts:8,hp:7,coins:46};
  delete s.healthVersion;
  const migrated=restore(JSON.stringify(s));
  assert.deepEqual([migrated.index,migrated.part,migrated.coins,migrated.hearts,migrated.hp],[20,2,46,4,4]);
  assert.deepEqual(restore(JSON.stringify(migrated)),migrated);
  assert.equal(buy(migrated,1),false);
});
test('Alpine Run charges one heart for each miss and never scores a missed gate',()=>{
  for(let part=0;part<3;part++){
    const f=new Floor({...run(),index:20,part},()=>{},true);
    for(let i=0;i<600&&f.state==='playing';i++)tick(f,{down:true,x:4.7});
    assert.equal(f.state,'lost');
    assert.equal(f.ride.passed-f.ride.score,3);
    assert.equal(f.s.part,part);
    f.dispose();
  }
});
test('Deep Dive waits for the first cast, penalizes mines and enforces the air limit',()=>{
  const f=new Floor({...run(),index:16,part:1});
  for(let i=0;i<600;i++)tick(f);
  assert.equal(f.ride.left,28);
  while(Math.abs(f.ride.angle)>.03)tick(f);
  tick(f,{tap:true});
  for(let i=0;i<100;i++)tick(f);
  assert.equal(f.p.hp,2);assert.equal(f.ride.score,0);
  for(let i=0;i<28*60;i++)tick(f);
  assert.equal(f.state,'lost');assert.match(f.reason,/air/);
  f.dispose();
});

test('Deep Dive previews match actual casts, even when grazing the nearest mine',()=>{
  const f=new Floor({...run(),index:16,part:1});
  const r=f.ride;
  const mine=r.items.find(o=>o.mine&&o.x===0);
  const chest=r.items[0];
  for(const [angle,expected] of [
    [Math.asin((.58-.00001)/(3-mine.y)),mine],
    [.15,undefined],
    [.93,r.items[3]],
    [Math.atan2(chest.x,3-chest.y),chest]
  ]){
    r.angle=angle;
    const preview=r.castPath();
    assert.equal(preview.target,expected);
    tick(f,{tap:true});
    for(let i=0;i<60&&r.winch>0;i++)tick(f);
    assert.equal(r.arm,preview.length);
    assert.equal(f.p.hp,2);
    assert.equal(r.cargo,expected?.mine?undefined:expected);
    for(let i=0;i<60&&r.winch;i++)tick(f);
    assert.equal(r.winch,0);
  }
  assert.equal(r.score,2);
  f.dispose();
});

test('checkpoint and floor points bank once and survive spending and restarting',()=>{
  const s={...run(),index:15};
  const f=new Floor(s);
  play(f);
  assert.equal(f.state,'checkpoint');
  assert.equal(s.score,150);
  f.finish('clear');
  assert.equal(s.score,150);
  const next=restore(JSON.stringify(s));
  play(new Floor(next));
  assert.equal(next.score,300);assert.equal(next.bestScore,300);
  assert.ok(buy(next,0));
  assert.equal(restore(JSON.stringify(next)).score,300);
  const fresh=run(next.bestScore);
  assert.equal(fresh.score,0);assert.equal(fresh.bestScore,300);
  const failed=new Floor(fresh);
  for(let i=0;i<500;i++)tick(failed,{z:1});
  assert.equal(failed.state,'lost');assert.ok(failed.earn>0);
  assert.equal(fresh.score,0);assert.equal(fresh.bestScore,300);
  failed.dispose();
});
test('old saves credit progress only in their own campaign',()=>{
  const old={...run(),index:25,part:1,coins:12};
  delete old.score;delete old.bestScore;
  assert.equal(restore(JSON.stringify(old),25).score,220);
  const shop=restore(JSON.stringify({...old,shop:true}),25);
  assert.equal(shop.score,320);assert.equal(shop.bestScore,320);
  assert.equal(restore(JSON.stringify(shop),25).score,320);
  assert.ok(restore(JSON.stringify(old)).score>shop.score);
});

test('Lockdown scores the visible arc across the wrap and on both directions',()=>{
  const f=new Floor({...run(),index:23,part:2});
  const r=f.ride;
  r.zone=2*Math.PI;
  r.angle=r.halfArc-.001;
  tick(f,{tap:true});
  assert.equal(r.score,1);
  r.angle=r.zone-r.halfArc+.001;
  tick(f,{tap:true});
  assert.equal(r.score,2);
  assert.equal(f.p.hp,3);
  r.angle=r.zone-r.halfArc-.001;
  tick(f,{tap:true});
  assert.equal(r.score,2);
  assert.equal(f.p.hp,2);
  f.dispose();
});
