"""Exercise both Swamp Run routes in the offline PC build."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

build=Path(__file__).resolve().parents[2]/'town-dist'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(offline=True,viewport={'width':1152,'height':720})
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.add_init_script("""if(location.search.includes('mission=run')){
      let next,stamp
      window.requestAnimationFrame=f=>next=f
      window.tick=(n=1)=>{
        stamp??=performance.now()
        while(n--){stamp+=60;window.draw=n===0;next(stamp)}
      }
      for(const name of ['drawElements','drawArrays']){
        const fn=WebGL2RenderingContext.prototype[name]
        WebGL2RenderingContext.prototype[name]=function(...args){if(window.draw)return fn.apply(this,args)}
      }
    }""")
    page.route('**/*',lambda r:r.fulfill(body=(build/'Town.html').read_bytes(),content_type='text/html'))
    page.goto('http://localhost:3456/Town.html')
    page.click('#runLink')
    page.wait_for_function('!!window.runStudy',polling=100)
    def tick(n=1):
        page.evaluate('tick('+str(n)+')')
        assert not errors,errors
        return page.evaluate('runStudy.getState()')
    def hold(key,n):
        page.keyboard.down(key)
        state=tick(n)
        page.keyboard.up(key)
        return state
    press=page.keyboard.press
    tick()
    page.screenshot(path=build/'pickup.jpg')
    def reload_run():
        page.reload()
        page.wait_for_function('!!window.runStudy',polling=100)
        return tick()
    press('g')
    assert tick(30)['reportIn']>0
    press('j')
    paused=tick(120)
    assert paused['reportIn']>0 and page.is_visible('#dossier')
    press('j')
    tick()
    press('t')
    assert tick()['reportIn']==0
    hold('a',38)
    hold('w',11)
    assert 'Deposit' in page.inner_text('#prompt')
    page.screenshot(path=build/'locker.jpg')
    press('g')
    assert tick(20)['ledger']['station']==1
    assert reload_run()['ledger']['station']==1
    press('g')
    tick(30)
    hold('d',80)
    assert 'Patrol ahead' in page.inner_text('#prompt')
    s=hold('d',20)
    assert s['bag']['location']=='seized' and s['ledger']['station']==1,s
    press('r')
    tick()
    for route in ('a','d'):
        press('g')
        tick(30)
        page.screenshot(path=build/'carrying.jpg')
        press('b')
        assert tick(13)['bag']['location']=='ground'
        press('g')
        assert tick(17)['bag']['location']=='carried'
        hold('w',17)
        hold('d',12)
        press('g')
        s=tick(25)
        assert s['bag']['location']=='trunk',s
        assert reload_run()['ledger']['trunk']
        if route=='a':
            s=hold('d',90)
            assert s['result'] and s['ledger']['trunk'],s
            press('r')
            tick()
        press('v')
        assert tick()['driving']
        press(route)
        assert tick(52)['route']==('Main Street' if route=='a' else 'Swamp road')
        hold('w',55)
        page.screenshot(path=build/('search.jpg' if route=='a' else 'detour.jpg'))
        s=hold('w',100)
        assert s['result'] and s['bag']['cash']==(0 if route=='a' else 250),s
        if route=='d':
            assert s['ledger']['house']==1
            page.screenshot(path=build/'safe-house.jpg')
        press('r')
        tick()
    s=reload_run()
    p=s['ledger'].pop('pressure')
    assert p['reports']==3 and p['seizures']==2 and p['photos']==1,p
    press('j')
    tick()
    page.screenshot(path=build/'case-file.jpg')
    press('Escape')
    tick()
    assert s['ledger']==dict(station=1,house=1,trunk=False,losses=2,stops=3),s
    hold('a',38)
    hold('w',11)
    press('f')
    assert tick()['ledger']['pressure']['photos']==0
    press('e')
    tick()
    s=reload_run()
    assert s['ledger']['pressure']['photos']==0
    assert s['ledger']['trunk'] and s['ledger']['station']==0 and s['ledger']['house']==1
    browser.close()
    print('Swamp Run passed')
