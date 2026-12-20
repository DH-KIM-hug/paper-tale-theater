/* 비교 페이지와 같은 DOM을 사용한다. 표지 그림은 720 × 540, PDF 설명은 선택 가능한 글자다. */
'use strict';
const {pack, books, root, output} = require('./pack.cjs');
const {chromium} = require('playwright-core');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');
const font = pathToFileURL(path.join(root,'assets/fonts/PretendardVariable.woff2')).href;
const file = name => path.join(output,name);
const style = `
@font-face{font-family:Proof;src:url("${font}");font-weight:45 920}
@page{size:A4;margin:0}
:root, body{font:20px/1.38 Proof,sans-serif;margin:0;padding:0;max-width:none;print-color-adjust:exact;-webkit-print-color-adjust:exact}
header,footer,dialog,.intro,.mark{display:none!important}
#rows{display:flex!important;flex-wrap:wrap;justify-content:center;gap:20px 24px}
main{width:1776px;padding:44px 52px}
section{width:400px;flex:none;break-inside:avoid}
.section-title{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:32px;
 padding-bottom:20px;border-bottom:2px solid #c4cbc0}
.section-title h1{font-weight:810;font-size:43px}
.section-title b{font-size:23px;font-weight:675;color:#155846}
.caption{padding:3px 0 0;gap:12px}
.caption h2{font-size:22px;font-weight:685}
.num{font-size:18px;letter-spacing:.04em;color:var(--green)}
.cover{border-radius:7px;box-shadow:none}
#rows.pair{max-width:none;gap:0}
#rows.pair section{width:1472px;padding:0;border:none}
#rows.pair figcaption,#rows.pair .caption,#rows.pair .idea{display:none}
#rows.pair .duo{gap:32px}
#rows.pair .cover{border-radius:0}
.sheet{width:210mm;height:296.8mm;position:relative;break-after:page;padding:8mm 11mm 7mm;background:#f8f6f0}
.sheet:last-child{break-after:auto}
.sheet .section-title{margin:0 0 9px;padding-bottom:9px;border-width:1px}
.sheet .section-title h1{font-size:23px}
.sheet .section-title b{font-size:14px}
.labels{display:flex;gap:16px;margin:0 0 7px;font-size:14px;text-align:center}
.labels span{width:50%;font-weight:700;color:#494942}
.labels span:last-child{color:#125343}
.pair-row{margin:0 0 13px}
.pair-row img{display:block;width:100%;height:auto}
.pair-row h2{font-size:15px;font-weight:760;margin-bottom:6px;line-height:1.3}
.pair-row p{margin-top:5px;font-size:13px;line-height:1.35;color:#30443f;text-wrap:pretty}
.folio{position:absolute;bottom:6mm;left:11mm;right:11mm;display:flex;justify-content:space-between;
  border-top:1px solid #c4cbc0;padding-top:6px;font-size:12px;color:#52645c}
`;

async function choose(page,mode,heading) {
  await page.evaluate(async ({mode,heading})=>{
    document.querySelector('[data-view="'+mode+'"]').click();
    document.querySelector('main .section-title')?.remove();
    if (heading) {
      const h=document.createElement('div');
      h.className='section-title';
      h.innerHTML='<h1>이야기를 담은 글씨</h1><b>'+heading+'　·　'+shelfBooks.length+'권</b>';
      document.querySelector('main').prepend(h);
    }
    await Promise.all([...document.images].map(img=>img.decode()));
    await document.fonts.ready;
  },{mode,heading});
}
(async()=>{
  pack();
  const browser = await chromium.launch({channel:'chrome',args:['--allow-file-access-from-files']});
  try {
    const page=await browser.newPage({viewport:{width:1776,height:1240}});
    await page.goto(pathToFileURL(file('shelf.html')).href);
    await page.addStyleTag({content:style});
    for (const [mode,heading,name] of [['new','새 한글 표지','shelf.jpg'],['ink','글씨만 보기','shelf-letters.jpg']]) {
      await choose(page,mode,heading);
      await page.locator('main').screenshot({type:'jpeg',quality:94,path:file(name)});
    }
    await choose(page,'pair');
    const duos=page.locator('.duo');
    const cards=[];
    for(let i=0;i<books.length;i++){
      const item=duos.nth(i);
      const box=await item.boundingBox();
      assert.equal(box.width,1472);
      assert.equal(box.height,540);
      cards.push('data:image/jpeg;base64,'+(await item.screenshot({type:'jpeg',quality:94})).toString('base64'));
    }
    const count=await page.evaluate(async ({cards,books})=>{
      const num=i=>String(i+1).padStart(2,'0');
      const pages=Math.ceil(books.length/3);
      document.body.replaceChildren();
      document.title='이야기를 담은 글씨 · 한글 표지 '+books.length+'권';
      for (let p=0;p<pages;p++){
        const s=document.createElement('article');
        s.className='sheet';
        s.innerHTML='<div class="section-title"><h1>이야기를 담은 글씨</h1><b>한글 표지 '+books.length+'권</b></div>'+
          '<div class="labels"><span>기존 글씨</span><span>새 글씨</span></div>';
        for (let i=p*3;i<Math.min(books.length,p*3+3);i++){
          const b=books[i], row=document.createElement('div');
          row.className='pair-row';
          const img=new Image(); img.src=cards[i]; img.alt=b.title+' 기존 표지와 새 표지';
          const h=document.createElement('h2'), idea=document.createElement('p');
          h.textContent=num(i)+'　'+b.title;
          idea.textContent=b.idea;
          row.append(h,img,idea); s.append(row);
        }
        const foot=document.createElement('div');foot.className='folio';
        foot.innerHTML='<span>톡톡 동화극장</span><span>'+num(p)+'　/　'+pages+'</span>';
        s.append(foot); document.body.append(s);
      }
      await Promise.all([...document.images].map(img=>img.decode()));
      await document.fonts.ready;
      for(const el of document.querySelectorAll('.sheet')){
        const row=el.querySelector('.folio').previousElementSibling;
        if (row.getBoundingClientRect().bottom>el.querySelector('.folio').getBoundingClientRect().top-4)
          throw new Error('페이지 넘침 '+row.querySelector('h2').textContent+' '+(row.getBoundingClientRect().bottom-el.querySelector('.folio').getBoundingClientRect().top));
      }
      return pages;
    },{books,cards});
    await page.pdf({path:file('shelf-compare.pdf'),printBackground:true,preferCSSPageSize:true,tagged:true});
    console.log(count+' pages');
  } finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1});
