"""Run against Vite with python3 viewer/road-template/walk-test.py [base URL]."""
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
    base = argv[1] if len(argv)>1 else 'http://localhost:5173'
    page.goto(base+'/road-template/?area=indianola')
    page.wait_for_function('!!window.world', timeout=180000)
    page.evaluate('world.foot.ready.then(()=>true)')
    result = page.evaluate("""()=>{
      const {foot:f,place,goTo}=world,{me}=f
      const check=(ok,msg)=>{if(!ok)throw Error(msg)}
      const tick=(n,keys={})=>{for(let i=0;i<n;i++)f.tick(.05,i*.05,keys)}
      check(place.walks.length===8,'Expected eight accessible plots')
      for(const w of place.walks)check(w.rooms.length&&w.doors.length,w.name)
      const visit=(i)=>{
        goTo(i)
        check(f.leave(),'No space to leave cruiser at '+i)
        tick(11)
        return place.walks[i]
      }
      function start(w,x,z,y,yaw){
        Object.assign(me,{x:x+w.x,z:z+w.z,y,v:0,vy:0})
        f.cam.yaw=yaw
        tick(2)
      }
      function enter(w,x,z,y,yaw,name){
        start(w,x,z,y,yaw)
        const door=f.near?.door
        check(door?.name===name,'Missing '+name)
        check(f.hits(w.x+door.x,w.z+door.z,y),'Closed door failed')
        f.act()
        tick(8)
        check(door.open&&!f.hits(w.x+door.x,w.z+door.z,y),'Blocked '+name)
        tick(28,{KeyW:true})
        check(me.room&&w.roof.length&&w.roof.every(m=>!m.visible),'Interior '+name+' '+[me.x-w.x,me.z-w.z,me.y])
        return me.room.name
      }
      const main=visit(2)
      const store=enter(main,-9.2,41,.57,Math.PI,'General store door')
      const juke=enter(main,9.2,19.76,.57,0,'Juke joint door')
      check(main.upper.length&&main.upper.every(m=>!m.visible),'Upper floor obstructs player')
      start(main,12,22,3.48,0)
      check(main.upper.every(m=>m.visible),'Upstairs not restored')
      start(main,-16.2,32,4.24,0)
      check(me.y>4&&main.roof.every(m=>m.visible),'Roof plank')
      const bay=visit(6)
      for(const x of [-30,20]){
        start(bay,x,4,0,-Math.PI/2)
        tick(246,{KeyW:true,ShiftLeft:true})
        check(me.z-bay.z>60&&me.y>.35&&!me.wade,'Pier blocked '+x+' at '+(me.z-bay.z))
      }
      check(f.floor(bay.x-76.4,bay.z+31,0)===null,'Deep water')
      const boat=enter(bay,-76.4,11.4,.38,-Math.PI/2,'Boathouse door')
      f.enter()
      check(bay.roof.every(m=>m.visible),'Roof still missing')
      return [store,juke,boat]
    }""")
    assert not errors, errors
    print('Swamp Crossing walk checks passed', result)
    browser.close()
