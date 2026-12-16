from pathlib import Path
from zipfile import ZipFile
from shutil import which
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[2]
viewer=root/'viewer'
out=viewer/'cast-dist'
for name in ['Deputy','Town']:
    with ZipFile(root/(name+'.zip')) as archive:
        for path in archive.namelist():
            assert 'Cast.html' not in path and b'DEVELOPMENT ONLY' not in archive.read(path)
for target in ['dist','town-dist']:
    files=list((viewer/target).rglob('*'))
    assert files
    for file in files:
        if file.is_file():
            assert 'developer' not in file.parts and b'DEVELOPMENT ONLY' not in file.read_bytes()

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    page=b.new_page(offline=True,viewport={'width':1366,'height':800})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m: print(m.text[:200],flush=True) if m.type=='error' else None)
    url='http://localhost:3456/Cast.html'
    page.route('**/*',lambda r:r.fulfill(path=out/'Cast.html',content_type='text/html') if r.request.url==url else r.abort())
    page.goto(url)
    page.wait_for_selector('#status',state='hidden')
    page.click('#pause')
    assert page.locator('#list a').count()==12
    page.screenshot(path=out/'individual.jpg')
    page.click('#compare')
    for i in range(3):
        page.locator('#list a').nth(i*4).click()
        page.wait_for_function("document.querySelectorAll('#labels a').length===4")
        page.screenshot(path=out/f'group{i}.jpg')
    page.click('#side')
    page.screenshot(path=out/'side.jpg')
    labels=page.locator('#labels a')
    assert len({round(link.bounding_box()['x']) for link in labels.all()})==4
    labels.nth(1).click()
    page.wait_for_function("document.querySelector('#role').textContent==='Desk clerk'")
    page.click('#compare')
    page.click('#single')
    page.click('#high')
    page.click('#pause')
    for motion in ['Look around','Walk','Run','Turn','Crouch','Idle']:
        page.select_option('#motion',motion)
    page.select_option('#lighting',label='Night')
    page.click('#side')
    page.click('#reset')
    page.click('#front')
    page.goto(url+'#character/diner-server')
    page.wait_for_function("document.querySelector('#role').textContent==='Diner server'")
    assert not errors,errors
    print('Cast and player isolation checks passed')
    b.close()
