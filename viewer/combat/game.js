import {box} from '../fleet/parts.js'
import {equipment} from '../people/equipment.js'
import {supplies} from './sidearm.js'
import * as T from 'three'
import {crew,hostile} from './suspects.js'
import {prepare} from '../people/models.js'
import {makeWeather} from '../town/weather.js'
import {TownAudio} from '../town/audio.js'
import {KeyboardInput} from '../town/input.js'
import {encounter,pistols} from './encounter.js'
import {street,ballistics} from './scene.js'
import {fighter} from './actor.js'
import './style.css'

const $=id=>document.getElementById(id)
const projected=new T.Vector3()
export async function combat(scene,renderer,world,loadModels){
  document.body.classList.add('fight')
  const params=new URLSearchParams(location.search)
  const kit={cool:params.get('lamp')==='cool',actor:params.get('actor')==='investigator'?'investigator':'deputy',vest:params.get('armor')==='vest',pouch:params.get('utility')==='pouch'}
  const gun=Object.hasOwn(pistols,params.get('sidearm'))?pistols[params.get('sidearm')]:pistols.delta
  const officer=kit.actor==='deputy'?'Deputy':'Investigator'
  const dest=document.documentElement.hasAttribute('data-offline')?'Deputy.html':'index.html'
  document.title='Last Light · Mississippi Delta'
  document.body.insertAdjacentHTML('beforeend',`
    <div id="combatUI" hidden>
      <div id="damage"></div>
      <section class="post"><small>Bayou Main Street</small><strong id="missionName">Last Light</strong><span id="remaining"></span></section>
      <section class="life"><small>${officer}${kit.vest?' · vest':''}</small><div><b id="health">100</b> HP</div><div class="track"><div id="healthFill"></div></div><div id="condition"></div><div id="kits"></div></section>
      <section class="ammo"><small id="weapon"></small><div><b id="rounds"></b> / <span id="reserve"></span> spare</div><div id="statusText"></div></section>
      <div class="legend">X COMMAND · B BACKUP · HOLD E CUFF · G SECURE WEAPON · M FIRST AID · ESC CONTROLS</div>
      <div id="radioUnit"></div><div id="custody"><span id="dispatchText"></span><b id="policeAction"></b><span id="handoff"></span></div>
      <div id="cross"></div>
    </div>
    <section id="introFight">
      <small id="fightTag">Mississippi Delta &nbsp; / &nbsp; Combat demo</small>
      <h1 id="fightTitle">Last Light</h1>
      <p id="brief">Main Street has been evacuated. Three armed suspects are outside Magnolia Diner. Use the parked cars and crates for cover. Dodge or duck when you see AIM.</p>
      <small id="kitName">${officer} · ${gun.name} · ${gun.mag} rounds</small>
      <div class="keys">WASD &nbsp; Move &nbsp; · &nbsp; Shift &nbsp; Run &nbsp; · &nbsp; C &nbsp; Crouch<br>Mouse &nbsp; Aim &nbsp; · &nbsp; Click or hold &nbsp; Fire<br>R Reload · H Draw / holster · F Light<br>Q Switch after first win · Esc Pause<br>X Order surrender · B Backup<br>Hold E nearby to cuff · G Secure weapon<br>Hold M First aid · Hold T Aid suspect<br>Enter hands off a cleared scene.<br>Walk over AMMO and AID cases to resupply.</div>
      <label>Sound <input id="fightVolume" type="range" min="0" max="100" value="38"></label>
      <label><input type="checkbox" id="calm"> Reduced flashes and shake</label>
      <button id="begin" disabled>Preparing Main Street…</button>
      <button id="nextFight" hidden></button>
      <button id="again" hidden>Restart encounter</button>
      <a href="${dest}">Main menu</a>
    </section>`)
  const audio=new TownAudio(),keys=new KeyboardInput()
  // Only use an installed voice. Captions and the radio cue work offline everywhere.
  const speech=window.speechSynthesis
  function issueOrder(){
    const voice=speech?.getVoices().find(v=>v.localService&&v.lang.startsWith('en'))
    if(!voice||!audio.volume||!window.SpeechSynthesisUtterance)return
    const line=new SpeechSynthesisUtterance('Police! Drop the weapon!')
    line.voice=voice;line.volume=audio.volume;line.rate=1.12
    speech.cancel();speech.speak(line)
  }
  const canvas=renderer.domElement
  const missions=[
    {title:'Last Light'},
    {title:'Broken Freight',tip:'Break the crate stacks and glass screens to open firing lanes. Watch for flanking and hands raised in surrender.'},
    {title:'Hard Angles',tip:'Glancing hits on cars, drums and masonry now ricochet. The boss can call in one more suspect.'}
  ]
  let stage=0,shake=0,deflections=0
  const resetStreet=street(scene,world)
  let solids=resetStreet(stage)
  const camera=new T.OrthographicCamera(-12,12,7,-7,.1,220)
  const offset=new T.Vector3(2.5,22,15),yaw=Math.atan2(offset.x,offset.z)
  const weather=makeWeather(scene,renderer,world,audio,()=>{})
  $('calm').checked=matchMedia('(prefers-reduced-motion: reduce)').matches
  $('fightVolume').oninput=()=>{audio.volume=Number($('fightVolume').value)/100}
  const sources=await loadModels()
  const hero=fighter(scene,sources[Number(kit.actor==='investigator')],null,kit)
  const other=kit.actor==='deputy'?'investigator':'deputy'
  const partner=fighter(scene,sources[Number(other==='investigator')],null,{actor:other,vest:true})
  const drops=crew.map(c=>{
    const model=equipment(c.gun)
    model.rotation.x=Math.PI/2
    scene.add(model)
    const label=document.createElement('span')
    label.className='ammoLabel evidence'
    label.textContent='WEAPON'
    $('combatUI').append(label)
    return {model,label}
  })
  // prepare replaces skin geometry on the templates, after cloning the lead.
  for(const src of sources)prepare(src.scene)
  const opponents=crew.map(c=>fighter(scene,sources[c.base],c,kit))
  const models=[hero,...opponents]
  const markers=opponents.map(()=>{
    const line=document.createElement('div')
    line.className='warning'
    $('combatUI').append(line)
    const tag=document.createElement('div')
    tag.className='foe'
    tag.innerHTML='<span></span><i><u></u></i>'
    $('combatUI').append(tag)
    return {tag,line}
  })
  const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),-1.18)
  const cursor=new T.Vector2(),aim=new T.Vector3()
  let firing=false,tap=false,paused=true,clock=0,hit=0,ending=0,last=0,redraw=true
  let game=encounter(solids,gun,kit.vest,0,kit.pouch)
  const cases=game.state.medical.supplies.map(p=>{
    const bag=new T.Group()
    bag.position.set(p.x,.09,p.z)
    box(bag,0x246156,0,.14,0,.68,.31,.44,.05)
    box(bag,0x548875,0,.30,0,.68,.06,.44,.02)
    for(const side of [-1,1])box(bag,0x1b322f,side*.23,.16,0,.053,.34,.45)
    box(bag,0xf8f0ce,0,.34,0,.28,.018,.082)
    box(bag,0xf8f0ce,0,.34,0,.082,.018,.28)
    scene.add(bag)
    const label=document.createElement('span')
    label.className='ammoLabel aid';label.textContent='AID'
    $('combatUI').append(label)
    return {bag,label}
  })
  const supply=supplies(scene,audio)
  const labels=game.state.pickups.map(()=>{
    const label=document.createElement('span')
    label.className='ammoLabel';label.textContent='AMMO'
    $('combatUI').append(label)
    return label
  })
  const effects=ballistics(scene,audio,()=>$('calm').checked)
  function resize(){
    renderer.setPixelRatio(Math.min(1.35,devicePixelRatio))
    renderer.setSize(innerWidth,innerHeight)
    const height=Math.max(17.6,25*innerHeight/innerWidth)
    camera.top=height/2;camera.bottom=-height/2
    camera.right=camera.top*innerWidth/innerHeight;camera.left=-camera.right
    camera.updateProjectionMatrix()
    redraw=true
  }
  resize();window.addEventListener('resize',resize)
  function screen(a,y){
    projected.set(a.x,y,a.z).project(camera)
    return {x:(projected.x+1)*innerWidth/2,y:(1-projected.y)*innerHeight/2}
  }
  function pointer(e){
    cursor.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight)
  }
  canvas.addEventListener('pointermove',pointer)
  canvas.addEventListener('pointerdown',e=>{
    if(e.button||paused||game.state.result)return
    pointer(e);tap=true;firing=true
  })
  window.addEventListener('pointerup',e=>{if(!e.button)firing=false})
  window.addEventListener('pointercancel',()=>{firing=false})
  canvas.addEventListener('contextmenu',e=>e.preventDefault())
  function panel(end=false){
    paused=true;keys.clear();keys.disabled=true;tap=firing=false
    audio.level(true);speech?.cancel()
    const s=game.state
    $('introFight').hidden=false;$('combatUI').hidden=true
    $('kitName').textContent=officer+' · '+s.weapons.join(' / ')
    $('fightTitle').textContent=end?s.result:'Paused'
    const count=outcome=>s.foes.filter(f=>f.outcome===outcome).length
    const secured=s.police.drops.filter(d=>d.secured).length
    const outstanding=count('Surrendered')+count('Detained')
    $('brief').textContent=end?
      (count('Arrested')+' arrested · '+s.foes.filter(f=>!f.hp).length+' down · '+count('Escaped')+' escaped · '+
       outstanding+(s.player.hp?' handed off':' awaiting custody')+' · '+secured+'/'+s.police.drops.length+' weapons secured · '+
       s.foes.filter(a=>a.stable).length+' stabilized · '+s.medical.used+' kits used · '+s.hits+' hits from '+s.shots+' shots · '+s.elapsed.toFixed(1)+' seconds'):
      'Take cover during reloads. A red AIM warning means a suspect has lined up a shot.'
    $('introFight').querySelector('.keys').hidden=end
    $('begin').textContent=end?'Play again':'Resume'
    $('again').hidden=end
    const next=missions[stage+1]
    const unlocked=end&&s.result==='Street secured'&&next
    $('nextFight').hidden=!unlocked
    if(unlocked){
      $('nextFight').textContent='Next · '+next.title
      $('brief').textContent+=' — '+next.tip+' Q switches pistols.'
    }
  }
  function play(reset){
    if(reset){
      effects.clear();supply.clear()
      solids=resetStreet(stage)
      game=encounter(solids,gun,kit.vest,stage,kit.pouch);ending=hit=shake=deflections=0
      $('missionName').textContent=missions[stage].title
      document.title=missions[stage].title+' · Mississippi Delta'
      $('nextFight').hidden=true
      effects.tick(1)
    }
    $('introFight').hidden=true;$('combatUI').hidden=false
    keys.clear();keys.disabled=false;paused=false
    canvas.tabIndex=0;canvas.focus()
    audio.start().catch(()=>{})
    last=performance.now()
  }
  $('begin').onclick=()=>play(!!game.state.result)
  $('nextFight').onclick=()=>{
    if(!paused||game.state.result!=='Street secured'||!missions[stage+1])return
    stage++
    play(true)
  }
  $('again').onclick=()=>play(true)
  $('begin').textContent='Start encounter';$('begin').disabled=false
  for(const ev of ['blur','visibilitychange'])window.addEventListener(ev,()=>{
    if(!paused&&(ev==='blur'||document.hidden))panel(!!game.state.result)
  })
  function update(now){
    requestAnimationFrame(update)
    const dt=Math.min(.065,Math.max(0,(now-last)/1000));last=now
    if(paused&&!redraw)return
    redraw=false
    const {player,foes}=game.state
    const center=new T.Vector3(player.x*.08,0,-1.6+player.z*.055)
    camera.position.copy(center).add(offset)
    camera.lookAt(center);camera.updateMatrixWorld()
    if(!paused){
      if(keys.consume('Escape')){panel(!!game.state.result);return}
      clock+=dt;hit=Math.max(0,hit-dt)
      ray.setFromCamera(cursor,camera);ray.ray.intersectPlane(plane,aim)
      if(!game.state.result){
        game.step(dt,{...keys.read(yaw),aim,fire:tap||firing,reload:keys.consume('KeyR'),
          heal:keys.keys.has('KeyM'),assist:keys.keys.has('KeyT'),
          order:keys.consume('KeyX'),backup:keys.consume('KeyB'),cuff:keys.keys.has('KeyE'),
          recover:keys.consume('KeyG'),finish:keys.consume('Enter'),holster:keys.consume('KeyH'),light:keys.consume('KeyF'),switchGun:keys.consume('KeyQ'),crouch:keys.keys.has('KeyC')})
        tap=false
      }else{
        ending+=dt
        for(const a of [player,...foes]){a.kick=0;a.pace=0;if(!a.hp)a.down+=dt}
        game.state.events.length=0
        if(ending>.86){panel(true);return}
      }
    }
    const ambience=weather.update(clock,dt,player,.34,.52,$('calm').checked,false)
    audio.update(clock,.34,.52,0,ambience.train)
    const units=[player,...foes]
    models.forEach((model,i)=>{
      model.pivot.visible=!!units[i]&&units[i].outcome!=='Escaped'
      if(model.pivot.visible)model.pose(units[i],dt)
    })
    const police=game.state.police
    partner.pivot.visible=!!police.partner
    if(police.partner)partner.pose(police.partner,dt)
    for(const m of markers.slice(foes.length))m.tag.hidden=m.line.hidden=true
    for(const b of solids){
      if(!b.barrel)continue
      b.mesh.position.set(b.x,0,b.z)
      b.mesh.rotation.y=b.yaw
    }
    supply.tick(dt,game.state.pickups)
    effects.tick(dt)
    const allowShake=stage>0&&!$('calm').checked
    shake=allowShake?shake*Math.exp(-16*dt):0
    for(const event of game.state.events){
      if(event.type!=='shot'){
        if(event.type==='treated')audio.chirp(630,.25,1.5,1.5)
        else if(event.type==='order')issueOrder()
        else if(event.type==='cuffs'){audio.noise(.095,5300,.45);audio.chirp(1730,.09,1.5)}
        else if(event.type==='radio')audio.chirp(720,.1,1.4)
        else if(event.type==='backup'){audio.chirp(410,.32,2.2);audio.chirp(625,.27,1.8)}
        else if(event.type==='leather')audio.noise(.19,980,.21)
        else audio.chirp(({ready:840,reload:510,pickup:1180,empty:235})[event.type],.12,1.65)
        continue
      }
      const own=event.a===player
      if(own)supply.eject(hero.muzzle,player)
      if(own&&event.end.hit)hit=.135
      effects.emit(models[units.indexOf(event.a)].muzzle,event.path,own,own?player.gun.pitch:.78,stage)
      deflections+=event.path.length-1
      if(allowShake)shake=Math.max(shake,own?.085*player.gun.impulse:event.end.hit?.17:.026)
    }
    game.state.events.length=0
    // Keep the aim ray stable. Apply recoil only to the rendered view and labels.
    if(shake>.002){
      camera.position.x+=shake*Math.sin(clock*119)
      camera.position.z+=shake*Math.cos(clock*93)
      camera.updateMatrixWorld()
    }
    foes.forEach((a,i)=>{
      const {tag:marker,line}=markers[i],pt=screen(a,2.15)
      line.hidden=!a.hp||!a.wind
      if(!line.hidden){
        const start=screen(a,1.18)
        const dx=Math.sin(a.lock),dz=Math.cos(a.lock)
        const end=screen({x:a.x+dx,z:a.z+dz},1.18)
        line.style.left=start.x+'px';line.style.top=start.y+'px'
        line.style.transform='rotate('+Math.atan2(end.y-start.y,end.x-start.x)+'rad)'
        line.style.opacity=1-a.wind*.8
      }
      marker.hidden=(!a.hp&&!police.clear)||a.outcome==='Escaped'
      if(!a.hp){
        const low=screen(a,.67)
        marker.style.left=low.x+'px';marker.style.top=low.y+'px'
        marker.classList.add('safe')
        marker.firstChild.textContent=a.stable?'STABLE':'INJURED'
        return
      }
      marker.classList.toggle('safe',!!a.outcome||a.mode==='Flee')
      marker.style.left=pt.x+'px';marker.style.top=pt.y+'px'
      marker.querySelector('u').style.width=a.hp+'%'
      marker.firstChild.textContent=a.wind?'AIM':a.hurt?'HIT':
        a.mode==='Move'||a.mode==='Watch'?(i===1?'BOSS':''):a.mode.toUpperCase()
    })
    for(const [i,{model,label}] of drops.entries()){
      const d=police.drops.find(d=>d.id===i)
      model.visible=!!d&&!d.secured
      label.hidden=!model.visible
      if(!model.visible)continue
      model.position.set(d.x,Math.abs(d.z)>5.45?.27:.105,d.z)
      const pt=screen(d,.1)
      label.style.left=pt.x+'px';label.style.top=(pt.y+21)+'px'
    }
    const radio=$('radioUnit')
    radio.hidden=!police.partner
    if(police.partner){
      const pt=screen(police.partner,2.12)
      radio.style.left=pt.x+'px';radio.style.top=pt.y+'px'
      radio.textContent='BACKUP'
    }
    const med=game.state.medical
    cases.forEach(({bag,label},i)=>{
      const p=med.supplies[i],pt=screen(p,.54)
      bag.visible=!p.taken;label.hidden=p.taken
      label.style.left=pt.x+'px';label.style.top=pt.y+'px'
    })
    const critical=player.hp<=30
    $('condition').textContent=!player.hp?'DOWN':(critical?'NO SPRINT':player.hp<100?'WOUNDED':'HEALTHY')+
      (med.bleeding&&!police.clear?' · BLEEDING':'')
    $('kits').textContent='M · FIRST AID  × '+med.kits
    $('healthFill').style.background=critical?'#ff755b':med.bleeding?'#ffab62':'#efca8f'
    $('dispatchText').textContent=med.time?med.notice:police.time?police.notice:police.eta?'Backup · '+police.eta.toFixed(1)+'s':''
    $('policeAction').textContent=med.prompt||[police.prompt,med.available].filter(Boolean).join(' · ')
    $('handoff').textContent=police.clear?'Street clear · Enter to hand off and finish':''
    $('health').textContent=player.hp
    $('healthFill').style.width=player.hp+'%'
    $('remaining').textContent=foes.filter(a=>hostile(a)&&a.mode!=='Flee').length+' / '+foes.length+' HOSTILES'
    $('rounds').textContent=player.ammo
    labels.forEach((label,i)=>{
      const p=game.state.pickups[i],pt=screen(p,.56)
      label.hidden=p.taken
      label.style.left=pt.x+'px';label.style.top=pt.y+'px'
    })
    $('reserve').textContent=player.reserve
    $('weapon').textContent=player.gun.name+(stage?' · Q switch':'')+(player.light?' · Light':'')
    $('statusText').textContent=player.action==='lower'?'HOLSTERING':player.action?'DRAWING':
      !player.raised?'H · DRAW':player.reload?'RELOADING '+player.reload.toFixed(1)+' s':
      !player.ammo?(player.reserve?'SLIDE LOCK · R RELOAD':'EMPTY · FIND AMMO'):
      player.crouch?'CROUCHED':player.pace>4?'RUNNING':'R · RELOAD'
    $('cross').style.setProperty('--spread',1+player.spread*9)
    $('cross').style.left=(cursor.x+1)*50+'%'
    $('cross').style.top=(1-cursor.y)*50+'%'
    $('cross').classList.toggle('hit',hit>0)
    $('damage').style.opacity=$('calm').checked?0:Math.min(1,player.hurt*3)
    canvas.style.cursor=paused?'default':'none'
    renderer.render(scene,camera)
  }
  document.body.dataset.ready='true'
  requestAnimationFrame(update)
  window.combatStudy={getState:()=>({
    medical:game.state.medical,police:game.state.police,stage,shake,deflections,mission:missions[stage].title,
    props:solids.filter(b=>b.mesh).map(b=>({material:b.material,x:b.x,z:b.z,screen:screen(b,1.18)})),
    pickups:game.state.pickups.map(p=>({...p})),paused,actor:kit.actor,gun:game.state.player.gun.name,player:{...game.state.player},result:game.state.result,
    shots:game.state.shots,hits:game.state.hits,elapsed:game.state.elapsed,
    foes:game.state.foes.map(a=>({...a,hostile:hostile(a),screen:screen(a,1.18)}))
  })}
}
