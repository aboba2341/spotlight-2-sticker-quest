'use strict';
let robotTimer;
const classWords=[...school,'friend','children'];
const myObject=w=>'This is my '+w+'.';
const classLines=[...classWords,myObject('friend'),...school.map(myObject),...commands];
function migrateClassroom(){
  for(const t of units[1].find(u=>u.id==='hello-b').tasks){
    const old=state[t.path];
    if(old&&!old.classVersion)state[t.path]={seed:old.seed,step:old.sticker?t.make(rng(1)).length:0,sticker:!!old.sticker,classVersion:1};
  }
  save();
}
function classAudio(lines,manual=false,source){
  function play(i){
    const text=lines[i];
    speak(text,manual,i+1<lines.length?()=>play(i+1):null,source,null,'assets/classroom/'+classLines.indexOf(text)+'.mp3');
  }
  play(0);
}
const schoolImage=w=>'<img class="schoolPic" alt="" src="'+asset('assets/classroom/'+w+'.webp')+'">';
const schoolArt=w=>school.includes(w)?pictureArt(w):schoolImage(w);
const clsButton=(act,j,label,cls='',attrs='')=>btn('cls'+act,label,cls,'data-j="'+j+'" '+attrs);
function classCards(words){
  return '<div class="supplies">'+words.map(w=>clsButton('Word',classLines.indexOf(w),schoolArt(w)+'<b>'+w+'</b>','option')).join('')+'</div>';
}
function robotImage(pose){
  return '<span class="botScene pose'+pose+'" data-pose="'+pose+'" role="img" aria-label="'+
    (pose&1?'Standing':'Sitting')+', book '+(pose&2?'open':'closed')+'"></span>';
}
function robotDemo(){
  return '<div class="roomGrid"><div id="demoBot">'+robotImage(0)+'</div><div class="cmdList">'+
    commands.map((w,j)=>clsButton('Demo',j,icon('sound')+w,'flat')).join('')+'</div></div>';
}
function classroomBook(){
  return '<div class="row">'+back(unitNow.path,'1b · In Class')+'</div><section class="paper classroom classBook">'+
    '<h1>School things</h1>'+classCards(school)+'<h2>People</h2>'+classCards(['friend','children'])+
    '<h2>Let’s talk!</h2><div class="cmdList">'+classLines.slice(6,11).map((w,i)=>clsButton('Word',i+6,icon('sound')+w,'flat')).join('')+
    '</div><h2>Classroom English</h2>'+robotDemo()+'<div id="notice" role="status"></div></section>'+
    '<div class="footnote">'+nav(unitNow.tasks[0].path,'Pack My Bag'+icon('go'),'primary')+'</div>';
}
function classroomPage(q){
  const p=round.roomProgress??={bag:[],fixed:[],at:0};
  const row='<div class="row">'+back(unitNow.path,'1b · In Class')+'<strong class="counter">'+(round.step+1)+' / '+deck.length+'</strong></div>';
  const demo=q.room==='robot';
  if((q.room==='bag'||demo)&&!round.introduced&&!round.step&&!round.sticker)
    return row+'<section class="paper task classroom"><h1>'+q.label+'</h1><p>'+(demo?'Tap a command!':'Tap and listen!')+'</p>'+
      (demo?robotDemo():classCards(school))+'<div id="notice" role="status"></div>'+btn('clsStart','Start'+icon('go'),'primary')+'</section>';
  if(state.muted)p.show=true;
  const titles={bag:'Pack '+q.items?.length+' things',robot:q.reading?'Read and act!':'Help the robot!',word:q.build?'Make the word':'Find '+q.short,teacher:'Is it right?'};
  return row+'<section class="paper task classroom"><div class="meter"><div id="fill" style="width:'+100*round.step/deck.length+'%"></div></div>'+
    '<div class="task-label"><span class="tag">Starter · 1b</span>'+q.label+'</div><h1 id="classTitle">'+titles[q.room]+'</h1>'+
    '<div id="roomBoard">'+classBoard(q,p)+'</div><div id="notice" role="status">'+(needsListen(q,p)?'Tap Listen or Hint first.':'')+
    '</div><div class="controls" id="controls">'+btn('clsHint',icon('hint')+'Hint','flat')+
    (q.room==='bag'?btn('clsCheck','Check '+icon('check'),'primary','disabled'):'')+'</div></section>'+
    (location.protocol.startsWith('http')?'<div class="share">'+btn('copy','Copy link','flat')+'</div>':'');
}
function needsListen(q,p){
  return q.room!=='word'&&!q.reading&&!p.show&&!p.heard&&!p.fix;
}
function roomLines(q){
  if(q.room==='bag')return q.items;
  if(q.room==='robot')return q.sequence.map(i=>commands[i]);
  return [myObject(q.said)];
}
function classCue(q,p){
  const text=q.reading||p.show?'<div class="classText">'+roomLines(q).join(' · ')+'</div>':'';
  return (q.reading?'':btn('clsListen',icon('sound')+'Listen','primary'))+text;
}
function bagBoard(q,p,lock){
  const slots=q.items.map((_,i)=>{
    const w=p.bag[i];
    return !w?'<span class="emptySlot">…</span>':clsButton('Remove',i,schoolArt(w),'option'+(p.fixed.includes(w)?' correct':''),p.fixed.includes(w)?'disabled':'aria-label="Remove '+w+'"');
  });
  return classCue(q,p)+'<div class="satchel">'+schoolImage('bag')+slots.join('')+'</div><div class="desk">'+q.desk.map((w,i)=>
    clsButton('Pack',i,schoolArt(w),'option'+(p.tip===w?' glow':''),lock||p.bag.includes(w)||p.bag.length===q.items.length?'disabled':'')).join('')+'</div>';
}
function detective(q,p){
  if(q.build)return schoolArt(q.long)+'<div class="classText">'+(q.short==='pen'?'pen ___':'___ book')+'</div><div class="bank">'+
    q.pieces.map((piece,j)=>clsButton('Piece',j,piece,'option'+(piece===p.tip?' glow':''))).join('')+'</div>';
  const start=q.long.indexOf(q.short);
  return schoolArt(q.short)+'<div class="lettersRow">'+[...q.long].map((c,j)=>{
    const found=j>=start&&j<start+p.at;
    return clsButton('Letter',j,c,'option'+(found?' correct':j===p.tip?' glow':''),found?'disabled':'');
  }).join('')+'</div>';
}
function robotPose(q,p){
  return q.sequence.slice(0,p.at).reduce(robotAfter,q.start);
}
function robotBoard(q,p,lock){
  const signals=[robotImage(1)+'↑',robotImage(0)+'↓',schoolImage('open'),schoolArt('book')];
  return '<div class="roomGrid"><div id="liveBot">'+robotImage(robotPose(q,p))+'</div><div>'+classCue(q,p)+
    (q.sequence.length>1?'<p>Step '+(p.at+1)+' / 2</p>':'')+'<div class="pad">'+signals.map((s,j)=>
      clsButton('Move',j,s,'option'+(p.tip===j?' glow':''),'aria-label="'+commands[j]+'" '+lock)).join('')+'</div></div></div>';
}
function classBoard(q,p){
  const lock=needsListen(q,p)?'disabled':'';
  if(q.room==='bag')return bagBoard(q,p,lock);
  if(q.room==='word')return detective(q,p);
  if(q.room==='robot')return robotBoard(q,p,lock);
  const answer=p.fix?'<div class="classText">This is my ___.</div><div class="bank">'+q.choices.map((w,i)=>
    clsButton('Fix',i,w,'option'+(p.tip===w?' glow':''))).join('')+'</div>':classCue(q,p)+'<div class="bank">'+
    ['✓ Yes','✗ No'].map((w,i)=>clsButton('Judge',i,w,'option',lock)).join('')+'</div>';
  return '<div class="roomGrid">'+schoolImage('teacher-'+q.item)+'<div>'+answer+'</div></div>';
}
function updateRoom(q){
  const p=round.roomProgress;
  $('roomBoard').innerHTML=classBoard(q,p);
  if(p.fix)$('classTitle').textContent='Fix it!';
  if(q.room==='bag')stage.querySelector('[data-act=clsCheck]').disabled=p.bag.length!==q.items.length;
  save();
}
function showClassText(q){
  round.roomProgress.show=true;
  updateRoom(q);note('');
}
function previewRobot(q,p,j){
  const node=$('liveBot'),pose=robotPose(q,p);
  node.innerHTML=robotImage(robotAfter(pose,j));
  node.firstElementChild.classList.add('botPreview');
  robotTimer=setTimeout(()=>{node.innerHTML=robotImage(pose)},1150);
}
function classHint(q,p){
  if(q.room==='word'){
    p.tip=q.build?q.long.replace(q.short,''):q.long.indexOf(q.short)+p.at;
  }else if(p.fix){
    classAudio([q.item]);if(state.muted||p.helped)p.tip=q.item;p.helped=true;
  }else if(q.reading&&!state.muted&&!p.helped){
    classAudio(roomLines(q));p.helped=true;
  }else if(!q.reading&&!p.show)p.show=true;
  else if(q.room==='bag'){
    p.tip=q.items.find(w=>!p.bag.includes(w));
    if(p.bag.length===q.items.length)return note('Tap Check!','tip');
  }else if(q.room==='robot')p.tip=q.sequence[p.at];
  else return note('Look at the '+q.item+'.','tip');
  updateRoom(q);note('');
  if(q.room==='robot'&&p.tip!=null)previewRobot(q,p,p.tip);
}
function finishClassroom(q){
  const p=round.roomProgress;
  let lines=q.room==='word'?[]:roomLines(q);
  if(q.room==='word'){
    lines=[q.short,q.long];
    $('roomBoard').innerHTML='<div class="comparison">'+lines.map(w=>clsButton('Word',classLines.indexOf(w),
      schoolArt(w)+'<b>'+w.replace(q.short,'<mark>'+q.short+'</mark>')+'</b>','flat')).join('')+'</div>';
  }else if(q.room==='robot'){
    $('liveBot').innerHTML=robotImage(robotPose(q,p));
    const step=stage.querySelector('.roomGrid p');if(step)step.textContent='2 / 2 ✓';
  }else if(q.room==='teacher'){
    lines=[myObject(q.item)];
    $('roomBoard').innerHTML='<div class="roomGrid">'+schoolImage('teacher-'+q.item)+'<div class="classText">'+lines[0]+'</div></div>';
  }else{
    p.fixed=p.bag;updateRoom(q);
  }
  delete round.roomProgress;
  note('✓ '+(q.room==='robot'?lines.join(' '):q.room==='bag'?lines.join(' · '):'Well done!'),'right');
  classAudio(lines);
}
function classroomAction(act,el,j){
  const q=question;
  if(act==='clsWord')return classAudio([classLines[j]],true,el);
  if(act==='clsDemo'){
    const node=$('demoBot');
    node.innerHTML=robotImage(robotAfter(+node.firstElementChild.dataset.pose,j));
    return classAudio([commands[j]],true,el);
  }
  if(act==='clsStart'){round.introduced=true;save();render();return}
  if(won){if(act==='clsListen')classAudio(roomLines(q),true,el);return}
  const p=round.roomProgress;
  clearTimeout(robotTimer);
  if(!['clsPack','clsRemove'].includes(act))stopSound();
  note('');
  if(q.room==='robot')$('liveBot').innerHTML=robotImage(robotPose(q,p));
  if(act==='clsListen'){
    p.heard=true;updateRoom(q);
    return classAudio(roomLines(q),true,stage.querySelector('[data-act=clsListen]'));
  }
  if(act==='clsHint')return classHint(q,p);
  delete p.tip;
  switch(act){
    case 'clsPack':p.bag.push(q.desk[j]);break;
    case 'clsRemove':p.bag.splice(j,1);break;
    case 'clsCheck':
      p.bag=p.bag.filter(w=>q.items.includes(w));
      if(p.bag.length===q.items.length)return win();
      p.fixed=p.bag.slice();wrong();break;
    case 'clsLetter':
      if(j!==q.long.indexOf(q.short)+p.at)return wrong(el);
      if(++p.at===q.short.length)return win();
      break;
    case 'clsPiece':
      return q.pieces[j]===q.long.replace(q.short,'')?win():wrong(el);
    case 'clsMove':
      if(j!==q.sequence[p.at]){previewRobot(q,p,j);return wrong(el)}
      if(++p.at===q.sequence.length)return win();
      note('✓ '+commands[j],'right');break;
    case 'clsJudge':
      if((j===0)!==(q.item===q.said))return wrong(el);
      if(!j)return win();
      p.fix=true;break;
    case 'clsFix':return q.choices[j]===q.item?win():wrong(el);
  }
  updateRoom(q);
  if(act==='clsPack')stage.querySelector('.satchel .option:last-of-type')?.classList.add('packed');
}
