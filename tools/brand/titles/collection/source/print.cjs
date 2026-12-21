/* Print the very same pairs as the preview. Run from the project root with Node
 * and playwright-core installed. PYTHON should have PyMuPDF for PDF compression.
 */
'use strict';
const { chromium } = require('playwright-core');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { pathToFileURL } = require('node:url');
const { execFileSync } = require('node:child_process');
const { pack, project, out } = require('./pack.cjs');

const styles = `
@font-face{font-family:Proof;src:url("${pathToFileURL(project+'/assets/fonts/PretendardVariable.woff2').href}") format('woff2');font-weight:45 920}
@page{size:1000px 1400px;margin:0}
html,body{background:#fff;margin:0;padding:0;max-width:none;font:18px/1.4 Proof,sans-serif;print-color-adjust:exact;-webkit-print-color-adjust:exact}
.page{width:1000px;height:1400px;padding:40px 52px;position:relative;break-after:page}
.page:last-child{break-after:auto}
.page header,.bottom,.bookname{display:flex;align-items:baseline;justify-content:space-between}
.page header strong{color:#0f5a4e;font-size:21px}
h1 {font-size:35px;font-weight:800;letter-spacing:-.035em}
.pair,.legend{display:grid;grid-template-columns:repeat(2,1fr);gap:20px}
.legend{margin-top:18px}
.legend span{background:#eff1ed;font-size:18px;font-weight:695;padding:6px 12px}
.legend span+span{background:#dfede4;color:#0f5a4e}
.bookname{margin:23px 0 9px;line-height:1.3;align-items:center}
.bookname small{font-size:16px;color:#526653;font-weight:620}
.bookname small.hold{color:#8c3724}
.bookname h2{font-weight:730;font-size:22px}
.num{margin-right:13px;color:#52726a;font-size:18px;font-variant-numeric:tabular-nums}
.page .plate{border-radius:0}
.page .proposed .mark{filter:none}
.bottom{position:absolute;left:52px;right:52px;bottom:36px;border-top:1px solid #b8c4bf;padding-top:14px;font-size:17px;color:#42565b}
.board{display:grid;grid-template-columns:repeat(5,1fr);gap:14px;width:1440px;padding:22px;background:#f6f7f4}
.board .plate{border-radius:6px}
.board h1{grid-column:1/-1;font-size:30px;line-height:1.5}
`;
async function output(browser, lang, file, temp) {
  const page = await browser.newPage({viewport:{width:1440,height:1400},deviceScaleFactor:1.35});
  await page.goto(pathToFileURL(file).href+(lang==='en'?'#lang=en':''));
  await page.addStyleTag({content:styles});
  const count = await page.evaluate(async lang => {
    const books = window.proofBooks;
    const lookup = new Map(books.map(b=>[b.id,b]));
    const name = lang==='en'?'영어':'한글';
    const read = () => Array.from(document.querySelectorAll('#books article'), a=>{
      const b=lookup.get(a.dataset.id);
      const duo=Array.from(a.querySelectorAll('.plate'), button=>{
        const box=document.createElement('div');
        box.className=button.className;
        box.append(...button.querySelectorAll('img'));
        return box;
      });
      return {b,title:lang==='en'?b.english:b.title,duo};
    });
    const list = read();
    const board=document.createElement('div');
    board.className='board';
    board.innerHTML='<h1>새 표지　·　'+name+' '+list.length+'권</h1>';
    for (const {duo} of list) board.append(duo[1].cloneNode(true));
    const menu=document.getElementById('section');
    if (Array.from(menu.options).some(opt=>opt.value==='study')) {
      menu.value='study';
      menu.dispatchEvent(new Event('change'));
      list.push(...read());
    }
    if (list.length!==books.length || new Set(list.map(i=>i.b.id)).size!==books.length) throw Error('Bad book count');
    const pages = Math.ceil(list.length/3);
    const pad = n => String(n).padStart(2,'0');
    document.body.replaceChildren();
    document.title='동화 표지 비교 · '+name+' '+list.length+'권';
    for(let i=0;i<pages;i++) {
      const sheet=document.createElement('section');
      sheet.className='page';
      sheet.innerHTML=`<header><h1>동화 표지 비교</h1><strong>${name}</strong></header>
          <div class="legend"><span>기존 글씨</span><span>새 글씨</span></div>
          <div class="bottom"><span>톡톡 동화극장</span><span>${pad(i+1)}　/　${pad(pages)}</span></div>`;
      for(const [j,{b,title,duo}] of list.slice(i*3,i*3+3).entries()) {
        const row=document.createElement('div');
        row.className='bookname';
        row.innerHTML=`<h2><span class="num">${pad(i*3+j+1)}</span></h2>`;
        row.querySelector('h2').append(title);
        if (b.studyOnly || b.sample) {
          const tag=document.createElement('small');
          tag.textContent=b.studyOnly?'출시 보류 · 비공개 시안':'앞서 본 시안';
          if (b.studyOnly) tag.className='hold';
          row.append(tag);
        }
        const pair=document.createElement('div');
        pair.className='pair';
        pair.append(...duo);
        sheet.append(row,pair);
      }
      document.body.append(sheet);
    }
    document.body.append(board);
    await document.fonts.ready;
    await Promise.all(Array.from(document.images,img=>{img.loading='eager';return img.decode()}));
    if (!document.fonts.check('bold 22px Proof')) throw Error('Missing print type');
    for(const section of document.querySelectorAll('.page')) {
      const bottom=section.querySelector('.bottom').getBoundingClientRect();
      const last=section.lastElementChild.getBoundingClientRect();
      if (bottom.top-last.bottom<9) throw Error('Page overflow '+(bottom.top-last.bottom));
    }
    return pages;
  },lang);
  const dest=path.join(out,'all-'+lang);
  await page.locator('.board').screenshot({type:'jpeg',quality:94,path:dest+'.jpg'});
  await page.locator('.board').evaluate(b=>b.remove());
  const raw = path.join(temp,lang+'.pdf');
  await page.pdf({path:raw,printBackground:true,preferCSSPageSize:true,tagged:true});
  await page.close();
  execFileSync(process.env.PYTHON || 'python3',['-c',`
from pathlib import Path
import sys
import pymupdf
raw, target, n = sys.argv[1:]
with pymupdf.open(raw) as pdf:
    assert len(pdf)==int(n)
    pdf.set_metadata({'title':pdf.metadata.get('title','')})
    pdf.rewrite_images(quality=93,bitonal=False,gray=False)
    pdf.save(target,garbage=4,deflate=True)
with pymupdf.open(target) as pdf:
    assert len(pdf)==int(n)
    assert all('기존 글씨' in p.get_text() and '새 글씨' in p.get_text() for p in pdf)
    assert b'file:///' not in Path(target).read_bytes()
`,raw,dest+'.pdf',String(count)],{stdio:'inherit'});
  console.log(lang,count,'pages',fs.statSync(dest+'.pdf').size,'bytes');
}
async function main(){
  const file=pack();
  const browser=await chromium.launch({channel:'chrome',args:['--allow-file-access-from-files']});
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'cover-print-'));
  try {
    for(const lang of ['ko','en']) await output(browser,lang,file,temp);
  } finally {
    await browser.close();
    fs.rmSync(temp,{force:true,recursive:true});
  }
}
main().catch(e=>{ console.error(e); process.exitCode=1; });
