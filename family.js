'use strict';
function migrateFamily(){
  for(const t of units[1][0].tasks){
    const old=state[t.path];
    if(!old||old.familyVersion)continue;
    state[t.path]={familyVersion:1,seed:old.seed,sticker:!!old.sticker,step:old.sticker?t.make(rng(1)).length:0};
  }
  save();
}
const familyLines={
  Lucy:['brother','sister','This is my brother.','This is my sister.','His name is Ben.','Her name is Mia.','He’s Ben.','She’s Mia.'],
  Tom:['This is my brother.','This is my sister.','His name is Sam.','Her name is Lily.'],
  Jo:['What’s his name?','What’s her name?'],
  Ben:['This is my sister.','Her name is Lucy.'],
  Mia:['This is my brother.','His name is Ben.']
};
function familyClip(name,line){
  const i=familyLines[name].indexOf(line);
  return i<0?hiClip(line,name):'assets/family/'+name.toLowerCase()+'-'+i+'.mp3';
}
function familyPlay(lines,manual=false,source){
  if(!manual&&state.muted)return;
  function play(i){
    const [name,line,node]=lines[i];
    speak(line,manual,i+1<lines.length?()=>play(i+1):null,node||source,name,familyClip(name,line));
  }
  play(0);
}
function familyPhoto(name){
  const i=['Ben','Mia','Sam','Lily'].indexOf(name);
  return i<0?pictureArt(name.toLowerCase()):'<span class="famPhoto p'+i+'"></span>';
}
function familyModel(i){
  const q=familyRound(i,'ask');
  return [['Jo',q.ask],[q.speaker,q.reply]];
}
function familyWordBook(){
  const line=(name,w)=>btn('famWord',icon('sound')+w,'flat','data-person="'+name+'" data-word="'+w+'"');
  const cols=relatives.slice(0,2).map(([speaker,name,role],i)=>{
    const q=familyRound(i,'ask');
    return ['<div>'+familyPhoto(name)+line('Lucy',role)+'</div>','<div>'+
      [q.intro,q.ask,q.reply,familyLines.Lucy[6+i]].map(w=>line(w===q.ask?'Jo':'Lucy',w)).join('')+'</div>'];
  });
  return '<div class="row">'+back(unitNow.path,'1a · Hello!')+'</div><section class="paper famWords"><h1>New words</h1>'+
    '<div class="famGrid">'+cols.map(c=>c[0]).join('')+'</div><h2>Let’s talk!</h2><div class="famGrid">'+cols.map(c=>c[1]).join('')+'</div><div id="notice" role="status"></div></section><div class="footnote">'+nav(unitNow.tasks[0].path,'Meet My Family'+icon('go'),'primary')+'</div>';
}
function familyAlbum(){
  return '<div class="famGrid albumGrid">'+deck.map((q,i)=>btn('famRead',familyPhoto(q.child)+'<small>'+q.speaker+'’s family</small>'+q.intro+'<br>'+q.reply+'<b>'+icon('sound')+'Read</b>','paper','data-j="'+i+'"')).join('')+'</div>';
}
function familyIntro(q){
  return !round.introduced&&!round.sticker&&!round.step&&q.familyMode!=='album';
}
function familyLesson(q){
  const meet=q.familyMode==='meet';
  const faces=['Ben','Mia'].map((name,i)=>{
    const txt=familyPhoto(name)+'<b>'+name+'</b>';
    return meet?'<div>'+txt+relatives[i][2]+'</div>':btn('famModel',txt+icon('sound')+'<span><mark>'+(i?'Her':'His')+'</mark> name is '+name+'.</span>','flat','data-j="'+i+'"');
  });
  return '<div class="row">'+back(unitNow.path,'1a · Hello!')+'</div><section class="paper task fam"><h1>'+q.label+'</h1>'+
    (meet?'<div class="famHost">'+familyHost('Lucy')+'Lucy</div>'+btn('famDemo',icon('sound')+'Listen','primary'):'<p>Tap a photo and listen.</p>')+
    '<div class="famFaces">'+faces.join('')+'</div><div id="notice" role="status"></div>'+btn('famStart','Start'+icon('go'),meet?'flat':'primary')+'</section>';
}
function familyPrompt(q){
  if(q.familyMode==='answer')return [['Jo',q.ask]];
  const clips=[[q.speaker,q.intro]];
  if(q.index>=4)clips.push([q.speaker,q.reply]);
  return clips;
}
function familyHost(name){
  return '<span class="famAvatar" aria-hidden="true">'+name[0]+
    '<img alt="" src="'+asset('assets/painted/'+name.toLowerCase()+'.webp')+'"></span>';
}
function prepareFamilyBoard(q){
  const img=stage.querySelector('.famAvatar img');
  if(img){
    const show=()=>{if(img.naturalWidth)img.classList.add('loaded')};
    if(img.complete)show();
    else img.addEventListener('load',show,{once:true});
  }
  if(q.familyMode==='ask'&&round.step===0){
    const jo=new Image();
    jo.src=asset('assets/painted/jo.webp');
  }
  if(stage.querySelector('.fam .option:disabled'))note('Tap Listen or Hint first.','tip');
}
function familyBoard(q){
  const mode=q.familyMode;
  if(mode==='album')return '<div class="fam famBuild"><div class="famSnap">'+familyPhoto(q.child)+'<b>'+q.child+'</b></div>'+
    '<p>'+q.speaker+'’s family</p><div id="caption"></div></div>';
  const meet=mode==='meet',ask=mode==='ask';
  const host=mode==='answer'?'Jo':q.speaker;
  const hostRow='<div class="famHost">'+familyHost(host)+host+btn('famListen',icon('sound')+'Listen','primary')+'</div>';
  const prompt=familyPrompt(q).map(x=>x[1]).join(' ');
  const choices=q.bank.map((w,j)=>btn('pick',meet?(q.index===4?pictureArt(w.toLowerCase()):familyPhoto(w))+w:w,'option','data-j="'+j+'"'+(state.muted?'':' disabled'))).join('');
  return '<div class="fam '+(meet?'famMeet':'famTags')+'">'+hostRow+'<div id="famCue" '+(state.muted?'':'hidden')+'>'+prompt+'</div>'+
    (meet?'<div class="famFaces">'+choices+'</div>':'<div class="famSnap">'+familyPhoto(q.child)+'<b id="badge">'+(ask?'?':q.child)+'</b></div>'+
    '<div id="gapLine">'+(ask?'What’s ___ name?':'___ name is '+q.child+'.')+'</div><div class="bank">'+choices+'</div>')+'</div>';
}
function readyFamily(show){
  if(won||!$('famCue'))return;
  if(stage.querySelector('.fam .option:disabled'))note('');
  if(show)$('famCue').hidden=false;
  stage.querySelectorAll('.fam .option').forEach(b=>b.disabled=false);
}
function familyHint(q){
  if(q.familyMode==='album'){
    const line=q.lines[round.line||0],taken=round.parts||[];
    const j=line.findIndex((w,i)=>taken[i]!==w);
    if(j<0)return note('Tap Check!','tip');
    if(j<taken.length)return note('Tap “'+taken[j]+'” to take it back. Next: '+line[j],'tip');
    $('caption').querySelectorAll('.option').forEach(b=>b.classList.toggle('glow',b.textContent===line[j]));
    return note(line[j],'tip');
  }
  readyFamily(true);
  if(q.familyMode==='meet'){
    $('famCue').innerHTML=$('famCue').textContent.replace(q.role,'<mark>'+q.role+'</mark>');
    if(q.hinted)stage.querySelector('.option[data-j="'+q.bank.indexOf(q.answer)+'"]').classList.add('glow');
    q.hinted=true;note('');
  }else note(q.pronoun==='his'?'He → his':'She → her','tip');
}
function finishFamily(q){
  if(q.familyMode==='album'){
    $('caption').innerHTML=q.intro+'<br>'+q.reply;
    note('✓ Well done!','right');
  }else if(q.familyMode==='meet'){
    $('famCue').hidden=false;
    note('✓ '+q.child,'right');familyPlay(familyPrompt(q));return;
  }else{
    $('gapLine').textContent=q.familyMode==='ask'?q.ask:q.reply;
    $('badge').textContent=q.child;
    $('badge').parentElement.classList.remove('attention');
    note('✓ '+(q.familyMode==='ask'?q.reply:'Well done!'),'right');
    familyPlay(q.familyMode==='ask'?familyModel(q.index):[[q.speaker,q.reply]]);return;
  }
  familyPlay([[q.speaker,q.intro],[q.speaker,q.reply]]);
}
function drawCaption(q){
  const i=round.line||0,line=q.lines[i],parts=round.parts||[];
  const slots=line.map((_,j)=>parts[j]?btn('famRemove',parts[j],'placed','data-j="'+j+'"'):'<span class="famBlank">…</span>');
  $('caption').innerHTML=(i?'<p>'+q.intro+'</p>':'')+'<div class="bank">'+slots.join('')+'</div><div class="bank">'+
    q.banks[i].map((w,j)=>btn('famAdd',w,'option','data-j="'+j+'"'+(parts.includes(w)||parts.length===line.length?' disabled':''))).join('')+'</div>';
  $('controls').querySelector('[data-act=check]').disabled=parts.length!==line.length;
}
function checkCaption(q){
  const i=round.line||0;
  if(round.parts?.join(' ')!==q.lines[i].join(' '))return wrong();
  if(i)return win();
  round.line=1;round.parts=[];save();drawCaption(q);note('✓ Now add the name.','right');
  familyPlay([[q.speaker,q.intro]]);
}
function familyAction(act,el,j){
  const q=question;
  switch(act){
    case 'famWord':return familyPlay([[el.dataset.person,el.dataset.word]],true,el);
    case 'famRead':return familyPlay([[deck[j].speaker,deck[j].intro],[deck[j].speaker,deck[j].reply]],true,el);
    case 'famDemo':{
      const [ben,mia]=stage.querySelectorAll('.famFaces>div');
      const host=stage.querySelector('.famHost');
      return familyPlay([['Lucy','Hello!',host],['Lucy','I’m Lucy.',host],['Lucy',familyLines.Lucy[2],ben],['Lucy',familyLines.Lucy[3],mia]],true);
    }
    case 'famModel':
      note(familyModel(j).map(x=>x[1]).join(' '),'tip');
      return familyPlay(familyModel(j),true,el);
    case 'famStart':round.introduced=true;save();return render();
    case 'famListen':readyFamily(false);return familyPlay(familyPrompt(q),true,el);
    case 'famAdd':case 'famRemove':
      if(won)return;
      stopSound();
      round.parts??=[];
      if(act==='famAdd')round.parts.push(q.banks[round.line||0][j]);
      else round.parts.splice(j,1);
      note('');save();drawCaption(q);break;
  }
}
