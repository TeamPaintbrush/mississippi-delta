"""Run against Vite with python3 viewer/road-template/lodge-test.py [base URL] [--shoot]."""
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
    shoot='--shoot' in argv
    def fire():
        page.wait_for_function('!world.lodge.player.kick')
        page.evaluate("""async()=>{
          const pad={index:0,connected:true,mapping:'standard',axes:[0,0,0,0],
            buttons:Array.from({length:17},()=>({pressed:false,value:0}))}
          navigator.getGamepads=()=>[pad]
          pad.buttons[7]={pressed:true,value:1}
          await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame)
          pad.buttons[7]={pressed:false,value:0}
          await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame)
        }""")
    page.evaluate("""()=>{
      world.goTo(4)
      if(!world.foot.leave())throw Error("Exit failed")
      window.plot=world.place.walks.find(w=>w.name==='Hunting lodge')
      window.stage=({x,z,y})=>Object.assign(world.foot.me,{x:plot.x+x,z:plot.z+z,y,v:0,vy:0})
    }""")
    def stage(point):
        page.evaluate('p=>stage(p)',point)
        page.wait_for_function("""p=>{const a=world.lodge.player
          return Math.hypot(a.x-p.x,a.z-p.z,a.y-p.y)<1}""",arg=point,timeout=5000)
    for wave,(x,z,y) in enumerate([(8,94,0),(2,30,0),(17,-43,0),(-2,-19,.57)]):
        stage(dict(x=x,z=z,y=y))
        page.keyboard.press('f')
        page.wait_for_function('world.lodge.state.mode==="fight"')
        foes=page.evaluate('world.lodge.state.foes')
        print('Scene',wave+1,len(foes),'suspects')
        assert len(foes)==[5,5,6,6][wave]
        for i in range(len(foes)):
            a=page.evaluate('i=>world.lodge.state.foes[i]',i)
            stage(a)
            if shoot or a['id']=='4F':
                page.wait_for_function('world.foot.me.on && [...document.querySelectorAll(".gasTarget")].some(t=>!t.hidden)')
                page.wait_for_timeout(400)
                for _ in range(a['hp'] if shoot else 3):
                    fire()
                if shoot:
                    assert page.evaluate('i=>!world.lodge.state.foes.length||world.lodge.state.foes[i].outcome==="Down"',i),page.evaluate('world.lodge.state')
                    continue
            page.keyboard.press('x')
            page.keyboard.press('f')
            assert page.evaluate('i=>!world.lodge.state.foes.length||world.lodge.state.foes[i].outcome==="Arrested"',i),page.evaluate('world.lodge.state')
    stage(dict(x=6,z=-26,y=.57))
    page.keyboard.press('f')
    assert page.evaluate('world.lodge.state.mode==="complete"')
    record=page.evaluate('JSON.parse(localStorage.getItem("delta.theLodge.v1.deputy"))')
    assert record['list']=='Secured'
    assert record['down' if shoot else 'cuffs']==22
    assert record['cade']==('Down' if shoot else 'Arrested')
    assert not errors,errors
    print('Lodge scenes, cuffs and evidence passed')
