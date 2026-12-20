'use strict';
const fs=require('node:fs');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium,webkit}=require('playwright-core');
const {books,output}=require('./pack.cjs');
const file=path.join(output,'shelf.html');
const url='http://localhost/shelf.html?v=7';
const errors=[];
const dims=[[1194,834],[834,1194],[390,844],[844,390],[320,630],[568,320]];

async function layout(page,mode) {
  const widths=await page.evaluate(async mode=>{
    document.querySelector('[data-view="'+mode+'"]').click();
    await Promise.all(Array.from(document.images,im=>im.decode()));
    const frames=[...document.querySelectorAll('#rows .cover')];
    return [document.documentElement.scrollWidth-innerWidth,frames.length,
      frames.every(n=>n.offsetWidth>0&&n.offsetHeight>0),frames[0].offsetWidth,frames[0].offsetHeight];
  },mode);
  assert.equal(widths[0],0,'화면 넘침 '+mode);
  assert.equal(widths[1],books.length*(mode==='pair'?2:1));
  assert.ok(widths[2]);
  if(mode==='shelf') assert.deepEqual(widths.slice(-2),[200,150]);
}

async function checkEdges(page) {
  // 위치 계산에 투명 여백을 반영한다. 불투명한 획이 표지 밖으로 나가면 실패한다.
  const bad=await page.evaluate(async()=>{
    const bad=[];
    for (const im of document.querySelectorAll('.new .type')) {
      const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
      const w=canvas.width=360,h=canvas.height=Math.round(w*im.naturalHeight/im.naturalWidth);
      ctx.drawImage(im,0,0,w,h);
      const data=ctx.getImageData(0,0,w,h).data;
      let l=w,r=-1,t=h,b=-1;
      for (let y=0;y<h;y++) for(let x=0;x<w;x++) {
        if(data[(w*y+x)*4+3]<135)continue;
        l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
      }
      const box=im.getBoundingClientRect(),card=im.parentElement.getBoundingClientRect();
      const gaps=[box.x-card.x+box.width*l/w,box.y-card.y+box.height*t/h,
        card.right-box.x-box.width*(r+1)/w,card.bottom-box.y-box.height*(b+1)/h];
      if(r<=l || b<=t || Math.min(...gaps)<-0.5) bad.push([im.closest('section').id,gaps]);
    }
    return bad;
  });
  assert.deepEqual(bad,[]);
}
async function inspect(browser) {
  const p=await browser.newPage({hasTouch:true});
  p.setDefaultTimeout(6000);
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>{
    if(r.request().url().startsWith('http://localhost/shelf.html'))return r.fulfill({path:file});
    if(r.request().url().startsWith('file:'))return r.continue();
    errors.push(r.request().url().slice(0,80));
    return r.abort();
  });
  await p.goto(url);
  for(const [width,height] of dims) {
    await p.setViewportSize({width,height});
    for(const mode of ['new','shelf','ink','pair']) {
      await layout(p,mode);
      if(mode==='shelf'&&width===1194) await checkEdges(p);
    }
    await p.locator('#cover-three_pigs .new').click();
    await p.locator('dialog[open]').waitFor();
    for (const kind of ['old','ink','new']){
      await p.locator('[data-kind="'+kind+'"]').click();
      await p.locator('#preview .'+kind+' .type').evaluate(im=>im.decode());
      const overflow=await p.locator('dialog').evaluate(d=>[d.scrollWidth-d.clientWidth,d.scrollHeight-d.clientHeight]);
      assert.ok(Math.max(...overflow)<=1,[width,height,kind,overflow].join(' '));
    }
    await p.keyboard.press('ArrowRight');
    assert.ok((await p.locator('#detail').textContent()).includes('아기 염소'));
    await p.locator('#back').click();
    assert.ok((await p.locator('#detail').textContent()).includes('아기 돼지'));
    await p.locator('#close').click();
    await p.waitForFunction(()=>!location.hash.includes('book='));
    console.log('PASS',width,height,'four views, dialog, arrow keys');
  }
  await p.goto(url+'#view=ink&book=three_pigs&kind=old');
  await p.reload();
  await p.locator('#preview .old').waitFor();
  await p.locator('#keep').click();
  await p.locator('#next').click();
  await p.locator('#keep').click();
  await p.keyboard.press('Escape');
  await p.locator('#filter').click();
  await p.reload();
  assert.deepEqual(await p.locator('#rows section').evaluateAll(rows=>rows.map(r=>r.id)),['cover-three_pigs','cover-wolf_goats']);
  await p.locator('#cover-wolf_goats .mark').click();
  assert.equal(await p.locator('#rows section').count(),1);
  await p.locator('#find').selectOption('byeoljubu');
  await p.locator('#preview .ink').waitFor();
  assert.ok((await p.locator('#detail').textContent()).includes('별주부전'));
  await p.goto(pathToFileURL(file).href);
  await layout(p,'pair');
  assert.equal(await p.evaluate(()=>[...document.images].every(i=>i.src.startsWith('data:image/') && i.naturalWidth>0)),true);
  assert.deepEqual(errors,[]);
  await p.close();
}
(async()=>{
  assert.ok(fs.statSync(file).size>0);
  const browser=process.env.ENGINE==='webkit'?await webkit.launch():await chromium.launch({channel:'chrome'});
  try {await inspect(browser);console.log('PASS',browser.browserType().name(),'bookmarks, offline, deep links');}
  finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
