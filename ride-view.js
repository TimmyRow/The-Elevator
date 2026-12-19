import {alpineView} from './alpine.js';
import * as T from 'three';
import {vaultView} from './vault.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {xy} from './boards.js';

const gold=0xffbb23,yellow=0xffea79,teal=0x19f2ba,blue=0x38baff,red=0xff3857,white=0xf6fcff,ink=0x151a39;
const palette=[red,blue,gold,teal,0xb97bff,0xff82b9];
const themes={
  reef:[0x22d2d2,0x08173e,0x163868],sky:[0x218bee,0x92efff,0x62b6dd],sunset:[0xef6a88,0xffda7b,0x994877],
  space:[0x100e33,0x673496,0x30194c],neon:[0x170e3d,0x30419c,0x171431],
  night:[0x131948,0x4477bf,0x202046],frost:[0x4184cc,0xe5ffff,0x7badd8],
  island:[0x11adc7,0x73efc6,0x108e9f]
};
const pi=Math.PI;
const range=(n,fn)=>{for(let i=0;i<n;i++)fn(i)};

export function rideView(f){
  if(f.ride.mode==='ski')return alpineView(f);
  const r=f.ride,m=r.mode,theme=f.spec.theme,[top,bottom,far]=themes[theme];
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.1,110);
  const vault=m==='lock'?vaultView(scene,r):null;
  const tabletop=r.grid||['rail','beat','curl','pop','sum','order','echo','pairs'].includes(m);
  const [pitch,yaw]=tabletop?[.52,.14]:({
    lock:[-.19,.24],stack:[-.24,-.26],cups:[-.47,.11],wire:[.24,-.21],
    salvage:[-.14,.1],lander:[-.14,.1],flap:[-.15,-.14],catch:[-.19,.06]
  }[m]||[-.22,.16]);
  const ray=new T.Raycaster(),hit=new T.Vector3(),ndc=new T.Vector2();
  const surface={wire:1.5,pairs:.8,echo:.8,cups:.7,sum:.6,order:.6,pop:.65,rail:.6,
    spot:.8,magnet:.6,catch:.6,lander:.7,dock:.7,debris:.7,fuel:.55,balance:.5};
  const pickPlane=new T.Plane(new T.Vector3(0,0,1),-(surface[m]??0));
  const sun=new T.DirectionalLight(0xfff5e7,2.08);
  sun.position.set(-4,7,9);
  scene.add(sun,new T.HemisphereLight(0xffffff,0xb4b3e8,1.85));
  const cap=new RoundedBoxGeometry(1,1,1,1,.105),cup=new T.CylinderGeometry(.73,1,1,24),
    cube=new T.BoxGeometry(),disk=new T.CylinderGeometry(1,1,1,32).rotateX(pi/2),
    ring=new T.TorusGeometry(1,.09,8,36),gem=new T.OctahedronGeometry(1),
    ball=new T.SphereGeometry(1,14,10),plane=new T.PlaneGeometry(),peak=new T.ConeGeometry(1,1,6);
  const shape=new T.Shape();
  range(10,i=>{
    const a=pi/2+i*pi/5,d=i%2?.51:1;
    shape[i?'lineTo':'moveTo'](Math.cos(a)*d,Math.sin(a)*d);
  });
  const star=new T.ExtrudeGeometry(shape,{depth:.15,bevelThickness:.06,bevelSize:.05,bevelSegments:1});
  const canvas=document.createElement('canvas');canvas.width=theme==='reef'?768:2;canvas.height=256;
  const ctx=canvas.getContext('2d'),gradient=ctx.createLinearGradient(0,0,0,256);
  gradient.addColorStop(0,'#'+top.toString(16).padStart(6,'0'));
  gradient.addColorStop(1,'#'+bottom.toString(16).padStart(6,'0'));
  ctx.fillStyle=gradient;ctx.fillRect(0,0,canvas.width,256);
  if(theme==='reef'){
    const rays=ctx.createLinearGradient(0,0,0,190);
    rays.addColorStop(0,'rgba(205,255,248,.32)');
    rays.addColorStop(1,'rgba(144,252,250,0)');
    ctx.fillStyle=rays;
    for(const x of [40,120,145,260,410,452,545,672,730,829]){
      const size=15+12*Math.sin(x);
      ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+size,0);
      ctx.lineTo(x-68+size*2,190);ctx.lineTo(x-110,190);ctx.fill();
    }
  }
  const bg=new T.CanvasTexture(canvas);bg.colorSpace=T.SRGBColorSpace;scene.background=bg;
  // Keep meshes and text textures across frames, including when objects leave the playfield.
  const mats=new Map(),pool=[];
  let cursor=0,unit,cx,cy;
  function mesh(geo,c,x,y,z,w,h=w,d=w,a=0,tilt=0){
    if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.65}));
    const material=mats.get(c);
    if(!pool[cursor]){
      const o=new T.Mesh(geo,material);scene.add(o);pool.push(o);
    }
    const o=pool[cursor++];
    o.visible=true;o.geometry=geo;o.material=material;o.position.set(x,y,z);
    o.scale.set(w,h,d);o.rotation.set(tilt,0,a,'ZXY');
  }
  const box=(x,y,z,w,h,c,d=.24,a=0)=>mesh(cube,c,x,y,z,w,h,d,a);
  const key=(x,y,z,w,h,c,d=.42)=>mesh(cap,c,x,y,z,w,h,d);
  const dot=(x,y,z,r,c,d=.14)=>mesh(disk,c,x,y,z,r,r,d);
  const halo=(x,y,z,r,c)=>mesh(ring,c,x,y,z,r);
  const line=(x,y,u,v,z,w,c)=>box((x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y),w,c,.09,Math.atan2(v-y,u-x));
  const prize=(x,y,z,s)=>mesh(star,gold,x,y,z,s,s,s,.17*Math.sin(f.clock*4));
  function label(n,x,y,z,size=.83){
    const key=String(n);
    if(!mats.has(key)){
      const img=document.createElement('canvas');img.width=img.height=128;
      const ctx=img.getContext('2d');
      ctx.fillStyle='#fff';ctx.font='900 92px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(key,64,69);
      const map=new T.CanvasTexture(img);map.colorSpace=T.SRGBColorSpace;
      mats.set(key,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
    }
    mesh(plane,key,x,y,z,size);
  }
  function reef(){
    const t=f.clock;
    for(const s of [-1,1]){
      for(let i=0;i<5;i++){
        const x=s*(6.5+i*2.25);
        mesh(peak,0x116388,x,-4,-7,2.72,9+4*Math.cos(i*4),1);
        mesh(gem,0x12365d,x,-4,-6,2.8,3.9+Math.sin(i*2),1);
      }
      for(let i=0;i<6;i++){
        const x=s*(3.34+i*1.25),y=-5+.47*Math.cos(2*i);
        mesh(gem,0x104866,x,y,-4,1.68,1.09,.8);
        for(let k=0;k<3;k++){
          const u=x+(k-1)*.31;
          const h=1.4+.64*Math.cos(k+x);
          mesh(peak,k%2?0x15bd93:0x138b90,u,y+.51,-3,.25,h,.46,.28*Math.sin(t+u));
        }
        if(i%2){
          const c=i===1?0xff6554:0xff9e51;
          line(x,y,x,y+1.64,-2.5,.12,c);
          for(const j of [-1,1]){
            line(x,y+.58,x+.42*j,y+.91,-2.5,.12,c);
            line(x+.42*j,y+.87,x+.42*j,y+1.28,-2.5,.12,c);
          }
        }
      }
    }
    box(0,-15,-3,36,18,0x112747);
    range(16,i=>mesh(gem,0x122849,i*2-15,-6.24,-2,2,1.76+.46*Math.sin(i*7),1));
    range(26,i=>{
      const y=((i*6.7+t*(.34+i%3*.19))%16)-7;
      const x=9*Math.cos(i*67)+.12*Math.sin(t+i);
      halo(x,y,-3.4,.039+(i%4)*.024,0x7cefff);
    });
    range(7,i=>{
      const x=4.5*Math.sin(i*3.7)+.78*Math.cos(.51*t+i),y=1.44+Math.cos(i*2);
      mesh(gem,0x187395,x,y,-4,.34,.12,.07);
      mesh(peak,0x187395,x-.34,y,-4,.15,.24,.13,-pi/2);
    });
  }
  function dive(){
    const {angle,arm,winch}=r,t=f.clock;
    function chest(x,y,z){
      box(x,y-.09,z,1.44,.87,0x572841);
      box(x,y-.06,z+.21,1.29,.67,0xb95922);
      box(x,y+.32,z+.28,1.46,.39,gold);
      box(x,y+.51,z+.35,1.27,.09,yellow);
      for(const s of [-1,1])box(x+s*.49,y,z+.5,.13,1.02,gold);
      box(x,y+.09,z+.49,1.48,.11,ink);
      box(x,y,z+.66,.37,.41,yellow);
      dot(x,y+.02,z+.86,.084,ink);
      box(x,y-.09,z+.88,.075,.17,ink);
      const size=.055+.045*Math.sin(t*4+x);
      box(x+.42,y+.67,z+.62,size,size*4,white);
      box(x+.42,y+.67,z+.62,size*4,size,white);
    }
    for(const o of r.items){
      if(o.hit)continue;
      const {x,y}=o;
      if(o.mine){
        range(8,i=>{
          const u=i*pi/4;
          box(x+.53*Math.cos(u),y+.53*Math.sin(u),0,.35,.17,ink,.18,u);
        });
        mesh(ball,ink,x,y,.15,.56);
        halo(x,y,.53,.42,red);
        for(const s of [-1,1])line(x-.19,y-.19*s,x+.19,y+.19*s,.82,.11,red);
      }else chest(x,y,0);
    }
    const sin=Math.sin(angle),cos=Math.cos(angle);
    const x=arm*sin,y=3-arm*cos;
    if(!winch){
      const {length,target}=r.castPath();
      const color=!target?white:target.mine?red:yellow;
      for(let n=1.6;n<length;n+=.37)dot(n*sin,3-n*cos,1.16,.045,color);
      if(target)halo(target.x,target.y,1.09,(target.mine?.73:.91)+.035*Math.sin(t*7),color);
    }
    line(0,3,x,y,1.23,.116,ink);
    line(0,3,x,y,1.36,.045,white);
    if(r.cargo)chest(x,y-.33,1.4);
    for(const s of [-1,1]){
      const span=r.cargo?.74:.38;
      line(x,y+.24,x+s*span,y-.07,2.38,.12,ink);
      line(x+s*span,y-.06,x+s*span*.72,y-.47,2.39,.12,gold);
    }
    dot(x,y+.16,2.52,.18,gold);
    range(8,i=>{
      const age=(t*.91+i/8)%1;
      halo(-2-age*1.1,3.63+age*age*2+.12*Math.sin(i*9),1,.04+age*.09,0x96fbff);
    });
    // The winch is mounted under a little research sub.
    box(-1.54,3.65,1.39,.68,.31,ink);
    box(-1.86,3.65,1.55,.16,.91,red,.2,Math.sin(t*9)*.36);
    box(-.25,4.35,1.04,.17,.65,ink);box(-.13,4.65,1.05,.44,.17,ink);
    mesh(ball,gold,0,3.69,1.52,1.44,.77,.6);
    box(0,3.02,1.44,1.35,.16,ink);
    for(const u of [-.73,-.12,.66]){
      const radius=u===.66?.47:.24;
      dot(u,3.74,2.17,radius,ink);
      dot(u,3.74,2.32,radius*.76,blue);
      dot(u-.05,3.82,2.46,radius*.26,white);
    }
  }
  function backdrop(){
    if(theme==='reef'){reef();return}
    const night=['night','neon','space'].includes(theme);
    if(night){
      range(70,i=>dot(Math.sin(i*846.2)*17,Math.cos(i*3.14*.673)*10,-9,.016+.023*(1+Math.sin(i+f.clock*2)),white));
      dot(-6.84,3.42,-8,1.2,theme==='space'?0xf486aa:yellow);
      if(theme==='space')mesh(ring,0xf9a36e,-6.85,3.42,-7.8,1.93,.49,.48,.34,1.03);
      else dot(-6.5,3.8,-7,1.03,top);
    }else{
      dot(-6.2,3.7,-8,1.31,yellow);
      range(10,i=>{
        const x=((i*7.3+f.clock*.24)%34)-17,y=Math.sin(5*i)*3.4+3;
        box(x,y,-7,2,.22,white);box(x+.17,y+.2,-7,1.18,.33,white);
      });
    }
    range(29,i=>{
      const x=1.25*(i-14),y=Math.sin(i*12.93)*1.38-1.5;
      if(theme==='frost'||theme==='island'||theme==='space'){
        mesh(peak,far,x,y-3,-6,4,9,1);
        if(theme==='frost')mesh(peak,white,x,y+.48,-5,1.02,2.22,1);
      }else{
        box(x,y-4,-5,1.22,8,far);
        if(i%3===0)box(x,y,-5,.12,1.6,far);
        for(let j=0;j<5;j++)if((i+j)%3)box(x,y-.4-.61*j,-4,.66,.23,night?0x7883c2:bottom);
      }
    });
  }
  function pilot(x,y,c=gold){
    mesh(ball,c,x,y,.78,.56,.56,.43);
    box(x,y,.98,.88,.38,ink);
    box(x,y+.03,1.17,.68,.19,blue);
    box(x-.15,y+.05,1.25,.2,.12,white);
    box(x,y-.49,.68,.54,.19,c);
  }
  function rocket(x,y,burn){
    box(x,y-.2,.52,1.07,.5,red);
    mesh(peak,red,x,y+.48,.6,.38,.54,.37);
    box(x,y,.7,.72,.86,white);
    dot(x,y+.07,.94,.25,ink);dot(x,y+.07,1.06,.18,blue);
    if(burn)mesh(peak,gold,x,y-.75,.4,.34,.76+.1*Math.sin(f.clock*47),.24,pi);
  }
  function grid(){
    const ice=theme==='frost';
    if(m!=='sink'){
      box(0,-.14,-1.52,8.59,8.62,ink,.6);
      box(0,0,-1,8.44,8.44,ice?white:0x405589);
    }
    for(const i of r.cells){
      if(r.dead?.includes(i))continue;
      const [x,y]=xy(i),wall=r.walls.includes(i),goal=r.goals.indexOf(i);
      const road=m==='traffic'&&i>=5&&i<20;
      const base=ice?0x87ddf6:theme==='island'?0x34ad87:0x34416d;
      const color=wall?ink:m==='lights'?r.lights[i]?gold:ink:m==='paint'&&r.path.includes(i)?0xff6480:
        r.next===i?Math.sin(f.clock*11)>0?red:gold:road?0x353957:base;
      key(x,y,-.65,1.57,1.57,0x203055,.85);
      key(x,y,-.21,1.52,1.52,color,.38);
      if(wall){key(x,y,.34,1.4,1.44,ice?0x2254a7:0x161a34,.76);continue}
      if(road)box(x+.74,y+.79,0,.73,.07,white);
      if(m==='lights'){
        box(x,y,0,.09,1.39,0x423252);box(x,y,0,1.39,.09,0x423252);
      }
      if(m==='links'){
        if(!r.pipes[i]){dot(x,y,.12,.08,ink);continue}
        const c=r.live.has(i)?teal:i===4?gold:0xc2d3ec;
        range(4,j=>{
          const a=j*pi/2;
          if(r.pipes[i]&(1<<j))line(x,y,x+.81*Math.sin(a),y+.81*Math.cos(a),.14,.3,c);
        });
        dot(x,y,.22,.29,c);if(i===20||i===4)halo(x,y,.45,.53,c);
      }
      if(goal!==-1){
        const c=m==='twins'&&goal?blue:gold;halo(x,y,.22,.64,c);
        if(!['twins','push'].includes(m)){
          box(x-.23,y,.32,.09,.96,white);box(x+.08,y+.26,.34,.53,.41,red);
        }
      }
      if(r.crates.includes(i)){
        key(x,y,.35,1.14,1.13,0x974629,.72);box(x,y,.72,.96,.96,0xea8336);
        for(const s of [-1,1])line(x-.47,y-.47*s,x+.47,y+.47*s,.91,.14,yellow);
      }
      if(r.gem===i)mesh(gem,teal,x,y,.7,.59,.65,.48,f.clock);
      if(i===r.player&&!['twins','lights','links'].includes(m))pilot(x,y);
    }
    if(m==='twins'){
      const motion=r.motion;
      const t=motion&&!still?Math.min(1,(r.time-motion.start)/.105):1;
      for(const [j,index] of [r.player,r.twin].entries()){
        const [u,v]=xy(index),[a,b]=xy(motion?.from[j]??index);
        const x=u+(a-u)*(1-t)**2,y=v+(b-v)*(1-t)**2;
        const c=j?blue:gold;
        if(r.player===r.twin){
          dot(x+(j?.24:-.24),y,.42+j*.17,.38,c);
        }else{
          dot(x,y,.42,.44,c);
          range(8,k=>{const a=k*pi/4+f.clock;box(x+.55*Math.cos(a),y+.55*Math.sin(a),.46,.19,.09,c,.1,a)});
        }
      }
    }
    for(const g of r.guards||[]){
      const y=xy(g.row*5)[1];
      if(m==='sneak'){
        halo(g.next,y,.35,.45,gold);
        dot(g.x,y,.36,.61,red);box(g.x,y,.67,.91,.43,ink);dot(g.x,y,.93,.16,red);
      }else{
        key(g.x,y,.28,2,1,palette[g.row],.57);key(g.x,y,.69,1.2,.88,ink);box(g.x,y,.93,.68,.82,palette[g.row]);
        for(const s of [-1,1])box(g.x+.84*Math.sign(g.speed),y+.28*s,.67,.14,.25,yellow);
      }
    }
  }
  function highRise(){
    const last=r.tower.at(-1),h=-3.76+r.tower.length*.78;
    // Construction crane behind the stack, with a travelling hook.
    const mast=4.47,beam=Math.max(4.78,h+1.92);
    for(const s of [-1,1]){
      box(mast+s*.34,beam-11,-2.8,.12,22,0xe28522);
      box(-.34,beam+s*.19,-2.86,11.55,.13,gold);
      line(r.x+s*.14,beam-.28,r.x+s*.14,h+.78,-1,.048,ink);
      line(r.x,h+.87,r.x+s*last.w*.41,h+.36,-1,.063,ink);
    }
    range(21,i=>line(mast-.32,beam-i-1,mast+.32,beam-i,-2.9,.12,gold));
    range(21,i=>line(-6+i*.55,beam-.18,-5.45+i*.55,beam+.18,-2.87,.1,0xe28522));
    box(mast,beam-.58,-2.1,1.26,1.11,0xd5812c);
    box(mast,beam-.58,-1.86,1.1,.71,ink);
    box(mast-.16,beam-.52,-1.67,.6,.44,blue);
    box(r.x,beam,-1,1.01,.57,ink);
    box(r.x,beam,-.8,.73,.36,gold);
    box(r.x,h+.83,-.5,.55,.31,gold);
    box(0,-10.15,-.95,6.1,12,ink,2);
    for(const s of [-1,1]){
      box(s*2.86,-10.1,.19,.13,11.42,0x4a5c79);
      box(s*2.53,-10.1,.19,.06,11.42,0x4a5c79);
    }
    range(6,i=>box(0,-5.21-i*1.22,.22,4.3,.55,i%2?0x314569:0x2b3955));
    box(0,-4.29,.1,6.2,.25,0x3e4a72);
    function block(x,y,w,i,cap){
      const color=[0xed5147,0x20afd7,0xfba531,0x13bf9c,0xa071fa][i%5];
      box(x,y,-.52,w,.74,color,2.05);
      box(x,y+.32,.56,w,.09,cap?yellow:white);
      box(x,y-.32,.56,w,.09,ink);
      const windows=Math.floor(w/.54);
      for(let n=0;n<windows;n++){
        const u=x+(n-(windows-1)*.5)*w/windows;
        box(u,y,.63,.34,.41,ink);
        box(u,y+.049,.76,.23,.25,(n+i)%4===0?yellow:0x619bc9);
      }
    }
    r.tower.forEach((o,i)=>block(o.x,-3.76+i*.78,o.w,i,o.perfect));
    if(r.score<r.need)block(r.x,h,last.w,r.tower.length,Math.abs(r.x-last.x)<=r.snap);
    const age=r.time-(last.at??-1);
    if(age<.72&&!still){
      if(last.perfect){
        for(const s of [-1,1])range(3,i=>{
          prize(last.x+s*(last.w/2+age*(1+i*.56)),h-.78+age*(i*2+2)-5*age*age,1.13,.23*(1-age/.72));
        });
      }else{
        const d=last.trim;
        box(d.x+Math.sign(d.delta)*age,h-.78-12*age*age,1.1,Math.abs(d.delta),.7,0xe56037,.64,-d.delta*age*1.33);
      }
    }
  }
  function action(){
    const {x,y,time:t,items}=r;
    if(m==='salvage')dive();
    if(m==='fuel'){
      r.tanks.forEach((n,i)=>{
        const x=(i-1)*3;
        key(x,0,-.4,2.58,6.94,r.selected===i?gold:0x576482,1.16);
        box(x,0,.26,2.29,6.64,ink);
        range(8,j=>box(x,-2.8+j*.8,.55,1.97,.65,j<n?(n===4?teal:blue):0x2a3553));
        box(x,0,.79,2.63,.09,gold);
        label(n,x,4,.12,1.01);
      });
    }
    if(m==='balance'){
      key(0,0,-.32,9.8,1.37,ink,.94);box(0,0,.26,2.05,1.26,0x1caa83);
      box(r.angle*3.66,0,.53,.28,1.57,yellow);
      for(const i of [-1,1]){
        dot(i*3,-2.51,.2,1.06,ink,.76);
        for(const s of [-1,1])line(i*3.31,-2.51,i*2.77,-2.51+s*.56,.68,.19,white);
      }
      rocket(3.66*r.angle,2.35,true);
    }
    if(m==='countdown'){
      rocket(0,-2.51,r.f.active);
      dot(0,1,-.51,2.77,ink,1.33);halo(0,1,.24,2.59,t<3?teal:red);
      label(t<3?Math.ceil(5-t):'?',0,1,.56,3.46);
    }
    if(m==='debris'){
      for(const o of items)if(o.y<4.9&&o.y> -5.1&&!o.hit){
        mesh(gem,0xb06d95,o.x,o.y,.32,.78,.78,.65,t+o.x,.45);
        mesh(gem,0xfca465,o.x+.22,o.y+.11,.61,.32,.31,.36,-t,.36);
      }
      rocket(x,-2.95,true);
    }
    if(m==='shutter'){
      const lit=r.lightning;
      key(0,0,-3,10.6,8.3,ink,1.2);box(0,0,-2,9.35,7.05,lit?0xe1c6ff:0x394875);
      for(const side of [-1,1]){
        key(5*side,0,-1,.81,8.01,0x354065,3.81);
        key(0,3.8*side,-1,9.68,.62,0x354065,3.81);
      }
      range(15,i=>box((i-7)*.61,-2.85,-1,.58,1.12+Math.sin(i*9.7),ink));
      range(7,i=>mesh(ball,lit?white:0x252952,(i-3)*1.02,2.14+.26*Math.sin(i+t),0,.94,.85,.76));
      if(lit){
        line(.7,1.6,-.41,.02,.37,.37,gold);line(-.5,0,.47,0,.41,.29,gold);line(.39,0,-.65,-2,.39,.26,gold);
      }
      for(const i of [-1,1])for(const j of [-1,1]){
        box(3.8*i,2.67*j,.7,.87,.09,white);box(4.19*i,2.3*j,.7,.09,.76,white);
      }
      halo(0,0,.5,1.64,lit?teal:white);
    }
    if(m==='stack')highRise();
    if(m==='catch'){
      box(0,-4.16,0,12,.32,ink);
      for(const o of items){
        if(o.hit||Math.abs(o.y)>4.6)continue;
        if(o.bomb){
          dot(o.x,o.y,.23,.54,ink);halo(o.x,o.y,.34,.5,red);
          line(o.x,o.y+.47,o.x+.24,o.y+.74,.24,.12,ink);
          for(const s of [-1,1])line(o.x-.23,o.y-.23*s,o.x+.23,o.y+.23*s,.5,.12,red);
        }else prize(o.x,o.y,.32,.53);
      }
      key(x,-3.48,.03,2.05,.68,0xa04432,1.17);box(x,-3.13,.74,2.34,.22,gold);
      range(5,i=>box(x+(i-2)*.4,-3.5,.71,.29,.48,0xf28a34));
    }
    if(m==='beat'){
      key(0,0,-.48,4,9,ink,.94);
      for(const s of [-1,1]){
        box(2*s,0,.1,.09,9,blue);
        range(8,i=>box((2.4+i*.36)*s,-2.45,.17,.21,.32+Math.abs(Math.sin(t*4+i*.42))*2.3,palette[i%6]));
      }
      const hit=Math.abs(r.beat-t)<.22;
      box(0,-2.45,.2,4.67,.21,hit?teal:red);halo(0,-2.45,.39,.93,hit?teal:white);
      range(4,i=>{
        const h=(r.beat+i*r.period-t)*3.37-2.45;
        if(h<4.53&&i+r.score<r.need){
          dot(0,h,.51,.62,palette[(i+r.score)%6]);dot(0,h,.62,.42,ink);dot(0,h,.75,.17,white);
        }
      });
    }
    if(m==='flap'){
      for(const o of items){
        const u=o.pos-3;
        if(Math.abs(u)>6)continue;
        for(const s of [-1,1]){
          const h=o.offset+s*2.03;
          box(u,h+4*s,-.58,1.15,8,far,1.72);
          box(u,h+.14*s,-.54,1.42,.28,theme==='space'?red:teal,1.94);
          box(u-.37,h+4*s,.32,.16,7.4,top);
        }
      }
      mesh(ball,red,-3,y+.18,.33,.48,.56,.45);
      mesh(ball,yellow,-3,y+.18,.42,.2,.55,.42);
      box(-3,y-.43,.35,.42,.28,ink);
    }
    if(m==='lander'){
      key(0,-4.4,0,12,1.18,0x594676,2.2);
      box(r.pad,-3.75,.36,2.65,.31,gold);
      for(const s of [-1,1])box(r.pad+s*1.34,-3.48,.45,.17,.78,Math.abs(r.v)<=2.5?teal:red);
      box(-5.36,0,0,.52,7.1,ink);
      const h=Math.max(.01,r.fuel);box(-5.36,h/2-3.4,.26,.32,h,teal);
      rocket(x,y,r.thrust);
    }
    if(m==='cups'){
      key(0,-1.53,.55,10.42,.79,0x521837,8.23);
      key(0,-1.09,.55,10.28,.19,0x187976,8.08);
      for(const side of [-1,1])box(side*4.16,-3.46,.28,.58,3.32,0x521837,.67);
      if(t<1.3)prize(items[r.star].x,-.49,.59,.61);
      for(const o of items){
        // Shuffle in the plane of the felt; only lift for the initial reveal.
        const h=t<1.3?Math.min(1.6,(1.3-t)*6):0,z=.6-o.y*1.92;
        mesh(disk,0x105957,o.x,-.98,z,1.08,1.08,.028,0,pi/2);
        mesh(cup,red,o.x,h,z,1,1.86,1);
        mesh(cup,gold,o.x,h-.85,z,1.12,.21,1.12);
        mesh(cup,0xbe2439,o.x,h+.94,z,.74,.06,.74);
      }
    }
    if(m==='curl'){
      box(0,0,-.54,5.3,9.27,0xd6f6ff,.88);
      for(const s of [-1,1])box(2.57*s,0,-.24,.19,9.27,blue,.98);
      [1.67,1.25,.81,.4].forEach((s,i)=>dot(0,r.line,i*.025,s,[blue,white,red,white][i],.025));
      const ideal=(Math.sqrt(8*(r.line+3.6))-3.8)/4.8;
      box(3.48,0,0,.81,7.31,ink);box(3.48,7*ideal-3.5,.31,.79,1.29,gold);
      box(3.48,7*(r.power||0)-3.5,.62,1.21,.19,red);
      dot(0,y,.38,.59,ink,.51);dot(0,y,.67,.47,red);key(0,y,.84,.56,.2,white,.24);
    }
    if(['pairs','pop','sum','order'].includes(m)){
      const w=2*items.at(-1).x+2.77,h=2*items[0].y+2.88;
      key(0,0,-.87,w+.25,h+.25,ink,.84);
      key(0,0,-.42,w,h,m==='pop'?0x21986c:0x48568a,.42);
      items.forEach((o,i)=>{
        const {x,y,n}=o;
        if(m==='pop'){
          dot(x,y,-.03,.87,0x0b654a,.52);dot(x,y,.25,.68,ink);
          if(i===r.open){
            range(7,j=>dot(x+.53*Math.sin(j*pi*2/7+t),y+.53*Math.cos(j*pi*2/7+t),.43,.39,0xff6bad));
            dot(x,y,.68,.53,gold);dot(x-.17,y,.86,.07,ink);dot(x+.17,y,.86,.07,ink);
          }
        }else if(m==='pairs'){
          box(x,y+.79,0,.82,.45,ink);
          key(x,y,.14,1.77,1.66,o.shown?palette[n]:0x303666,.79);
          box(x,y,.58,1.35,1.27,o.hit?0x218668:ink);
          label(o.hit?'✓':o.shown?n+1:'?',x,y,.79,1.13);
        }else{
          const color=o.hit||o.on?teal:m==='order'?blue:0x9385dd;
          dot(x,y,.025,.99,ink,.55);halo(x,y,.31,.84,color);
          if(o.on||o.hit)dot(x,y,.38,.8,0x21726c);
          label(n,x,y,.57,1.28);
        }
      });
    }
    if(m==='wire'){
      key(0,0,-.61,10.89,8.62,ink,.92);
      for(const s of [-1,1])key(4*s,0,.45,1.77,8.08,0x414e75,1.23);
      r.wires.forEach((v,i)=>{
        const h=3-i*2,end=3-v*2,z=i*.32,c=palette[i];
        line(-3.8,h,3.86,end,z,.42,ink);line(-3.8,h,3.86,end,z+.1,.19,c);
        dot(-4,h,1.25,.54,c,.43);dot(4,end,1.25,.73,c,.43);dot(4,end,1.51,.47,ink);
        if(r.hot===i){halo(-4,h,1.59,.73+.08*Math.sin(8*t),white);dot(-4,h,1.68,.42,ink);label('!',-4,h,1.82)}
      });
    }
    if(['magnet','spot','dock'].includes(m)){
      if(m==='magnet'){
        range(4,i=>mesh(ring,i%2?red:0xff942c,0,0,0,.65+i*.17,.54+i*.14,.1,t*2+i*.2));
        for(const o of items)if(!o.hit)prize(o.x,o.y,.32,.47);
        box(x,y-.31,.5,1,.34,red);
        for(const s of [-1,1]){
          box(x+.34*s,y,.5,.32,.72,red);box(x+.34*s,y+.4,.51,.32,.24,white);
        }
      }else{
        const {x:u,y:v}=r.dest;
        if(m==='spot'){
          key(0,0,-.76,11.05,9.15,0x213059,1.08);
          for(let i=-4;i<=4;i++)box(i*1.14,0,-.19,.04,8.93,0x394779,.06);
          dot(u,v,0,1.65,0xfbb040);halo(u,v,.18,1.59,yellow);pilot(x,y,teal);
        }else{
          for(const side of [-1,1]){
            key(u+side*1.42,v,-.42,1.35,1.53,blue,.42);
            for(let i=-1;i<=1;i++)box(u+side*1.42,v+i*.45,-.17,1.3,.05,ink,.1);
          }
          dot(u,v,-.18,.98,ink,.86);halo(u,v,.32,.89,teal);rocket(x,y,r.f.active);
        }
      }
    }
    if(m==='echo'){
      box(0,0,-.51,10.34,4,ink,.71);
      range(4,i=>{
        const u=(i-1.5)*2.4,on=r.lit===i;
        key(u,0,on?.01:.16,2.18,3.3,on?white:palette[i],.91);
        dot(u,0,.71,.65,on?palette[i]:ink);label(i+1,u,0,.85,1.06);
        if(on)prize(u,2.6,.32,.46);
      });
      r.sequence.forEach((_,i)=>dot((i-(r.sequence.length-1)/2)*.67,-2.87,.2,.19,i<r.score?teal:white));
    }
    if(m==='rail'){
      const track=r.branch??r.track;
      range(7,i=>box(0,4.5-i*.6,-.22,1.16,.19,0x8c4139,.3));
      for(const s of [-1,1])line(s*.35,4.6,s*.35,.31,0,.12,ink);
      for(let i=-1;i<=1;i++){
        const u=i*3;
        range(5,j=>box(u*(j+1)/6,.31-3.31*(j+1)/6,-.23,1.12,.19,0x8c4139,.31,Math.atan(u/3.31)));
        for(const s of [-1,1])line(s*.35,.31,u+s*.35,-3,.1,.14,i===track?white:ink);
        key(u,-3.4,-.03,2.35,1.57,palette[i+1],.93);box(u,-3.35,.51,1.63,1.23,ink);
        label(i+2,u,-3.35,.74,1.24);
      }
      const u=track*3*Math.max(0,(.31-y)/3.31);
      key(u,y,.84,1.62,1.84,palette[r.station],.98);box(u,y,1.46,1.18,1.06,ink);
      label(r.station+1,u,y,1.72,1.15);
    }
  }
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function layout(){
    const w=innerWidth,h=innerHeight;
    const pad=w<=760?h<=510?112:174:h<=510?89:123;
    unit=Math.min(w/11.8,(h-pad-6)/9.9);
    cx=w/2;cy=(h+pad)/2;
    if(m==='salvage'){
      unit=Math.min(w/11.3,(h-pad)/10.95);
      cy+=unit*.19;
    }
    if(m==='stack'){
      unit=Math.min(w/12.4,(h-pad)/10.6);
      cy+=unit*.54;
    }
    if(m==='twins'){
      const controls=document.getElementById('sunPad').getBoundingClientRect();
      const wide=matchMedia('(min-aspect-ratio:5/4)').matches;
      const right=wide?controls.left-12:w,bottom=wide?h:controls.top-10;
      unit=Math.min(right/9.55,(bottom-pad)/9.55);
      cx=Math.min(w/2,right-4.65*unit);cy=(pad+bottom)/2;
    }
    // Keep the playfield centered below the HUD, even in short landscape windows.
    const distance=32;
    cam.aspect=w/h;
    cam.fov=2*Math.atan(h/(2*unit*distance))*180/pi;
    cam.rotation.set(pitch,yaw,0,'YXZ');
    cam.position.set(0,0,distance).applyQuaternion(cam.quaternion);
    cam.setViewOffset(w,h,w/2-cx,h/2-cy,w,h);
    cam.updateMatrixWorld();
  }
  return {
    point(x,y){
      // Intersect the actual faces of the controls, not the old screen-space grid.
      ray.setFromCamera(ndc.set(2*x/innerWidth-1,1-2*y/innerHeight),cam);
      if(!ray.ray.intersectPlane(pickPlane,hit))return {x:0,y:0};
      return {x:hit.x,y:hit.y};
    },
    draw(renderer){
      layout();cursor=0;backdrop();
      if(vault){vault.draw();label(r.need-r.score,0,0,1.61,1.44)}
      else if(r.grid)grid();
      else action();
      for(let i=cursor;i<pool.length;i++)pool[i].visible=false;
      renderer.clear();renderer.render(scene,cam);
    },
    dispose(){
      vault?.dispose();
      for(const geo of [cap,cup,cube,disk,ring,gem,ball,plane,peak,star])geo.dispose();
      for(const material of mats.values()){material.map?.dispose();material.dispose()}
      bg.dispose();
    }
  };
}
