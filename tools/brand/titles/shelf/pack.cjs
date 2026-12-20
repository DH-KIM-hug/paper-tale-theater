/* 앱 데이터와 대조한 뒤 인터넷 연결 없이도 열리는 한 파일로 묶는다. */
'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const root = path.resolve(__dirname,'../../../..');
const output = path.join(root,'assets/raw/titles/shelf');
const read = name => fs.readFileSync(path.resolve(__dirname,name),'utf8');
const app = '../../../../engine/lettering.js';
const {shelfBooks:books, PTLettering:titles} = Function('window',read(app)+read('books.js')+';return window')({});

function pack() {
  const catalogue = Function(read('../../../../tales/catalog.js')+';return TALES.filter(t=>t.ready&&!t.hidden);')();
  assert.deepEqual(books.map(b=>[b.id,b.title]), catalogue.map(b=>[b.id,b.title]),'공개 목록과 비교 목록 확인');
  const assets={};
  function add(file) {
    const key = file.split('?')[0];
    assert.ok(!assets[key] && /^assets\/thumbs\/(letters\/)?[a-z0-9_]+\.(svg|webp)$/.test(key),key);
    const type=key.endsWith('.svg')?'svg+xml':'webp';
    const data=fs.readFileSync(path.join(root,key));
    assets[key]='data:image/'+type+';base64,'+data.toString('base64');
  }
  for (const {id} of books) {
    add('assets/thumbs/'+id+'_card.webp');
    add('assets/thumbs/'+id+'_lt.webp');
    add(titles.src(id,false));
  }
  const script = s => '<script>'+s.replace(/<\/script/gi,'<\\/script')+'</script>';
  const html = read('index.html')
    .replace('<link rel="stylesheet" href="shelf.css">',()=>'<style>'+read('shelf.css')+'</style>')
    .replace(`<script src="${app}"></script>`,()=>script(read(app)))
    .replace('<script src="books.js"></script>',()=>script(read('books.js')+'window.shelfAssets='+JSON.stringify(assets)+';'))
    .replace('<script src="shelf.js"></script>',()=>script(read('shelf.js')));
  assert.doesNotMatch(html,/<script src=|stylesheet" href=|file:\/\/\/|\/Users\//);
  fs.mkdirSync(output,{recursive:true});
  const file=path.join(output,'shelf.html');
  fs.writeFileSync(file,html);
  console.log(books.length+' books, '+Object.keys(assets).length+' assets, '+fs.statSync(file).size+' bytes');
  return file;
}

if (require.main===module) pack();
module.exports={pack,books,titles,root,output};
