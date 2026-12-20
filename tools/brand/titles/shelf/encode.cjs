/* 로컬 원본에서 글씨를 다시 묶는다. 기본값은 작업 폴더 출력이다. */
'use strict';
const {execFileSync}=require('node:child_process');
const fs=require('node:fs');
const path=require('node:path');
const {books,root,output,titles}=require('./pack.cjs');
const sources=require('./prompts.json');
const pilot=path.join(root,'assets/raw/titles/story-letters/originals');
const destination=process.argv.includes('--apply') ?
  path.join(root,'assets/thumbs/letters') : path.join(output,'encoded');
const chosen=process.argv.slice(2).filter(a=>a!=='--apply');
const entries=(chosen.length ? chosen.map(id=>books.find(b=>b.id===id)) : books).map(b=>{
  if (!b) throw new Error('books.js에 등록된 책 ID를 입력해 주세요.');
  const name=path.basename(titles.src(b.id,false).split('?')[0]);
  let input;
  if(name.endsWith('.svg')) input=path.join(root,'assets/thumbs/letters',name);
  else if(sources[b.id]) input=path.join(output,'originals',sources[b.id].original);
  else input=path.join(pilot,(b.id==='three_pigs'?'pigs-paper':b.id)+'.png');
  fs.accessSync(input,fs.constants.R_OK);
  return {name,input};
});
fs.mkdirSync(destination,{recursive:true});
for (const {name,input} of entries) {
  const target=path.join(destination,name);
  if(name.endsWith('.svg')) {
    if (input!==target) fs.copyFileSync(input,target);
    continue;
  }
  // PNG IHDR의 가로세로 비율을 살리고 큰 정사각형은 별도로 높이를 제한한다.
  const data=fs.readFileSync(input);
  const ratio=data.readUInt32BE(16)/data.readUInt32BE(20);
  const width=Math.min(912,Math.round(518*ratio));
  execFileSync('cwebp',['-quiet','-m','6','-q','86','-alpha_q','100',
    '-resize',String(width),'0',input,'-o',target]);
}
console.log(entries.length+'개 저장',path.relative(root,destination));
