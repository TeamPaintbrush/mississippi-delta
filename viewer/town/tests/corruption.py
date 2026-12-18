"""Check the investigator's alternate seizure branch in the packaged game."""
from pathlib import Path
from shutil import which
from zipfile import ZipFile
from playwright.sync_api import sync_playwright

with ZipFile(Path(__file__).resolve().parents[3]/'Town.zip') as bundle:
    town=bundle.read('Town.html')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(offline=True,viewport={'width':1024,'height':720})
    page.set_default_timeout(65000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('**/*',lambda r:r.fulfill(body=town,content_type='text/html'))
    page.add_init_script("""const key='delta.shift.v1.investigator'
      if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
        person:'sol-dean',actions:['collect','question','detain','cuff'],tracked:'alarm'
      }))
      for(const method of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])
        WebGL2RenderingContext.prototype[method]=()=>{}
    """)
    page.goto('http://localhost:3456/Town.html?actor=investigator')
    page.click('#enter')
    page.wait_for_function('townStudy.getState().call===6 && townStudy.getState().nearest')
    page.keyboard.press('KeyE')
    page.get_by_role('button',name='Divert both').click()
    page.wait_for_function('townStudy.getState().bags.product===1')
    page.keyboard.press('KeyI')
    page.get_by_role('button',name='Sell one packet').click()
    page.wait_for_function('townStudy.getState().bags.suspicion===60')
    page.reload()
    page.click('#enter')
    page.wait_for_function('townStudy.getState().call===7')
    page.keyboard.press('KeyI')
    page.wait_for_selector('#placePanel[open]')
    text=page.inner_text('#placeText')
    assert all(word in text for word in ['Cash $190','Product 0','Under review','tampered','Sol Dean']),text
    assert page.evaluate("localStorage.getItem('delta.shift.v1.deputy')===null")
    assert not errors,errors
    print('Investigator diversion, sale, review and reload passed')
    browser.close()
