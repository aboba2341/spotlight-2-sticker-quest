// Run two consecutive rounds and inspect the viewport used in class.
const {chromium}=require('playwright');
const url=process.argv[2]||require('url').pathToFileURL(require('path').resolve('index.html')).href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
 const p=await browser.newPage({viewport:{width:1024,height:640}});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto(url+'#starter/family-a');
 const report=await p.evaluate(()=>{
   const check=(ok,msg)=>{if(!ok)throw Error(location.hash+' '+msg)};
   const click=s=>{const b=stage.querySelector(s);check(b&&!b.disabled,s);b.click()};
   const action=a=>click('[data-act="'+a+'"]');
   const sizes={};
   function widthCheck(){
     check(document.documentElement.scrollWidth<=innerWidth,'width');
     const controls=document.getElementById('controls');
     if(controls)sizes[taskNow.name]=Math.max(sizes[taskNow.name]||0,Math.ceil(controls.getBoundingClientRect().bottom+scrollY));
   }
   state.muted=true;
   for(const u of units[1].slice(-2))for(const t of u.tasks){
     history.replaceState(null,'','#'+t.path);render();
     for(let pass=0;pass<2;pass++){
       if(pass)action('replay');
       check(question.again===!!pass,'difficulty');
       const start=JSON.stringify(deck);
       let treeLayout;
       const positions=new Map();
       function checkTree(){
         const leaves=[...stage.querySelectorAll('.treeGame .leaf')];
         check(leaves.length===7&&stage.querySelectorAll('.kinCards > *').length===6,'tree slots');
         check(!stage.querySelector('.treeGame .famPhoto'),'scenic portrait');
         stage.querySelectorAll('.kinCards > *').forEach((card,index)=>{
           if(!card.dataset.j)return;
           const j=card.dataset.j;
           if(!positions.has(j))positions.set(j,index);
           check(positions.get(j)===index,'portrait moved');
         });
         const layout=leaves.map(el=>{
           const r=el.getBoundingClientRect();
           return [r.x,r.y+scrollY,r.width,r.height].join(',');
         }).join('|');
         treeLayout??=layout;
         check(treeLayout===layout,'tree moved');
       }
       let k=0;
       while(question&&k++<16){
        const q=question;
        widthCheck();
        if(q.studio){
          const press=(a,i)=>click('[data-act=stQ'+a+']'+(i==null?'':'[data-j="'+i+'"]'));
          if(round.work.demo)press('Start');
          if(q.studio==='tree')checkTree();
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
          widthCheck();if(!won)press('Check');
          if(q.studio==='tree')checkTree();
          check(won,'studio round');widthCheck();action('next');continue;
        }
       }
       check(round.sticker&&k===deck.length,'stamp');
       check(JSON.stringify(deck)===start,'changed gallery');
     }
   }
   return sizes;
 });
 for(const [task,bottom] of Object.entries(report))if(bottom>640)throw Error(task+' controls '+bottom);
 const open=async path=>{
   await p.evaluate(path=>{history.replaceState(null,'','#starter/family-'+path);render()},path);
 };
 const tap=async(a,i)=>p.click('[data-act="stQ'+a+'"]'+(i==null?'':'[data-j="'+i+'"]'));
 const assert=require('node:assert/strict');
 await p.evaluate(()=>{
   state={'starter/family-a/listen':{seed:123,step:3,sticker:true},'starter/family-a/pairs':{seed:456,step:2}};
   save();
 });
 await p.reload();
 await p.waitForFunction(()=>state['starter/family-a/listen']?.studioVersion);
 assert.deepEqual(await p.evaluate(()=>[state['starter/family-a/listen'].step,state['starter/family-a/pairs'].step]),[6,0]);
 await open('a/listen');
 await tap('Leaf',0);
 await p.waitForFunction(()=>player?.readyState>=2);
 assert(await p.evaluate(()=>player.src===new URL(asset('assets/studio/Lucy-0.mp3'),location.href).href));
 await open('a/read');
 const [a,b,c,d]=await p.evaluate(()=>question.target);
 for(const i of [a,c,b,d])await tap('Pick',i);
 await tap('Check');
 assert.deepEqual(await p.evaluate(()=>round.work.fixed),[0,3]);
 await p.reload();
 await p.waitForSelector('.story');
 assert.deepEqual(await p.evaluate(()=>round.work.fixed),[0,3]);
 await tap('Pick',b);await tap('Pick',c);await tap('Check');
 assert(await p.evaluate(()=>won));
 await open('a/pairs');await tap('Ready');
 await p.waitForSelector('.curtain');
 await open('b/listen');await tap('Start');await tap('Listen');
 await p.waitForFunction(()=>player?.readyState>=2);
 assert(await p.evaluate(()=>player.src===new URL(asset('assets/studio/Brush-0.mp3'),location.href).href));
 await p.click('[data-act=sound]');
 assert(await p.evaluate(()=>!player&&stage.innerText.includes('A red flag.')));
 await tap('Pick',1);await tap('Check');
 assert(!await p.evaluate(()=>won));
 await tap('Pick',0);await tap('Check');
 assert(await p.evaluate(()=>won));
 await open('b/talk');
 const target=await p.evaluate(()=>question.target);
 for(const i of [target[0],(target[1]+1)%5,target[2]])await tap('Pick',i);
 await tap('Check');assert.deepEqual(await p.evaluate(()=>round.work.fixed),[0,2]);
 await tap('Pick',target[1]);await tap('Check');assert(await p.evaluate(()=>won));
 await open('b/family');await p.click('[data-act=sound]');await tap('Listen');
 await p.waitForFunction(()=>player?.readyState>=2);
 assert(await p.evaluate(()=>player.src===new URL(asset('assets/studio/Jo-0.mp3'),location.href).href));
 console.log('Migration, reload, partial answers, speech and mute OK');
 console.log(report,errors);
 if(errors.length)throw Error(errors[0]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
