"""Browser QA. Run from repository root with Python + Playwright (see README)."""
import argparse
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import os
from pathlib import Path
import threading
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
os.chdir(root.parent)
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args): pass
    def translate_path(self, path):
        target = Path(super().translate_path(path)).resolve()
        return str(target if target.is_relative_to(root) else root/'not-found')

def scenario(page,url,width,shots):
    def tap(selector):
        item=page.locator(selector).first
        if width<=768: item.tap(timeout=3000)
        else: item.click(timeout=3000)
    def grab(name):
        if shots:
            page.evaluate("document.fonts.ready")
            page.screenshot(path=str(shots/f"{name}-{width}.png"),full_page=True,animations='disabled')
    def ok():
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1"),page.url
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('requestfailed',lambda r: errors.append(r.url) if not r.url.endswith('mp3') else None)
    page.on('response', lambda r: errors.append(r.url) if r.status>=400 else None)
    page.goto(url)
    assert not errors,errors
    page.wait_for_selector('.cover')
    grab('menu'); ok()
    tap('[data-act=guide]');tap('#guide form button')
    tap('[data-path="1"]')
    page.wait_for_selector('.module')
    grab('home'); ok()
    tap('[data-path="1/book"]')
    page.wait_for_selector('.word')
    tap('[data-word="table"]')
    page.wait_for_function("player && player.readyState>=2")
    grab('book');ok()
    tap('summary')
    assert page.locator('.line').count() >= 2
    tap('[data-act=sound]')
    tap('[data-act=home]')
    page.wait_for_selector('.cover')
    # The first board is played with actual pointer or touch events.
    tap('[data-path="starter"]')
    tap('.practice-menu summary')
    tap('[data-path="starter/vocabulary"]')
    page.wait_for_selector('.pairs')
    grab('pairs');ok()
    tap('[data-side=a][data-j="0"]')
    tap('[data-side=b][data-j="1"]')
    assert page.locator('#notice').inner_text()=='Try again!'
    tap('[data-act=hint]')
    for j in range(3):
        tap(f'[data-side=b][data-j="{j}"]')
        tap(f'[data-side=a][data-j="{j}"]')
    tap('[data-act=next]')
    page.reload()
    page.wait_for_selector('.task')
    assert page.evaluate("round.step") == 1
    tap('[data-act=home]')
    page.wait_for_selector('.cover')
    # Complete every remaining question through its rendered controls.
    for sec in ['warmup','starter','1','2']:
        tap(f'[data-path="{sec}"]')
        tap(f'[data-path="{sec}/book"]')
        page.wait_for_selector('.word')
        ok()
        page.evaluate("Promise.all(Array.from(document.images).map(i => i.decode()))")
        grab('dictionary-'+sec)
        tap('.back')
        for mode in ['vocabulary','grammar']:
            tap('.practice-menu summary')
            tap(f'[data-path="{sec}/{mode}"]')
            page.wait_for_selector('.task')
            if sec=='2' and mode=='grammar': grab('sentence')
            result=page.evaluate("""() => {
              const check=(v,msg)=>{if(!v)throw Error(msg+' '+location.hash+' step '+round.step)};
              const click=sel=>{const btn=document.querySelector(sel);check(btn&&!btn.disabled,'Button: '+sel);btn.click()};
              const action=a=>click('[data-act="'+a+'"]');
              const inside=()=>check(document.documentElement.scrollWidth<=innerWidth+1,'Width');
              let count=0;
              while(question && count++<60) {
                inside();
                const q=question;
                action('hint');
                if(q.type==='pairs') {
                  for (const i of q.order) {
                    click('[data-side=a][data-j="'+i+'"]');click('[data-side=b][data-j="'+i+'"]');
                  }
                } else if (q.type==='tiles'){
                  click('.option');click('.placed');
                  q.bank.forEach((v,i)=>click('.option[data-j="'+i+'"]'));
                  action('check');
                  check(!won,'Wrong sequence accepted');
                  for(const value of q.answer.slice(chosen.length)){
                    const j=q.bank.findIndex((w,k)=>w===value&&!chosen.includes(k));
                    click('.option[data-j="'+j+'"]');
                  }
                  inside();action('check');
                } else {
                  click('.option[data-j="'+q.bank.findIndex(v=>v!==q.answer)+'"]');
                  check(!won,'Wrong choice accepted');
                  click('.option[data-j="'+q.bank.indexOf(q.answer)+'"]');
                }
                check(won,'No reward');inside();action('next');
              }
              check(!!document.querySelector('.prize'),'No prize');inside();
              return [deck.length,count];
            }""")
            print(width, sec, mode, result,flush=True)
            if sec=='2' and mode=='grammar': grab('prize')
            tap('.back')
            page.wait_for_selector('.module')
        tap('.back')
        page.wait_for_selector('.cover')
    tap('.count')
    page.wait_for_selector('.album')
    assert page.locator('.earned').count()==8
    grab('album')
    tap('[data-path="1/grammar"]')
    tap('[data-act=replay]')
    assert page.evaluate('finished(2,"grammar") && round.step===0')
    tap('[data-act=guide]');tap('#reset');tap('#no');tap('#reset');tap('#yes')
    page.wait_for_selector('.cover')
    assert page.evaluate("total()") == 0
    assert not errors,errors

if __name__=='__main__':
    args=argparse.ArgumentParser()
    args.add_argument('--shots',type=Path)
    args.add_argument('--widths',default='1280,768,390,320')
    args.add_argument('--file',action='store_true')
    args.add_argument('--standalone',type=Path)
    options=args.parse_args()
    if options.shots:options.shots.mkdir(exist_ok=True,parents=True)
    with ThreadingHTTPServer(('127.0.0.1',0),Quiet) as server,sync_playwright() as pw:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        url=(root/'index.html').as_uri() if options.file else f'http://127.0.0.1:{server.server_port}/{root.name}/'
        if options.standalone:url=options.standalone.resolve().as_uri()
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        for width in map(int,options.widths.split(',')):
            page=browser.new_page(viewport={'width':width,'height':{320:568,390:844,768:1024}.get(width,800)},has_touch=width<=768,reduced_motion='reduce')
            scenario(page,url,width,options.shots)
            page.close()
        browser.close()
        server.shutdown()
        print('OK')

