"""Test the packaged character preview and count scheduled audio layers."""
from pathlib import Path
from shutil import which
from zipfile import ZipFile
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[3]
with ZipFile(root / 'Deputy.zip') as archive:
    html = archive.read('Deputy.html')
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'),
                                 args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(offline=True, viewport={'width': 1200, 'height': 760})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.add_init_script("""
        window.layers=0
        const play=AudioBufferSourceNode.prototype.start
        AudioBufferSourceNode.prototype.start=function(...args){
            if(!this.loop && this.context.state==='running')window.layers++
            return play.apply(this,args)
        }
    """)
    page.route('**/*', lambda route: route.fulfill(body=html,content_type='text/html'))
    page.goto('http://localhost:3456/Deputy.html#deputy')
    page.wait_for_selector('#kitToggle')
    page.click('#kitToggle')
    page.select_option('#sidearm','reed')
    page.select_option('#armor','vest')
    page.select_option('#utility','pouch')
    page.screenshot(path=str(root / 'viewer/dist/kit.jpg'))
    page.click('#overhead')
    assert page.is_visible('#overhead.active')
    page.screenshot(path=str(root / 'viewer/dist/overhead.jpg'))
    page.select_option('#lamp','cool')
    assert page.input_value('#clip')=='Light scan'
    page.select_option('#sidearm','levee')
    page.click('[data-verb=Fire]')
    page.wait_for_function("document.querySelector('#pause').textContent==='Replay'")
    assert page.evaluate('layers')==3
    page.screenshot(path=str(root / 'viewer/dist/fire.jpg'))
    page.fill('#timeline','8')
    assert page.evaluate('layers')==3
    page.check('#repeat')
    page.wait_for_function('layers>=9')
    page.fill('#effects','0')
    count=page.evaluate('layers')
    page.select_option('#clip','Run')
    page.wait_for_function("Number(document.querySelector('#timeline').value)>10")
    assert page.evaluate('layers')==count
    page.keyboard.press('Escape')
    page.wait_for_selector('#kit',state='hidden')
    page.click('#return')
    page.click('#cast a[href="#investigator"]')
    page.click('#kitToggle')
    assert page.input_value('#sidearm')=='delta'
    assert page.input_value('#armor')=='plain'
    page.select_option('#sidearm','reed')
    page.goto('http://localhost:3456/Deputy.html#deputy')
    page.reload()
    page.click('#kitToggle')
    assert page.input_value('#effects')=='0'
    for field,value in [('sidearm','levee'),('armor','vest'),('utility','pouch'),('lamp','cool')]:
        assert page.input_value('#'+field)==value
    assert not errors, errors
    print('Character loadouts, persistence, preview audio, loop and mute passed')
    browser.close()
