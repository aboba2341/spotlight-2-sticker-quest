'use strict';
let letterTimer;
function letterClip(word){
  return unitNow?.letterRange&&unitNow.words.includes(word)?'assets/letters/'+word+'.mp3':null;
}
function letterPage(q){
  const listen=btn('hear',icon('sound')+'Listen',q.listen?'primary':'flat');
  const picture=q.visual?'<div class="target">'+pictureArt(q.visual)+'</div>':'';
  const gap=q.spell?'<div class="gapWord">'+q.spoken.slice(0,q.gap)+'<span id="gap">?</span>'+q.spoken.slice(q.gap+q.answer.length)+'</div>':'';
  const cards=q.cards?'<div class="recallBoard count'+q.cards.length+'">'+q.cards.map(w=>
    btn('line',pictureArt(w)+icon('sound'),'listenCard','data-word="'+w+'"')).join('')+'</div>'+
    btn('hide','I’m ready!'+icon('go'),'primary'):'';
  const options=q.bank.map((v,i)=>btn('pick',q.listen?pictureArt(v):v,'option','data-j="'+i+'"')).join('');
  const hidden=q.cards?' hidden':'';
  return '<div class="row">'+back(unitNow.path,unitNow.letterRange||unitNow.name)+'<strong class="counter">'+(round.step+1)+' / '+deck.length+'</strong></div>'+
    '<section class="paper task letters lesson-'+taskNow.id+(q.blend?' blend':'')+(unitNow.words.length>8?' wideWords':'')+'"><div class="meter"><div id="fill" style="width:'+100*round.step/deck.length+'%"></div></div>'+
    '<h1>'+q.title+'</h1>'+cards+picture+gap+((q.listen||q.spell)?listen:'')+
    '<div class="bank count'+q.bank.length+'"'+hidden+'>'+options+'</div>'+
    '<div role="status" id="notice">'+(state.muted&&q.listen?q.spoken:'')+'</div>'+
    '<div class="controls" id="controls"'+hidden+'>'+btn('hint',icon('hint')+'Hint','flat')+'</div></section>'+
    (location.protocol.startsWith('http')?'<div class="share">'+btn('copy','Copy link','flat')+'</div>':'');
}
function hideLetterCard(q){
  stopSound();
  stage.querySelector('h1').textContent='What’s missing?';
  stage.querySelector('[data-act=hide]').remove();
  const board=stage.querySelector('.recallBoard');
  board.innerHTML=q.cards.map(w=>w===q.answer?'<span id="lost">?</span>':pictureArt(w)).join('');
  stage.querySelector('.bank').hidden=false;
  $('controls').hidden=false;
  stage.querySelector('.option').focus({preventScroll:true});
}
function letterHint(q){
  const w=q.spoken;
  const answer=stage.querySelectorAll('.option')[q.bank.indexOf(q.answer)];
  if(q.cards){
    clearTimeout(letterTimer);
    const lost=$('lost');
    lost.innerHTML=pictureArt(w);
    speak(w);
    letterTimer=setTimeout(()=>{lost.textContent='?';},2000);
  }else if(q.spell){
    note('','tip');
    $('notice').innerHTML=w.slice(0,q.gap)+'<mark>'+q.answer+'</mark>'+w.slice(q.gap+q.answer.length);
    speak(w);
  }else if(q.listen){
    note(w,'tip');
    if(q.help||state.muted)answer.classList.add('glow');
  }else{
    if(!state.muted)speak(w,false,null,stage.querySelector('[data-act=hint]'));
    if(q.help||state.muted){
      answer.innerHTML='<mark>'+w[0]+'</mark>'+w.slice(1);
      note(w[0]+'…','tip');
    }else note('','tip');
  }
  q.help=true;
}
function finishLetter(q){
  clearTimeout(letterTimer);
  const panel=stage.querySelector('.letters');
  const answer=panel.querySelector('.correct');
  if(q.cards){
    $('lost').innerHTML=pictureArt(q.spoken);
    $('lost').classList.add('found');
  }
  if(q.spell){
    const gap=$('gap');
    gap.textContent=q.answer;
    gap.classList.add('found');
    const start=answer.getBoundingClientRect(),end=gap.getBoundingClientRect();
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      gap.animate([{transform:'translate('+(start.x-end.x)+'px,'+(start.y-end.y)+'px)'},{transform:'none'}],{duration:320,easing:'ease-out'});
  }
  if(q.listen){
    panel.querySelector('.bank').replaceChildren(answer);
    answer.classList.remove('glow');
  }
  panel.classList.add('finished');
  panel.querySelector('[data-act=hear]')?.remove();
  note('','right');
  $('notice').innerHTML=btn('hear',icon('check')+(q.blend?highlightBlend(q):q.spoken)+icon('sound'),'repeatWord');
}
