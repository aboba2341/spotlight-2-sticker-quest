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
const asset=path=>window.questMedia?.[path]||path;
const star='<img width="34" height="34" src="'+asset('assets/star.svg')+'"  alt="">';
const scene=n=>'<span class="scene page'+n+'" aria-hidden="true"></span>';
const key=(n,m)=>pages[n].id+'/'+m;
const taskName=(n,m)=>m==='vocabulary'?'Vocabulary Task':n===0?'Words & Sounds':'Grammar Task';
const save=()=>{try{localStorage.setItem(storeKey,JSON.stringify(state));}catch{}};
let state={};
try {const saved=JSON.parse(localStorage.getItem(storeKey));if(saved&&typeof saved==='object'&&!Array.isArray(saved))state=saved;}catch{}
let unitNow,taskNow;
let n=-1,mode='',deck=[],round,question,won=false,chosen=[],solved=[],selection=null;
const finished=(i,m)=>!!state[key(i,m)]?.sticker;
const route=hash=>{if(location.hash.slice(1)===hash)render();else location.hash=hash;};
const btn=(action,text,cls='',attrs='')=>'<button type="button" class="'+cls+'" data-act="'+action+'" '+attrs+'>'+text+'</button>';
const nav=(path,text,cls='')=>btn('nav',text,cls,'data-path="'+path+'"');
const slug=word=>word.replaceAll(' ','-');
function pictureArt(word) {
  if(Array.isArray(word))return word.map(pictureArt).join('');
  let body;
  const idx=extras.indexOf(word);
  if(countWords.includes(word))body='<span class="number">'+(countWords.indexOf(word)+1)+'</span>';
  else if(drawings[word])body=inkCard(word);
  else if(word==='lamp')body=roomSticker(5);
  else if(word==='house')body=scene(2);
  else if(['kitchen','pizza','orange juice'].includes(word))body='<img alt="" src="'+asset('assets/'+slug(word)+'.svg')+'">';
  else if(idx>=0)body='<span class="extra" style="background-position:'+(idx%4)*100/3+'% '+Math.floor(idx/4)*100/3+'%"></span>';
  else if(speechWords.has(word)||['dolphin','elephant'].includes(word))body='<img alt="" src="'+asset('assets/cards/'+slug(word)+'.webp')+'">';
  else if(alphabet.includes(word))body='<span class="letter">'+word.toUpperCase()+' '+word+'</span>';
  else if(['yellow','black','white','brown'].includes(word))body='<i class="swatch" style="background:'+(word==='brown'?'#83522f':word)+'"></i>';
  else body='<span class="letter plain">'+word+'</span>';
  return '<span class="art" role="img" aria-label="'+word+'">'+body+'</span>';
}
function sticker(i,m,preview=false){
  const done=finished(i,m);
  const x=modes.indexOf(m);
  const prizeWord=[['pencil','chick'],['happy','book'],['house','radio'],['cake','party']][i][x];
  return '<span aria-label="'+taskName(i,m)+(done?' complete':'')+'" class="sticker s'+i+' t'+x+(done?' earned':'')+'">'+(done||preview?pictureArt(prizeWord):'☆')+'</span>';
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
function speak(text,manual=false,after,source) {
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
  function systemVoice(){
    if(ticket!==serial)return;
    if(!('speechSynthesis' in window))return noVoice();
    const u=new SpeechSynthesisUtterance(text.replaceAll('___',', … ,'));
    u.lang='en-GB';u.rate=.8;
    const voice=speechSynthesis.getVoices().find(v=>/^en[-_]GB/i.test(v.lang));
    if(voice)u.voice=voice;
    u.onerror=noVoice;u.onend=ended;
    speechSynthesis.speak(u);
  }
  const word=text.toLowerCase();
  const clip=speechWords.has(word)?'assets/words/'+slug(word)+'.mp3':
    recordings[text]?'assets/voice/'+recordings[text]+'.mp3':null;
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
function prize(){
  const other=modes.find(m=>m!==mode);
  return '<div class="row">'+back(pages[n].id,pages[n].name)+'</div><section class="paper prize">'+
    sticker(n,mode)+'<h1>Well done!</h1><p>'+pages[n].name+' · '+taskName(n,mode)+'</p><p>'+deck.length+' / '+deck.length+' complete!</p>'+
    '<div class="actions">'+btn('replay',icon('reset')+'Play again','flat')+
    (finished(n,other)?nav('album','My stickers '+icon('go'),'primary'):nav(key(n,other),taskName(n,other)+icon('go'),'primary'))+'</div></section>';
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
  const q=question;
  let board='';
  if(q.exchange)board=friendBoard(q);
  else if(q.type==='pairs') {
    const pairButton=(side,j)=>btn('pair',side==='a'&&q.pictures?pictureArt(q.left[j]):(side==='a'?q.left:q.right)[j],
      'pair '+(side==='a'&&q.pictures?'card':''),'data-side="'+side+'" data-j="'+j+'" aria-pressed="false"');
    board='<div class="pairs"><div>'+q.left.map((_,j)=>pairButton('a',j)).join('')+'</div><div>'+q.order.map(j=>pairButton('b',j)).join('')+'</div></div>';
  } else {
    let clue='';
    if(!q.exactWord){
      if(q.listen&&!state.muted)clue=btn('reveal','Show words','flat');
      else if(q.clue)clue='<span class="speech '+(q.spell?'spelling':'')+'">'+q.clue+'</span>';
    }
    const visual=q.visual?'<span class="visual">'+pictureArt(q.visual)+'</span>':'';
    const sound=btn('hear',icon('sound')+(q.listen?'Listen':''),q.listen?'primary':'round','aria-label="Listen"');
    const intro=q.intro?'<p>'+q.intro+'</p>':'';
    board=intro+'<div class="clue">'+visual+(q.listen?sound+clue:clue+sound)+'</div>';
    if(q.cards)board='<div id="memory">'+memoryBoard(q,false)+'</div>';
    if(q.compare)board+='<div class="examples">'+q.bank.map(w=>btn('read',icon('sound')+w,'flat','data-word="'+w+'"')).join('')+'</div>';
    if(q.type==='tiles') board+='<div id="answer" class="answer"></div>';
    board+='<div class="bank '+q.type+'" '+(q.cards?'hidden':'')+'>'+q.bank.map((item,j)=>btn('pick',q.type==='picture'?pictureArt(item):item,'option '+(q.type==='picture'?'card':''),'data-j="'+j+'"')).join('')+'</div>';
  }
  return '<div class="row">'+back(returnPath(),unitNow?unitNow.tab+' · '+unitNow.name:pages[n].name)+'<strong class="counter" id="counter">'+(round.step+1)+' / '+deck.length+'</strong></div>'+
    '<section class="paper task'+(q.exchange?' conversation':'')+'"><div class="meter"><div id="fill" style="width:'+100*round.step/deck.length+'%"></div></div>'+
    '<div class="task-label"><span class="tag">'+(unitNow?caption(n,unitNow):pages[n].tag)+'</span>'+q.label+'</div><h1>'+q.title+'</h1>'+
    board+'<div role="status" id="notice">'+(q.cards?'Remember the pictures!':'')+'</div><div class="controls" id="controls" '+(q.cards?'hidden':'')+'>'+btn('hint',icon('hint')+'Hint','flat')+
    (q.type==='tiles'?btn('check','Check '+icon('check'),'primary','disabled'):'')+'</div></section>'+
    (location.protocol.startsWith('http')?'<div class="share">'+btn('copy','Copy link','flat')+'</div>':'');
}
function render(){
  stopSound();
  const path=location.hash.slice(1);
  const [id,kind,part]=path.split('/');
  n=pages.findIndex(p=>p.id===id);mode=kind;
  document.body.className='page'+n;
  renderHeader();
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
  else if(kind==='portfolio')html=portfolio();
  else if(!taskNow&&!modes.includes(mode)){
    unitNow=unitNow||currentPage(n);
    html=modulePage();
  }else {
    const k=taskNow?taskNow.path:key(n,mode);
    if(!state[k]||typeof state[k].seed!=='number')state[k]={step:0,seed:Date.now()>>>0};
    round=state[k];
    deck=taskNow?workbookDeck(taskNow,round.seed,round):makeDeck(n,mode,round.seed);
    if(!Number.isInteger(round.step)||round.step<0||round.step>deck.length)round.step=0;
    question=deck[round.step];
    if(question&&taskNow)state.resume=k;
    html=question?activity():taskNow?workbookPrize():prize();
    save();
  }
  stage.innerHTML=html;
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
  if(question.cards)$('memory').innerHTML='<div class="memory">'+pictureArt(question.cards)+'</div>';
  delete round.tiles;
  delete round.solved;
  round.step++;
  const last=round.step===deck.length;
  if(last){
    round.sticker=true;
    if(question.exchange==='chat')round.meetings=question.visit+1;
    if(taskNow&&state.resume===taskNow.path)delete state.resume;
    renderHeader();
  }
  save();
  $('fill').style.width=100*round.step/deck.length+'%';
  stage.querySelectorAll('.option,.pair,.placed').forEach(el=>el.disabled=true);
  const answer=question.spoken;
  if(question.exchange)finishExchange();
  else note(answer?'✓ '+answer:'✓ Great work!','right');
  $('controls').innerHTML=btn('next',(last?(taskNow?'Finish':'My sticker'):'Next')+icon('go'),'primary pulse');
  if(!question.exchange){if(answer)speak(answer);else chime();}
  $('controls').firstElementChild.focus({preventScroll:true});
  $('controls').scrollIntoView({block:'nearest'});
}
function wrong(el){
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
  if(question.exchange)return chooseLine(el,question.bank[j]);
  if(question.type==='tiles'){
    if(chosen.includes(j))return;
    chosen.push(j);updateTiles();note('');
    return;
  }
  if(question.bank[j]===question.answer){el.classList.add('correct');win();}
  else wrong(el);
}
function pair(el,j){
  if(won||solved.includes(j))return;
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
  speak(question.right[j]);
  if(solved.length===question.left.length)win();
}
function check(){
  const i=chosen.findIndex((j,pos)=>question.bank[j]!==question.answer[pos]);
  if(i===-1&&chosen.length===question.answer.length)win();
  else if(i!==-1){
    chosen.length=i;
    updateTiles();
    note(i?'Good start! Try the next word.':'Try a different first word.','again');
  }
}
function hint(){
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
$('yes').onclick=()=>{state={muted:state.muted};save();guide.close();route('');};
document.addEventListener('click',e=>{
  const el=e.target.closest('button[data-act]');
  if(!el||el.disabled)return;
  const {act,path,word,j,pos}=el.dataset;
  switch(act){
    case 'home':route('');break;
    case 'nav':route(path);break;
    case 'sound':
      state.muted=!state.muted;save();stopSound();renderHeader();
      if(state.muted&&question?.exchange==='reply'&&!won)showPrompt();
      if(state.muted&&question?.listen&&!question.exactWord&&!won)note(question.clue,'tip');
      if(question?.hinted&&!won)updateHintButton();
      if(!state.muted)chime();
      topbar.querySelector('[data-act=sound]').focus({preventScroll:true});break;
    case 'copy':
      navigator.clipboard?.writeText(location.href).then(()=>el.textContent='Link copied!',()=>el.textContent='Copy the address above');
      if(!navigator.clipboard)el.textContent='Copy the address above';
      break;
    case 'hide':showMemory(true);break;
    case 'peek':showMemory(false);break;
    case 'reveal':el.replaceWith(question.clue);break;
    case 'project':{
      const k=key(n,'project');
      const list=state[k]||[];
      list[pos]=projects[n][pos][1][j];state[k]=list;save();stopSound();
      const y=window.scrollY,wasComplete=!!stage.querySelector('.project .line');
      stage.innerHTML=portfolio();
      const active=stage.querySelector('[data-act=project][data-pos="'+pos+'"][data-j="'+j+'"]');
      active.focus({preventScroll:true});window.scrollTo(0,y);
      if(list[0]&&list[1]&&!wasComplete)stage.querySelector('.project .line').focus();
      speak(list[pos]);break;
    }
    case 'links':guide.close();route('links');break;
    case 'guide':openGuide();break;
    case 'read':stage.querySelectorAll('.reading').forEach(x=>x.classList.remove('reading'));el.classList.add('reading');speak(word,true);break;
    case 'listenFriend':listenFriend(el);break;
    case 'line':speak(word,true,null,el);break;
    case 'hear':speak(won?question.spoken:question.clue&&!question.spell?question.clue:question.spoken,true);break;
    case 'pick':pick(el,+j);break;
    case 'pair':pair(el,+j);break;
    case 'undo':if(!won){chosen.splice(+pos,1);note('');updateTiles();}break;
    case 'check':if(!won)check();break;
    case 'hint':if(!won)hint();break;
    case 'next':render();if(!question)chime();break;
    case 'replay':delete round.firstQuestion;delete round.tiles;delete round.solved;round.step=0;round.seed=Date.now()>>>0;save();render();break;
  }
});
window.addEventListener('hashchange',render);
window.addEventListener('pagehide',stopSound);
render();

