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
const ride=(name,tint,game,goal,theme,sections)=>floor(name,tint,
  ...Array.from({length:sections},(_,round)=>({kind:'ride',game,goal,theme,round})));
export const floors=[
  floor('Skybreak',0x178bfa,bridge(left,{setting:'festival'})),
  floor('Crystal Vault',0x391372,gems([-2,2,-3,3,-2,2,0],{setting:'vault'})),
  floor('Hot Wire',0xce4140,lasers([5,12,19,26],{setting:'foundry'})),
  floor('Drone Dock',0x1b8dbc,drones(5,{setting:'dock'})),
  ride('High Rise',0x761652,'stack','Stack the moving blocks','sky',1),
  floor('Sidewinder',0x0c9175,dodge([-3,3,-3,3,0],{length:39})),
  ride('Wet Paint',0x2a77f1,'paint','Paint every tile once','island',1),
  ride('Gold Rush',0xe67b27,'catch','Catch stars, avoid bombs','sunset',1),
  ride('Pulse Works',0xdf2541,'beat','Strike notes at the line','neon',2),
  floor('Barrel Run',0xce4d29,rollers([-1,1,0,1,-1,0,1,0]),rollers([0,1,-1,1,0,-1,1],{fast:true})),
  ride('Low Orbit',0x614bdf,'flap','Keep the balloon between the cliffs','sky',1),
  floor('Red Alert',0x96284c,survive(16),survive(19,{waves:true})),
  ride('Gem Heist',0x204fb3,'sneak','Steal the gem, avoid the searchlights','night',2),
  floor('Memory Lane',0x4b37ab,memory([0,1,-1,0]),memory([-1,0,1,0,-1])),
  ride('Power Plant',0x6238af,'links','Connect the glowing cables','neon',2),
  ride('Ice Palace',0xd64761,'slide','Slide to the flag','frost',2),
  floor('Double Dutch',0xfd7936,jumpRope(8),jumpRope(12,{fast:true})),
  ride('Cross Town',0xf28a35,'traffic','Cross the highway','island',2),
  ride('Touchdown',0x149cce,'lander','Land softly on the gold pad','space',3),
  ride('Lost & Found',0xd52f60,'pairs','Match the luggage tags','sunset',3),
  ride('Alpine Run',0xff6949,'ski','Steer between the flags','frost',3),
  floor('Spin Cycle',0x0a8a87,trial('spin','Leap the spinning arms',45),trial('spin','Clear the fast rotors',60,{fast:true})),
  floor('Freefall',0x9839b9,bridge([...steps,...reverse(steps)],{float:true,goal:'Low gravity • clear the gaps'}),
    bridge(braid,{float:true,beams:[7,19,31,43],decay:.85}),
    bridge([...reverse(left),...braid],{decay:.73,limit:18})),
  ride('Lockdown',0xac2746,'lock','Stop the dial inside the gold arc','neon',3),
  floor('The Warden',0x4d1971,drones(4,{length:30}),duel('the sentry',42,1),survive(13,{waves:true}),duel('the Warden',138,3,{waves:true,escorts:2,rapid:true})),
  floor('Stop & Go',0x138a98,light(54),light(63,{beams:[12,36,53]})),
  floor('Odd One Out',0xd464a5,doors('odd',[0,1,-1,1,-1]),doors('odd',[-1,1,1,0,-1,0],{limit:22})),
  ride('Cut the Wire',0x2345a2,'wire','Trace the bomb wire to its plug','neon',1),
  ride('Twin Suns',0xc73a73,'twins','Mirror both suns onto their rings','night',2),
  floor('Bullseye',0xf19b37,range('classic','Pop the bullseyes',9,29)),
  ride('Shell Game',0x0a948c,'cups','Track the cup hiding the star','sunset',2),
  ride('Night Watch',0x27296c,'spot','Stay inside the spotlight','night',2),
  floor('Color Call',0x396be3,colors([0,-1,1,-1,0,1],2.6),colors([-1,1,0,1,-1,0,-1],2.05)),
  ride('Jet Stream',0x039aca,'magnet','Pull the magnet through the stars','space',2),
  floor('Air Show',0x1092e7,hoops([0,-1,0,1,1,0,-1,0],{high:[1,3,6]})),
  ride('Frozen Freight',0x40bcdf,'push','Push each crate onto a gold pad','frost',2),
  ride('Number Lock',0x6b4eaa,'sum','Make the target sum','night',2),
  ride('Curling Club',0x278fbb,'curl','Stop the stone on the bullseye','frost',2),
  floor('Meteor Shower',0xb52a59,strikes(9),strikes(12,{fast:true})),
  ride('Pop Garden',0x2cacc4,'pop','Tap the flowers before they close','island',1),
  ride('Night Shift',0x202758,'lights','Light every window','night',2),
  ride('Echo Hall',0xa43d85,'echo','Repeat the melody','night',2),
  floor('High Tide',0x167fc5,trial('flood','Beat the rising tide',60,{limit:15,walls:[-3,3,0,-3,0,3,-3]}),
    trial('flood','Escape the flood',72,{limit:18,walls:[-3,2,-2,2,0,-3,3,0],beams:[12,28,44,60]})),
  floor('Avalanche',0x788fca,escape([...left,...braid],4.25),escape([...reverse(braid),...steps],4.6)),
  ride('Chain Reaction',0xa2428d,'order','Link the numbered lights in order','neon',1),
  floor('Power Grid',0x17679e,charge([2,1,3,5,4,6]),charge([1,3,2,5,4,7,6],{beams:[13,31]})),
  ride('Vanishing Act',0x645fb8,'sink','Stay above the sinking tiles','island',3),
  ride('Switchyard',0xde554c,'rail','Send each train to its station','sunset',3),
  ride('Photo Finish',0xe8892c,'shutter','Snap the lightning when it strikes','night',2),
  ride('Liftoff',0x245fed,'rocket','Launch the rooftop rocket','space',5)
];
