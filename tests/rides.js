import {xy} from '../boards.js';

// Solutions use only public controls. Replayed with and without shop upgrades.
const steps={
  paint:['RRRRDDDDLUUULLDDRDLLUUU'],
  twins:['URUUU','RUUDRRURULLUURR'],
  slide:['RURU','URDLULDRU'],
  push:['RRUUU','LUUUDDDRRUUU'],
  sneak:['LLUURURU','DRRUULLUU']
};
const tap=({x,y})=>({x,y,tap:true});
const cell=i=>tap({x:xy(i)[0],y:xy(i)[1]});
export function playRide(f){
  const r=f.ride,{mode:m,round:k}=r;
  const step=a=>f.tick(1/60,a);
  if(steps[m]){
    for(const ch of steps[m][k].replaceAll(' ','')){
      const direction={U:-5,D:5,R:1,L:-1}[ch];
      if(!f.touch)step({direction});
      else if(m==='sneak'&&direction===5)step(cell(r.player));
      else{
        const [x,y]=xy(r.player);
        step(tap({x:x+(direction%5)*1.61,y:y-Math.trunc(direction/5)*1.61}));
      }
    }
    return;
  }
  if(m==='lights'){
    for(const i of k?[1,8,15,17,19]:[2,11,13])step(cell(i));
    return;
  }
  if(m==='links'){
    for(let j=1;j<r.route.length-1;j++){
      const i=r.route[j];
      for(let n=0;n<3-(i*7+j)%3;n++)step(cell(i));
    }
    return;
  }
  let next=0;
  for(let frame=0;frame<60*65&&f.state==='playing';frame++){
    const t=r.time;
    let a={};
    if(m==='fuel')a=tap({x:frame%2===0?-3:frame===1?0:3,y:0});
    if(m==='balance')a={down:true,x:-Math.sign(r.angle+r.v*.22)};
    if(m==='countdown')a.tap=!frame||t>4.88;
    if(m==='debris'){
      const row=r.items.find(o=>o.y> -4.11).y;
      const gaps=[-4,-2,0,2,4].filter(x=>!r.items.some(o=>o.y===row&&o.x===x));
      a={down:true,x:gaps[Math.floor(gaps.length/2)]};
    }
    if(m==='shutter')a.tap=!frame||t>r.flash+.29;
    if(m==='stack')a.tap=Math.abs(r.x-r.tower.at(-1).x)<.082;
    if(m==='sink'){
      if(t>next){
        a.direction=[1,1,5,-1,-1,-1,-1,5,1,1,1,1][r.dead.length];
        next=(r.dead.length+1)*r.beat+.2;
      }else if(!frame)a.tap=true;
    }
    if(m==='traffic'){
      const start=k?29:51;
      a.tap=!frame;
      if(frame>=start&&(frame-start)%18===0)a.direction=-5;
    }
    if(m==='catch'){
      const item=r.items.find(o=>!o.hit&&o.y> -3.8);
      if(item)a={down:true,x:item.bomb?-Math.sign(item.x)*2:item.x};
    }
    if(m==='beat')a.tap=!frame||r.beat-t<.08;
    if(m==='flap'){
      const gap=r.items.find(o=>!o.hit);
      a.tap=!frame||r.v<0&&r.y<gap.offset-.47;
    }
    if(m==='salvage'){
      a.tap=!r.winch&&r.items.some(o=>!o.mine&&!o.hit&&Math.abs(Math.atan2(o.x,3-o.y)-r.angle)<.026);
    }
    if(m==='ski')a={down:true,x:r.items.find(o=>!o.hit).offset};
    if(m==='lander')a={tap:!frame,down:r.v< -1.6,x:r.pad};
    if(m==='cups')a=t>7?tap(r.items[r.star]):{tap:!frame};
    if(m==='lock')a.tap=Math.cos(r.angle-r.zone)>.98;
    if(m==='curl')a.tap=Math.abs(r.power-(Math.sqrt(8*(r.line+3.6))-3.8)/4.8)<.02;
    if(m==='pairs')a=tap(r.items.find(o=>!o.shown&&(!r.first||r.first.n===o.n)));
    if(m==='order')a=tap(r.items.find(o=>o.n===r.score+1));
    if(m==='pop')a=tap(r.items[r.open]);
    if(m==='sum')a=tap(r.items.find(o=>o.n===(frame?9:r.total-9)));
    if(m==='wire'&&!r.delay)a=tap({x:4,y:3-2*r.wires[r.hot]});
    if(m==='magnet')a={...r.items.find(o=>!o.hit),down:true};
    if(m==='spot'||m==='dock')a={...r.dest,down:true};
    if(m==='echo')a=t>r.sequence.length*.69?tap({x:(r.sequence[r.score]-1.5)*2.4,y:0}):{tap:!frame};
    if(m==='rail'&&r.y>3.8)a=tap({x:(r.station-1)*3,y:-3});
    step(a);
  }
}
