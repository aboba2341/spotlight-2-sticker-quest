// Run with Node, Playwright and Chrome. No persistent user profile is opened.
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const assert=require('node:assert/strict');
const target=process.argv[2]||path.join(__dirname,'..','index.html');
const url=target.startsWith('http')?target:pathToFileURL(path.resolve(target)).href;

async function checkFamily(p){
  const tap=act=>p.tap('[data-act="'+act+'"]');
  await p.goto(url+'#starter/hello-a/book');
  await p.waitForSelector('.famWords');
  if(await p.evaluate(()=>state.muted))await tap('sound');
  assert.equal(await p.locator('[data-act=famWord]').count(),10);
  await tap('famWord');
  await p.waitForFunction(()=>player?.readyState>=2);
  assert(await p.evaluate(()=>player.src===new URL(asset('assets/family/lucy-0.mp3'),location.href).href));
  await p.goto(url+'#starter/hello-a/listen');
  await tap('famDemo');
  await p.waitForFunction(()=>player?.readyState>=2);
  await tap('famStart');
  assert.equal(await p.locator('.option:disabled').count(),2);
  await tap('famListen');await tap('famListen');
  await p.waitForFunction(()=>player?.readyState>=2);
  await tap('sound');
  assert(await p.evaluate(()=>!player&&!$('famCue').hidden));
  await tap('hint');await tap('hint');
  await p.tap('.option.glow');
  assert(await p.evaluate(()=>won));
  await tap('sound');
  await p.goto(url+'#starter/hello-a/talk');
  await tap('famModel');await tap('famStart');
  await tap('famListen');
  assert.equal(await p.innerText('#badge'),'?');
  await p.tap('.option[data-j="'+await p.evaluate(()=>question.bank.indexOf(question.answer))+'"]');
  assert.equal(await p.innerText('#badge'),await p.evaluate(()=>question.child));
  await p.waitForFunction(()=>player?.src===new URL(asset(familyClip(question.speaker,question.reply)),location.href).href);
  await p.goto(url+'#starter/hello-a/read');
  await p.waitForSelector('#caption');
  for(let i=0;i<2;i++){
    for(let j=0;j<2;j++){await tap('hint');await p.tap('.option.glow')}
    await tap('check');await p.reload();await p.waitForSelector('#caption');
    assert.equal(await p.evaluate(()=>round.line||0),1-i);
    assert.equal(await p.evaluate(()=>round.step),i);
  }
  await p.evaluate(()=>{
    const old=units[1][0].tasks;
    state[old[0].path]={seed:3,step:4,sticker:true};
    state[old[1].path]={seed:2,step:2};
    migrateFamily();
    if(state[old[0].path].step!==6||!state[old[0].path].sticker||state[old[1].path].step)throw Error('family migration');
  });
  console.log('Family audio, mute, name reveal, caption reload and migration OK');
}
async function checkReading(p){
  const tap=act=>p.tap('[data-act="'+act+'"]');
  await p.goto(url+'#warmup/sound-1');
  await p.waitForSelector('.readGame');
  if(await p.evaluate(()=>state.muted))await tap('sound');
  await p.reload();await p.waitForSelector('.readGame');
  assert.equal(await p.locator('.option:disabled').count(),2);
  for(let i=0;i<2;i++){
    await tap('playReading');
    await p.waitForFunction(()=>player?.readyState>=2);
    assert(await p.evaluate(()=>player.src===new URL(asset(readingClip(question.words[0])),location.href).href));
  }
  await p.waitForFunction(()=>player?.src===new URL(asset(readingClip(question.words[1])),location.href).href);
  await tap('sound');
  assert(await p.evaluate(()=>!player&&state.muted));
  assert.equal(await p.locator('.option:disabled').count(),0);
  await tap('hint');
  assert.equal(await p.locator('#notice mark').count(),2);
  await p.evaluate(()=>{
    state['warmup/story']={seed:22,step:3,solved:[1]};
    state['warmup/sound-9']={seed:1,step:6,sticker:true};
    migrateReading();
    if(state['warmup/story'].step||!state['warmup/sound-9'].sticker)throw Error('reading migration');
  });
}
async function checkHi(p){
  const tap=act=>p.tap('[data-act="'+act+'"]');
  const choose=text=>p.locator('.option').getByText(text,{exact:true}).tap();
  const next=()=>tap('next');
  const pictures=async count=>assert.equal(await p.locator('.responses .lineArt:visible').count(),count);
  await p.goto(url+'#warmup/hello/talk');
  await p.waitForSelector('.conversation');
  if(await p.evaluate(()=>state.muted))await tap('sound');
  await p.reload();
  assert.equal(await p.locator('.option:disabled').count(),2);
  assert.equal(await p.locator('.transcript:visible').count(),0);
  for(let i=0;i<2;i++){
    await tap('listenFriend');
    await p.waitForFunction(()=>player?.readyState>=2);
  }
  assert(await p.evaluate(()=>player.src===new URL(asset('assets/hi/lucy-hello.mp3'),location.href).href));
  await choose('Goodbye!');
  assert.equal(await p.innerText('#notice'),'Try again!');
  await choose('Hi!');
  assert.equal(await p.innerText('#friendLine'),'Hello!');
  await next();
  await tap('hint');
  assert.equal(await p.innerText('.transcript mark'),'name');
  await choose('I’m Ben.');
  await next();
  await tap('sound');
  assert.equal(await p.innerText('.transcript'),'How are you?');
  await choose('Fine, thanks!');
  assert(await p.evaluate(()=>!player&&state.muted));
  await tap('sound');
  await p.goto(url+'#warmup/hello/read');
  await p.waitForSelector('.friendCard');
  assert.equal(await p.locator('.conversation .primary').count(),0);
  await pictures(2);
  await choose('Hello!');
  await p.waitForFunction(()=>document.querySelector('#friendLine .speaking')&&player?.readyState>=2);
  assert(await p.evaluate(()=>player.src===new URL(asset('assets/hi/mia-hi.mp3'),location.href).href));
  await p.tap('#mineLine button');
  assert(await p.evaluate(()=>player.src===new URL(asset('assets/hi/jo-hello.mp3'),location.href).href));
  await p.waitForFunction(()=>document.querySelector('#mineLine .speaking')&&player?.readyState>=2);
  await next();
  await pictures(2);
  await choose('How are you?');
  await tap('sound');
  assert(await p.evaluate(()=>!player&&!document.querySelector('.speaking')));
  await p.reload();
  assert.equal(await p.innerText('#nameField b'),'?');
  assert.equal(await p.locator('#moodField img').count(),1);
  await choose('How are you?');
  assert.equal(await p.innerText('#friendLine'),'Fine, thanks!');
  assert(await p.evaluate(()=>round.step===2&&!won));
  await choose('What’s your name?');
  assert.equal(await p.innerText('#nameField b'),'Mia');
  await next();
  await choose('Goodbye, Mia!');
  await next();
  assert(await p.evaluate(()=>round.sticker&&round.meetings===1));
  assert.equal(await p.innerText('.friendAlbum span'),'Mia');
  await p.tap('.lastChat summary');
  assert.deepEqual(await p.locator('.lastChat button').evaluateAll(bs=>bs.map(b=>b.dataset.word)),
    ['Hello!','Hi!','How are you?','Fine, thanks!','What’s your name?','I’m Mia.','Goodbye, Mia!','Bye!']);
  await p.tap('.lastChat button[data-word="I’m Mia."]');
  await p.waitForFunction(()=>player?.readyState>=2);
  assert(await p.evaluate(()=>player.src===new URL(asset('assets/hi/mia-intro.mp3'),location.href).href));
  await tap('sound');
  await tap('replay');
  await pictures(2);
  await choose('Hello!');
  await next();
  await pictures(0);
  await tap('hint');
  await pictures(2);
  await choose('What’s your name?');
  await next();
  await pictures(0);
  await choose('How are you?');
  await next();
  await pictures(2);
  await choose('Goodbye, Tom!');
  await next();
  await tap('replay');
  await p.reload();
  await pictures(0);
  assert(await p.evaluate(()=>round.sticker&&round.meetings===2&&question.friend==='Lily'));
  await tap('hint');
  await pictures(2);
  await tap('sound');
  await tap('hint');
  await p.waitForFunction(()=>player?.readyState>=2);
  await tap('home');
  await p.waitForSelector('.cover');
  assert(await p.evaluate(()=>!player));
  console.log('Hi: dialogue order, replay, mute, refresh, hints and three friends OK');
}

async function checkLetters(p,tab){
  const go=id=>p.goto(url+'#warmup/'+tab+'/'+id);
  const tap=act=>p.tap('[data-act='+act+']');
  const audioReady=()=>p.waitForFunction(()=>player?.readyState>=2&&
    (player.src.startsWith('data:')||player.src.includes('assets/letters/')),null,{timeout:15000});
  await go('book');
  await p.waitForSelector('.dict');
  for(const w of await p.evaluate(()=>unitNow.words)){
    await p.tap('[data-word='+w+']');
    await audioReady();
    assert(await p.evaluate(w=>player.src.endsWith(letterClip(w))||player.src===asset(letterClip(w)),w));
  }
  await go('listen');
  await tap('hear');await audioReady();
  assert.equal(await p.locator('[data-act=reveal]').count(),0);
  await tap('hint');assert.equal(await p.innerText('#notice'),await p.evaluate(()=>question.answer));
  await tap('hint');await p.tap('.glow');await tap('next');
  await p.reload();await p.waitForSelector('.letters');
  assert.equal(await p.evaluate(()=>round.step),1);
  await go('words');
  await p.waitForSelector('.lesson-words');
  assert.equal(await p.locator('.letters [data-act=hear]').count(),0);
  await tap('hint');await audioReady();await tap('hint');
  assert.equal(await p.innerText('.option mark'),await p.evaluate(()=>question.answer[0]));
  await go('spell');await p.waitForSelector('#gap');await tap('hint');
  assert.equal(await p.innerText('#notice'),await p.evaluate(()=>question.spoken));
  await p.tap('.option[data-j="'+await p.evaluate(()=>question.bank.indexOf(question.answer))+'"]');
  assert.equal(await p.textContent('.gapWord'),await p.evaluate(()=>question.spoken));
  await go('memory');await tap('line');await audioReady();await tap('hide');
  await tap('hint');await p.waitForSelector('#lost img');
  await p.waitForFunction(()=>document.querySelector('#lost')?.textContent==='?');
  await p.evaluate(tab=>{
    const lesson=units[0].find(u=>u.id===tab);
    for(const t of lesson.tasks){
      const path=t.path;
      state[path]={sticker:true,step:t.id==='memory'?4:lesson.words.length,seed:17};
      history.replaceState(null,'','#'+path);render();
      stage.querySelector('[data-act=replay]').click();
      if(question.cards)hideLetterCard(question);
      if((question.cards?.length||question.bank.length)!==({memory:6,words:4,listen:4,spell:3})[t.id])throw Error(path);
      if(document.body.scrollWidth>innerWidth)throw Error('overflow '+path);
    }
  },tab);
  console.log(tab,'clips, hints, recall, resume and replays OK');
}

async function checkPhonics(p){
  const tap=act=>p.tap('[data-act='+act+']');
  const audioIs=w=>p.waitForFunction(w=>player?.readyState>=2&&player.src===new URL(asset('assets/phonics/'+w+'.mp3'),location.href).href,w,{timeout:15000});
  for(const path of ['d/sounds','e/baskets','e/sounds']){
    await p.goto(url+'#warmup/'+path);
    await p.waitForSelector('.intro .sample');
    const voice=path==='e/sounds';
    if(voice){await tap('line');await audioIs('touch');}
    for(const sample of await p.locator('.sample').all()){
      const word=await sample.getAttribute('data-word');
      await sample.tap();await audioIs('start-'+word);await audioIs(word);
      if(word==='this')await audioIs('buzz');
    }
    await tap('startSounds');
    const word=await p.evaluate(()=>question.spoken);
    await tap('hearSound');await audioIs(word);
    assert.equal(await p.locator('#soundText:visible').count(),0);
    await tap('hint');
    if(voice){
      await audioIs(word);await audioIs('three');await audioIs(word);await audioIs('this');
      await tap('hint');await tap('sound');assert(await p.evaluate(()=>!player));
      await tap('sound');
    }else{
      assert.equal(await p.locator('#examples .sample:visible').count(),2);
      assert(await p.isVisible('.sortingTarget'));
    }
    await p.reload();await p.waitForSelector('.soundChoice');
    assert.equal(await p.evaluate(()=>question.spoken),word);
    await p.tap('.option[data-j="'+await p.evaluate(()=>question.bank.indexOf(question.answer))+'"]');
    assert.equal(await p.textContent('.repeatWord'),word);
    if(!voice)await p.waitForSelector('.caught');
  }
  console.log('Phonics: models, listening, hints, cancellation and resume OK');
}

async function checkAlphabet(p){
  const go=id=>p.goto(url+'#warmup/f/'+id);
  const hear=w=>p.waitForFunction(w=>player?.readyState>=2&&player.src===new URL(asset('assets/'+(w.length===1?'alphabet':'letters')+'/'+w+'.mp3'),location.href).href,w,{timeout:15000});
  const right=async()=>p.tap('.option[data-j="'+await p.evaluate(()=>question.bank.indexOf(question.answer))+'"]');
  await go('set1');
  await p.tap('.pair[data-side=b][data-j="0"]');
  await p.tap('.pair[data-side=a][data-j="0"]');
  await hear(await p.evaluate(()=>question.right[0]));
  await p.reload();await p.waitForSelector('.pair.correct');
  assert.equal(await p.locator('.twins line').count(),1);
  await go('set3');await p.waitForSelector('.wagon');
  await p.evaluate(()=>{round.sticker=true;round.step=deck.length;render()});
  await p.tap('[data-act=replay]');
  assert.equal(await p.locator('.waiting').count(),1);
  await right();await p.reload();await p.waitForSelector('.activeGap');
  assert.equal(await p.locator('.option:disabled').count(),1);
  await right();
  for(const c of 'abcd')await hear(c);
  await go('spell');await p.waitForSelector('.bookTask');
  await right();await hear('a');await hear('ant');
  await p.evaluate(()=>{round.step=deck.length-1;render()});
  await right();await p.tap('[data-act=next]');await p.tap('.miniABC summary');
  assert.equal(await p.locator('.miniABC button').count(),26);
  await p.tap('[data-words="x box"]');await hear('x');await hear('box');
  console.log('Alphabet: connections, two gaps, replay, audio and 26 pages OK');
}
async function scenario(browser,width,height){
  const p=await browser.newPage({viewport:{width,height},hasTouch:width<1000,reducedMotion:'reduce'});
  const errors=[];
  p.setDefaultTimeout(5000);
  p.on('pageerror',e=>errors.push(String(e)));
  p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url.slice(0,120));});
  if(target.endsWith('.html')&&!target.endsWith('index.html'))await p.context().setOffline(true);
  await p.goto(url,{timeout:45000});
  const tap=sel=>width<1000?p.tap(sel):p.click(sel);
  const nav=dest=>tap('[data-path="'+dest+'"]');
  await p.waitForSelector('.cover');
  if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/home'+width+'.png',fullPage:true});
  await nav('warmup');await nav('warmup/hello/listen');
  await p.waitForSelector('.task');
  assert.deepEqual(await p.locator('.task button').evaluateAll(bs=>bs.map(b=>b.dataset.act)),['hear','pick','pick','hint']);
  for(let i=0;i<2;i++){
    await tap('[data-act=hear]');
    await p.waitForFunction(()=>player?.readyState>=2);
    assert.equal(await p.innerText('#notice'),'');
  }
  await tap('[data-act=hint]');
  assert.equal(await p.innerText('#notice'),await p.evaluate(()=>question.clue));
  await tap('.brand');
  await nav('1');await nav('1/1a/book');await tap('[data-word=chair]');
  await p.waitForFunction(()=>player?.readyState>=2);
  await tap('.back');await nav('1/1a/listen');await tap('[data-act=hear]');
  await p.waitForFunction(()=>player?.readyState>=2);
  await tap('[data-act=hear]');await tap('[data-act=sound]');
  assert(await p.evaluate(()=>state.muted&&!player));
  await tap('[data-act=hint]');
  await tap('.option.glow');await tap('[data-act=next]');
  await p.reload();await p.waitForSelector('.task');
  assert.equal(await p.evaluate(()=>round.step),1);
  await tap('.brand');await nav('1/1a/listen');await tap('.back');await nav('1/1b');await nav('1/1b/memory');await tap('[data-act=hide]');await tap('[data-act=peek]');await tap('.brand');await nav('2');await nav('2/5b');await nav('2/5b/pairs');
  await tap('[data-side=a][data-j="0"]');await tap('[data-side=b][data-j="1"]');
  assert.equal(await p.innerText('#notice'),'Try again!');
  await tap('[data-side=b][data-j="0"]');await tap('[data-side=a][data-j="0"]');
  await p.reload();await p.waitForSelector('.pair.correct');
  const results=await p.evaluate(async()=>{
    const check=(val,msg)=>{if(!val)throw Error(location.hash+' '+msg)};
    const click=sel=>{const el=document.querySelector(sel);check(el&&!el.disabled,sel);el.click()};
    const action=a=>click('[data-act="'+a+'"]');
    const over=[];
    const widthCheck=()=>{if(document.documentElement.scrollWidth>innerWidth+1)over.push(location.hash+' '+document.documentElement.scrollWidth)};
    function open(hash){history.replaceState(null,'','#'+hash);render();widthCheck()}
    let count=0;
    for(const [i,page] of pages.entries()){
      for(const path of ['',page.id,page.id+'/book',page.id+'/portfolio',page.id+'/stickers',page.id+'/reading','album'])open(path);
      for(const u of units[i]){open(u.path);open(u.path+'/book');await Promise.all([...stage.querySelectorAll('img')].map(img=>img.decode()))}
      check(stage.querySelector('.footnote button').dataset.path===units[i].at(-1).tasks[0].path,'lesson dictionary target');
      open(page.id+'/book');
      check(stage.querySelector('.book-review .locked:disabled'),'dictionary test unlocked early');
      check(!stage.querySelector('.row .primary,.footnote'),'dictionary linked to last exercise');
      check(stage.querySelector('.dict:last-of-type [data-path]').dataset.path===units[i].at(-1).path,'lesson link');
      open(page.id+'/portfolio');
      check(!stage.querySelector('.project,.practice-menu'),'old menu');
      state[page.id+'/review']={sticker:true,step:7,seed:123};
      for(const suffix of ['review','review/test','review/test/mistakes','review/grammar','review/vocabulary','review/grammar/mistakes',...modes]){
        open(page.id+'/'+suffix);
        check(!question&&stage.querySelector('.locked:disabled'),'unlocked too early');
      }
    }
    open('links');
    const links=[...stage.querySelectorAll('a')].map(a=>a.hash.slice(1));
    for(const url of activityIndex.keys())check(links.includes(url),'missing link '+url);
    const all=[...activityIndex.keys()];
    for(const page of pages)check(links.includes(page.id+'/review'),'no review link');
    for(const url of all){
      open(url);
      let steps=0;
      while(question&&steps++<45){
        widthCheck();count++;
        const q=question;
        if(q.studio){
          const press=(a,i)=>click('[data-act=stQ'+a+']'+(i==null?'':'[data-j="'+i+'"]'));
          if(round.work.demo)press('Start');
          if(q.studio==='swap'){
            press('Ready');clearTimeout(studioTimer);
            round.work.curtain=false;round.work.ready=true;drawStudio();
          }
          if(!q.own){
            press('Hint');
            if(q.studio==='swap'){clearTimeout(studioTimer);round.work.peek=false;drawStudio()}
          }
          if(q.studio==='report'&&q.again)q.target.forEach((i,j)=>press('Form',j*10+i));
          else if(q.studio==='ask'&&q.again)press('Pick',1-q.turn);
          else (q.own?[3]:q.target).forEach(i=>press('Pick',i));
          if(!won)press('Check');
          check(won,'studio round');widthCheck();action('next');continue;
        }
        if(q.room){
          if(stage.querySelector('[data-act=clsStart]'))action('clsStart');
          const choose=(act,j)=>click('[data-act=cls'+act+'][data-j="'+j+'"]');
          action('clsHint');
          if(q.room==='bag'){
            const pack=w=>choose('Pack',q.desk.indexOf(w));
            pack(q.items[0]);pack(q.desk.find(w=>!q.items.includes(w)));action('clsCheck');
            check(!won&&round.roomProgress.fixed.length===1,'partial score');
            render();pack(q.items[1]);action('clsCheck');
          }else if(q.room==='robot'){
            choose('Move',(q.sequence[0]+1)%4);check(!won,'wrong command');
            choose('Move',q.sequence[0]);
          }else if(q.room==='teacher'){
            choose('Judge',Number(q.item===q.said));check(!won,'bad judgement');
            choose('Judge',Number(q.item!==q.said));
            if(!won){render();choose('Fix',q.choices.indexOf(q.item))}
          }else if(q.build)choose('Piece',q.pieces.indexOf(q.long.replace(q.short,'')));
          else for(let i=0;i<q.short.length;i++)choose('Letter',q.long.indexOf(q.short)+i);
          check(won,'classroom round');widthCheck();action('next');continue;
        }
        if(q.letterLesson&&q.spell&&q.spoken==='box'){
          check(stage.querySelector('.gapWord').textContent==='bo?','box gap');
          action('hint');check(stage.querySelector('#notice mark').textContent==='x','box hint');
        }
        if(q.familyMode&&stage.querySelector('[data-act=famStart]'))action('famStart');
        if(q.soundGame&&stage.querySelector('[data-act=startSounds]'))action('startSounds');
        if(q.cards){action('hide');if(!q.letterLesson){action('peek');action('hide');}}
        action('hint');
        if(q.familyMode==='album'){
          for(const [i,line] of q.lines.entries()){
            const add=w=>click('[data-act=famAdd][data-j="'+q.banks[i].indexOf(w)+'"]');
            add(line[1]);render();check(round.parts[0]===line[1],'lost caption');
            add(line[0]);line.slice(2).forEach(add);action('check');check(!won&&(round.line||0)===i,'accepted wrong caption');
            while(round.parts.length)click('[data-act=famRemove]');
            line.forEach(w=>{action('hint');check(stage.querySelector('.option.glow').textContent===w,'bad hint');add(w)});
            widthCheck();action('check');
          }
        }else if(q.skill==='trail'){
          const pickWord=w=>click('.option[data-j="'+q.bank.indexOf(w)+'"]');
          pickWord(q.words[1]);check(!q.cursor&&!won,'skipped first word');
          for(const w of q.words){
            action('hint');check(stage.querySelector('.option.glow').dataset.j==q.bank.indexOf(w),'trail hint');
            pickWord(w);
          }
        }else if(q.type==='pairs'){
          for(const j of q.order){
            if(solved.includes(j))continue;
            click('[data-side=a][data-j="'+j+'"]');click('[data-side=b][data-j="'+j+'"]');
          }
        }else if(q.type==='tiles'){
          click('.option');render();check(chosen.length===1,'lost tile');click('.placed');
          q.bank.forEach((v,j)=>click('.option[data-j="'+j+'"]'));action('check');
          check(!won,'accepted shuffle');
          for(const w of q.answer.slice(chosen.length)){
            const j=q.bank.findIndex((v,k)=>w===v&&!chosen.includes(k));
            click('.option[data-j="'+j+'"]');
          }
          widthCheck();action('check');
        }else{
          if(q.exchange!=='chat'||round.step!==1){
            click('.option[data-j="'+q.bank.findIndex(w=>w!==q.answer)+'"]');
            check(!won,'wrong answer');
          }
          click('.option[data-j="'+q.bank.indexOf(q.answer)+'"]');
        }
        check(won,'win');widthCheck();action('next');
      }
      if(url==='starter/hello-a/read')check(stage.querySelectorAll('[data-act=famRead]').length===4,'album photos');
      check(!!stage.querySelector('.prize'),'no prize');widthCheck();
    }
    function answer(correct){
      const q=question;
      if(q.type==='tiles'){
        for(const w of correct?q.answer:q.bank){
          const j=q.bank.findIndex((v,k)=>v===w&&!chosen.includes(k));
          click('.option[data-j="'+j+'"]');
        }
        action('check');
      }else if(q.type==='pairs'){
        for(let j=0;j<q.left.length;j++){
          click('[data-side=a][data-j="'+j+'"]');
          click('[data-side=b][data-j="'+(correct?j:(j+1)%3)+'"]');
        }
        if(!practising)action('check');
      }else{
        const j=q.bank.findIndex(w=>(w===q.answer)===correct);
        click('.option[data-j="'+j+'"]');
        if(!practising)action('check');
      }
    }
    for(const [i,page] of pages.entries()){
      open(albumPath(i));check(stage.querySelectorAll('.got').length===units[i].length,'stickers');
      check(!goldEarned(i),'legacy score gave gold');
      const hub=key(i,'review');
      open(page.id+'/book');
      check(stage.querySelector('.book-review [data-path]').dataset.path===hub,'dictionary test target');
      if(i===0){
        for(const old of modes){
          state[examKey(i,old)]={best:8};
          open(hub+'/'+old);check(stage.querySelectorAll('.exam-part').length===1,'old menu');
        }
        check(goldEarned(i),'lost existing gold');
        for(const old of modes)delete state[examKey(i,old)];
      }
      const attempts=i===0?[['test',7],['test',8]]:[['grammar',7],['vocabulary',8],['grammar',8]];
      for(const [part,score] of attempts){
        open(hub);
        const path=examKey(i,part);
        if(state[path])click('[data-act=retake][data-part="'+part+'"]');
        open(path);
        for(let j=0;j<10;j++){
          check(round.step===j&&!won&&!stage.querySelector('[data-act=hint],[data-act=reveal]'),'test controls');
          check(stage.querySelector('[data-act=check]').textContent===(j===9?'Finish':'Next'),'navigation label');
          if(j===3)render();
          answer(j<score);widthCheck();
        }
        open(hub);
        check(state[path].best===score,'wrong mark');
        check(goldEarned(i)===(part!=='vocabulary'&&score===8),'gold threshold');
        open(path+'/mistakes');
        for(let j=score;j<10;j++){
          check(stage.querySelector('.previous'),'missing prior answer');action('hint');answer(true);check(won,'mistake correction');action('next');
        }
        check(scoreOf(state[path])===score,'practice changed score');
      }
    }
    check(total()===23&&pages.every((_,i)=>goldEarned(i)),'collection');
    open('album');
    check(!stage.querySelector('.earned')&&stage.querySelectorAll('.lesson-strip img').length===23,'lesson album');
    check([...stage.querySelectorAll('.album strong')].every((el,i)=>el.textContent===pages[i].name),'album titles');
    open('1/1a/listen');action('replay');check(round.step===0&&total()===23,'replay');
    open('1/stickers');
    return [count,[...new Set(over)]];
  });
  if(process.env.SHOTS)for(const [i,id] of ['1/stickers','starter/stickers','warmup/stickers','2/stickers','1/1a','2/4a','warmup/f','album'].entries()){
    await p.evaluate(id=>{history.replaceState(null,'','#'+id);render()},id);
    await p.screenshot({path:process.env.SHOTS+'/album'+width+'-'+i+'.png',fullPage:true});
  }
  await tap('[data-act=guide]');await tap('#reset');await tap('#no');await tap('#reset');await tap('#yes');
  await p.waitForSelector('.cover');assert.equal(await p.evaluate(()=>total()),0);
  if(width===390){await checkHi(p);for(const tab of ['a','b','c'])await checkLetters(p,tab);await checkPhonics(p);await checkAlphabet(p);await checkReading(p);await checkFamily(p);}
  console.log(width,results,'errors',errors.slice(0,3));
  assert.deepEqual(errors,[]);assert.deepEqual(results[1],[]);
  await p.close();
}
(async()=>{
  const browser=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{channel:'chrome'});
  try{
    for(const [w,h] of [[320,680],[390,844],[768,1024],[1366,920]]){
      if(!process.env.WIDTH||+process.env.WIDTH===w)await scenario(browser,w,h);
    }
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
