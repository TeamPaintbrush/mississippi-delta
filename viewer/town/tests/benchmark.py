"""Compare stationary frames of a Town.zip in Chromium software WebGL."""
from pathlib import Path
from zipfile import ZipFile
from statistics import median
from shutil import which
from playwright.sync_api import sync_playwright
import sys

root=Path(__file__).resolve().parents[3]
out=root/'viewer/town-dist'
out.mkdir(exist_ok=True)
with ZipFile(sys.argv[1] if len(sys.argv)>1 else root/'Town.zip') as archive:
    html=archive.read('Town.html')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page=browser.new_page(offline=True,viewport={'width':1280,'height':800})
    errors=[]
    page.on('console',lambda msg:errors.append(msg.text[:1200]) if msg.type=='error' else None)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html'))
    page.goto('http://localhost:3456/')
    page.wait_for_selector('body[data-ready=true]',timeout=60000)
    page.evaluate("""()=>{
        quality.value='low';quality.dispatchEvent(new Event('change'))
        autoDay.checked=false;document.querySelector('#enter').click()
    }""")
    for label,day,rain in [('sunset',12,18),('night',95,95)]:
        stats=page.evaluate("""async ([d,r])=>{
          document.querySelector('#day').value=d
          document.querySelector('#rain').value=r
          const samples=[]
          for(let i=0;i<22;i++){
            const now=await new Promise(requestAnimationFrame)
            const s=townStudy.getState()
            if(i>=5)samples.push([now,s.drawCalls,s.triangles,s.nearby.length])
          }
          return samples
        }""",[day,rain])
        frame_ms=median(b[0]-a[0] for a,b in zip(stats,stats[1:]))
        print(label, 'median frame ms',round(frame_ms,1),'calls / triangles / visible NPCs',*[median(col) for col in list(zip(*stats))[1:]],flush=True)
        page.screenshot(path=out/(label+'.jpg'),quality=94)
    assert not errors,errors
    browser.close()
