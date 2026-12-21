'use strict';
const { chromium,webkit }=require('playwright-core');
const { pathToFileURL }=require('node:url');
const assert=require('node:assert/strict');
const { output }=require('./pack.cjs');
const path=require('node:path');
const urls=process.argv.slice(2);
if(!urls.length)urls.push(pathToFileURL(path.join(__dirname,'index.html')).href,pathToFileURL(path.join(output,'letters.html')).href);

async function test(browser,url,width,height) {
  const page=await browser.newPage({viewport:{width,height},hasTouch:true});
  const errors=[];
  const web=/^https?:/.test(url);
  page.on('pageerror',e=>errors.push(e.message.slice(0,90)));
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url().slice(0,95))});
  if(url.includes('letters.html'))page.on('request',r=>{
    if(r.resourceType()!=='document'&&!r.url().startsWith('data:'))errors.push(r.url().slice(0,90));
  });
  const loc=s=>page.locator(s);
  const click=s=>loc(s).first().click();
  const bounds=async(st)=> {
    const issues=await page.evaluate(async()=>{
      await Promise.all([...document.images].map(i=>i.decode()));
      const bad=[];
      for(const el of [document.documentElement, ...document.querySelectorAll('section,.group,header,dialog[open],.title')]){
        if(el.scrollWidth>el.clientWidth+1)bad.push([el.tagName,el.className,el.clientWidth,el.scrollWidth]);
      }
      for (const img of document.images) {
        if(img.closest('dialog:not([open])')) continue;
        const r=img.getBoundingClientRect(),p=img.parentNode.getBoundingClientRect();
        if(!img.naturalWidth||r.width<1||r.height<1||r.right>p.right+1||r.left<p.left-1||r.bottom>p.bottom+1)
          bad.push(['bad image',img.className,r.width,r.height]);
      }
      return bad;
    });
    assert.deepEqual(issues,[],[width,st,JSON.stringify(issues)].join(' '));
  };
  page.setDefaultTimeout(4500);
  try{
    await page.goto(url);
    await bounds('compare');
    assert.equal(await loc('.cover').count(),18);
    assert.equal(await loc('section').count(),6);
    await click('.variants button:last-child');
    await bounds('second');
    assert((await loc('section .idea').first().textContent()).includes('서까래'));
    await click('.frame-new .cover');
    await bounds('detail');
    assert.equal(await loc('#switches button').count(),4);
    assert.equal(await loc('#switches [aria-pressed=true]').innerText(),'간결한 획');
    for(const n of [0,1,2]){
      await loc('#switches button').nth(n).click();
      await bounds('switch');
    }
    await click('#next');
    assert.equal(await loc('#name').innerText(),'구름 공장');
    await page.keyboard.press('ArrowLeft');
    assert.equal(await loc('#name').innerText(),'아기 돼지 삼형제');
    await click('#close');
    for(const mode of ['only','ink','shelf','compare']){
      await click('[data-mode='+mode+']');
      await bounds(mode);
      const shelf=mode==='shelf';
      assert.equal(await loc('section .cover').count(),shelf||mode==='compare'?18:6);
      if(shelf)assert.deepEqual(await loc('section .cover').first().evaluate(el=>[el.clientWidth,el.clientHeight]),[200,150]);
    }
    await page.goto(url+'#view=ink&book=rapunzel');
    await page.waitForSelector('#closer[open]');
    assert.equal(await loc('#name').innerText(),'라푼젤');
    if(width===1194) {
      for (let i=0;i<6;i++){
        await click('#next');
        await bounds('turn');
      }
    }
    await page.keyboard.press('Escape');
    if(web)await page.waitForFunction(()=>location.hash==='#view=ink');
    assert.deepEqual(errors,[]);
  } finally {await page.close()}
}
(async()=>{
  const browser=process.env.ENGINE==='webkit'?await webkit.launch():await chromium.launch({channel:'chrome'});
  try {
    for(const url of urls)for(const [width,height] of [[1194,834],[834,1194],[390,844],[320,568],[844,390],[568,320],[720,540]]){
      console.log(url.split('/').pop(),width,height);
      await test(browser,url,width,height);
    }
    console.log('OK');
  } finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,380),e.stack.slice(-170));process.exitCode=1});
