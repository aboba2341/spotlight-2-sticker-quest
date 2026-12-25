'use strict';
// The speaker on the left starts each exchange. The player keeps the same role throughout.
function friendBoard(q){
  const chat=q.exchange==='chat';
  const playerName=chat?'Jo':'Ben';
  const friend=chat?q.friend:'Lucy';
  const person=(name,caption,role,content)=>'<div class="person '+role+'">'+
    '<div class="balloon" id="'+role+'Line">'+content+'</div>'+portrait(name)+
    '<span class="who" id="'+role+'Name">'+caption+'</span></div>';
  const yourTurn='<span class="thinking" aria-label="Your turn">…</span>';
  const me=person(playerName,'You · '+playerName,'mine',yourTurn);
  const known=chat&&knows('name');
  const prompt=btn('listenFriend',icon('sound')+'Listen','primary')+
    '<span class="transcript" '+(state.muted?'':'hidden')+'>'+q.clue+'</span>';
  const them=person(friend,chat&&!known?'?':friend,'friend',chat?'':prompt);
  const locked=!chat&&!state.muted;
  const showArt=!chat||q.visit===0||(q.visit===1&&(round.step===0||round.step===3));
  return '<div class="playground">'+schoolyard()+(chat?me+them:them+me)+'</div>'+
    (chat?'<div class="friendCard" id="friendCard">'+friendFields()+'</div>':'')+
    '<div class="responses '+(showArt?'illustrated':'')+'">'+q.bank.map((line,j)=>
      btn('pick',lineArt(line)+'<span>'+line+'</span>','option','data-j="'+j+'" '+(locked?'disabled':''))).join('')+'</div>';
}
function knows(topic){
  return round.step>=3||(round.step===2&&question.first===topic);
}
function friendFields(){
  return '<strong>My new friend</strong>'+
    '<span id="nameField">Name <b>'+(knows('name')?question.friend:'?')+'</b></span>'+
    '<span id="moodField">Mood <b>'+(knows('mood')?lineArt('Fine, thanks!')+'<span class="sr">Fine</span>':'?')+'</b></span>';
}
function friendAlbum(){
  if(!round.meetings)return '';
  return '<div class="friendAlbum"><h2>My friends</h2>'+friendNames.slice(0,round.meetings).map(name=>
    '<span>'+portrait(name)+name+'</span>').join('')+'</div>';
}
function lastChat(){
  if(!round.meetings)return '';
  // The completed round's counter already points to the next friend.
  const lines=makeChat(null,{...round,meetings:round.meetings-1});
  return '<details class="lastChat"><summary>My chat with '+lines[0].friend+'</summary>'+
    lines.map(q=>'<div class="exchange">'+lineButton(q.spoken,'Jo')+lineButton(q.clue,q.friend)+'</div>').join('')+'</details>';
}
function unlockReplies(){
  stage.querySelectorAll('.responses button').forEach(el=>el.disabled=false);
}
function showPrompt(){
  const text=stage.querySelector('.transcript');
  text.hidden=false;
  text.innerHTML=lineArt(question.clue)+'<span>'+question.clue.replace(/name|How|Hello|Goodbye/,'<mark>$&</mark>')+'</span>';
  unlockReplies();
}
function listenFriend(el){
  note('');
  unlockReplies();
  speak(question.clue,true,null,el);
}
function friendHint(){
  stopSound();
  const q=question;
  if(q.exchange==='reply'){
    showPrompt();
    note('');
    return;
  }
  stage.querySelector('.responses').classList.add('illustrated');
  const target=stage.querySelectorAll('.responses button')[q.bank.indexOf(q.answer)];
  const field=q.answer===chatQuestions.name?'name':q.answer===chatQuestions.mood?'mood':null;
  if(field)$(field+'Field').classList.add('needed');
  else target.classList.add('needed');
  if(q.hinted){
    target.classList.add('needed');
    speak(q.answer,false,null,target,'Jo');
  }
  q.hinted=true;
  updateHintButton();
  note(field?'Ask about '+(field==='name'?'a name':'a feeling')+'.':round.step?'Wave goodbye!':'Wave hello!','tip');
}
function updateHintButton(){
  $('controls').firstElementChild.innerHTML=state.muted?icon('hint')+'Show me':icon('sound')+'Hear it';
}
function lineButton(line,speaker,showName=true){
  const who=showName?'<small>'+speaker+'</small>':'';
  return btn('line',icon('sound')+'<span>'+who+line+'</span>','said','data-speaker="'+speaker+'" data-word="'+line+'"');
}
function bubble(id,line){
  const speaker=question.exchange==='reply'?(id==='mine'?'Ben':'Lucy'):(id==='mine'?'Jo':question.friend);
  $(id+'Line').innerHTML=lineButton(line,speaker,false);
  return $(id+'Line').firstElementChild;
}
function chooseLine(el,line){
  const q=question;
  if(q.exchange==='chat'&&(round.step===1||round.step===2)){
    const topic=line===chatQuestions.mood?'mood':'name';
    if(round.step===2&&topic===q.first){
      bubble('mine',line);
      const response=bubble('friend',q.answers[topic]);
      note('Try the other question.','tip');
      $(topic+'Field').classList.add('known');
      speak(q.answers[topic],false,null,response);
      return;
    }
    if(round.step===1)round.firstQuestion=q.first=topic;
    q.answer=q.spoken=line;
    q.clue=q.answers[topic];
  }else if(line!==q.answer)return wrong(el);
  el.classList.add('correct');
  win();
}
function finishExchange(){
  const q=question;
  const mine=bubble('mine',q.spoken);
  const friend=bubble('friend',q.clue);
  note('✓ Well done!','right');
  stage.querySelectorAll('.needed').forEach(el=>el.classList.remove('needed'));
  if(q.exchange==='reply')return speak(q.spoken,false,null,mine);
  $('friendCard').innerHTML=friendFields();
  if(knows('name'))$('friendName').textContent=q.friend;
  speak(q.spoken,false,()=>speak(q.clue,false,null,friend),mine);
}

function portrait(name){
  return painted(name.toLowerCase(),'portrait');
}
function lineArt(line){
  if(/name|Ben\./.test(line)){
    return '<span class="lineArt nameBadge" aria-hidden="true">'+painted('name')+
      '<b>'+(line==='I’m Ben.'?'Ben':'?')+'</b></span>';
  }
  return painted(/Fine|How/.test(line)?'happy':/bye/i.test(line)?'goodbye':'hello','lineArt');
}
function schoolyard(){
  return painted('schoolyard','yard');
}
