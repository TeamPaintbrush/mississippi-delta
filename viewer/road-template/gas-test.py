"""Run against Vite with python3 viewer/road-template/gas-test.py [base URL]."""
from shutil import which
from sys import argv
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    # Exercise the real town geometry and officer movement without rasterizing the county.
    page.add_init_script("""for(const k of ['drawArrays','drawElements','drawElementsInstanced','drawArraysInstanced'])
      WebGL2RenderingContext.prototype[k]=()=>{}""")
    base = argv[1] if len(argv)>1 and not argv[1].startswith("--") else 'http://localhost:5173'
    page.goto(base+'/road-template/?area=indianola')
    page.wait_for_function('!!window.world', timeout=180000)
    page.evaluate('world.foot.ready.then(()=>true)')
    controller='--pad' in argv
    if controller:
        page.evaluate("""()=>{
          const pad={index:0,connected:true,mapping:'standard',axes:[0,0,0,0],
            buttons:Array.from({length:17},()=>({pressed:false,value:0}))}
          navigator.getGamepads=()=>[pad]
          window.button=(i,v)=>pad.buttons[i]={pressed:!!v,value:v}
        }""")
        def tap(i):
            page.evaluate("""async i=>{
              button(i,1);await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame)
              button(i,0);await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame)
            }""",i)
        tap(9)
        page.wait_for_selector('#map.on')
        tap(13)
        assert page.locator('#places .selected').inner_text().startswith('2')
        tap(12)
        tap(0)
        assert not page.locator('#map').is_visible()
        tap(0)
        assert page.evaluate('world.foot.me.on')
    else:
        page.evaluate("()=>{world.goTo(0);if(!world.foot.leave())throw Error('Exit failed')}")
    def press(key):
        if controller:
            tap({'f':3,'Space':2,'x':4}[key])
        else:
            page.keyboard.press(key)
    # Stage the officer near each suspect. Exercise the actual input, poses and case checkpoint.
    page.evaluate("""()=>{Object.assign(world.foot.me,{x:1180,z:-749})}""")
    press('f')
    page.wait_for_function('world.gas.state.mode==="fight"')
    if controller: tap(7)
    else: page.mouse.click(510,340)
    page.wait_for_function('world.gas.player.ammo===14')
    press('Space')
    page.wait_for_function('world.gas.player.ammo===15')
    for wave in range(3):
        if wave:
            press('f')
        count=page.evaluate('world.gas.state.foes.length')
        for i in range(count):
            page.evaluate("""i=>{
              const {foot,gas,place}=world, a=gas.state.foes[i], plot=place.walks[0]
              Object.assign(foot.me,{x:plot.x+a.x,z:plot.z+a.z,y:a.y,v:0,vy:0})
            }""",i)
            page.wait_for_function("""i=>{const {player,state}=world.gas,a=state.foes[i]
              return Math.hypot(player.x-a.x,player.z-a.z,player.y-a.y)<1}""",arg=i)
            press('x')
            press('f')
            assert page.evaluate('i=>world.gas.state.foes[i].outcome==="Arrested"',i),page.evaluate('world.gas.state')
    assert page.evaluate('world.gas.state.mode==="complete"')
    assert page.evaluate('JSON.parse(localStorage.getItem("delta.runningEmpty.v1.deputy")).wave===3')
    assert not errors, errors
    print('Gas station controls, arrests and save passed')
    browser.close()
