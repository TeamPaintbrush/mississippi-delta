"""Check the packaged HUD with real keyboard events and a controllable frame clock."""
from pathlib import Path
from shutil import which
from zipfile import ZipFile
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[3]
with ZipFile(root/'Deputy.zip') as bundle:
    html=bundle.read('Town.html')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(offline=True,viewport={'width':1152,'height':720})
    page.set_default_timeout(30000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html'))
    page.add_init_script("""{
      const frame=window.requestAnimationFrame.bind(window)
      window.offsetMs=0
      window.requestAnimationFrame=fn=>frame(now=>fn(window.captureTime??now+offsetMs))
      for(const name of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){
        const fn=WebGL2RenderingContext.prototype[name]
        WebGL2RenderingContext.prototype[name]=function(...args){if(window.draw)return fn.apply(this,args)}
      }
    }""")
    def hud(value):
        page.wait_for_function(f"document.querySelector('#hud').style.opacity==='{value}'")
    def skip():
        page.evaluate('offsetMs+=5100')
    def mode(name):
        page.click('#environment summary')
        page.select_option('#objectiveMode',name)
        page.click('#environment summary')
        page.focus('#townCanvas')
    page.goto('http://localhost:3456/Town.html?mission=delivery')
    page.click('#enter')
    page.wait_for_function('townStudy.getState().nearest')
    hud(1)
    skip()
    hud(0)
    page.keyboard.press('Tab')
    hud(1)
    assert page.evaluate("document.activeElement.id==='townCanvas'&&!townStudy.getState().paused")
    skip()
    hud(0)
    page.keyboard.press('e')
    page.click('#decisions button')
    hud(1)
    assert 'Delta General' in page.inner_text('#objective')
    assert '2 / 5' in page.inner_text('#objectiveStep')
    page.mouse.move(600,400)
    page.mouse.wheel(0,-1100)
    page.keyboard.press('Tab')
    page.wait_for_selector('#guidePointer.edge')
    page.evaluate('window.draw=true;window.captureTime=performance.now()+offsetMs')
    page.keyboard.press('Tab')
    page.evaluate('captureTime+=375')
    hud(1)
    page.wait_for_timeout(400)
    page.screenshot(path=root/'viewer/town-dist/objective.jpg')
    page.evaluate('window.draw=false;window.captureTime=null')
    skip()
    hud(0)
    assert page.is_hidden('#guidePointer')
    mode('always')
    skip()
    hud(1)
    mode('minimal')
    hud(0)
    page.keyboard.press('Tab')
    hud(1)
    page.keyboard.press('Escape')
    page.wait_for_selector('#pausePanel[open]')
    page.keyboard.press('Tab')
    assert page.evaluate("document.activeElement.closest('dialog')?.id==='pausePanel'")
    page.keyboard.press('Escape')
    mode('cinematic')
    hud(0)
    assert not page.is_visible('#hints span')
    page.keyboard.press('Tab')
    hud(1)
    page.reload()
    page.click('#enter')
    page.wait_for_function('townStudy.getState().nearest')
    assert page.input_value('#objectiveMode')=='cinematic'
    hud(0)
    mode('dynamic')
    skip()
    hud(0)
    page.keyboard.press('r')
    page.locator('#decisions button').first.click()
    hud(1)
    assert 'Picture House' in page.text_content('#hud')
    assert not errors,errors
    print('Objective fade, Tab, progression, edge bearing, pause focus, modes, reload and dispatch passed')
    browser.close()
