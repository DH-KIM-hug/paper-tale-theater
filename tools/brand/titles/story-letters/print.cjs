'use strict';
const { pack,output,root }=require('./pack.cjs');
const { chromium }=require('playwright-core');
const { pathToFileURL }=require('node:url');
const path=require('node:path');
const fs=require('node:fs');
const css=`
@page {size:1200px 1324px;margin:0}
@font-face{font-family:Proof;src:url("${pathToFileURL(root+'/assets/fonts/PretendardVariable.woff2').href}");font-weight:45 920}
html,body{max-width:none;padding:0;margin:0;font:18px/1.35 Proof,sans-serif;print-color-adjust:exact;-webkit-print-color-adjust:exact;background:#f8f6f1}
.paper{width:1200px;height:1324px;position:relative;break-after:page;padding:36px 48px}
.paper:last-child{break-after:auto}
.line{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:19px}
.line h1,.board h1{font-size:35px;font-weight:830}
.line span{font-size:20px;color:#00594d;font-weight:710}
.labels{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
.labels b{background:#e6e8e4;padding:6px 14px;text-align:center}
.labels b:last-child{background:#d8e9df;color:#00594d}
.block h2{font-size:22px;font-weight:710;margin:24px 0 10px}
.block p{font-size:18px;color:#414e4c;margin-top:11px}
.group,.block .group{gap:18px}
.cover{border-radius:4px}
.paper .bottomline{position:absolute;left:48px;right:48px;bottom:31px;display:flex;justify-content:space-between;padding-top:12px;border-top:1px solid #c6c8bb;color:#4a5953;font-size:17px}
.board{display:grid;grid-template-columns:repeat(2,1fr);gap:16px;width:1200px;padding:30px;background:#f8f6f1}
.board h1{grid-column:1/-1;margin:0 0 5px 0;font-size:29px}
.options{display:grid;grid-template-columns:repeat(2,1fr);gap:22px;margin-top:30px}
.options h2{font-size:23px;margin:10px 0 12px}
.options .ink{margin-top:18px;aspect-ratio:2.1;background:#d1e6ee}
.options p{margin-top:16px;line-height:1.6}
.allcovers{width:1200px}
.page3{height:auto;padding-bottom:42px}
`;
(async()=>{
  const file = pack();
  const browser=await chromium.launch({channel:'chrome',args:['--allow-file-access-from-files']});
  try{
    const p=await browser.newPage({viewport:{width:1200,height:1324},deviceScaleFactor:1.25});
    await p.goto(pathToFileURL(file).href);
    await p.addStyleTag({content:css});
    await p.evaluate(async()=>{
      const byId=id=>document.getElementById(id);
      const children=()=>[...byId('rows').children];
      const empty=(tag,cls,text='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=text;return el};
      const copy=(el)=>{
        const out=empty('div',el.className);
        out.innerHTML=el.innerHTML;
        return out;
      };
      const rows=children().map(s=>({
        title:s.querySelector('h2').textContent, note:s.querySelector('.idea').textContent,
        covers:[...s.querySelectorAll('.cover')].map(copy)
      }));
      const one=rows[0].covers[2].cloneNode(true);
      document.querySelector('section .variants button:last-child').click();
      const two=copy(document.querySelector('.frame-new .cover'));
      document.querySelector('[data-mode=ink]').click();
      const title2=copy(document.querySelector('.frame-new .cover'));
      document.querySelector('section .variants button').click();
      const title1=copy(document.querySelector('.frame-new .cover'));
      const sheet=empty('div','allcovers');
      const page=(i,heading,note)=>{
        const out=empty('div','paper');
        const top=empty('div','line');
        top.append(empty('h1','',heading),empty('span','',note));
        const tail=empty('div','bottomline');
        tail.append(empty('span','','톡톡 동화극장'),empty('span','','0'+i+'　/　03'));
        out.append(top,tail);
        return out;
      };
      for(let i=0;i<2;i++){
        const article=page(i+1,'이야기를 담은 글씨','한글 표지 비교');
        const labels=empty('div','labels');
        for(const text of ['기존 표지','지난 시안','이번 시안'])labels.append(empty('b','',text));
        article.append(labels);
        for(const row of rows.slice(i*3,i*3+3)) {
          const block=empty('div','block');
          const group=empty('div','group');
          group.append(...row.covers);
          block.append(empty('h2','',row.title),group,empty('p','',row.note));
          article.append(block);
        }
        sheet.append(article);
      }
      const pig=page(3,rows[0].title,'세 집을 그리는 두 가지 방법');
      const options=empty('div','options');
      for (const [i,cover,letter] of [[0,one,title1],[1,two,title2]]){
        const group=empty('div','pair');
        const [,name,note]=window.storyList[0].drawings[i];
        group.append(empty('h2','',name),cover,letter,empty('p','',note));
        options.append(group);
      }
      pig.append(options);
      const board=(title,cls)=>{
        const block=empty('div','board '+cls);
        block.append(empty('h1','',title));
        return block;
      };
      const gallery=board('이야기를 담은 글씨','six');
      const ink=board('글씨로 보는 여섯 이야기','sixInk');
      for (const [i,s] of children().entries()){
        gallery.append(rows[i].covers[2].cloneNode(true));
        const box=empty('div','');
        box.setAttribute('data-id',s.dataset.id);
        box.append(copy(s.querySelector('.ink')));
        ink.append(box);
      }
      document.body.replaceChildren(sheet,pig,gallery,ink);
      await Promise.all([...document.images].map(im=>im.decode()));
      await document.fonts.ready;
      for (const article of document.querySelectorAll('.paper')) {
        if (article.lastElementChild.getBoundingClientRect().bottom+9>article.querySelector('.bottomline').getBoundingClientRect().top) throw Error('Print overflow');
      }
    });
    for(const [name,sel] of [['letter-covers','.six'],['letter-type','.sixInk'],['letter-compare','.allcovers']]){
      await p.locator(sel).screenshot({type:'jpeg',quality:94,path:path.join(output,name+'.jpg')});
    }
    await p.evaluate(()=>{document.querySelectorAll('.board').forEach(el=>el.remove());document.querySelector('.allcovers').replaceWith(...document.querySelector('.allcovers').children)});
    const pdf=path.join(output,'letter-compare.pdf');
    await p.pdf({path:pdf,printBackground:true,preferCSSPageSize:true,tagged:true});
    console.log(fs.statSync(pdf).size,'bytes for PDF');
    await p.evaluate(()=>{document.querySelectorAll('.paper').forEach((el,i)=>{if(i<2)el.remove()});document.querySelector('.bottomline').remove();document.querySelector('.paper').classList.add('page3')});
    await p.locator('.page3').screenshot({type:'jpeg',quality:95,path:path.join(output,'letter-pigs.jpg')});
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
