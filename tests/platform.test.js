import test from 'node:test';
import assert from 'node:assert/strict';
import {midgame} from '../platform.js';

test('future midgame hook waits for completion or failure and restores audio',async()=>{
  for(const event of ['adError','adFinished']){
    const audio={
      state:'running',
      async suspend(){this.state='suspended'},
      async resume(){this.state='running'}
    };
    let callbacks;
    const promise=midgame(audio,{ad:{requestAd(type,hooks){
      assert.equal(type,'midgame');callbacks=hooks;
    }}});
    await Promise.resolve();
    assert.equal(audio.state,'suspended');
    callbacks[event]();
    await promise;
    assert.equal(audio.state,'running');
  }
  await midgame(null,{});
});
