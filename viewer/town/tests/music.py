"""Verify music in the real player download without fast-forwarding the audio clock."""
from pathlib import Path
from shutil import which
from zipfile import ZipFile
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[3]
with ZipFile(root/'Deputy.zip') as z:
    files={name:z.read(name) for name in ['Town.html','Deputy.html']}
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    page=b.new_page(offline=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('**/*',lambda r:r.fulfill(body=files[r.request.url.split('?')[0].split('/')[-1]],content_type='text/html'))
    page.add_init_script("""for(const name of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){
      WebGL2RenderingContext.prototype[name]=()=>{}
    }""")
    base='http://localhost:3456/'
    page.goto(base+'Deputy.html')
    page.click('#play')
    page.click('#enter')
    wait=page.wait_for_function
    wait("townStudy.getState().music?.cue==='station'")
    page.keyboard.press('e')
    wait("!townStudy.getState().music.running")
    page.click('#decisions button')
    wait("townStudy.getState().music?.cue==='store'")
    page.click('#environment summary')
    page.fill('#musicVolume','0')
    wait("!townStudy.getState().music.running")
    page.fill('#musicVolume','39')
    wait("townStudy.getState().music.running")
    print('Station to store, pause and music mute passed',flush=True)
    page.goto(base+'Town.html?mission=combat')
    page.wait_for_selector('#begin:enabled')
    assert page.input_value('#musicVolume')=='39'
    page.click('#begin')
    wait('combatStudy.getState().music?.running')
    page.keyboard.press('Escape')
    wait('!combatStudy.getState().music.running')
    page.goto(base+'Town.html?mission=roads')
    wait('!!window.roadStudy')
    page.keyboard.press('p')
    wait('roadStudy.music()?.level===7')
    assert not errors,errors
    print('Saved volume, combat and vehicle pursuit passed')
    b.close()
