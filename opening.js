import {Art,group,rng,shadow} from './art.js';

const ink=0x142339,teal=0x107477,gold=0xffc457,red=0xdf3935,cream=0xffedbe;
const sides=[-1,1],pi=Math.PI;

// All scenery stays outside the playable lane. Only moving parts have their own meshes.
function festival(scene,f,updates,a,glow){
  for(const side of sides)for(let j=0;j<3;j++){
    const x=side*4.57,z=-4-j*12;
    a.box(ink,x,3.6,z,.035,.74,.035);
    a.cyl(red,x,2.98,z,.36,.36,.59,10);
    for(const s of sides){
      a.cyl(red,x,2.98+s*.36,z,s>0?.2:.36,s>0?.36:.2,.15,10);
      a.cyl(ink,x,2.98+s*.46,z,.23,.23,.09,10);
      glow.cyl(gold,x,2.98+s*.24,z,.366,.366,.045,10);
    }
    glow.box(cream,x-side*.24,2.98,z+.31,.23,.23,.02,0,-side*.75,pi/4);
    a.cyl(gold,x,2.34,z,.025,.055,.37);
    a.cyl(red,x,2.09,z,.06,.114,.25);
  }
  const random=rng(417);
  for(let band=0;band<3;band++){
    for(let n=0;n<38;n++){
      const x=random()*21-10.5,y=random()*9,z=-random()*f.length;
      a.rock(n%2?0xff9fb8:0xffdfdd,x,y,z,.09,.034,.067,random()*pi);
    }
    const petals=a.mesh(scene,true);
    updates.push((dt,t)=>{
      petals.position.x=1.55*Math.sin(.57*t+band*2);
      petals.position.y=-(t*(.62+.1*band)+band*3)%9;
    });
  }
}

function vault(scene,f,updates,a,glow){
  const amethyst=0x502684,edge=0xc28dff;
  for(const side of sides){
    for(let i=0;i<4;i++){
      const x=side*5.9,z=-2-i*8;
      a.box(ink,x,2.3,z,1.16,6.5,1.41);
      a.box(amethyst,x,3.2,z,1.37,4.27,1.52);
      glow.box(edge,x-side*.69,3.23,z,.06,3.92,.22);
      for(const y of [1.4,4.9])a.box(gold,x,y,z,1.48,.14,1.65);
      for(const layer of [0,1]){
        const c=layer?amethyst:ink;
        a.box(c,side*3.04,6.48,z,6.86,layer?.66:1.07,layer?1.45:1.26,0,0,-side*.48);
      }
      glow.box(edge,side*3.04,6.48,z,6.72,.065,1.48,0,0,-side*.48);
      a.box(gold,side*4.93,3.76,z+.8,.81,.81,.16,0,0,pi/4);
      glow.box(0x71ffff,side*4.93,3.76,z+.91,.51,.51,.1,0,0,pi/4);
      if(side===1){
        a.box(ink,0,7.8,z,1.65,1.65,1.78,0,0,pi/4);
        glow.box(edge,0,7.8,z+.91,1.36,1.36,.06,0,0,pi/4);
        a.box(amethyst,0,7.8,z+.99,1.16,1.16,.13,0,0,pi/4);
        glow.cyl(0x80fff9,0,6.5,z,.57,.01,1.7,5);
      }
    }
    for(let j=0;j<11;j++){
      const z=-j*3;
      glow.box(edge,side*4.74,.018,z,.06,.02,2.55);
      glow.box(cream,side*4.74,.019,z-1.47,.23,.024,.23,0,pi/4);
    }
  }
  // Light each socket as the corresponding crystal is collected.
  for(const gem of f.gems){
    a.cyl(0x120b39,gem.x,.016,gem.z,.95,.95,.031,8);
    const ring=new Art();
    for(let k=0;k<8;k++){
      const u=k*pi/4;
      ring.box(0xffffff,.81*Math.sin(u),0,.81*Math.cos(u),.54,.02,.095,0,u);
    }
    const socket=ring.mesh(scene,true);socket.position.set(gem.x,.052,gem.z);
    updates.push((dt,t)=>{
      socket.material.color.setHex(gem.taken?0x43ffc3:0x6ddfff);
      socket.scale.setScalar(gem.taken?.52:.96+.08*Math.sin(4*t));
    });
  }
}

function foundry(scene,f,updates,a,glow){
  for(const s of sides){
    for(let i=0;i<4;i++){
      const z=-5-7*i;
      a.box(ink,s*5.7,2.1,z,.95,5.57,1.3);
      a.box(0xad3d25,s*5.69,2.3,z,.84,4.12,1.44);
      for(let k=0;k<4;k++)glow.box(0xff8830,s*5.68,2+k*.56,z+.745,.49,.24,.08);
      a.box(ink,s*4.82,5.32,z,3.72,.68,1.28,0,0,s*-.78);
      a.box(0xda6323,s*4.82,5.32,z,3.9,.32,1.39,0,0,s*-.78);
      a.box(ink,s*3.6,6.52,z,1.19,.86,1.48);
      if(s===1){
        a.box(ink,0,6.51,z,7.2,.83,1.02);
        for(let j=-3;j<=3;j++)glow.box(gold,j,6.46,z+.54,.64,.29,.05,0,0,-.38);
      }
      a.cyl(ink,s*8,2.41,z-2.8,2.52,2.52,.56,18,pi/2);
      glow.cyl(0xff8132,s*8,2.41,z-2.46,2.16,2.16,.08,18,pi/2);
      const rotor=new Art();
      for(let k=0;k<6;k++){
        const u=k*pi/3;
        rotor.box(0x412c3e,Math.cos(u)*1.19,Math.sin(u)*1.19,0,1.75,.6,.18,0,0,u+.27);
      }
      rotor.cyl(ink,0,0,0,.6,.6,.52,10,pi/2);
      const fan=rotor.mesh(scene);fan.position.set(s*8,2.41,z-2.25);
      updates.push((dt,t)=>{fan.rotation.z=s*t*1.13});
    }
    for(let j=0;j<51;j++){
      a.box(j%2?0xf7a331:ink,s*4.94,.014,-j*.59,.66,.027,.59,0,-s*.41);
    }
  }
  for(const beam of f.beams){
    // At running speed, this band puts the top of a jump above the wire.
    const z=beam.z+2.36;
    for(let j=-2;j<=2;j++)for(const s of sides){
      glow.box(0xffd964,j*1.86+s*.32,.026,z,.77,.032,.14,0,-s*.52);
    }
    a.box(0x8f2624,0,.018,beam.z,10.29,.021,.53);
    for(const side of sides){
      a.box(ink,side*5,.67,beam.z,.69,1.31,.85);
      a.box(0xf04e28,side*5,.72,beam.z,.74,.85,.89);
      glow.box(cream,side*5,.8,beam.z+.46,.38,.18,.05);
    }
  }
}

function dock(scene,f,updates,a,glow){
  for(const s of sides){
    for(let i=0;i<8;i++){
      const z=-i*4;
      a.box(cream,s*3.68,.018,z,.15,.023,2.93);
      a.box(gold,s*4.04,.018,z,.49,.023,.72);
      a.box(teal,s*5.55,1.05,z,.44,2.54,.42);
      glow.box(0x92fff2,s*5.55,2.34,z,.34,.28,.34);
    }
    const zeppelin=group(scene,s*10,5,s===1?-22:-14);
    const hull=new Art(),stripe=s===1?red:teal;
    const profile=[.02,1.25,1.98,2.46,2.61,2.61,2.45,2.16,1.68,1.1,.15];
    for(let i=0;i<10;i++){
      hull.cyl([0,3,6,9].includes(i)?stripe:cream,0,0,5.4-1.2*i,profile[i],profile[i+1],1.2,12,pi/2);
    }
    for(const j of [-1,1]){
      hull.box(stripe,0,j*1.79,-4.6,.14,2.57,2.1,-j*.38);
      hull.box(ink,0,-2.63,j*1.71,.25,2.31,.25,j*.35);
    }
    hull.box(0x804137,0,-3.06,0,2.11,1.39,4.51);
    hull.box(gold,0,-3.63,0,2.23,.18,4.58);
    for(let i=-2;i<=2;i++)hull.box(0x79eafa,0,-2.94,i*.78,2.14,.53,.52);
    hull.mesh(zeppelin);
    const rotor=new Art();
    rotor.box(ink,0,0,0,3.52,.18,.2);
    rotor.cyl(gold,0,0,0,.33,.33,.67,10,pi/2);
    const prop=rotor.mesh(zeppelin);prop.position.z=6;
    zeppelin.rotation.y=s*.75;
    updates.push((dt,t)=>{
      zeppelin.position.y=5.47+.44*Math.sin(t+s);
      prop.rotation.z=4*t*s;
    });
  }
  for(const e of f.enemies){
    const shade=shadow(scene,e.x,e.z,1.08,.51);
    const leds=[];
    for(let i=0;i<e.max;i++){
      const light=new Art();
      light.box(0xffffff,0,0,0,.27,.094,.1);
      leds.push(light.mesh(scene,true));
    }
    updates.push(()=>{
      shade.visible=e.hp>0;shade.position.x=e.x;
      leds.forEach((led,i)=>{
        led.visible=e.hp>0&&e.hp<e.max;
        led.position.set(e.x+(i-(e.max-1)/2)*.33,e.y+1.09,e.z);
        led.material.color.setHex(i>=e.hp?0x313243:0xffdc75);
      });
    });
  }
}

const settings={festival,vault,foundry,dock};
export function opening(scene,f,updates){
  const build=settings[f.spec.setting];
  if(!build)return;
  const a=new Art(),glow=new Art();
  build(scene,f,updates,a,glow);
  a.mesh(scene);glow.mesh(scene,true);
}
