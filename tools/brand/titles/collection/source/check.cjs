/* Check the SVG ink at the 200 × 150 shelf size.
 * Check individual letters before the surrounding outline is applied.
 */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const { pack } = require('./pack.cjs');

async function verify() {
  const file = pack();
  const browser = await chromium.launch({channel:'chrome'});
  try {
    const page = await browser.newPage({viewport:{width:1194,height:834}});
    await page.goto(pathToFileURL(file).href);
    const errors = await page.evaluate(async () => {
      const errors = [];
      const books = window.proofBooks;
      const live = books.filter(b=>!b.studyOnly);
      if (document.querySelectorAll('article').length!==live.length) errors.push('Wrong book count');
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d',{willReadFrequently:true});
      for (const book of books) {
        for (const lang of [0,1]) {
          const title = lang ? book.english : book.title;
          const stem = book.id+(lang?'_en':'');
          const [x,y,w,h] = book.place[lang];
          const [art,old,mark,mono] = await Promise.all([
            book.id+'_card.webp',book.id+'_lt'+(lang?'_en':'')+'.webp',stem+'.svg',stem+'_solid.svg'
          ].map(async file=>{
            const img = new Image();
            img.src = window.proofAssets[file];
            await img.decode();
            return img;
          }));
          if (!old.width || !art.width) errors.push(stem+' missing original');
          const scale = Math.min(2*w/mark.width,1.5*h/mark.height);
          const width = scale*mark.width, height = scale*mark.height;
          if (x*2<width/2 || x*2+width/2>200 || 1.5*y+height>150 || y<0) errors.push(stem+' outside card');
          if (book.sample) continue;
          const raw = new TextDecoder().decode(Uint8Array.from(atob(mono.src.split(',')[1]), c=>c.charCodeAt(0)));
          const svg = new DOMParser().parseFromString(raw,'image/svg+xml').documentElement;
          const chars = Array.from(title.replace(/\s+/g,''));
          const paths = Array.from(svg.querySelectorAll('path'));
          if (svg.getAttribute('aria-label')!==title || chars.length!==paths.length) errors.push(stem+' spelling');
          canvas.width = Math.ceil(width*4);
          canvas.height = Math.ceil(height*4);
          const seen = new Uint8Array(canvas.width*canvas.height);
          for (const [i,path] of paths.entries()) {
            const glyph = svg.cloneNode(false);
            glyph.append(path.cloneNode(true));
            const img = new Image();
            img.src = 'data:image/svg+xml,'+encodeURIComponent(glyph.outerHTML);
            await img.decode();
            ctx.clearRect(0,0,canvas.width,canvas.height);
            ctx.drawImage(img,0,0,canvas.width,canvas.height);
            const pixels = ctx.getImageData(0,0,canvas.width,canvas.height).data;
            let ink = 0, clipped = false, touched = false;
            for (let j=0;j<seen.length;j++) {
              if (pixels[4*j+3]<=115) continue;
              ink++;
              if (seen[j]) touched=true;
              seen[j]=1;
              if (j<canvas.width || j>=seen.length-canvas.width ||
                  j%canvas.width===0 || j%canvas.width===canvas.width-1) clipped=true;
            }
            if (!ink || clipped || touched) errors.push({stem,char:chars[i],ink,clipped,touched});
          }
        }
      }
      return errors;
    });
    assert.deepEqual(errors,[]);
    console.log('All cover pairs decoded. New lettering passed the spacing and crop checks.');
  } finally {
    await browser.close();
  }
}
verify().catch(e=>{console.error(e);process.exitCode=1});
