"""Exercise the district drive from the packaged duty menu."""
from pathlib import Path
from sys import argv
from shutil import which
from zipfile import ZipFile
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[3]
with ZipFile(root/'Deputy.zip') as bundle:
    html=bundle.read('Town.html')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(offline=True,viewport={'width':1152,'height':720})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html'))
    page.add_init_script("""if(location.search.includes('mission=roads')){
      let next,stamp
      window.requestAnimationFrame=f=>next=f
      window.tick=(n=1)=>{
        stamp??=performance.now()+100
        while(n--){stamp+=50;window.draw=n===0;next(stamp)}
      }
      for(const name of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){
        const fn=WebGL2RenderingContext.prototype[name]
        WebGL2RenderingContext.prototype[name]=function(...args){if(window.draw)return fn.apply(this,args)}
      }
    }""")
    page.goto('http://localhost:3456/Town.html')
    page.click('#enter')
    page.keyboard.press('i')
    page.locator('#decisions button').filter(has_text='Drive district').click()
    page.wait_for_function('!!window.roadStudy',polling=100)
    if '--recovery' in argv:
        page.evaluate('''() => {
          const {car,traffic}=roadStudy.state
          Object.assign(car,{x:0,z:0,angle:0,speed:0})
          Object.assign(traffic[0],{x:0,z:3,angle:-Math.PI/2,speed:22,
              points:[{x:0,z:3},{x:0,z:-30}],next:1})
          tick(36)
        }''')
        assert page.evaluate('roadStudy.state.car.overturned')
        page.reload()
        page.wait_for_function('!!window.roadStudy',polling=100)
        assert page.evaluate('roadStudy.state.car.overturned')
        page.keyboard.press('g')
        page.evaluate('tick(65)')
        assert page.evaluate('!roadStudy.state.car.disabled && roadStudy.state.car.roll===0')
        assert not errors,errors
        browser.close()
        print('District rollover, reload and recovery passed')
        raise SystemExit
    page.keyboard.press('p')
    page.keyboard.press('Tab')
    if '--pit' in argv:
        page.evaluate('tick()')
        page.evaluate('''() => {
          const {car,target}=roadStudy.state
          Object.assign(target,{speed:8,x:-22,z:2})
          Object.assign(car,{speed:11,x:-25.4,z:3.7,angle:-.1})
          tick()
        }''')
        assert page.evaluate('roadStudy.state.notice.includes("PIT")')
        page.evaluate('roadStudy.driverReady.then(()=>true)')
        page.keyboard.down('Space')
        page.evaluate('tick(60)')
        assert page.evaluate('roadStudy.driverReady.then(a=>a.model.visible && roadStudy.state.target.bailed)')
        page.screenshot(path=root/'viewer/town-dist/pit.jpg')
        page.keyboard.up('Space')
    else:
        page.keyboard.down('w')
        page.evaluate('tick(37)')
        assert not errors,errors
        pointer=page.locator('#guidePointer').bounding_box()
        assert pointer and pointer['x']+pointer['width']<page.locator('#districtRoads aside').bounding_box()['x'],pointer
        page.screenshot(path=root/'viewer/town-dist/roads.jpg')
        page.keyboard.up('w')
        page.evaluate('tick(41)')
        page.keyboard.down('Space')
        page.evaluate('tick(35)')
        assert page.evaluate('!!roadStudy.state.stop')
        page.keyboard.up('Space')
    page.keyboard.press('e')
    page.evaluate('tick()')
    page.wait_for_function('window.townStudy?.getState().call===12',polling=100)
    assert not errors,errors
    browser.close()
    print('District roads, pursuit and handoff passed')
