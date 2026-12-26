'use strict';
// The four extra activities have their own progress, independent of lesson stickers.
function migrateReading(){
  for(const t of extrasByPage[0]){
    const r=state[t.path];
    if(!r||r.readingVersion)continue;
    state[t.path]={seed:r.seed,readingVersion:1,step:r.sticker?t.make(rng(1)).length:0,sticker:!!r.sticker};
  }
  save();
}
function readingClip(w){
  return 'assets/'+(abc.includes(w)?'letters':'phonics')+'/'+w+'.mp3';
}
function edgeWord(w,first){
  if(!first&&w==='phone')return 'pho<mark>n</mark>e';
  const part=first?w.match(/^(sh|ch|ph|th|.)/)[0]:w.match(/(ck|sh|gg|ll|.)$/)[0];
  return first?'<mark>'+part+'</mark>'+w.slice(part.length):w.slice(0,-part.length)+'<mark>'+part+'</mark>';
}
function readingBoard(q){
  const trail=q.skill==='trail',odd=q.skill==='last',beats=q.skill==='beats';
  const words=odd?q.bank:q.words;
  const cue=trail?words.map((w,i)=>'<span class="trailStep '+(i?'':'current')+'">'+w+'</span>').join(' → '):
    odd?'lam<em>p</em> = zi<em>p</em> ≠ be<em>d</em>':beats?'dog ● &nbsp; or·ange ●●':
    '<em>b</em>ed = <em>b</em>ox &nbsp; <em>b</em>ed ≠ <em>p</em>in';
  const prompt=odd||trail?'':words.map(w=>'<span class="readCue">'+pictureArt(w)+'<b>'+(state.muted?w:'')+'</b></span>').join('');
  const listen=trail?'':btn('playReading',icon('sound')+'Listen','primary');
  return '<div class="readGame '+q.skill+'"><div class="readLine">'+cue+'</div>'+
    (prompt?'<div class="readPictures">'+prompt+'</div>':'')+listen+
    '<div class="readChoices">'+q.bank.map((w,j)=>{
      const content=trail?pictureArt(w):odd?pictureArt(w)+'<span>'+w+'</span>':
        beats?w+'<small aria-hidden="true">'+'●'.repeat(+w)+'</small>':(j?'≠ ':'= ')+w;
      return btn('pick',content,'option','data-j="'+j+'"'+(!trail&&!state.muted?' disabled':''));
    }).join('')+'</div>';
}
function enableReading(q){
  if(won)return;
  stage.querySelectorAll('.readChoices .option').forEach(el=>el.disabled=false);
  stage.querySelectorAll('.readCue b').forEach((el,i)=>el.textContent=q.words[i]);
}
function playReading(q,manual=true){
  if(!manual&&state.muted)return;
  const words=q.skill==='last'?q.bank:q.words;
  const cards=stage.querySelectorAll(q.skill==='last'?'.readChoices .option':q.skill==='trail'?'.trailStep':'.readCue');
  function play(i){
    const w=words[i];
    speak(w,manual,()=>{if(i+1<words.length)play(i+1)},cards[i],null,readingClip(w));
  }
  play(0);
  if(!won)stage.querySelectorAll('.readChoices .option').forEach(el=>el.disabled=false);
}
function readingHelp(q,done=false){
  const out=$('notice');
  out.className=done?'right':'tip';
  const words=q.skill==='last'?q.bank:q.words;
  if(q.skill==='trail'){
    if(done){note('✓ '+words.join(' → '),'right');playReading(q,false);return}
    const w=words[q.cursor||0];
    stage.querySelector('[data-j="'+q.bank.indexOf(w)+'"]').classList.add('glow');
    note(w,'tip');
    speak(w,false,null,null,null,readingClip(w));
    return;
  }
  const text=q.skill==='beats'?q.parts.split('·').join(' · '):
    words.map(w=>edgeWord(w,q.skill==='first')).join(' · ');
  out.innerHTML=(done?'✓ '+q.answer+' — ':'')+text;
  if(!done){
    enableReading(q);
    playReading(q,false);
  }
}
function trailPick(q,el,j){
  const i=q.cursor||0;
  if(q.bank[j]!==q.words[i])return wrong(el);
  const steps=stage.querySelectorAll('.trailStep');
  steps[i].className='trailStep taken';
  el.disabled=true;el.classList.remove('glow');el.classList.add('correct');
  q.cursor=i+1;
  if(q.cursor===q.words.length)return win();
  steps[q.cursor].classList.add('current');
  note('');
  const w=q.words[i];
  speak(w,false,null,el,null,readingClip(w));
}
