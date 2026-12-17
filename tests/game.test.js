import {test} from 'node:test';
import assert from 'node:assert/strict';
import R from '@dimforge/rapier3d-compat';
import {Floor,run,angle,dist,buy} from '../game.js';
await R.init();
const tick=(f,inp={})=>f.tick(1/60,{x:0,z:0,...inp});
test('all floors are winnable without buying upgrades',()=>{
  const s=run();assert.equal(new Set(s.order).size,5);
  for(let i=0;i<5;i++){
    s.index=i;
    const f=new Floor(s),p=f.p;
    let tile=0;
    for(let j=0;j<60*45&&f.state==='playing';j++){
      if(f.gate&&f.enemies.length){
        const e=f.target,d=dist(e,p);
        p.yaw=angle(p,e);p.pitch=Math.atan2(e.y-p.y-1.72,d);
        tick(f,{fire:true,jump:f.shots.some(b=>dist(p,b)<3.6),z:d>14?1:0});
      }else{
        if(f.tiles[tile]&&dist(f.tiles[tile],p)<.45)tile++;
        p.yaw=angle(p,f.tiles[tile]||f.target);
        const jump=f.beams.some(b=>p.z-b.z>1.4&&p.z-b.z<2.28);
        tick(f,{z:1,jump});
      }
    }
    assert.equal(f.state,i===4?'won':'clear',f.kind+' at '+p.x+', '+p.z+', hp '+p.hp);
    if(f.kind==='laser')assert.equal(p.hp,4);
    f.dispose();
  }
  assert.ok(s.coins>=25);
});
test('bridges fall and unjumped lasers cost health; retries do not farm coins',()=>{
  for(const kind of ['cloud','laser']){
    const s=run();s.order[0]=kind;
    const f=new Floor(s);
    for(let j=0;j<600;j++)tick(f,{z:kind==='laser'||j<74?1:0});
    assert.equal(f.state,'lost');assert.equal(s.coins,0);f.dispose();
  }
});
test('a purchased upgrade applies to the next floor',()=>{
  const s=run();assert.equal(buy(s,0),false);s.coins=4;assert.ok(buy(s,1));
  const f=new Floor(s);assert.equal(f.p.hp,5);assert.equal(s.coins,0);f.dispose();
});
