// Run: node tests/check.js
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const root=path.join(__dirname,'..');
const {makeDeck,glossaries,pages,numbers,speechWords}=vm.runInNewContext(
  fs.readFileSync(path.join(root,'course.js'),'utf8')+';({makeDeck,glossaries,pages,numbers,speechWords})'
);
const {paintedWords,paintColours,artAliases}=vm.runInNewContext(
  fs.readFileSync(path.join(root,'art.js'),'utf8')+';({paintedWords,paintColours,artAliases})'
);
const artFiles=[...paintedWords].map(word=>word.replaceAll(' ','-')+'.webp').sort();
assert.deepEqual(fs.readdirSync(path.join(root,'assets/painted')).filter(f=>f.endsWith('.webp')).sort(),artFiles);
for(const word of speechWords){
  const slug=word.replaceAll(' ','-');
  assert(fs.existsSync(path.join(root,'assets/words',slug+'.mp3')));
  if(!numbers.includes(word))assert(paintedWords.has(word)||paintColours[word],word);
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

const data=vm.runInNewContext(['course','workbook','voices'].map(f=>fs.readFileSync(path.join(root,f+'.js'),'utf8')).join('\n')+
  ';({units,extrasByPage,activityIndex,workbookDeck,recordings,countWords,friendNames})');
const {activityIndex,units,workbookDeck,recordings}=data;
const recorded=w=>!w||speechWords.has(w.toLowerCase())||Object.hasOwn(recordings,w);
for(const [w,id] of Object.entries(recordings))assert(fs.statSync(path.join(root,'assets/voice',id+'.mp3')).size>800,w);
assert.equal(data.countWords.length,12);
assert.equal(units.flat().length,23);
assert.equal(activityIndex.size,units.flat().flatMap(u=>u.tasks).length+data.extrasByPage.flat().length);
for(const u of units.flat())for(const w of u.words)assert(recorded(w),w);
const {hiClip}=vm.runInNewContext(fs.readFileSync(path.join(root,'hi.js'),'utf8')+';({hiClip})',{friendNames:data.friendNames});
const hiFiles=new Set();
function checkHiClip(text,speaker){
  const file=hiClip(text,speaker);
  assert(file&&fs.statSync(path.join(root,file)).size>1500,text);
  hiFiles.add(path.basename(file));
}
for(const word of units[0][0].words)checkHiClip(word);
for(const q of workbookDeck(activityIndex.get('warmup/hello/listen').task,0))checkHiClip(q.clue);
for(const q of workbookDeck(activityIndex.get('warmup/hello/talk').task,0)){
  checkHiClip(q.clue,'Lucy');
  checkHiClip(q.spoken,'Ben');
}
const chat=activityIndex.get('warmup/hello/read').task;
for(const [meetings,friend] of data.friendNames.entries()){
  for(const firstQuestion of ['name','mood']){
    const deck=workbookDeck(chat,451,{meetings,firstQuestion});
    assert.equal(deck.length,4);
    for(const q of deck){checkHiClip(q.spoken,'Jo');checkHiClip(q.clue,friend)}
    assert.deepEqual(deck[1].bank,deck[2].bank);
    const name=firstQuestion==='name'?1:2;
    assert.equal(deck[name].answer,'What’s your name?');
    assert.equal(deck[name].clue,'I’m '+friend+'.');
    assert.equal(deck[3-name].answer,'How are you?');
    assert.equal(deck[3].answer,'Goodbye, '+friend+'!');
    for(const q of deck)for(const text of [q.clue,...q.bank])assert(recorded(text),text);
  }
}
assert.deepEqual([...hiFiles].sort(),fs.readdirSync(path.join(root,'assets/hi')).filter(f=>f.endsWith('.mp3')).sort());
assert.equal(new Set(Object.values(recordings)).size,fs.readdirSync(path.join(root,'assets/voice')).filter(f=>f.endsWith('.mp3')).length);
for(const u of units.flat()){
  for(const word of [u.prize,...u.words]){
    if(word.length===1||data.countWords.includes(word)||['the','this'].includes(word))continue;
    assert(paintedWords.has(artAliases[word]||word)||paintColours[word],word);
  }
}
for(const [id,letters] of [['a','abcdefgh'],['b','ijklmnopq'],['c','rstuvwxyz']]){
  const lesson=units[0].find(u=>u.id===id);
  assert.equal(lesson.words.length,letters.length);
  for(const w of lesson.words)assert(fs.statSync(path.join(root,'assets/letters',w+'.mp3')).size>800);
  for(const task of lesson.tasks)for(let i=0;i<200;i++)for(const sticker of [true,false]){
    const deck=workbookDeck(task,i*998917,{sticker});
    const memory=task.id==='memory';
    assert.equal(deck.length,memory?4:lesson.words.length);
    assert.equal(new Set(deck.map(q=>q.spoken)).size,deck.length);
    for(const q of deck){
      assert(lesson.words.includes(q.spoken)&&q.letterLesson);
      assert.equal(q.bank.length,sticker&&!memory&&!q.spell?4:3);
      if(q.spell)assert(q.answer===q.spoken[q.spoken==='box'?2:0]&&q.bank.every(c=>letters.includes(c)));
      if(memory){
        assert.equal(new Set(q.cards).size,sticker?6:4);
        assert(q.bank.every(w=>q.cards.includes(w)));
      }
    }
  }
}
const phonicsWords=new Set(['touch','buzz','start-ship','start-chick','start-three','start-phone','start-this']);
for(const u of units[0].filter(u=>u.phonics)){
  u.words.forEach(w=>phonicsWords.add(w));
  for(const t of u.tasks)for(let i=0;i<200;i++)for(const sticker of [true,false]){
    const deck=workbookDeck(t,i*998917,{sticker});
    const voice=deck[0].soundGame==='voice';
    assert.equal(deck.length,voice?4:6);
    assert.equal(new Set(deck.map(q=>q.spoken)).size,deck.length);
    if(voice)assert.equal(deck.filter(q=>q.answer==='quiet').length,2);
    for(const q of deck){
      phonicsWords.add(q.spoken);
      assert(q.spoken.includes(q.blend));
      if(voice)assert.equal(q.answer,['thin','thanks','thumb'].includes(q.spoken)?'quiet':'buzzy');
      else assert(u.words.includes(q.spoken));
      if(q.spell){
        assert.equal(q.spoken.slice(q.gap,q.gap+2),q.answer);
        assert.equal(q.bank.length,sticker&&u.id==='e'?4:2);
        assert(q.bank.every(code=>(u.id==='d'?['sh','ch']:sticker?['sh','ch','th','ph']:['th','ph']).includes(code)));
      }
      if(q.soundGame)assert.deepEqual(q.bank,q.options);
    }
  }
}
assert.deepEqual([...phonicsWords].map(w=>w+'.mp3').sort(),fs.readdirSync(path.join(root,'assets/phonics')).filter(f=>f.endsWith('.mp3')).sort());
const fTasks=units[0].find(u=>u.id==='f').tasks;
const allLetters='abcdefghijklmnopqrstuvwxyz';
for(const c of allLetters)assert(fs.statSync(path.join(root,'assets/alphabet',c+'.mp3')).size>800);
for(let i=0;i<200;i++)for(const again of [false,true]){
  const [twins,partners,trains,book]=fTasks.map(t=>workbookDeck(t,i*998917,{sticker:again,fourPairs:again}));
  assert.equal(twins.length,again?7:9);
  assert.equal(twins.flatMap(q=>q.right).sort().join(''),allLetters);
  for(const q of partners){
    assert.notEqual(q.glyph,q.answer);
    assert.equal(q.glyph.toLowerCase(),q.answer.toLowerCase());
  }
  for(const q of trains){
    assert(allLetters.includes(q.run.join('').toLowerCase()));
    assert.equal(q.gaps.length,again?2:1);
    for(const pos of q.gaps)assert(q.bank.includes(q.run[pos]));
  }
  assert.equal(book.map(q=>q.glyph).join(''),allLetters);
  for(const q of book){
    assert.equal(q.answer[q.glyph==='x'?2:0],q.glyph);
    assert.equal(q.bank.filter(w=>w.includes(q.glyph)).length,1);
  }
}
for(const t of data.extrasByPage[0]){
  assert(!units[0].some(u=>u.tasks.some(x=>x.name===t.name)));
  for(const sticker of [false,true])for(let seed=0;seed<200;seed++){
    const deck=workbookDeck(t,seed,{sticker});
    for(const [i,q] of deck.entries()){
      assert(q.skill);
      for(const w of q.words||q.bank){
        const folder=units[0].some(u=>u.letterRange&&u.words.includes(w))?'letters':'phonics';
        assert(fs.statSync(path.join(root,'assets',folder,w+'.mp3')).size>800,w);
        assert(paintedWords.has(w),w);
      }
      if(q.skill==='trail'){
        assert.equal(q.words.length,sticker||i>=3?3:2);
        assert(q.words.every(w=>q.bank.includes(w)));
        assert(q.words.some((w,j)=>q.bank[j]!==w));
      }
      if(q.skill==='beats')assert.equal(+q.answer,q.parts.split('·').length);
      if(q.skill==='last'){
        const end=w=>w==='phone'?'n':w.endsWith('ck')?'k':w.endsWith('sh')?'sh':w.at(-1);
        assert.equal(end(q.options[0]),end(q.options[1]));
        assert.notEqual(end(q.answer),end(q.options[0]));
      }
    }
  }
}
const familyData=vm.runInNewContext(fs.readFileSync(path.join(root,'family.js'),'utf8')+';({familyLines,familyClip})');
for(const [person,lines] of Object.entries(familyData.familyLines)){
  for(const line of lines)assert(fs.statSync(path.join(root,familyData.familyClip(person,line))).size>1500);
}
assert(fs.statSync(path.join(root,'assets/family/photos.webp')).size>10000);
for(const t of units[1][0].tasks){
  for(const sticker of [false,true])for(let seed=0;seed<200;seed++){
    const deck=workbookDeck(t,seed,{sticker});
    assert.equal(deck.length,t.id==='read'?4:6);
    for(const [i,q] of deck.entries()){
      assert(familyData.familyLines[q.speaker].includes(q.intro));
      assert(familyData.familyLines[q.speaker].includes(q.reply));
      assert(familyData.familyLines.Jo.includes(q.ask));
      if(t.id==='read'){
        for(const [j,line] of q.lines.entries()){
          assert.equal(line.join(' '),j?q.reply:q.intro);
          assert.equal(line.length,sticker||i>=2?4:2);
          assert(line.every(w=>q.banks[j].includes(w)));
          assert.equal(new Set(q.banks[j]).size,line.length+1);
        }
      }
    }
  }
}
for(let i=0;i<15;i++)assert(fs.statSync(path.join(root,'assets/classroom',i+'.mp3')).size>2000);
for(const t of units[1][1].tasks)for(const sticker of [false,true])for(let seed=0;seed<200;seed++){
  const qs=workbookDeck(t,seed*998917,{sticker});
  assert.equal(qs.length,({listen:6,memory:4,talk:8,spell:6})[t.id]);
  if(t.id==='listen'){
    assert.equal(new Set(qs.map(q=>[...q.items].sort().join(' '))).size,6);
    qs.forEach((q,i)=>assert.equal(new Set(q.items).size,sticker&&i>=2?3:2));
  }else if(t.id==='talk'){
    let pose=0;
    qs.forEach((q,i)=>{
      assert.equal(q.start,pose);assert.equal(q.reading,i>=4);
      assert.equal(q.sequence.length,sticker?2:1);
      for(const j of q.sequence){
        const next=[pose|1,pose&2,pose|2,pose&1][j];
        assert.notEqual(next,pose);pose=next;
      }
    });
    for(const group of [qs.slice(0,4),qs.slice(4)])assert.equal(new Set(group.flatMap(q=>q.sequence)).size,4);
  }else if(t.id==='spell'){
    assert.equal(qs.filter(q=>q.item===q.said).length,3);
    assert.equal(new Set(qs.map(q=>q.item)).size,4);
    qs.forEach(q=>assert(q.choices.includes(q.item)));
  }else qs.forEach(q=>assert(q.long.includes(q.short)&&q.pieces.includes(q.long.replace(q.short,''))));
}
let steps=0;
for(const [url,{task}] of activityIndex){
  assert.equal(url,task.path);
  const count=task.make(()=>0).length;
  steps+=count;
  for(let i=0;i<200;i++){
    const deck=workbookDeck(task,i*998917);
    assert.equal(deck.length,count);
    if(url==='warmup/hello/listen'){
      assert.equal(deck.map(q=>q.clue).sort().join(' '),'Bye! Goodbye! Hello! Hi!');
      for(const q of deck){
        assert(q.listen&&q.exactWord&&!q.previewAnswers);
        assert.equal(q.bank.length,2);
        for(const value of [q.answer,q.tip,q.spoken])assert.equal(value,q.clue);
      }
    }
    for(const q of deck){
      if(q.room||q.studio)continue;
      assert(recorded(q.spoken),q.spoken);
      if(!q.spell)assert(recorded(q.clue),q.clue);
      if(q.type==='pairs'){
        assert.equal(new Set(q.order).size,q.left.length);
        assert.equal(new Set(q.right).size,q.left.length);
        q.right.forEach(w=>assert(recorded(w),w));
      }else if(q.type==='tiles'){
        assert.deepEqual([...q.bank].sort(),[...q.answer].sort());
        assert.notEqual(q.bank.join(' '),q.answer.join(' '));
      }else{
        assert(q.bank.length>=2);
        assert.equal(q.bank.filter(w=>w===q.answer).length,1,url);
        assert.equal(new Set(q.bank).size,q.bank.length);
        if(q.compare)q.bank.forEach(w=>assert(recorded(w),w));
      }
    }
  }
}
console.log(activityIndex.size,'new activities,',steps,'steps,',Object.keys(recordings).length,'new recordings. 200 seeds OK.');

const {examDeck}=vm.runInNewContext(['course','workbook','review'].map(f=>fs.readFileSync(path.join(root,f+'.js'),'utf8')).join('\n')+';({examDeck})');
for(let i=0;i<4;i++)for(const part of (i===0?['test']:['vocabulary','grammar'])){
  const versions=new Set();
  for(let seed=0;seed<200;seed++){
    const deck=examDeck(i,part,seed*998917);
    assert.equal(deck.length,10);
    if(i===0){
      assert.equal(new Set(deck.map(q=>q.title)).size,10);
      assert.equal(deck.filter(q=>q.listen&&q.type==='picture').length,1);
      assert.equal(deck.filter(q=>q.run).length,1);
      assert.equal(deck.filter(q=>q.type==='pairs').length,1);
    }
    versions.add(JSON.stringify(deck));
    for(const q of deck){
      if(q.room||q.studio)continue;
      assert(recorded(q.spoken),q.spoken);
      if(!q.spell)assert(recorded(q.clue),q.clue);
      if(q.type==='pairs'){
        assert.equal(q.left.length,3);
        assert.equal(new Set(q.order).size,3);
      }else if(q.type==='tiles'){
        assert.deepEqual([...q.bank].sort(),[...q.answer].sort());
        assert.notDeepEqual(q.bank,q.answer);
      }else{
        assert.equal(q.bank.filter(w=>w===q.answer).length,1);
        assert.equal(new Set(q.bank).size,q.bank.length);
      }
    }
  }
  assert.equal(versions.size,200);
}
console.log('1 warm-up + 3 two-part reviews × 10 questions, 200 seeds OK.');

for(const [id,counts] of [['family-a',[6,5,8,5]],['family-b',[10,7,6,6]]]){
  const u=units[1].find(x=>x.id===id);
  assert.equal(u.prize,id==='family-a'?'family tree':'palette');
  assert.equal(u.tasks.length,4);
  for(let seed=0;seed<200;seed++)for(const sticker of [false,true]){
    const decks=u.tasks.map(t=>workbookDeck(t,seed*193939,{sticker}));
    decks.forEach((deck,i)=>{
      assert.equal(deck.length,counts[i]);
      assert(deck.every(q=>q.studio&&q.again===sticker));
    });
    const [first,second,third,last]=decks;
    if(id==='family-a'){
      assert.equal(new Set(first.map(q=>q.target[0])).size,6);
      for(const q of second){
        assert.equal(q.before.filter((w,i)=>q.after[i]!==w).length,2);
        assert.deepEqual(new Set(q.before),new Set(q.after));
        assert.deepEqual(new Set(q.target),new Set(q.before.filter((w,i)=>q.after[i]!==w)));
      }
      assert.equal(third.filter(q=>q.from<4).length,sticker?2:0);
      for(const q of third){
        assert(q.choices.includes(q.target[0]));
        assert.equal(new Set(q.choices).size,3);
      }
      for(const q of last)assert.deepEqual(new Set(q.target),new Set(q.choices));
    }else{
      assert.equal(new Set(first.map(q=>q.object)).size,10);
      for(const q of first)assert.equal(q.colour!==q.target[0],sticker);
      assert.equal(new Set(second.flatMap(q=>q.people||[])).size,6);
      assert.equal(third.map(q=>q.target[0]).join(''),'100100');
      assert.equal(last.map(q=>q.part).join(','),sticker?'0,0,1,1,2,2':'-1,-1,-1,-1,-1,-1');
    }
  }
}
console.log('Family studio: two passes, 200 seeds OK.');
const {studioLines,studioAudio}=vm.runInNewContext(fs.readFileSync(path.join(root,'studio.js'),'utf8')+';({studioLines,studioAudio})');
const clips=studioAudio.flatMap(k=>studioLines[k].map((_,i)=>k+'-'+i+'.mp3'));
const directory=path.join(root,'assets/studio');
assert.deepEqual(fs.readdirSync(directory).filter(x=>x.endsWith('.mp3')).sort(),Array.from(clips).sort());
for(const clip of clips)assert(fs.statSync(path.join(directory,clip)).size>6000);
console.log(clips.length,'studio recordings OK.');
