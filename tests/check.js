// Run: node tests/check.js
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const root=path.join(__dirname,'..');
const {makeDeck,glossaries,pages,numbers,speechWords}=vm.runInNewContext(
  fs.readFileSync(path.join(root,'course.js'),'utf8')+';({makeDeck,glossaries,pages,numbers,speechWords})'
);
for(const word of speechWords){
  const slug=word.replaceAll(' ','-');
  assert(fs.existsSync(path.join(root,'assets/words',slug+'.mp3')));
  if(!numbers.includes(word))assert(fs.existsSync(path.join(root,'assets/cards',slug+'.webp')));
}
const stats=[];
for(let n=0;n<pages.length;n++){
  for(const mode of ['vocabulary','grammar']){
    for(let i=0;i<200;i++){
      const deck=makeDeck(n,mode,i*998917);
      const seen=new Set();
      for(const q of deck){
        if(q.type==='pairs'){
          assert.equal(new Set(q.order).size,q.left.length);
          assert.equal(new Set(q.left).size,q.left.length);
          assert.equal(new Set(q.right).size,q.left.length);
          q.right.forEach(w=>seen.add(w));
        }else if(q.type==='tiles'){
          assert.equal([...q.answer].sort().join(' '),[...q.bank].sort().join(' '));
          assert.notEqual(q.answer.join(' '),q.bank.join(' '));
        }else{
          assert.equal(q.bank.filter(a=>a===q.answer).length,1);
          assert.equal(new Set(q.bank).size,q.bank.length);
          assert(q.bank.length>=3);
          seen.add(q.spoken);
        }
      }
      if(mode==='vocabulary'){
        const words=n?glossaries[n].flatMap(g=>g.slice(1)):glossaries[n][0].slice(1);
        for(const word of words)assert(seen.has(word),'Missing word: '+word);
      }
      if(i===0)stats.push([pages[n].id,mode,deck.length,deck.filter(q=>q.type==='pairs').length,
        deck.reduce((s,q)=>s+(q.type==='pairs'?q.left.length:1),0)]);
    }
  }
}
console.table([['Page','Task','Steps','Pair boards','Answers'],...stats]);
console.log('200 seeds x 8 decks OK.');

