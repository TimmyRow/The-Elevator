import * as T from 'three';
import {Art,group,shadow,rng,dispose} from './art.js';

const navy=0x142443,red=0xeb213d,blue=0x0766de,snow=0xf7fdff,gold=0xffae19;
const sides=[-1,1],pi=Math.PI;

function range(scene,round){
  const a=new Art(),random=rng(734+round);
  // Layered ridges with faceted snow caps stay on the horizon.
  for(let band=0;band<2;band++){
    for(let i=-5;i<=5;i++){
      const x=i*27+random()*13,z=-100+band*24;
      const y=(band?10:18)+random()*(band?14:18),w=21+random()*11;
      const tip=[x,y,z],ridge=[x-4,-6,z+10];
      const left=[x-w,-6,z],right=[x+w,-6,z];
      const edge=(p,t)=>p.map((v,j)=>tip[j]+(v-tip[j])*t);
      const cap=edge(ridge,.58),l=edge(left,.41),r=edge(right,.33);
      const light=band?0x8ebad8:0xaccae6,dark=band?0x4676ac:0x6290bf;
      a.tri(light,l,left,ridge);a.tri(light,l,ridge,cap);
      a.tri(dark,cap,ridge,right);a.tri(dark,cap,right,r);
      a.tri(snow,tip,l,cap);a.tri(0xc0deff,tip,cap,r);
    }
  }
  for(let i=0;i<17;i++){
    const x=random()*160-80,y=random()*26+12;
    a.rock(0xfffcf2,x,y,-97,9+random()*9,1.2,2);
    a.rock(0xfffcf2,x-3,y+1,-97,5,1.9,2);
  }
  const hills=a.mesh(scene,true);hills.material.fog=false;
  const disc=new T.Mesh(new T.CircleGeometry(5,32),new T.MeshBasicMaterial({color:0xffefb4,fog:false}));
  disc.position.set(-18,26,-88);scene.add(disc);
}

function pine(a,x,z,h){
  a.cyl(0x62414b,x,.64,z,.19,.24,1.4,6);
  for(let i=0;i<3;i++){
    const y=h*(.37+i*.225),w=h*(.24-.04*i);
    a.cyl(i?0x19736c:0x14495c,x,y,z,.01,w,h*.45,7);
    a.cyl(snow,x,y+h*.067,z,.01,w*.9,h*.41,7);
  }
  a.box(0xb2d7ed,x+h*.2,.015,z+.45,h*.75,.02,h*.17,0,-.37);
}

function chalet(a,x,z){
  a.box(0x88412d,x,1.34,z,4.6,2.7,5.65);
  for(let i=0;i<8;i++)a.box(0x5d322c,x,.26+i*.32,z,4.65,.075,5.71);
  for(const s of sides){
    a.box(0x5f2531,x+1.3*s,3.44,z,3.38,.41,6.46,0,0,-s*.57);
    a.box(snow,x+1.3*s,3.65,z,3.4,.35,6.49,0,0,-s*.57);
    for(const y of [-1.61,0,1.61]){
      a.box(navy,x+s*2.34,1.49,z+y,.13,1.23,1.1);
      a.box(0xffce51,x+s*2.42,1.49,z+y,.055,.91,.84);
      a.box(navy,x+s*2.47,1.49,z+y,.03,.99,.08);
    }
    a.box(0xffc762,x+s*1.28,1.42,z+2.89,.86,.97,.08);
  }
  a.tri(0x96422d,[x-2.3,2.68,z+2.85],[x,4.34,z+2.85],[x+2.3,2.68,z+2.85]);
  a.box(0x813f38,x+1.51,4.27,z,.61,1.8,.65);
  a.box(snow,x+1.51,5.17,z,.82,.25,.8);
}

function resort(scene,r){
  const a=new Art(),rand=rng(150+r.round),len=r.items.length*12+50;
  const slope=group(scene);
  a.box(0xd5edff,0,-.21,-len/2,120,.4,len+40);
  for(const s of sides){
    a.box(0x9ecae7,s*6.26,0,-len/2,.13,.015,len+30);
    for(let i=0;i<len;i+=3){
      const z=-i+2;
      a.rock(i%2?snow:0xc7e2f4,s*(8.8+rand()),-.17,z,2.5,1+rand()*.64,3.1);
      if(i%36===12)chalet(a,s*12,z);
      else pine(a,s*(8.74+rand()*4.3),z,3.5+rand()*5);
      if(i%6===0){
        pine(a,s*(14+rand()*6),z,7+rand()*6);
        a.cyl(red,s*6.8,.61,z,.067,.078,1.36,6);
        a.cyl(snow,s*6.8,.96,z,.077,.077,.21,6);
      }
      for(let j=0;j<4;j++){
        a.box(j%2?0xbcdff4:0xedfaff,s*(rand()*6),.008,z+rand()*3,.044,.012,.34+rand()*.82);
      }
    }
    for(let i=0;i<len;i+=12){
      a.box(0xed6548,s*6.84,.71,-i,.053,.1,12);
      a.box(0xed6548,s*6.84,.98,-i,.053,.1,12);
    }
  }
  for(let i=0;i<len;i+=42){
    a.box(0x3f5970,8.1,4,-i,.38,8,.39);
    a.box(0x34455d,7.42,8,-i,2.61,.29,.48);
  }
  a.box(navy,6.28,8.03,-len/2,.061,.066,len+36);
  a.mesh(slope);
  const cars=[];
  for(let i=0;i<5;i++){
    const car=group(scene,6.28,6.24,0);
    a.box(navy,0,1.41,0,.11,1.07,.12);
    a.box(red,0,0,0,2,1.76,1.67);
    a.box(0x203d63,0,.14,0,2.05,.91,1.73);
    a.box(0x6ac9eb,0,.3,.88,1.84,.42,.04);
    a.box(navy,0,.16,.89,.09,.95,.05);
    a.box(snow,0,.95,0,2.1,.18,1.81);
    a.mesh(car);cars.push(car);
  }
  return ()=>{
    slope.position.z=r.distance;
    cars.forEach((o,i)=>{o.position.z=5-((i*20+5+r.time*3)%100)});
  };
}

function racer(scene){
  const a=new Art(),root=group(scene),body=group(root,0,.53,0);
  for(const s of sides){
    const x=s*.235;
    a.box(navy,x,.067,0,.18,.095,2.36);
    a.box(red,x,.12,0,.19,.055,2.37);
    a.box(gold,x,.16,.9,.197,.036,.17);
    a.box(red,x,.18,-1.28,.19,.1,.36,.46);
    a.box(navy,x,.44,0,.26,.58,.3,-.29);
    a.box(blue,x,.65,-.02,.3,.39,.3,.9);
    a.box(snow,x,.235,0,.29,.22,.52);
    a.box(gold,x,.27,.12,.3,.19,.21);
  }
  a.mesh(root);
  a.rock(0xff541c,0,.54,0,.57,.65,.48,0,1);
  a.cyl(0xf69b10,0,.79,0,.46,.49,.25,10);
  a.box(0x921f2a,0,.56,.37,.62,.7,.3);
  a.box(0xfb3827,0,.61,.54,.57,.49,.16);
  a.box(snow,0,.62,.635,.3,.09,.02);a.box(snow,0,.62,.635,.09,.3,.02);
  a.cyl(navy,0,1.04,0,.41,.34,.26,10);
  a.rock(0x123154,0,1.34,0,.5,.46,.49,0,1);
  a.cyl(snow,0,1.41,0,.49,.49,.16,12);
  a.cyl(gold,0,1.42,0,.5,.5,.06,12);
  a.rock(blue,0,1.62,0,.42,.2,.41,0,1);
  for(const s of sides){
    a.box(0xf93d12,s*.59,.56,0,.32,.74,.38,0,0,s*.54);
    a.rock(navy,s*.83,.24,0,.22,.23,.23);
    a.box(0x3a5785,s*.98,-.08,.68,.045,.045,1.78,.44,s*.21);
    a.cyl(navy,s*1.14,-.4,1.32,.12,.12,.045,8);
  }
  a.mesh(body);
  const shade=shadow(scene,.35,0,1.04,.76,.22);
  return r=>{
    root.position.x=r.x;root.rotation.y=-.34*r.lean;
    body.rotation.z=-r.lean*.42;body.rotation.x=-.17+.024*Math.sin(r.distance*.92);
    shade.position.x=r.x+.35;
  };
}

function slalom(scene,r){
  const a=new Art();
  const gates=r.items.map((gate,i)=>{
    const root=group(scene,gate.offset,0,-gate.pos);
    const color=i%2?blue:red;
    for(const s of sides){
      const x=r.width*s;
      a.cyl(color,x,1.28,0,.064,.077,2.61,8);
      a.cyl(navy,x,.18,0,.12,.16,.39,8);
      a.cyl(snow,x,.78,0,.078,.078,.15,8);
      a.box(color,x+.58*s,2,0,1.15,1.01,.071);
      a.box(snow,x+.58*s,2,.046,.54,.54,.035,0,0,pi/4);
      a.box(color,x+.58*s,2,.072,.24,.24,.035,0,0,pi/4);
      a.rock(gold,x,2.59,0,.102,.102,.102);
      a.box(0x8bbad9,x+.54,.022,.14,1.19,.025,.08,0,-.25);
    }
    if(i===r.items.length-1){
      for(const s of sides)a.cyl(navy,r.width*s,3.16,0,.066,.066,1.31,8);
      a.box(gold,0,3.53,0,r.width*2+.34,.87,.16);
      const tile=r.width/5;
      for(let col=0;col<10;col++)for(const row of [-1,1]){
        a.box((col%2)===(row>0?1:0)?navy:snow,(col-4.5)*tile,3.53+row*tile/2,.1,tile,tile,.06);
      }
    }
    a.mesh(root);
    const line=new Art();
    for(let j=-3;j<=3;j++)line.box(0xffffff,j*r.width*.26,.03,0,r.width*.21,.035,.18);
    const marks=line.mesh(root,true);
    return ()=>{
      root.position.z=-gate.pos;
      root.visible=gate.pos> -1.25;
      marks.material.color.setHex(gate.hit?(gate.clear?0x21d287:red):color);
    };
  });
  return ()=>gates.forEach(update=>update());
}

// Keep a short strip of actual steering history behind the skis.
function tracks(scene,r){
  const n=44,vertices=new Float32Array(n*12),indices=[];
  for(let i=0;i<n-1;i++)for(const s of [0,2]){
    const j=4*i+s;
    indices.push(j,j+1,j+4,j+1,j+5,j+4);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.BufferAttribute(vertices,3));
  geometry.setIndex(indices);
  const trail=new T.Mesh(geometry,new T.MeshBasicMaterial({color:0x91bddc,side:T.DoubleSide}));
  trail.frustumCulled=false;scene.add(trail);
  let last=-1;
  return ()=>{
    if(r.distance===last)return;
    const dz=last<0?0:r.distance-last;
    last=r.distance;
    vertices.copyWithin(12,0,-12);
    for(let i=0;i<n;i++)for(let j=0;j<4;j++){
      const k=i*12+j*3;
      if(!i||!dz){
        vertices[k]=r.x+(j<2?-.23:.23)+(j%2?.039:-.039);
        vertices[k+1]=.028;vertices[k+2]=.36;
      }else vertices[k+2]+=dz;
    }
    geometry.attributes.position.needsUpdate=true;
  };
}

// Powder is a single draw call. Animate by distance so it stops on pause.
function powder(scene,r){
  const spray=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xffffff}),36);
  const flake=new T.Object3D(),rand=rng(218);
  const offsets=Array.from({length:spray.count},()=>[rand(),rand(),rand()]);
  spray.frustumCulled=false;scene.add(spray);
  return ()=>{
    const turn=Math.abs(r.lean);
    spray.visible=turn>.08;
    if(!spray.visible)return;
    offsets.forEach(([phase,width,height],i)=>{
      const age=(phase+r.distance*.33)%1;
      const x=r.x-Math.sign(r.lean)*(.25+age*(.5+width)*turn);
      flake.position.set(x,.13+age*(1-age)*height*3.7*turn,.68+age*2.3);
      flake.scale.setScalar((1-age)*(.041+.077*height)*turn);
      flake.updateMatrix();spray.setMatrixAt(i,flake.matrix);
    });
    spray.instanceMatrix.needsUpdate=true;
  };
}

export function alpineView(f){
  const r=f.ride,scene=new T.Scene(),cam=new T.PerspectiveCamera(58,1,.1,170);
  const sky=document.createElement('canvas');sky.width=2;sky.height=256;
  const ctx=sky.getContext('2d'),grad=ctx.createLinearGradient(0,0,0,256);
  grad.addColorStop(0,['#2178d7','#475cbd','#29427c'][r.round]);
  grad.addColorStop(.4,['#cbf8ff','#ffcb90','#9ee8ff'][r.round]);
  grad.addColorStop(1,'#d5efff');ctx.fillStyle=grad;ctx.fillRect(0,0,2,256);
  scene.background=new T.CanvasTexture(sky);scene.background.colorSpace=T.SRGBColorSpace;
  scene.fog=new T.Fog(0xc9ebff,19,73);
  const sun=new T.DirectionalLight(0xfff6d9,1.87);sun.position.set(-7,10,5);
  scene.add(sun,new T.HemisphereLight(0xe9f7ff,0xa4beec,1.83));
  range(scene,r.round);
  const course=resort(scene,r),gates=slalom(scene,r),player=racer(scene),mark=tracks(scene,r),spray=powder(scene,r);
  return {
    point(x){return {x:(x/innerWidth-.5)*11,y:0}},
    draw(renderer){
      const aspect=innerWidth/innerHeight,portrait=aspect<.95;
      cam.aspect=aspect;cam.fov=portrait?76:59;
      cam.position.set(r.x*(portrait?.58:.38),portrait?6.35:4.27,portrait?9.4:innerHeight<510?7.68:6.95);
      cam.rotation.x=innerHeight<510?-.17:portrait?-.2:-.23;
      cam.updateProjectionMatrix();
      course();gates();player(r);mark();spray();
      renderer.clear();renderer.render(scene,cam);
    },
    dispose(){scene.background.dispose();dispose(scene)}
  };
}
