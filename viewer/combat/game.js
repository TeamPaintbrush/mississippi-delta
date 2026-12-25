import {innUI} from './inn-ui.js'
import {battle} from '../music/director.js'
import {playerMusic} from '../music/player.js'
import {guidance} from '../town/guidance.js'
import {gunfire} from './gunfire.js'
import {samples} from './samples.js'
import {gunFor} from './arms.js'
import {shift} from '../town/shift.js'
import {alley,rush} from './alleys.js'
import {inn,rushRules,waves as innWaves,ORIGIN,WALKWAY} from './inn.js'
import {legs,routes,towCondition,total,chaseTotals,reviewLine} from '../town/pursuit.js'
import {wrecker} from '../fleet/wrecker.js'
import {district} from '../town/living.js'
import {witness,updateRescue} from './rescue.js'
import {progress,physicalEvidence} from './progress.js'
import {box} from '../fleet/parts.js'
import {equipment} from '../people/equipment.js'
import {supplies} from './sidearm.js'
import * as T from 'three'
import {crew,hostile} from './suspects.js'
import {residentFactory} from '../town/residents.js'
import {locals} from './civilians.js'
import {makeWeather} from '../town/weather.js'
import {TownAudio} from '../town/audio.js'
import {KeyboardInput} from '../town/input.js'
import {encounter,pistols} from './encounter.js'
import {street,ballistics} from './scene.js'
import {fighter} from './actor.js'
import './style.css'

const $=id=>document.getElementById(id)
const projected=new T.Vector3()
export async function combat(scene,renderer,makeWorld,loadModels){
  document.body.classList.add('fight')
  const params=new URLSearchParams(location.search)
  const operation=window.parent!==window?params.get('scene'):null
  const garage=operation==='garage'
  const leg=Number(params.get('leg')),route=params.get('route')
  const chase=operation==='chase'&&Number.isInteger(leg)&&!!legs[leg]&&routes.includes(route)
  // Main Street remains in the parent during a pursuit. Build only the
  // requested arena here so five legs never instantiate five extra towns.
  const motor=operation==='motel'
  // Both the pursuit and the motor inn are large fights with waves and cars.
  const big=chase||motor
  const world=chase?null:makeWorld(scene,motor)
  const yard=operation==='yard'
  if(motor){
    document.body.classList.add('motor')
    await world.town.ready
  }
  const embedded=chase||motor||garage||operation==='yard'||operation==='robbery'
  const site=chase?(leg+1)+'/5 · '+legs[leg].title:garage?'Moss Motor':motor?'Bayou Motor Inn':operation==='yard'?'Loading Yard':'Delta General'
  const kit={cool:params.get('lamp')==='cool',actor:params.get('actor')==='investigator'?'investigator':'deputy',vest:params.get('armor')==='vest',pouch:params.get('utility')==='pouch'}
  const gun=Object.hasOwn(pistols,params.get('sidearm'))?pistols[params.get('sidearm')]:pistols.delta
  // A file URL frame may not share storage with its parent. Only the parent
  // writes district history when an embedded encounter hands back control.
  const life=embedded?district(kit.actor,()=>({getItem:()=>params.get('atmosphere')})):district(kit.actor)
  if(!embedded)window.addEventListener('pagehide',life.save)
  const save=progress(kit.actor,gun)
  const officer=kit.actor==='deputy'?'Deputy':'Investigator'
  const dest=document.documentElement.hasAttribute('data-offline')?'Deputy.html':'index.html'
  document.title='Last Light · Mississippi Delta'
  const duty=shift(kit.actor,false),dutyStock=duty.bags
  document.body.insertAdjacentHTML('beforeend',`
    <div id="combatUI" hidden>
      <div id="damage"></div><div id="crowdNotice" hidden></div>
      <section class="post"><small>Bayou Main Street</small><strong id="missionName">Last Light</strong><span id="remaining"></span><div id="fightGuide"></div></section>
      <section class="life"><small>${officer}${kit.vest?' · vest':''}</small><div><b id="health">100</b> HP</div><div class="track"><div id="healthFill"></div></div><div id="condition"></div><div id="kits"></div></section>
      <section class="ammo"><small id="weapon"></small><div><b id="rounds"></b> / <span id="reserve"></span> spare</div><div id="statusText"></div></section>
      <div class="legend">SPACE OR RUN+CROUCH DIVE · TAB OBJECTIVE · Z CLEAR STREET · X COMMAND · B BACKUP · HOLD E CUFF · G SECURE WEAPON · M AID · I INVENTORY · ESC PAUSE</div>
      <div id="radioUnit"></div><div id="custody"><span id="dispatchText"></span><b id="policeAction"></b><span id="handoff"></span></div>
      <div id="bagStrip">Cash $${dutyStock.cash}　Product ${dutyStock.product}　<span id="onScene"></span>　Gear <span id="gearCount"></span>　Fuel ${dutyStock.fuel}%</div>
      <div id="cross"></div>
      <div id="selfBar" hidden><u></u></div>
    </div>
    <section id="introFight">
      <div id="fightMain">
      <small id="fightTag">Mississippi Delta &nbsp; / &nbsp; Combat demo</small>
      <h1 id="fightTitle">Last Light</h1>
      <p id="brief">Civilians are near Magnolia Diner. Press Z to send them to cover. Watch your line of fire. Dodge or duck when you see AIM.</p>
      <small id="kitName">${officer} · ${gun.name} · ${gun.mag} rounds</small>
      <div class="keys">WASD &nbsp; Move &nbsp; · &nbsp; Shift &nbsp; Run &nbsp; · &nbsp; C &nbsp; Crouch<br>Mouse &nbsp; Aim &nbsp; · &nbsp; Click or hold &nbsp; Fire<br>R Reload · H Draw / holster · F Light<br>Tab Objective · I Inventory · Esc Pause<br>Q Switch pistol<br>X Order surrender · B Backup<br>Hold E nearby to cuff · G Secure weapon<br>Hold M First aid · Hold T Aid suspect<br>Enter · Hand off and return to station<br>Walk over AMMO and AID cases to resupply.</div>
      <label>Sound <input id="fightVolume" type="range" min="0" max="100" value="38"></label>
      <label><input type="checkbox" id="calm"> Reduced flashes and shake</label>
      <button id="begin" disabled>Preparing Main Street…</button>
      <button id="nextFight" hidden></button>
      <button id="again" hidden>Restart encounter</button>
      <a href="${dest}">Main menu</a>
      </div>
      <aside id="locker">
        <small>Officer file · ${officer}</small>
        <h2 id="clearCount"></h2>
        <div id="stageList"></div>
        <label id="weaponChoice">Start with <select id="startGun"></select></label>
        <nav id="resources" aria-label="Resource notebook"></nav>
        <div id="gearPage">
        <div id="stock"></div>
        <p id="gear"></p>
        </div>
        <div id="notebook" hidden></div>
        <p id="record"></p>
        <div id="saveStatus" role="status"></div>
        <div class="fileActions">
          <button id="saveFile">Export save</button>
          <button id="loadFile">Import save</button>
          <input id="saveInput" type="file" accept=".json" hidden>
        </div>
      </aside>
    </section>`)
  const audio=new TownAudio(),shots=gunfire(audio),effectsAudio=samples(audio),keys=new KeyboardInput('combat')
  const music=playerMusic($('fightVolume').parentElement,audio,embedded)
  keys.disabled=true
  const guide=guidance($('fightGuide'),$('fightVolume').parentElement,audio,embedded)
  // Only use an installed voice. Captions and the radio cue work offline everywhere.
  const speech=window.speechSynthesis
  function issueOrder(words='Police! Drop the weapon!'){
    const voice=speech?.getVoices().find(v=>v.localService&&v.lang.startsWith('en'))
    if(!voice||!audio.volume||!window.SpeechSynthesisUtterance)return
    const line=new SpeechSynthesisUtterance(words)
    line.voice=voice;line.volume=audio.volume;line.rate=1.12
    speech.cancel();speech.speak(line)
  }
  const canvas=renderer.domElement
  const missions=[
    {title:'Last Light'},
    {title:'Broken Freight',tip:'Break crates and glass to open firing lanes. One suspect blends into the crowd. Watch for REACHING.'},
    {title:'Hard Angles',tip:'Glancing hits ricochet. Move away if the yellow-banded drum catches fire. Watch for MOVEMENT before a hidden suspect emerges.'}
  ]
  if(embedded){
    if(motor){
      world.root.position.set(-ORIGIN.x,0,-ORIGIN.z)
      for(const obstacle of world.obstacles){obstacle.x-=ORIGIN.x;obstacle.z-=ORIGIN.z}
      world.patrol.visible=world.train.visible=false
      for(const v of [world.pickup,world.wagon,world.courier])v.visible=false
    }else if(world){
      const offset=garage?17:yard?33:-14
      world.root.position.x=-offset
      for(const obstacle of world.obstacles)obstacle.x-=offset
    }
    missions.splice(0,3,{title:site,tip:(garage?'Protect Eli by the crates. Hold T near him if hurt. Stay with him as he walks west to safety.':operation==='yard'?'Two guards hold the street leading to the wrecker. Clear the approach to recover the keys.':'The grocer and customer are inside. Stop the two armed suspects outside.')+' Aim and press X to order surrender. B calls backup. Enter hands off a clear street.'})
    if(chase)missions[0].tip=legs[leg].warning+' '+(leg===4?'X command · B backup · Enter to hand off once clear.':
      (route==='depot'?'Flank from Depot Street. Reach the striped south gate.':'Reach the striped north gate.')+' Clear threats before crossing. B extends the trail when backup arrives. Esc pauses.')
    if(garage){
      const entry=Number(params.get('approach'))
      missions[0].tip+=(entry%2?' Enter through the service gate.':' Approach from the street.')+(entry>=2?' Backup is en route.':'')
    }
    if(yard)missions[0].tip+=' Keep fire off the yellow wrecker. Three hits disable it.'
    if(motor)missions[0].tip='Shots fired at the Bayou Motor Inn. The lot is locked down. Three waves come out of the rooms, and their cars will try to run you over. Use the parked cars, barriers and pool wall as cover. B calls backup.'
    $('locker').hidden=true
    $('introFight').style.gridTemplateColumns='1fr'
    const leave=$('fightMain').querySelector('a')
    leave.textContent='Return to Main Street'
    leave.onclick=e=>{e.preventDefault();returnToStreet()}
  }
  const firstBrief=$('brief').textContent
  let stage=embedded?0:save.resume,shake=0,deflections=0,started=false
  const issue=choice=>embedded?{guns:[gun],reserves:{[gun.name]:gun.mag},kits:kit.pouch?2:1}:save.loadout(stage,kit.pouch,choice)
  let issued=issue()
  const arena=chase?alley(scene,leg,route):motor?inn(scene,world.obstacles):null
  const resetStreet=arena?arena.reset:street(scene,world)
  if(yard){
    const truck=wrecker()
    truck.root.position.set(5.9,.05,-5.85)
    scene.add(truck.root)
  }
  let solids=resetStreet(stage)
  const camera=new T.OrthographicCamera(-12,12,7,-7,.1,220)
  const offset=new T.Vector3(2.5,22,15),yaw=Math.atan2(offset.x,offset.z)
  const weather=makeWeather(scene,renderer,world,audio,()=>{})
  $('calm').checked=matchMedia('(prefers-reduced-motion: reduce)').matches
  // The town page remembers these between fights.
  if(params.has('calm'))$('calm').checked=params.get('calm')==='1'
  if(params.has('volume')){
    $('fightVolume').value=params.get('volume')
    audio.volume=Number($('fightVolume').value)/100
  }
  // A chase runs straight from stretch to stretch, with no briefing in between.
  if(chase)$('introFight').hidden=true
  $('fightVolume').oninput=()=>{audio.volume=Number($('fightVolume').value)/100;keepSettings()}
  $('calm').onchange=keepSettings
  function keepSettings(){
    if(embedded)window.parent.postMessage({type:'fight-settings',volume:Number($('fightVolume').value),calm:$('calm').checked},'*')
  }
  const sources=await loadModels()
  const hero=fighter(scene,sources[Number(kit.actor==='investigator')],null,kit)
  const other=kit.actor==='deputy'?'investigator':'deputy'
  const partner=fighter(scene,sources[Number(other==='investigator')],null,{actor:other,vest:true})
  // A chase needs a model for every gunman across its waves.
  const roster=Array.from({length:chase?total(legs[leg])+10:motor?26:crew.length},(_,i)=>big?{...crew[i%crew.length],gun:gunFor(motor?2:leg,i)}:crew[i%crew.length])
  const drops=roster.map(c=>{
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
  const create=residentFactory(sources)
  const pedestrians=(big?[]:locals).map(({cast})=>{
    const label=document.createElement('span')
    label.className='civilian'
    $('combatUI').append(label)
    return {...create(cast,scene),label,cast}
  })
  arena?.prepare(create)
  const eli=garage?create(15,scene):null
  if(eli){
    eli.label=document.createElement('span')
    eli.label.className='civilian'
    $('combatUI').append(eli.label)
  }
  const disguise=create(crew[2],scene)
  const helpers=(big?[0,1]:[]).map(()=>fighter(scene,sources[Number(other==='investigator')],null,{actor:other,vest:true}))
  const opponents=roster.map(c=>fighter(scene,sources[c.base],c,kit))
  const models=[hero,...opponents]
  const showInn=motor?innUI(kit.actor,keys):null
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
  let balconyView=0,selfHp=100,selfShown=0,padAim=null,firing=false,tap=false,paused=true,clock=0,hit=0,ending=0,last=0,redraw=true
  function startGame(){
    if(yard&&!solids.some(b=>b.wrecker))solids.push({x:5.9,z:-5.85,w:5.5,d:2,wrecker:true,material:'metal'})
    const match=encounter(solids,issued.guns[0],kit.vest,stage,kit.pouch,issued,embedded&&!garage,chase?Array(legs[leg].waves[0]).fill([0,0]):motor?Array(innWaves[0]).fill([0,0]):null,chase?{...rush(leg),support:params.get('help')==='1'?2:0}:motor?rushRules():null)
    if(big){
      arena.setup(match.state)
      // Supplies only come back outside the picture.
      match.state.seen=p=>{
        projected.set(p.x,.4,p.z).project(camera)
        return Math.abs(projected.x)<1.12&&Math.abs(projected.y)<1.12
      }
      if(chase&&(route==='contain'||params.get('support')==='1'))match.state.police.eta=.7
    }else if(embedded){
      const [lookout,leader,runner]=match.state.foes
      lookout.cool=4
      leader.x=-3.1
      leader.cool=6
      leader.morale=6
      if(yard&&params.get('approach')==='1')Object.assign(match.state.player,{x:3,z:1.6})
      if(garage){
        const entry=Number(params.get('approach'))
        if(entry%2)Object.assign(match.state.player,{x:-7.8,z:1.55})
        if(entry>=2)match.state.police.eta=3
        match.state.eli=witness()
        Object.assign(runner,{mode:'Flee',escape:5})
      }
    }
    return match
  }
  function returnToStreet(choice='stay'){
    if(chase&&game.state.result==='Officer down'&&choice!=='backup')choice='restart'
    const report=game.state.result==='Street secured'?game.state.foes.map(a=>a.outcome||(a.stable?'Stabilized':'Injured')):null
    const {police,eli}=game.state
    const sceneReport={backup:!!police.partner,aid:!!eli?.treated,secured:police.drops.filter(item=>item.secured).length}
    if(yard)sceneReport.condition=towCondition(game.state.towHits||0)
    if(chase&&game.state.lead)sceneReport.lead=true
    if(chase)sceneReport.tally={hits:game.state.hits,shots:game.state.shots,seconds:game.state.elapsed}
    window.parent.postMessage({type:'garage-return',report,sceneReport,seconds:clock,choice,lost:game.state.result==='Trail lost'},'*')
  }
  let game=startGame()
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
    padAim=null
    cursor.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight)
  }
  const officerTags=[]
  // Floating tags never cover the panels or each other: first aid wins, then ammo, then guns.
  function declutter(){
    const boxes=[...document.querySelectorAll('#combatUI section,#custody>*,#bagStrip')]
      .map(e=>e.getBoundingClientRect()).filter(r=>r.width)
    const rank=e=>e.classList.contains('aid')?0:e.textContent==='AMMO'?1:2
    const tags=[...document.querySelectorAll('#combatUI .ammoLabel,#combatUI .evidence')]
      .filter(e=>!e.hidden).sort((a,b)=>rank(a)-rank(b))
    for(const tag of new Set(tags)){
      const t=tag.getBoundingClientRect()
      if(boxes.some(r=>t.left<r.right&&t.right>r.left&&t.top<r.bottom&&t.bottom>r.top))tag.hidden=true
      else boxes.push(t)
    }
  }
  canvas.addEventListener('pointermove',pointer)
  canvas.addEventListener('pointerdown',e=>{
    // Right click reloads, the same as R.
    if(e.button===2&&!paused&&!game.state.result)keys.once.add('KeyR')
    if(e.button||paused||game.state.result)return
    pointer(e);tap=true;firing=true
  })
  window.addEventListener('pointerup',e=>{if(!e.button)firing=false})
  window.addEventListener('pointercancel',()=>{firing=false})
  canvas.addEventListener('contextmenu',e=>e.preventDefault())
  function showBag(name){
    const page=$('notebook')
    page.replaceChildren()
    page.hidden=name==='Gear'
    $('gearPage').hidden=name!=='Gear'
    for(const button of $('resources').children)button.setAttribute('aria-pressed',String(button.textContent===name))
    if(page.hidden)return
    if(name!=='Evidence'){
      page.textContent=name+' · '+dutyStock[name.toLowerCase()]+' on duty. Manage at Main Street with I.'
      return
    }
    function entry(item,source){
      const record=document.createElement('p')
      record.textContent=source+' · '+item.weapon+' · '+item.suspect+' · '+item.source+' by '+item.collector+' · '+item.condition
      page.append(record)
    }
    const s=game.state
    if(started&&!s.result)for(const item of physicalEvidence(s.police.drops))entry(item,'Unfiled')
    save.records.forEach((record,i)=>{
      for(const item of record.evidence)entry(item,missions[i].title)
    })
    if(!page.childElementCount)page.textContent='No weapons logged. Press G near a dropped weapon to secure it.'
  }
  for(const name of ['Cash','Product','Evidence','Gear','Fuel']){
    const button=document.createElement('button')
    button.textContent=name
    button.onclick=()=>showBag(name)
    $('resources').append(button)
  }
  function inventory(){
    const s=game.state,records=save.records
    $('clearCount').textContent=save.cleared+' / 3 cleared'
    $('stageList').replaceChildren()
    missions.forEach((m,i)=>{
      const button=document.createElement('button')
      button.dataset.stage=i
      button.textContent=(records[i]?'✓ ':i>save.resume?'Locked · ':'')+m.title
      button.disabled=started||i>save.resume
      button.setAttribute('aria-pressed',String(i===stage))
      button.onclick=()=>selectStage(i)
      $('stageList').append(button)
    })
    $('weaponChoice').hidden=started||issued.guns.length===1
    $('startGun').replaceChildren(...issued.guns.map(g=>new Option(g.name,g.name)))
    const stock=s.inventory()
    $('stock').replaceChildren(...Object.values(pistols).map(g=>{
      const item=document.createElement('div'),value=document.createElement('span')
      item.textContent=g.name+(g===s.player.gun?' •':'')
      value.textContent=stock[g.name]?stock[g.name].ammo+' loaded · '+stock[g.name].reserve+' spare':'Not issued here'
      item.append(value)
      return item
    }))
    $('gear').textContent=s.medical.kits+(s.medical.kits===1?' first-aid kit · ':' first-aid kits · ')+(kit.vest?'Vest':'No vest')+
      (kit.pouch?' · Field pouch':' · Belt')+' · '+(kit.cool?'Cool':'Warm')+' light'
    const total=key=>records.reduce((n,r)=>n+r[key],0)
    showBag('Gear')
    const evidence=records.reduce((n,r)=>n+r.evidence.length,0)
    $('record').textContent='First clears · '+total('arrests')+' arrests · '+evidence+' weapons recovered · '+total('stable')+' stabilized'
    $('saveStatus').textContent=save.status
    $('saveFile').disabled=!save.cleared
    $('loadFile').hidden=started
  }
  function selectStage(index,choice){
    if(started)return
    stage=index
    issued=issue(choice)
    solids=resetStreet(stage)
    game=startGame()
    const mission=missions[stage]
    $('fightTag').textContent=embedded?'Dispatch / '+site:'Mississippi Delta / Combat demo'
    $('missionName').textContent=$('fightTitle').textContent=mission.title
    document.title=mission.title+' · Mississippi Delta'
    $('brief').textContent=mission.tip||firstBrief
    $('kitName').textContent=officer+' · '+game.state.player.gun.name+' · '+game.state.player.ammo+' rounds'
    $('begin').textContent=chase?'Start leg':motor?'Lock it down':embedded?(garage?'Protect Eli':'Respond'):stage<save.cleared?'Replay encounter':stage?'Continue encounter':'Start encounter'
    redraw=true
    inventory()
  }
  $('startGun').onchange=e=>selectStage(stage,e.target.value)
  $('saveFile').onclick=()=>{
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([save.exportSave()],{type:'application/json'}))
    link.download='Mississippi-Delta-'+kit.actor+'.json'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),1000)
  }
  $('loadFile').onclick=()=>$('saveInput').click()
  $('saveInput').onchange=async e=>{
    const file=e.target.files[0]
    e.target.value=''
    if(!file)return
    try{
      if(file.size>16384)throw Error()
      const text=await file.text()
      if(started)return
      save.importSave(text)
      selectStage(save.resume)
    }catch{
      $('saveStatus').textContent='Import skipped. Choose a valid save with more clears for this officer.'
    }
  }
  function panel(end=false){
    paused=true;keys.clear();keys.disabled=true;tap=firing=false
    music.pause(true);audio.level(true);speech?.cancel()
    const s=game.state
    inventory()
    $('introFight').hidden=false;$('combatUI').hidden=true
    $('kitName').textContent=officer+' · '+s.weapons.join(' / ')
    $('fightTag').textContent=end&&s.result==='Street secured'?'Station · After-action report':'Mississippi Delta / Combat demo'
    $('fightTitle').textContent=end?s.result:'Paused'
    const count=outcome=>s.foes.filter(f=>f.outcome===outcome).length
    const secured=s.police.drops.filter(d=>d.secured).length
    const outstanding=count('Surrendered')+count('Detained')
    $('brief').textContent=end?
      (count('Arrested')+' arrested · '+s.foes.filter(f=>!f.hp).length+' down · '+count('Escaped')+' escaped · '+
       outstanding+(s.player.hp?' handed off':' awaiting custody')+' · '+secured+'/'+s.police.drops.length+' weapons secured · '+
       s.foes.filter(a=>a.stable).length+' stabilized · '+s.medical.used+' kits used · '+s.crowd.calls+' witness calls · '+s.crowd.directed+' directed to cover · '+s.hits+' hits from '+s.shots+' shots · '+s.elapsed.toFixed(1)+' seconds'):
      'Take cover during reloads. A red AIM warning means a suspect has lined up a shot.'
    $('introFight').querySelector('.keys').hidden=end
    // Going down shows only what to do next.
    $('introFight').classList.toggle('down',end&&s.result==='Officer down')
    $('introFight').classList.toggle('inside',!!embedded)
    // The last stretch reviews the whole chase.
    if(end&&chase&&leg===4&&s.result==='Street secured'){
      $('fightTitle').textContent='Action Report'
      $('brief').textContent=reviewLine(chaseTotals([...JSON.parse(params.get('done')||'[]'),
        {outcomes:s.foes.map(a=>a.outcome||(a.stable?'Stabilized':'Injured')),secured,lead:s.lead,
          tally:{hits:s.hits,shots:s.shots,seconds:s.elapsed}}]))
    }
    $('begin').textContent=end?'Play again':'Resume'
    $('fightMain').querySelectorAll('.exitChoice').forEach(b=>b.remove())
    const option=(label,choice)=>{
      const b=document.createElement('button')
      b.className='exitChoice'
      b.textContent=label
      b.onclick=()=>returnToStreet(choice)
      $('fightMain').insertBefore(b,$('again'))
    }
    if(embedded){
      $('fightTag').textContent=(end?'After action / ':'Paused / ')+site
      if(s.result==='Street secured'){
        $('begin').textContent='Return to patrol'
        if(garage&&s.foes[2].outcome==='Escaped'){
          $('brief').textContent+=' · Eli is safe. Follow the runner or recover his dropped job slip.'
          $('begin').textContent='Stay with Eli · Return to patrol'
          option('Pursue through the alleys','alley')
          option('Flank via Depot Street','depot')
          option('Call containment · Pursue with backup','contain')
        }
        if(motor)$('begin').textContent='Lift the lockdown · Return to town'
        if(chase)$('begin').textContent=leg===4?'Secure manifest · Return to patrol':'Continue · '+legs[leg+1].title
        if(yard){
          const condition=towCondition(s.towHits||0)
          $('brief').textContent+=' · Wrecker '+condition+' · Keys recovered from bench'
          $('begin').textContent='Request dispatch recovery'
          if(condition!=='Disabled')option('Drive the wrecker back','drive')
        }
      }
    }
    if(chase){
      if(s.result==='Trail lost'){
        $('begin').textContent='Recover job slip · Return to patrol'
        $('brief').textContent='The trail went cold. Eli is safe and you still have the envelope.'
      }else if(s.result==='Officer down'){
        $('begin').textContent='Try again'
        // This is at least the second time down.
        if(Number(params.get('downs'))>=1&&params.get('help')!=='1')option('Call for more backup','backup')
      }
      if(!s.result)option('Break off · Retrieve job slip','withdraw')
    }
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
    started=true
    if(reset){
      music.reset();guide.reset();effects.clear();supply.clear()
      solids=resetStreet(stage)
      game=startGame();ending=hit=shake=deflections=0
      $('missionName').textContent=missions[stage].title
      document.title=missions[stage].title+' · Mississippi Delta'
      $('nextFight').hidden=true
      effects.tick(1)
    }
    $('introFight').hidden=true;$('combatUI').hidden=false
    keys.clear();keys.disabled=false;paused=false
    canvas.tabIndex=0;canvas.focus()
    music.pause(false)
    audio.start().then(()=>{shots.prepare();effectsAudio.prepare()}).catch(()=>{})
    last=performance.now()
  }
  $('begin').onclick=()=>{
    if(chase&&game.state.result==='Officer down')return returnToStreet('restart')
    if(embedded&&['Street secured','Trail lost'].includes(game.state.result))return returnToStreet()
    play(!!game.state.result)
  }
  $('nextFight').onclick=()=>{
    if(!paused||game.state.result!=='Street secured'||!missions[stage+1])return
    stage++
    issued=save.loadout(stage,kit.pouch)
    play(true)
  }
  $('again').onclick=()=>play(true)
  selectStage(stage)
  $('begin').disabled=false
  window.addEventListener('keydown',event=>{
    if(event.code==='KeyI'&&!event.repeat&&paused&&started&&!game.state.result)play(false)
  })
  for(const ev of ['blur','visibilitychange'])window.addEventListener(ev,()=>{
    if(!paused&&(ev==='blur'||document.hidden))panel(!!game.state.result)
  })
  function update(now){
    requestAnimationFrame(update)
    const dt=Math.min(.065,Math.max(0,(now-last)/1000));last=now
    if(paused&&!redraw)return
    redraw=false
    const {player,foes}=game.state
    // The alleys are bigger than the screen, so the camera follows the officer.
    const center=big?new T.Vector3(player.x*.7,0,player.z*.85-.5):new T.Vector3(player.x*.08,0,-1.6+player.z*.055)
    // Upstairs gunmen need the view slid toward the building, at the same height.
    if(motor){
      balconyView+=((game.state.wave===3?5:0)-balconyView)*Math.min(1,dt*2)
      center.z-=balconyView
    }
    camera.position.copy(center).add(offset)
    camera.lookAt(center);camera.updateMatrixWorld()
    if(!paused){
      if(keys.consume('Escape')||keys.consume('KeyI')){panel(!!game.state.result);return}
      clock+=dt;hit=Math.max(0,hit-dt)
      if(keys.stick){
        const {x,y}=keys.stick,length=Math.hypot(x,y)
        padAim={x:(x*Math.cos(yaw)+y*Math.sin(yaw))/length,z:(-x*Math.sin(yaw)+y*Math.cos(yaw))/length}
      }
      // The controller holds a direction from the officer, so the crosshair follows them.
      if(padAim){
        projected.set(player.x+padAim.x*7,1.18,player.z+padAim.z*7).project(camera)
        cursor.set(projected.x,projected.y)
      }
      ray.setFromCamera(cursor,camera);ray.ray.intersectPlane(plane,aim)
      // Pointing at someone upstairs aims at where they stand.
      const high=foes.find(a=>a.perch&&a.hp&&!a.outcome&&(()=>{
        const pt=screen(a,WALKWAY+1.1)
        return Math.hypot(pt.x-(cursor.x+1)*innerWidth/2,pt.y-(1-cursor.y)*innerHeight/2)<46
      })())
      if(high)aim.set(high.x,1.18,high.z)
      if(!game.state.result){
        const casualty=game.state.eli
        const aiding=casualty?.injured&&Math.hypot(player.x-casualty.x,player.z-casualty.z)<=1.8&&keys.keys.has('KeyT')
        game.step(dt,{...keys.read(yaw),aim,fire:!aiding&&(keys.consume('PadFire')||keys.keys.has('PadFire')||tap||firing),reload:keys.consume('KeyR'),
          heal:keys.keys.has('KeyM'),assist:!aiding&&keys.keys.has('KeyT'),
          evacuate:keys.consume('KeyZ'),order:keys.consume('KeyX'),...((b)=>({backup:b&&!keys.keys.has('ShiftLeft'),backup2:b&&keys.keys.has('ShiftLeft')}))(keys.consume('KeyB')),cuff:keys.keys.has('KeyE'),
          recover:keys.consume('KeyG'),finish:keys.consume('Enter'),holster:keys.consume('KeyH'),light:keys.consume('KeyF'),switchGun:keys.consume('KeyQ'),dive:keys.consume('Space')||keys.keys.has('ShiftLeft')&&keys.consume('KeyC'),crouch:keys.keys.has('KeyC')})
        arena?.step(game.state,dt,$('calm').checked)
        if(casualty)updateRescue(casualty,game.state,dt,aiding)
        if(!embedded&&game.state.result==='Street secured'&&save.complete(stage,game.state))duty.clearCombat(stage,game.state)
        tap=false
      }else{
        ending+=dt
        for(const a of [player,...foes]){a.kick=0;a.pace=0;if(!a.hp)a.down+=dt}
        game.state.events.length=0
        if(ending>.86){
          // Mid-chase, hand straight to the next stretch.
          if(chase&&leg<4&&game.state.result==='Street secured'){paused=true;keys.disabled=true;returnToStreet()}
          else panel(true)
          return
        }
      }
    }
    const sky=life.advanceSky(paused?0:dt)
    const ambience=weather.update(clock,dt,player,sky.night,life.rain,$('calm').checked,false,false,sky.sun)
    if(!paused)music.update(battle(game.state,{chase,leg,gang:crew[0].gang}))
    audio.update(clock,sky.night,life.rain,0,ambience.train)
    const units=[player,...foes]
    models.forEach((model,i)=>{
      model.pivot.visible=!!units[i]&&!units[i].concealed&&units[i].outcome!=='Escaped'
      if(!model.pivot.visible)return
      model.pose(units[i],dt)
      // The lot has no raised pavement.
      if(motor&&Math.abs(units[i].z)>5.45)model.pivot.position.y-=.17
      if(units[i].perch)model.pivot.position.y+=WALKWAY-.05
      if(units[i]===player){
        // Knocked flat and getting back up, or diving clear.
        const flat=player.knocked>0?Math.min(1,(1.3-player.knocked)/.18,player.knocked/.4):0
        const dive=player.dive>0?Math.sin(Math.PI*player.dive/.35):0
        if(flat||dive){
          model.pivot.rotation.x=dive*1.1-flat*1.45
          model.pivot.position.y+=flat*.2+dive*.25
        }
      }
      // Walk out of the doorway rather than appearing in front of it.
      const {from,x,z}=units[i]
      if(from){
        const left=1-Math.max(0,Math.min(1,(game.state.elapsed-from.at)/.55))
        model.pivot.position.x+=(from.x-x)*left
        model.pivot.position.z+=(from.z-z)*left
      }
    })
    const {civilians,crowd}=game.state
    const driver=foes[2]
    if(eli){
      const a=game.state.eli
      const walking=a.escort&&Math.hypot(player.x-a.x,player.z-a.z)<3.5
      eli.update(dt,a.x,a.z,a.escort?-Math.PI/2:0,a.injured?'Wounded':walking?(a.treated?'Limp':'Walk'):a.escort?'Look around':'Duck',.05)
      const pos=screen(a,2.05)
      eli.label.style.left=pos.x+'px'
      eli.label.style.top=pos.y+'px'
      eli.label.textContent=a.injured?'ELI · HOLD T · '+Math.ceil(a.remaining)+' s':a.safe?'ELI · SAFE':a.escort?'ELI · ESCORT':'ELI'
    }
    disguise.model.visible=driver?.concealed==='Undercover'||!!(driver?.concealed&&driver.revealAt)
    if(disguise.model.visible)disguise.update(dt,driver.x,driver.z,driver.heading,driver.revealAt?'Work':'Look around',.05)
    for(const ped of pedestrians){
      const a=civilians.find(c=>c.profile.cast===ped.cast)
      ped.model.visible=!!a
      ped.label.hidden=true
      if(!a)continue
      ped.update(dt,a.x,a.z,a.heading,a.clip,Math.abs(a.z)>5.45?.22:.05)
      const label=({Calling:'911',Frozen:'FROZEN',Startled:'!',Fleeing:'RUN',Checking:'…',Hiding:a.directed?'COVER':null})[a.mode]
      if(label){
        const pt=screen(a,a.clip==='Duck'?1.45:2.06)
        ped.label.textContent=label
        ped.label.style.left=pt.x+'px';ped.label.style.top=pt.y+'px'
        ped.label.hidden=false
      }
    }
    $('crowdNotice').hidden=!crowd.time
    $('crowdNotice').textContent=crowd.notice
    const police=game.state.police
    helpers.forEach((model,i)=>{
      const officer=game.state.support[i]
      model.pivot.visible=!!officer
      if(officer){model.pose(officer,dt);if(motor&&Math.abs(officer.z)>5.45)model.pivot.position.y-=.17}
    })
    partner.pivot.visible=!!police.partner
    if(police.partner)partner.pose(police.partner,dt)
    for(const m of markers.slice(foes.length))m.tag.hidden=m.line.hidden=true
    for(const b of solids){
      if(!b.barrel)continue
      b.mesh.position.set(b.x,0,b.z)
      b.mesh.rotation.y=b.yaw
    }
    supply.tick(dt,game.state.pickups)
    const fires=[...(game.state.cars??[]).filter(c=>c.mode==='burning'||c.mode==='burnt'),...solids.filter(b=>b.fuse>0)]
    effectsAudio.fire(paused||game.state.result?0:Math.max(0,...fires.map(f=>1/(1+.14*Math.hypot(f.x-player.x,f.z-player.z)))))
    effects.tick(paused?0:dt,(stage===2||big)&&solids.find(b=>b.fuse>0))
    const allowShake=(stage>0||big)&&!$('calm').checked
    shake=allowShake?shake*Math.exp(-16*dt):0
    for(const event of game.state.events){
      if(event.type==='blast'){
        const power=effects.burst(event,player)
        if(allowShake)shake=Math.max(shake,.35*power)
        continue
      }
      if(event.type==='squeal'){audio.chirp(1900,.5,1.3,.8);audio.noise(.5,3000,.6);continue}
      if(event.type==='driveby'){audio.noise(.12,2600,1.3);audio.noise(.2,700,.8);continue}
      if((event.type==='reload'||event.type==='ready')&&effectsAudio.play(event.type,.9))continue
      if(event.type==='dive'){audio.noise(.22,700,.5);continue}
      if(event.type==='tire'){audio.noise(.12,3600,1);audio.chirp(1500,.1,1.2);continue}
      if(event.type==='rev'||event.type==='crash'||event.type==='smash'){
        if(event.type==='rev'){audio.noise(1.1,200,1.1);audio.chirp(70,1,1.4,1.3)}
        else if(event.type==='smash')audio.noise(.3,2400,.9)
        else{
          audio.noise(.8,900,1.6);audio.noise(.3,4200,.7)
          if(allowShake)shake=Math.max(shake,.35)
        }
        continue
      }
      if(event.type!=='shot'){
        if(event.type==='treated')audio.chirp(630,.25,1.5,1.5)
        else if(event.type==='order')issueOrder()
        else if(event.type==='evacuate')issueOrder('Clear the street! Get to cover!')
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
      const theirs=!own&&event.a.arm
      const heard=theirs&&effectsAudio.play(theirs.sound,.9/(1+.07*Math.hypot(event.a.x-player.x,event.a.z-player.z)))
      if(heard&&theirs.pump)effectsAudio.play('pump',.6,.45)
      if(!heard)shots.play(own?player.gun.name:null,event.a,player,own?player.gun.pitch:.78)
      effects.emit((event.a===game.state.police.partner?partner:helpers[game.state.support.indexOf(event.a)]??models[units.indexOf(event.a)]).muzzle,event.path,own,stage)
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
      const {tag:marker,line}=markers[i],lift=a.perch?WALKWAY:0,pt=screen(a,2.15+lift)
      line.hidden=!a.hp||!a.wind
      if(!line.hidden){
        const start=screen(a,1.18+lift)
        const dx=Math.sin(a.lock),dz=Math.cos(a.lock)
        const end=screen({x:a.x+dx,z:a.z+dz},1.18)
        line.style.left=start.x+'px';line.style.top=start.y+'px'
        line.style.transform='rotate('+Math.atan2(end.y-start.y,end.x-start.x)+'rad)'
        line.style.opacity=1-a.wind*.8
      }
      marker.hidden=!!(a.concealed&&!a.revealAt)||(!a.hp&&!police.clear)||a.outcome==='Escaped'
      if(!a.hp){
        const low=screen(a,.67+lift)
        marker.style.left=low.x+'px';marker.style.top=low.y+'px'
        marker.classList.add('safe')
        marker.firstChild.textContent=a.stable?'STABLE':'INJURED'
        return
      }
      marker.classList.toggle('revealing',!!a.concealed)
      marker.classList.toggle('safe',!!a.outcome||a.mode==='Flee')
      marker.style.left=pt.x+'px';marker.style.top=pt.y+'px'
      marker.querySelector('u').style.width=a.hp+'%'
      marker.firstChild.textContent=a.wind?'AIM':a.hurt?'HIT':
        a.mode==='Move'||a.mode==='Watch'?(chase?(leg===4&&i===2?'RUNNER':''):(i===1?'BOSS':'')):a.mode.toUpperCase()
      // Heavy guns stay named whatever their owner is doing.
      if(a.arm?.tag&&!a.outcome)marker.firstChild.textContent=[marker.firstChild.textContent,a.arm.tag].filter(Boolean).join(' · ')
    })
    for(const [i,{model,label}] of drops.entries()){
      const d=police.drops.find(d=>d.id===i)
      model.visible=!!d&&!d.secured
      // Tag a dropped gun only when the officer is near it, or once the shooting is over.
      label.hidden=!model.visible||!police.clear&&Math.hypot(d.x-player.x,d.z-player.z)>4
      if(!model.visible)continue
      model.position.set(d.x,Math.abs(d.z)>5.45?.27:.105,d.z)
      const pt=screen(d,.1)
      label.style.left=pt.x+'px';label.style.top=(pt.y+21)+'px'
    }
    const radio=$('radioUnit')
    radio.hidden=!police.partner||big
    // Each officer in the alleys gets a tag with their state and the time left to reach them.
    if(big){
      const squad=[police.partner,...game.state.support]
      while(officerTags.length<squad.length){
        const tag=document.createElement('div')
        tag.className='officerTag'
        radio.after(tag);officerTags.push(tag)
      }
      officerTags.forEach((tag,i)=>{
        const officer=squad[i]
        tag.hidden=!officer||!!game.state.result
        if(tag.hidden)return
        const pt=screen(officer,officer.hp?2.12:1)
        tag.style.left=pt.x+'px';tag.style.top=pt.y+'px'
        tag.classList.toggle('down',!officer.hp)
        tag.textContent=officer.hp?'BACKUP · '+officer.hp:officer.dead?'OFFICER LOST':
          'OFFICER DOWN · '+Math.ceil(officer.left??30)+' s · HOLD T'
      })
    }
    if(police.partner&&!big){
      const pt=screen(police.partner,2.12)
      radio.style.left=pt.x+'px';radio.style.top=pt.y+'px'
      radio.textContent='BACKUP'
    }
    const med=game.state.medical
    cases.forEach(({bag,label},i)=>{
      const p=med.supplies[i],pt=screen(p,.54)
      bag.position.set(p.x,.09,p.z)
      bag.visible=!p.taken;label.hidden=p.taken
      label.style.left=pt.x+'px';label.style.top=pt.y+'px'
    })
    showInn?.(game.state)
    const critical=player.hp<=30
    $('condition').textContent=!player.hp?'DOWN':(critical?'NO SPRINT':player.hp<100?'WOUNDED':'HEALTHY')+
      (med.bleeding&&!police.clear?' · BLEEDING':'')
    $('kits').textContent='M · FIRST AID  × '+med.kits+(big?'  ·  B BACKUP '+(game.state.backupWait>0?Math.ceil(game.state.backupWait)+' s':'READY'):'')
    $('healthFill').style.background=critical?'#ff755b':med.bleeding?'#ffab62':motor?'#54754a':'#efca8f'
    $('dispatchText').textContent=med.time?med.notice:police.time?police.notice:police.eta?'Backup · '+police.eta.toFixed(1)+'s':''
    $('policeAction').textContent=game.state.aidProgress?'Aiding officer · '+Math.floor(game.state.aidProgress*100)+'%':med.prompt||[police.prompt,med.available].filter(Boolean).join(' · ')
    const rescue=game.state.eli
    $('handoff').textContent=rescue?.injured?'Hold T near Eli · '+Math.floor(rescue.aid/1.25*100)+'%':rescue?.escort?'Stay close to Eli · Escort west ←':police.clear?'Street clear · Enter to hand off and return to station':''
    if(big)$('handoff').textContent=game.state.chase.hint
    if(yard)$('handoff').textContent='Moss 41 · '+towCondition(game.state.towHits||0)+' · '+$('handoff').textContent
    if(!paused){
      const phase=rescue?.injured?'aid':rescue?.escort?'escort':police.clear?'clear':'engage'
      const gate=chase&&leg<4&&police.clear
      const target=gate?{x:0,y:.7,z:route==='depot'?17.5:-7}:rescue&&!rescue.safe?{x:rescue.x,y:2.5,z:rescue.z}:null
      const goal=big?game.state.chase.hint.split(' · ').slice(0,leg===4?2:1).join(' · '):
        rescue?.injured?'Reach Eli and hold T to help him':rescue?.escort?'Escort Eli to the west exit':
        police.clear?'Press Enter to hand off the scene':garage?'Protect Eli and secure the garage':
        yard?'Secure the yellow wrecker':operation==='robbery'?'Protect the store and stop the robbery':'Protect civilians and secure the street'
      if($('fightGuide').textContent!==goal)$('fightGuide').textContent=goal
      guide.update(now,stage+'/'+phase,keys.consume('objective'),$('calm').checked,camera,target)
    }
    const pending=police.drops.filter(d=>d.secured).length
    $('onScene').textContent='Evidence '+dutyStock.evidence+' + '+pending+(pending?' !':'')
    $('onScene').classList.toggle('unfiled',pending>0)
    $('gearCount').textContent=dutyStock.gear+' seals · '+game.state.weapons.length+(game.state.weapons.length===1?' pistol':' pistols')
    $('health').textContent=player.hp
    // The bar over the officer appears only for a few seconds after a hit.
    if(player.hp<selfHp)selfShown=clock+3
    selfHp=player.hp
    const self=$('selfBar'),above=screen(player,2.35)
    self.hidden=clock>=selfShown||!player.hp
    self.style.left=above.x+'px';self.style.top=above.y+'px'
    self.firstChild.style.width=player.hp+'%'
    self.firstChild.style.background=player.hp<=30?'#ff755b':'#efca8f'
    $('healthFill').style.width=player.hp+'%'
    $('remaining').textContent=foes.filter(a=>hostile(a)&&a.mode!=='Flee').length+' / '+foes.length+' HOSTILES'+(big?' · WAVE '+game.state.wave+' / '+game.state.waves:'')
    $('rounds').textContent=player.ammo
    labels.forEach((label,i)=>{
      const p=game.state.pickups[i],pt=screen(p,.56)
      label.hidden=p.taken
      label.style.left=pt.x+'px';label.style.top=pt.y+'px'
    })
    $('reserve').textContent=player.reserve
    declutter()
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
  if(chase){
    window.focus();play(false)
    // Browsers may hold sound until the first press in a new frame.
    for(const type of ['keydown','pointerdown'])window.addEventListener(type,()=>audio.start().then(()=>{shots.prepare();effectsAudio.prepare()}).catch(()=>{}),{once:true})
  }
  if(embedded)window.parent.postMessage({type:'garage-ready'},'*')
  requestAnimationFrame(update)
  window.combatStudy={getState:()=>({
    crowd:{...game.state.crowd},civilians:game.state.civilians.map(({x,z,mode,clip,reason,reported})=>({x,z,mode,clip,reason,reported,screen:screen({x,z},1.18)})),
    leg:chase?leg:null,chase:game.state.chase,towHits:game.state.towHits||0,eli:game.state.eli,cleared:save.cleared,inventory:game.state.inventory(),medical:game.state.medical,police:game.state.police,stage,shake,deflections,mission:missions[stage].title,
    props:solids.filter(b=>b.mesh).map(b=>({material:b.material,fuel:b.fuel,fuse:b.fuse,x:b.x,z:b.z,screen:screen(b,1.18)})),
    pickups:game.state.pickups.map(p=>({...p})),paused,actor:kit.actor,gun:game.state.player.gun.name,player:{...game.state.player},result:game.state.result,
    music:music.status(),gunfire:shots.status(),shots:game.state.shots,hits:game.state.hits,elapsed:game.state.elapsed,
    foes:game.state.foes.map(a=>({...a,hostile:hostile(a),screen:screen(a,1.18)}))
  })}
}
