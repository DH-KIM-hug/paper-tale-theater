/* Pack a portable, offline copy of the comparison. Never write to the app's thumbnails. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const base = path.resolve(__dirname, '..');
const project = path.resolve(base, '../../../..');
const out = path.join(project,'assets/raw/titles/preview/collection');

function pack() {
  const text = name => fs.readFileSync(path.join(base,name),'utf8');
  const data = text('books.js');
  const books = JSON.parse(data.replace(/^window\.proofBooks = /,'').replace(/;\s*$/,''));
  const files = {};
  function embed(dir,name) {
    if (Object.hasOwn(files,name)) throw new Error('Duplicate proof asset '+name);
    const type = name.endsWith('.svg') ? 'svg+xml' : 'webp';
    const bytes = fs.readFileSync(path.join(dir,name));
    if (!bytes.length) throw new Error(name);
    files[name] = 'data:image/'+type+';base64,'+bytes.toString('base64');
  }
  for (const {id,sample} of books) {
    const thumb = path.join(project,'assets/thumbs');
    const letters = path.join(base,sample ? '../cover-study/letters':'letters');
    embed(thumb,id+'_card.webp');
    for (const suffix of ['','_en']) {
      embed(thumb,id+'_lt'+suffix+'.webp');
      embed(letters,id+suffix+'.svg');
      embed(letters,id+suffix+'_solid.svg');
    }
  }
  const js = source => '<script>'+source.replace(/<\/script/gi,'<\\/script')+'</script>';
  const html = text('index.html')
    .replace('<link rel="stylesheet" href="collection.css">',()=>'<style>'+text('collection.css')+'</style>')
    .replace('<script src="books.js"></script>',()=>js(data+'window.proofAssets='+JSON.stringify(files)+';'))
    .replace('<script src="collection.js"></script>',()=>js(text('collection.js')));
  if (/<(?:link|script)[^>]+(?:href|src)="(?!data:)/i.test(html)) throw new Error('A file was not inlined');
  fs.mkdirSync(out,{recursive:true});
  fs.writeFileSync(path.join(out,'index.html'),html);
  console.log(books.length+' books, '+Object.keys(files).length+' embedded images, '+Buffer.byteLength(html)+' bytes');
  return path.join(out,'index.html');
}
if (require.main === module) pack();
module.exports = { pack, base, project, out };
