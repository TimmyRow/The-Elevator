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
const trial=(mode,goal,length,extra={})=>({kind:'arcade',mode,goal,length,...extra});
const light=(length,extra={})=>trial('signal','Freeze on red',length,extra);
const doors=(rule,answers,extra={})=>trial('doors',rule==='odd'?'Pick the odd symbol':'Choose the answer',answers.length*9+6,{rule,answers,...extra});
const hoops=(lanes,extra={})=>trial('hoops','Pass through every hoop',lanes.length*6+6,{lanes,...extra});
const range=(rule,goal,n,limit)=>trial('range',goal,30,{rule,n,limit});
const colors=(sequence,beat,extra={})=>trial('colors','Stand on the called color',30,{sequence,beat,...extra});
const memory=path=>trial('memory','Remember the safe lanes',path.length*6+6,{lanes:path});
const escape=(path,pace)=>bridge(path,{mode:'chase',goal:'Outrun the boulder',pace});
const strikes=(rounds,extra={})=>trial('rain','Escape the impact zones',30,{rounds,...extra});
const charge=(sequence,extra={})=>trial('charge','Power the numbered pads',sequence.length*6+6,{sequence,...extra});
const rollers=(lanes,extra={})=>trial('roll','Dodge the rolling drums',lanes.length*6+6,{lanes,...extra});
const jumpRope=(rounds,extra={})=>trial('rope','Jump the skipping rope',30,{rounds,...extra});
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
    duel('the Warden',195,3,{waves:true,escorts:3,rapid:true})),
  floor('Stop & Go',0x138a98,light(54),light(63,{beams:[12,36,53]})),
  floor('Odd One Out',0xd464a5,doors('odd',[0,1,-1,1,-1]),doors('odd',[-1,1,1,0,-1,0],{limit:22})),
  floor('Air Show',0x1092e7,hoops([0,-1,0,1,1,0,-1,0],{high:[1,3,6]})),
  floor('Barrel Run',0xce4d29,rollers([-1,1,0,1,-1,0,1,0]),rollers([0,1,-1,1,0,-1,1],{fast:true})),
  floor('Bullseye',0xf19b37,range('classic','Pop the bullseyes',9,29)),
  floor('Memory Lane',0x4b37ab,memory([0,1,-1,0]),memory([-1,0,1,0,-1])),
  floor('Power Grid',0x17679e,charge([2,1,3,5,4,6]),charge([1,3,2,5,4,7,6],{beams:[13,31]})),
  floor('Double Dutch',0xfd7936,jumpRope(8),jumpRope(12,{fast:true})),
  floor('Color Call',0x396be3,colors([0,-1,1,-1,0,1],2.6),colors([-1,1,0,1,-1,0,-1],2.05)),
  floor('Pinball Pier',0x2cacc4,range('swing','Hit the moving targets',12,32)),
  floor('Avalanche',0x788fca,escape([...left,...braid],4.25),escape([...reverse(braid),...steps],4.6)),
  floor('Number Lock',0x6b4eaa,doors('sum',[-1,1,0,-1,0]),doors('sum',[1,0,-1,-1,1,0],{limit:24})),
  floor('Spin Cycle',0x0a8a87,trial('spin','Leap the spinning arms',45),trial('spin','Clear the fast rotors',60,{fast:true})),
  floor('Meteor Shower',0xb52a59,strikes(9),strikes(12,{fast:true})),
  floor('Danger Zone',0x2345a2,range('decoy','Hit gold • avoid red',10,31)),
  floor('Jet Stream',0x039aca,hoops([1,-1,0,1,0,-1,1,0],{wind:true,goal:'Fight the crosswind'}),
    hoops([-1,0,1,0,-1,0,1,-1,0],{wind:true,high:[1,4,6],goal:'Wind tunnel • clear the hoops'})),
  floor('Simon Says',0xa43d85,colors([1,0,-1,0,1,-1,1],2.6,{simon:true}),colors([0,1,-1,1,0,-1,0,1],2.1,{simon:true})),
  floor('High Tide',0x167fc5,trial('flood','Beat the rising tide',60,{limit:15,walls:[-3,3,0,-3,0,3,-3]}),
    trial('flood','Escape the flood',72,{limit:18,walls:[-3,2,-2,2,0,-3,3,0],beams:[12,28,44,60]})),
  floor('Frozen Freight',0x40bcdf,charge([2,3,1,4,6,5,7],{ice:true,goal:'Slide to pads in order'}),
    rollers([-1,1,-1,0,1,0,-1,1,0],{ice:true,fast:true})),
  floor('Chain Reaction',0xa2428d,range('chain','Shoot in number order',12,36)),
  floor('Night Watch',0x27296c,light(60,{fast:true,walls:[-3,3,0,-3,0,3]}),
    light(78,{fast:true,beams:[11,24,37,50,63],limit:32})),
  floor('Vanishing Act',0x645fb8,memory([-1,1,0,-1,0,1]),bridge([...steps,...braid],{decay:.79,goal:'Mind the gaps'}),
    memory([1,0,-1,0,-1,1,0])),
  floor('Rush Hour',0xde554c,trial('spin','Jump the rotors on ice',60,{ice:true,fast:true}),
    rollers([1,0,-1,1,-1,0,1,0,-1,1],{fast:true,beams:[15,33,51]}),jumpRope(14,{fast:true})),
  floor('Quick Draw',0xe8892c,range('flash','Hit the lit bullseye',10,28),range('flash','Beat the spotlight',14,29)),
  floor('Skyline',0x245fed,doors('odd',[1,0,-1,0,1,-1,1],{limit:21}),strikes(14,{fast:true}),
    colors([1,0,-1,0,1,-1,0,1],1.92,{simon:true}),escape([...steps,...reverse(braid),...left],4.9),
    hoops([0,1,0,-1,0,1,0,-1,0],{high:[1,3,5,7],wind:true,goal:'Fly through the sunrise',limit:18}))
];
