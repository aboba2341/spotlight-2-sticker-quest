'use strict';
const complete=u=>(u.path==='warmup/e'&&state.earnedDolphin===true)||u.tasks.every(t=>state[t.path]?.sticker);
const stamps=u=>u.tasks.filter(t=>state[t.path]?.sticker).length;
const prizeName=u=>['grandpa','grandma','brother','sister'].includes(u.prize)?'a '+u.prize+' sticker':
  u.prize==='balloons'?'balloons':u.prize==='juice'?'some juice':(u.prize==='apple'?'an ':'a ')+u.prize;
const unitCount=units.flat().length;
const collected=i=>units[i].filter(complete).length;
const total=()=>units.flat().filter(complete).length;
const stars=i=>'<span class="score">'+collected(i)+' / '+units[i].length+(goldEarned(i)?star:'')+'</span>';
const caption=(i,u)=>pages[i].tag+' · '+u.tab;
const currentPage=i=>units[i].find(u=>u.id===state['tab-'+i])||units[i][0];
const albumPath=i=>key(i,'stickers');
function prizeArt(i,u){
  return pictureArt(u.prize);
}
function home(){
  const recent=[...activityIndex.keys()].find(path=>{
    const r=state[path];
    return r&&r.step<activityIndex.get(path).task.make(rng(1),r).length;
  });
  const active=activityIndex.has(state.resume)?state.resume:recent;
  const item=activityIndex.get(active);
  const resume=item?
    nav(active,'Continue · '+(item.unit?item.unit.tab+' · ':'')+item.task.name+icon('go'),'primary'):'';
  return '<div class="heading"><span class="eyebrow">MY STICKER BOOK</span><h1>Pick a page!</h1></div>'+
    '<div class="pages">'+pages.map((p,i)=>nav(p.id,'<span class="tape"></span>'+scene(i)+'<span class="tag">'+p.tag+'</span>'+
    '<strong>'+p.name+'</strong><span class="marks">'+stars(i)+' stickers<i class="arrow">'+icon('go')+'</i></span>','cover page'+i)).join('')+'</div>'+
    '<div class="actions home-actions">'+resume+nav('album',icon('book')+'My stickers'+icon('more'),'flat')+'</div>';
}
function album(){
  return '<div class="row">'+back('','All pages')+'</div><div class="heading small"><h1>My stickers</h1><p>'+
    (total()===unitCount?'You did it! All '+unitCount+' stickers are yours.':'Finish a lesson to get a sticker.')+'</p></div>'+
    '<div class="albums">'+pages.map((p,i)=>{
      const strip=units[i].map(u=>complete(u)?prizeArt(i,u):'<i></i>').join('');
      return nav(albumPath(i),scene(i)+'<strong>'+p.name+'</strong>'+stars(i)+icon('more')+
        '<span class="lesson-strip" aria-hidden="true">'+strip+'</span>','album page'+i);
    }).join('')+'</div>';
}
function collection(){
  const p=pages[n],list=units[n];
  return '<div class="row">'+back(currentPage(n).path,p.name)+nav('album','All stickers','flat')+'</div>'+
    '<div class="heading small"><h1>'+p.name+'</h1><p>'+collected(n)+' / '+list.length+' stickers · Tap a sticker to play.</p></div>'+
    '<div class="collection paper decor'+n+'"><span class="tape"></span><div class="background"></div>'+
    list.map((u,j)=>btn('nav',prizeArt(n,u)+'<b>'+u.tab+(complete(u)?' ✓':'')+'</b>',
      'collect slot'+j+(complete(u)?' got':''),'data-path="'+u.path+'" aria-label="'+u.name+', '+u.prize+(complete(u)?', collected':'')+'"')).join('')+'</div>'+
    '<div class="medal">'+(goldEarned(n)?star+'Gold sticker earned!':'For gold, finish all lessons and Now I Know!')+'</div>'+
    '<div class="actions">'+reviewLink(n,false)+'</div>';
}
function taskLink(t,index,tip=''){
  const r=state[t.path],done=r?.sticker,progress=r?.step||0;
  const length=t.make(rng(1),r).length;
  const label=progress===length?'Complete · Play again':(progress?'Continue · '+progress+' / '+length:length+(t.id==='pairs'||t.path==='warmup/f/set1'?' boards':' steps'));
  return nav(t.path,'<span class="stamp '+(done?'inked':'')+'">'+(done?'✓':index)+'</span><span>'+t.name+'<small>'+(tip?tip+' · ':'')+label+'</small></span>'+icon('more'),'path');
}
function modulePage(){
  const p=pages[n],u=unitNow,list=units[n];
  return '<div class="row">'+back('','All pages')+nav(albumPath(n),icon('book')+'My stickers','flat')+'</div>'+
    '<section class="workbook"><div class="booktop"><h1>'+p.name+'</h1>'+nav(p.id+'/book',icon('book')+'Picture Book','flat')+'</div>'+
    '<nav aria-label="Lessons" class="tabs">'+list.map(x=>btn('nav',x.tab+(complete(x)?'<sup>✓</sup>':''),'',
      'data-path="'+x.path+'" aria-label="'+x.tab+' '+x.name+'" '+(x===u?'aria-current="page"':''))).join('')+'</nav>'+
    '<div class="module paper"><div class="reward"><div class="postcard"><span class="tape"></span>'+
    '<div class="badgeArt">'+prizeArt(n,u)+'</div><strong>'+(complete(u)?'My '+u.prize:'Get '+prizeName(u))+'!</strong><p>'+stamps(u)+' / '+u.tasks.length+' stamps</p></div>'+
    nav(u.path+'/book',icon('sound')+'Lesson words','flat')+'</div>'+
    '<div class="choices"><span class="tag">'+caption(n,u)+' · pp. '+u.page+'–'+(u.page+1)+'</span><h2>'+u.name+'</h2>'+
    u.tasks.map((t,j)=>taskLink(t,j+1)).join('')+'</div></div>'+
    '<div class="extras">'+nav(p.id+'/reading','Sounds & Reading','flat')+reviewLink(n)+'</div></section>';
}
function readingPage(){
  const tips=['Same or different?', 'Find the odd last sound', 'Count the syllables', 'Read and tap in order'];
  return '<div class="row">'+back(currentPage(n).path,pages[n].name)+'</div><div class="heading small"><h1>Sounds & Reading</h1></div>'+
    '<section class="paper shelf">'+extrasByPage[n].map((t,j)=>taskLink(t,j+1,n===0?tips[j]:'')).join('')+'</section>'+(n===0?'':bonus());
}
function dictionary(){
  if(unitNow?.path==='starter/hello-b')return classroomBook();
  if(unitNow?.path.startsWith('starter/family-'))return studioBook();
  if(unitNow?.path==='starter/hello-a')return familyWordBook();
  const start=unitNow?.tasks[0];
  const sections=unitNow?[[unitNow.name,...unitNow.words]]:units[n].map(u=>[u.tab+' · '+u.name,...u.words]);
  return '<div class="row">'+back((unitNow||currentPage(n)).path,pages[n].name)+(start?nav(start.path,'Play'+icon('play'),'primary'):'')+
    '</div><div class="heading small"><h1>Picture Book</h1><p>Tap and say it!</p><div role="status" id="notice"></div></div>'+
    sections.map(([title,...list],j)=>'<section class="dict"><h2>'+title+'</h2><div class="words">'+
      list.map(w=>btn('read',pictureArt(w)+'<span>'+w+'</span>','word','data-word="'+w+'"')).join('')+'</div>'+
      (unitNow?'':nav(units[n][j].path,'Lesson '+units[n][j].tab+icon('go'),'flat'))+'</section>').join('')+
    (start?'<div class="footnote">'+nav(start.path,start.name+icon('go'),'primary')+'</div>':
      bonus()+'<div class="actions book-review">'+reviewLink(n)+'</div>');
}
function returnPath(){
  if(examPart)return key(n,'review');
  if(unitNow)return unitNow.path;
  if(taskNow)return key(n,'reading');
  return pages[n].id;
}
function workbookPrize(){
  const u=unitNow,done=u&&complete(u);
  const chat=deck[0].exchange==='chat';
  const next=u?.tasks.find(t=>!state[t.path]?.sticker);
  const prize=done?prizeArt(n,u):'✓';
  return '<div class="row">'+back(returnPath(),deck[0].skill?'Sounds & Reading':pages[n].name)+'</div><section class="paper prize">'+
    '<div class="gift">'+prize+'</div><h1>'+(done?'Your '+u.prize+'!':'Well done!')+'</h1>'+
    '<p>'+taskNow.name+' · '+deck.length+' / '+deck.length+'</p>'+
    (u?'<p>'+stamps(u)+' / '+u.tasks.length+' stamps</p>':'')+
    (deck[0].studio?studioPrize():'')+(deck[0].familyMode==='album'?familyAlbum():'')+(chat?friendAlbum():'')+(deck[0].abcGame==='book'?finishedBook():'')+
    '<div class="actions">'+btn('replay',icon('reset')+(chat&&round.meetings?'Meet another friend':'Play again'),'flat')+
    (next?nav(next.path,next.name+icon('go'),'primary'):
      done?nav(albumPath(n),'My stickers'+icon('go'),'primary'):nav(returnPath(),'Keep going'+icon('go'),'primary'))+'</div>'+
    (done&&unlocked(n)?'<div class="actions">'+reviewLink(n)+'</div>':'')+
    (done&&units[n].indexOf(u)<units[n].length-1?'<div class="actions">'+nav(units[n][units[n].indexOf(u)+1].path,'Next lesson'+icon('go'),'flat')+'</div>':'')+
    (chat?lastChat():'')+'</section>';
}


function lessonLinks(){
  const link=(path,label)=>'<a href="#'+path+'">'+label+'</a>';
  return '<div class="row">'+back('','All pages')+'</div><div class="heading small"><h1>Lesson links</h1>'+
    '<p>Copy a link to share one activity. Progress stays on each device.</p></div>'+
    '<div class="catalogue">'+pages.map((p,i)=>'<section class="paper page'+i+'"><h2>'+p.name+'</h2>'+
      units[i].map(u=>'<div class="lessonLinks"><strong>'+link(u.path,u.tab+' · '+u.name)+
        '<small>pp. '+u.page+'–'+(u.page+1)+'</small></strong><div>'+
        [link(u.path+'/book','Lesson words'),...u.tasks.map(t=>link(t.path,t.name))].join('')+'</div></div>').join('')+
      '<div class="lessonLinks"><strong>More</strong><div>'+link(p.id+'/review','Now I Know!')+
        extrasByPage[i].map(t=>link(t.path,t.name)).join('')+'</div></div></section>').join('')+'</div>';
}
