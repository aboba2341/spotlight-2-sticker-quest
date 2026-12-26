'use strict';
function migrateAlphabet(){
  for(const t of units[0].find(u=>u.id==='f').tasks){
    const old=state[t.path];
    if(!old||old.abcVersion)continue;
    // Keep earned stamps. Old pair indices have no meaning on the new boards.
    delete old.solved;
    old.step=old.sticker?t.make(rng(1)).length:0;
    old.abcVersion=1;
  }
  save();
}
function alphabetClip(word){
  if(unitNow?.path!=='warmup/f')return null;
  if(alphabet.includes(word))return 'assets/alphabet/'+word+'.mp3';
  if(abc.includes(word))return 'assets/letters/'+word+'.mp3';
}
function playABC(words,manual=false){
  if(state.muted&&!manual)return;
  const cars=stage.querySelectorAll('.wagon');
  function next(i){
    speak(words[i],manual,i+1<words.length?()=>next(i+1):null,cars[i]);
  }
  next(0);
}
function abcAudio(words,label){
  return btn('abcPlay',icon('sound')+label,'flat','data-words="'+words.join(' ')+'"');
}
const showGlyph=c=>c==='I'?'<span class="abcI">I</span>':c;
const bothCases=c=>showGlyph(c.toUpperCase())+' '+c.toLowerCase();
function bookWord(w){
  const i=letterAt(w);
  return w.slice(0,i)+'<mark>'+w[i]+'</mark>'+w.slice(i+1);
}
function finishedBook(){
  return '<details class="miniABC"><summary>My ABC Book</summary><div>'+abc.map((w,i)=>
    btn('abcPlay','<b>'+bothCases(alphabet[i])+'</b>'+pictureArt(w)+'<span>'+bookWord(w)+'</span>','word',
      'data-words="'+alphabet[i]+' '+w+'"')).join('')+'</div></details>';
}
function twinBoard(q){
  const side=(name,order)=>'<div>'+order.map(j=>btn('pair',showGlyph(name==='a'?q.left[j]:q.right[j]),
    'pair','data-side="'+name+'" data-j="'+j+'" aria-pressed="false"')).join('')+'</div>';
  return '<div class="twins">'+side('a',q.left.map((_,i)=>i))+
    '<svg viewBox="0 0 100 '+q.left.length*100+'" preserveAspectRatio="none" aria-hidden="true"></svg>'+side('b',q.order)+'</div>';
}
function drawTwins(){
  const board=stage.querySelector('.twins');
  board.querySelector('svg').innerHTML=solved.map(j=>{
    for(const el of board.querySelectorAll('[data-j="'+j+'"]')){
      el.style.setProperty('--match',['#117759','#3765ad','#aa4166','#99550e'][j]);
      el.classList.remove('glow');
    }
    return '<line x1="0" y1="'+(50+100*j)+'" x2="100" y2="'+(50+100*question.order.indexOf(j))+
      '" stroke="'+board.querySelector('[data-j="'+j+'"]').style.getPropertyValue('--match')+'" vector-effect="non-scaling-stroke" stroke-width="4"/>';
  }).join('');
}
function trainBoard(q){
  const done=round.filled||0;
  q.answer=q.run[q.gaps[done]];
  return '<div class="rail"><span class="engine"></span>'+q.run.map((c,i)=>{
    const gap=q.gaps.indexOf(i);
    const missing=gap>=done;
    return '<span class="wagon '+(gap===done?'activeGap':missing?'waiting':'')+'"><b>'+(missing?'?':showGlyph(c))+'</b></span>';
  }).join('')+'</div>';
}
function fillCarriage(q,el){
  const index=round.filled||0;
  const car=stage.querySelector('.activeGap');
  car.classList.remove('activeGap');
  car.classList.add('fixed');
  car.firstChild.innerHTML=showGlyph(q.answer);
  if(index+1===q.gaps.length){delete round.filled;return false;}
  speak(q.answer);
  round.filled=index+1;save();
  el.disabled=true;
  stage.querySelector('.waiting').className='wagon activeGap';
  q.answer=q.run[q.gaps[round.filled]];
  note('One more!');
  return true;
}
function alphabetPage(q){
  const book=q.abcGame==='book';
  let body='';
  if(q.abcGame==='twins')body=twinBoard(q);
  else{
    if(q.run)body=trainBoard(q);
    else body='<div class="glyph">'+(book?bothCases(q.glyph):showGlyph(q.glyph))+'</div>'+
      (book&&q.glyph==='x'?'<div class="endX">…x</div>':'');
    body+='<div class="bank">'+q.bank.map((v,j)=>{
      const used=q.run&&round.filled&&q.run[q.gaps[0]]===v;
      return btn('pick',book?pictureArt(v):showGlyph(v),'option','data-j="'+j+'"'+(used?' disabled':''));
    }).join('')+'</div>';
  }
  return '<div class="row">'+back(unitNow.path,unitNow.name)+'<strong class="counter">'+(round.step+1)+' / '+deck.length+'</strong></div>'+
    '<section class="paper task letters abcTask '+q.abcGame+'Task"><div class="meter"><div id="fill" style="width:'+100*round.step/deck.length+'%"></div></div>'+
    '<h1>'+q.title+'</h1>'+body+'<div id="notice" role="status"></div><div class="controls" id="controls">'+
    btn('hint',icon('hint')+'Hint','flat')+'</div></section>'+
    (location.protocol.startsWith('http')?'<div class="share">'+btn('copy','Copy link','flat')+'</div>':'');
}
function alphabetHint(q){
  if(q.run){
    if(state.muted||q.help)note(q.run.join(' · '),'tip');
    playABC(q.run);
  }else if(q.abcGame==='book'){
    if(state.muted||q.help)note(q.answer,'tip');
    playABC([q.glyph,q.answer]);
  }else{
    note('','tip');$('notice').innerHTML=bothCases(q.spoken);
    speak(q.spoken);
  }
  q.help=true;
}
function finishAlphabet(q){
  if(q.abcGame==='twins'){note('✓ Great work!','right');return;}
  if(q.abcGame==='book'){
    const bank=stage.querySelector('.bank');
    bank.replaceChildren(bank.querySelector('.correct'));
    bank.classList.add('onePage');
    $('notice').innerHTML=abcAudio([q.glyph,q.answer],'<span>'+bookWord(q.answer)+'</span>');
    playABC([q.glyph,q.answer]);
  }else if(q.run){
    $('notice').innerHTML=abcAudio(q.run,'Listen');
    playABC(q.run);
  }else{
    stage.querySelector('.glyph').innerHTML=bothCases(q.spoken);
    note('✓ Well done!','right');
    speak(q.spoken);
  }
}
