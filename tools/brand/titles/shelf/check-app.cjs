/* 저장소 루트에서 Chrome 또는 ENGINE=webkit 으로 실행한다. 네트워크 요청은 앱 파일로만 응답한다. */
'use strict';
const { chromium, webkit } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const root = process.env.APP_ROOT ? path.resolve(process.env.APP_ROOT) : path.resolve(__dirname, '../../../..');
const base = 'http://localhost/';
const books = Function('window', fs.readFileSync(path.join(__dirname,'books.js'),'utf8')+';return window.shelfBooks')({});
const issues = new Set();

async function localPage(browser, lang, motion='reduce') {
  const page = await browser.newPage({
    viewport: { width:1194, height:834 }, locale:'ko-KR', hasTouch:true, reducedMotion:motion,
  });
  page.setDefaultTimeout(6000);
  page.on('pageerror', error => issues.add(page.url()+' '+error.message));
  await page.addInitScript(value => localStorage.setItem('lang', value), lang);
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    const file = path.join(root, decodeURIComponent(url.pathname).replace(/\/$/, '/index.html'));
    if (url.origin!=='http://localhost' || !file.startsWith(root+path.sep)) return route.abort();
    if (!fs.existsSync(file)) {
      if (/lettering|thumbs|banner|\.js$/.test(url.pathname)) issues.add(url.pathname);
      return route.fulfill({status:404,body:''});
    }
    return route.fulfill({path:file}).catch(()=>{});
  });
  return page;
}

async function home(browser, lang) {
  const page = await localPage(browser,lang);
  await page.goto(base+'index.html?splash=0', {waitUntil:'domcontentloaded'});
  await page.waitForSelector('.hero-tl');
  const loaded = await page.evaluate(async () => {
    const marks = [...document.querySelectorAll('.card .thumb.card2 .lt')];
    for (const im of marks) im.loading='eager';
    await Promise.all(marks.map(im => im.decode()));
    return Array.from(new Set(marks.map(im => im.closest('.card').dataset.id))).sort();
  });
  assert.deepEqual(loaded, books.map(b=>b.id).sort());
  for (const [width,height] of [[1194,834],[834,1194],[390,844],[844,390]]) {
    await page.setViewportSize({width,height});
    const failed = await page.evaluate(async ({books,lang}) => {
      const errors=[];
      const cards = new Map([...document.querySelectorAll('#view-tales .card .thumb.card2 .lt')].map(n=>[n.closest('.card').dataset.id,n]));
      const hero = document.querySelector('.hero-tl'), pill = document.querySelector('#heroPlay');
      await hero.decode();
      if (hero.getBoundingClientRect().right > pill.getBoundingClientRect().left) errors.push('hero collision');
      if (!hero.src.endsWith(PTLettering.src(document.querySelector('#heroSlot .card').dataset.id,lang==='en'))) errors.push('hero file');
      for (const {id} of books) {
        const im = cards.get(id), url = im.src, parent = im.parentElement;
        const expected = lang==='ko' ? '/letters/'+id+'.' : '/'+id+'_lt_en.webp?';
        if (!url.includes(expected)) errors.push(id+' '+url);
        const w=parent.offsetWidth, h=parent.offsetHeight;
        if (!w || !h) {errors.push(id+' no card');continue}
        // 홈과 동화가 각각 만드는 4판 책의 표지에 같은 너비와 높이를 준다.
        const art=parent.querySelector('.art').src;
        const b=PTBook.make({art,coverLt:url,lt:url,bg:false,id:'check'});
        document.body.append(b.root);
        b.layout({x:0,y:0,w,h},0,0);
        const copy=b.root.querySelector('.cv img:last-of-type');
        await copy.decode();
        if (copy.src!==url || b.root.querySelector('.tl').src!==url) errors.push(id+' book title');
        for (const key of ['offsetLeft','offsetTop','offsetWidth','offsetHeight']) {
          if (Math.abs(copy[key]-im[key])>1) errors.push(id+' '+key+' '+copy[key]+'/'+im[key]);
        }
        b.root.remove();
      }
      return errors;
    }, {books,lang});
    assert.deepEqual(failed,[], lang+' '+width+' '+failed.slice(0,5).join(', '));
  }
  console.log('PASS',lang,loaded.length,'cards + book covers, banner, 4 viewports');
  await page.close();
}
async function titles(browser, lang) {
  const page = await localPage(browser,lang);
  for (const {id} of books) {
    await page.goto(base+'tales/'+id+'/index.html',{waitUntil:'domcontentloaded'});
    await page.waitForSelector('#startScreen .ttl-lt');
    await page.waitForSelector('#ptTitle img',{state:'attached'});
    for (const [width,height] of [[1194,834],[834,1194],[390,844],[844,390]]) {
      await page.setViewportSize({width,height});
      const failed=await page.evaluate(async ({id,lang})=>{
        const im=document.querySelector('.ttl-lt'), top=document.querySelector('#ptTitle img');
        await Promise.all([im.decode(),top.decode()]);
        await new Promise(resolve=>requestAnimationFrame(resolve));
        const r=im.getBoundingClientRect(), p=document.querySelector('#startScreen .pills').getBoundingClientRect();
        const errors=[];
        if (im.src!==top.src || !im.src.endsWith(PTLettering.src(id,lang==='en'))) errors.push('file '+im.src);
        if (!r.width || !r.height || r.x< -1 || r.y< -1 || r.right>innerWidth+1 || r.bottom>innerHeight+1) errors.push('outside viewport');
        if (r.right>p.left+1 && p.right>r.left+1 && r.bottom>p.top+1 && p.bottom>r.top+1) errors.push('button overlap');
        if (innerHeight>innerWidth && top.offsetWidth<1) errors.push('portrait title');
        return errors;
      },{id,lang});
      if (failed.length) issues.add(lang+' '+id+' '+width+' '+failed.join(' '));
    }
  }
  console.log('Checked',lang,books.length,'title screens in both orientations');
  await page.close();
}
// 카드 터치로 실제 페이지를 넘긴다. 동화가 인계받은 4판 책은 b4Make에서 b2Book으로 바뀐다.
async function tap(browser,id,lang,width,height) {
  const page = await localPage(browser,lang,'no-preference');
  try {
    await page.setViewportSize({width,height});
    await page.goto(base+'index.html?splash=0');
    const card = page.locator('#view-tales .card[data-id="'+id+'"]').first();
    await card.scrollIntoViewIfNeeded();
    await card.evaluate(el=>Promise.all([...el.querySelectorAll('img')].map(n=>n.decode())));
    const src = await card.locator('.lt').evaluate(im=>im.src);
    await card.tap();
    await page.waitForURL('**/tales/'+id+'/*',{waitUntil:'domcontentloaded'});
    await page.waitForSelector('#b2Book .tl',{state:'attached'});
    const images = await page.locator('#b2Book .tl, #b2Book .cv img:last-of-type').evaluateAll(list=>list.map(im=>im.src));
    assert.deepEqual(images,[src,src]);
    await page.waitForSelector('#b2Book',{state:'detached',timeout:8000});
    console.log('PASS touch',id,lang,width);
  } finally { await page.close(); }
}
(async () => {
  const browser=process.env.ENGINE==='webkit'?await webkit.launch():await chromium.launch({channel:'chrome'});
  try {
    for (const lang of ['ko','en']) await home(browser,lang);
    if (!process.argv.includes('--home')) {
      for (const lang of ['ko','en']) await titles(browser,lang);
      await tap(browser,'three_pigs','ko',1194,834);
      await tap(browser,'princess_pea','ko',834,1194);
      await tap(browser,'rabbit','en',390,844);
    }
    assert.deepEqual([...issues],[]);
    console.log('PASS',browser.browserType().name());
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
