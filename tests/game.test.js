import {test} from 'node:test';
import assert from 'node:assert/strict';
import R from '@dimforge/rapier3d-compat';
import {Floor,run,angle,dist,buy,restore} from '../game.js';
import {floors} from '../floors.js';
await R.init();
const tick=(f,inp={})=>f.tick(1/60,{x:0,z:0,...inp});

// Drive normal controls at 60 Hz. No teleporting, damage overrides or timer resets.
function play(f){
  let tile=0;
  const p=f.p;
  for(let j=0;j<60*90&&f.state==='playing';j++){
    let jump=f.shots.some(b=>dist(p,b)<3.35&&(b.z-p.z)*b.dz<0)
      ||f.waves.some(w=>p.z>w.z&&p.z-w.z<2.68)
      ||f.beams.some(b=>p.z-b.z>1.6&&p.z-b.z<2.36);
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
test('25 different floors',()=>{
  assert.equal(floors.length,25);assert.equal(new Set(floors.map(f=>f.name)).size,25);
});
for(const [index,info] of floors.slice(0,-1).entries()){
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
  const s=run();assert.equal(buy(s,0),false);s.coins=9;assert.ok(buy(s,1));
  const f=new Floor(s);assert.equal(f.p.hp,5);assert.equal(s.coins,0);f.dispose();
  s.coins=200;for(let i=0;i<10;i++)buy(s,0);assert.equal(s.power,4);
});
test('checkpoint survives timeout, retry and reload; invalid saves ignored',()=>{
  const s={...run(),index:15,part:1,coins:3};
  const f=new Floor(s);
  f.fire();
  for(let i=0;i<1000;i++)tick(f);
  assert.equal(f.state,'lost');f.dispose();
  const retry=new Floor(restore(JSON.stringify(s)));
  assert.equal(retry.s.part,1);assert.equal(retry.s.coins,3);assert.equal(retry.time,0);retry.dispose();
  assert.deepEqual(restore('invalid'),run());
});
