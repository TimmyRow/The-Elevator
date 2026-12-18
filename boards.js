// Boards use row-major indices. Input is one deliberate step at a time.
const arrows=[-5,1,5,-1];
const cells=Array.from({length:25},(_,i)=>i);
export const xy=i=>[(i%5-2)*1.61,(2-Math.floor(i/5))*1.61];
const near=(i,d)=>{
  const j=i+d;
  return j>=0&&j<25&&(Math.abs(d)===5||Math.floor(i/5)===Math.floor(j/5))?j:-1;
};
const plus=i=>[i,...arrows.map(d=>near(i,d)).filter(j=>j>=0)];
const presets={
  paint:[['S....','.....','..#..','.....','.....']],
  twins:[['.##..','..#..','..#..','..##.','S.#..'],['....F','#..##','.#...','..#..','S....']],
  slide:[['..#.F','.#...','...#.','.#...','S..#.'],['...#F','.....','#...#','.....','S#...']],
  push:[['..G..','.....','..B..','.....','S....'],['.G.G.','.....','.B.B.','..#..','..S..']],
};
export function board(r){
  const {mode:m,round:k}=r;
  const layout=presets[m]?.[k]?.join('')||'.'.repeat(25);
  r.cells=cells;
  r.walls=cells.filter(i=>layout[i]==='#');
  r.player=Math.max(0,layout.indexOf('S'));
  r.crates=cells.filter(i=>layout[i]==='B');
  r.goals=cells.filter(i=>/[GF]/.test(layout[i]));
  r.path=[r.player];
  if(m==='twins'){
    r.history=[];r.player=20;r.twin=24;r.goals=k?[4,0]:[6,4];
  }
  if(m==='lights'){
    r.lights=cells.map(()=>true);
    for(const i of (k?[1,8,15,17,19]:[2,11,13]))toggle(r,i);
  }
  if(m==='sneak'||m==='traffic'){
    r.player=22;r.goals=[2];
    r.guards=[1,2,3].map((row,i)=>({row,x:(i-1)*2,speed:(i%2?-1:1)*(1.3+k*.45+i*.24)}));
    if(m==='sneak'){r.moves=0;r.gem=k?14:10}
  }
  if(m==='sink'){
    r.player=12;r.dead=[];r.next=12;r.beat=1.35-k*.19;
  }
  if(m==='links'){
    // Each piece stores exits in NESW order as a four-bit mask.
    r.route=k?[20,15,10,11,16,21,22,17,12,7,8,9,4]:[20,15,16,17,12,7,8,3,4];
    r.pipes=cells.map(i=>{
      const n=r.route.indexOf(i);
      if(n<0)return 0;
      let bits=0;
      for(const j of [r.route[n-1],r.route[n+1]])if(j!==undefined)bits|=1<<arrows.indexOf(j-i);
      return [20,4].includes(i)?bits:rotate(bits,(i*7+n)%3+1);
    });
    connect(r);
  }
}
function toggle(r,i){
  for(const j of plus(i))r.lights[j]=!r.lights[j];
}
const rotate=(n,k=1)=>((n<<k)|(n>>(4-k)))&15;
function connect(r){
  r.live=new Set([20]);
  for(const i of r.live)arrows.forEach((d,n)=>{
    const j=near(i,d);
    if((r.pipes[i]&(1<<n))&&(r.pipes[j]&(1<<((n+2)%4))))r.live.add(j);
  });
}
export function gridTick(r,dt,a){
  const {mode:m,time:t}=r;
  const i=a.tap?r.cells.find(j=>{const [x,y]=xy(j);return Math.abs(x-a.x)<.8&&Math.abs(y-a.y)<.8}):undefined;
  if(m==='lights'||m==='links'){
    if(i===undefined)return;
    if(m==='lights'){
      toggle(r,i);
      if(r.lights.every(Boolean))r.win();
    }else if(r.pipes[i]&&i!==20&&i!==4){
      r.pipes[i]=rotate(r.pipes[i]);connect(r);
      if(r.live.has(4))r.win();
    }
    r.sound();return;
  }
  const old=r.player;
  if(m==='twins'&&a.undo){
    const last=r.history.pop();
    if(last){
      r.motion={from:[old,r.twin],start:t};
      [r.player,r.twin]=last;r.sound();
    }
    return;
  }
  let d=a.direction;
  if(i!==undefined&&i!==old){
    const x=i%5-old%5,y=Math.floor(i/5)-Math.floor(old/5);
    d=Math.abs(y)>Math.abs(x)?Math.sign(y)*5:Math.sign(x);
  }
  // A mirrored partner may move even when the gold sun is against an edge.
  if(m==='twins'&&a.tap&&i===undefined){
    const [x,y]=xy(old),u=a.x-x,v=a.y-y;
    d=Math.abs(u)>Math.abs(v)?Math.sign(u):Math.sign(v)*5;
  }
  const step=(from,delta)=>{
    const j=near(from,delta);
    return j<0||r.walls.includes(j)?from:j;
  };
  if(m==='sneak'&&i===old)r.moves++;
  if(d){
    if(m==='sneak')r.moves++;
    let j=step(old,d);
    if(m==='twins'){
      const twin=step(r.twin,Math.abs(d)===1?-d:d);
      if(j===old&&twin===r.twin)return;
      const from=[old,r.twin];
      r.history.push(from);
      r.motion={from,start:t};
      r.twin=twin;
    }
    if(m==='slide')while(j!==step(j,d))j=step(j,d);
    if(m==='paint'&&j!==old){
      if(r.path.at(-2)===j)r.path.pop();
      else if(r.path.includes(j))return;
      else r.path.push(j);
    }
    if(m==='push'&&r.crates.includes(j)){
      const dest=step(j,d);
      if(r.crates.includes(dest))return;
      r.crates[r.crates.indexOf(j)]=dest;
    }
    r.player=j;
    r.sound();
  }
  if(m==='sink'){
    if(t>=(r.dead.length+1)*r.beat){
      r.dead.push(r.next);
      r.next=r.player;
      r.sound('drop');
    }
    if(r.dead.includes(r.player))return r.fail('That tile sank.');
    r.cue='Stay afloat  '+r.dead.length+' / 12';
    if(r.dead.length>=12)r.win();
  }
  if(r.guards){
    for(const g of r.guards){
      if(m==='sneak'){
        const patrol=n=>xy(g.row*5+Math.abs((n+g.row*2+r.round)%8-4))[0];
        g.x=patrol(r.moves);g.next=patrol(r.moves+1);
      }else g.x=4.64*Math.sin(.79*g.speed*t+g.row*1.9);
      if(Math.floor(r.player/5)===g.row&&Math.abs(xy(r.player)[0]-g.x)<1.18)return r.fail(m==='traffic'?'Traffic collision.':'Spotted by a guard.');
    }
    if(r.gem===r.player){r.gem=null;r.sound('coin')}
    if(m==='sneak')r.cue=r.gem===null?'Reach the flag':'Tap yourself to wait';
    if(r.player===2&&r.gem==null)r.win();
  }
  if(m==='paint'){
    r.cue=r.path.length+' / '+(25-r.walls.length)+'  ·  Retrace to undo';
    if(r.path.length+r.walls.length===25)r.win();
  }
  if(m==='push'&&r.goals.every(j=>r.crates.includes(j)))r.win();
  if(m==='twins'&&r.player===r.goals[0]&&r.twin===r.goals[1])r.win();
  if(m==='slide'&&r.player===r.goals[0])r.win();
}
