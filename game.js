'use strict';
const stage=document.getElementById('stage');
const topbar=document.getElementById('top');
const guide=document.getElementById('guide');
const $=id=>document.getElementById(id);
const modes=['vocabulary','grammar'];
const storeKey='sticker-quest-2-v1';
const icons={
  back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  go:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
  off:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6"/>',
  book:'<path d="M2 5q5-2 10 1 5-3 10-1v15q-5-2-10 1-5-3-10-1zM12 6v15"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  hint:'<path d="M9 17c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9Zm1 4h4"/>',
  more:'<path d="m9 5 7 7-7 7"/>',
  reset:'<path d="M4 11a8 8 0 1 1 2 7M4 4v7h7"/>',
  play:'<path d="M6 4v16l14-8z" fill="currentColor"/>'
};
const icon=k=>'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[k]+'</svg>';
const asset=path=>window.questMedia?.[path.split('?')[0]]||path;
const star='<img class="goldStar" width="34" height="34" src="'+asset('assets/painted/star.webp')+'"  alt="">';
const scene=n=>'<span class="scene page'+n+'" aria-hidden="true"></span>';
const key=(n,m)=>pages[n].id+'/'+m;
const save=()=>{try{localStorage.setItem(storeKey,JSON.stringify(state));}catch{}};
let state={};
try {const saved=JSON.parse(localStorage.getItem(storeKey));if(saved&&typeof saved==='object'&&!Array.isArray(saved))state=saved;}catch{}
// Preserve stamps from the earlier five-question alphabet lessons.
for(const lesson of units[0].filter(u=>u.letterRange)){
  for(const t of lesson.tasks){
    const old=state[t.path];
    if(!old||old.lettersVersion)continue;
    if(old.sticker&&old.step===5&&t.id!=='memory')old.step=lesson.words.length;
    old.lettersVersion=1;
  }
}
migratePhonics();
migrateAlphabet();
migrateReading();
migrateFamily();
migrateClassroom();
migrateStudio();
let unitNow,taskNow;
let n=-1,deck=[],round,question,won=false,chosen=[],solved=[],selection=null;
const route=hash=>{if(location.hash.slice(1)===hash)render();else location.hash=hash;};
const btn=(action,text,cls='',attrs='')=>'<button type="button" class="'+cls+'" data-act="'+action+'" '+attrs+'>'+text+'</button>';
const nav=(path,text,cls='')=>btn('nav',text,cls,'data-path="'+path+'"');
const slug=word=>word.replaceAll(' ','-');
function pictureArt(word) {
  if(Array.isArray(word))return word.map(pictureArt).join('');
  let body;
  if(countWords.includes(word))body='<span class="number">'+(countWords.indexOf(word)+1)+'</span>';
  else if(paintedWords.has(artAliases[word]||word))body=painted(artAliases[word]||word);
  else if(alphabet.includes(word))body='<span class="letter">'+word.toUpperCase()+' '+word+'</span>';
  else if(Object.hasOwn(paintColours,word))body='<i class="swatch" style="background:'+paintColours[word]+'"></i>';
  else body='<span class="letter plain">'+word+'</span>';
  return '<span class="art" role="img" aria-label="'+word+'">'+body+'</span>';
}
function renderHeader(){
  const home=btn('home','<span class="logo">'+star+'</span><span>Sticker Quest<small>Spotlight 2 · Part 1</small></span>','brand');
  const muted=!!state.muted;
  topbar.innerHTML=home+'<div class="tools">'+nav('album',star+total()+' / '+unitCount,'flat count')+
    btn('sound',icon(muted?'off':'sound'),'round','aria-label="Sound" aria-pressed="'+!muted+'"')+
    btn('guide','?','round','aria-label="How to play"')+'</div>';
}
let player,serial=0,audioCtx;
function stopSound(){
  serial++;
  stage.querySelector('.speaking')?.classList.remove('speaking');
  if(player){player.pause();player=null;}
  if('speechSynthesis' in window)window.speechSynthesis.cancel();
}
function speak(text,manual=false,after,source,speaker=source?.dataset.speaker,clipOverride) {
  stopSound();
  if(!text)return;
  if(state.muted){
    if(!manual)return;
    state.muted=false;save();renderHeader();
  }
  const ticket=serial;
  source?.classList.add('speaking');
  function ended(){
    if(ticket!==serial)return;
    source?.classList.remove('speaking');
    after?.();
  }
  function noVoice(){
    if(ticket!==serial)return;
    if(question?.exchange==='reply'&&!won)showPrompt();
    else if(manual){
      const alert=$('notice');
      if(alert)alert.textContent='Audio not available · '+text;
    }
    ended();
  }
  const recordedOnly=unitNow?.path.startsWith('starter/family-');
  function systemVoice(){
    if(ticket!==serial)return;
    if(recordedOnly){
      if(!won&&$('notice'))note(text,'tip');
      return ended();
    }
    if(!('speechSynthesis' in window))return noVoice();
    const u=new SpeechSynthesisUtterance(text.replaceAll('___',', … ,'));
    u.lang='en-GB';u.rate=.8;
    const voice=speechSynthesis.getVoices().find(v=>/^en[-_]GB/i.test(v.lang));
    if(voice)u.voice=voice;
    u.onerror=noVoice;u.onend=ended;
    speechSynthesis.speak(u);
  }
  const word=text.toLowerCase();
  const hi=unitNow?.path==='warmup/hello'?hiClip(text,speaker):null;
  const reviewAudio=examPart&&n===0?(hiClip(text)||
    (abc.includes(word)?'assets/letters/'+word+'.mp3':
    [...shch,...thph,...thGroups.flat()].includes(word)?'assets/phonics/'+word+'.mp3':
    alphabet.includes(word)?'assets/alphabet/'+word+'.mp3':null)):null;
  const clip=recordedOnly?clipOverride:clipOverride||reviewAudio||hi||alphabetClip(word)||letterClip(word)||phonicsClip(word)||(speechWords.has(word)?'assets/words/'+slug(word)+'.mp3':
    recordings[text]?'assets/voice/'+recordings[text]+'.mp3':null);
  if(clip){
    player=new Audio(asset(clip));
    player.onended=ended;
    player.play().catch(systemVoice);
  }else systemVoice();
}
function chime(){
  if(state.muted)return;
  try{
    audioCtx??=new (window.AudioContext||window.webkitAudioContext)();
    audioCtx.resume();
    [587,740,880].forEach((freq,i)=>{
      const osc=audioCtx.createOscillator(),gain=audioCtx.createGain(),t=audioCtx.currentTime+i*.09;
      osc.type='sine';osc.frequency.value=freq;osc.connect(gain);gain.connect(audioCtx.destination);
      gain.gain.setValueAtTime(.055,t);gain.gain.exponentialRampToValueAtTime(.001,t+.22);
      osc.start(t);osc.stop(t+.25);
    });
  }catch{}
}
const back=(where,text)=>nav(where,icon('back')+text,'flat back');
function bonus(){
  return '<details class="reader"><summary>Read & listen</summary>'+
    miniReaders[n].map(([title,...lines])=>'<h2>'+title+'</h2>'+lines.map(line=>
      btn('read',icon('sound')+line,'line','data-word="'+line+'"')).join('')).join('')+'</details>';
}
function memoryBoard(q,hidden){
  return '<div class="memory">'+q.cards.map(w=>hidden&&w===q.answer?
    '<span class="art missing">?</span>':pictureArt(w)).join('')+'</div>'+
    (hidden?btn('peek','Look again','flat'):btn('hide','I’m ready!','primary'));
}
function showMemory(hidden){
  $('memory').innerHTML=memoryBoard(question,hidden);
  stage.querySelector('.bank').hidden=!hidden;
  $('controls').hidden=!hidden;
  note(hidden?'':'Remember the pictures!');
  (hidden?stage.querySelector('.option'):$('memory').querySelector('button')).focus({preventScroll:true});
}
function activity() {
  if(question.studio)return studioPage(question);
  if(question.room)return classroomPage(question);
  if(question.abcGame)return alphabetPage(question);
  if(question.soundGame)return soundPage(question);
  if(question.letterLesson)return letterPage(question);
  const q=question;
  const testing=examPart&&!practising;
  let board='';
  if(q.familyMode&&familyIntro(q))return familyLesson(q);
  if(q.familyMode)board=familyBoard(q);
  else if(q.skill)board=readingBoard(q);
  else if(q.exchange)board=friendBoard(q);
  else if(q.type==='pairs') {
    const pairButton=(side,j)=>btn('pair',side==='a'&&q.pictures?pictureArt(q.left[j]):(side==='a'?q.left:q.right)[j],
      'pair '+(side==='a'&&q.pictures?'card':''),'data-side="'+side+'" data-j="'+j+'" aria-pressed="false"');
    board='<div class="pairs"><div>'+q.left.map((_,j)=>pairButton('a',j)).join('')+'</div><div>'+q.order.map(j=>pairButton('b',j)).join('')+'</div></div>';
  } else {
    let clue='';
    if(!q.exactWord){
      if(q.listen&&!state.muted&&!testing)clue=btn('reveal','Show words','flat');
      else if(q.clue&&(!q.listen||state.muted))clue='<span class="speech '+(q.spell?'spelling':'')+'">'+q.clue+'</span>';
    }
    const visual=q.visual?'<span class="visual">'+pictureArt(q.visual)+'</span>':'';
    const sound=testing&&!q.clue?'':btn('hear',icon('sound')+(q.listen?'Listen':''),q.listen?'primary':'round','aria-label="Listen"');
    const intro=q.intro?'<p>'+q.intro+'</p>':'';
    board=intro+'<div class="clue">'+visual+(q.listen?sound+clue:clue+sound)+'</div>';
    if(q.run)board='<div class="abcTask">'+trainBoard(q)+'</div>';
    if(q.cards)board='<div id="memory">'+memoryBoard(q,false)+'</div>';
    if(q.compare)board+='<div class="examples">'+q.bank.map(w=>btn('read',icon('sound')+w,'flat','data-word="'+w+'"')).join('')+'</div>';
    if(q.type==='tiles') board+='<div id="answer" class="answer"></div>';
    board+='<div class="bank '+q.type+'" '+(q.cards?'hidden':'')+'>'+q.bank.map((item,j)=>btn('pick',q.type==='picture'?pictureArt(item):item,'option '+(q.type==='picture'?'card':''),'data-j="'+j+'"')).join('')+'</div>';
  }
  const controls=testing?btn('check',(round.step+1===deck.length?'Finish':'Next')+icon('go'),'primary','disabled'):
    btn('hint',icon('hint')+'Hint','flat')+(q.type==='tiles'||q.familyMode==='album'?btn('check','Check '+icon('check'),'primary','disabled'):'');
  return '<div class="row">'+back(returnPath(),examPart?'Now I Know!':q.skill?'Sounds & Reading':unitNow?unitNow.tab+' · '+unitNow.name:pages[n].name)+'<strong class="counter" id="counter">'+(round.step+1)+' / '+deck.length+'</strong></div>'+
    '<section class="paper task'+(q.exchange?' conversation':'')+'"><div class="meter"><div id="fill" style="width:'+100*round.step/deck.length+'%"></div></div>'+
    '<div class="task-label"><span class="tag">'+(unitNow?caption(n,unitNow):pages[n].tag)+'</span>'+q.label+'</div><h1>'+q.title+'</h1>'+
    board+(practising?previousAnswer(q):'')+'<div role="status" id="notice">'+(q.cards?'Remember the pictures!':'')+'</div><div class="controls" id="controls" '+(q.cards?'hidden':'')+'>'+controls+'</div></section>'+
    (location.protocol.startsWith('http')?'<div class="share">'+btn('copy','Copy link','flat')+'</div>':'');
}
function render(){
  clearTimeout(letterTimer);
  clearTimeout(studioTimer);clearTimeout(robotTimer);
  stopSound();
  const path=location.hash.slice(1);
  const [id,kind,part]=path.split('/');
  n=pages.findIndex(p=>p.id===id);
  document.body.className='page'+n;
  renderHeader();
  examPart='';practising=false;
  won=false;chosen=[];solved=[];selection=null;question=null;
  let html;
  const entry=activityIndex.get(path);
  taskNow=entry?.task;
  unitNow=units[n]?.find(u=>u.id===kind);
  if(unitNow){state['tab-'+n]=unitNow.id;save();}
  if(id==='album')html=album();
  else if(id==='links')html=lessonLinks();
  else if(n<0)html=home();
  else if(kind==='book'||(unitNow&&part==='book'))html=dictionary();
  else if(kind==='reading')html=readingPage();
  else if(kind==='stickers')html=collection();
  else if(kind==='review')html=examPage(part,path.split('/')[3]==='mistakes');
  else if(modes.includes(kind))html=examMenu();
  else if(!taskNow){
    unitNow=unitNow||currentPage(n);
    html=modulePage();
  }else {
    const k=taskNow.path;
    if(!state[k]||typeof state[k].seed!=='number')state[k]={step:0,seed:Date.now()>>>0};
    round=state[k];
    if(unitNow?.path.startsWith("starter/family-")){round.studioVersion=1;round.again??=!!round.sticker;}
    if(unitNow?.path==='starter/hello-b')round.classVersion=1;
    if(unitNow?.path==='starter/hello-a')round.familyVersion=1;
    if(!unitNow&&n===0)round.readingVersion=1;
    if(unitNow?.letterRange)round.lettersVersion=1;
    if(unitNow?.path==='warmup/f')round.abcVersion=1;
    deck=workbookDeck(taskNow,round.seed,round);
    if(!Number.isInteger(round.step)||round.step<0||round.step>deck.length)round.step=0;
    question=deck[round.step];
    if(question&&taskNow)state.resume=k;
    html=question?activity():workbookPrize();
    save();
  }
  stage.innerHTML=html;
  if(question?.room&&$('roomBoard'))updateRoom(question);
  if(question?.familyMode==='album')drawCaption(question);
  else if(question?.familyMode)prepareFamilyBoard(question);
  if(question?.type==='tiles'){
    chosen=round.tiles||[];
    updateTiles();
  }
  if(question?.type==='pairs'){
    solved=round.solved||[];
    for(const j of solved)stage.querySelectorAll('.pair[data-j="'+j+'"]').forEach(el=>{
      el.classList.add('correct');el.disabled=true;
    });
  }
  if(question?.abcGame==='twins')drawTwins();
  if(examPart&&!practising)markExam();
  window.scrollTo(0,0);
  stage.focus({preventScroll:true});
  document.title=(n<0?'Sticker Quest':pages[n].name)+' · Spotlight 2';
}
function note(text,kind=''){
  $('notice').className=kind;
  $('notice').textContent=text;
}
function win(){
  if(won)return;
  won=true;
  if(question.studio)finishStudio(question);
  else if(question.room)finishClassroom(question);
  else if(question.abcGame)finishAlphabet(question);
  else if(question.soundGame)finishSound(question);
  else if(question.letterLesson)finishLetter(question);
  else if(question.cards)$('memory').innerHTML='<div class="memory">'+pictureArt(question.cards)+'</div>';
  delete round.tiles;
  delete round.solved;
  delete round.line;delete round.parts;
  round.step++;
  const last=round.step===deck.length;
  if(practising)stage.querySelector('.previous')?.remove();
  if(last&&!practising){
    round.sticker=true;
    if(question.exchange==='chat')round.meetings=question.visit+1;
    if(taskNow&&state.resume===taskNow.path)delete state.resume;
    renderHeader();
  }
  save();
  $('fill').style.width=100*round.step/deck.length+'%';
  stage.querySelectorAll('.option,.pair,.placed').forEach(el=>el.disabled=true);
  const answer=question.spoken;
  if(question.familyMode)finishFamily(question);
  else if(question.skill)readingHelp(question,true);
  else if(question.exchange)finishExchange();
  else if(!question.studio&&!question.room&&!question.abcGame&&!question.letterLesson&&!question.soundGame)note(answer?'✓ '+answer:'✓ Great work!','right');
  $('controls').innerHTML=btn('next',(last?'Finish':'Next')+icon('go'),'primary pulse');
  if(!question.exchange&&!question.abcGame&&!question.skill&&!question.familyMode&&!question.studio&&!question.room){if(answer)speak(answer);else chime();}
  $('controls').firstElementChild.focus({preventScroll:true});
  $('controls').scrollIntoView({block:'nearest'});
}
function wrong(el){
  if(question.familyMode)$('badge')?.parentElement.classList.add('attention');
  note('Try again!','again');
  if(el){
    el.classList.remove('oops');void el.offsetWidth;el.classList.add('oops');
  }
}
function updateTiles(){
  round.tiles=chosen;save();
  const bank=question.bank;
  $('answer').innerHTML=chosen.map((j,i)=>btn('undo',bank[j],'placed','data-pos="'+i+'"')).join('')+
    (chosen.length<bank.length?'<span class="blank">…</span>':'');
  stage.querySelectorAll('.option').forEach((el,j)=>el.disabled=chosen.includes(j));
  stage.querySelector('[data-act=check]').disabled=chosen.length!==bank.length;
}
function pick(el,j){
  if(won||!question)return;
  stopSound();
  if(question.skill==='trail')return trailPick(question,el,j);
  if(question.exchange)return chooseLine(el,question.bank[j]);
  if(question.type==='tiles'){
    if(chosen.includes(j))return;
    chosen.push(j);updateTiles();note('');
    return;
  }
  if(examPart&&!practising){round.pick=j;save();markExam();return;}
  if(question.abcGame==='train'&&question.bank[j]===question.answer&&fillCarriage(question,el))return;
  if(question.bank[j]===question.answer){el.classList.add('correct');win();}
  else wrong(el);
}
function pair(el,j){
  if(won||solved.includes(j))return;
  if(examPart&&!practising)return examMatch(el,j);
  note('');
  if(!selection||selection.dataset.side===el.dataset.side){
    selection?.setAttribute('aria-pressed','false');
    selection=selection===el?null:el;
    selection?.setAttribute('aria-pressed','true');return;
  }
  const first=selection;
  selection=null;first.setAttribute('aria-pressed','false');
  if(+first.dataset.j!==j)return wrong(el);
  solved.push(j);round.solved=solved;save();
  for(const item of [first,el]){item.classList.add('correct');item.disabled=true;}
  if(question.abcGame==='twins')drawTwins();
  speak(question.right[j]);
  if(solved.length===question.left.length)win();
}
function check(){
  if(question.familyMode==='album')return checkCaption(question);
  const i=chosen.findIndex((j,pos)=>question.bank[j]!==question.answer[pos]);
  if(i===-1&&chosen.length===question.answer.length)win();
  else if(i!==-1){
    chosen.length=i;
    updateTiles();
    note(i?'Good start! Try the next word.':'Try a different first word.','again');
  }
}
function hint(){
  if(question.familyMode)return familyHint(question);
  if(question.skill)return readingHelp(question);
  if(question.abcGame&&question.type!=='pairs')return alphabetHint(question);
  if(question.soundGame)return soundHint(question);
  if(question.letterLesson)return letterHint(question);
  if(question.exchange)return friendHint();
  const q=question;
  if(q.type==='tiles'){
    let i=chosen.findIndex((j,pos)=>q.bank[j]!==q.answer[pos]);
    if(i===-1)i=chosen.length;
    return note(i===q.answer.length?'Ready! Tap Check.':'Word '+(i+1)+': '+q.answer[i],'tip');
  }
  if(q.type==='pairs'){
    const id=selection?+selection.dataset.j:q.left.findIndex((_,j)=>!solved.includes(j));
    stage.querySelectorAll('.pair[data-j="'+id+'"]').forEach(el=>{
      el.classList.add('glow');setTimeout(()=>el.classList.remove('glow'),1600);
    });
    return note('Try this pair!','tip');
  }
  if(q.type==='picture'){
    const el=stage.querySelectorAll('.option')[q.bank.indexOf(q.answer)];
    el.classList.add('glow');setTimeout(()=>el.classList.remove('glow'),1600);
    return note('Look for the gold card.','tip');
  }
  return note(q.tip||(q.spell?'Say: '+q.spoken:'Starts with: '+q.answer.slice(0,Math.min(3,Math.max(1,q.answer.length-1)))+'…'),'tip');
}
function openGuide(){
  stopSound();
  $('confirm').hidden=true;$('reset').hidden=false;guide.showModal();
}
$('reset').onclick=()=>{$('confirm').hidden=false;$('reset').hidden=true;};
$('no').onclick=()=>{$('confirm').hidden=true;$('reset').hidden=false;};
$('yes').onclick=()=>{state={muted:state.muted,phonicsVersion:1};save();guide.close();route('');};
document.addEventListener('click',e=>{
  const el=e.target.closest('button[data-act]');
  if(!el||el.disabled)return;
  const {act,path,word,j,pos}=el.dataset;
  if(act.startsWith('stQ'))return studioAction(act.slice(3),+j,el);
  if(act.startsWith('cls'))return classroomAction(act,el,+j);
  if(act.startsWith('fam'))return familyAction(act,el,+j);
  switch(act){
    case 'home':route('');break;
    case 'nav':route(path);break;
    case 'sound':
      state.muted=!state.muted;save();stopSound();renderHeader();
      if(state.muted&&question?.exchange==='reply'&&!won)showPrompt();
      if(state.muted&&question?.listen&&!question.exactWord&&!won)note(question.clue,'tip');
      if(question?.hinted&&!won)updateHintButton();
      if(question?.soundGame&&!won)updateSoundText();
      if(state.muted&&question?.skill&&question.skill!=='trail')enableReading(question);
      if(state.muted&&question?.familyMode)readyFamily(true);
      if(question?.studio&&!won)drawStudio();
      if(state.muted&&question?.room&&!won&&$('roomBoard'))showClassText(question);
      if(!state.muted)chime();
      topbar.querySelector('[data-act=sound]').focus({preventScroll:true});break;
    case 'copy':
      navigator.clipboard?.writeText(location.href).then(()=>el.textContent='Link copied!',()=>el.textContent='Copy the address above');
      if(!navigator.clipboard)el.textContent='Copy the address above';
      break;
    case 'playReading':playReading(question);break;
    case 'startSounds':round.introduced=true;save();render();break;
    case 'hearSound':playPhonics([question.spoken],el);break;
    case 'example':playExample(word,el);break;
    case 'hide':if(question.letterLesson)hideLetterCard(question);else showMemory(true);break;
    case 'peek':showMemory(false);break;
    case 'reveal':el.replaceWith(question.clue);break;
    case 'links':guide.close();route('links');break;
    case 'guide':openGuide();break;
    case 'read':stage.querySelectorAll('.reading').forEach(x=>x.classList.remove('reading'));el.classList.add('reading');speak(word,true);break;
    case 'listenFriend':listenFriend(el);break;
    case 'line':speak(word,true,null,el);break;
    case 'hear':if(question.letterLesson){speak(question.spoken,true,null,el);break;}speak(won?question.spoken:question.clue&&!question.spell?question.clue:question.spoken,true);break;
    case 'pick':pick(el,+j);break;
    case 'pair':pair(el,+j);break;
    case 'undo':if(!won){chosen.splice(+pos,1);note('');updateTiles();}break;
    case 'retake':
      if(unlocked(n)&&examParts(n).includes(el.dataset.part)){
        startExam(el.dataset.part);route(examKey(n,el.dataset.part));
      }
      break;
    case 'check':if(!won){if(examPart&&!practising)submitExam();else check();}break;
    case 'hint':if(!won)hint();break;
    case 'next':
      if(practising&&round.step===deck.length)route(key(n,'review'));
      else {render();if(!question)chime();}
      break;
    case 'abcPlay':playABC(el.dataset.words.split(' '),true);break;
    case 'replay':
      if(deck[0]?.abcGame==='twins')round.fourPairs=true;
      if(deck[0]?.studio)round.again=true;
      delete round.work;delete round.roomProgress;delete round.line;delete round.parts;delete round.filled;delete round.firstQuestion;delete round.tiles;delete round.solved;round.step=0;round.seed=Date.now()>>>0;save();render();break;
  }
});
window.addEventListener('hashchange',render);
window.addEventListener('pagehide',stopSound);
render();

