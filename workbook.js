'use strict';
// A lesson has its own word list and independently replayable activities.
// IDs are public links and progress keys. Never derive them from menu order.
const countWords=[...numbers,'eleven','twelve'];
const family=['mummy','daddy','grandma','grandpa','brother','sister'];
const colours=['red','blue','green','yellow','white'];
const furniture=['chair','bed','radio','table','tree house'];
const places=['kitchen','garden','bedroom','tree house'];
const rooms=['living room','bathroom','bedroom','kitchen','garden'];
const snacks=['burger','chips','apple','banana','sandwich','chocolate'];
const menu=['ice cream','pizza','milk','orange juice','chocolate','cake'];
const abc='ant bed cat dog egg flag glass horse ink jug kangaroo lamp mouse nest orange pin queen rabbit snake tree umbrella vest window box yacht zip'.split(' ');
const units=pages.map(()=>[]);
function unit(n,id,tab,name,page,prize,words,...tasks){
  units[n].push({id,tab,name,page,prize,words,tasks});
}
const task=(id,name,make)=>({id,name,make});
function practice(id,name,items,size=5){
  return task(id,name,r=>shuffled(items,r).slice(0,size));
}
const exercise=(name,...items)=>practice('talk',name,items);
const readTask=(name,...items)=>practice('read',name,items);
function find(words,name='Listen & Find',size=5){
  return task('listen',name,r=>shuffled(words,r).slice(0,size).map(w=>({
    ...picture(w,words,r),listen:true,title:'Listen and choose'
  })));
}
function labels(words,name='Find the Word'){
  return task('words',name,r=>shuffled(words,r).slice(0,5).map(w=>word(w,words,r)));
}
function spell(words,first=false){
  return task('spell',first?'First Letters':'Missing Letters',r=>shuffled(words,r).slice(0,5)
    .map(w=>letter(w,r,first?(w==='box'?2:0):undefined)));
}
function memory(words){
  return task('memory','What’s Missing?',r=>shuffled(words,r).slice(0,4).map(w=>{
    const others=shuffled(words.filter(item=>item!==w),r);
    const cards=shuffled([w,...others.slice(0,3)],r);
    return {type:'choice',title:'What’s missing?',cards,answer:w,spoken:w,
      options:[w,...others.slice(0,2)],tip:'Tap Look again to see all four pictures.'};
  }));
}
function linkUp(words){
  return task('pairs','Match the Pairs',r=>{
    const mix=shuffled(words,r);
    return [pairs(mix.slice(0,3)),pairs(mix.slice(-3))];
  });
}
function test(clue,answer,wrong,title='Read and choose',visual=''){
  return {...reply(clue,answer,wrong,visual),title};
}
function hearWord(word,other){
  return {...test(word,word,[other],'Listen and choose'),listen:true,exactWord:true,tip:word};
}
function sceneQuiz(clue,answer,options){
  return {type:'picture',title:'Read and find',clue,answer,spoken:answer,options:[answer,...options]};
}
// Each side is represented by a spoken word. No IPA or microphone required.
function sounds(name,left,right,title='Match the sound'){
  return task('sounds',name,r=>shuffled([left,right].flatMap((side,i)=>side.slice(1).map(w=>({
    ...test(w,side[0],[(i?left:right)[0]],title),compare:true,spoken:w
  }))),r).slice(0,6));
}

unit(0,'hello','Hi','Let’s Go!',4,'flag',['hello','goodbye','fine','name'],
  practice('listen','Hello or Goodbye?',[
    hearWord('Hello!','Goodbye!'),hearWord('Bye!','Hi!'),
    hearWord('Hi!','Bye!'),hearWord('Goodbye!','Hello!')]),
  task('talk','Talk to Me',()=>[
    reply('Hello!','Hi!',['Goodbye!']),
    reply('What’s your name?','I’m Ben.',['Fine, thanks!']),
    reply('How are you?','Fine, thanks!',['I’m Ben.']),
    reply('Goodbye!','Bye!',['Hello!'])
  ].map(q=>({...q,exchange:'reply',title:'Listen and reply'}))),
  task('read','My First Chat',makeChat));

const friendNames=['Mia','Tom','Lily','Sam','Lucy','Ben'];
const chatQuestions={name:'What’s your name?',mood:'How are you?'};
function makeChat(rand,progress={}){
  const visit=progress.meetings||0;
  const friend=friendNames[visit%friendNames.length];
  const answers={name:'I’m '+friend+'.',mood:'Fine, thanks!'};
  const first=progress.firstQuestion==='mood'?'mood':'name';
  const second=first==='name'?'mood':'name';
  const ask=(topic,other)=>reply(answers[topic],chatQuestions[topic],[chatQuestions[other]]);
  return [
    reply('Hi!','Hello!',['Goodbye!']),
    ask(first,second),ask(second,first),
    reply('Bye!','Goodbye, '+friend+'!',['Hello!'])
  ].map((q,i)=>({...q,exchange:'chat',friend,visit,answers,first,
    title:['Meet a friend','Ask a question','Ask another question','Time to go!'][i]}));
}
// X is learnt at the end of box. Use that same position for the gap and distractors.
const letterAt=w=>w==='box'?2:0;
const targetLetter=w=>w[letterAt(w)];
const similarLetters={
  a:'ed',b:'dh',c:'eg',d:'ba',e:'ca',f:'bh',g:'ac',h:'bf',
  i:'jl',j:'il',k:'lp',l:'ik',m:'no',n:'mp',o:'qp',p:'qn',q:'op',
  r:'tv',s:'zx',t:'rz',u:'vy',v:'uw',w:'vu',x:'yz',y:'vx',z:'sx'
};
function letterPractice(words,id,name,title){
  return task(id,name,(rand,progress)=>{
    const again=!!progress?.sticker;
    return shuffled(words,rand).slice(0,id==='memory'?4:words.length).map(w=>{
      const q={letterLesson:true,title,spoken:w,type:'choice',answer:w};
      const others=shuffled(words.filter(x=>x!==w),rand);
      if(id==='memory'){
        q.cards=shuffled([w,...others.slice(0,again?5:3)],rand);
        q.options=[w,...others.slice(0,2)];
      }else if(id==='spell'){
        q.gap=letterAt(w);
        q.answer=targetLetter(w);
        q.spell=true;
        q.visual=w;
        q.options=[q.answer,...(again?similarLetters[q.answer]:others.slice(0,2).map(targetLetter))];
      }else{
        q.options=[w,...others.slice(0,again?3:2)];
        if(id==='listen')Object.assign(q,{listen:true,type:'picture',clue:w});
        else q.visual=w;
      }
      return q;
    });
  });
}
for(const [id,title,start,end,page,prize] of [
  ['a','A–H',0,8,6,'cat'],['b','I–Q',8,17,8,'queen'],['c','R–Z',17,26,10,'rabbit']
]){
  const words=abc.slice(start,end);
  unit(0,id,id,'My Letters! '+title,page,prize,words,
    letterPractice(words,'listen','Listen & Find','Listen and choose'),
    letterPractice(words,'words','Find the Word','Find the word'),
    letterPractice(words,'spell','Missing Letter','Find the letter'),
    letterPractice(words,'memory','What’s Missing?','Remember the pictures'));
  units[0].at(-1).letterRange=title;
}
const shch=['sheep','fish','ship','chick','cheese','shell'];
const thph=['thumb','three','photo','dolphin','elephant','phone'];
const thGroups=[['thumb','thin','thanks'],['that','they','the']];
const soundKeys={sh:'ship',ch:'chick',th:'three',ph:'phone',quiet:'three',buzzy:'this'};
function phonicsTask(id,name,words,codes){
  return task(id,name,(rand,progress)=>{
    const spelling=id==='spell',listen=id==='listen';
    return shuffled(words,rand).map(w=>{
      const blend=codes.find(c=>w.includes(c));
      const base={spoken:w,blend};
      if(listen)return {...picture(w,words,rand),...base,letterLesson:true,listen:true,title:'Listen and choose'};
      if(spelling)return {...base,letterLesson:true,spell:true,type:'choice',title:'Find the letters',
        visual:w,gap:w.indexOf(blend),answer:blend,options:progress?.sticker&&codes.includes('ph')?['sh','ch','th','ph']:codes};
      return {...base,soundGame:'basket',type:'choice',title:'Pick a basket',answer:blend,options:codes};
    });
  });
}
for(const [id,title,page,prize,words,codes] of [
  ['d','Sh and Ch',12,'chick',shch,['sh','ch']],
  ['e','Th and Ph',14,'dolphin',thph,['th','ph']]
]){
  const twoTh=task('sounds','Two Sounds of Th',rand=>shuffled(thGroups.flatMap((group,i)=>
    shuffled(group,rand).slice(0,2).map(w=>({type:'choice',title:'Match the first sound',soundGame:'voice',
      spoken:w,blend:'th',answer:i?'buzzy':'quiet',options:['quiet','buzzy']}))),rand));
  unit(0,id,id,title,page,prize,id==='e'?[...words,'the','this']:words,
    phonicsTask('listen','Listen & Find',words,codes),
    phonicsTask(id==='d'?'sounds':'baskets','Sound Baskets',words,codes),
    ...(id==='e'?[twoTh]:[]),phonicsTask('spell','Missing Letters',words,codes));
  units[0].at(-1).phonics=true;
}
// Keep the original public URLs. A replay can change the number of boards.
function twins(rand,progress){
  const size=progress?.fourPairs?4:3;
  const letters=shuffled(alphabet,rand),boards=[];
  for(let j=0;j<letters.length;j+=size){
    const items=letters.slice(j,j+size).map(c=>[c.toUpperCase(),c]);
    boards.push({...pairs(items,'Match the letters'),abcGame:'twins'});
  }
  return boards;
}
function partners(rand){
  const groups=['bdpq','mn','uv','il','gq'];
  return shuffled(groups.flatMap(group=>shuffled([...group],rand).slice(0,2).map(c=>[c,group])),rand)
    .map(([c,group],i)=>{
      const other=shuffled([...group].filter(x=>x!==c),rand);
      const extra=shuffled(alphabet.filter(x=>!group.includes(x)),rand);
      const format=x=>i%2?x.toUpperCase():x;
      return {type:'choice',abcGame:'partner',title:'Find my partner',glyph:i%2?c:c.toUpperCase(),
        answer:format(c),options:[c,...other,...extra].slice(0,3).map(format),spoken:c};
    });
}
function trains(rand,progress){
  return [0,4,8,12,16,20,22].map((start,i)=>{
    const run=alphabet.slice(start,start+4).map(c=>i<4?c.toUpperCase():c);
    const gaps=shuffled([0,1,2,3],rand).slice(0,progress?.sticker?2:1).sort((a,b)=>a-b);
    const choices=gaps.map(j=>run[j]);
    const distractors=alphabet.slice(Math.max(0,start-3),start+7).filter(c=>!run.includes(i<4?c.toUpperCase():c));
    return {type:'choice',abcGame:'train',title:'Fix the train',run,gaps,answer:choices[0],
      options:[...choices,...shuffled(distractors,rand).slice(0,3-choices.length).map(c=>i<4?c.toUpperCase():c)]};
  });
}
function abcPages(rand){
  return abc.map((w,i)=>{
    // For X the target is the last letter. No distractor may contain the requested letter.
    const c=alphabet[i],pool=abc.filter(x=>!x.includes(c));
    return {type:'picture',abcGame:'book',title:'Find the picture',glyph:c,
      spoken:w,answer:w,options:[w,...shuffled(pool,rand).slice(0,2)]};
  });
}
unit(0,'f','f','Big and Small!',16,'pencil',alphabet,
  task('set1','Letter Twins',twins),task('set2','Find My Partner',partners),
  task('set3','Alphabet Train',trains),task('spell','My ABC Book',abcPages));
const school=['pen','pencil','book','workbook'];
// The first two portraits belong to Lucy's family, the next two to Tom's.
const relatives=[
  ['Lucy','Ben','brother'],['Lucy','Mia','sister'],['Tom','Sam','brother'],['Tom','Lily','sister'],
  ['Ben','Lucy','sister'],['Mia','Ben','brother']
];
function familyRound(index,mode){
  const [speaker,child,role]=relatives[index],male=role==='brother';
  const pronoun=male?'his':'her',subject=male?'His':'Her';
  const intro='This is my '+role+'.',ask='What’s '+pronoun+' name?',reply=subject+' name is '+child+'.';
  const common={type:'choice',familyMode:mode,index,speaker,child,role,intro,ask,reply,pronoun,subject};
  if(mode==='meet')return {...common,title:'Who is it?',options:[['Ben','Mia'],['Sam','Lily'],['Lucy','Mia'],['Ben','Sam']][index<4?Math.floor(index/2):index-2],answer:child};
  if(mode==='ask')return {...common,title:'Ask '+speaker,options:['his','her'],answer:pronoun};
  return {...common,title:'Answer Jo',options:['His','Her'],answer:subject};
}
function albumPage(i,r,again){
  const q=familyRound(i,'album');
  const split=i>=2||again;
  const lines=split?[['This','is','my',q.role+'.'],[q.subject,'name','is',q.child+'.']]:
    [['This is','my '+q.role+'.'],[q.subject+' name','is '+q.child+'.']];
  const other=q.role==='brother'?'sister':'brother';
  const spare=[(split?'':'my ')+other+'.',(q.subject==='His'?'Her':'His')+(split?'':' name')];
  const banks=lines.map((line,j)=>shuffled([...line,spare[j]],r));
  return {...q,familyMode:'album',title:'Build the caption',lines,banks,options:banks[0],answer:lines[0][0]};
}
unit(1,'hello-a','1a','Hello!',18,'brother',['brother','sister','hello','name'],
  task('listen','Meet My Family',r=>[...shuffled([0,1],r),...shuffled([2,3],r),4,5].map(i=>familyRound(i,'meet'))),
  task('talk','Name Tags',r=>[...shuffled([0,1,2],r).map(i=>familyRound(i,'ask')),
    ...shuffled([3,0,1],r).map(i=>familyRound(i,'answer'))]),
  task('read','My Family Album',(r,p)=>[0,1,2,3].map(i=>albumPage(i,r,p?.sticker))));
const commands=['Stand up!','Sit down!','Open your books!','Close your books!'];
// Low bit: standing. High bit: open book.
function robotAfter(state,action){
  return [state|1,state&2,state|2,state&1][action];
}
function robotSteps(r,again){
  let pose=0;
  const result=[];
  for(const reading of [false,true]){
    // Each block changes both properties twice, restoring its starting pose.
    for(let block=0;block<(again?2:1);block++){
      const axes=shuffled([1,2],r);
      const order=again?[...axes,...shuffled([1,2],r)]:[...axes,...(r(2)?axes:axes.reverse())];
      while(order.length){
        const start=pose;
        const sequence=order.splice(0,again?2:1).map(axis=>{
          const action=(axis===2?2:0)+(pose&axis?1:0);
          pose=robotAfter(pose,action);
          return action;
        });
        result.push({room:'robot',start,sequence,reading});
      }
    }
  }
  return result;
}
function packLists(r,again){
  const pairs=[[0,2],[1,3],[0,1],[2,3],[1,2],[0,3]];
  const triples=shuffled(school.map((_,i)=>school.filter((w,j)=>j!==i)),r);
  return shuffled(pairs,r).map((pair,i)=>({room:'bag',items:again&&i>=2?shuffled(triples[i-2],r):pair.map(j=>school[j]),desk:shuffled(school,r)}));
}
function teacherQuiz(r){
  // Show every object, with three true statements and three different slips.
  const order=shuffled(school,r);
  return shuffled([order.slice(0,3),order.slice(1)].flatMap((group,i)=>group.map(item=>({
    room:'teacher',item,said:i?school[school.indexOf(item)^1]:item,choices:shuffled(choose(item,school,r),r)
  }))),r);
}
unit(1,'hello-b','1b','In Class',20,'robot',school,
  task('listen','Pack My Bag',(r,p)=>packLists(r,p?.sticker)),
  task('memory','Word Detective',r=>[false,true].flatMap(build=>[0,2].map(i=>({
    room:'word',build,short:school[i],long:school[i+1],pieces:shuffled(['cil','work'],r)
  })))),
  task('talk','Class Robot',(r,p)=>robotSteps(r,p?.sticker)),
  task('spell','Teacher’s Mistakes',teacherQuiz));
function familyReviewItems(){
  return family.map((w,i)=>{
    const male=['daddy','grandpa','brother'].includes(w);
    return gap('___ name is '+['May','Ben','Rose','Jim','Tom','Ann'][i]+'.',male?'His':'Her',[male?'Her':'His'],w,'He → his. She → her.','This is my '+w+'.');
  });
}
// Portrait indices 0–5 follow family, 6 is Lucy.
const studioObjects=['flag','pen','pencil','tree','rabbit','vest','book','umbrella','lamp','horse'];
const studioKids=['Lucy','Ben','Mia','Tom','Lily','Sam'];
const badges=[3,1,0,2,4,1];
function studioTask(id,name,studio,build){
  return task(id,name,(r,p)=>build(r,p?.again??!!p?.sticker).map(q=>({...q,studio,again:p?.again??!!p?.sticker})));
}
const kinIds=[0,1,2,3,4,5];
unit(1,'family-a','2a','My Family',22,'family tree',family,
  studioTask('listen','Family Tree','tree',r=>shuffled(kinIds,r).map(w=>({target:[w],choices:shuffled(kinIds,r)}))),
  studioTask('pairs','Close Your Eyes!','swap',(r,again)=>[3,3,4,4,5].map(size=>{
    const before=shuffled(kinIds,r).slice(0,again?Math.min(6,size+2):size);
    const target=shuffled(before,r).slice(0,2);
    return {before,target,after:before.map(w=>target.includes(w)?target[1-target.indexOf(w)]:w),choices:shuffled(before,r)};
  })),
  studioTask('talk','Family Roles','roles',(r,again)=>[
    [4,6,5],[5,4,4],[6,0,0],[4,1,1],[5,2,2],[6,3,3],
    ...(again?[[0,2,0],[0,3,1]]:[[4,5,5],[6,4,4]])
  ].map(([from,to,w])=>({from,to,target:[w],choices:shuffled([w,w^1,(w+2)%6],r)}))),
  studioTask('read','Family Stories','stories',r=>[[0,1],[2,3],[4,5],[2,0],[1,3]].map(pair=>{
    const target=pair.flatMap(w=>[w,w+6]);
    return {pair,target,choices:shuffled(target,r)};
  })));
unit(1,'family-b','2b','Colours & Family',24,'palette',colours,
  studioTask('listen','Colour Studio','paint',(r,again)=>{
    const mix=[0,1,3,2,4,1,0,2,3,4];
    return studioObjects.map((object,i)=>({object,colour:mix[i],reading:i>=5,target:[again?(mix[i]+1+r(4))%5:mix[i]]}));
  }),
  studioTask('talk','Favourite Colours','badge',r=>[0,3].flatMap(start=>{
    const people=shuffled([start,start+1,start+2],r);
    return [{people,target:people.map(i=>badges[i])},...people.slice(0,2).map(kid=>({kid,target:[badges[kid]]}))];
  }).concat({own:true,target:[]})),
  studioTask('family','Family Interview','ask',(r,again)=>[1,4,0].flatMap(kid=>
    [0,1].map(turn=>({kid,turn,target:[Number(kid===1&&turn===0||kid===4&&turn===1)]})))),
  studioTask('read','He’s Got or She’s Got?','report',(r,again)=>
    [[3,0],[4,0],[3,1],[2,0],[0,1],[0,0]].map(([kid,sib],i)=>{
      const who=again&&(i===3||i===4)?0:[1,3,5].includes(kid)?1:2;
      return {kid,sib,who,part:again?Math.floor(i/2):-1,target:!again||i<2?[who]:i<4?[Number(who!==0)]:[who,Number(who!==0)]};
    })));
const homeBank=homeLanguage();
unit(2,'1a','1a','My Things',26,'chair',furniture,
  find(furniture),exercise('What’s This?',...homeBank.slice(0,3),
    gap('It’s ___ bed.','a',['an','am'],'bed'),tiles('What’s this?','It’s|a|tree|house.','tree house','Build a reply')),
  labels(furniture,'Read & Match'),spell(furniture));
unit(2,'1b','1b','Two Rooms',28,'radio',furniture,
  memory(furniture),exercise('Yes or No?',...furniture.map((w,i)=>{
    const yes=i%2===0;
    return reply('Is it a '+(yes?w:furniture[i-1])+'?',yes?'Yes, it is.':'No, it isn’t.',[yes?'No, it isn’t.':'Yes, it is.'],w);
  })),
  practice('got','Who’s Got It?',[...homeBank.slice(4,7),tiles('Our room','We’ve|got|a|table.','table'),
    gap('She ___ got a bed.','has',['have','am'],['sister','bed'])]),
  readTask('Room Detective',...furniture.map((w,i)=>sceneQuiz('I’ve got a '+w+'.',w,[furniture[(i+1)%5],furniture[(i+2)%5]]))));
unit(2,'2a','2a','Where’s Mum?',30,'window',[...places,'house','black','brown'],
  find([...places,'black','brown']),exercise('One or Two?',
    gap('Where ___ Mum and Dad?','are',['is','am'],['mummy','daddy']),
    gap('Where ___ Grandpa?','is',['are','am'],'grandpa'),
    tiles('Where are Mum and Dad?','They’re|in|the|kitchen.','kitchen'),...homeBank.slice(8,10)),
  readTask('House Map',...places.map((w,i)=>sceneQuiz('She’s in the '+w+'.',w,[places[(i+1)%4],places[(i+2)%4]]))),
  spell(places));
unit(2,'2b','2b','Find My Family',32,'plant',places,
  practice('listen','Listen Twice',places.map((w,i)=>({
    ...sceneQuiz('Mum is in the '+w+'. Dad is in the '+places[(i+1)%4]+'.',w,[places[(i+1)%4],places[(i+2)%4]]),
    title:'Where’s Mum?',listen:true
  }))),
  exercise('He or She?',...homeBank.slice(8,13)),
  readTask('Follow the Clues',...places.map((w,i)=>sceneQuiz('Ben is in the '+places[(i+1)%4]+'. Tom is in the '+w+'. Where’s Tom?',w,[places[(i+1)%4],places[(i+2)%4]]))));
unit(2,'3a','3a','In the Bath!',34,'sofa',[...rooms,'bath','door','window'],
  find(['living room','bathroom','bath','door','window']),exercise('Hide and Seek',...homeBank.slice(13)),
  readTask('True or False?',...rooms.map((w,i)=>{
    const yes=i%2===1;
    return test('Mum is in the '+(yes?w:rooms[(i+1)%5])+'.',yes?'True':'False',[yes?'False':'True'],'Look and read',['mummy',w]);
  })),spell(['bathroom','bath','living room','door','window']));
unit(2,'3b','3b','I Spy!',36,'lamp',['red','bed','egg','green','queen','sheep'],
  practice('listen','I Spy!',furniture.map((w,i)=>({...sceneQuiz('I can see a '+w+'.',w,[furniture[(i+1)%5],furniture[(i+2)%5]]),listen:true,title:'Listen and find'}))),
  exercise('Furnish My House',...rooms.map((w,i)=>tiles('Where’s the '+furniture[i%4]+'?','It’s|in|the|'+w+'.',[furniture[i%4],w]))),
  sounds('Red or Green?',['red','bed','egg','pen'],['green','queen','sheep','tree'],'Match the vowel sound'));
const birthday=birthdayLanguage();
unit(3,'4a','4a','My Birthday!',44,'balloons',[...countWords,'happy','sad','party','candle'],
  find(countWords.slice(0,6),'One to Six',6),{...find(countWords.slice(6),'Seven to Twelve',6),id:'listen-2'},
  exercise('Birthday Chat',...birthday.slice(0,4),tiles('How old are you?','I’m|twelve.','twelve')),
  labels(countWords,'Read the Numbers'));
unit(3,'4b','4b','Party Faces',46,'present',['happy','sad','candle','party',...countWords],
  practice('listen','How Old?',countWords.map((w,i)=>({...sceneQuiz('I’m '+w+' today!',w,[countWords[(i+1)%12],countWords[(i+2)%12]]),listen:true,title:'Listen and count'}))),
  exercise('Who or What?',gap('___ happy.','He’s',['They’re','I'],['brother','happy']),
    gap('___ sad.','She’s',['They’re','He’s'],['sister','sad']),
    gap('___ a party!','It’s',['They’re','We’re'],'party'),
    gap('___ candles.','They’re',['It’s','He’s'],['candle','candle'])),
  readTask('Read My Card',...['Sam','Jo','Kim','Tom','Meg'].map((name,i)=>sceneQuiz('My name is '+name+'. I’m '+countWords[i+7]+'. I’m from London.',countWords[i+7],[countWords[i+6],countWords[i+4]]))),
  spell(countWords.slice(6)));
unit(3,'5a','5a','Yummy Chocolate!',48,'apple',snacks,
  find(snacks),spell(snacks),exercise('One or More?',birthday[4],birthday[5],birthday[9],
    gap('One fish, two ___.','fish',['fishs'],'fish'),gap('One banana, two ___.','bananas',['banana'],['banana','banana'])),
  readTask('Read the Menu',...snacks.map((w,i)=>sceneQuiz('I like '+['burgers','chips','apples','bananas','sandwiches','chocolate'][i]+'.',w,[snacks[(i+1)%6],snacks[(i+2)%6]]))));
unit(3,'5b','5b','At the Picnic',50,'sandwich',['egg','biscuit','cheese','cake',...snacks],
  linkUp(['egg','biscuit','cheese','cake','chocolate']),exercise('Food Survey',
    ...birthday.slice(11,14),reply('Do you like cheese?','Yes, I do.',['Yes, I am.','Yes, he does.'],['happy','cheese'])),
  practice('friends','My Friends',[birthday[18],birthday[19],
    gap('She doesn’t ___ apples.','like',['likes','liking'],['sister','apple']),
    tiles('He says no.','He|doesn’t|like|eggs.',['brother','egg'])]),
  readTask('Picnic Clues',...snacks.map((w,i)=>{
    const list=['burgers','chips','apples','bananas','sandwiches','chocolate'];
    return sceneQuiz('I don’t like '+list[(i+1)%6]+'. I like '+list[i]+'.',w,[snacks[(i+1)%6],snacks[(i+2)%6]]);
  })));
unit(3,'6a','6a','My Favourite Food!',52,'juice',menu,
  find(menu,'Menu Maker',6),exercise('Party Café',birthday[8],birthday[17],
    tiles('Pizza, please!','Can|I|have|a|pizza,|please?','pizza','Ask politely'),
    tiles('Ice cream, please!','Can|I|have|an|ice cream,|please?','ice cream','Ask politely')),
  readTask('Read the Order',...menu.map((w,i)=>sceneQuiz('Can I have '+['an ice cream','a pizza','some milk','some orange juice','some chocolate','some cake'][i]+', please?',w,[menu[(i+1)%6],menu[(i+2)%6]]))),
  memory(menu));
unit(3,'6b','6b','The Secret Menu',54,'cake',['chips','cheese','chair','chocolate','cake','candle'],
  exercise('Does She Like It?',birthday[20],birthday[21],
    gap('Does she ___ pizza?','like',['likes','liking'],'pizza'),
    reply('Does she like cake?','Yes, she does.',['Yes, she is.','No, she doesn’t.'],['happy','cake']),
    gap('___ she like eggs?','Does',['Do','Is'],'egg')),
  sounds('Chips or Cake?',['chips','cheese','chair','chocolate'],['cake','candle','cat','kitchen'],'Match the first sound'),
  readTask('Birthday Post',
    tiles('For Sam','Happy|birthday,|Sam!','cake','Make a card'),
    gap('___ Ben','To',['I','My'],'party','To + name','This card is for Ben.'),
    gap('___ Ann','From',['He','It'],'party','From + name','Ann wrote this card.'),
    reply('Happy birthday!','Thank you!',['Yes, I do.','Here you are.'],'cake')));



// Keep the four shared links. These are listening and decoding skills, not another alphabet quiz.
function readingGames(){
  const mix=(id,name,make)=>task(id,name,(rand,progress)=>
    shuffled(make(rand,!!progress?.sticker),rand).map(q=>({type:'choice',...q})));
  return [
    // In both sets the first three pairs share their initial phoneme.
    mix('sound-1','First Sounds',(r,again)=>{
      const rows=again?
        [['flag','phone'],['cat','kangaroo'],['photo','fish'],['sheep','snake'],['cheese','cat'],['tree','thumb']]:
        [['fish','flag'],['shell','ship'],['chick','cheese'],['bed','dog'],['cat','jug'],['mouse','nest']];
      return rows.map((words,i)=>({skill:'first',title:'Same first sound?',words:shuffled(words,r),
        answer:i<3?'Yes':'No',options:['Yes','No']}));
    }),
    mix('sound-9','Odd One Out',(r,again)=>{
      const rows=again?
        [['phone','pin','lamp'],['vest','rabbit','bed'],['ship','lamp','shell'],
         ['jug','flag','chick'],['queen','dolphin','cat'],['egg','dog','nest']]:
        [['cat','ant','dog'],['ship','zip','pin'],['flag','egg','fish'],
         ['pin','queen','ship'],['dog','jug','cat'],['nest','vest','zip']];
      return rows.map(options=>({skill:'last',title:'Odd last sound?',options,answer:options[2]}));
    }),
    mix('sound-10','Clap the Beats',(r,again)=>{
      const rows=again?['ship','thumb','pho·to','rab·bit','um·brel·la','el·e·phant']:
        ['cat','fish','win·dow','dol·phin','kan·ga·roo','el·e·phant'];
      return rows.map(parts=>({skill:'beats',title:'How many claps?',parts,words:[parts.replaceAll('·','')],
        answer:String(parts.split('·').length),options:['1','2','3']}));
    }),
    task('story','Picture Trail',(r,progress)=>{
      const rows=[['cat','dog','mouse'],['ship','sheep','shell'],['flag','fish','phone'],
        ['chick','cheese','tree'],['bed','box','egg']];
      return shuffled(rows,r).map((row,i)=>{
        const words=shuffled(row,r).slice(0,progress?.sticker||i>=3?3:2);
        return {type:'choice',skill:'trail',title:'Tap in order',words,options:row,answer:words[0]};
      });
    })
  ];
}
const reading=[
  null,
  [[2,'Milk or White?','milk pink swim six','white kite five bike'],
   [4,'My or Baby?','my sky fly bye','baby teddy family pretty','Match the last sound'],
   [8,'Three or This?','three teeth thanks think','this brother mother that','Match the th sound']],
  [[3,'Pen or She?','pen egg red bed','she we he me'],
   [5,'Home or Dog?','home nose rose go','dog frog hot got'],
   [6,'Music or Sun?','music pupil student computer','sun bus cup drum']],
  [[7,'Tree or Bed?','tree green eat please','bed red ten egg'],
   [11,'Day or Toy?','day play grey today','toy boy joy enjoy'],
   [12,'Bear or Ball?','bear where chair pear','ball wall small tall']]
];
const storyBanks=[
  null,
  [test('I’m Ben. My sister is Ann.','Ann',['May','Meg'],'Who is my sister?'),
    sceneQuiz('My name is Ben. I’ve got a red pen. What colour is it?','red',['green','yellow']),
    test('This is my brother. His name is Tom.','Tom',['Ben','Sam'],'Who is my brother?'),
    sceneQuiz('This is my sister. She’s got a pencil.','pencil',['book','pen'])],
  [sceneQuiz('Two mice are in a small house.','house',['garden','kitchen']),
    test('I’m Pip. I live in the country. Sam lives in town.','Sam',['Pip'],'Who lives in town?'),
    sceneQuiz('Pip has a garden. Sam has a radio. What has Pip got?','garden',['radio','chair']),
    test('Sam says, “I want to go home!”','Sam',['Pip'],'Who wants to go home?')],
  [sceneQuiz('Pip likes cheese. Sam likes eggs. What does Pip like?','cheese',['egg','sandwich']),
    sceneQuiz('The two mice are in the kitchen.','kitchen',['garden','living room']),
    test('Pip wants to go home. Sam likes it here.','Pip',['Sam'],'Who wants to go home?'),
    test('Pip likes the country. Sam likes the town.','Sam',['Pip'],'Who likes the town?')]
];
const extrasByPage=reading.map((sets,i)=>i===0?readingGames():[
  ...sets.map(([num,name,l,r,title])=>({...sounds(name,l.split(' '),r.split(' '),title||'Match the vowel sound'),id:'sound-'+num})),
  task('story',[null,'A Family Story','Two Mice','A Mouse Picnic'][i],()=>storyBanks[i])
]);
const activityIndex=new Map();
for(const [i,list] of units.entries()){
  for(const u of list){
    u.path=pages[i].id+'/'+u.id;
    for(const t of u.tasks){
      t.path=u.path+'/'+t.id;
      activityIndex.set(t.path,{unit:u,task:t});
    }
  }
  for(const t of extrasByPage[i]){
    t.path=pages[i].id+'/'+t.id;
    activityIndex.set(t.path,{unit:null,task:t});
  }
}
function workbookDeck(t,seed,progress){
  const rand=rng(seed);
  const rows=t.make(rand,progress).map(q=>({...q,label:t.name}));
  if(rows[0]?.room||rows[0]?.studio)return rows;
  const items=prepare(rows,rand);
  // Keep the examples and baskets in the same order on every screen.
  for(const q of items)if(q.soundGame||q.skill==='beats'||q.skill==='first')q.bank=q.options;
  for(const q of items)if(q.skill==='trail'&&q.bank[0]===q.words[0]&&q.bank[1]===q.words[1]){
    q.bank.push(q.bank.shift());
  }
  // Keep the two question buttons in place while the friend card fills in.
  if(items[0]?.exchange==='chat')items[2].bank=items[1].bank;
  return items;
}
const projects=[
  [['Pick a letter',abc],['Pick another word',abc]],
  [['My family',family],['My favourite colour',colours]],
  [['My room',['bedroom','living room','kitchen']],['My things',furniture]],
  [['My favourite food',['pizza','ice cream','chocolate','cake']],['My drink',['milk','orange juice']]]
];
function projectLines(i,[a,b]){
  const caption=w=>w==='box'?'X is in box.':w[0].toUpperCase()+' for '+w+'.';
  return [[caption(a),caption(b)],['This is my '+a+'.','My favourite colour is '+b+'.'],
    ['This is my '+a+'.','I’ve got a '+b+'.'],
    ['My favourite food is '+a+'.','I like '+b+'.']][i];
}


// Mini readers cover the review and reading pages without an extra compulsory level.
const miniReaders=[
  [['Listen for ch and sh','chick, chips, chocolate','shell, she'],
   ['Two sounds of th','thumb, thank you','this, that, the'],
   ['Two ways to write the same sound','phone, photo','family, food']],
  [['School day','Hi! I’m Ruby.','This is my brother, Tom.','He’s got a yellow pencil.','I’ve got a blue pen.']],
  [['Come and play!','Come to my house!','We’ve got a tree house.','It’s in the garden.'],
   ['Listen and compare','bed, red, pen','green, tree, three']],
  [['In the garden','We’ve got apples in our garden.','I like apples. Do you?'],
   ['At the table','In Russia, some families make blini.','I like blini with honey.'],
   ['Listen and compare','chocolate, chick, chips','cake, candle, kitchen']]
];
