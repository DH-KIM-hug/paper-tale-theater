/* Export an offline proof without including any unrelated cover or requiring a font install. */
'use strict';
const path=require('node:path');
const fs=require('node:fs');
const root=path.resolve(__dirname,'../../../..');
const output=path.join(root,'assets/raw/titles/story-letters');
const local=name=>path.join(__dirname,name);
function pack(){
  const read=name=>fs.readFileSync(local(name),'utf8');
  const window={};
  Function('window',read('../collection/books.js')+read('proofs.js'))(window);
  const list=window.storyList.map(entry=>window.proofBooks.find(b=>b.id===entry.id));
  const media={};
  function add(type,file){
    const key=type+'/'+path.basename(file);
    if (Object.hasOwn(media,key)) throw Error('Duplicate asset '+key);
    const fmt=file.endsWith('.svg')?'svg+xml':'webp';
    media[key]='data:image/'+fmt+';base64,'+fs.readFileSync(file).toString('base64');
  }
  for (const [i,book] of list.entries()){
    if(!book || book.studyOnly) throw Error('Check catalogue');
    add('art',path.join(root,'assets/thumbs',book.id+'_card.webp'));
    add('app',path.join(root,'assets/thumbs',book.id+'_lt.webp'));
    add('last',local('../'+(book.sample?'cover-study':'collection')+'/letters/'+book.id+'.svg'));
    for (const [key] of window.storyList[i].drawings){
      add('new',local('letters/'+window.storyLetters[key][0]));
    }
  }
  const script=val=>'<script>'+val.replace(/<\/script/gi,'<\\/script')+'</script>';
  const html=read('index.html')
    .replace('<link rel="stylesheet" href="styles.css">',()=>'<style>'+read('styles.css')+'</style>')
    .replace('<script src="../collection/books.js"></script>',()=>script('window.proofBooks='+JSON.stringify(list)+';\nwindow.storyAssets='+JSON.stringify(media)+';'))
    .replace('<script src="proofs.js"></script>',()=>script(read('proofs.js')))
    .replace('<script src="display.js"></script>',()=>script(read('display.js')));
  if (/<script src=|stylesheet" href=|file:\/\/\/|\/Users\//.test(html)) throw Error('External file in proof');
  fs.mkdirSync(output,{recursive:true});
  const file=path.join(output,'letters.html');
  fs.writeFileSync(file,html);
  console.log(list.length+' books, '+Object.keys(media).length+' images, '+fs.statSync(file).size+' bytes');
  return file;
}
if (require.main===module) pack();
module.exports={pack,root,output};
