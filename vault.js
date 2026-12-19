import * as T from 'three';
import {Art,group,dispose} from './art.js';

const steel=0x829cbc,shadow=0x253557,black=0x10182e,brass=0xf3a42e,chrome=0xd1ecf9;
const pi=Math.PI;

export function vaultView(scene,r){
  const root=group(scene),a=new Art();
  const disc=(color,z,radius,depth,x=0,y=0,n=64)=>
    a.cyl(color,x,y,z,radius,radius,depth,n,pi/2);
  // The door sits proud of its housing, with a gap for the sliding bolts.
  a.box(black,0,0,-1.95,13,11,1.5);
  for(const s of [-1,1]){
    a.box(shadow,s*6,0,-.5,1.4,11,1.4);
    a.box(steel,s*5.5,0,.16,.18,11,.2);
    for(let i=-5;i<=5;i++)a.box(brass,6*s,i,.24,.5,.29,.11,0,0,-.6);
    for(const j of [-1,1]){
      a.box(shadow,s*4.77,j*3.65,-.28,.86,1.45,1.2);
      a.cyl(steel,s*4.9,j*3.65,.26,.34,.34,1.38,16);
      for(const k of [-1,1])a.cyl(chrome,s*4.9,j*3.65+k*.53,.26,.37,.37,.15,16);
    }
  }
  a.box(steel,0,0,-.69,9.18,9.18,1.17);
  a.box(shadow,0,0,-.12,8.94,8.94,.28);
  for(const x of [-4,4])for(const y of [-4,4]){
    disc(black,.06,.36,.1,x,y,12);
    disc(chrome,.16,.24,.16,x,y,6);
    a.box(shadow,x,y,.25,.29,.07,.04,0,0,.7);
  }
  disc(black,.09,4.34,.23);
  disc(steel,.28,4.22,.34);
  disc(chrome,.46,4.06,.1);
  disc(black,.53,3.9,.1);
  disc(shadow,.61,2.75,.17);
  disc(steel,.72,2.52,.09);
  disc(black,.78,2.42,.1);
  for(let i=0;i<60;i++){
    const angle=i*pi/30,x=Math.cos(angle),y=Math.sin(angle),major=i%5===0;
    a.box(major?chrome:steel,x*3.43,y*3.43,.64,major?.66:.3,major?.105:.056,.09,0,0,angle);
    if(major)disc(shadow,.53,.078,.08,x*3.99,y*3.99,8);
  }
  a.mesh(root);

  const bolts=Array.from({length:r.need},(_,i)=>{
    const sign=i%2?1:-1,count=Math.ceil((r.need-i%2)/2);
    const y=(Math.floor(i/2)-(count-1)/2)*2.1;
    const bolt=group(root,0,y,-.57);
    a.cyl(chrome,sign*4.8,0,0,.37,.37,1.82,16,0,0,pi/2);
    a.cyl(brass,sign*5.18,0,0,.39,.39,.21,16,0,0,pi/2);
    a.mesh(bolt);
    const lamp=group(root,sign*4.25,y,.54);
    disc(black,-.21,.23,.6,0,0,12);a.mesh(lamp);
    disc(0xff3857,.12,.154,.09,0,0,12);
    const led=a.mesh(lamp,true);
    return {bolt,led,sign};
  });
  const arc=group(root);
  const band=new T.Shape();
  band.absarc(0,0,3.82,-r.halfArc,r.halfArc,false);
  band.absarc(0,0,2.91,r.halfArc,-r.halfArc,true);
  band.closePath();
  arc.add(new T.Mesh(new T.ExtrudeGeometry(band,{depth:.22,bevelEnabled:false}),
    new T.MeshStandardMaterial({color:0xffc21b,emissive:0x743500})));
  arc.position.z=.71;

  const hand=group(root);
  disc(shadow,.92,1.86,.15);
  for(let i=0;i<32;i++){
    const angle=i*pi/16;
    a.box(steel,1.81*Math.cos(angle),1.81*Math.sin(angle),1.04,.24,.17,.27,0,0,angle);
  }
  disc(chrome,1.09,1.71,.26);
  disc(shadow,1.24,1.52,.09);
  a.box(black,2.14,0,1.08,2.35,.34,.21);
  a.box(0xff244a,2.14,0,1.23,2.35,.22,.16);
  a.cyl(0xff244a,3.41,0,1.13,.01,.32,.64,4,0,0,-pi/2);
  a.box(0xfff6da,2.68,0,1.32,.67,.064,.035);
  disc(brass,1.37,1.08,.24);
  disc(black,1.52,.88,.1);
  a.mesh(hand);
  return {
    draw(){
      arc.rotation.z=r.zone;
      hand.rotation.z=r.angle;
      bolts.forEach(({bolt,led,sign},i)=>{
        const unlocked=i<r.score;
        const travel=i===r.score-1?1-(r.delay/.22)**2:1;
        bolt.position.x=unlocked?-sign*1.26*travel:0;
        led.material.color.setHex(unlocked?0x26ffbb:0xff3857);
      });
    },
    dispose(){dispose(root)}
  };
}
