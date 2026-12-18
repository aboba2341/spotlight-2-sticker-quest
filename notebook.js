'use strict';
const albumNames=['My ABC','Family Album','My Room','My Party'];
const complete=u=>u.tasks.every(t=>state[t.path]?.sticker);
const stamps=u=>u.tasks.filter(t=>state[t.path]?.sticker).length;
const goldEarned=i=>units[i].every(complete)&&finished(i,'review');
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
  if(i===2)return roomSticker(roomItems.indexOf(u.prize));
  return pictureArt(u.prize==='juice'?'orange juice':u.prize);
}
function home(){
  const recent=[...activityIndex.keys()].find(path=>{
    const r=state[path];
    return r&&r.step<activityIndex.get(path).task.make(rng(1)).length;
  });
  const active=state.resume||recent;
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
    '<div class="albums">'+pages.map((p,i)=>nav(albumPath(i),scene(i)+'<strong>'+albumNames[i]+'</strong>'+stars(i)+icon('more'),'album page'+i)).join('')+'</div>'+
    '<div class="footnote"><h2>Practice stickers</h2></div><div class="actions">'+pages.map((p,i)=>'<div class="marks practice page'+i+'">'+modes.map(m=>nav(key(i,m),sticker(i,m),'')).join('')+p.name+'</div>').join('')+'</div>';
}
function collection(){
  const p=pages[n],list=units[n];
  return '<div class="row">'+back(currentPage(n).path,p.name)+nav('album','All stickers','flat')+'</div>'+
    '<div class="heading small"><h1>'+albumNames[n]+'</h1><p>'+collected(n)+' / '+list.length+' stickers · Tap a sticker to play.</p></div>'+
    '<div class="collection paper decor'+n+'"><span class="tape"></span><div class="background"></div>'+
    list.map((u,j)=>btn('nav',prizeArt(n,u)+'<b>'+u.tab+(complete(u)?' ✓':'')+'</b>',
      'collect slot'+j+(complete(u)?' got':''),'data-path="'+u.path+'" aria-label="'+u.name+', '+u.prize+(complete(u)?', collected':'')+'"')).join('')+'</div>'+
    '<div class="medal">'+(goldEarned(n)?star+'Gold sticker earned!':'For gold, finish all lessons and Now I Know!')+'</div>'+
    '<div class="actions">'+nav(key(n,'review'),'Now I Know!'+icon('go'),'primary')+nav(key(n,'portfolio'),'Portfolio','flat')+'</div>';
}
function taskLink(t,index){
  const r=state[t.path],done=r?.sticker,progress=r?.step||0;
  const length=t.make(rng(1)).length;
  const label=progress===length?'Complete · Play again':(progress?'Continue · '+progress+' / '+length:length+(t.id==='pairs'?' boards':' steps'));
  return nav(t.path,'<span class="stamp '+(done?'inked':'')+'">'+(done?'✓':index)+'</span><span>'+t.name+'<small>'+label+'</small></span>'+icon('more'),'path');
}
function modulePage(){
  const p=pages[n],u=unitNow,list=units[n];
  return '<div class="row">'+back('','All pages')+nav(albumPath(n),icon('book')+albumNames[n],'flat')+'</div>'+
    '<section class="workbook"><div class="booktop"><h1>'+p.name+'</h1>'+nav(p.id+'/book',icon('book')+'Picture Book','flat')+'</div>'+
    '<nav aria-label="Lessons" class="tabs">'+list.map(x=>btn('nav',x.tab+(complete(x)?'<sup>✓</sup>':''),'',
      'data-path="'+x.path+'" aria-label="'+x.tab+' '+x.name+'" '+(x===u?'aria-current="page"':''))).join('')+'</nav>'+
    '<div class="module paper"><div class="reward"><div class="postcard"><span class="tape"></span>'+
    '<div class="badgeArt">'+prizeArt(n,u)+'</div><strong>'+(complete(u)?'My '+u.prize:'Get '+prizeName(u))+'!</strong><p>'+stamps(u)+' / '+u.tasks.length+' stamps</p></div>'+
    nav(u.path+'/book',icon('sound')+'Lesson words','flat')+'</div>'+
    '<div class="choices"><span class="tag">'+caption(n,u)+' · pp. '+u.page+'–'+(u.page+1)+'</span><h2>'+u.name+'</h2>'+
    u.tasks.map((t,j)=>taskLink(t,j+1)).join('')+'</div></div>'+
    '<div class="extras">'+nav(p.id+'/reading','Sounds & Reading','flat')+nav(p.id+'/portfolio','Portfolio','flat')+
    nav(p.id+'/review',(goldEarned(n)?star:'')+'Now I Know!','flat')+'</div>'+
    '<details class="reader practice-menu"><summary>More practice</summary>'+modes.map(m=>nav(key(n,m),sticker(n,m)+taskName(n,m)+icon('more'),'path')).join('')+'</details></section>';
}
function readingPage(){
  return '<div class="row">'+back(currentPage(n).path,pages[n].name)+'</div><div class="heading small"><h1>Sounds & Reading</h1></div>'+
    '<section class="paper shelf">'+extrasByPage[n].slice(0,4).map((t,j)=>taskLink(t,j+1)).join('')+'</section>'+bonus();
}
function dictionary(){
  const start=(unitNow||currentPage(n)).tasks[0];
  const sections=unitNow?[[unitNow.name,...unitNow.words]]:units[n].map(u=>[u.tab+' · '+u.name,...u.words]);
  return '<div class="row">'+back((unitNow||currentPage(n)).path,pages[n].name)+nav(start.path,'Play'+icon('play'),'primary')+
    '</div><div class="heading small"><h1>Picture Book</h1><p>Tap and say it!</p><div role="status" id="notice"></div></div>'+
    sections.map(([title,...list],j)=>'<section class="dict"><h2>'+title+'</h2><div class="words">'+
      list.map(w=>btn('read',pictureArt(w)+'<span>'+w+'</span>','word','data-word="'+w+'"')).join('')+'</div>'+
      (unitNow?'':nav(units[n][j].path,'Lesson '+units[n][j].tab+icon('go'),'flat'))+'</section>').join('')+
    (unitNow?'':bonus())+'<div class="footnote">'+nav(start.path,start.name+icon('go'),'primary')+'</div>';
}
function portfolio(){
  const defs=projects[n],saved=state[key(n,'project')]||[];
  const picks=defs.map(([,list],j)=>list.includes(saved[j])?saved[j]:null);
  const built=picks.every(Boolean);
  return '<div class="row">'+back(currentPage(n).path,pages[n].name)+'</div><div class="heading small"><h1>My Portfolio</h1><p>Pick two pictures. Read your page!</p></div>'+
    '<div class="paper project">'+(built?'<div class="visual">'+pictureArt(picks)+'</div>'+projectLines(n,picks).map(line=>
      btn('read',icon('sound')+line,'line','data-word="'+line+'"')).join(''):'<p>Choose a picture from each set.</p>')+
    '<div id="notice" role="status"></div></div>'+
    defs.map(([title,list],j)=>'<section class="dict"><h2>'+title+'</h2><div class="words">'+list.map((w,index)=>
      btn('project',pictureArt(w)+w,'word','aria-pressed="'+(picks[j]===w)+'" data-pos="'+j+'" data-j="'+index+'"')).join('')+'</div></section>').join('');
}
function returnPath(){
  if(unitNow)return unitNow.path;
  if(taskNow&&taskNow.id!=='review')return key(n,'reading');
  return pages[n].id;
}
function workbookPrize(){
  const u=unitNow,done=u&&complete(u);
  const chat=deck[0].exchange==='chat';
  const next=u?.tasks.find(t=>!state[t.path]?.sticker);
  const gold=taskNow.id==='review'&&goldEarned(n);
  const prize=done?prizeArt(n,u):gold?star:'✓';
  return '<div class="row">'+back(returnPath(),pages[n].name)+'</div><section class="paper prize">'+
    '<div class="gift">'+prize+'</div><h1>'+(done?'Your '+u.prize+'!':gold?'Gold sticker!':'Well done!')+'</h1>'+
    '<p>'+taskNow.name+' · '+deck.length+' / '+deck.length+'</p>'+
    (u?'<p>'+stamps(u)+' / '+u.tasks.length+' stamps</p>':'')+
    (chat?friendAlbum():'')+
    '<div class="actions">'+btn('replay',icon('reset')+(chat&&round.meetings?'Meet another friend':'Play again'),'flat')+
    (next?nav(next.path,next.name+icon('go'),'primary'):
      done||gold?nav(albumPath(n),albumNames[n]+icon('go'),'primary'):nav(returnPath(),'Keep going'+icon('go'),'primary'))+'</div>'+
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
      '<div class="lessonLinks"><strong>More</strong><div>'+link(p.id+'/portfolio','Portfolio')+
        extrasByPage[i].map(t=>link(t.path,t.name)).join('')+'</div></div></section>').join('')+'</div>';
}
