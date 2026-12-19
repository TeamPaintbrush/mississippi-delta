from pathlib import Path
from zipfile import ZipFile
from shutil import which
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[2]
viewer=root/'viewer'
out=viewer/'cast-dist'
def check_player(data):
    for marker in [b'DEVELOPMENT ONLY', b'developerTools', b'Cast.html']:
        assert marker not in data, marker

for name in ['Deputy','Town']:
    with ZipFile(root/(name+'.zip')) as archive:
        for path in archive.namelist():
            assert 'Cast.html' not in path
            check_player(archive.read(path))
for target in ['dist','town-dist']:
    files=list((viewer/target).rglob('*'))
    assert files
    for file in files:
        if file.is_file():
            assert 'developer' not in file.parts
            check_player(file.read_bytes())

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    page=b.new_page(offline=True,viewport={'width':1366,'height':800})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m: print(m.text[:200],flush=True) if m.type=='error' else None)
    base='http://localhost:3456/'
    with ZipFile(viewer/'developer/Developer-Cast.zip') as bundle:
        files={base+name:bundle.read(name) for name in ('Deputy.html','Cast.html','Town.html')}
    def serve(route):
        path=route.request.url.split('?')[0]
        if path in files:
            route.fulfill(body=files[path],content_type='text/html')
        else:
            route.abort()
    page.route('**/*',serve)
    page.goto(base+'Deputy.html')
    page.wait_for_selector('#developerTools')
    page.screenshot(path=out/'menu.jpg')
    page.click('#developerTools')
    page.wait_for_selector('#backToMenu')
    page.wait_for_selector('#status',state='hidden')
    url=page.url
    page.click('#pause')
    assert page.locator('#list a').count()==46
    page.screenshot(path=out/'individual.jpg')
    page.goto(url+'#character/dealer')
    page.wait_for_selector('#inspectGun')
    page.select_option('#filter','suspects')
    assert page.locator('#list a').count()==20
    page.select_option('#filter','boss')
    page.wait_for_function("document.querySelector('#role').textContent==='Crime bosses'")
    assert page.locator('#labels a').count()==4
    page.screenshot(path=out/'bosses.jpg')
    page.click('#inspectGun')
    assert page.inner_text('#role')=='Revolver'
    page.click('#inspectGun')
    page.select_option('#filter','8')
    page.wait_for_function("document.querySelector('#role').textContent==='Levee Kings'")
    page.screenshot(path=out/'levee.jpg')
    page.select_option('#filter','all')
    page.click('#compare')
    for i in range(3):
        page.locator('#list a').nth([0,20,24][i]).click()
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
    for motion in ['Sit','Eat','Talk','Startle','Work','Cuff','Search','Book','Cuffed','Cuffed walk','Enter car','Exit car','Escort','Limp','Loot']:
        page.select_option('#motion',motion)
    page.select_option('#routine',label='Night')
    for i in [1,2,3,4,0]:
        page.select_option('#workspace',index=i)
        if i:
            page.wait_for_selector('#asset option',state='attached')
            if i==1:
                assert page.locator('#asset option').count()==15
                for name in ['Station wagon','Police helicopter','Patrol motorcycle','Levee Kings · Pickup','County utility SUV']:
                    page.select_option('#asset',label=name)
            if i==4:
                assert page.locator('#asset option').count()==10
                page.select_option('#asset',label='Portable radio')
            if i==2:
                page.select_option('#asset',label='Delta General Store')
                page.select_option('#asset',label='Magnolia Diner')
            if i==3:
                page.fill('#night','79')
                page.fill('#rain','88')
            page.screenshot(path=out/f'catalog{i}.jpg')
    page.click('#backToMenu')
    page.wait_for_selector('#developerTools')
    assert page.url==base+'Deputy.html'
    assert not errors,errors
    print('Cast and player isolation checks passed')
    b.close()
