"""Exercise Last Light with the packaged menu, Web Audio and real input handlers."""
from pathlib import Path
from shutil import which
from zipfile import ZipFile
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[3]
with ZipFile(root/'Deputy.zip') as bundle:
    files = {name: bundle.read(name) for name in ('Deputy.html', 'Town.html')}
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(offline=True, viewport={'width':1152, 'height':720})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.route('**/*', lambda r: r.fulfill(body=files[r.request.url.split('?')[0].split('/')[-1]], content_type='text/html'))
    # Drive a fixed clock for the combat screen and omit GPU draws during long runs.
    page.add_init_script("""if(location.search.includes('mission=combat')){
      const queue=[]
      window.requestAnimationFrame=f=>queue.push(f)
      window.tick=(n=1)=>{
        window.stamp??=performance.now()
        while(n--){
          stamp+=62.5
          queue.splice(0).forEach(f=>f(stamp))
        }
      }
      for(const name of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])
        WebGL2RenderingContext.prototype[name]=()=>{}
      const start=AudioBufferSourceNode.prototype.start
      window.layers=0
      AudioBufferSourceNode.prototype.start=function(...args){
        if(!this.loop)layers++
        return start.apply(this,args)
      }
    }""")
    page.goto('http://localhost:3456/Deputy.html#investigator')
    page.click('#kitToggle')
    page.select_option('#sidearm','levee')
    page.select_option('#armor','vest')
    page.click('#kitClose')
    page.click('.topline a[href="#home"]')
    page.click('#combat')
    page.wait_for_selector('body[data-ready=true]')
    page.click('#begin')
    page.evaluate('tick()')
    state = lambda: page.evaluate('combatStudy.getState()')
    assert state()['actor']=='investigator' and state()['gun']=='Levee'
    point = state()['foes'][0]['screen']
    page.mouse.click(point['x'],point['y'])
    page.evaluate('tick()')
    assert state()['hits']==1 and page.evaluate('layers>=2')
    page.keyboard.press('r')
    page.evaluate('tick()')
    assert state()['player']['reload']>0
    page.keyboard.press('Escape')
    page.evaluate('tick(25)')
    assert state()['paused'] and state()['player']['ammo']==7
    page.click('#begin')
    page.evaluate('stamp=performance.now();tick(25)')
    assert state()['player']['ammo']==8
    page.evaluate('tick(450)')
    assert state()['result']=='Officer down' and state()['paused']
    page.click('#begin')
    page.evaluate('stamp=performance.now();tick()')
    assert state()['player']['hp']==100 and state()['shots']==0
    page.keyboard.down('c')
    page.evaluate('tick(5)')
    assert state()['player']['crouch']
    page.keyboard.up('c')
    page.keyboard.press('Escape')
    page.evaluate('tick()')
    page.click('#again')
    page.evaluate('stamp=performance.now();tick()')
    for i in range(87):
        if i==21:
            page.keyboard.down('d')
        if i==48:
            page.keyboard.up('d')
        foe = state()['foes'][0 if i<23 else 2 if i<68 else 1]
        if (6<i<21 or 48<i<68 or i>71) and foe['hp']:
            page.mouse.click(foe['screen']['x'],foe['screen']['y'])
        page.evaluate('tick()')
    page.evaluate('tick(20)')
    assert state()['result']=='Street secured', state()
    assert state()['paused'] and not errors, errors
    browser.close()
    print('Packaged combat passed')
