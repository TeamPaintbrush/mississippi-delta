"""Drive the built game with a simulated controller. Build the menu and town first."""
from pathlib import Path
import sys
from zipfile import ZipFile
from shutil import which
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
TOWN = (ROOT / "town-dist" / "Town.html").as_uri()
MENU = (ROOT / "dist" / "Deputy.html").as_uri()

A, B, RT, START, DOWN = 0, 1, 7, 9, 13

FAKE = """
window.pad={connected:true,mapping:'standard',axes:[0,0,0,0],
  buttons:Array.from({length:17},()=>({pressed:false,value:0}))}
navigator.getGamepads=()=>[window.pad]
"""


def hold(page, button, on):
    page.evaluate("([i,on])=>{pad.buttons[i]={pressed:on,value:on?1:0}}", [button, on])


def tap(page, button):
    hold(page, button, True)
    page.evaluate("new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))")
    hold(page, button, False)
    page.evaluate("new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))")


def stick(page, x=0, y=0, rx=0, ry=0):
    page.evaluate("a=>{pad.axes=a}", [x, y, rx, ry])


def state(page, name):
    return page.evaluate(f"window.{name}.getState()")


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=which('chromium'),args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 1280, "height": 800})
    if '--package' in sys.argv:
        # Exercise the same download on test hosts without file navigation.
        TOWN, MENU = ('http://localhost:3456/' + name for name in ('Town.html', 'Deputy.html'))
        with ZipFile(ROOT.parent / 'Deputy.zip') as archive:
            files = {name: archive.read(name) for name in ('Town.html', 'Deputy.html')}
        # Skip GPU draws during input checks, as in the packaged mission tests.
        page.add_init_script("""for(const name of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){
          WebGL2RenderingContext.prototype[name]=()=>{}
        }""")
        page.context.set_offline(True)
        page.route('**/*', lambda route: route.fulfill(
            body=files[route.request.url.split('?')[0].split('/')[-1]], content_type='text/html'))
    page.set_default_timeout(120000)
    page.add_init_script(FAKE)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))

    page.goto(MENU)
    page.wait_for_timeout(1500)
    tap(page, DOWN)
    first = page.evaluate("document.activeElement.id")
    tap(page, DOWN)
    assert first and page.evaluate("document.activeElement.id") != first, "menu focus"
    print("menu ok")

    page.goto(TOWN)
    page.wait_for_function("document.body.dataset.ready==='true'")
    tap(page, START)
    assert state(page, "townStudy")["entered"], "Start enters the town"
    start = state(page, "townStudy")["player"]
    stick(page, x=1)
    page.wait_for_function("x=>townStudy.getState().player.x > x + .3", arg=start["x"], timeout=15000)
    stick(page)
    assert state(page, "townStudy")["player"]["x"] > start["x"] + .3, "stick walks"
    tap(page, START)
    assert state(page, "townStudy")["paused"], "Start pauses"
    tap(page, B)
    assert not state(page, "townStudy")["paused"], "B resumes"
    print("town ok")

    page.goto(TOWN + "?mission=combat")
    page.wait_for_function("document.body.dataset.ready==='true'")
    tap(page, START)
    assert not state(page, "combatStudy")["paused"], "Start begins the fight"
    origin = state(page, "combatStudy")["player"]["x"]
    stick(page, x=1)
    page.wait_for_function("x=>combatStudy.getState().player.x > x + .2", arg=origin, timeout=10000)
    stick(page, rx=1)
    page.wait_for_timeout(1500)
    shots = state(page, "combatStudy")["shots"]
    hold(page, RT, True)
    page.wait_for_timeout(3000)
    hold(page, RT, False)
    stick(page)
    assert state(page, "combatStudy")["shots"] > shots, "RT fires"
    tap(page, START)
    assert state(page, "combatStudy")["paused"], "Start pauses the fight"
    tap(page, START)
    assert not state(page, "combatStudy")["paused"], "Start resumes the fight"
    print("combat ok")

    page.goto(TOWN + "?mission=run")
    page.wait_for_function("!!window.runStudy")
    page.wait_for_timeout(1500)
    before = state(page, "runStudy")["player"]
    stick(page, x=-1)
    page.wait_for_timeout(2500)
    stick(page)
    assert state(page, "runStudy")["player"] != before, "stick walks in Swamp Run"
    print("run ok")

    assert not errors, errors
    browser.close()
