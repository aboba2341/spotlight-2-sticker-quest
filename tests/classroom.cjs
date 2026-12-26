const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const target=process.argv[2]||path.resolve(__dirname,'../index.html');
const url=target.startsWith('http')?target:pathToFileURL(path.resolve(target)).href;
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    const p=await browser.newPage({viewport:{width:1024,height:640},reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(String(e)));
    p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
    if(target.endsWith('.html')&&!target.endsWith('index.html'))await p.context().setOffline(true);
    await p.goto(url+'#starter/hello-b/book',{waitUntil:'domcontentloaded',timeout:90000});
    await p.waitForSelector('.classBook');await p.evaluate(()=>document.fonts.ready);
    const act=a=>p.locator('[data-act="'+a+'"]').first().click();
    const audio=()=>p.waitForFunction(()=>player?.readyState>=2);
    await act('clsWord');await audio();
    assert(await p.evaluate(()=>player.src===new URL(asset('assets/classroom/0.mp3'),location.href).href));
    await act('clsDemo');await audio();
    assert.equal(await p.getAttribute('#demoBot .botScene','data-pose'),'1');
    await p.goto(url+'#starter/hello-b/listen');await act('clsStart');await act('clsListen');await audio();
    await act('clsListen');await act('sound');
    assert(await p.evaluate(()=>!player&&state.muted&&!!stage.querySelector('.classText')));
    await act('sound');
    const result=await p.evaluate(()=>{
      const check=(x,msg)=>{if(!x)throw Error(location.hash+' '+msg)};
      let bottom=0,count=0;
      const tap=(act,j)=>{
        const el=stage.querySelector('[data-act="'+act+'"]'+(j===undefined?'':'[data-j="'+j+'"]'));
        check(el&&!el.disabled,act+' '+j);el.click();
      };
      const fits=()=>{
        const end=Math.max(...[...stage.querySelectorAll('.task button')].map(el=>el.getBoundingClientRect().bottom));
        bottom=Math.max(bottom,Math.ceil(end));
        check(end<=632&&!scrollY&&!stage.querySelector('.task')?.scrollLeft,'step '+round.step+' bottom '+end+' scroll '+scrollY);
      };
      for(const t of units[1][1].tasks){
        history.replaceState(null,'','#'+t.path);render();
        for(let pass=0;pass<2;pass++){
          if(pass)tap('replay');
          if(stage.querySelector('[data-act=clsStart]')){fits();tap('clsStart')}
          while(question){
            const q=question;
            fits();tap('clsHint');fits();tap('clsHint');fits();
            if(q.room==='bag'){
              const add=w=>tap('clsPack',q.desk.indexOf(w));
              add(q.items[0]);tap('clsRemove',0);
              q.items.slice(1).forEach(add);add(q.desk.find(w=>!q.items.includes(w)));
              tap('clsCheck');render();check(round.roomProgress.fixed.length===q.items.length-1,'partial score');
              add(q.items[0]);render();tap('clsCheck');
            }else if(q.room==='word'){
              if(q.build)tap('clsPiece',q.pieces.indexOf(q.long.replace(q.short,'')));
              else for(let k=0;k<q.short.length;k++){
                if(k===1){tap('clsLetter',q.long.length-1);render();check(round.roomProgress.at===1,'lost letters')}
                tap('clsLetter',q.long.indexOf(q.short)+k);
              }
            }else if(q.room==='robot'){
              for(const j of q.sequence){
                tap('clsMove',(j+1)%4);check(!won,'wrong move');tap('clsMove',j);
                if(!won){render();fits();check(round.roomProgress.at===1,'sequence')}
              }
              check(+$('liveBot').firstElementChild.dataset.pose===q.sequence.reduce(robotAfter,q.start),'pose');
            }else{
              tap('clsJudge',Number(q.item!==q.said));
              if(q.item!==q.said){check(!won,'accepted No');render();fits();tap('clsFix',q.choices.indexOf(q.item))}
            }
            check(won,'win');fits();count++;tap('next');
          }
        }
      }
      check(complete(units[1][1])&&stage.querySelector('.gift img').src===new URL(asset('assets/painted/robot.webp'),location.href).href,'reward');
      return {count,bottom};
    });
    assert.equal(result.count,48);assert.deepEqual(errors,[]);console.log(result);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
