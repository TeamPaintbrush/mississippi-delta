"""Run against Vite with python3 viewer/road-template/tire-test.py [base URL]."""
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
    page.evaluate("""()=>{
      world.goTo(1)
      if(!world.foot.leave())throw Error("Exit failed")
      window.plot=world.place.walks.find(w=>w.name==='Tire and junk row')
      window.stage=({x,z,y})=>Object.assign(world.foot.me,{x:plot.x+x,z:plot.z+z,y,v:0,vy:0})
    }""")
    def stage(point):
        page.evaluate('p=>stage(p)',point)
        page.wait_for_function("""p=>{const a=world.tire.player
          return Math.hypot(a.x-p.x,a.z-p.z,a.y-p.y)<1}""",arg=point,timeout=5000)
    blocked=page.evaluate("""async()=>{
      const {traps}=await import('/road-template/traps.js')
      const {foot}=world
      return ['gas','tire','lodge'].map((site,i)=>{
        const plot=world.place.walks.find(w=>w.name===['Gas station','Tire and junk row','Hunting lodge'][i])
        const blocked=[]
        for(let n=0;n<(i===2?4:3);n++)for(const t of traps(site,n)){
          const x=plot.x+t.x,z=plot.z+t.z
          if(foot.hits(x,z,t.y)||foot.floor(x,z,t.y)==null)blocked.push(t)
        }
        return [site,blocked]
      })
    }""")
    assert not any(items for _,items in blocked),blocked
    for route,points in enumerate([[(-56,26,0),(-34,6,.1),(11,-27,0)],[(-66,9,.1),(-59,-11,0),(26,-17,0)]]):
        if route: page.keyboard.press('Shift+f')
        for wave,(x,z,y) in enumerate(points):
            stage(dict(x=x,z=z,y=y))
            page.keyboard.press('f')
            page.wait_for_function('world.tire.state.mode==="fight"')
            count=page.evaluate('world.tire.state.foes.length')
            print(route,wave,count)
            assert count==[4,4,5][wave]
            if wave==0:
                page.keyboard.down('v')
                stage(dict(x=-51,z=27,y=0))
                page.wait_for_function('world.tire.state.traps[0].spent')
                page.keyboard.up('v')
                assert page.evaluate('world.tire.state.tripped===0')
            for i in range(count):
                stage(page.evaluate('i=>world.tire.state.foes[i]',i))
                page.keyboard.press('x')
                page.keyboard.press('f')
                assert page.evaluate('i=>!world.tire.state.foes.length||world.tire.state.foes[i].outcome==="Arrested"',i),page.evaluate('world.tire.state')
        stage(dict(x=-68.5,z=3,y=.1))
        page.keyboard.press('Shift+f')
        assert page.evaluate('world.tire.state.mode==="evidence"')
        page.keyboard.press('f')
        record=page.evaluate('JSON.parse(localStorage.getItem("delta.tireRow.v1.deputy"))')
        assert record['routes']==[route]*3 and record['cuffs']==13 and record['list']=='MS 714',record
    assert not errors,errors
    print('Both tire routes passed')
