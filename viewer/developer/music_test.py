"""Check the shipped developer desk offline and measure real Web Audio output."""
from pathlib import Path
from shutil import which
from zipfile import ZipFile
from playwright.sync_api import sync_playwright

viewer=Path(__file__).resolve().parents[1]
with ZipFile(viewer/'developer/Developer-Cast.zip') as z:
    files={name:z.read(name) for name in z.namelist() if name.endswith('html')}
for name in ['Deputy','Town']:
    with ZipFile(viewer.parent/(name+'.zip')) as z:
        assert 'music.html' not in z.namelist()
        for f in z.namelist():
            assert b'Scene simulator' not in z.read(f) and b'openMusic' not in z.read(f)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(offline=True,viewport={'width':1380,'height':820})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('**/*',lambda r:r.fulfill(body=files[r.request.url.split('?')[0].split('/')[-1]],content_type='text/html'))
    page.add_init_script("""const old=AnalyserNode.prototype.getFloatTimeDomainData
      window.peak=0
      AnalyserNode.prototype.getFloatTimeDomainData=function(data){
        old.call(this,data)
        if(this===window.masterMeter||!window.masterMeter){
          window.masterMeter=this
          for(const n of data)peak=Math.max(peak,Math.abs(n))
        }
      }""")
    page.goto('http://localhost:3456/music.html')
    assert page.locator('#cues button').count()==12
    assert page.locator('.layer').count()==8
    page.click('#play')
    page.wait_for_function('peak>.01')
    page.click('#states button:nth-child(7)')
    page.wait_for_function("document.querySelector('#section').textContent.includes('Showdown')")
    page.screenshot(path=viewer/'cast-dist/music.jpg',full_page=True)
    print('Showdown peak',page.evaluate('peak'),flush=True)
    assert page.evaluate('peak')<1
    for i in range(4):
        page.select_option('#gang',str(i))
        assert page.inner_text('#theme')
    page.click('[aria-label="Solo Gang motif"]')
    assert page.get_attribute('[aria-label="Solo Gang motif"]','aria-pressed')=='true'
    page.click('#resetMix')
    for m in page.locator('button[aria-label^="Mute"]').all():m.click()
    page.wait_for_timeout(1800)
    page.evaluate('peak=0')
    page.wait_for_timeout(800)
    assert page.evaluate('peak')<.002,page.evaluate('peak')
    page.click('#resetMix')
    page.click('#radio')
    page.wait_for_function("document.querySelector('#meter').textContent.includes('ducked')")
    page.click('#impact')
    page.click('#demo')
    page.wait_for_function("document.querySelector('#section').textContent.includes('Investigation')")
    page.click('#play')
    assert 'Play' in page.inner_text('#play')
    page.click('#stop')
    page.click('header a')
    page.click('#openMusic')
    page.wait_for_selector('#play')
    assert not errors,errors
    print('Studio navigation, transport, simulation, mix and release isolation passed')
    browser.close()
