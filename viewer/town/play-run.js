import {shift} from './shift.js'
import {balance} from './accounts.js'
import {district} from './living.js'
import {caseFile} from './case-file.js'
import {residentFactory} from './residents.js'
import {members} from '../people/crews.js'
import {witness} from './pressure.js'
import {runSave,capacity,load,footPatrol} from './run-save.js'
import {box} from '../fleet/parts.js'
import * as T from 'three'
import {swampRun,road} from './run.js'
import {causeway} from './causeway.js'
import {duffel} from './duffel.js'
import {KeyboardInput} from './input.js'
import {fighter} from '../combat/actor.js'
import {pistols} from '../combat/encounter.js'
import {vehicle,fleet} from '../fleet/vehicles.js'
import {TownAudio} from './audio.js'

export async function playRun(scene,renderer,loadModels){
  const canvas=renderer.domElement
  const ui=document.createElement('section')
  ui.id='swampRun'
  ui.innerHTML='<header><a href="?">‹ EXPLORE TOWN</a> SWAMP RUN <small id="cargo"></small></header><aside id="stores"><div class="eyebrow">DEPUTY · STORAGE</div><div id="stationStock"></div><div id="houseStock"></div><small id="saveNotice"></small></aside><footer><div class="eyebrow" id="route"></div><strong id="prompt">Preparing the causeway…</strong><small id="tips"></small></footer>'
  document.body.replaceChildren(canvas,document.querySelector('.vignette'),ui)
  const file=caseFile(ui)
  const params=new URLSearchParams(location.search)
  params.delete('mission')
  ui.querySelector('a').href='?'+params
  document.title='Swamp Run · Mississippi Delta'
  const camera=new T.PerspectiveCamera(42,1,.08,90)
  function resize(){
    camera.aspect=innerWidth/innerHeight
    camera.updateProjectionMatrix()
    renderer.setSize(innerWidth,innerHeight)
  }
  resize()
  window.addEventListener('resize',resize)
  const actor=params.get('actor')==='investigator'?'investigator':'deputy'
  const duty=shift(actor,false)
  ui.querySelector('#stores .eyebrow').textContent=actor.toUpperCase()+' · STORAGE'
  const life=district(actor)
  window.addEventListener('pagehide',life.save)
  const light=causeway(scene)
  const cruiser=vehicle(fleet[0])
  scene.add(cruiser.root)
  const lid=new T.Group()
  lid.position.set(-1.68,.96,0)
  cruiser.root.add(lid)
  box(cruiser.root,0x191619,-1.96,.945,0,.56,.015,1.39)
  box(lid,0x473931,-.29,.02,0,.58,.055,1.42,.025)
  const [lead,other]=await loadModels()
  const deputy=fighter(scene,actor==='deputy'?lead:other,null,{actor})
  const patrol=fighter(scene,actor==='deputy'?other:lead,null,{actor:actor==='deputy'?'investigator':'deputy',vest:true})
  patrol.pivot.traverse(n=>{if(n.isMesh)n.castShadow=true})
  deputy.pivot.traverse(n=>{if(n.isMesh)n.castShadow=true})
  const resident=residentFactory([lead,other])
  const mechanic=resident(5,scene),lookout=resident(members[1],scene),scout=resident(members[9],scene)
  const pack=duffel(scene)
  const input=new KeyboardInput('run'),audio=new TownAudio()
  const $=id=>document.getElementById(id)
  window.addEventListener('keydown',()=>audio.start().catch(()=>{}),{once:true})
  const save=runSave(undefined,actor)
  const restart=()=>{
    const ledger=save.ledger
    if(duty.bags.street>=65)ledger.pressure.kings=Math.max(65,ledger.pressure.kings)
    if(duty.bags.suspicion>=60)ledger.pressure.law=Math.max(65,ledger.pressure.law)
    return swampRun(ledger,next=>{
      const before=save.ledger
      save.commit(next)
      if(save.status!=='Saved locally')return
      if(next.house>before.house)duty.transact('delivery')
      if(next.losses>before.losses)duty.transact('loss')
    })
  }
  let reviewing=false
  let run=restart(),last=performance.now(),time=0,paused=false,zoom=0
  window.addEventListener('blur',()=>{paused=true;audio.level(true)})
  canvas.tabIndex=0;canvas.focus()
  function frame(now){
    requestAnimationFrame(frame)
    const dt=Math.min(.06,Math.max(.001,(now-last)/1000))
    last=now
    const escape=input.consume('Escape')
    if(input.consume('KeyJ')||escape&&reviewing){
      reviewing=file.toggle(run.state.ledger.pressure)
      input.clear();audio.level(reviewing||paused)
    }else if(escape){
      paused=!paused;input.clear();audio.level(paused)
    }
    if(reviewing)return
    if(paused){$('prompt').textContent='Paused · Esc to resume';return}
    if(input.consume('KeyR')){run=restart();zoom=0}
    time+=dt
    const s=run.state,{player,bag,car}=s
    const prev=s.task
    run.step(dt,{...input.read(0),talk:input.consume('KeyT'),recover:input.consume('KeyF'),pack:input.consume('KeyG'),drop:input.consume('KeyB'),
      transfer:input.consume('KeyE'),enter:input.consume('KeyV'),route:input.consume('KeyA')?'Main Street':input.consume('KeyD')?'Swamp road':'',
      go:input.keys.has('KeyW'),brake:input.keys.has('KeyS')})
    if(prev!==s.task)audio.noise(.19,930,.21)
    const t=s.task,p=t?.progress??0
    lid.rotation.z=t?.to==='trunk'?1.36*(T.MathUtils.smoothstep(p,0,.22)-T.MathUtils.smoothstep(p,.83,1)):0
    const lifting=t?.to==='carried'
    const lift=lifting?T.MathUtils.smoothstep(p,bag.cash?.12:.47,1):1-p
    if(lifting&&!bag.cash&&p>=.36&&p-dt/t.duration<.36)audio.noise(.29,4200,.11)
    const storing=t?.to==='trunk'||t?.to==='station'
    const bend=storing?0:1-lift
    mechanic.update(dt,witness.x,witness.z,Math.atan2(player.x-witness.x,player.z-witness.z),s.reportIn?'Talk':'Idle',.02)
    lookout.update(dt,10,-2.6,-.8,'Idle',.02)
    scout.update(dt,17,10.2,-.8,'Idle',.04)
    patrol.pivot.visible=car.x<7
    if(patrol.pivot.visible)patrol.pose({x:footPatrol+.55,z:1.65,heading:-Math.PI/2,pace:0,
      gun:pistols.delta,raised:0,hp:100,ammo:12,down:0,kick:0,hurt:0},dt)
    deputy.pivot.visible=!s.driving
    if(!s.driving)deputy.pose({...player,gun:pistols.delta,raised:0,hp:100,ammo:12,down:0,kick:0,hurt:0,
      pace:player.pace>2?4.1:player.pace,crouch:!!t&&bend>.4,
      packing:storing?{lift:.77,bend:1,zip:0}:t?{lift,bend,zip:lifting&&!bag.cash?.16*Math.sin(p*12):0}:null},dt)
    pack(s,deputy.pivot,time)
    cruiser.root.position.set(car.x,.04,car.z)
    cruiser.root.rotation.y=-Math.atan2(road(car.x+.1,s.route==='Swamp road')-car.z,.1)
    const sky=life.advanceSky(dt)
    cruiser.update(time,car.speed,dt,sky.night,false,false)
    light(car.x,time,dt,sky,life.rain,s.driving?car:player)
    audio.engine(time,car.speed,s.driving&&!s.result,false)
    audio.update(time,sky.night,life.rain,0,0)
    zoom=T.MathUtils.lerp(zoom,Number(s.driving),1-Math.exp(-dt*4))
    const focus=new T.Vector3(player.x+.6,.81,player.z).lerp(new T.Vector3(car.x+3,0,car.z),zoom)
    camera.position.copy(focus).add(new T.Vector3(-2-zoom*5,2.2+zoom*7,4+zoom*6))
    camera.lookAt(focus)
    file.update(s.ledger.pressure,run.warning())
    const {station,house,stops,losses}=s.ledger
    $('stationStock').textContent='Station '+station+'/'+capacity+'  ·  $'+station*load.cash+'  ·  '+station+' product'
    $('houseStock').textContent='Safe house  ·  $'+house*load.cash+'  ·  '+house+' product'
    $('saveNotice').textContent=balance(duty.bags)+' · '+save.status+' · '+stops+' stops · '+losses+' lost'
    $('cargo').textContent='GYM BAG / '+bag.location.toUpperCase()+'   ·   $'+bag.cash+'   ·   PRODUCT '+bag.product
    $('route').textContent=s.result?'Run report':s.driving?s.route||'Choose a route':s.ledger.trunk?'Trunk saved · Vehicle search risks cargo':'Station locker ←   /   → Cruiser'
    $('prompt').textContent=run.prompt()
    $('tips').textContent=s.result?'Stored bags carry over':s.driving?'Main Street · Patrol search    /    Swamp road · Safe house':'WASD move · Shift run · Esc pause · R restart'
    renderer.render(scene,camera)
  }
  window.runStudy={getState:()=>structuredClone(run.state)}
  requestAnimationFrame(frame)
}
