import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
await mkdir('qa',{recursive:true});
const url=process.argv[2]||'http://127.0.0.1:5201/';
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
try{
  for(const [width,height] of [[390,844],[844,390],[320,568]]){
    const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>localStorage.setItem('elevator-campaign-v2',JSON.stringify({
      index:28,part:0,coins:2,time:12,power:0,hearts:4,boots:0
    })));
    await page.goto(url);
    await page.waitForSelector('#cover',{state:'hidden',timeout:15000});
    const undo=page.locator('#undo');
    const cdp=await page.context().newCDPSession(page);
    const touch=(type,points=[])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points});
    const frame=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    const point={x:Math.round(width*.45),y:Math.round(height*.56),id:1};
    await touch('touchStart',[point]);
    await touch('touchCancel');await frame();
    assert.ok(await undo.isDisabled());
    const swipe=async(dx,dy)=>{
      await touch('touchStart',[point]);
      for(const n of [.5,1])await touch('touchMove',[{...point,x:point.x+dx*n,y:point.y+dy*n}]);
      await touch('touchEnd');await frame();
    };
    await swipe(3,-115);
    assert.ok(await undo.isEnabled());
    await undo.tap();await frame();
    assert.ok(await undo.isDisabled(),'one swipe should only need one undo');
    await swipe(-2,-110);await swipe(95,3);
    await undo.tap();await frame();
    await swipe(87,-2);
    for(let i=0;i<3;i++)await swipe(0,-81);
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem('elevator-campaign-v2')).part===1,null,{timeout:5000});
    await page.screenshot({path:'qa/'+width+'-suns.png'});
    for(const key of 'RUUDRRURULLUURR'){
      await page.locator('#'+({U:'north',L:'west',D:'south',R:'east'})[key]).tap();
    }
    await page.waitForSelector('#menu[open]',{timeout:6000});
    assert.equal(await page.locator('#title').textContent(),'Floor clear');
    assert.deepEqual(errors,[]);
    console.log(width,height,'Twin Suns swipe, undo and pad OK');
    await page.close();
  }
}finally{await browser.close()}
