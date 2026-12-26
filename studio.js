'use strict';
let studioTimer;
const kinNames=['May','Dan','Rose','Jim','Ben','Mia','Lucy'];
function studioPortrait(name){
  return ['Ben','Mia','Lily','Sam'].includes(name)?familyPhoto(name):painted(name.toLowerCase());
}
const portraits=i=>painted(i<4?family[i]:kinNames[i].toLowerCase());
const child=i=>studioPortrait(studioKids[i])+studioKids[i];
const studioAudio=['May','Word','Paint','Brush','Lucy','Lily','Ben','Tom','Mia','Sam','Jo'];
const studioLines={
  May:['This is my mummy.','This is my daddy.'],
  Word:['mummy','daddy','grandma','grandpa'],
  "Kin": [
    "mummy",
    "daddy",
    "grandma",
    "grandpa",
    "brother",
    "sister",
    "family",
    "Close your eyes!",
    "Open your eyes!",
    "Her name is May.",
    "His name is Dan.",
    "Her name is Rose.",
    "His name is Jim.",
    "His name is Ben.",
    "Her name is Mia."
  ],
  "Paint": [
    "red",
    "blue",
    "green",
    "yellow",
    "white",
    "colour",
    "favourite",
    "What colour is it?",
    "It’s red.",
    "It’s blue.",
    "It’s green.",
    "It’s yellow.",
    "It’s white.",
    "My favourite colour is red.",
    "My favourite colour is blue.",
    "My favourite colour is green.",
    "My favourite colour is yellow.",
    "My favourite colour is white."
  ],
  "Brush": [
    "A red flag.",
    "A blue pen.",
    "A yellow pencil.",
    "A green tree.",
    "A white rabbit.",
    "A blue vest.",
    "A red book.",
    "A green umbrella.",
    "A yellow lamp.",
    "A white horse."
  ],
  "Report": [
    "I’ve got a brother.",
    "I’ve got a sister.",
    "He’s got a brother.",
    "He’s got a sister.",
    "She’s got a brother.",
    "She’s got a sister.",
    "I have got a brother.",
    "I have got a sister.",
    "He has got a brother.",
    "He has got a sister.",
    "She has got a brother.",
    "She has got a sister."
  ],
  "Lucy": [
    "This is my mummy.",
    "This is my daddy.",
    "This is my grandma.",
    "This is my grandpa.",
    "This is my brother.",
    "This is my sister.",
    "My favourite colour is yellow.",
    "Yes, I have.",
    "No, I haven’t.",
    "I’ve got a brother.",
    "I’ve got a sister."
  ],
  "Ben": [
    "My favourite colour is blue.",
    "Yes, I have.",
    "No, I haven’t.",
    "This is my sister.",
    "This is my daddy."
  ],
  "Lily": [
    "My favourite colour is white.",
    "Yes, I have.",
    "No, I haven’t.",
    "I’ve got a brother."
  ],
  "Tom": [
    "My favourite colour is green.",
    "I’ve got a sister.",
    "I’ve got a brother."
  ],
  "Mia": [
    "My favourite colour is red.",
    "I’ve got a brother."
  ],
  "Sam": [
    "My favourite colour is blue."
  ],
  "Jo": [
    "Have you got a brother?",
    "Have you got a sister?",
    "What colour is it?"
  ]
};
const phrase=i=>i<6?studioLines.Lucy[i]:studioLines.Kin[i+3];
const colourLine=i=>studioLines.Paint[13+i];
const swatch=i=>'<i style="--paint:'+paintColours[colours[i]]+'" aria-label="'+colours[i]+'"></i>';
function stButton(action,j,text,cls='',disabled=false){
  const name=(text.includes('<img')||text.includes('famPhoto'))&&!text.replace(/<[^>]+>/g,'').trim()?
    ' aria-label="'+(action==='Gallery'?studioObjects[j]:kinNames[j])+'"':'';
  return btn('stQ'+action,text,cls,'data-j="'+j+'"'+name+(disabled?' disabled':''));
}
const stRow=(html,cls='')=>'<div class="stRow '+cls+'">'+html+'</div>';
const stPic=name=>'<img src="'+asset('assets/studio/'+name+'.webp')+'" alt="">';
function migrateStudio(){
  for(const u of units[1].filter(u=>u.id.startsWith('family-')))for(const t of u.tasks){
    const old=state[t.path];
    if(old&&!old.studioVersion)state[t.path]={studioVersion:1,seed:old.seed,sticker:!!old.sticker,step:old.sticker?t.make(rng(1)).length:0};
  }
  save();
}
// Only recorded GPT Sound clips are allowed in these two lessons.
function studioClip(role,text){
  if(role==='Kin'){
    if(studioLines.Word.includes(text))role='Word';
    else if(abc.includes(text))return 'assets/letters/'+text+'.mp3';
    else if(school.includes(text))return 'assets/classroom/'+classLines.indexOf(text)+'.mp3';
    else if(familyLines.Lucy.includes(text))role='Lucy';
  }
  if(role==='Report'&&studioLines.Lucy.includes(text))role='Lucy';
  const index=studioLines[role]?.indexOf(text);
  if(studioAudio.includes(role)&&index>=0){
    const path='assets/studio/'+role+'-'+index+'.mp3';
    return ['Ben','Tom','Sam'].includes(role)?path+'?v=2':path;
  }
  return familyLines[role]?.includes(text)?familyClip(role,text):null;
}
function studioPlay(lines,manual=true){
  stopSound();
  const queue=lines.map(([role,text])=>[role,text,studioClip(role,text)]).filter(row=>row[2]);
  function play(i){
    const [role,text,file]=queue[i];
    speak(text,manual,i+1<queue.length?()=>play(i+1):null,null,role,file);
  }
  if(queue.length)play(0);
  return queue.length>0;
}
function studioSay(role,text,manual=true){studioPlay([[role,text]],manual)}
function treeView(filled,marks=[],active=false){
  return '<div class="kinTree">'+[[2,3],[0,1],[4,6,5]].map(row=>'<div class="branch">'+row.map(i=>{
    const show=filled.includes(i)||i===6;
    const body=(show?portraits(i):'<b>?</b>')+'<span>'+(show?kinNames[i]:family[i])+'</span>';
    const cls='leaf'+(marks.includes(i)?' targetLeaf':'');
    return active&&i!==6&&show?stButton('Leaf',i,body,cls):'<span class="'+cls+'">'+body+'</span>';
  }).join('')+'</div>').join('')+'</div>';
}
function studioBook(){
  const a=unitNow.id==='family-a';
  const line=(role,i,label='')=>{
    const text=studioLines[role][i];
    return studioClip(role,text)?stButton('Book'+role,i,label+icon('sound')+text,'flat'):
      '<span class="flat">'+label+text+'</span>';
  };
  const section=(title,html)=>'<h2>'+title+'</h2>'+stRow(html);
  return '<div class="row">'+back(unitNow.path,unitNow.tab+' · '+unitNow.name)+'</div><section class="paper studio stBook"><h1>Lesson words</h1>'+
    (a?section('My family',line('Kin',6,painted('family tree'))+kinIds.map(i=>line('Kin',i,portraits(i))).join(''))+
    section('Meet my family',kinIds.map(i=>stButton('Story',i,portraits(i)+'<span>'+phrase(i)+'<br>'+phrase(i+6)+'</span>','flat')).join(''))+
    section('Read and do',line('Kin',7,stPic('closed'))+line('Kin',8,stPic('eyes'))):
    section('Colours',colours.map((_,i)=>line('Paint',i,swatch(i))).join('')+line('Paint',5)+line('Paint',6))+
    section('My favourite colour',line('Paint',7)+colours.map((_,i)=>line('Paint',i+13,swatch(i))).join(''))+
    section('My family',[line('Jo',0),line('Jo',1),line('Ben',1),line('Ben',2),...studioLines.Report.slice(0,6).map((_,i)=>line('Report',i))].join(''))) +
    '<div id="notice" role="status"></div><div class="footnote">'+nav(unitNow.tasks[0].path,unitNow.tasks[0].name+icon('go'),'primary')+'</div></section>';
}
// Map the tonal range of the painted illustration onto the chosen pigment.
function tint(object,i){
  const id='wash-'+object;
  if(i==null)return '<span class="wash empty">'+painted(object)+'<b>?</b></span>';
  const rgb=i===4?[255,255,255]:paintColours[colours[i]].slice(1).match(/../g).map(x=>parseInt(x,16));
  const channels=rgb.map((v,j)=>{
    const c=v/255;
    const tones=Array.from({length:101},(_,n)=>{
      const light=n/100;
      if(n>97)return i===4?[.74,.88,.96][j]:1;
      if(i===4)return Math.min(1,Math.pow(light,object==='rabbit'?1.25:.5)*1.08);
      return Math.min(1,c*(.42+.78*light)+Math.pow(light,7)*.17);
    });
    return '<feFunc'+'RGB'[j]+' type="table" tableValues="'+tones.map(t=>t.toFixed(3)).join(' ')+'"/>';
  }).join('');
  return '<span class="wash"><svg width="0" height="0" aria-hidden="true"><defs><filter id="'+id+'" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer>'+channels+'</feComponentTransfer></filter></defs></svg><img style="filter:url(#'+id+')" src="'+asset('assets/painted/'+object+'.webp')+'" alt="'+object+'"></span>';
}
function studioPrize(){
  const mode=deck[0].studio;
  if(mode==='tree')return '<div class="studio">'+treeView(kinIds,[],true)+'<div id="notice"></div></div>';
  if(mode==='paint')return stRow(deck.map((q,j)=>stButton('Gallery',j,tint(q.object,q.target[0]),'flat')).join(''),'studio gallery');
  if(mode==='badge'&&round.favourite!=null)return stRow(stButton('BookPaint',13+round.favourite,swatch(round.favourite)+colourLine(round.favourite),'flat'),'studio');
  return '';
}
function studioPage(q){
  const p=round.work??={values:[],fixed:[],at:0,hint:0};
  p.peek=false;p.curtain=false;
  p.demo=['tree','paint'].includes(q.studio)&&!round.step&&!round.introduced&&!round.sticker;
  return '<div class="row">'+back(unitNow.path,unitNow.tab+' · '+unitNow.name)+'<strong class="counter">'+(round.step+1)+' / '+deck.length+'</strong></div>'+
    '<section class="paper task studio"><div class="meter"><div id="fill" style="width:'+100*round.step/deck.length+'%"></div></div>'+
    '<div class="task-label"><span class="tag">Starter · '+unitNow.tab+'</span>'+q.label+'</div><div id="stBoard">'+studioBoard(q,p)+'</div></section>';
}
function drawStudio(message='',kind='tip'){
  $('stBoard').innerHTML=studioBoard(question,round.work);
  if(message)note(message,kind);
  save();
}
function studioBoard(q,p,done=false){
  let title='',html='',controls='',check=false;
  const v=p.values,h=p.hint,show=state.muted||h||done;
  const choose=(i,label,selected=false,locked=false)=>stButton('Pick',i,label,'flat '+(selected?'marked':''),done||locked);
  const listen=(text,visible=show,speaker='')=>stRow(stButton('Listen',0,icon('sound')+(speaker?'Listen · '+speaker:'Listen'),'primary')+(visible?'<strong>'+text+'</strong>':''));
  const pots=()=>stRow(colours.map((c,i)=>choose(i,swatch(i)+(p.demo?c:''),v[p.at]===i)).join(''),'pots');
  const view=(i)=>'<span>'+portraits(i)+kinNames[i]+'</span>';
  if(p.demo){
    title='Tap and listen!';
    html=q.studio==='tree'?treeView(kinIds,[],true):stRow(painted('palette')+'<span class="stroke" style="background:'+ (paintColours[colours[v[0]]]||'#eee')+'">'+(colours[v[0]]||'?')+'</span>')+pots();
    controls=stButton('Start',0,'Start'+icon('go'),'primary');
  }else{
    controls=stButton('Hint',0,icon('hint')+'Hint','flat');
    switch(q.studio){
      case 'tree':{
        title='Find my family';
        const w=q.target[0],filled=deck.slice(0,round.step+Number(done)).map(x=>x.target[0]);
        const cards=deck[0].choices.map(i=>filled.includes(i)?'<span aria-hidden="true">✓</span>':
          choose(i,portraits(i),h>1&&i===w)).join('');
        html='<div class="treeGame">'+treeView(filled,!q.again||show?[w]:[])+
          '<div class="treeTray">'+listen(phrase(w),show,show?'':'Lucy')+'<div class="kinCards">'+cards+'</div></div></div>';
        break;
      }
      case 'swap':
        title=p.curtain?'Close your eyes!':p.ready?'Who moved? Pick two.':'Remember the places';
        html=p.curtain?stRow(stPic('closed'),'curtain'):stRow((!p.ready||p.peek?q.before:q.after).map(i=>p.ready?portraits(i):stButton('Leaf',i,portraits(i),'flat')).join(''),'strip');
        if(p.curtain)controls='';
        else if(!p.ready)controls=stButton('Ready',0,'I’m ready!','primary');
        else{
          html=stRow(stPic('eyes')+(p.peek?'Before':'Open your eyes!'),'eyes')+html+stRow(q.choices.map(i=>choose(i,family[i],v.includes(i),p.fixed.includes(i)||p.peek)).join(''));
          check=!p.peek&&v.length===2;
        }
        break;
      case 'roles':
        title='Who is it?';
        html=stRow(view(q.from)+' → '+view(q.to),'faces')+stRow('<strong>'+kinNames[q.from]+': “This is my '+(done?family[q.target[0]]:'…')+'.”</strong>')+
          stRow(q.choices.map(i=>choose(i,family[i],done&&i===q.target[0])).join(''))+
          (h>1?stRow(kinNames[q.from]+' → my '+family[q.target[0]]):'');
        if(h===1)html='<div class="treeGame"><div>'+html+'</div>'+treeView(kinIds,[q.from,q.to])+'</div>';
        break;
      case 'stories':
        title='Tell two stories';
        html=stRow(q.pair.map((w,j)=>'<div class="story '+(!done&&Math.floor(p.at/2)===j?'marked':'')+'">'+view(w)+[2*j,2*j+1].map(i=>
          stButton('Undo',i,v[i]!=null?phrase(v[i]):i===p.at?'＋':'…',p.fixed.includes(i)?'correct':'',done||v[i]==null||p.fixed.includes(i))).join('')+'</div>').join(''),'stories')+
          stRow(q.choices.map(i=>choose(i,phrase(i),h>1&&q.target[p.at]===i,v.includes(i))).join(''));
        check=q.target.every((_,i)=>v[i]!=null);
        break;
      case 'paint':
        title='Paint the '+q.object;
        html=stRow(tint(q.object,v[0])+(q.reading?'<strong>'+paintLabel(q)+'</strong>':listen(paintLabel(q))),'canvas')+pots()+stRow(v[0]!=null?swatch(v[0])+colours[v[0]]:'Pick a colour');
        check=v[0]!=null;
        break;
      case 'badge':
        if(q.people){
          title='Tap a friend. Pick a colour.';
          html=stRow(q.people.map((kid,i)=>stButton('Kid',i,child(kid)+(v[i]!=null?swatch(v[i]):icon('sound')),'flat '+(p.at===i?'marked':''),done||p.fixed.includes(i))).join(''),'friends2')+
            stRow(show?colourLine(q.target[p.at]):studioKids[q.people[p.at]]+' · '+icon('sound'))+pots();
          check=q.people.every((_,i)=>v[i]!=null);
        }else if(q.own){
          title='Your favourite colour?';
          html=stRow(painted('palette'))+pots()+stRow(v[0]!=null?colourLine(v[0]):'Pick a colour.');
          controls='';check=v[0]!=null;
        }else{
          title='What colour is it?';
          html=stRow(child(q.kid)+' → '+swatch(q.target[0]),'faces')+listen('It’s '+colours[q.target[0]]+'.',h||done,'Jo')+stRow(colours.map((c,i)=>choose(i,'It’s '+c+'.',done&&i===q.target[0])).join(''));
        }
        break;
      case 'ask':{
        title=q.again?'Ask '+studioKids[q.kid]:'Answer for '+studioKids[q.kid];
        const group=q.kid===4?[3,4,5]:[1,0,2];
        const known=i=>!q.again||h||i===q.kid||
          ((q.turn||done)&&Number(![1,3,5].includes(i))===round.asked)||(done&&q.turn);
        html=stRow(group.map(i=>'<span class="'+(i===q.kid?'marked':'')+'">'+(known(i)?child(i):'?')+'</span>').join(''),'faces')+
          (q.again?stRow([0,1].map(i=>choose(i,studioLines.Jo[i],false,q.turn&&i===round.asked)).join('')):
          listen(studioLines.Jo[q.turn],show,'Jo')+stRow([0,1].map(i=>choose(i,studioLines.Ben[i+1],done&&i===q.target[0])).join('')))+
          (h>1?stRow(group.filter(i=>i!==q.kid).map(i=>studioKids[i]+' · '+family[[1,3,5].includes(i)?4:5]).join(' / ')):'');
        break;
      }
      case 'report':{
        title=q.who?'Tell us about '+studioKids[q.kid]:'Say it as '+studioKids[q.kid];
        const part=q.part,who=['I','He','She'],verb=['have','has'],end=' got a '+family[q.sib+4]+'.';
        html=stRow(child(q.kid)+listen(studioLines.Report[q.sib],state.muted||p.heard||h||done),'faces');
        if(part===-1)html+=stRow(['I’ve','He’s','She’s'].map((c,i)=>choose(i,c+end,done&&i===q.who)).join(''));
        else{
          html+=stRow('<strong>'+(part===1?who[q.who]:who[v[0]]||'___')+' '+(part===0?'has':verb[v[part===2?1:0]]||'___')+end+'</strong>');
          const choices=(list,j)=>stRow(list.map((w,i)=>stButton('Form',10*j+i,w,'flat '+(v[j]===i?'marked':''),done||p.fixed.includes(j))).join(''));
          html+=(part!==1?choices(who,0):'')+(part?choices(verb,part===2?1:0):'');
          check=q.target.every((_,i)=>v[i]!=null);
        }
        if(h)html+=stRow(h>1?'I have · He has · She has':studioKids[q.kid]+' → '+who[q.who]);
        break;
      }
    }
    if(check)controls+=stButton('Check',0,q.own?'Save':'Check','primary');
  }
  return '<h1>'+title+'</h1>'+html+'<div id="notice" role="status"></div><div id="controls" class="controls">'+controls+'</div>';
}
function paintLabel(q){return 'A '+colours[q.target[0]]+' '+q.object+'.'}
function paintSound(q,manual=true){
  if(q.again)studioPlay([['Paint',colours[q.target[0]]],['Kin',q.object]],manual);
  else studioSay('Brush',paintLabel(q),manual);
}
function playStories(ids,manual=true){
  return studioPlay(ids.map(i=>[i<6||i===10||i===11?'Lucy':'Kin',phrase(i)]),manual);
}
function studioAction(action,i,el){
  if(action.startsWith('Book')){
    const role=action.slice(4);
    const text=studioLines[role][i];
    if($('notice'))note(text,'tip');
    return studioSay(role,text);
  }
  if(action==='Story'){
    note(phrase(i)+' '+phrase(i+6),'tip');
    return playStories([i,i+6]);
  }
  if(action==='Gallery')return paintSound(deck[i]);
  if(action==='Leaf'){
    note('Lucy: '+phrase(i),'tip');
    return studioSay('Lucy',phrase(i));
  }
  if(won||!question?.studio)return;
  const q=question,p=round.work,v=p.values,mode=q.studio;
  const kidSound=()=>studioSay(studioKids[q.people[p.at]],colourLine(q.target[p.at]),false);
  if(action==='Start'){
    stopSound();round.introduced=true;delete round.work;render();return;
  }
  if(action==='Ready'){
    stopSound();p.curtain=true;drawStudio();
    studioSay('Kin',studioLines.Kin[7],false);
    studioTimer=setTimeout(()=>{
      p.ready=true;p.curtain=false;drawStudio();
      studioSay('Kin',studioLines.Kin[8],false);
    },1800);
    return;
  }
  if(action==='Kid'){
    p.at=i;drawStudio();kidSound();return;
  }
  if(action==='Listen'){
    p.heard=true;drawStudio();
    if(mode==='tree')studioSay('Lucy',phrase(q.target[0]));
    if(mode==='paint')paintSound(q);
    if(mode==='badge')studioSay('Jo',studioLines.Jo[2]);
    if(mode==='ask')studioSay('Jo',studioLines.Jo[q.turn]);
    if(mode==='report')studioSay(studioKids[q.kid],studioLines.Report[q.sib]);
    return;
  }
  if(action==='Hint'){
    p.hint++;
    if(mode==='swap'){
      clearTimeout(studioTimer);p.peek=true;
      studioTimer=setTimeout(()=>{p.peek=false;drawStudio()},2000);
    }
    if(mode==='stories'&&p.at<0)return drawStudio('Tap Check or take out a line.');
    const storyAudio=mode==='stories'&&playStories([q.target[p.at]],false);
    if(mode==='paint'&&q.reading)paintSound(q,false);
    if(q.people)kidSound();
    drawStudio(mode==='stories'&&p.at>=0&&(!storyAudio||state.muted||p.hint>1)?phrase(q.target[p.at]):'');
    return;
  }
  if(action==='Undo'){
    v[i]=null;p.at=i;p.hint=0;drawStudio();return;
  }
  if(action==='Form'){
    v[Math.floor(i/10)]=i%10;drawStudio();return;
  }
  if(action==='Pick'){
    if(p.demo){v[0]=i;drawStudio();studioSay('Paint',colours[i],false);return}
    if(mode==='swap'){
      if(v.includes(i))v.splice(v.indexOf(i),1);
      else if(v.length<2)v.push(i);
      else return drawStudio('Tap a word to take it out.');
    }else if(mode==='stories'){
      v[p.at]=i;p.at=q.target.findIndex((_,j)=>v[j]==null);p.hint=0;
    }else if(mode==='paint'||q.own||q.people){
      v[p.at]=i;
      if(q.people){
        const next=q.people.findIndex((_,j)=>v[j]==null);
        if(next!==-1){p.at=next;p.hint=0;kidSound()}
      }
    }else if(mode==='ask'&&q.again){
      if(!q.turn)round.asked=i;
      p.ask=i;win();return;
    }else{
      if(q.target[0]===i){win();return}
      return drawStudio('Try again!','wrong');
    }
    drawStudio();return;
  }
  if(action==='Check'){
    if(q.own){round.favourite=v[0];win();return}
    if(mode==='swap'){
      p.values=v.filter(w=>q.target.includes(w));p.fixed=p.values.slice();
    }else{
      p.fixed=[];
      q.target.forEach((w,j)=>{if(v[j]===w)p.fixed.push(j);else v[j]=null});
      p.at=q.target.findIndex((_,j)=>v[j]==null);
    }
    if(p.fixed.length===q.target.length){p.at=0;win();return}
    drawStudio(p.fixed.length?'✓ '+p.fixed.length+' right. Try the rest!':'Try again!','wrong');
  }
}
function finishStudio(q){
  clearTimeout(studioTimer);stopSound();
  const p=round.work,i=q.target[0];
  $('stBoard').innerHTML=studioBoard(q,p,true);
  let message='Great work!';
  switch(q.studio){
    case 'tree':case 'roles':
      message=phrase(i);
      studioSay(q.studio==='roles'?kinNames[q.from]:'Lucy',message,false);
      break;
    case 'swap':message=q.target.map(w=>family[w]).join(' + ');break;
    case 'stories':playStories(q.target,false);break;
    case 'paint':message=paintLabel(q);paintSound(q,false);break;
    case 'badge':
      if(!q.people){
        message=q.own?colourLine(round.favourite):studioLines.Paint[i+8];
        studioSay('Paint',message,false);
      }
      break;
    case 'ask':{
      const turn=q.again?p.ask:q.turn;
      const no=q.kid===1&&turn===0||q.kid===4&&turn===1;
      const answer=studioLines.Ben[no?2:1];
      message=(q.again?studioLines.Jo[turn]+' ':'')+answer;
      studioPlay([...(q.again?[['Jo',studioLines.Jo[turn]]]:[]),[studioKids[q.kid],answer]],false);
      break;
    }
    case 'report':
      message=studioLines.Report[2*q.who+q.sib+(q.again?6:0)];
      if(q.who===0)studioSay(studioKids[q.kid],studioLines.Report[q.sib],false);
      else studioSay('Report',message,false);
      break;
  }
  note('✓ '+message,'right');
  delete round.work;
}
