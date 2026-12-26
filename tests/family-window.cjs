// Run in a fresh profile at the reported Chrome viewport. Optional argument: Pages URL or offline HTML.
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
    let release;
    const hold=new Promise(resolve=>release=resolve);
    const offline=target.endsWith('.html')&&!target.endsWith('index.html');
    if(offline)await p.context().setOffline(true);
    else await p.route('**/painted/jo.webp',async route=>{await hold;await route.continue()});
    await p.goto(url+'#starter/hello-a/talk',{waitUntil:'domcontentloaded',timeout:90000});
    await p.waitForSelector('[data-act=famStart]');
    await p.evaluate(()=>document.fonts.ready);
    const act=a=>p.locator('[data-act="'+a+'"]').click();
    let bottom=0;
    async function fits(){
      const [scroll,end]=await p.evaluate(()=>[scrollY,Math.max(...[...stage.querySelectorAll('button:not([data-act=copy])')].map(b=>b.getBoundingClientRect().bottom))]);
      bottom=Math.max(bottom,Math.ceil(end));
      assert(scroll===0&&end<=632,'controls at '+end+', scroll '+scroll);
    }
    for(const id of ['talk','listen','read']){
      if(id!=='talk')await p.goto(url+'#starter/hello-a/'+id);
      if(id!=='read'){await fits();await act('famStart')}
      for(let i=0;i<(id==='read'?4:6);i++){
        await fits();
        if(id==='read'){
          for(let j=0;j<2;j++){
            while(await p.locator('[data-act=check]').isDisabled()){
              await act('hint');await p.click('#caption .glow');
            }
            await fits();await act('check');await fits();
          }
        }else{
          const options=p.locator('.fam .option');
          assert.equal(await p.locator('.fam .option:disabled').count(),2);
          assert.match(await p.innerText('#notice'),/Listen or Hint/);
          if(id==='talk'&&i===3&&!offline){
            const avatar=p.locator('.famAvatar');
            assert.equal(await avatar.innerText(),'J');
            assert.equal(await avatar.locator('img').isVisible(),false);
            const before=await avatar.boundingBox();
            release();
            await avatar.locator('img.loaded').waitFor();
            assert.deepEqual(await avatar.boundingBox(),before);
          }
          await act('famListen');
          assert.equal(await p.innerText('#notice'),'');
          assert.equal(await p.locator('.fam .option:disabled').count(),0);
          const correct=await p.evaluate(()=>question.bank.indexOf(question.answer));
          if(i%2){await options.nth(1-correct).click();await act('hint');await fits()}
          await options.nth(correct).click();
        }
        await fits();await act('next');
      }
      await p.waitForSelector('.prize');
    }
    assert.deepEqual(errors,[]);
    console.log('1a · all 16 rounds, no scroll, lowest button edge',bottom);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
