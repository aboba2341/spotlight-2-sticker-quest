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
    speak(q.answer,false,null,target);
  }
  q.hinted=true;
  updateHintButton();
  note(field?'Ask about '+(field==='name'?'a name':'a feeling')+'.':round.step?'Wave goodbye!':'Wave hello!','tip');
}
function updateHintButton(){
  $('controls').firstElementChild.innerHTML=state.muted?icon('hint')+'Show me':icon('sound')+'Hear it';
}
function lineButton(line,speaker){
  const who=speaker?'<small>'+speaker+'</small>':'';
  return btn('line',icon('sound')+'<span>'+who+line+'</span>','said','data-word="'+line+'"');
}
function bubble(id,line){
  $(id+'Line').innerHTML=lineButton(line);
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

// Small vector cut-outs keep the children and their badges sharp at phone size.
function portrait(name){
  const [skin,hair,coat,style]={
    Lucy:['#ffce99','#9c492f','#ee775d','tails'],
    Ben:['#f8bc85','#593849','#4689d2','tuft'],
    Jo:['#f8c492','#51344a','#208f85','cap'],
    Mia:['#ffce9d','#443049','#da6284','bob'],
    Tom:['#995137','#342942','#417acc','curls'],
    Lily:['#ffe0b0','#d48839','#8a71ca','tails'],
    Sam:['#c67b4c','#463148','#db7132','tuft']
  }[name];
  const back={
    tails:'<circle cx="23" cy="50" r="17"/><circle cx="97" cy="50" r="17"/><path stroke="#ffd854" stroke-width="6" d="M22 37l6 8m70-8-6 8"/>',
    bob:'<rect x="17" y="15" width="86" height="82" rx="26"/>',
    curls:'<circle cx="30" cy="30" r="18"/><circle cx="89" cy="30" r="18"/>'
  };
  const top={
    cap:'<path fill="#fabc47" d="M18 45Q14 5 54 6Q90 2 99 30Z"/><path fill="#ffe384" d="M18 45Q52 16 107 29Q119 40 95 39Q50 34 18 45Z"/><path d="M58 7q16 4 17 20" fill="none" stroke="#ab623e"/>',
    tuft:'<path d="M24 49Q8 25 37 18L32 8L51 13Q81 -1 99 22L108 20Q106 43 90 44L79 32L83 43Q67 44 59 32Q39 48 24 49Z"/>',
    curls:'<path d="M22 45Q6 25 30 20Q33 3 52 11Q66 -3 80 13Q100 8 99 29Q114 49 88 43Q72 50 63 36Q53 51 40 40Q26 54 22 45Z"/>'
  };
  const fringe='<path d="M21 51Q12 10 60 10Q103 10 99 51Q73 42 65 28Q54 46 21 51Z"/>';
  const accessory=style==='bob'?'<g fill="#ffc638"><path d="M34 22Q14 5 17 28Q18 35 33 29Q51 40 49 20Q48 10 34 22Z"/><circle cx="33" cy="25" r="5"/></g>':
    style==='curls'||name==='Sam'?'<g fill="none" stroke="#243656"><circle cx="43" cy="59" r="12"/><circle cx="77" cy="59" r="12"/><path d="M55 58h10"/></g>':'';
  return `<svg class="portrait" viewBox="0 0 120 126" aria-hidden="true" stroke="#3b3045" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round">
    <g fill="${hair}">${back[style]||''}<circle cx="60" cy="49" r="41"/></g>
    <path fill="${coat}" d="M16 130Q19 89 60 89Q101 89 104 130Z"/>
    <path fill="#fffbed" d="M39 94L52 108L60 99L68 108L81 94Q60 82 39 94Z"/>
    <path d="M34 113v15m52-15v15" fill="none"/><circle cx="60" cy="114" r="2" fill="#fff" stroke="none"/>
    <g fill="${skin}"><circle cx="24" cy="61" r="10"/><circle cx="96" cy="61" r="10"/>
      <rect x="24" y="19" width="72" height="75" rx="34"/></g>
    <g fill="${hair}">${style==='cap'?fringe:''}${top[style]||fringe}</g>
    <path d="M36 50q6-5 12-1m24 0q6-4 12 1" fill="none"/>
    <g stroke="none" fill="#302b41"><ellipse cx="43" cy="60" rx="3.8" ry="5.6"/><ellipse cx="77" cy="60" rx="3.8" ry="5.6"/>
    <path stroke="#fff" stroke-width="2.7" d="M42 58h.1m34 0h.1"/>
    <g fill="#fa755f" opacity=".55"><ellipse cx="36" cy="71" rx="7" ry="4"/><ellipse cx="84" cy="71" rx="7" ry="4"/></g></g>
    <path d="M52 74Q60 78 68 74Q60 90 52 74Z" fill="#f26970" stroke-width="2.2"/>${accessory}</svg>`;
}
function lineArt(line){
  const wave='<path fill="#ffce69" d="M17 33L8 16Q7 10 13 12L22 26L14 8Q16 2 21 6L30 23L24 6Q26 0 31 5L39 23L36 10Q38 5 42 10L50 32Q54 49 39 57Q25 64 15 50L4 36Q2 28 9 29L21 40Z"/><path d="M21 40q1-7 10-9M4 23l-2-5m46-8q6 4 7 11" fill="none"/>';
  const badge='<rect x="4" y="12" width="56" height="42" rx="9" fill="#fff"/><path fill="#ef8069" d="M4 26v-5q0-9 9-9h38q9 0 9 9v5z"/><path stroke="#fff" d="M27 19h10"/><text x="32" y="47" fill="#243656" stroke="none" font-family="Nunito,sans-serif" font-weight="900" font-size="21" text-anchor="middle">'+(line==='I’m Ben.'?'Ben':'?')+'</text>';
  const smile='<circle cx="32" cy="32" r="27" fill="#ffdb67"/><path fill="none" d="M16 28q5-10 10 0m12 0q5-10 10 0"/><path d="M20 37q12 4 24 0q-12 24-24 0Z" fill="#ee7764"/><path stroke="#f49758" stroke-width="5" d="M13 35h3m32 0h3"/>';
  const bye='<rect x="9" y="6" width="33" height="51" rx="3" fill="#a2dcfa"/><path fill="#ed9364" d="M9 6l20 8v46L9 56Z"/><path d="M22 34v3"/><path fill="#ffcd52" d="M34 27h12v-8l15 13-15 13v-8H34Z"/>';
  const drawing=/name|Ben\./.test(line)?badge:/Fine|How/.test(line)?smile:/bye/i.test(line)?bye:wave;
  return '<svg class="lineArt" viewBox="0 0 64 64" stroke="#303853" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+drawing+'</svg>';
}
function schoolyard(){
  return `<svg aria-hidden="true" class="yard" viewBox="0 0 720 200" preserveAspectRatio="xMidYMax slice">
    <path fill="#fff" opacity=".8" d="M30 74q0-18 17-18q12-43 46-19q21-2 22 18q22 0 22 19ZM496 53q0-14 16-14q11-32 40-12q19-3 20 12q14 1 14 14Z"/>
    <path fill="#98d4aa" d="M0 167Q84 108 194 145T410 144T720 122V200H0Z"/>
    <g stroke="#955e4d" stroke-width="3" stroke-linejoin="round">
      <path d="M360 88V29" stroke="#657898"/><path d="M360 26l37 9-37 11Z" fill="#f07061"/>
      <path fill="#ffdb98" d="M263 110h194v72H263z"/><path fill="#dd715a" d="M252 116l16-25h182l17 25Z"/>
      <path fill="#fff1cd" d="M316 180V93l44-35 44 35v87Z"/><path fill="#ef8563" d="M306 94l54-45 54 45-6 8-48-38-48 38Z"/>
      <circle cx="360" cy="98" r="14" fill="#fff"/><path d="M360 88v11l7 3" fill="none"/>
      <path fill="#73b3c5" d="M343 180v-46a17 17 0 0134 0v46Zm17-57v57"/>
      <path fill="#9ad1df" stroke="#be805e" d="M276 128h25v22h-25zm142 0h25v22h-25z"/></g>
    <path stroke="#986649" stroke-width="12" d="M72 100v79m579-85v83"/>
    <path fill="#68b597" d="M82 144Q5 150 22 99Q39 28 92 63Q151 100 82 144ZM654 135Q592 146 606 93Q635 17 684 75Q723 141 654 135Z"/>
    <path fill="#99d08a" d="M0 164Q59 138 199 169T465 161T720 159V200H0Z"/>
    <path fill="#eed29d" d="M335 167h50l75 33H254Z"/>
    <path stroke="#fff6c2" stroke-width="5" stroke-linecap="round" d="M56 178h2m12 8h2m494-10h2m79-12h2m16 13h2"/></svg>`;
}
