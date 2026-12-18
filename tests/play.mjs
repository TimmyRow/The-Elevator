import {chromium} from 'playwright';
import {PNG} from 'pngjs';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
await mkdir('qa',{recursive:true});
const url=process.argv[2]||'http://127.0.0.1:5201/';
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
try{
  for(const [width,height,mobile] of [[1280,760,false],[390,844,true],[844,390,true]]){
    const page=await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(url,{waitUntil:'domcontentloaded'});
    await page.waitForSelector('#cover',{state:'hidden',timeout:30000});
    await page.evaluate(()=>document.fonts.ready);
    const snap=async tag=>PNG.sync.read(await page.screenshot({path:'qa/'+width+'-'+tag+'.png'})).data;
    await page.waitForTimeout(2200);
    assert.equal(await page.locator('#num').textContent(),'Floor 01');
    const initial=await snap('start');
    let colors=new Set();
    for(let i=0;i<initial.length;i+=160)colors.add(initial.readUInt32BE(i));
    assert.ok(colors.size>100,'blank or flat frame');
    if(mobile){
      await page.locator('#jump').tap();
      assert.ok(await page.locator('#fire').isHidden());
      const stick=await page.locator('#stick').boundingBox();
      const cdp=await page.context().newCDPSession(page);
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:stick.x+55,y:stick.y+15}]});
      await page.waitForFunction(()=>document.getElementById('cash').textContent==='1',null,{timeout:25000});
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    }else{
      await page.keyboard.down('KeyW');
      await page.waitForFunction(()=>document.getElementById('cash').textContent==='1',null,{timeout:25000});
      await page.keyboard.up('KeyW');
      await page.keyboard.press('KeyF');
    }
    const next=await snap('action');
    let changes=0;
    for(let i=0;i<initial.length;i+=16)if(Math.abs(initial[i]-next[i])>20)changes++;
    assert.ok(changes>width*height*.003,'scene did not change');
    await page.waitForSelector('#menu[open]',{timeout:20000});
    assert.equal(await page.locator('#title').textContent(),'Try again');
    await page.locator('#go').click();
    await page.locator('#pause').click();
    assert.ok(await page.locator('#menu').isVisible());
    await page.locator('#go').click();
    assert.equal(await page.locator('#menu').isVisible(),false);
    if(mobile){
      await page.evaluate(()=>localStorage.setItem('elevator-campaign-v2',JSON.stringify({
        index:24,part:3,coins:100,time:504,power:4,hearts:8,boots:2
      })));
      await page.reload();
      await page.waitForSelector('#cover',{state:'hidden'});
      await page.waitForTimeout(1500);
      assert.equal(await page.locator('#num').textContent(),'Floor 25');
      assert.equal(await page.locator('#name').textContent(),'The Warden');
      const center=async id=>{
        const box=await page.locator(id).boundingBox();
        return {x:box.x+box.width/2,y:box.y+box.height/2};
      };
      const stick=await center('#stick'),attack=await center('#fire');
      const cdp=await page.context().newCDPSession(page);
      const fingers=[{...stick,y:stick.y-32,id:1},{...attack,id:2}];
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:fingers});
      await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[fingers[0],{...attack,x:attack.x+4,id:2}]});
      await page.waitForFunction(()=>document.querySelector('#bar i').style.transform!=='scaleX(1)',null,{timeout:14000});
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await snap('boss');
      await page.locator('#pause').tap();
      assert.ok(await page.locator('#menu').isVisible());
    }
    if(width===390){
      const chapter=new URL(url);chapter.searchParams.set('chapter','2');
      await page.goto(chapter.href);
      await page.waitForSelector('#cover',{state:'hidden'});
      assert.equal(await page.locator('#num').textContent(),'Floor 26');
      assert.ok(await page.locator('#fire').isHidden());
      await page.evaluate(()=>localStorage.setItem('elevator-skyline-v1',JSON.stringify({
        index:29,part:0,coins:9,time:100,power:0,hearts:4,boots:0
      })));
      await page.reload();await page.waitForSelector('#cover',{state:'hidden'});
      await page.waitForTimeout(1800);
      assert.equal(await page.locator('#name').textContent(),'Bullseye');
      await page.locator('#fire').tap();
      await page.waitForFunction(()=>document.getElementById('cash').textContent==='10',null,{timeout:9000});
      assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('elevator-campaign-v2')).index),24);
    }
    assert.deepEqual(errors,[]);
    console.log(width,height,'ok',colors.size,'colors,',changes,'changed samples');
    await page.close();
  }
}finally{await browser.close()}
