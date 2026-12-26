'use strict';
// Each position in the plan samples one topic. A matching board counts as one answer.
function warmupReview(r){
  const pick=items=>items[r(items.length)];
  const tasks=units[0];
  const sample=(lesson,id,exclude)=>pick(tasks.find(u=>u.id===lesson).tasks.find(t=>t.id===id).make(r).filter(q=>!exclude||q.spoken!==exclude));
  const hi=firstLanguage();
  const [listen,read,spell]=shuffled(['a','b','c'],r);
  const heard=sample(listen,'listen'),written=sample(read,'words'),gap=sample(spell,'spell');
  const sound=sample('d','sounds'),blend=sample('e','spell');
  const voice=sample('e','sounds',blend.spoken);
  const train=sample('f','set3');
  const letters=shuffled(alphabet,r).slice(0,3);
  return [
    pick([hi[0],reply('Goodbye!','Bye!',['Hello!','I’m Ben.'])]),
    {...pick([hi[1],hi[2]]),listen:true,title:'Listen and reply'},
    {...picture(heard.spoken,heard.options,r),listen:true,title:'Listen and choose'},
    word(written.spoken,written.options,r),
    {type:'choice',title:'Find the letter',spell:true,visual:gap.spoken,spoken:gap.spoken,
      answer:gap.answer,options:gap.options,clue:gap.spoken.replace(gap.answer,'_')},
    {type:'choice',title:'Which sound?',listen:true,clue:sound.spoken,spoken:sound.spoken,
      answer:sound.answer,options:sound.options,tip:sound.spoken},
    {type:'choice',title:'Find two letters',spell:true,visual:blend.spoken,spoken:blend.spoken,
      answer:blend.answer,options:blend.options,clue:blend.spoken.replace(blend.answer,'__')},
    {type:'choice',title:'Match the first sound',listen:true,clue:voice.spoken,spoken:voice.spoken,
      answer:soundKeys[voice.answer],options:['three','this'],tip:'Like '+soundKeys[voice.answer]},
    pairs(letters.map(c=>[c.toUpperCase(),c]),'Big and small letters'),
    {type:'choice',title:'Fix the train',run:train.run,gaps:train.gaps,answer:train.answer,
      options:train.options,tip:train.run.join(' · ')}
  ];
}
function reviewVocabulary(i,r){
  const take=list=>shuffled(list,r);
  const result=[];
  function group(words,formats,phrase=w=>w){
    const pool=take(words);
    for(const format of formats){
      if(format==='p'){result.push(pairs(pool.splice(0,3)));continue;}
      const w=pool.shift();
      if(format==='w')result.push(word(w,words,r));
      if(format==='s')result.push(letter(w,r));
      if(format==='l')result.push({...picture(w,words,r,phrase(w)),listen:true,title:'Listen and choose'});
    }
  }
  if(i===1){
    group(school,'lws');group(family,'plws');group(colours,'lws',w=>'Find '+w+'.');
  }else if(i===2){
    group(furniture,'lws',w=>'I can see a '+w+'.');group(rooms,'lws');group(['bath','door','window'],'p');
    group(['red','green','blue','brown','black'],'w');
    group(['bed','egg','pen','sheep','queen','cheese'],'ls');
  }else{
    group(countWords,'lws',w=>'I’m '+w+' today!');group(['cake','party','candle','happy','sad'],'lw');
    group(snacks,'pls');group(['egg','biscuit','cheese','pizza','milk','orange juice','ice cream'],'lw');
  }
  return result;
}
function reviewLanguage(i,r){
  const pick=list=>list[r(list.length)];
  const bank=[firstLanguage,starterLanguage,homeLanguage,birthdayLanguage][i]();
  const from=(...indices)=>pick(indices.map(j=>bank[j]));
  const lesson=(id,taskId)=>units[i].find(u=>u.id===id).tasks.find(t=>t.id===taskId).make(r);
  if(i===1)return [
    from(0,2,3),from(1),from(4,5),from(6,7),from(8,9,12),
    pick(lesson('family-a','read')),from(11),from(13),from(14,15),from(16,17)
  ];
  if(i===2)return [
    from(0),from(1,3),from(4),from(6),
    pick(lesson('2a','talk').filter(q=>q.clue.includes('Mum and Dad'))),
    from(8,9,12),from(10),from(11,17),from(13,14),from(15,16)
  ];
  return [from(0),from(1,2,3),from(4,5,9),from(6,7,8,17),from(10,13),
    from(11,12),from(14,15,16),from(18,19),from(20),from(21)];
}
function examDeck(i,part,seed){
  const r=rng(seed);
  const items=i===0?warmupReview(r):part==='vocabulary'?reviewVocabulary(i,r):reviewLanguage(i,r);
  return prepare(shuffled(items,r),r);
}

const passMark=8;
const examParts=i=>i===0?['test']:modes;
const partName=(i,part)=>i===0?'Now I Know!':(part==='vocabulary'?'Vocabulary':'Grammar');
const examKey=(i,part)=>key(i,'review')+'/'+part;
const unlocked=i=>units[i].every(complete);
// Old two-part scores still qualify for a previously awarded star.
const goldEarned=i=>unlocked(i)&&(examParts(i).every(part=>state[examKey(i,part)]?.best>=passMark)||
  (i===0&&modes.every(part=>state[examKey(0,part)]?.best>=passMark)));
const scoreOf=record=>record.answers.filter(a=>a.correct).length;
const lockIcon='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="4" y="10" width="16" height="12" rx="3"/><path d="M7 10V7a5 5 0 0110 0v3M12 15v2"/></svg>';
function reviewLink(i,showStar=true){
  return unlocked(i)?nav(key(i,'review'),(showStar&&goldEarned(i)?star:'')+'Now I Know!'+icon('go'),'primary'):
    btn('locked',lockIcon+'Now I Know! <small>'+collected(i)+' / '+units[i].length+' stickers</small>','flat locked','disabled');
}
function examMenu(){
  const missing=units[n].find(u=>!complete(u));
  const row='<div class="row">'+back(currentPage(n).path,pages[n].name)+'</div>';
  if(missing)return row+'<section class="paper prize"><h1>Now I Know!</h1><p>Collect all '+units[n].length+' stickers first.</p>'+
    '<div class="actions">'+reviewLink(n)+nav(missing.path,'Lesson '+missing.tab+icon('go'),'primary')+'</div></section>';
  return row+'<section class="paper exam-menu"><span class="tag">'+pages[n].name+'</span><h1>Now I Know!</h1>'+
    '<p>One try per question. See your score at the end.</p>'+
    '<div class="exam-goal">'+star+(goldEarned(n)?'Gold sticker earned!':n===0?'Score 8 / 10 for gold.':'Score 8 / 10 in both parts for gold.')+'</div>'+
    examParts(n).map((part,j)=>{
      const path=examKey(n,part),record=state[path],step=record?.step||0;
      const done=step===10,passed=record?.best>=passMark;
      const score=done?(passed?'':'Try for 8! · ')+'Score '+scoreOf(record)+' / 10':step?'Question '+(step+1)+' / 10':'10 questions';
      const best=record?.best!=null&&(!done||record.best!==scoreOf(record))?' · Best '+record.best+' / 10':'';
      const heading=n===0?score:(j+1)+'. '+partName(n,part)+(passed?' ✓':'');
      return '<div class="exam-part"><div><h2>'+heading+'</h2><p>'+(n===0?best.replace(/^ · /,''):score+best)+'</p></div>'+
        '<div class="exam-buttons">'+(done&&scoreOf(record)<10?nav(path+'/mistakes','My mistakes','flat'):'')+
        (done?btn('retake',icon('reset')+'Try again',passed?'flat':'primary','data-part="'+part+'"'):
          nav(path,(step?'Continue':'Start')+icon('go'),'primary'))+'</div></div>';
    }).join('')+'<div class="actions">'+nav(albumPath(n),'My stickers'+icon('more'),'flat')+'</div></section>';
}
let examPart='',practising=false;
function startExam(part){
  const k=examKey(n,part);
  state[k]={seed:Date.now()>>>0,step:0,answers:[],best:state[k]?.best};
  save();
}
function examPage(part,practice){
  if(!unlocked(n)||!examParts(n).includes(part))return examMenu();
  const k=examKey(n,part);
  if(!state[k]&&!practice)startExam(part);
  const record=state[k];
  if(!record||practice!==(record.step===10))return examMenu();
  deck=examDeck(n,part,record.seed);
  round=record;
  if(practice){
    deck=deck.map((q,j)=>({...q,attempt:record.answers[j]})).filter(q=>!q.attempt.correct);
    if(!deck.length)return examMenu();
    round=record.practice??={step:0};
    if(round.step===deck.length)round.step=0;
  }
  examPart=part;practising=practice;
  question=deck[round.step];
  question.label=practice?'My mistakes':partName(n,part);
  return activity();
}
function previousAnswer(q){
  const indices=q.attempt?.submitted;
  if(!Array.isArray(indices))return '';
  const parts=indices.map((j,i)=>{
    if(!Number.isInteger(j))return '';
    if(q.type==='pairs'){
      if(j===i)return '';
      const left=q.pictures?pictureArt(q.left[i]):q.left[i];
      return '<span>'+left+' → '+q.right[j]+'</span>';
    }
    return q.bank[j];
  }).filter(Boolean);
  return '<div class="previous">Your answer <s>'+parts.join(' ')+'</s></div>';
}
function submitExam(){
  const q=question;
  if(!examPart||practising||!q||won)return;
  let correct;
  if(q.type==='tiles'){
    if(chosen.length!==q.bank.length)return;
    correct=chosen.every((j,k)=>q.bank[j]===q.answer[k]);
  }else if(q.type==='pairs'){
    if(round.matches?.filter(Number.isInteger).length!==q.left.length)return;
    correct=q.left.every((_,j)=>round.matches[j]===j);
  }else{
    if(!Number.isInteger(round.pick))return;
    correct=q.bank[round.pick]===q.answer;
  }
  won=true;
  const submitted=q.type==='pairs'?round.matches:q.type==='tiles'?chosen:[round.pick];
  round.answers.push({correct,submitted});
  delete round.pick;delete round.matches;delete round.tiles;
  round.step++;
  const finishedPart=round.step===deck.length;
  if(finishedPart)round.best=Math.max(round.best||0,scoreOf(round));
  save();
  if(finishedPart){route(key(n,'review'));chime();}
  else render();
}
function markExam(){
  const q=question;
  if(q.type==='tiles')return;
  if(q.type==='pairs'){
    const matches=round.matches||[];
    for(const el of stage.querySelectorAll('.pair')){
      const j=+el.dataset.j;
      const left=el.dataset.side==='a'?j:matches.indexOf(j);
      el.dataset.match=Number.isInteger(matches[left])?String(left+1):'';
      el.setAttribute('aria-pressed',el===selection);
    }
    $('controls').firstElementChild.disabled=matches.filter(Number.isInteger).length!==q.left.length;
  }else{
    stage.querySelectorAll('.option').forEach((el,j)=>el.setAttribute('aria-pressed',round.pick===j));
    $('controls').firstElementChild.disabled=!Number.isInteger(round.pick);
  }
}
function examMatch(el,j){
  if(selection&&selection.dataset.side!==el.dataset.side){
    const [a,b]=el.dataset.side==='a'?[j,+selection.dataset.j]:[+selection.dataset.j,j];
    const matches=round.matches??=[];
    const prev=matches.indexOf(b);
    if(prev!==-1)matches[prev]=null;
    matches[a]=b;selection=null;save();
  }else selection=selection===el?null:el;
  markExam();
}
