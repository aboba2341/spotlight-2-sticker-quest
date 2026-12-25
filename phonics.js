'use strict';
// Older lessons had five listening prompts and no separate th/ph baskets.
function migratePhonics(){
  if(state.phonicsVersion)return;
  const dolphin=['listen','sounds','spell'].every(id=>state['warmup/e/'+id]?.sticker);
  if(dolphin)state.earnedDolphin=true;
  for(const u of units[0].filter(u=>u.phonics)){
    for(const t of u.tasks){
      const r=state[t.path];
      if(!r)continue;
      const size=t.make(rng(1)).length;
      if(r.sticker&&r.step===(t.id==='listen'?5:6))r.step=size;
      else if(r.step>=size)r.step=size-1;
    }
  }
  state.phonicsVersion=1;
  save();
}
const touchLine='Touch your throat. Listen and repeat.';
const buzzLine='Can you feel it buzz?';
function phonicsClip(word){
  if(!unitNow?.phonics)return null;
  const name=word===touchLine.toLowerCase()?'touch':word===buzzLine.toLowerCase()?'buzz':word;
  return 'assets/phonics/'+name+'.mp3';
}
function highlightBlend(q){
  return '<span>'+q.spoken.replace(q.blend,'<mark>'+q.blend+'</mark>')+'</span>';
}
function soundArt(index,voice){
  return '<span class="soundArt '+(voice?'face':'basket')+(index?' second':'')+'" aria-hidden="true"></span>';
}
function soundExample(code,index,voice){
  const word=soundKeys[code];
  const image=voice?soundArt(index,true):pictureArt(word);
  const label=voice?(index?'Buzzy':'Quiet'):code;
  return btn('example','<b>'+label+'</b>'+image+'<span>'+icon('sound')+word+'</span>',
    'sample','data-word="'+word+'" data-code="'+code+'"');
}
function soundPage(q){
  const voice=q.soundGame==='voice';
  const intro=!round.introduced;
  const row='<div class="row">'+back(unitNow.path,unitNow.name)+'<strong class="counter">'+
    (intro?'Start':(round.step+1)+' / '+deck.length)+'</strong></div>';
  const examples='<div class="modelRow">'+q.bank.map((c,i)=>soundExample(c,i,voice)).join('')+'</div>';
  if(intro)return row+'<section class="paper task letters phonics intro"><h1>'+
    (voice?'Two sounds of th':'Listen and learn')+'</h1>'+
    (voice?btn('line',icon('sound')+touchLine,'touchLine','data-word="'+touchLine+'"'):'')+examples+
    '<div id="notice" role="status"></div>'+btn('startSounds','Let’s play!'+icon('go'),'primary')+'</section>';
  const controls=q.bank.map((code,i)=>{
    const label=voice?'<b>'+(i?'Buzzy':'Quiet')+'</b>'+soundArt(i,true)+'<span>'+soundKeys[code]+'</span>':
      '<b>'+code+'</b>'+soundArt(i,false);
    return btn('pick',label,'option soundChoice','data-j="'+i+'"');
  }).join('');
  return row+'<section class="paper task letters phonics '+(voice?'voice':'sorting')+'">'+
    '<div class="meter"><div id="fill" style="width:'+100*round.step/deck.length+'%"></div></div>'+
    '<h1>'+q.title+'</h1>'+btn('hearSound',icon('sound')+'Listen','primary')+
    '<div id="soundText"'+(state.muted?'':' hidden')+'>'+q.spoken+'</div>'+
    (voice?'':'<div class="sortingTarget">'+pictureArt(q.spoken)+'</div>')+
    '<div class="bank">'+controls+'</div>'+
    (voice?'':'<div id="examples" hidden>'+examples+'</div>')+
    '<div id="notice" role="status"></div><div id="controls" class="controls">'+btn('hint',icon('hint')+'Hint','flat')+'</div></section>';
}
function updateSoundText(){
  if($('soundText'))$('soundText').hidden=!state.muted;
}
// speak() cancels the current recording and its callback on every new action.
function playPhonics(words,button){
  function play(i){
    const el=i%2?stage.querySelectorAll('.soundChoice')[(i-1)/2]:button;
    speak(words[i],true,i+1<words.length?()=>play(i+1):null,el);
  }
  play(0);
  updateSoundText();
}
function playExample(word,el){
  const buzz=el.dataset.code==='buzzy'&&!round.introduced;
  speak(word,true,()=>speak(word,true,buzz?()=>speak(buzzLine,false,null,el):null,el),
    el,undefined,'assets/phonics/start-'+word+'.mp3');
  updateSoundText();
}
function soundHint(q){
  if(q.soundGame==='basket'){
    $('examples').hidden=false;
    $('controls').hidden=true;
    $('examples').querySelector('button').focus({preventScroll:true});
    note('','tip');
  }else{
    playPhonics([q.spoken,'three',q.spoken,'this'],stage.querySelector('[data-act=hearSound]'));
  }
}
function finishSound(q){
  $('controls').hidden=false;
  const target=stage.querySelector('.sortingTarget');
  if(target){
    $('examples').hidden=true;
    target.hidden=false;
    const art=target.firstElementChild;
    const start=art.getBoundingClientRect(),end=stage.querySelector('.correct .basket').getBoundingClientRect();
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      const dx=end.left+end.width/2-start.left-start.width/2;
      const dy=end.top+end.height/2-start.top-start.height/2;
      art.animate([{transform:'none'},{transform:'translate('+dx+'px,'+dy+'px) scale(.35)',opacity:0}],
        {duration:520,easing:'ease-in',fill:'forwards'});
    }else art.style.visibility='hidden';
    stage.querySelector('.correct').insertAdjacentHTML('beforeend','<span class="caught">'+pictureArt(q.spoken)+'</span>');
  }
  stage.querySelector('[data-act=hearSound]').remove();
  $('soundText').hidden=true;
  note('','right');
  $('notice').innerHTML=btn('hearSound',icon('check')+highlightBlend(q)+icon('sound'),'repeatWord');
}
