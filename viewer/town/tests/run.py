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
        press('v')
        assert tick()['driving']
        press(route)
        hold('w',55)
        page.screenshot(path=build/('search.jpg' if route=='a' else 'detour.jpg'))
        s=hold('w',100)
        assert s['result'] and s['bag']['cash']==(0 if route=='a' else 250),s
        press('r')
        tick()
    browser.close()
    print('Swamp Run passed')
