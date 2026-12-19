"""Exercise Last Light with the packaged menu, Web Audio and real input handlers."""
from pathlib import Path
from shutil import which
from zipfile import ZipFile
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[3]
with ZipFile(root/'Deputy.zip') as bundle:
    files = {name: bundle.read(name) for name in ('Deputy.html', 'Town.html')}
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(offline=True, viewport={'width':1152, 'height':720})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.route('**/*', lambda r: r.fulfill(body=files[r.request.url.split('?')[0].split('/')[-1]], content_type='text/html'))
    # Drive a fixed clock for the combat screen and omit GPU draws during long runs.
    page.add_init_script("""if(location.search.includes('mission=combat')){
      const queue=[]
      window.requestAnimationFrame=f=>queue.push(f)
      window.tick=(n=1)=>{
        window.stamp??=performance.now()
        while(n--){
          stamp+=62.5
          queue.splice(0).forEach(f=>f(stamp))
        }
      }
      for(const name of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])
        {
          const draw=WebGL2RenderingContext.prototype[name]
          WebGL2RenderingContext.prototype[name]=function(...args){
            if(window.renderFrame)return draw.apply(this,args)
          }
        }
      const start=AudioBufferSourceNode.prototype.start
      window.layers=0
      AudioBufferSourceNode.prototype.start=function(...args){
        if(!this.loop)layers++
        return start.apply(this,args)
      }
    }""")
    page.goto('http://localhost:3456/Deputy.html#investigator')
    page.click('#kitToggle')
    page.select_option('#sidearm','levee')
    page.select_option('#armor','vest')
    page.select_option('#utility','pouch')
    page.click('#kitClose')
    page.click('.topline a[href="#home"]')
    page.click('#combat')
    page.wait_for_selector('body[data-ready=true]')
    assert page.is_disabled('button[data-stage="1"]')
    page.select_option('#objectiveMode','minimal')
    page.click('#begin')
    assert page.locator('#fightGuide').evaluate("e=>getComputedStyle(e).opacity==='0'")
    page.keyboard.press('Tab')
    page.evaluate('tick()')
    assert page.locator('#fightGuide').evaluate("e=>getComputedStyle(e).opacity==='1'")
    state = lambda: page.evaluate('combatStudy.getState()')
    page.wait_for_function('combatStudy.getState().gunfire.decoded===8',polling=100)
    assert state()['actor']=='investigator' and state()['gun']=='Levee'
    assert len(state()['civilians'])==5
    civilian=state()['civilians'][-1]
    page.mouse.click(**civilian['screen'])
    page.evaluate('tick()')
    assert state()['shots']==0 and 'Hold fire' in state()['crowd']['notice']
    page.keyboard.press('z')
    page.evaluate('tick(6);window.renderFrame=true;tick();window.renderFrame=false')
    assert state()['crowd']['directed']>0
    assert any(a['mode']!='Calm' for a in state()['civilians'])
    page.screenshot(path=root/'viewer/town-dist/civilian-warning.jpg')
    page.keyboard.press('Escape')
    page.evaluate('tick()')
    page.click('#again')
    page.evaluate('stamp=performance.now();tick()')
    assert state()['crowd']['directed']==0
    # Follow a real command through arrest, recovery and a backup response.
    point = state()['foes'][0]['screen']
    page.mouse.move(point['x'],point['y'])
    page.keyboard.press('x')
    page.evaluate('tick()')
    assert state()['foes'][0]['outcome']=='Surrendered'
    page.keyboard.down('w')
    page.evaluate('tick(43)')
    page.keyboard.up('w')
    page.keyboard.down('e')
    page.evaluate('tick(13)')
    assert state()['foes'][0]['outcome']=='Detained'
    page.evaluate('tick(13);window.renderFrame=true;tick();window.renderFrame=false')
    page.keyboard.up('e')
    assert state()['foes'][0]['outcome']=='Arrested'
    page.screenshot(path=root/'viewer/town-dist/arrest.jpg')
    assert state()['medical']['kits']==2 and state()['player']['hp']<100
    page.keyboard.down('m')
    page.evaluate('tick(19);window.renderFrame=true;tick();window.renderFrame=false')
    assert 0<state()['medical']['progress']<1
    page.screenshot(path=root/'viewer/town-dist/first-aid.jpg')
    page.evaluate('tick(9)')
    page.keyboard.up('m')
    assert state()['medical']['kits']==1 and state()['player']['hp']==100, state()['medical']
    page.keyboard.press('g')
    page.keyboard.press('b')
    page.evaluate('tick(51)')
    assert state()['police']['partner'] and state()['police']['drops'][0]['secured']=='Officer'
    page.keyboard.press('Escape')
    page.evaluate('tick()')
    page.click('#resources button:text("Evidence")')
    evidence=page.inner_text('#notebook')
    assert all(word in evidence for word in ('Unfiled','June Pike','Compact pistol')),evidence
    page.click('#again')
    page.evaluate('stamp=performance.now();tick()')
    assert state()['medical']['kits']==2 and state()['medical']['used']==0
    assert not state()['police']['drops'] and not state()['police']['partner']
    page.keyboard.press('q')
    page.keyboard.press('h')
    page.evaluate('tick(6)')
    assert state()['gun']=='Levee' and state()['player']['raised']==0
    page.keyboard.press('h')
    page.keyboard.press('f')
    page.evaluate('tick(7)')
    assert state()['player']['light'] and state()['player']['raised']==1
    point = state()['foes'][0]['screen']
    page.mouse.click(point['x'],point['y'])
    page.evaluate('tick()')
    assert state()['hits']==1 and state()['gunfire']['played']>0
    page.keyboard.press('r')
    page.evaluate('tick()')
    assert state()['player']['reload']>0
    page.keyboard.press('Escape')
    page.evaluate('tick(25)')
    assert state()['paused'] and state()['player']['ammo']==7
    page.click('#begin')
    page.evaluate('stamp=performance.now();tick(25)')
    assert state()['player']['reserve']==7
    assert state()['player']['ammo']==8
    page.evaluate('tick(450)')
    assert not page.is_visible('#nextFight')
    assert state()['result']=='Officer down' and state()['paused']
    page.click('#begin')
    page.evaluate('stamp=performance.now();tick()')
    assert state()['player']['hp']==100 and state()['shots']==0
    page.keyboard.down('c')
    page.evaluate('tick(5)')
    assert state()['player']['crouch']
    page.keyboard.up('c')
    page.keyboard.press('Escape')
    page.evaluate('tick()')
    page.click('#again')
    page.evaluate('stamp=performance.now();tick()')
    for i in range(87):
        if i==21:
            page.keyboard.down('d')
        if i==54:
            page.keyboard.up('d')
        if i==55:
            page.keyboard.down('w')
        foe = state()['foes'][0 if i<23 else 2 if i<68 else 1]
        if (6<i<21 or 48<i<68 or i>71) and foe['hp']:
            page.mouse.click(foe['screen']['x'],foe['screen']['y'])
        page.evaluate('tick()')
    page.keyboard.up('w')
    page.keyboard.press('Enter')
    page.evaluate('tick(20)')
    assert state()['result']=='Street secured', state()
    assert state()['paused'] and not errors, errors
    assert state()['stage']==0 and not state()['props']
    for stage in (1,2):
        page.click('#nextFight')
        page.evaluate('stamp=performance.now();tick()')
        assert state()['stage']==stage and len(state()['props'])==9
        if stage==1:
            glass=next(p for p in state()['props'] if p['material']=='glass')
            page.mouse.click(**glass['screen'])
            page.evaluate('tick()')
            assert state()['foes'][2]['mode']=='Reaching'
            assert len(state()['props'])==8 and state()['shake']>0
            page.evaluate('tick(6)')
            barrel=next(p for p in state()['props'] if p['material']=='metal')
            page.mouse.click(**barrel['screen'])
            page.evaluate('tick(4)')
            assert next(p for p in state()['props'] if p['material']=='metal')['z']<barrel['z']
            page.keyboard.press('q')
            page.evaluate('tick(12)')
            assert state()['gun']=='Delta' and state()['player']['ammo']==12
            page.keyboard.press('q')
            page.evaluate('tick(12)')
            assert state()['gun']=='Levee' and state()['player']['ammo']==6
            page.keyboard.press('Escape')
            page.evaluate('tick()')
            assert not page.is_visible('#nextFight')
            page.click('#again')
            page.evaluate('stamp=performance.now();tick()')
            assert len(state()['props'])==9
        else:
            page.keyboard.press('Escape')
            page.evaluate('tick()')
            page.check('#calm')
            page.click('#begin')
            page.evaluate('stamp=performance.now();tick()')
            page.keyboard.press('f')
            # Both glass panes lie on one line. Aim between them to graze the car.
            left,right=[p['screen'] for p in state()['props'] if p['material']=='glass']
            page.mouse.click(**{k:left[k]+.36*(right[k]-left[k]) for k in left})
            page.evaluate('tick();window.renderFrame=true;tick();window.renderFrame=false')
            assert state()['foes'][2]['mode']=='Movement'
            assert state()['deflections']>=1 and state()['shake']==0
            page.screenshot(path=root/'viewer/town-dist/ricochet.jpg')
            page.evaluate('tick(162)')
            assert len(state()['foes'])==4 and state()['foes'][-1]['role']=='Enforcer'
            page.keyboard.press('Escape')
            page.evaluate('tick()')
            page.click('#again')
            page.evaluate('stamp=performance.now();tick()')
            fuel=next(p for p in state()['props'] if p.get('fuel'))
            page.mouse.click(**fuel['screen'])
            page.evaluate('tick(5)')
            assert any(p.get('fuse') for p in state()['props']),state()['props']
            page.evaluate('tick(23);window.renderFrame=true;tick();window.renderFrame=false')
            assert not any(p.get('fuel') for p in state()['props'])
            assert 'Explosion' in state()['crowd']['notice']
            assert state()['shake']==0 and not errors,errors
            page.screenshot(path=root/'viewer/town-dist/blast.jpg')
            page.keyboard.press('Escape')
            page.evaluate('tick()')
            page.click('#again')
            page.evaluate('stamp=performance.now();tick()')
            assert any(p.get('fuel') and not p.get('fuse') for p in state()['props'])
        if stage==1:
            page.evaluate("""()=>{
              const c=document.querySelector('#townCanvas')
              for(let i=0;i<24;i++){
                const f=combatStudy.getState().foes[0]
                if(f.outcome)break
                c.dispatchEvent(new PointerEvent('pointerdown',{clientX:f.screen.x,clientY:f.screen.y,bubbles:true}))
                tick()
              }
              window.dispatchEvent(new PointerEvent('pointerup'))
              window.renderFrame=true;tick();window.renderFrame=false
            }""")
            assert state()['foes'][0]['outcome']=='Surrendered'
            page.screenshot(path=root/'viewer/town-dist/surrender.jpg')
            page.keyboard.press('Escape')
            page.evaluate('tick()')
            page.click('#again')
            page.evaluate('stamp=performance.now();tick()')
        page.evaluate("""()=>{
          const canvas=document.querySelector('#townCanvas')
          for(let i=0;i<320;i++){
            const s=combatStudy.getState()
            if(s.paused)break
            if(s.police.clear)canvas.dispatchEvent(new KeyboardEvent("keydown",{code:"Enter",bubbles:true}))
            if([28,112,200].includes(i))canvas.dispatchEvent(new KeyboardEvent('keydown',{code:i===112?'KeyA':'KeyD',bubbles:true}))
            if([55,151,232].includes(i))canvas.dispatchEvent(new KeyboardEvent('keyup',{code:i===151?'KeyA':'KeyD',bubbles:true}))
            if(!s.player.ammo&&!s.player.reload)canvas.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR',bubbles:true}))
            const f=s.foes.find(f=>f.hostile&&f.mode!=='Flee')
            if(f)canvas.dispatchEvent(new PointerEvent('pointerdown',{clientX:f.screen.x,clientY:f.screen.y,bubbles:true}))
            tick()
          }
        }""")
        assert not errors,errors
        assert state()['result']=='Street secured', state()
    assert not page.is_visible('#nextFight')
    assert state()['cleared']==3
    with page.expect_download() as exported:
        page.click('#saveFile')
    save_path=exported.value.path()
    current_url=page.url
    page.reload()
    page.wait_for_selector('body[data-ready=true]')
    assert state()['stage']==2 and state()['cleared']==3
    assert len(state()['inventory'])==3
    assert page.locator('#resources button').all_text_contents()==['Cash','Product','Evidence','Gear','Fuel']
    page.click('#resources button:text("Evidence")')
    assert 'Unfiled' not in page.inner_text('#notebook')
    page.click('button[data-stage="0"]')
    assert state()['stage']==0 and len(state()['inventory'])==1
    page.click('button[data-stage="2"]')
    page.select_option('#startGun','Reed')
    assert state()['gun']=='Reed'
    page.evaluate('window.renderFrame=true;tick();window.renderFrame=false')
    for group in ('#stageList','#resources'):
        colors=page.locator(group+' button').evaluate_all("bs=>bs.map(b=>getComputedStyle(b).backgroundColor)")
        assert colors[0]==colors[1] and colors[0]!=colors[2 if group=='#stageList' else 3],colors
    page.screenshot(path=root/'viewer/town-dist/inventory.jpg')
    page.click('#begin')
    page.keyboard.press('i')
    page.evaluate('tick()')
    assert state()['paused'] and page.is_visible('#locker')
    page.keyboard.press('i')
    page.evaluate('tick()')
    assert not state()['paused']
    page.goto(current_url.replace('actor=investigator','actor=deputy'))
    page.wait_for_selector('body[data-ready=true]')
    assert state()['cleared']==0 and state()['stage']==0
    page.set_input_files('#saveInput',save_path)
    page.wait_for_function("document.querySelector('#saveStatus').textContent.includes('skipped')",polling=50)
    assert state()['cleared']==0
    # Simulate a fresh installation inside the isolated test browser.
    page.evaluate("localStorage.removeItem('delta.combat.v1.investigator')")
    page.goto(current_url)
    page.wait_for_selector('body[data-ready=true]')
    assert state()['cleared']==0
    page.set_input_files('#saveInput',save_path)
    page.wait_for_function('combatStudy.getState().cleared===3',polling=50)
    assert state()['stage']==2 and len(state()['inventory'])==3
    assert not errors,errors
    browser.close()
    print('Packaged combat passed')
