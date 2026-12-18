export const colors=['Blue','Gold','Pink'];
const symbols=['A','B','C','D','E','F','G'];
const lanes=[-1,0,1];
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const lane=x=>x< -1.77?-1:x>1.77?1:0;

// Arcade sections share the normal floor physics, saves and lift. Only the
// challenge owns its win condition; reaching the far end is not always enough.
export class Trial{
  constructor(f){
    this.f=f;
    const s=f.spec;
    this.mode=s.mode;
    this.progress=0;
    this.elapsed=0;
    this.cue='';
    this.done=false;
    this.arena=['colors','rain','rope'].includes(s.mode);
    this.locked=this.arena||['charge','range','hoops','doors','memory'].includes(s.mode);
    this.speed=s.fast?1.28:1;
    this.points=[];
    this.phase='go';
    this.wind=0;
    this.threat=7;
    this.beat=(s.beat||({rain:1.75,rope:1.57}[s.mode]||1)/this.speed)*(f.touch?1.09:1);
    this.left=this.beat;
    this.safe=0;
    this.impact={x:0,z:-6};
    this.lit=0;
    this.misses=0;
    if(this.arena)this.cue='Enter the marked zone';
    if(s.mode==='doors'){
      this.points=s.answers.map((answer,i)=>{
        const a=4+(i*7+f.s.index)%17,b=2+(i*3)%9;
        const equation=i%2?a+' + '+b:a+' - '+b;
        const result=i%2?a+b:a-b;
        const labels=lanes.map(k=>s.rule==='odd'?
          symbols[(i+(k===answer?3:0))%7]:String(result+k-answer));
        return {x:answer*3.55,z:-9*(i+1),answer,labels,equation};
      });
    }
    if(s.lanes){
      this.points=s.lanes.map((k,i)=>({x:k*3.45,base:k*3.45,z:-6*(i+1),answer:k,
        high:s.high?.includes(i),y:s.high?.includes(i)?2.85:1.26}));
    }
    if(s.mode==='charge'){
      this.points=s.sequence.map((n,i)=>({n,x:3*lanes[(i*2+1)%3],z:-6*(i+1)})).sort((a,b)=>a.n-b.n);
    }
    if(s.mode==='spin'){
      for(let z=-7;z>-f.length+3;z-=11)this.points.push({x:0,z,rotation:0});
    }
    if(s.mode==='range'){
      this.line=f.block(0,1,-3,11,6,.16);
      this.points=Array.from({length:s.rule==='flash'?5:s.n},(_,i)=>{
        const col=i%3,row=Math.floor(i/3);
        return {n:i+1,x:(col-1)*3.25,y:1.22+row*1.91,z:-11-row*2,hit:false};
      });
      if(s.rule==='flash')this.points.forEach((p,i)=>Object.assign(p,{x:(i-2)*2.16,y:1.65+(i%2)*2.1,z:-12}));
      if(s.rule==='decoy')for(let i=0;i<4;i++)this.points.push({x:i%2?1.65:-1.65,y:1.5+i*1.23,z:-9,decoy:true});
      if(s.rule==='chain')this.points.forEach((p,i)=>p.n=1+(i*5)%s.n);
      f.p.pitch=.08;
    }
    this.describe();
  }
  get next(){return this.points[this.progress]}
  get target(){
    if(this.done)return null;
    if(this.mode==='charge'||this.mode==='hoops')return this.next;
    if(this.arena&&!this.started)return {x:0,z:-6};
    if(this.mode==='range')return {x:0,z:-11};
    return null;
  }
  fail(message){
    this.f.reason=message;
    this.f.finish('lost');
  }
  reward(){
    this.progress++;this.f.earn++;this.f.emit('coin');
  }
  complete(){
    this.done=true;this.locked=false;this.cue='';
    if(this.line)this.f.world.removeCollider(this.line,true);
    this.f.checkGate();
  }
  describe(){
    const {spec:s,time}=this.f;
    if(this.done)return;
    if(this.mode==='memory'){
      this.preview=time<2.6;
      this.cue=this.preview?s.lanes.map(k=>['L','C','R'][k+1]).join('   '):'Row '+(this.progress+1);
    }
    if(this.mode==='doors'&&s.rule==='sum')this.cue=this.next.equation+' = ?';
    if(this.mode==='charge')this.cue='Next: '+this.next.n;
    if(this.mode==='hoops')this.cue=(this.next.high?'Jump':'Run')+'  •  '+this.progress+' / '+this.points.length;
    if(this.mode==='signal')this.cue={go:'GO',wait:'Slow down',stop:'STOP'}[this.phase];
    if(this.mode==='range'){
      this.cue=s.rule==='chain'?'Next: '+(this.progress+1):this.progress+' / '+s.n;
      if(s.rule==='decoy')this.cue+='  •  '+(3-this.misses)+' tries';
    }
  }
  fire(){
    const f=this.f,p=f.p,s=f.spec;
    if(this.done||this.mode!=='range')return;
    let best=null,score=Infinity;
    for(const o of this.points){
      if(o.hit)continue;
      const d=distance(p,o),angle=Math.atan2(o.x-p.x,p.z-o.z)-p.yaw;
      const dx=Math.atan2(Math.sin(angle),Math.cos(angle))*d;
      const dy=p.y+1.72+d*Math.tan(p.pitch)-o.y;
      const error=Math.hypot(dx,dy);
      if(error<score&&error<(f.touch?1.16:.93)){score=error;best=o}
    }
    f.emit('fire',best);
    if(!best)return;
    if(best.decoy){
      f.emit('hurt');this.misses++;
      if(this.misses>=3)return this.fail('Three red targets hit.');
      this.describe();return;
    }
    if(!this.valid(best))return;
    if(s.rule!=='flash')best.hit=true;
    this.reward();f.emit('pop',best);
    if(this.progress>=s.n){this.complete();return}
    if(s.rule==='flash'){this.lit=(this.lit+2+this.progress%2)%5;this.elapsed=0}
    this.describe();
  }
  valid(o){
    const rule=this.f.spec.rule;
    if(rule==='chain')return o.n===this.progress+1;
    if(rule==='flash')return o===this.points[this.lit];
    return !o.decoy;
  }
  prepareBeat(){
    const f=this.f,s=f.spec;
    this.left=this.beat;
    if(this.mode==='colors'){
      const call=s.sequence[this.progress];
      const says=!s.simon||this.progress%3!==1;
      if(says)this.safe=call;
      this.cue=(s.simon?(says?'Simon says: ':'Ignore: '):'')+colors[call+1];
    }
    if(this.mode==='rain')this.impact={x:f.p.x,z:f.p.z};
    if(this.mode==='rope')this.cue='Jump on the gold line';
    f.emit('tick');
  }
  arenaTick(dt){
    const f=this.f,p=f.p,s=f.spec;
    if(!this.started){
      if(p.z> -2.5)return;
      this.started=true;this.prepareBeat();
    }
    this.left-=dt;
    if(this.left>0)return;
    if(p.z>-.3||p.z< -12)this.fail('Stay inside the marked zone.');
    else if(this.mode==='colors'&&lane(p.x)!==this.safe)this.fail('The safe lane was '+colors[this.safe+1]+'.');
    else if(this.mode==='rain'&&distance(this.impact,p)<2.35)this.fail('The meteor hit. Move outside the ring.');
    else if(this.mode==='rope'&&p.y<.49)this.fail('Jump just before the rope reaches the line.');
    else{
      this.reward();
      if(this.progress===(s.rounds||s.sequence.length))this.complete();
      else this.prepareBeat();
    }
  }
  tick(dt,input){
    if(this.done)return;
    const {f,mode}=this,{spec:s,p,time}=f;
    this.elapsed+=dt;
    if(this.arena)return this.arenaTick(dt);
    if(mode==='signal'){
      const cycle=time*this.speed%4.3;
      const next=cycle<2.33?'go':cycle<3.09?'wait':'stop';
      if(next!==this.phase){this.phase=next;f.emit(next==='stop'?'drop':'tick')}
      if(next==='stop'&&(Math.hypot(input.x,input.z)>.16||input.jump))return this.fail('You moved on red.');
    }
    if(mode==='doors'||mode==='memory'){
      if(p.z<=this.next.z){
        if(lane(p.x)!==this.next.answer)return this.fail(mode==='doors'?'Wrong doorway.':'That tile was a trap.');
        this.reward();
        if(!this.next)return this.complete();
      }
    }
    if(mode==='charge'&&distance(this.next,p)<1.35){
      this.reward();
      if(!this.next)return this.complete();
    }
    if(mode==='hoops'){
      this.wind=s.wind?Math.sin(time*1.9)*2.05:0;
      if(p.z<=this.next.z){
        if(Math.abs(p.x-this.next.x)>1.56||this.next.high&&p.y<.54)return this.fail('Missed a hoop. Jump through the raised rings.');
        this.reward();
        if(!this.next){this.wind=0;return this.complete()}
      }
    }
    if(mode==='roll'){
      for(const [i,o] of this.points.entries()){
        o.x=4.55*Math.sin(time*(s.fast?2.39:1.76)+o.base+i);
        if(distance(p,o)<1.3&&!o.hit){
          o.hit=true;f.hurt();
        }
      }
    }
    if(mode==='spin'){
      for(const [i,o] of this.points.entries()){
        o.rotation=(i%2?1:-1)*time*(s.fast?2.2:1.38)+i;
        const dz=p.z-o.z;
        if(Math.hypot(p.x,dz)<5.85&&Math.abs(p.x*Math.sin(o.rotation)+dz*Math.cos(o.rotation))<.39&&p.y<.6)f.hurt(.75);
      }
    }
    if(mode==='range'){
      if(s.rule==='swing')for(const [i,o] of this.points.entries())o.x=(i%3-1)*3.25+1.23*Math.sin(time*2.1+Math.floor(i/3));
      if(s.rule==='flash'&&this.elapsed>(s.n>10?1.25:1.76)){this.lit=(this.lit+3)%5;this.elapsed=0}
    }
    if(mode==='chase'){
      this.threat=7-time*s.pace;
      if(p.z>this.threat-1.42)return this.fail('The boulder caught up.');
      this.cue=Math.ceil(this.threat-p.z)+' m behind';
    }
    if(mode==='flood')this.cue='Water rising';
    this.describe();
  }
}
