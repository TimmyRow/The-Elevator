import * as T from 'three';
import {Art,group,shadow} from './art.js';
import {colors} from './trials.js';

const ink=0x14223d,gold=0xffbd36,cream=0xfff1b6,mint=0x44ffcb,red=0xff3441;
const lanes=[-1,0,1],paint=[0x197de9,0xffad18,0xe9327c];
const disc=(a,c,r,d,z=0)=>a.cyl(c,0,0,z,r,r,d,36,Math.PI/2);

export function arcade(scene,f,label,updates){
  const tr=f.trial,{mode,points}=tr;
  const a=new Art(),b=new Art();
  if(mode==='signal'){
    for(let z=0;z>=-f.length;z-=9){
      for(const k of [-1,1]){
        a.box(ink,k*5.2,2,z,.27,4,.27);
        a.box(ink,k*5.2,3.5,z,.99,2.8,.34);
        for(const [j,phase] of ['stop','wait','go'].entries()){
          b.cyl([red,gold,mint][j],k*5.2,4.36-j*.85,z+.21,.34,.34,.13,16,Math.PI/2);
          const lamp=b.mesh(scene,true);
          updates.push(()=>lamp.material.color.setHex(tr.phase===phase?0xffffff:0x404050));
        }
      }
      a.box(ink,0,4.94,z,10.8,.37,.39);
      b.box(cream,0,4.94,z+.21,9.7,.065,.08);
      b.mesh(scene,true);
    }
    a.mesh(scene);
  }
  for(const [i,o] of points.entries()){
    const root=group(scene,o.x,o.y||0,o.z);
    if(mode==='doors'){
      root.position.x=0;
      for(const k of lanes){
        const x=k*3.55;
        a.box(ink,x,3.36,0,3.55,1.41,.46);
        a.box(0x125764,x,3.36,.25,3.33,1.22,.11);
        for(const s of [-1,1]){
          a.box(ink,x+s*1.71,1.31,0,.16,2.72,.46);
          b.box(gold,x+s*1.71,1.31,.25,.06,2.72,.041);
        }
        b.box(mint,x,.026,0,3.17,.04,.48);
        b.box(mint,x,2.68,.27,3.17,.075,.04);
        label(root,o.labels[k+1],x,3.38,.34,2.52,1.04);
        label(root,o.labels[k+1],x,1.49,.12,1.46,.71);
      }
      a.mesh(root);b.mesh(root,true);
      updates.push(()=>root.visible=i>=tr.progress);
    }
    if(mode==='memory'){
      root.position.x=0;
      for(const k of lanes){
        const x=k*3.55;
        a.box(ink,x,.024,0,3.49,.046,2.5);
        for(const z of [-1.14,1.14])b.box(k===o.answer?mint:gold,x,.06,z,3.27,.033,.12);
        const glow=b.mesh(root,true);
        label(root,['L','C','R'][k+1],x,.68,0,1.5,.83);
        updates.push(()=>glow.material.color.setHex(tr.preview?0xffffff:0x22282b));
      }
      a.mesh(root);
      updates.push(()=>root.visible=i>=tr.progress);
    }
    if(mode==='charge'){
      for(const [c,r,y] of [[ink,1.28,.05],[gold,1.17,.12],[0x178b92,.96,.15]])a.cyl(c,0,y,0,r,r,.11,16);
      a.mesh(root);
      label(root,String(o.n),0,1.19,0,1.72,1.12);
      b.cyl(mint,0,.24,0,1.13,1.13,.13,16);
      const glow=b.mesh(root,true);
      updates.push((dt,t)=>{
        root.visible=i>=tr.progress;root.rotation.y=Math.atan2(f.p.x-o.x,f.p.z-o.z);
        glow.visible=i===tr.progress;glow.scale.setScalar(1.05+.092*Math.sin(t*6));
      });
    }
    if(mode==='hoops'){
      const mat=new T.MeshBasicMaterial({color:o.high?gold:mint});
      root.add(new T.Mesh(new T.TorusGeometry(1.58,.116,7,40),mat));
      for(let j=0;j<12;j++){
        const t=j*Math.PI/6;
        b.box(cream,1.58*Math.sin(t),1.58*Math.cos(t),0,.129,.257,.252,0,0,-t);
      }
      b.mesh(root,true);
      if(o.high){
        for(const k of [-1,1]){
          b.box(gold,k*.33,-1.81,.12,.89,.135,.126,0,0,-k*.67);
          a.box(0xca7723,k*1.4,-1.85,0,.15,2.22,.15);
        }
        b.mesh(root,true);a.mesh(root);
      }
      updates.push((dt,t)=>{root.visible=i>=tr.progress;root.rotation.z=o.high?0:t*.52});
    }
    if(mode==='roll'){
      a.cyl(red,0,0,0,1,1,1.9,12,Math.PI/2);
      for(const s of [-1,1]){
        a.cyl(ink,0,0,s*.86,1.05,1.05,.25,12,Math.PI/2);
        a.cyl(gold,0,0,s*.996,.87,.87,.064,12,Math.PI/2);
        for(const k of [-1,1])a.box(ink,0,0,s*1.05,.25,1.48,.1,0,0,k*.78);
      }
      a.mesh(root);root.position.y=1;
      const blob=shadow(scene,0,o.z,1.02,1.05);
      updates.push(()=>{root.position.x=o.x;root.rotation.z=-o.x;blob.position.x=o.x});
    }
    if(mode==='spin'){
      a.cyl(ink,0,.36,0,.45,.56,.72);
      b.cyl(gold,0,.76,0,.37,.37,.1);
      b.box(red,0,.38,0,11.4,.38,.33);
      for(let j=-6;j<=6;j++)b.box(cream,j*.84,.38,0,.25,.39,.34);
      a.mesh(root);b.mesh(root,true);
      updates.push(()=>root.rotation.y=o.rotation);
    }
    if(mode==='range'){
      disc(a,ink,.99,.34);
      a.mesh(root);
      disc(b,o.decoy?red:gold,.903,.062,.18);
      disc(b,cream,.701,.05,.223);
      disc(b,o.decoy?red:gold,.556,.047,.26);
      disc(b,ink,.378,.04,.30);
      if(o.decoy){
        for(const k of [-1,1])b.box(red,0,0,.35,.19,1.5,.045,0,0,k*.785);
      }else if(f.spec.rule==='chain')label(root,String(o.n),0,0,.34,.92,.62);
      else disc(b,o.decoy?red:mint,.225,.037,.332);
      const face=b.mesh(root,true);
      updates.push(()=>{
        root.position.x=o.x;root.visible=!o.hit&&!tr.done;
        face.material.color.setHex(f.spec.rule==='flash'&&!tr.valid(o)?0x393952:0xffffff);
      });
    }
  }
  if(mode==='range'){
    a.box(ink,0,.41,-3,11,.84,.27);b.box(gold,0,.87,-3,11,.095,.3);
    a.mesh(scene);b.mesh(scene,true);
  }
  if(tr.arena){
    const zone=group(scene);
    for(const z of [-.3,-12])b.box(gold,0,.03,z,11,.035,.15);
    for(const k of [-1,1]){
      a.box(ink,k*5.17,2.74,-12,.38,5.5,.38);
      b.box(mint,k*5.17,2.74,-11.77,.1,5.2,.07);
    }
    a.box(ink,0,5.4,-12,10.5,.36,.4);
    a.mesh(zone);b.mesh(zone,true);
    updates.push(()=>zone.visible=!tr.done);
    if(mode==='colors'){
      for(const k of lanes){
        const x=k*3.55,c=paint[k+1];
        a.box(c,x,.04,-6,3.49,.06,11.6);
        a.box(c,x,1.94,-12,3.47,3.85,.35);
        label(zone,colors[k+1].toUpperCase(),x,2,-11.78,3.09,1.12,'#172c41','#fff9cf');
        for(let i=0;i<k+2;i++)b.box(cream,x+(i-(k+1)/2)*.52,.106,-7,.34,.05,.34,0,.78);
      }
      a.mesh(zone);b.mesh(zone,true);
    }
    if(mode==='rain'){
      const ring=new T.Mesh(new T.RingGeometry(2.15,2.35,32),new T.MeshBasicMaterial({color:red,side:T.DoubleSide}));
      ring.rotation.x=-Math.PI/2;zone.add(ring);
      a.rock(0xbc3b32,0,0,0,1.73,1.8,1.7);
      a.rock(0xff8925,0,.98,0,1.61,2.45,1.61);
      const meteor=a.mesh(zone);
      updates.push(()=>{
        ring.visible=meteor.visible=tr.started;
        const {x,z}=tr.impact;
        ring.position.set(x,.068,z);
        ring.material.color.setHex(tr.left<.42?red:gold);
        meteor.position.set(x,1.65+14*(tr.left/tr.beat)**2,z);
      });
    }
    if(mode==='rope'){
      b.box(gold,0,.22,-12,10.48,.18,.2);b.mesh(zone,true);
      for(let j=-10;j<=10;j++)b.box(j%2?red:cream,j*.5,0,-12,.51,.25,.21);
      const rope=b.mesh(zone,true);
      updates.push(()=>rope.position.y=.32+4.46*tr.left/tr.beat);
    }
  }
  if(mode==='chase'){
    a.rock(0x593d4e,0,0,0,2.5,2.56,2.5,0,1);
    for(let j=-1;j<=1;j++)a.cyl(0xab4441,0,j,0,2.49,2.49,.21,12,0,0,Math.PI/2);
    const rock=a.mesh(scene);
    updates.push(()=>{rock.position.set(f.p.x,2.2,tr.threat);rock.rotation.x=-f.time*f.spec.pace/2.5});
  }
  if(mode==='flood'){
    const sea=new T.Mesh(new T.BoxGeometry(94,1,f.length+18),
      new T.MeshBasicMaterial({color:0x19cdfc,transparent:true,opacity:.57}));
    scene.add(sea);
    updates.push(()=>sea.position.set(0,-3.12+4.46*f.time/f.limit,-f.length/2));
  }
}
