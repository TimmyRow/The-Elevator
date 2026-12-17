import './style.css';
import R from '@dimforge/rapier3d-compat';
import {createElement,Heart,Pause,Volume2,VolumeX,ArrowBigUp,Crosshair,Zap,ChevronsUp} from 'lucide';
import {Floor,run,rooms,upgrades,buy,clamp,phaseAngle,angle} from './game.js';
import {view} from './view.js';

const $=id=>document.getElementById(id),canvas=$('view'),menu=$('menu');
const touch=matchMedia('(pointer:coarse)').matches;
const keys=new Set();
let s=run(),f,v,audio,muted=false,last=0,hit=0,reset=false;
let moveId,lookId,lx,ly,mx=0,mz=0,fire=false,jump=false;
const icon=(id,g)=>$(id).replaceChildren(createElement(g));
icon('sound',Volume2);icon('pause',Pause);icon('jump',ArrowBigUp);icon('fire',Crosshair);
function startAudio(){
  if(!muted&&window.AudioContext){
    audio??=new AudioContext();
    if(audio.state==='suspended')audio.resume().catch(()=>{});
  }
}
function tone(start,end,time,delay=0,type='sine',level=.062){
  if(!audio||muted)return;
  const o=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime+delay;
  o.type=type;o.frequency.setValueAtTime(start,now);o.frequency.exponentialRampToValueAtTime(end,now+time);
  gain.gain.setValueAtTime(level,now);gain.gain.exponentialRampToValueAtTime(.0001,now+time);
  o.connect(gain).connect(audio.destination);o.start(now);o.stop(now+time);
}
function event(type,data){
  v.effect(type,data);
  if(type==='fire')tone(760,61,.24,0,'triangle',.116);
  if(type==='hit'||type==='pop'){hit=f.clock+.14;tone(180,23,.37,0,'triangle',.18)}
  if(type==='jump')tone(214,640,.21);
  if(type==='coin'||type==='unlock'){tone(712,820,.13);tone(1120,1318,.31,.085)}
  if(type==='hurt'||type==='lost')tone(265,39,.62,0,'triangle',.22);
  if(type==='drop')tone(87,28,.42,0,'triangle');
  if(type==='bolt')tone(335,80,.32,0,'sawtooth',.021);
  if(type==='won'||type==='clear')[440,552,659,880].forEach((n,i)=>tone(n,n,.7,i*.09));
  if(f.state!=='playing')openMenu();
}
function clear(){
  keys.clear();moveId=lookId=null;mx=mz=0;fire=jump=false;
  $('stick').firstChild.style.transform='';
}
function enter(){
  clear();f?.dispose();hit=0;f=new Floor(s,event);v.set(f);
  $('num').textContent='Floor 0'+(s.index+1)+' / 05';
  $('name').textContent=f.info.name;
  $('hearts').replaceChildren(...Array.from({length:s.hearts},()=>createElement(Heart)));
  $('bar').hidden=f.kind!=='boss';
  tone(890,890,.75);tone(665,665,.8,.185);
  last=performance.now();hud();v.draw(f,0);
}
function hud(){
  const p=f.p;
  Array.from($('hearts').children).forEach((el,i)=>el.classList.toggle('off',i>=p.hp));
  $('cash').textContent=s.coins+f.earn;
  $('hurt').style.opacity=Math.min(.63,p.immune*.84);
  $('cross').classList.toggle('hit',hit>f.clock);
  let goal=f.info.goal;
  if(f.kind==='hunt'||f.kind==='swarm')goal+='  '+(f.kind==='hunt'?7-f.remaining.length:5-f.remaining.length)+' / '+(f.kind==='hunt'?7:5);
  if(f.kind==='boss'){
    const e=f.enemies[0];
    $('bar').firstChild.style.transform='scaleX('+(e.hp/e.max)+')';
  }
  if(!f.gate&&f.enemies.length+Number(f.kind==='hunt'))goal='Enter the exit lift';
  if($('objective').textContent!==goal)$('objective').textContent=goal;
  const a=phaseAngle(angle(p,f.target)-p.yaw);
  $('pointer').hidden=Math.abs(a)<.64;
  $('pointer').style.transform='translateY(-100%) rotate('+a+'rad)';
}
function shop(){
  $('desc').textContent=s.coins+' coins  ·  Next: '+rooms[s.order[s.index+1]].name;
  $('shop').replaceChildren(...upgrades.map((u,i)=>{
    const b=document.createElement('button'),name=document.createElement('span'),detail=document.createElement('em'),cost=document.createElement('b');
    name.textContent=u.name;detail.textContent=u.desc;cost.textContent=u.cost+' coins';
    name.append(detail);b.append(createElement([Zap,Heart,ChevronsUp][i]),name,cost);
    b.disabled=s.coins<u.cost;
    b.onclick=()=>{if(buy(s,i)){tone(531,1000,.24);shop()}};
    return b;
  }));
}
function openMenu(){
  if(!f||menu.open)return;
  clear();reset=false;
  if(document.pointerLockElement)document.exitPointerLock();
  const state=f.state;
  $('info').textContent='Floor 0'+(s.index+1)+'  /  '+f.info.name;
  $('title').textContent={playing:'The Elevator',lost:'Try again',clear:'Floor clear',won:'Rooftop reached'}[state];
  $('desc').textContent={playing:touch?'Drag to look. Use the arrow to jump and the crosshair to fire.':f.info.goal,
    lost:f.p.hp?'Watch for falling tiles.':'Dodge or jump over incoming fire.',
    won:'All 5 floors  ·  '+s.time.toFixed(1)+' seconds  ·  '+s.coins+' coins'}[state]||'';
  if(state==='won'){
    try{
      const best=Math.min(+(localStorage.getItem('elevator-time-v1')||Infinity),s.time);
      localStorage.setItem('elevator-time-v1',String(best));
      $('desc').textContent+='  ·  Best: '+best.toFixed(1)+'s';
    }catch{}
  }
  $('help').hidden=state!=='playing'||touch;
  $('shop').hidden=state!=='clear';
  if(state==='clear')shop();
  $('go').textContent={playing:'Resume',lost:'Retry floor',clear:'Ride up',won:'New run'}[state];
  $('reset').hidden=state==='clear'||state==='won';$('reset').textContent='Restart run';
  menu.showModal();
}
function resume(){
  menu.close();canvas.focus();clear();last=performance.now();
}
$('pause').onclick=openMenu;
menu.oncancel=e=>{e.preventDefault();if(f.state==='playing')resume()};
$('go').onclick=()=>{
  if(f.state==='clear')s.index++;
  if(f.state==='won')s=run();
  if(f.state!=='playing')enter();
  resume();
};
$('reset').onclick=()=>{
  if(!reset){reset=true;$('reset').textContent='Confirm restart';return}
  s=run();enter();resume();
};
$('sound').onclick=()=>{
  muted=!muted;icon('sound',muted?VolumeX:Volume2);
  $('sound').title=muted?'Enable sound':'Mute sound';
  $('sound').setAttribute('aria-label',$('sound').title);startAudio();tone(527,835,.2);canvas.focus();
};
function look(x,y,k){
  f.p.yaw+=x*k;f.p.pitch=clamp(f.p.pitch-y*k,-1.24,1.08);
}
window.addEventListener('keydown',e=>{
  if(!f||menu.open)return;
  if(['Escape','KeyP'].includes(e.code)){openMenu();return}
  if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();
  startAudio();keys.add(e.code);
  if(e.code==='Space')jump=true;
  if(e.code==='KeyF')f.fire();
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{if(f?.active)openMenu()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&f?.active)openMenu()});
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&f?.active)openMenu()});
document.addEventListener('mousemove',e=>{
  if(f&&!menu.open&&document.pointerLockElement===canvas)look(e.movementX,e.movementY,.00254);
});
function startLook(e){
  lookId=e.pointerId;lx=e.clientX;ly=e.clientY;e.currentTarget.setPointerCapture(e.pointerId);
}
canvas.onpointerdown=e=>{
  if(!f||menu.open)return;
  startAudio();
  if(e.pointerType==='touch'){if(lookId==null)startLook(e);return}
  if(!document.pointerLockElement){
    startLook(e);try{canvas.requestPointerLock?.()?.catch(()=>{})}catch{}
  }
  if(e.button===0){fire=true;f.fire()}
};
canvas.onpointermove=$('fire').onpointermove=e=>{
  if(!f||menu.open||document.pointerLockElement||lookId!==e.pointerId)return;
  look(e.clientX-lx,e.clientY-ly,.005);lx=e.clientX;ly=e.clientY;
};
canvas.oncontextmenu=e=>e.preventDefault();
$('fire').onpointerdown=e=>{if(!f)return;startAudio();startLook(e);fire=true;f.fire()};
$('fire').onlostpointercapture=()=>fire=false;
$('jump').onpointerdown=e=>{startAudio();jump=true};
function move(e){
  const box=$('stick').getBoundingClientRect(),x=e.clientX-box.left-55,y=e.clientY-box.top-55;
  const m=Math.max(36,Math.hypot(x,y));mx=x/m;mz=-y/m;
  $('stick').firstChild.style.transform='translate('+mx*32+'px,'+(-mz*32)+'px)';
}
$('stick').onpointerdown=e=>{startAudio();moveId=e.pointerId;$('stick').setPointerCapture(moveId);move(e)};
$('stick').onpointermove=e=>{if(e.pointerId===moveId)move(e)};
function release(e){
  if(e.pointerId===moveId){mx=mz=0;moveId=null;$('stick').firstChild.style.transform=''}
  if(e.pointerId===lookId)lookId=null;
  if(e.pointerType!=='touch')fire=false;
}
window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);
const down=k=>Number(keys.has(k));
function frame(now){
  requestAnimationFrame(frame);
  const dt=clamp((now-last)/1000,0,.095);last=now;
  if(menu.open||dt<=0)return;
  look(down('ArrowRight')-down('ArrowLeft'),down('ArrowDown')-down('ArrowUp'),dt*1.86);
  const input={x:mx+down('KeyD')-down('KeyA'),z:mz+down('KeyW')-down('KeyS'),jump,fire:fire||keys.has('KeyF')};
  const count=Math.ceil(dt*60);
  if(f.clock>.61){
    for(let i=0;i<count;i++){f.tick(dt/count,input);input.jump=false}
    jump=false;
  }else f.clock+=dt;
  hud();v.draw(f,dt);
}
async function boot(){
  await R.init();v=view(canvas);enter();$('cover').hidden=true;requestAnimationFrame(frame);
}
boot().catch(e=>{console.error(e);$('cover').textContent='WebGL 2 required'});
