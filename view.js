import {opening} from './opening.js';
import {rideView} from './ride-view.js';
import * as T from 'three';
import {Art,group,rng,dispose} from './art.js';
import {arcade} from './arcade.js';
import {clamp} from './game.js';

const ink=0x18243b,navy=0x303553,brass=0xd58c39,gold=0xffcd5d,trim=0xffeec6,red=0xea4937,green=0x127873,mint=0x61ffe1;
const tube=(a,c,x,y,z,r,h,n=12)=>a.cyl(c,x,y,z,r,r,h,n,Math.PI/2);
function label(scene,text,x,y,z,w,h,bg='#142338',fg='#ffd065'){
  const c=document.createElement('canvas');c.width=512;c.height=192;
  const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,512,192);
  ctx.fillStyle=fg;ctx.font='900 146px Arial';ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillText(text,256,104,470);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
  o.position.set(x,y,z);scene.add(o);
}
function lift(scene,z,num,start,checkpoint=false){
  const a=new Art(),b=new Art(),s=start?1:-1;
  a.box(ink,0,2.46,z+6*s,6.44,5.46,.27);
  a.box(navy,0,-.24,z+3*s,6.44,.45,6.15);
  a.box(ink,0,5.16,z+3*s,6.47,.5,6.38);
  for(let i=-4;i<=4;i++)a.box(i%2?navy:0x3e4960,i*.65,-.046,z+3*s,.64,.075,6);
  for(let j=0;j<3;j++){
    for(const k of [-1,1]){
      a.box(brass,k*1.97,.005,z+3*s,.051,.016,5.93);
      a.box(start?gold:mint,k*.231,.014,z+.5*s+j*.38,.587,.022,.145,0,-k*.53);
    }
  }
  for(const k of [-1,1]){
    a.box(green,k*3.08,2.49,z+3*s,.24,5,6.2);
    for(let i=0;i<5;i++){
      a.box(ink,k*2.94,2.48,z+s*(.66+i*1.15),.15,4.9,1.11);
      a.box(0x21585b,k*2.85,2.48,z+s*(.66+i*1.15),.05,4.76,1.01);
    }
    for(const y of [.3,1.11,4.46])a.box(brass,k*2.79,y,z+3*s,.17,.136,6);
    a.box(ink,k*2.75,2.6,z,.89,5.52,.74);
    a.box(brass,k*2.45,2.51,z+.39,.34,5.13,.24);
    a.box(0x955932,k*2.73,2.52,z+.39,.178,5.16,.18);
    b.box(start?0xffedb3:mint,k*2.389,2.48,z+.526,.075,4.99,.038);
    for(let i=0;i<13;i++)tube(a,gold,k*2.76,.22+i*.36,z+.52,.045,.057);
    a.box(ink,k*2.95,1.67,z+.55,.37,1.41,.15);
    for(let i=0;i<4;i++){
      tube(a,brass,k*2.95,1.18+i*.314,z+.62,.122,.08);
      tube(b,i===2?mint:i===3?red:0xeee1aa,k*2.95,1.18+i*.314,z+.684,.083,.044);
    }
  }
  a.box(green,0,4.6,z,6.56,1.67,.62);
  a.box(brass,0,3.83,z+.32,6.34,.15,.22);
  a.box(ink,0,4.51,z+.38,3.04,1.11,.15);
  a.box(brass,0,4.51,z+.47,2.91,1.026,.075);
  label(scene,start?String(num).padStart(2,'0'):checkpoint?'SAVE':'EXIT',0,4.5,z+.516,2.73,.923,'#182538',start||checkpoint?'#ffd057':'#64ffd3');
  for(let i=0;i<2;i++)b.box(0xffe6ab,0,4.84,z+(1+i*3)*s,3,.15,1.2);
  a.mesh(scene);b.mesh(scene,true);
  return [-1,1].map(k=>{
    a.box(0x257a76,0,1.87,0,2.39,3.74,.22);
    a.box(ink,k*1.157,1.87,0,.085,3.74,.32);
    for(const x of [-1.02,1.02])a.box(brass,x,1.87,.128,.042,3.65,.047);
    for(const y of [.26,3.49])a.box(brass,0,y,.128,2.04,.042,.047);
    for(const size of [1.26,1.12,.56])a.box(size===1.12?ink:gold,0,1.87,.23-size*.05,size,size,.035,0,0,.785);
    const door=a.mesh(scene);door.position.set(k*1.19,0,z);
    return door;
  });
}
function island(a,x,z,r,h,rand){
  a.cyl(0x564b69,x,h-r*.66,z,r,.37,r*1.3,8);
  a.cyl(0xab817c,x,h-r*.186,z,r*1.04,r*.82,r*.36,8);
  a.cyl(0x539262,x,h,z,r*1.06,r*1.03,.44,8);
  a.cyl(0x9fca62,x,h+.26,z,r*1.074,r*1.074,.18,8);
  for(let j=0;j<4;j++){
    const dx=x+Math.cos(j*2.1)*r*.75,dz=z+Math.sin(j*2.1)*r*.75;
    a.cyl(0x724143,dx,h+1.48,dz,.124,.235,2.83,7);
    for(let i=0;i<5;i++)a.rock([0xcb4873,0xef6690,0xff8aa1,0xff9fa6,0xffb6b3][i],dx+Math.sin(i*2)*.96,h+2.42+i*.32,dz+Math.cos(i*2)*.85,1.26,.89,1.3,rand()*3);
  }
  for(let j=0;j<8;j++){
    const xx=x+j*.38-1.4,zz=z+r*.95;
    a.box(j%2?0x63dcff:0x8deef9,xx,h-9.9,zz,.39,20,.29);
  }
  const tiers=r>4?3:1;
  for(let j=0;j<tiers;j++){
    const y=h+j*2.78,rad=r*.56-j*.23;
    a.cyl(0xb7423c,x,y+1.65,z,rad*.79,rad*.79,2.78,8);
    for(let n=0;n<8;n++){
      const f=n*Math.PI/4+.393,s=Math.sin(f),c=Math.cos(f);
      a.box(0xffd284,x+s*rad*.733,y+1.76,z+c*rad*.733,rad*.31,1.49,.13,0,f);
    }
    a.cyl(gold,x,y+3,z,rad*1.34,rad*1.37,.16,8);
    a.cyl(0x156369,x,y+3.54,z,rad*.6,rad*1.39,1.02,8);
    a.cyl(0x29847d,x,y+4.08,z,rad*.22,rad*.69,.46,8);
    a.cyl(brass,x,y+4.84,z,.02,.26,1.74,7);
  }
}
function backdrop(scene,f){
  const {kind,length:L}=f;
  const a=new Art(),rand=rng(717+f.s.index*71+f.s.part),sky=kind==='cloud',fire=kind==='laser',night=kind==='boss'||kind==='hunt'||kind==='storm';
  const haze=kind==='arcade'?0xffd0ab:night?0x685397:fire?0xff9d63:0xffebcc;
  scene.fog=new T.FogExp2(haze,.015);
  const dome=new T.Mesh(new T.SphereGeometry(125,36,20),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    uniforms:{top:{value:new T.Color(f.info.tint)},low:{value:new T.Color(haze)}},
    vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 d;uniform vec3 top;uniform vec3 low;void main(){
      vec3 v=normalize(d);float t=smoothstep(-.18,.48,v.y);
      float sun=pow(max(0.,dot(v,normalize(vec3(-.41,.26,-1.)))),55.);
      gl_FragColor=vec4(mix(low,top,t)+vec3(1.,.73,.28)*sun,1.);
      #include <colorspace_fragment>
    }`
  }));
  dome.renderOrder=9;scene.add(dome);
  const light=new T.DirectionalLight(0xffe5b4,2.15);light.position.set(-8,18,7);
  scene.add(light,new T.HemisphereLight(0xfff6ff,0xc5a5de,1.71));
  for(let n=0;n<135;n++){
    const x=rand()*106-53,z=rand()*(80+L)-45-L,y=rand()*9-17;
    a.rock(night?0x9a8cbe:fire?0xe86035:0xfffff8,x,y,z,5+rand()*6,2+rand()*4,7,rand()*3);
    if(n%4===0)a.rock(night?0xbeb1dc:0xfffbf6,x,rand()*18+22,-L-25-rand()*28,8,1.6,4,rand()*3);
  }
  for(const s of [-1,1]){
    for(let j=0;j<6+L/6.6;j++){
      const z=14-j*6.6,x=s*(16+rand()*17),h=rand()*22+8;
      a.cyl(sky?0x5e879b:night?0x46446e:0x74507b,x,h*.5-13,z,rand()*3+1,5,h,7);
    }
    if(sky){
      island(a,s*10,-9+(s>0?-4:3),4.52,s<0?-1.23:-3.26,rand);
      for(let z=-32;z>=-L-8;z-=22)island(a,s*13,z,5.6,s<0?1.74:-1.1,rand);
      island(a,s*14,6,3,-2,rand);
    }else{
      for(let j=0;j<2+L/5;j++){
        const x=s*(9+rand()*4),z=2-j*5,h=rand()*13+5;
        if(kind==='arcade'){
          const c=[0x205674,0x343369,0x285e71][j%3];
          a.box(c,x,h/2-6,z,4.5,h+10,4.44);
          a.box(ink,x,h-1,z,4.67,.6,4.59);
          a.box(f.info.tint,x,h-.67,z,4.71,.19,4.63);
          a.box(c,x,h,z,2.6,2.05,2.4);
          a.box(ink,x,h+2,z,.09,3,.09);
          a.rock(gold,x,h+3.5,z,.18,.2,.18);
          for(let n=0;n<12;n++){
            const light=(n+j)%3===0?0xffbe53:0x66e1e5;
            a.box(light,x,h-n*1.06-1.98,z,4.55,.32,4.49);
          }
        }else if(kind==='hunt'){
          a.cyl(j%2?0x2ad5e6:0xae63ef,x,h*.55-5,z,1.62,.62,h,5);
          a.cyl(j%2?0x86fff5:0xef9cfa,x,h*1.05-3,z,.02,1.62,4,5);
        }else{
          if(f.spec.setting==='dock')continue;
          a.cyl(navy,x,h*.5-7,z,1.6,1.6,h+10,12);
          for(let k=0;k<5;k++)a.cyl(k%2?ink:fire?0xff5d21:0x38cacf,x,h-k*.71,z,1.72,1.72,.32,12);
          a.cyl(ink,x,h+3,z,.046,.082,4);
          a.rock(red,x,h+5,z,.19,.19,.19);
        }
      }
    }
  }
  if(sky){
    for(let z=-4;z>-L;z-=12){
      for(const s of [-1,1]){
        const x=s*5.6;
        a.cyl(red,x,-.75,z,.19,.32,11,8);
        for(const y of [-1,3.96,4.74])a.cyl(brass,x,y,z,.27,.27,.29,8);
        a.rock(gold,x,5.1,z,.24,.28,.24);
        a.box(red,x+s*.71,2.5,z,1.16,3.2,.061);
        a.box(brass,x+s*.71,4.2,z,1.75,.11,.14);
        a.box(gold,x+s*.71,2.75,z+.04,.58,.58,.034,0,0,.785);
        a.box(red,x+s*.71,2.75,z+.07,.31,.31,.034,0,0,.785);
      }
      for(let j=-9;j<=9;j++){
        const x=j*.57,y=3.83+x*x*.026;
        a.box(ink,x,y,z,.61,.033,.031,0,0,x*.053);
        a.tri([red,gold,green][(j+9)%3],[x-.229,y-x*.012,z],[x+.229,y+x*.012,z],[x+.13,y-.5,z]);
      }
    }
  }else{
    a.box(ink,0,-.34,-L*.5,11,.63,L);
    const paving={
      vault:[0x212047,0x333169],foundry:[0x3e333d,0x503c44],dock:[0x2e5b72,0x33657c]
    }[f.spec.setting]??(f.spec.ice?[0x67cfea,0x97ceef]:[0x414767,0x525b75]);
    for(let j=0;j<L/3;j++)for(let k=-2;k<=2;k++){
      a.box(paving[(k+j)&1],k*2.19,-.05,-1.5-j*3,2.135,.1,2.95);
      a.box(0x95afc9,k*2.19,.006,-j*3-.29,.37,.01,.06);
    }
    for(const s of [-1,1]){
      for(let j=0;j<L/2;j++)a.box(ink,s*5.48,.62,-1-j*2,.21,1.56,.27);
      a.box(fire?red:mint,s*5.48,1.37,-L*.5,.18,.16,L);
      a.box(brass,s*5.48,.53,-L*.5,.14,.12,L);
    }
  }
  a.mesh(scene);
  return dome;
}
function blaster(){
  const touch=matchMedia('(any-pointer:coarse)').matches;
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(55,1,.01,6);
  scene.add(new T.HemisphereLight(0xffffef,0xa7a2dd,2.3));
  const sun=new T.DirectionalLight(0xffdfb5,1.81);sun.position.set(-2,4,2);scene.add(sun);
  const a=new Art(),b=new Art(),gun=group(scene);
  tube(a,ink,0,0,-.31,.081,.54,8);
  for(let i=0;i<5;i++)tube(b,mint,0,0,-.452+i*.042,.094,.018,10);
  for(const [z,c,r,l] of [[-.53,brass,.121,.104],[-.587,ink,.101,.051],[-.247,ink,.123,.065],[-.125,0xfff4d6,.144,.19],[-.015,green,.152,.069],[.03,brass,.142,.04],[.062,ink,.128,.043],[.091,navy,.103,.017]]){
    tube(a,c,0,0,z,r,l,10);
  }
  tube(b,mint,0,0,.107,.068,.01);
  tube(a,ink,0,0,.12,.05,.014);
  b.box(mint,0,0,.135,.044,.044,.012,0,0,.785);
  for(const k of [-1,1]){
    a.box(red,k*.12,.003,-.19,.07,.12,.328);
    a.box(gold,k*.12,.003,-.31,.079,.13,.035);
    a.box(ink,k*.064,.143,-.08,.042,.046,.148);
    b.box(mint,k*.064,.145,.002,.024,.014,.021);
  }
  a.box(ink,0,-.18,0,.134,.18,.145);
  for(let j=0;j<4;j++)a.box(0x5b383f,-.045,-.15-j*.038,.037,.149,.033,.152);
  a.box(ink,.052,-.214,.109,.191,.185,.145);
  a.box(brass,.068,-.264,.156,.214,.21,.081,.36,-.28);
  a.box(green,.12,-.352,.293,.233,.229,.257,.49,-.46);
  a.mesh(gun);b.mesh(gun,true);
  b.rock(0x7affff,0,0,-.7,.16,.16,.22);
  const flash=b.mesh(gun,true);
  return (renderer,p,t)=>{
    const r=renderer.domElement.clientWidth/renderer.domElement.clientHeight;
    cam.aspect=r;cam.updateProjectionMatrix();
    const compact=touch&&renderer.domElement.clientWidth<1050;
    gun.scale.setScalar(compact?clamp(r*.72,.345,.63):clamp(r*.71,.46,.825));
    gun.position.set(compact?Math.min(.216,r*.066):Math.min(.324,r*.205),-.252+.012*Math.sin(p.step)+.004*Math.sin(t*2),-.79+p.kick*.075);
    gun.rotation.set(.105+p.kick*.19,compact?.057:Math.min(.2,r*.151),-.092);
    flash.visible=p.kick>.55;
    renderer.clearDepth();renderer.render(scene,cam);
  };
}
function stage(f){
  const scene=new T.Scene(),sky=backdrop(scene,f);
  const start=lift(scene,0,f.s.index+1,true),end=lift(scene,-f.length,f.s.index+1,false,f.checkpoint);
  const a=new Art(),b=new Art(),updates=[];
  opening(scene,f,updates);
  let aperture=0;
  updates.push((dt,t)=>{
    aperture=clamp(aperture+dt*(f.gate?-1.55:1.55),0,1);
    for(let i=0;i<2;i++){
      start[i].position.x=(2*i-1)*(1.19+2.29*clamp(t*1.55,0,1));
      end[i].position.x=(2*i-1)*(1.19+2.29*aperture);
    }
  });
  for(const [i,tile] of f.tiles.entries()){
    const g=group(scene,tile.x,0,tile.z);
    const next=f.tiles[i+1]??{x:0,z:-f.length-1.5};
    const turn=Math.atan2(tile.x-next.x,tile.z-next.z);
    const jump=tile.z-next.z>4;
    a.box(0x653d41,0,-.38,0,3.55,.45,2.94);
    a.box(brass,0,-.228,0,3.62,.076,2.945);
    for(let j=-2;j<=2;j++){
      a.box((i+j)%2?0xd58145:0xe39750,0,-.114,j*.586,3.46,.21,.562);
      for(const s of [-1,1])a.cyl(ink,s*1.41,0,j*.586,.048,.048,.018,6);
    }
    for(const s of [-1,1]){
      a.box(green,s*1.706,-.05,0,.19,.18,2.89);
      a.box(gold,s*1.711,.04,0,.045,.026,2.89);
      for(let j=0;j<(jump?2:1);j++){
        const x=s*.34,z=.09-j*.45;
        a.box(jump?gold:trim,x*Math.cos(turn)+z*Math.sin(turn),.012,z*Math.cos(turn)-x*Math.sin(turn),
          .82,.015,.165,0,turn-s*.49);
      }
    }
    const slab=a.mesh(g);
    updates.push((dt,t)=>{
      const fall=Math.max(0,tile.age-(f.spec.decay||1.17));
      slab.material.emissive.setHex(tile.age?0x852210:0);
      g.position.y=tile.age?Math.sin(t*43)*.045-7*fall*fall:0;
      g.rotation.z=fall*(i%2?1:-1);
      g.visible=fall<2;
    });
  }
  for(const [i,gem] of f.gems.entries()){
    const root=group(scene,gem.x,1,gem.z);
    if(f.kind==='hunt'){
      for(let k=0;k<6;k++){
        const rim=i=>[.39*Math.sin(i*Math.PI/3),0,.39*Math.cos(i*Math.PI/3)];
        a.tri([0x56ffff,0xd9ffff,0x45e4ff][k%3],rim(k),rim(k+1),[0,.61,0]);
        a.tri([0x148aff,0x0bcde9,0x527dff][k%3],rim(k),rim(k+1),[0,-.56,0]);
      }
    }else{
      tube(a,brass,0,0,0,.39,.132,16);
      for(const s of [-1,1]){
        tube(a,gold,0,0,s*.075,.36,.044,16);
        tube(a,0xf79717,0,0,s*.106,.291,.031,16);
        for(let k=0;k<5;k++){
          const t=k*Math.PI*.4;
          a.tri(0xfffcac,[.243*Math.sin(t),.243*Math.cos(t),s*.13],[.143*Math.sin(t+1.74),.143*Math.cos(t+1.74),s*.13],[.143*Math.sin(t-1.74),.143*Math.cos(t-1.74),s*.13]);
        }
      }
    }
    a.mesh(root,true);
    updates.push((dt,t)=>{
      root.visible=!gem.taken;root.rotation.y=.91*Math.sin(t*2+i);
      root.position.y=gem.y+Math.sin(t*3+i)*.115;
    });
  }
  for(const e of f.enemies){
    const root=group(scene);root.scale.setScalar(e.boss?2.72:1);
    tube(a,ink,0,0,0,.668,.78,8);
    tube(a,e.boss?gold:red,0,0,.39,.63,.23,8);
    tube(a,ink,0,0,.535,.487,.125,12);
    tube(b,0xff452a,0,0,.617,.335,.057,12);
    tube(b,0xffec8c,0,0,.661,.159,.04,10);
    for(const s of [-1,1]){
      a.box(navy,s*.79,0,0,.44,.4,.65);
      a.box(0xf5ece0,s*.94,0,0,.27,1.17,.68,0,0,s*.19);
      a.box(red,s*1.07,-.588,0,.32,.19,.71);
      b.box(mint,s*1.07,-.72,0,.23,.12,.49);
      if(e.boss)a.cyl(gold,s*.46,.743,0,.012,.19,.76,6,0,0,-s*.54);
    }
    const shell=a.mesh(root);b.mesh(root,true);
    updates.push(()=>{
      root.visible=!!e.hp;root.position.set(e.x,e.y,e.z);
      root.rotation.y=Math.atan2(f.p.x-e.x,f.p.z-e.z);
      shell.material.emissive.setHex(e.flash?0x77ffff:e.cool<.47?0xa72100:0);
    });
  }
  for(const wall of f.walls){
    const root=group(scene,0,0,wall.z);
    for(const s of [-1,1]){
      const x=s*(wall.width/2+3.4);
      a.box(ink,x,1.43,0,6.8,2.86,.21);
      a.box(0xac273b,x,1.47,.12,6.68,2.55,.08);
      for(let i=0;i<9;i++)a.box(0xff7235,x+(i-4)*.67,1.44,.19,.29,2.62,.07,0,0,-s*.18);
      b.box(mint,s*wall.width/2,1.46,.24,.14,2.93,.12);
      for(const k of [-1,1])b.box(trim,s*(wall.width/2+.51),1.43+.19*k,.31,.54,.13,.05,0,0,s*k*.8);
    }
    b.box(mint,0,.024,0,wall.width,.043,.22);
    a.mesh(root);b.mesh(root,true);
    updates.push(()=>{root.position.x=wall.x});
  }
  if(f.spec.waves){
    const rows=[];
    updates.push(()=>{
      while(rows.length<f.waves.length){
        b.box(0xf33a5b,0,.42,0,11,.25,.24);
        b.box(0xffda7b,0,.43,.137,11,.092,.05);
        rows.push(b.mesh(scene,true));
      }
      rows.forEach((row,i)=>{row.visible=!!f.waves[i];if(row.visible)row.position.z=f.waves[i].z});
    });
  }
  for(const beam of f.beams){
    const root=group(scene,0,0,beam.z);
    b.box(0xff1e19,0,.422,0,10.95,.178,.154);
    b.box(0xfffab2,0,.422,0,11,.081,.166);
    for(const k of [-1,1])a.box(red,k*5.2,.39,0,.51,.83,.46);
    a.mesh(root);b.mesh(root,true);
    updates.push(()=>{root.position.z=beam.z});
  }
  if(f.trial)arcade(scene,f,label,updates);
  const bolts=[];
  const pulse=new T.IcosahedronGeometry(.223,1),fire=new T.MeshBasicMaterial({color:0xff421c});
  const debris=new T.BoxGeometry(.069,.13,.065),light=new T.MeshBasicMaterial({color:mint});
  const shine=new T.MeshBasicMaterial({color:0xffdb54});
  const particles=[];
  function particle(x,y,z,dx,dy,dz,life,material=light){
    const o=new T.Mesh(debris,material);o.position.set(x,y,z);scene.add(o);
    particles.push({o,dx,dy,dz,life});
  }
  return {
    scene,
    dispose(){dispose(scene);pulse.dispose();fire.dispose();debris.dispose();light.dispose();shine.dispose()},
    effect(event,e){
      const p=f.p;
      if(event==='coin'&&e){
        for(let i=0;i<12;i++){
          const theta=i*Math.PI/6;
          particle(e.x,e.y,e.z,Math.cos(theta)*2,1.45+Math.sin(theta)*2,-1.7,.32,f.kind==='hunt'?light:shine);
        }
      }
      if(event==='fire'){
        const dest=e||{x:p.x+Math.sin(p.yaw)*21,y:p.y+1.72+Math.tan(p.pitch)*21,z:p.z-Math.cos(p.yaw)*21};
        for(let i=0;i<21;i++){
          const t=i/21;
          particle(p.x+(dest.x-p.x)*t+.3*Math.cos(p.yaw)*(1-t),p.y+1.5+(dest.y-p.y-1.5)*t,p.z+(dest.z-p.z)*t+.3*Math.sin(p.yaw)*(1-t),0,0,0,.097);
        }
      }
      if(event==='pop')for(let i=0;i<32;i++)particle(e.x,e.y,e.z,(Math.random()-.5)*6,Math.random()*6,(Math.random()-.5)*6,.48);
    },
    update(cam,dt){
      const p=f.p;
      cam.position.set(p.x,p.y+1.72+.032*Math.sin(p.step),p.z);
      cam.rotation.set(p.pitch,-p.yaw,0,'YXZ');sky.position.copy(cam.position);
      for(const fn of updates)fn(dt,f.clock);
      while(bolts.length<f.shots.length){
        const o=new T.Mesh(pulse,fire);scene.add(o);bolts.push(o);
      }
      bolts.forEach((o,i)=>{const shot=f.shots[i];o.visible=!!shot;if(shot)o.position.set(shot.x,.88,shot.z)});
      for(let i=particles.length-1;i>=0;i--){
        const q=particles[i];q.life-=dt;
        if(q.life<=0){q.o.removeFromParent();particles.splice(i,1);continue}
        q.o.position.x+=q.dx*dt;q.o.position.y+=q.dy*dt;q.o.position.z+=q.dz*dt;q.dy-=dt*17;
      }
    }
  };
}
export function view(canvas){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  renderer.autoClear=false;
  const camera=new T.PerspectiveCamera(67,1,.05,185),drawGun=blaster();
  let quality=1,slow=0;
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    renderer.setPixelRatio(quality*Math.min(devicePixelRatio,1.5,Math.sqrt(1250000/(w*h))));
    renderer.setSize(w,h,false);
    camera.aspect=w/h;camera.fov=camera.aspect<1?82:69;camera.updateProjectionMatrix();
  }
  resize();window.addEventListener('resize',resize);
  let world;
  return {
    set(f){world?.dispose();world=f.ride?rideView(f):stage(f)},
    point(x,y){return world.point(x,y)},
    effect(...args){world.effect?.(...args)},
    draw(f,dt){
      slow=dt>.04?slow+1:Math.max(0,slow-1);
      if(slow>28&&quality>.74){quality-=.14;slow=0;resize()}
      if(f.ride){world.draw(renderer);return}
      world.update(camera,dt);
      renderer.clear();renderer.render(world.scene,camera);if(f.armed)drawGun(renderer,f.p,f.clock);
    }
  };
}
