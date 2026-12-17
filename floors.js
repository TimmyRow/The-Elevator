// Each section ends at a save lift except the last, which leads to the shop.
const bridge=(path,extra={})=>({kind:'cloud',path,goal:'Cross the collapsing bridge',...extra});
const lasers=(beams,extra={})=>({kind:'laser',goal:'Jump the laser beams',beams,...extra});
const gems=(route,extra={})=>({kind:'hunt',goal:'Collect the crystals',route,...extra});
const drones=(count,extra={})=>({kind:'swarm',goal:'Shoot the drones',count,...extra});
const duel=(boss,hp,spread,extra={})=>({kind:'boss',goal:'Destroy '+boss,boss,hp,spread,...extra});
const dodge=(walls,extra={})=>({kind:'dodge',goal:'Slip through the gaps',walls,...extra});
const survive=(duration,extra={})=>({kind:'storm',goal:'Dodge the barrage',duration,...extra});
const floor=(name,tint,...parts)=>({name,tint,parts});
const left=[0,0,-1.4,-2.5,-1.1,.4,1.9,2.4,1.1,0];
const braid=[0,1.5,3,1.6,0,-1.6,-3,-1.5,0,1.55,3,1.5,0,-1.5,-3,-1.5,0];
const steps=[0,0,null,0,1.5,2,2,null,2,.5,-1,-1,null,-1,0,0];
const reverse=path=>path.map(x=>x===null?null:-x);
export const floors=[
  floor('Skybreak',0x178bfa,bridge(left)),
  floor('Crystal Vault',0x391372,gems([-2,2,-3,3,-2,2,0])),
  floor('Hot Wire',0xce4140,lasers([5,12,19,26])),
  floor('Drone Dock',0x1b8dbc,drones(5)),
  floor('Gatekeeper',0x761652,duel('Gatekeeper',38,1)),
  floor('Sidewinder',0x0c9175,dodge([-3,3,-3,3,0],{length:39})),
  floor('Cloud Hop',0x2a77f1,bridge(steps,{goal:'Jump the missing planks',decay:1.55})),
  floor('Gold Rush',0xe67b27,gems([0,3,3,0,-3,-3,0,3,0],{length:42,limit:15})),
  floor('Pulse Works',0xdf2541,lasers([6,13,20,27,34],{length:39,motion:1}),
    lasers([4,10,16,22,28],{motion:1.35})),
  floor('Twin Suns',0xc73a73,drones(6,{length:42,fast:true}),
    duel('Twin Suns',68,2,{escorts:2})),
  floor('Low Orbit',0x614bdf,bridge([0,0,null,0,1.4,1.5,null,1.5,0,-1.5,-1.5,null,-1.5,0,0],
    {float:true,goal:'Low gravity • jump the gaps'})),
  floor('Red Alert',0x96284c,survive(16),dodge([3,-3,0,3,-3],{length:42,limit:13})),
  floor('Gem Heist',0x204fb3,gems([-3,2,3,-2,0,-3,3,0],{length:48,beams:[11,24,36]}),
    gems([3,0,-3,0,3,-2,2,0],{length:45,limit:14,beams:[9,21,33]})),
  floor('Crossfire',0x0a948c,drones(7,{length:48,beams:[10,22,36]}),
    drones(6,{fast:true,motion:1,length:42,beams:[8,19,31]})),
  floor('Iron Crown',0x6238af,dodge([-3,0,3,0,-3,0,3],{length:51,swing:1.05}),
    duel('Iron Crown',108,2,{waves:true})),
  floor('Flash Step',0xd64761,bridge(braid,{decay:.79,limit:13}),
    bridge(reverse(braid),{decay:.72,limit:12,beams:[10,22,34,46]})),
  floor('Night Shift',0x202758,survive(18,{waves:true}),gems([3,-2,3,-3,0,-2,3,0],{length:45,storm:true})),
  floor('The Squeeze',0xf28a35,dodge([-3,0,3,0,-3,0,3],{length:54,width:2.8,swing:1.25}),
    dodge([2,-2,2,-2,2,-2],{length:54,width:2.8,beams:[8,17,26,35,44]})),
  floor('Drop Zone',0x149cce,bridge(reverse(steps),{decay:.91,goal:'Jump the gaps'}),
    drones(8,{length:54,fast:true}),bridge(steps,{decay:.81,limit:12,goal:'Race the gaps'})),
  floor('The Swarm',0xd52f60,drones(9,{length:57,fast:true,beams:[14,28,42]}),
    survive(21,{waves:true}),duel('Hive Mind',122,3,{escorts:3})),
  floor('Sunset Run',0xff6949,lasers([6,12,18,24,30,36,42,48,54],{length:60,limit:14}),
    dodge([-3,3,-3,3,-3,3,-3,3],{length:66,limit:19,width:2.9}),
    gems([-3,3,-3,3,-3,3,-3,3,0],{length:60,limit:19})),
  floor('Black Ice',0x278fbb,dodge([2,-2,2,-2,0,2,-2],{length:57,ice:true,goal:'Slide through the gates'}),
    gems([-3,0,3,0,-3,0,3,0],{length:51,ice:true,beams:[11,23,35,47]})),
  floor('Freefall',0x9839b9,bridge([...steps,...reverse(steps)],{float:true,goal:'Low gravity • clear the gaps'}),
    bridge(braid,{float:true,beams:[7,19,31,43],decay:.85}),
    bridge([...reverse(left),...braid],{decay:.73,limit:18})),
  floor('Lockdown',0xac2746,drones(10,{length:66,fast:true,beams:[10,22,34,46,58]}),
    dodge([2,-2,2,-2,0,2,-2,0],{length:72,width:2.7,swing:1.25,limit:19}),
    survive(25,{waves:true,rapid:true})),
  floor('The Warden',0x4d1971,bridge([...left,...reverse(steps)],{decay:.88,goal:'Jump the gaps to the core'}),
    gems([-3,2,-3,3,-2,3,-3,0],{length:54,storm:true,beams:[13,31,43]}),
    drones(8,{fast:true,length:51,motion:1.2,beams:[8,22,36]}),
    duel('the Warden',195,3,{waves:true,escorts:3,rapid:true}))
];
