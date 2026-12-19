import './style.css';
import R from '@dimforge/rapier3d-compat';
import {createElement,Trophy,ArrowUp,ArrowDown,ArrowLeft,ArrowRight,Undo2,Heart,Pause,Volume2,VolumeX,ArrowBigUp,Crosshair,Zap,ChevronsUp} from 'lucide';
import {Floor,run,restore,price,upgrades,buy,clamp,phaseAngle,angle} from './game.js';
import {floors} from './floors.js';
import {view} from './view.js';
import {initPlatform,gameplay,midgame} from './platform.js';

const $=id=>document.getElementById(id),canvas=$('view'),menu=$('menu');
const touch=matchMedia('(any-pointer:coarse)').matches;
const encore=new URLSearchParams(location.search).get('chapter')==='2';
const saveKey=encore?'elevator-skyline-v1':'elevator-campaign-v2';
const recordKey=encore?'elevator-skyline-time-v1':'elevator-time-v3';
const firstFloor=encore?25:0;
const start=(bestScore=0)=>({...run(bestScore),index:firstFloor});
function initialRun(){
  const current=read(saveKey);
  if(current)return restore(current,firstFloor);
  // The original campaign only retained the finish time after the Warden.
  const legacy=Number(read('elevator-time-v2'));
  if(!encore&&Number.isFinite(legacy)&&legacy>0)return restore(JSON.stringify({...run(),index:25,time:legacy,score:undefined}));
  return start();
}
const number=()=>String(s.index+1).padStart(2,'0');
function read(key){try{return localStorage.getItem(key)}catch{return null}}
let pausedRun=null;
function save(){
  if(pausedRun)return false;
  try{localStorage.setItem(saveKey,JSON.stringify(s));return true}catch{return false}
}
const keys=new Set();
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const bestKey=(index=s.index)=>saveKey+'-pb-'+index;
const seconds=ms=>(ms/1000).toFixed(2)+'s';
function showRecord(state){
  const finished=state==='won'||state==='clear';
  const ms=Math.round(s.split*100)*10;
  const best=Number(read(bestKey()));
  const hasBest=Number.isFinite(best)&&best>0;
  const improved=finished&&ms>0&&(!hasBest||ms<best);
  if(improved){
    try{localStorage.setItem(bestKey(),String(ms))}catch{}
  }
  $('result').hidden=!finished||!ms;
  $('split').textContent=seconds(ms);
  $('bestTitle').textContent=improved&&hasBest?'New best':'Best';
  $('best').textContent=seconds(improved?ms:best);
  $('result').classList.toggle('record',improved&&hasBest);
}
function openLift(){
  if(reducedMotion.matches)return;
  const lift=$('lift');
  lift.querySelector('span').textContent=number();
  lift.hidden=false;
  lift.onanimationend=e=>{if(e.animationName==='doors')lift.hidden=true};
  tone(95,42,.42,0,'triangle',.075);
}
let s=initialRun(),f,v,audio,muted=read('elevator-muted')==='1',last=0,hit=0,reset=false;
let pointer={},direction,gesture;
const moves=[];
const padKeys=[['north',ArrowUp,-5],['south',ArrowDown,5],['west',ArrowLeft,-1],['east',ArrowRight,1],['undo',Undo2,0]];
for(const [id,glyph,d] of padKeys){
  icon(id,glyph);
  const press=()=>{
    if(f?.ride?.mode!=='twins'||menu.open||$(id).disabled)return;
    startAudio();moves.push(d?{direction:d}:{undo:true});
  };
  // A swipe can suppress the browser's next synthetic click. Use pointer
  // events for physical presses and keep detail-zero clicks for accessibility.
  $(id).onpointerdown=e=>{if(e.button===0)press()};
  $(id).onclick=e=>{if(e.detail===0)press()};
}
let moveId,lookId,lx,ly,mx=0,mz=0,fire=false,jump=false;
function icon(id,g){$(id).replaceChildren(createElement(g))}
icon('trophy',Trophy);
icon('sound',muted?VolumeX:Volume2);icon('pause',Pause);icon('jump',ArrowBigUp);icon('fire',Crosshair);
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
  if(type.startsWith('note')){
    const pitch=[330,415,494,659][Number(type.at(-1))];
    tone(pitch,pitch,.64,0,'triangle',.18);
  }
  if(type==='perfect'){
    const pitch=440*2**(Math.min(8,f.ride.streak)/12);
    tone(pitch,pitch,.34);tone(pitch*1.5,pitch*1.5,.45,.075);
  }
  if(type==='gate'){tone(698,740,.16);tone(932,1047,.21,.05)}
  if(type==='cast')tone(612,92,.38,0,'triangle');
  if(type==='stack')tone(185,67,.39,0,'triangle',.14);
  if(type==='tick')tone(550,720,.19);
  if(type==='fire')tone(760,61,.24,0,'triangle',.116);
  if(type==='hit'||type==='pop'){hit=f.clock+.14;tone(180,23,.37,0,'triangle',.18)}
  if(type==='jump')tone(214,640,.21);
  if(type==='coin'&&data&&!reducedMotion.matches){
    $('cash').animate([{transform:'scale(1.33)',color:'#fff'},{transform:'scale(1)'}],{duration:240});
  }
  if(type==='coin'&&f.spec.setting==='vault'){
    const pitch=[392,440,494,587,659,784,880][f.gems.length-f.remaining.length-1];
    tone(pitch,pitch,.44);tone(pitch*2,pitch*2,.6,.05,'sine',.04);
  }else if(type==='coin'||type==='unlock'){tone(712,820,.13);tone(1120,1318,.31,.085)}
  if(type==='hurt'||type==='lost')tone(265,39,.62,0,'triangle',.22);
  if(type==='drop')tone(87,28,.42,0,'triangle');
  if(type==='bolt')tone(335,80,.32,0,'sawtooth',.021);
  if(type==='won'||type==='clear')[440,552,659,880].forEach((n,i)=>tone(n,n,.7,i*.09));
  if(type==='checkpoint'){save();return}
  if(type==='clear')save();
  if(type==='won'&&!pausedRun){try{localStorage.setItem(saveKey,JSON.stringify(start(s.bestScore)))}catch{}}
  if(type==='clear'||type==='lost'||type==='won')openMenu();
}
function clear(){
  pointer={};direction=gesture=undefined;moves.length=0;
  keys.clear();moveId=lookId=null;mx=mz=0;fire=jump=false;
  $('stick').firstChild.style.transform='';
}
function enter(){
  $('lift').hidden=true;
  clear();f?.dispose();f=new Floor(s,event,touch);
  present();
}
function present(){
  hit=0;v.set(f);
  $('sunPad').hidden=f.ride?.mode!=='twins';
  $('points').hidden=!!pausedRun;
  $('mobile').hidden=!!f.ride;
  document.body.classList.toggle('ride',!!f.ride);
  $('num').textContent=(pausedRun?'Replay ':'Floor ')+number();
  $('name').textContent=f.info.name;
  $('fire').hidden=$('cross').hidden=!f.armed;
  $('help').lastElementChild.hidden=!f.armed;
  $('jump').hidden=f.spec.mode==='range';
  $('hearts').replaceChildren(...Array.from({length:s.hearts},()=>createElement(Heart)));
  $('bar').hidden=!f.spec.boss;
  $('notice').hidden=!s.part;
  $('notice').textContent='Checkpoint '+s.part;
  tone(890,890,.75);tone(665,665,.8,.185);
  last=performance.now();hud();v.draw(f,0);
}
function hud(){
  const p=f.p;
  Array.from($('hearts').children).forEach((el,i)=>el.classList.toggle('off',i>=p.hp));
  const score=String(s.score);
  if($('score').textContent!==score)$('score').textContent=score;
  const total=String(s.coins+f.earn);
  if($('cash').textContent!==total)$('cash').textContent=total;
  $('notice').hidden=!s.part||f.clock>2.55;
  $('hurt').style.opacity=Math.min(.63,p.immune*.84);
  $('cross').classList.toggle('hit',hit>f.clock);
  if(f.ride){
    const r=f.ride,cue=$('cue');
    $('pointer').hidden=$('timer').hidden=$('notice').hidden=true;
    if(r.mode==='twins')$('undo').disabled=!r.history.length;
    const msg=f.active?r.cue:(s.part?'Checkpoint '+s.part+'  ·  ':'')+r.hint;
    cue.hidden=!msg;cue.lastChild.hidden=true;
    cue.dataset.phase=f.active?'play':'wait';
    if(cue.firstChild.textContent!==msg)cue.firstChild.textContent=msg;
    if($('objective').textContent!==r.goal)$('objective').textContent=r.goal;
    return;
  }
  let goal=f.spec.goal;
  if(f.spec.count||f.spec.route){
    const total=f.spec.count||f.gems.length;
    goal+='  '+(total-f.remaining.length)+' / '+total;
  }
  if(f.spec.boss){
    const e=f.enemies[0];
    $('bar').firstChild.style.transform='scaleX('+(e.hp/e.max)+')';
    if(!e.hp&&f.gate)goal='Clear the remaining drones';
  }
  if(!f.gate&&(f.enemies.length||f.spec.route||f.spec.duration))goal=f.checkpoint?'Enter the save lift':'Enter the exit lift';
  const tr=f.trial;
  const cue=$('cue');
  cue.hidden=!tr||tr.done||!tr.cue;
  if(tr?.done)goal=f.checkpoint?'Enter the save lift':'Enter the exit lift';
  if(!cue.hidden){
    if(cue.firstChild.textContent!==tr.cue)cue.firstChild.textContent=tr.cue;
    cue.dataset.phase=tr.phase;
    cue.lastChild.hidden=!tr.started;
    if(tr.started){
      cue.lastChild.style.transform='scaleX('+Math.max(0,tr.left/tr.beat)+')';
      goal+='  '+tr.progress+' / '+(f.spec.rounds||f.spec.sequence.length);
    }
    $('notice').hidden=true;
  }
  const timer=f.limit||f.spec.duration;
  $('timer').hidden=!timer||timer<=f.time;
  if(timer>f.time){
    const seconds=Math.ceil(timer-f.time);
    $('timer').textContent=seconds+'s';
    $('timer').classList.toggle('urgent',seconds<=5);
  }
  if($('objective').textContent!==goal)$('objective').textContent=goal;
  const a=phaseAngle(angle(p,f.target)-p.yaw);
  $('pointer').hidden=Math.abs(a)<.64;
  $('pointer').style.transform='translateY(-100%) rotate('+a+'rad)';
}
function offered(u){
  return (s.index<24||u.key!=='power')&&s[u.key]<u.max&&s.coins>=price(s,u);
}
function shop(){
  $('desc').textContent=s.hp+'/'+s.hearts+' hearts  ·  '+s.coins+' coins  ·  Next: '+floors[s.index+1].name;
  $('shop').hidden=!upgrades.some(offered);
  $('cash').textContent=s.coins;
  $('shop').replaceChildren(...upgrades.map((u,i)=>{
    const b=document.createElement('button'),name=document.createElement('span'),detail=document.createElement('em'),cost=document.createElement('b');
    name.textContent=u.name;detail.textContent=u.desc;cost.textContent=s[u.key]>=u.max?'Max':price(s,u)+' coins';
    name.append(detail);b.append(createElement([Zap,Heart,ChevronsUp][i]),name,cost);
    b.hidden=!offered(u);
    b.disabled=!offered(u);
    b.onclick=()=>{if(buy(s,i)){save();tone(531,1000,.24);shop()}};
    return b;
  }));
}
function openMenu(){
  if(!f||menu.open)return;
  clear();reset=false;gameplay(false);
  if(document.pointerLockElement)document.exitPointerLock();
  const state=f.state;
  showRecord(state);
  $('tally').hidden=!!pausedRun;
  $('runScore').textContent=s.score;
  $('highScore').textContent=s.bestScore;
  $('lift').hidden=true;
  $('info').textContent='Floor '+number()+'  /  '+f.info.name;
  $('title').textContent={playing:'The Elevator',lost:'Try again',clear:'Floor clear',won:'Rooftop reached'}[state];
  $('desc').textContent={playing:f.ride?f.ride.hint:touch&&f.armed?'Drag to look. Hold the crosshair to fire.':f.spec.goal,
    lost:f.reason||(f.limit&&f.time>f.limit?'Time ran out.':f.p.hp?'The bridge gave way.':f.spec.goal),
    won:'Run time: '+s.time.toFixed(1)+' seconds  ·  '+s.coins+' coins'}[state]||'';
  if(state==='won'&&!pausedRun){
    try{
      const best=Math.min(+(localStorage.getItem(recordKey)||Infinity),s.time);
      localStorage.setItem(recordKey,String(best));
      $('desc').textContent+='  ·  Best: '+best.toFixed(1)+'s';
    }catch{}
  }
  $('retry').hidden=!f.ride||state!=='playing';
  $('retry').textContent=s.part?'Retry checkpoint':'Retry floor';
  $('help').hidden=!!f.ride||state!=='playing'||touch;
  $('shop').hidden=state!=='clear'||!!pausedRun;
  if(!$('shop').hidden)shop();
  $('leave').hidden=!pausedRun;
  $('replays').hidden=!!pausedRun||state!=='playing'||!floors.some(cleared);
  $('go').textContent={playing:'Resume',lost:s.part?'Retry checkpoint':'Retry floor',clear:'Ride up',won:'New run'}[state];
  $('reset').hidden=state==='clear'||state==='won';$('reset').textContent='Restart run';
  if(pausedRun){
    $('reset').hidden=true;
    $('info').textContent='Replay '+number()+'  /  '+f.info.name;
    if(state==='clear'||state==='won'){
      $('title').textContent='Floor clear';
      $('desc').textContent='';
      $('go').textContent='Play again';
    }
  }
  menu.showModal();
  $('go').focus({preventScroll:true});
}
function resume(){
  menu.close();gameplay(true);canvas.focus();clear();last=performance.now();
}
// Keep the campaign simulation intact. Only the renderer switches stages.
function cleared(_,index){
  return index>=(encore?25:0)&&(index<s.index||Number(read(bestKey(index)))>0);
}
function replay(index){
  if(!pausedRun){
    pausedRun={s,f};
    f=null;
  }
  s={...run(),index,power:pausedRun.s.power,hearts:pausedRun.s.hearts,hp:pausedRun.s.hearts,boots:pausedRun.s.boots};
  enter();resume();
}
$('leave').onclick=()=>{
  f.dispose();
  ({s,f}=pausedRun);pausedRun=null;
  present();resume();
};
$('replays').onclick=()=>{
  const list=$('stops');
  list.replaceChildren();
  floors.forEach((floor,index)=>{
    if(!cleared(floor,index))return;
    const b=document.createElement('button'),n=document.createElement('b'),time=document.createElement('span');
    const best=Number(read(bestKey(index)));
    n.textContent=String(index+1).padStart(2,'0');
    time.textContent=best>0?seconds(best):'';
    b.append(n,floor.name,time);
    b.onclick=()=>{$('directory').close();replay(index)};
    list.prepend(b);
  });
  $('directory').showModal();list.scrollTop=0;
};
$('back').onclick=()=>$('directory').close();
$('pause').onclick=openMenu;
menu.oncancel=e=>{e.preventDefault();if(f.state==='playing')resume()};
$('go').onclick=async()=>{
  if(pausedRun&&(f.state==='clear'||f.state==='won')){
    replay(s.index);return;
  }
  const ascending=f.state==='clear';
  if(ascending){
    // Only completed floors can trigger a break, never retries or checkpoint lifts.
    if(import.meta.env.MODE==='crazygames'&&import.meta.env.VITE_CG_ADS==='true'&&s.index>=4){
      menu.inert=true;
      try{await midgame(audio)}finally{menu.inert=false}
    }
    s.index++;s.part=0;s.split=0;s.shop=false;save();
  }
  if(f.state==='won'){s=start(s.bestScore);save()}
  if(f.state!=='playing')enter();
  if(ascending)openLift();
  resume();
};
$('retry').onclick=()=>{enter();resume()};
$('reset').onclick=()=>{
  if(!reset){reset=true;$('reset').textContent='Confirm restart';return}
  s=start(s.bestScore);save();enter();resume();
};
$('sound').onclick=()=>{
  muted=!muted;try{localStorage.setItem('elevator-muted',muted?'1':'0')}catch{}
  icon('sound',muted?VolumeX:Volume2);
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
  if(f.ride){
    if(!e.repeat){
      direction={ArrowUp:-5,ArrowDown:5,ArrowRight:1,ArrowLeft:-1,KeyW:-5,KeyS:5,KeyA:-1,KeyD:1}[e.code]??direction;
      if(f.ride.mode==='twins'){
        if(direction)moves.push({direction});
        if(e.code==='KeyZ')moves.push({undo:true});
        direction=undefined;
      }else if(e.code==='Space')pointer={...pointer,tap:true};
    }
    return;
  }
  if(e.code==='Space'&&!e.repeat)jump=true;
  if(e.code==='KeyF'&&!e.repeat)f.fire();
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
  if(f.ride){
    if(lookId==null&&e.button===0){
      startLook(e);
      if(f.ride.mode==='twins'){
        gesture={x:e.clientX,y:e.clientY,swiped:false};
      }else pointer={...v.point(e.clientX,e.clientY),down:true,tap:true};
    }
    return;
  }
  if(e.pointerType==='touch'){if(lookId==null)startLook(e);return}
  if(!document.pointerLockElement){
    startLook(e);try{canvas.requestPointerLock?.()?.catch(()=>{})}catch{}
  }
  if(e.button===0&&f.armed){fire=true;f.fire()}
};
// Resolve the dominant axis once, even if the finger changes course before release.
function swipe(e){
  if(gesture.swiped)return;
  const x=e.clientX-gesture.x,y=e.clientY-gesture.y;
  if(Math.max(Math.abs(x),Math.abs(y))<clamp(Math.min(innerWidth,innerHeight)*.05,16,28))return;
  gesture.swiped=true;
  moves.push({direction:Math.abs(x)>Math.abs(y)?Math.sign(x):5*Math.sign(y)});
}
canvas.onpointermove=$('fire').onpointermove=e=>{
  if(!f||menu.open||document.pointerLockElement||lookId!==e.pointerId)return;
  if(gesture){swipe(e);return}
  if(f.ride){Object.assign(pointer,v.point(e.clientX,e.clientY));return}
  look(e.clientX-lx,(e.clientY-ly)*.76,clamp(2.55/Math.min(innerWidth,innerHeight),.003,.0056));lx=e.clientX;ly=e.clientY;
};
canvas.oncontextmenu=e=>e.preventDefault();
$('fire').onpointerdown=e=>{if(!f)return;startAudio();startLook(e);fire=true;f.fire()};
$('fire').onlostpointercapture=()=>fire=false;
$('jump').onpointerdown=e=>{startAudio();jump=true};
function move(e){
  const box=$('stick').getBoundingClientRect(),x=e.clientX-box.left-box.width/2,y=e.clientY-box.top-box.height/2;
  const d=Math.hypot(x,y),m=Math.max(32,d);mx=d<5?0:x/m;mz=d<5?0:-y/m;
  if(Math.abs(mx)<.16&&Math.abs(mz)>.7)mx=0;
  $('stick').firstChild.style.transform='translate('+mx*32+'px,'+(-mz*32)+'px)';
}
$('stick').onpointerdown=e=>{startAudio();moveId=e.pointerId;$('stick').setPointerCapture(moveId);move(e)};
$('stick').onpointermove=e=>{if(e.pointerId===moveId)move(e)};
function release(e){
  if(e.pointerId===moveId){mx=mz=0;moveId=null;$('stick').firstChild.style.transform=''}
  if(e.pointerId===lookId){
    if(gesture&&e.type==='pointerup'){
      swipe(e);
      if(!gesture.swiped)moves.push({...v.point(gesture.x,gesture.y),tap:true});
    }
    gesture=undefined;lookId=null;pointer.down=false;
  }
  if(e.pointerType!=='touch')fire=false;
}
$('stick').onlostpointercapture=canvas.onlostpointercapture=release;
window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);
const down=k=>Number(keys.has(k));
function frame(now){
  requestAnimationFrame(frame);
  const dt=clamp((now-last)/1000,0,.095);last=now;
  if(menu.open||dt<=0)return;
  if(!$('lift').hidden&&(keys.size||lookId!=null||moveId!=null||jump||pointer.tap))$('lift').hidden=true;
  if(f.ride){
    const count=Math.ceil(dt*60);
    const input={...pointer,direction,hold:keys.has('Space'),
      axisX:down('ArrowRight')+down('KeyD')-down('ArrowLeft')-down('KeyA'),
      axisY:down('ArrowUp')+down('KeyW')-down('ArrowDown')-down('KeyS')};
    direction=undefined;pointer.tap=false;
    if(moves.length){
      const move=moves.shift();
      Object.assign(input,move);
      const key=padKeys.find(([, ,d])=>d===(move.undo?0:move.direction));
      if(key){
        const button=$(key[0]);
        button.classList.add('pressed');
        setTimeout(()=>button.classList.remove('pressed'),120);
      }
    }
    for(let i=0;i<count;i++){
      f.tick(dt/count,input);input.tap=input.undo=false;input.direction=undefined;
    }
    if(f.state==='checkpoint'){enter();return}
    hud();v.draw(f,dt);return;
  }
  look(down('ArrowRight')-down('ArrowLeft'),down('ArrowDown')-down('ArrowUp'),dt*1.86);
  const input={x:mx+down('KeyD')-down('KeyA'),z:mz+down('KeyW')-down('KeyS'),jump,fire:f.armed&&(fire||keys.has('KeyF'))};
  const count=Math.ceil(dt*60);
  for(let i=0;i<count;i++){f.tick(dt/count,input);input.jump=false}
  jump=false;
  if(f.state==='checkpoint'){enter();return}
  hud();v.draw(f,dt);
}
async function boot(){
  await Promise.all([R.init(),import.meta.env.MODE==='crazygames'&&initPlatform()]);
  v=view(canvas);enter();$('cover').hidden=true;
  if(s.shop){f.state='clear';openMenu()}else gameplay(true);
  requestAnimationFrame(frame);
}
boot().catch(e=>{console.error(e);$('cover').textContent='WebGL 2 required'});
