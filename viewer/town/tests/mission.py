"""Drive the packaged mission with keyboard input. Skip GPU draws during long walks."""
import sys
from pathlib import Path

from zipfile import ZipFile
from shutil import which
from playwright.sync_api import sync_playwright

lead='deputy' if '--deputy' in sys.argv else 'investigator'
review="--review" in sys.argv
living="--living" in sys.argv
intake='--intake' in sys.argv
traffic="--traffic" in sys.argv or intake
padturn='--padturn' in sys.argv
patrol="--patrol" in sys.argv or traffic or padturn
porch="--porch" in sys.argv
spill="--spill" in sys.argv
chase=next((v.split('=')[1] for v in sys.argv if v.startswith('--chase=')),None)
drive="--drive" in sys.argv
activities="--activities" in sys.argv or drive or chase
root=Path(__file__).resolve().parents[3]
with ZipFile(root/'Deputy.zip') as bundle:
    files={name:bundle.read(name) for name in ('Deputy.html','Town.html')}
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    page=b.new_page(offline=True,viewport={'width':1056,'height':688},reduced_motion='reduce')
    page.set_default_timeout(65000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    if patrol:
        page.on('pageerror',lambda e:print(str(e),flush=True))
    page.route('**/*',lambda r:r.fulfill(body=files[r.request.url.split('?')[0].split('/')[-1]],content_type='text/html'))
    page.add_init_script("""for(const name of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){
      const original=WebGL2RenderingContext.prototype[name]
      WebGL2RenderingContext.prototype[name]=function(...args){
        if(!window.walking)return original.apply(this,args)
      }
    }""")
    page.add_init_script('''if(location.search.includes('scene=')){
      window.walking=true
      const queue=[]
      window.requestAnimationFrame=f=>queue.push(f)
      window.tick=(n=1)=>{
        window.stamp??=performance.now()
        while(n--){stamp+=62.5;queue.splice(0).forEach(f=>f(stamp))}
      }
    }''')
    if '--entrances' in sys.argv:
        for entry in range(4):
            page.set_content(f'<iframe width="1024" height="640" src="http://localhost:3456/Town.html?mission=combat&scene=garage&approach={entry}"></iframe>')
            page.frame_locator('iframe').locator('#begin:enabled').click()
            state=page.frames[1].evaluate('()=>{tick();return combatStudy.getState()}')
            page.frames[1].wait_for_function('combatStudy.getState().gunfire.decoded===8',polling=100)
            assert not any(p.get('fuel') for p in state['props'])
            assert (state['player']['x'] < -7)==bool(entry%2),state['player']['x']
            assert bool(state['police']['eta'])==(entry>=2),state['police']
            print('Moss Motor approach',entry,'passed',flush=True)
        assert not errors,errors
        sys.exit()
    if porch or patrol or spill or activities or living or review:
        page.add_init_script('window.walking=true')
        if activities or patrol or living or review:
            if chase:
                page.add_init_script("""if(!location.search.includes('scene='))localStorage.setItem('delta.shift.v1.deputy',JSON.stringify({step:4,tracked:'delivery',rescue:['Surrendered','Surrendered','Escaped'],chase:{route:'%s',legs:[]}}))"""%chase)
            elif activities:
                page.add_init_script("""if(!location.search.includes('scene='))localStorage.setItem('delta.shift.v1.deputy',JSON.stringify({step:4,rescue:['Surrendered','Surrendered','Escaped']}))""")
            page.add_init_script('''if(!location.search.includes('scene=')){
              const raf=window.requestAnimationFrame
              let time=performance.now(),id=0
              const callbacks=new Map()
              window.requestAnimationFrame=fn=>{callbacks.set(++id,fn);return id}
              function frame(){
                time+=50
                const tasks=[...callbacks.values()]
                callbacks.clear()
                for(const fn of tasks)fn(time)
                raf(frame)
              }
              raf(frame)
            }''')
        page.goto('http://localhost:3456/Town.html')
        page.wait_for_selector('body[data-ready=true]')
    else:
        page.goto('http://localhost:3456/Deputy.html#'+lead)
        page.click('#kitToggle')
        page.select_option('#armor','vest')
        page.click('#kitClose')
        page.click('.topline a[href="#home"]')
        page.click('#play')
        page.wait_for_selector('body[data-ready=true]')
        assert 'armor=vest' in page.url and 'mission=delivery' in page.url
        assert page.evaluate("townStudy.getState().actor")==lead
    page.click('#environment summary')
    page.select_option('#quality','low')
    if chase or '--follow' in sys.argv:page.select_option('#objectiveMode','minimal')
    page.click('#environment summary')
    if patrol:
        assert page.locator('#unit option').all_text_contents()==[
            'County cruiser','Municipal interceptor','County utility SUV','Levee patrol pickup',
            'Prisoner transport','Unmarked sedan','Highway interceptor','County rescue pickup']
        page.select_option('#unit',label='Municipal interceptor')
    page.click('#enter')
    page.wait_for_function("townStudy.getState().nearest")
    if not (porch or patrol or spill or activities or living or review):page.screenshot(path=root/'viewer/town-dist/delivery.jpg')
    def action(choice=0):
        if patrol:print('Interact',page.evaluate('[townStudy.getState().call,townStudy.getState().nearest]'),flush=True)
        assert page.evaluate("townStudy.getState().nearest"),page.evaluate("townStudy.getState().player")
        page.keyboard.press('KeyE')
        page.locator('#decisions button').nth(choice).click()
    def walk(x,z):
        page.evaluate("""async ([x,z])=>{
          window.walking=true
          const held=new Set()
          function input(list){
            for(const code of held)if(!list.includes(code)){
              window.dispatchEvent(new KeyboardEvent('keyup',{code})); held.delete(code)
            }
            for(const code of list)if(!held.has(code)){
              window.dispatchEvent(new KeyboardEvent('keydown',{code}));held.add(code)
            }
          }
          try{
            for(let k=0;k<2400;k++){
              const p=townStudy.getState().player
              const dx=x-p.x,dz=z-p.z
              if(Math.hypot(dx,dz)<.17)return
              const dir=Math.round((Math.atan2(dz,Math.max(-.32,Math.min(.32,dx)))+Math.atan2(13.5,24))*4/Math.PI)
              const codes=['D','DS','S','AS','A','AW','W','DW'][(dir+8)%8]
              input(['ShiftLeft',...Array.from(codes,a=>'Key'+a)])
              await new Promise(requestAnimationFrame)
            }
            throw Error(JSON.stringify(townStudy.getState()))
          }finally{input([]);window.walking=false}
        }""",[x,z])
        if patrol:page.evaluate('window.walking=true')
    def shop(*choices):
        # Shop doors open straight in. The clues are waiting at the counter.
        page.keyboard.press('KeyE')
        page.wait_for_function('townStudy.getState().indoors')
        walk(0,-.8)
        page.evaluate('window.walking=true')
        for choice in choices:action(choice)
        walk(0,3.75)
        page.evaluate('window.walking=true')
        page.keyboard.press('KeyE')
        page.click('#transfer')
        page.wait_for_function('!townStudy.getState().indoors')
    if review:
        for officer in ['deputy','investigator']:
            for ending in range(3):
                key='delta.shift.v1.'+officer
                page.evaluate("""key=>localStorage.setItem(key,JSON.stringify({
                    step:4,tracked:'delivery',rescue:['Arrested','Surrendered','Escaped'],
                    details:{backup:true,aid:true,secured:1},statement:true,
                    records:{tow:[{choice:1},{choice:0}]},choices:[false,false],
                    bags:{suspicion:15}
                }))""",key)
                page.goto('http://localhost:3456/Town.html?mission=delivery&actor='+officer)
                page.wait_for_selector('body[data-ready=true]')
                page.click('#enter')
                page.wait_for_function("townStudy.getState().nearest")
                action()
                page.wait_for_function('townStudy.getState().indoors')
                walk(-3,4)
                page.evaluate('window.walking=true')
                action(ending)
                assert page.evaluate('townStudy.getState().step')==5
                page.keyboard.press('Escape')
                page.wait_for_function('!townStudy.getState().paused')
                action(ending)
                page.locator('#decisions button').first.click()
                assert 'CHAPTER ONE' in page.inner_text('#placeText')
                page.screenshot(path=root/f'viewer/town-dist/ending-{officer}-{ending}.jpg')
                page.reload()
                page.wait_for_selector('body[data-ready=true]')
                page.click('#enter')
                page.keyboard.press('Escape')
                page.click('#pausePanel nav button:nth-child(2)')
                journal=page.inner_text('#caseSheet')
                assert ['Audit requested','Vehicle breakdown','Driver located'][ending] in journal
                assert 'Arrested / Surrendered / Escaped' in journal and 'Eli stabilized' in journal
                assert 'C05' in journal and '17B' in journal
                assert page.evaluate('townStudy.getState().bags.suspicion')==[5,35,25][ending]
                assert page.evaluate('townStudy.getState().step')==6
                print(officer,ending,'confirmed and restored',flush=True)
        page.keyboard.press('Escape')
        page.wait_for_function('!townStudy.getState().paused')
        before=page.evaluate('townStudy.getState().bags')
        page.keyboard.press('r')
        page.get_by_role('button',name='Assign a call to another unit').click()
        page.get_by_role('button',name='Suspicious Vehicle').click()
        assert page.evaluate('townStudy.getState().bags')==before
        page.reload()
        page.wait_for_selector('body[data-ready=true]')
        page.click('#enter')
        page.keyboard.press('Escape')
        page.click('#pausePanel nav button:nth-child(2)')
        journal=page.inner_text('#caseSheet')
        assert 'Unit 32 accepted' in journal and 'Calls 1/4' in journal
        print('Delegated call restored without player reward')
        assert not errors,errors
        sys.exit()
    if living:
        walk(-30,-6.66)
        walk(-36,-6.66)
        walk(-36,5.9)
        page.evaluate('window.walking=true')
        page.wait_for_function("townStudy.getState().nearby.some(p=>p.activity==='Loot')")
        walk(-36,7.6)
        page.evaluate('window.walking=true')
        page.wait_for_function("townStudy.getState().nearby.some(p=>p.role==='Mabel Reed' && p.activity==='Phone')")
        page.wait_for_function("townStudy.getState().nearby.some(p=>p.role==='Deputy Bell' && p.activity==='Book')")
        page.keyboard.press('KeyT')
        page.wait_for_selector('#placePanel[open]')
        assert 'Mabel Reed' in page.inner_text('#placeTitle'),page.inner_text('#placeTitle')
        page.get_by_role('button',name='Record witness statement').click()
        assert 'empty-handed' in page.inner_text('#placeText')
        page.reload()
        page.click('#enter')
        page.keyboard.press('Escape')
        page.get_by_role('button',name='Detective Notebook').click()
        assert 'empty-handed' in page.inner_text('#caseSheet')
        page.keyboard.press('Escape')
        page.click('#environment summary')
        page.fill('#day','50')
        page.wait_for_function("townStudy.getState().clock.clock==='12:00'")
        assert page.evaluate('townStudy.getState().night===0')
        page.fill('#day','99.99')
        page.check('#autoDay')
        page.wait_for_function("townStudy.getState().clock.period===0")
        page.click('#environment summary')
        # The first door interaction offers The Last Delivery before entry.
        page.wait_for_function('townStudy.getState().nearest && !townStudy.getState().paused')
        action()
        page.wait_for_function('townStudy.getState().step===1')
        page.keyboard.press('KeyE')
        page.click('#transfer')
        page.wait_for_function("townStudy.getState().nearby.some(p=>p.id===36)")
        assert not errors,errors
        print('West lot, witness, unit response, saved statement, midnight and relief staff passed')
        b.close()
        sys.exit(0)
    # The chase opens straight into each stretch, so there is no briefing to click through.
    # A stretch is played by chase_player.js: waves, vehicles, backup and the gate at the end.
    player=(Path(__file__).parent/'chase_player.js').read_text(encoding='utf-8')
    player=player[player.index('({ticks'):]
    def scene_for(leg):
        page.wait_for_selector(f'#garage[src*="leg={leg}&"]')
        for _ in range(600):
            scene=next((f for f in page.frames if 'scene=chase' in f.url and f'leg={leg}&' in f.url),None)
            if scene and scene.evaluate("document.body?.dataset.ready==='true'&&!!window.combatStudy"):return scene
            page.wait_for_timeout(100)
        raise AssertionError(f'Leg {leg} never loaded')
    def shot(scene,name):
        scene.evaluate('window.walking=false;tick();window.walking=true')
        page.screenshot(path=root/f'viewer/town-dist/{name}.jpg',type='jpeg',quality=85)
    def play(scene,ticks=4000,**how):
        for _ in range(ticks//100):
            result=scene.evaluate(player,{'ticks':100,'depot':False,'wait':False,'stop':'',**how})
            if result:return result
        raise AssertionError(scene.evaluate("""()=>{const {player:p,foes,chase,police,elapsed}=combatStudy.getState()
          return JSON.stringify([p.x,p.z,p.hp,p.ammo,p.reserve,elapsed,chase,police.clear,foes.filter(f=>f.hostile).map(f=>[f.mode,f.x,f.z])])}"""))
    def saved(actor):
        return page.evaluate("actor=>JSON.parse(localStorage.getItem('delta.shift.v1.'+actor))",actor)
    def follow(chase,actor):
        leg,downs,render=0,0,'--render' in sys.argv
        first=True
        while leg<5:
            scene=scene_for(leg)
            frame=page.frame_locator('#garage')
            assert scene.evaluate("document.querySelector('#introFight').hidden&&!combatStudy.getState().paused")
            if first:
                assert scene.evaluate("document.querySelector('#objectiveMode').value")=='minimal'
                scene.evaluate('tick()')
                assert scene.evaluate("getComputedStyle(document.querySelector('#fightGuide')).opacity==='0'")
                page.keyboard.press('Tab')
                scene.evaluate('tick()')
                assert scene.evaluate("getComputedStyle(document.querySelector('#fightGuide')).opacity==='1'")
                first=False
            if '--down' in sys.argv:
                # Standing still in the open puts the officer down.
                assert play(scene,wait=True)=='Officer down'
                scene.evaluate('tick(22)')
                more=frame.locator('.exitChoice').filter(has_text='Call for more backup')
                assert more.count()==downs
                if not downs:
                    downs=1
                    frame.locator('#begin').click()
                    page.wait_for_selector('#garage[src*="downs=1"]')
                    continue
                more.click()
                page.wait_for_selector('#garage[src*="help=1"]')
                retry=scene_for(0)
                page.keyboard.press('Escape')
                retry.evaluate('tick()')
                frame.locator('.exitChoice').filter(has_text='Break off').click()
                page.wait_for_selector('#garage',state='detached')
                data=saved(actor)
                assert data['chase']['lost'] and not data['chase']['legs']
                assert data['step']==4 and data['rescue'][2]=='Escaped'
                assert not errors,errors
                print('Officer down, retry, extra backup and withdrawal passed')
                sys.exit()
            if render and play(scene,depot=chase=='depot',stop='fight')=='fight':shot(scene,f'chase-{leg}')
            result=play(scene,depot=chase=='depot',stop='clear')
            if result=='clear':
                if render:shot(scene,f'chase-{leg}-clear')
                if '--timeout' in sys.argv:
                    # The runner's lead only grows once the last wave is down.
                    assert play(scene,wait=True)=='Trail lost'
                    scene.evaluate('tick(22)')
                    frame.locator('#begin').click()
                    page.wait_for_selector('#garage',state='detached')
                    assert saved(actor)['chase']['lost']
                    action()
                    page.wait_for_function('townStudy.getState().indoors')
                    assert not errors,errors
                    print('Lost trail to reception passed')
                    sys.exit()
                result=play(scene,depot=chase=='depot')
            stats=scene.evaluate("()=>{const s=combatStudy.getState();return [Math.round(s.elapsed),Math.round(s.player.hp),s.foes.length]}")
            print('Leg',leg,result,'seconds/health/gunmen',stats,flush=True)
            if result=='Officer down':
                # Going down starts the chase again; the second time offers more officers.
                downs+=1
                assert downs<12,'The chase could not be finished'
                scene.evaluate('tick(22)')
                more=frame.locator('.exitChoice').filter(has_text='Call for more backup')
                target=more if more.count() else frame.locator('#begin')
                target.click()
                page.wait_for_selector(f'#garage[src*="downs={downs}"]')
                leg=0
                continue
            assert result=='Street secured',result
            if leg==4:
                scene.evaluate('tick(22)')
                assert frame.locator('#fightTitle').inner_text()=='Action Report'
                if render:shot(scene,'chase-report')
                frame.locator('#begin').click()
            else:scene.evaluate('try{tick(22)}catch{}')
            leg+=1
        page.wait_for_selector('#garage',state='detached')
        assert len(saved(actor)['chase']['legs'])==5
        assert not errors,errors
        print(chase,'pursuit passed after',downs,'retries',flush=True)
    if chase:
        action()
        follow(chase,'deputy')
        sys.exit()
    if activities:
        def track(title):
            page.keyboard.press('Escape')
            page.locator('#caseSheet article').filter(has_text=title).locator('button').click()
        def clear(scene_name):
            frame=page.frame_locator('#garage')
            frame.locator('#begin:enabled').click()
            scene=next(f for f in page.frames if 'scene='+scene_name in f.url)
            scene.evaluate('tick()')
            for i in [0,1]:
                point=scene.evaluate(f'combatStudy.getState().foes[{i}].screen')
                page.mouse.move(point['x'],point['y'])
                page.keyboard.press('x')
                scene.evaluate('tick(24)')
            page.keyboard.press('Enter')
            scene.evaluate('tick(20)')
            assert scene.evaluate('combatStudy.getState().result')=='Street secured',scene.evaluate('combatStudy.getState().foes')
            frame.locator('.exitChoice' if drive and scene_name=='yard' else '#begin').click()
            page.wait_for_selector('#garage',state='detached')
        track('The Missing Tow Truck')
        walk(-30,-6.66)
        walk(20,-6.66)
        action()
        walk(3,-6.66)
        shop(0)
        page.keyboard.press('Escape')
        page.click('#pausePanel nav button:nth-child(2)')
        tow=page.locator('#caseSheet article').filter(has_text='The Missing Tow Truck')
        tow.locator('summary').click()
        tow.locator('details button').last.click()
        assert 'C05' in tow.locator('details p').inner_text()
        page.click('#pausePanel nav button:last-child')
        page.locator('#streetMap button[title*="Missing Tow Truck"]').click()
        page.locator('#streetMap section:last-of-type button').first.click()
        walk(31,-6.66)
        walk(31,12)
        action(2)
        walk(39,12)
        action()
        clear('yard')
        if drive:
            page.wait_for_function('townStudy.getState().driving')
            page.keyboard.down('s')
            page.wait_for_function('townStudy.getState().cruiser.x<22')
            page.keyboard.up('s')
            page.wait_for_function('townStudy.getState().cruiser.speed===0')
            page.keyboard.press('v')
            page.wait_for_function('!townStudy.getState().driving')
        else:
            walk(31,12)
            walk(31,-6.66)
            walk(20,-6.66)
        action()
        assert page.evaluate('townStudy.getState().records.tow.length===5')
        print('Tow recovery and evidence links passed',flush=True)
        if drive:
            assert not errors,errors
            sys.exit()
        track('Suspicious Vehicle')
        walk(31,-6.66)
        walk(31,12)
        action()
        walk(31,9)
        walk(26,9)
        action()
        action()
        page.keyboard.press('r')
        page.click('#decisions button')
        assert page.evaluate('townStudy.getState().records.vehicle.length===4')
        walk(31,9)
        walk(31,-6.66)
        walk(11,-6.66)
        action()
        action()
        action()
        assert page.evaluate('townStudy.getState().records.lane.length===3')
        print('Plate check and diner lane passed',flush=True)
        track('Disturbance at Magnolia Diner')
        walk(3,-6.66)
        shop(0,0,1)
        page.keyboard.press('r')
        page.click('#decisions button')
        track('Robbery at Delta General')
        walk(-14,-6.66)
        action()
        clear('robbery')
        shop(0)
        page.keyboard.press('r')
        page.click('#decisions button')
        assert page.evaluate('townStudy.getState().records.robbery.length===3')
        print('Diner and robbery reports passed',flush=True)
        walk(-38.1,-6.66)
        walk(-38.1,8)
        action()
        action()
        assert page.evaluate('townStudy.getState().records.motorist.length===2')
        assert not errors,errors
        print('Roadside assistance passed')
        b.close()
        sys.exit(0)
    if spill:
        assert page.evaluate('townStudy.getState().spill===0')
        walk(-30,-6.66)
        walk(-17,-6.66)
        assert page.evaluate('townStudy.getState().spill===1')
        page.keyboard.press('Escape')
        page.click('#pausePanel nav button:last-child')
        page.locator('#caseSheet article').filter(has_text='Crates in the road').locator('button').click()
        assert page.evaluate("townStudy.getState().tracked==='spill'")
        action()
        assert page.evaluate('townStudy.getState().spill===2')
        action(1)
        page.reload()
        page.wait_for_selector('body[data-ready=true]')
        assert page.evaluate('townStudy.getState().spill===3')
        assert not errors,errors
        print('Curb event discovered, tracked, cleared and saved')
        b.close()
        sys.exit(0)
    if patrol:
        if traffic:
            page.keyboard.press('KeyR')
            page.locator('#decisions button').filter(has_text='Wanted sedan').click()
            walk(-30,6.65)
            walk(-21,6.65)
            for stage in [13,14,15]:
                action(int(stage==15))
                assert page.evaluate('townStudy.getState().call')==stage
            page.keyboard.press('KeyB')
            page.wait_for_function('townStudy.getState().call===17 && townStudy.getState().nearest')
            for stage in [6,6,7]:
                action()
                assert page.evaluate('townStudy.getState().call')==stage
            walk(-30,6.65)
            action()
            assert page.evaluate('townStudy.getState().call===8')
            if intake:
                # Resume the real wanted-stop checkpoint with the cruiser in the west bay.
                page.evaluate('''()=>{
                  const key='delta.shift.v1.deputy',data=JSON.parse(localStorage.getItem(key))
                  data.parked={x:-38.45,z:-15.55,angle:-Math.PI/2}
                  localStorage.setItem(key,JSON.stringify(data))
                }''')
            page.reload()
            page.click('#enter')
            page.wait_for_function('townStudy.getState().nearest')
            assert len(page.evaluate('townStudy.getState().passengers'))==2
        else:
            # Clear the curb in the live game before using the westbound lane.
            walk(-30,-6.66)
            walk(-17,-6.66)
            action()
            action(1)
            assert page.evaluate('townStudy.getState().spill===3')
            walk(-30,-6.66)
            page.keyboard.press('Escape')
            page.click('#pausePanel nav button:last-child')
            assert 'warrant' not in page.inner_text('#caseSheet').lower()
            page.locator('#caseSheet article').filter(has_text='Picture House Alarm').locator('button').click()
            page.click('#decisions button')
            page.reload()
            page.click('#enter')
            page.wait_for_function('townStudy.getState().call===1 && townStudy.getState().team.length===4')
            walk(-30,2.35)
            page.keyboard.press('KeyV')
            page.wait_for_function('townStudy.getState().driving')
            page.keyboard.press('KeyL')
            page.wait_for_function('townStudy.getState().signal===1')
            page.keyboard.press('KeyL')
            page.wait_for_function('townStudy.getState().signal===2')
            page.wait_for_function("townStudy.getState().nearby.some(p=>p.reason==='Siren')")
            page.evaluate('window.walking=true')
            # Wait for both lanes to clear, then steer out from the curb.
            page.wait_for_function("""()=>{const {car,wagon}=townStudy.getState()
              return (car.x<-44||car.x>-14)&&(wagon.x<-38||wagon.x>12)}""")
            parkedCar=page.evaluate("""async ([uturn,padturn])=>{
              const pad={connected:true,mapping:'standard',axes:[0,0,0,0],
                buttons:Array.from({length:17},()=>({pressed:false,value:0}))}
              if(padturn)navigator.getGamepads=()=>[pad]
              function key(code,down){
                if(!padturn)return window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}))
                if(code==='KeyA')pad.axes[0]=down?-1:0
                else pad.buttons[code==='Space'?1:7]={pressed:down,value:down?1:0}
              }
              const car=()=>townStudy.getState().cruiser
              async function until(done){
                for(let i=0;i<300;i++){
                  if(done(car()))return
                  await new Promise(requestAnimationFrame)
                }
                throw Error(JSON.stringify(car()))
              }
              key('KeyW',true)
              if(padturn){
                // Half steering after the stick dead zone. Compare yaw to distance.
                pad.axes[0]=-.675
                await until(c=>c.x>-29.7)
                const ratio=-car().angle*3.6/(car().x+30)
                if(Math.abs(ratio-.5)>.04)throw Error('Steering ratio '+ratio)
              }
              key('KeyA',true)
              await until(c=>Math.abs(c.angle)>=(uturn?3.09:1.53))
              key('KeyA',false)
              if(uturn){
                await until(c=>c.x<-36)
              }else{
                await until(c=>c.z<-.35)
                key('KeyD',true)
                await until(c=>c.angle>=-.05)
                key('KeyD',false)
                await until(c=>c.x>32)
              }
              key('KeyW',false)
              key('Space',true)
              await until(c=>c.speed===0)
              key('Space',false)
              return car()
            }""",['--uturn' in sys.argv or padturn,padturn])
            if '--uturn' in sys.argv or padturn:
                assert not errors,errors
                assert abs(parkedCar['angle'])>3.13 and parkedCar['z']<-2
                print('Station U-turn and brake',parkedCar)
                sys.exit(0)
            page.keyboard.press('KeyV')
            page.wait_for_function('!townStudy.getState().driving')
            print('Cruiser parked',page.evaluate('townStudy.getState().player'),flush=True)
            parked=page.evaluate('townStudy.getState().player')
            # Braking distance varies with frame timing. Clear the rear bumper
            # before turning across the parked car's lane.
            behind=page.evaluate('townStudy.getState().cruiser.x')-4.4
            walk(behind,parked['z'])
            walk(behind,-6.66)
            walk(35,-6.66)
            page.wait_for_function("townStudy.getState().team[3]?.state==='waiting at vehicle'")
            assert page.evaluate('townStudy.getState().signal===0 && townStudy.getState().team.length===4')
            page.evaluate('window.walking=false')
            page.screenshot(path=root/'viewer/town-dist/response.jpg')
            page.evaluate('window.walking=true')
            for stage in [2,3,4,6,7]:
                action()
                assert page.evaluate('townStudy.getState().call')==stage
                if stage==4:
                    page.wait_for_function("townStudy.getState().team[1].activity==='Comply'")
            assert page.evaluate('townStudy.getState().team.length===0')
            assert page.evaluate('townStudy.getState().bags.evidence===2')
            page.wait_for_function("townStudy.getState().motion==='Search'")
            walk(behind,-6.66)
            walk(behind,parked['z'])
            walk(parked['x'],parked['z'])
            action()
            assert page.evaluate('townStudy.getState().call===8')
            page.reload()
            page.click('#enter')
            page.wait_for_function('townStudy.getState().call===8')
            for field in ('x','z','angle'):
                assert abs(page.evaluate('townStudy.getState().cruiser')[field]-parkedCar[field])<.01
            page.keyboard.press('KeyV')
            page.wait_for_function('townStudy.getState().driving')
            page.keyboard.down('KeyS')
            page.wait_for_function('townStudy.getState().cruiser.x < -29')
            page.keyboard.up('KeyS')
            page.wait_for_function('townStudy.getState().cruiser.speed===0')
            page.keyboard.press('KeyV')
            page.wait_for_function('!townStudy.getState().driving && townStudy.getState().nearest')
        action()
        assert page.evaluate('townStudy.getState().call===9')
        if intake:
            walk(-40,-11.6)
            walk(-36.8,-11.6)
            walk(-36.8,-15)
            page.wait_for_function("townStudy.getState().nearest?.includes('Secure intake')")
            page.reload()
            page.click('#enter')
            page.wait_for_function("townStudy.getState().nearest?.includes('Secure intake')")
        else:
            pos=page.evaluate('townStudy.getState().player')
            walk(-26,pos['z'])
            walk(-26,-6.66)
            walk(-30,-6.66)
        page.keyboard.press('KeyE')
        page.wait_for_function('townStudy.getState().indoors')
        walk(-3,3.85)
        action()
        walk(-3,0)
        walk(9,0)
        walk(9,-3.85)
        action()
        assert page.evaluate('townStudy.getState().call===11')
        if traffic:
            action()
            assert page.evaluate('townStudy.getState().call===11')
        action(1)
        assert page.evaluate('townStudy.getState().call===5')
        page.keyboard.press('KeyR')
        page.click('#decisions button')
        if traffic:assert len(page.evaluate('townStudy.getState().history'))==2
        assert 'Arrest' in page.evaluate('townStudy.getState().report')
        assert page.evaluate('townStudy.getState().call===0')
        assert not errors,errors
        page.keyboard.press('KeyI')
        page.wait_for_selector('#placePanel[open]')
        assert 'Cash $65' in page.inner_text('#placeText')
        assert 'Released by court' in page.evaluate('townStudy.getState().report')
        print('Dispatch, driving, arrest, search, transport, booking, court release and report passed')
        b.close()
        sys.exit(0)
    if porch:
        page.wait_for_function('townStudy.getState().doors[0]<-1')
        walk(-30,-6.66)
        walk(20,-6.66)
        walk(20,12.1)
        assert page.evaluate("townStudy.getState().nearby.some(p=>p.x===19 && p.z>10)")
        action()
        walk(3,12.1)
        action()
        page.keyboard.press('Escape')
        page.locator('#caseSheet article').filter(has_text='The Last Delivery').locator('button').click()
        assert page.evaluate("townStudy.getState().tracked==='delivery'")
        page.reload()
        page.click('#enter')
        page.wait_for_function('townStudy.getState().nearest')
        assert page.evaluate("townStudy.getState().tracked==='delivery' && townStudy.getState().porchStep===2")
        action()
        page.keyboard.press('Escape')
        page.click('#pausePanel nav button:nth-child(2)')
        page.locator('#caseSheet article').filter(has_text='The Porch Light').get_by_role('button',name='Track lead').click()
        walk(-30,-6.66)
        walk(-14,-6.66)
        shop(1)
        walk(20,-6.66)
        walk(20,12.1)
        action()
        walk(20,-6.66)
        walk(-30,-6.66)
        action(1)
        assert page.evaluate("townStudy.getState().porchResult.includes('Routine') && townStudy.getState().step===1")
        assert not errors,errors
        print('Porch encounter completed in free exploration')
        b.close()
        sys.exit(0)
    page.keyboard.press('Escape')
    page.wait_for_selector('#pausePanel[open]')
    assert 'The Last Delivery' in page.inner_text('#caseSheet')
    assert page.evaluate("getComputedStyle(document.querySelector('#caseSheet article div')).backgroundImage.includes('data:image/png')")
    assert page.evaluate('townStudy.getState().paused')
    page.click('#resume')
    action()
    page.keyboard.press('Escape')
    page.click('#pausePanel nav button:nth-child(2)')
    notes=page.inner_text('#caseSheet')
    assert 'Delta General' in notes and 'supervisor' not in notes
    page.keyboard.press('Escape')
    page.wait_for_function('!townStudy.getState().paused')
    for x in [-14,3,20,-30]:
        walk(page.evaluate('townStudy.getState().player.x'),-6.66)
        walk(x,-6.66)
        print('At',page.evaluate('townStudy.getState().nearest'),flush=True)
        if x in (-14,3):
            page.keyboard.press('KeyE')
            page.wait_for_function("townStudy.getState().indoors && townStudy.getState().nearest==='Main Street'")
            walk(0,-.8)
            page.wait_for_selector('#talkPrompt:visible')
            if x==3:
                assert page.evaluate("townStudy.getState().nearby.filter(a=>['Eat','Sit'].includes(a.activity)).length===3")
            page.keyboard.press('KeyT')
            page.locator('#decisions button').first.click()
            page.locator('#decisions button').last.click()
            assert ('grocer' if x==-14 else 'truck') in page.inner_text('#placeText')
            page.click('#closePlace')
            page.wait_for_timeout(550)
            page.screenshot(path=root/'viewer/town-dist'/('store.jpg' if x==-14 else 'diner.jpg'))
            action(int(x==-14 and lead=='deputy'))
            if x==-14:
                page.keyboard.press('Escape')
                page.click('#pausePanel nav button:nth-child(2)')
                notes=page.locator('#caseSheet article').first.inner_text()
                assert '2 / 5' in notes and 'Moss Motor' not in notes and 'envelope' not in notes
                assert ('signed statement' in notes)==(lead=='deputy')
                page.screenshot(path=root/'viewer/town-dist/receipt.jpg')
                page.keyboard.press('Escape')
            walk(0,3.75)
            page.keyboard.press('KeyE')
            page.click('#transfer')
            page.wait_for_function('!townStudy.getState().indoors')
            assert page.evaluate('townStudy.getState().player.x')==x
        else:
            action()
            if x==20:
                frame=page.frame_locator('#garage')
                frame.locator('#begin:enabled').click()
                scene=next(f for f in page.frames if 'scene=garage' in f.url)
                scene.evaluate('tick()')
                for i in [0,1]:
                    point=scene.evaluate(f'combatStudy.getState().foes[{i}].screen')
                    page.mouse.move(point['x'],point['y'])
                    page.keyboard.press('x')
                    scene.evaluate('tick(24)')
                    assert scene.evaluate(f'combatStudy.getState().foes[{i}].outcome')=='Surrendered',scene.evaluate('combatStudy.getState().foes')
                page.keyboard.press('Enter')
                scene.evaluate('tick(2)')
                assert scene.evaluate('combatStudy.getState().eli.escort')
                page.keyboard.down('w')
                scene.evaluate('tick(19)')
                page.keyboard.up('w')
                page.keyboard.down('a')
                scene.evaluate('tick(26)')
                page.keyboard.up('a')
                scene.evaluate('tick(40)')
                assert scene.evaluate('combatStudy.getState().eli.safe'),scene.evaluate('combatStudy.getState().eli')
                assert scene.evaluate('combatStudy.getState().result')=='Street secured'
                assert frame.locator('.exitChoice').count()==3
                if '--follow' in sys.argv:
                    frame.locator('.exitChoice').first.click()
                    follow('alley',lead)
                else:
                    frame.locator('#begin').click()
                page.wait_for_function('townStudy.getState().step===4')
    page.wait_for_function('townStudy.getState().indoors')
    walk(-3,4)
    ending=next((int(v.split('=')[1]) for v in sys.argv if v.startswith('--ending=')),1)
    action(ending)
    assert page.evaluate('townStudy.getState().step===5')
    page.get_by_role('button',name='Review other choices').click()
    page.locator('#decisions button').nth(ending).click()
    page.locator('#decisions button').first.click()
    assert page.evaluate('townStudy.getState().step===6')
    assert page.inner_text('#placeTitle')=='Case closed'
    assert 'CHAPTER ONE' in page.inner_text('#placeText')
    page.screenshot(path=root/f'viewer/town-dist/closing-{lead}-{ending}.jpg')
    page.click('#closePlace')
    page.keyboard.press('Escape')
    page.click('#pausePanel nav button:nth-child(2)')
    assert ['county auditor','broken truck','leverage'][ending] in page.inner_text('#caseSheet')
    if '--follow' in sys.argv:assert 'Dock manifest secured' in page.inner_text('#caseSheet')
    assert not errors,errors
    print('Mission completed from Play through Reception')
    b.close()
