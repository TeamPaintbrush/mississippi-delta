import {intakeDoor,inTransportBay} from './office.js'
import {street as streetScore} from '../music/director.js'
import {playerMusic} from '../music/player.js'
import {guidance} from './guidance.js'
import {chapter,endings,interviews,approaches} from './chapter.js'
import {driveTown} from './drive-town.js'
import {district,daylight,trafficSpeed} from './living.js'
import {westLotScene} from './west-lot.js'
import {custody} from './custody.js'
import {investigation} from "./boards.js"
import {playRun} from './play-run.js'
import {combat} from '../combat/game.js'
import {fleet} from '../fleet/vehicles.js'
import {beacon} from '../fleet/road-light.js'
import {streetCrashes} from './street-crashes.js'
import {exitPoint,clearLane,carPoint} from './patrol.js'
import {dispatch} from './dispatch.js'
import {visitors,roomLighting} from './visitors.js'
import {optimizeActor} from './batch.js'
import {activities,activityNotes,repairNote} from './activities.js'
import {locations} from './locations.js'
import {handcart} from './spill.js'
import {shift} from './shift.js'
import {fuelPaused} from './duty.js'
import {outcomes} from './delivery.js'
import {makeStation} from './station.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {wardrobe} from '../people/clothing.js'
import {staffedRoom} from './staff.js'
import {residentFactory,neighborhood} from './residents.js'
import './style.css'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {locationName,drawMap,buildingCount} from './bayou.js'
import {region} from './landing.js'
import {makeWorld} from './world.js'
import {makeWeather} from './weather.js'
import {legs} from './pursuit.js'
import {feet} from './units.js'
import {KeyboardInput} from './input.js'
import {makeShop} from './shops.js'
import {MOTEL_GATE} from './parcels.js'
import {conversation,closestSpeaker} from './dialogue.js'
import {RUN,WALK,advance,surfaceAt,nearestPlace} from './simulation.js'
import {TownAudio} from './audio.js'

const $=id=>document.getElementById(id)
const renderer=new T.WebGLRenderer({canvas:$('townCanvas'),antialias:true,powerPreference:'high-performance'})
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.17
const scene=new T.Scene()
const mission=new URLSearchParams(location.search).get('mission')

function loadModels(){
  const loader=new GLTFLoader()
  return Promise.all(['./officer.glb','./investigator.glb'].map(path=>loader.loadAsync(path)))
}
if(mission==='roads')driveTown(scene,renderer,loadModels)
else if(mission==='run')await playRun(scene,renderer,loadModels)
else if(mission==='combat'){
  await combat(scene,renderer,makeWorld,loadModels)
}else await explore()

async function explore(){
const world=makeWorld(scene,true)
await world.town.ready
const cruiser=world.cruiser
let driving=false,radio,sites,signal=0,escort,fuelDistance=0
cruiser.title='Cruiser · rear seat'
const unit=$('unit')
fleet.forEach(([name],index)=>unit.add(new Option(name,index)))
unit.onchange=()=>{world.selectUnit(unit.selectedIndex);redraw=true}
const spill=new T.PointLight(0xff5038,0,6)
spill.position.set(0,2.45,0)
const beam=new T.SpotLight(0xffe6b2,0,16,.48,.65)
beam.position.set(2.6,.85,0);beam.target.position.set(10,0,0)
world.patrol.add(spill,beam,beam.target)
function toggleCar(){
  if(cruiser.slide||cruiser.disabled)return announce('Vehicle disabled · G for recovery')
  if(indoors||ride)return
  if(cases.transporting){
    if(!cases.deliver(cruiser.x,cruiser.speed,cruiser.z))return announce('Stop beside Moss Motor · R for a tow')
    switchTow(false)
    return announce('Wrecker delivered · E to file with the mechanic')
  }
  if(!driving&&[6,7,9,10,15].includes(cases.call.stage))return announce(cases.call.goal+' · E')
  if(driving){
    if(Math.abs(cruiser.speed)>.3)return announce('Stop before stepping out')
    const spot=exitPoint(cruiser,world.obstacles,[car,wagon])
    if(!spot)return announce('Both doors are blocked')
    ride={enter:false,spot,left:.85}
    Object.assign(player,spot)
    cases.park(cruiser)
    cruiser.speed=0;signal=0
  }else if(Math.hypot(player.x-cruiser.x,player.z-cruiser.z)<3.3){
    const spot=exitPoint(cruiser,world.obstacles,[car,wagon])
    if(!spot)return announce('Both doors are blocked')
    ride={enter:true,spot,left:.85}
    torch.visible=false
    survey=false
    $('survey').textContent='Survey the block'
    announce('W / S drive · A / D steer · Space brake · L lights and siren · V exit')
  }else announce('Cruiser · '+feet(Math.hypot(player.x-cruiser.x,player.z-cruiser.z))+' ft away')
  input.clear()
}
function radioPanel(title,text,options){
  $('placeTitle').textContent=title
  $('placeText').textContent=text
  $('transfer').hidden=true
  $('closePlace').textContent='Close'
  $('decisions').replaceChildren()
  for(const [label,fn] of options){
    const button=document.createElement('button')
    button.textContent=label
    button.onclick=()=>{resume();audio.chirp(980,.14,.75,1.4);fn()}
    $('decisions').append(button)
  }
  setPause(true)
  placePanel.showModal()
}
const interiors=[
  {...makeStation(),title:'Sheriff’s Office',spawn:{x:-3,z:6.75,heading:Math.PI},
    staff:[[9,-4.6,4.36,'Talk'],[8,-10,6.8,'Look around'],[11,4.75,5.7,'Work']]},
  makeShop(false),makeShop(true)
]
for(const area of interiors)area.light=roomLighting(area.scene)
let updateVisitors,visit
let indoors=false,building=0,room=interiors[0]
function changeArea(inside,index=0,entry){
  if(!reduced.checked)renderer.domElement.animate([{opacity:.14},{opacity:1}],{duration:420,easing:'ease-out'})
  indoors=inside
  if(inside){building=index;room=interiors[index]}
  nearby=[]
  ;(inside?room.scene:scene).add(model,marker)
  Object.assign(player,inside?(entry??room.spawn):{x:world.places[building].x,z:-7.7,heading:0})
  faceAngle=player.heading
  aim.set(player.x,0,player.z)
  survey=false;zoom=1
  $('survey').textContent='Survey the block'
  $('environment').hidden=inside
  nearest=null
  announce(inside?room.title:'Main Street')
  resume()
}
$('transfer').onclick=()=>changeArea(!indoors,world.places.indexOf(nearest))
$('openMap').onclick=()=>input.once.add('map')
$('townMap').onclose=resume
$('townMap').onkeydown=e=>{if(e.code==='KeyM'&&!e.repeat)$('townMap').close()}
const camera=new T.PerspectiveCamera(42,1,.1,450)
const input=new KeyboardInput('town'),audio=new TownAudio()
Object.defineProperty(input,'inVehicle',{get:()=>driving})
const player={x:-30,z:-7.7,heading:0}
const car={x:-58,z:1.65,speed:4.2,direction:1}
const wagon={x:62,z:-1.32,speed:5.1,cruise:5.1,direction:-1}
let incidentScene,ride,details
let environmentState={}
let entered=false,paused=true,time=0,zoom=1,survey=false,flashRequest=false,noticeUntil=0
const aim=new T.Vector3(player.x,0,player.z-2)
const offset=new T.Vector3(13.5,23,24)
input.disabled=true
const music=playerMusic($('volume').parentElement,audio)
let endingCue,endingUntil=0,lastCall=0
const cameraYaw=Math.atan2(offset.x,offset.z)
const reduced=$('reduced')
reduced.checked=matchMedia('(prefers-reduced-motion: reduce)').matches
const weather=makeWeather(scene,renderer,world,audio,announce)
const popup=$('pausePanel'),placePanel=$('placePanel')
const rain=$('rain'),day=$('day'),quality=$('quality')
let nearest=null,walkDistance=0,faceAngle=0,activeMotion='Idle',fadeLeft=0,previousAction=null,visible=false
function announce(text){$('event').textContent=text;$('event').classList.add('show');noticeUntil=time+4}
let redraw=true
function resize(){
  redraw=true
  renderer.setSize(innerWidth,innerHeight)
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
}
window.addEventListener('resize',resize);resize()
function qualityChange(){
  const low=quality.value==='low'
  renderer.setPixelRatio(Math.min(devicePixelRatio,low?.8:1.5))
  renderer.shadowMap.enabled=!low;resize()
}
quality.onchange=qualityChange
$('day').oninput=()=>{life.setTime(Number(day.value)*14.4);$('autoDay').checked=false;saveAtmosphere();updateLabels()}
function updateLabels(){
  const sky=daylight(life.minutes)
  $('dayOutput').value=sky.label
  $('rainOutput').value=rain.value+'%'
  $('volumeOutput').value=$('volume').value+'%'
  $('clockLabel').textContent=sky.clock+' · '+$('dayOutput').value
}
rain.oninput=()=>{$('autoRain').checked=false;saveAtmosphere();updateLabels()}
$('volume').oninput=()=>{audio.volume=Number($('volume').value)/100;updateLabels();audio.level(paused)}
$('survey').onclick=()=>{
  survey=!survey
  $('survey').textContent=survey?'Return to walking view':'Survey the block'
  announce(survey?'A look across Main Street':'Back on foot')
}
$('storm').onclick=()=>{rain.value=100;$('autoRain').checked=false;saveAtmosphere();flashRequest=true;updateLabels()}
$('townCanvas').addEventListener('wheel',event=>{
  event.preventDefault()
  zoom=T.MathUtils.clamp(zoom+event.deltaY*.00065,.58,1.8)
},{passive:false})
if(document.documentElement.hasAttribute('data-offline')){
  if(new URLSearchParams(location.search).has('menu')){
    $('homeLink').href=$('leave').href='Deputy.html'
  }else{
    $('homeLink').hidden=$('leave').hidden=true
  }
}
function setPause(value){
  paused=value
  input.clear();input.disabled=value
  audio.level(paused)
  music.pause(paused)
  if(value) $('talkPrompt').hidden=$('interact').hidden=$('vehiclePrompt').hidden=true
}
$('pauseButton').onclick=()=>{
  if(!entered)return
  setPause(true);refreshBoards();popup.showModal()
}
function resume(){
  popup.close();placePanel.close();setPause(false)
  $('townCanvas').focus()
}
$('resume').onclick=resume
$('closePlace').onclick=resume
for(const dialog of [popup,placePanel]){
  dialog.addEventListener('cancel',e=>{e.preventDefault();resume()})
}
$('reset').onclick=()=>{
  if(cases.transporting){resume();return announce('R · Request recovery or finish driving')}
  if(cases.call.stage>=6){resume();return announce('Finish custody before relocating')}
  if(indoors)changeArea(false)
  ride=null;driving=false;signal=0
  Object.assign(cruiser,{x:-30,z:4.3,speed:0})
  world.patrol.rotation.y=cruiser.angle=0
  world.patrol.position.set(-30,.06,4.3)
  player.x=-30;player.z=-7.7;player.heading=0;faceAngle=0
  aim.set(player.x,0,player.z-2);survey=false;zoom=1
  $('survey').textContent='Survey the block'
  resume();announce('Back at the police station')
}
window.addEventListener('blur',()=>{if(entered&&!paused){setPause(true);refreshBoards();popup.showModal()}})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&entered&&!paused){setPause(true);refreshBoards();popup.showModal()}})
$('enter').onclick=async()=>{
  audio.start().catch(()=>announce('Audio unavailable. You can still explore.'))
  for(const id of ['storm','survey'])$(id).disabled=false
  entered=true;$('welcome').hidden=true;$('hud').hidden=false;$('hints').hidden=false
  setPause(false);$('townCanvas').tabIndex=0;$('townCanvas').focus()
  announce(cases.warning||life.warning||'Esc · Choose a lead     R · Dispatch')
}

const marker=new T.Mesh(new T.RingGeometry(.38,.43,32),new T.MeshBasicMaterial({color:'#f1c374',transparent:true,opacity:.65,depthWrite:false}))
marker.rotation.x=-Math.PI/2;scene.add(marker)
const params=new URLSearchParams(location.search)
const actor=params.get('actor')==='investigator'?'investigator':'deputy'
const story=params.get('mission')==='delivery'
$('runLink').hidden=story
$('runLink').onclick=()=>{
  params.set('mission','run')
  location.search=params.toString()
}
const cases=shift(actor,story)
if(fuelPaused)cases.bags.fuel=100
function switchTow(active){
  driving=active;ride=null;signal=0
  unit.disabled=active
  world.patrol.rotation.y=cruiser.angle=0
  world.selectUnit(active?-1:unit.selectedIndex)
  Object.assign(cruiser,active?{x:35,z:-4,speed:0}:{x:-30,z:4.3,speed:0})
  world.patrol.position.set(cruiser.x,.06,cruiser.z)
  if(active){
    Object.assign(player,{x:35,z:-4})
    aim.set(35,0,-4)
  }else{
    Object.assign(player,{x:20,z:-7.65,heading:0})
    aim.set(20,0,-7.65)
  }
}
if(cases.transporting)switchTow(true)
const life=district(actor)
day.value=life.minutes/14.4
$('autoDay').checked=life.autoDay
$('autoRain').checked=life.autoRain
rain.value=Math.round(life.rain*100)
function saveAtmosphere(){
  life.configure($('autoDay').checked,$('autoRain').checked?null:Number(rain.value)/100)
}
$('autoRain').onchange=$('autoDay').onchange=saveAtmosphere
window.addEventListener('pagehide',life.save)
// Resume open personal transports at predictable, unobstructed checkpoints.
if([6,7].includes(cases.call.stage))Object.assign(player,cases.call.detail?.point||{x:35,z:-7.6})
const road=handcart(scene,world,cases,announce,radioPanel)
if([6,7,8].includes(cases.call.stage)||(cases.call.stage>=9&&cases.call.stage<=11&&inTransportBay(cases.parked||{}))){
  const {x,z,angle=0}=cases.parked||{}
  const valid=clearLane(cruiser,x,z,world.obstacles,[car,wagon],angle)
  Object.assign(cruiser,valid?{x,z,angle}:{x:35,z:-3.95,angle:0})
  const spot=exitPoint(cruiser,world.obstacles,[car,wagon])
  if(!spot)Object.assign(cruiser,{x:35,z:-3.95,angle:0})
  world.patrol.rotation.y=-cruiser.angle
  world.patrol.position.set(cruiser.x,.06,cruiser.z)
  if(cases.call.stage>=9&&inTransportBay(cruiser))Object.assign(player,{x:intakeDoor.x,z:intakeDoor.z})
  if(cases.call.stage===8)Object.assign(player,spot||{x:35,z:-5.55})
}
const crashes=streetCrashes(cruiser,car,wagon,world.obstacles,cases,'delta.wrecks.main.v1.'+actor+'.'+story,announce)
const refreshBoards=investigation(popup,cases,()=>radio,actor,resume,()=>sites.places,()=>indoors?world.places[building]:player,life)
const objective=$('objective'),bearing=$('bearing')
$('environment').addEventListener('toggle',()=>{
  if(!$('environment').open&&entered&&!paused)$('townCanvas').focus()
})
const guide=guidance($('hud'),$('quality').parentElement,audio)
function missionStep(){
  const {tracked,job,porch,call}=cases
  if(cases.transporting)return ['transport','Moss Motor · Return the wrecker']
  if(call.stage>=6||tracked==='alarm')return ['dispatch'+call.stage,'Dispatch']
  if(tracked==='delivery')return [cases.chaseGoal||job.step,'Chapter One · Objective '+Math.min(5,job.step+1)+' / 5']
  if(tracked==='porch')return [porch.step,'Side story · '+(porch.step+1)+' / 5']
  if(tracked==='spill')return [cases.spill,'Street event']
  if(activities[tracked]){
    const n=cases.records[tracked].length
    return [n,'Objective '+(n+1)+' / '+activities[tracked].steps.length]
  }
  return ['patrol','']
}
const caseLabel='The Last Delivery'
const hudTitle=document.querySelector('#hud .eyebrow')
const leadTitles={delivery:caseLabel,porch:'The Porch Light',alarm:'Picture House Alarm',spill:road.place.title}
if(story){
  document.querySelector('#welcome h1').textContent=caseLabel
  $('intro').textContent=cases.job.result?'Chapter One complete · Return to patrol or review your Detective Notebook.':'Eli Brooks missed his Friday delivery. His sister wants him home before the storm.'
  hudTitle.textContent=caseLabel
}
const waypoint=new T.Mesh(new T.OctahedronGeometry(.24),new T.MeshBasicMaterial({color:0xffbf51,depthTest:false,transparent:true}))
waypoint.renderOrder=20
waypoint.visible=false
function briefing(){
  bearing.hidden=true
  const call=radio.call
  const {tracked,job,porch}=cases
  if(cases.transporting){
    hudTitle.textContent='Moss 41 · '+cases.records.tow[3].details.condition
    objective.textContent=Math.abs(cruiser.x-20)<=4&&Math.abs(cruiser.z)<7?'Stop · V deliver · R handoff':'Return to Moss Motor · '+feet(Math.hypot(cruiser.x-20,cruiser.z))+' ft · R handoff'
    waypoint.visible=false
    return
  }
  const extra=sites.target(tracked)
  const title=activities[tracked]?.title||leadTitles[tracked]||'Exploring'
  if(call.stage>=6){
    const target=indoors&&building!==0?room.places.at(-1):call.stage===8&&!driving?cruiser:escort.target(indoors)
    const atCar=target===cruiser
    const goal=indoors&&(building!==0||call.stage<9||call.stage>=12)?'Exit to Main Street':call.stage===8?(driving?(escort.nearOffice()?'Stop · V to exit':Math.hypot(cruiser.x-target.x,cruiser.z-target.z)<4?'Align in bay · leave door clear':'Drive to west intake or station curb'):escort.nearOffice()?'Remove passenger':'V · Drive cruiser to station'):
      call.stage>=9&&call.stage<=11&&!indoors?(target===intakeDoor?'Enter secure intake':'Enter sheriff’s office'):call.goal
    const distance=Math.hypot(target.x-player.x,target.z-player.z)
    objective.textContent=!cases.bags.fuel&&driving?'I · Request fuel':goal+' · '+(target===nearest?'E':feet(distance)+' ft')
    const label=call.title+' · '+call.people.length+(call.backup?' · Backup':'')
    if(hudTitle.textContent!==label)hudTitle.textContent=label
    const parent=indoors?room.scene:scene
    if(waypoint.parent!==parent)parent.add(waypoint)
    waypoint.visible=target!==nearest&&!(driving&&atCar)
    waypoint.position.set(target.x,2.15,target.z)
    return
  }
  if(hudTitle.textContent!==title)hudTitle.textContent=title
  if(extra&&!extra.place){
    waypoint.visible=false
    objective.textContent=extra.goal
    return
  }
  if(tracked==='alarm'&&call.stage===5){
    waypoint.visible=false
    objective.textContent=call.goal
    return
  }
  const beat=tracked==='delivery'&&cases.pursuing?{place:3,goal:cases.chaseGoal}:extra?{place:world.places.indexOf(extra.place),goal:extra.goal}:tracked==='spill'?{goal:cases.spill===1?'Mark the blocked curb':'Clear the crates'}:tracked==='alarm'?{place:4,goal:call.goal}:tracked==='porch'?porch.current:job.current
  if(!beat){
    waypoint.visible=false
    objective.textContent=porch.result|| (job.result?'Case closed · '+job.result[0]:indoors?'E to inspect or leave · T to talk.':'Use E at storefronts. F toggles your light.')
    return
  }
  const counter=indoors&&building>0&&!beat.inside&&beat.place===building
  const here=indoors?building===0&&beat.inside:!beat.inside
  const target=extra&&!indoors?extra.place:tracked==='spill'&&!indoors?road.place:counter?room.places[0]:here?(indoors?room:world).places[beat.place]:indoors?room.places.at(-1):world.places[0]
  const dx=target.x-player.x,dz=target.z-player.z
  const distance=Math.hypot(dx,dz)
  const direction=Math.atan2(dz,dx)+cameraYaw
  bearing.hidden=false
  bearing.classList.toggle('navigate',target!==nearest)
  bearing.style.setProperty('--angle',direction+'rad')
  bearing.textContent=target===nearest?'Press E to interact':feet(distance)+' ft'+(driving?' · V to exit':'')
  const goal=counter?'Check the counter':here?beat.goal:indoors?'Exit to Main Street':'Enter the sheriff’s office'
  objective.textContent=goal
  const parent=indoors?room.scene:scene
  if(waypoint.parent!==parent)parent.add(waypoint)
  waypoint.visible=target!==nearest
  waypoint.position.set(target.x,2.15+(reduced.checked?0:.12*Math.sin(time*3)),target.z)
}
// Keep the paused street and its officer in memory, including on file://
// where separate pages may not share local storage.
function activity(id){
  const {step}=sites.target(id)
  const [key,goal,description,options,,fight]=step
  const detail=id==='tow'&&key==='garage'&&cases.records.tow.length===4?' '+repairNote(cases.records.tow):key==='radio'?' '+activityNotes(id,cases.records[id]).join(' '):''
  radioPanel(goal,description+detail,options.map((label,choice)=>[label,()=>{
    if(fight){setPause(true);garage(fight,id,choice);return}
    if(cases.progress(id,key,choice))announce(sites.target(id)?.goal||activities[id].title+' · Filed')
  }]))
}
let fightSettings
// The motor inn call starts at its gate. Walking away re-arms it.
let innCleared=false,innAsked=false
function motorInn(){
  if(indoors||ride||innCleared||cases.call.stage>=6||cases.transporting)return
  const away=Math.hypot(player.x-MOTEL_GATE.x,player.z-MOTEL_GATE.z)
  if(away>16)innAsked=false
  if(innAsked||away>7)return
  innAsked=true
  cruiser.speed=0
  radioPanel('Bayou Motor Inn · Shots fired','Gunmen are holed up in the rooms. Going in locks the lot down until it is secured. Three waves.',[
    ['Lock it down and go in',()=>garage('motel')]
  ])
}
// Times the officer has gone down in this chase, and whether more backup was called.
let chaseDowns=0,moreBackup=false
// Short notices that sit above the fight and clear themselves.
function banner(id,text){
  document.getElementById(id)?.remove()
  const note=document.createElement('div')
  note.id=id
  note.className='banner'
  note.setAttribute('role','status')
  if(id==='reportBadge')note.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l4 4v14H6zM15 3v4h4M9 11h7M9 14h7M9 17h4"/></svg>'
  note.append(text)
  note.onanimationend=e=>{if(e.target===note)note.remove()}
  document.body.append(note)
}
function garage(operation='garage',id,approach=0){
  const pursuit=operation==='chase'
  const leg=cases.chase?.legs.length
  setPause(true)
  const frame=document.createElement('iframe')
  frame.id='garage'
  frame.title=activities[id]?.title||'The Last Delivery · Moss Motor'
  const url=new URL(location.href)
  url.searchParams.set('mission','combat')
  life.save()
  url.searchParams.set('scene',operation)
  url.searchParams.set('guidance',guide.mode)
  url.searchParams.set('music',music.volume)
  url.searchParams.set('approach',approach)
  if(fightSettings){
    url.searchParams.set('volume',fightSettings.volume)
    url.searchParams.set('calm',fightSettings.calm?'1':'0')
  }
  if(pursuit){
    url.searchParams.set('done',JSON.stringify(cases.chase.legs))
    url.searchParams.set('downs',chaseDowns)
    if(moreBackup)url.searchParams.set('help','1')
    url.searchParams.set('leg',leg)
    url.searchParams.set('route',cases.chase.route)
    if(cases.details?.backup||cases.chase.legs.some(l=>l.backup))url.searchParams.set('support','1')
  }
  url.searchParams.set('atmosphere',JSON.stringify(life.atmosphere))
  frame.src=url.href
  placePanel.close()
  const cancel=document.createElement('button')
  cancel.id='cancelGarage'
  cancel.textContent='Return to patrol'
  cancel.onclick=()=>close(false)
  function close(won,advance=false){
    window.removeEventListener('message',receive)
    frame.remove()
    cancel.remove()
    if(advance&&cases.pursuing)return garage('chase')
    resume()
    if(operation==='motel')return announce(won?'Lockdown lifted · The motor inn is secured':'The motor inn call is still open')
    if(cases.pursuing)return announce('Pursuit checkpoint · E at Moss Motor')
    if(cases.transporting){switchTow(true);return announce('Moss 41 · Reverse west with S · Stop beside the garage')}
    if(cases.pickups.length)return announce('Arrests awaiting pickup · R after active calls')
    if(pursuit)return announce(cases.chase.lost?'Job slip recovered · Return to Reception':'Manifest recovered · Return to Reception')
    if(id)return announce(sites.target(id)?.goal||'Return to patrol')
    announce(won?'Eli is safe. Take the envelope to the station.':'Eli is waiting at Moss Motor.')
  }
  function receive(event){
    if(event.source!==frame.contentWindow||event.origin!==location.origin)return
    if(event.data?.type==='music-volume')music.save(event.data.value)
    if(event.data?.type==='objective-mode')guide.save(event.data.mode)
    if(event.data?.type==='fight-settings')fightSettings={volume:event.data.volume,calm:event.data.calm}
    if(event.data?.type==='garage-ready'&&pursuit){
      frame.focus()
      banner('stretchName',(leg+1)+'/'+legs.length+' · '+legs[leg].title)
    }
    if(event.data?.type==='garage-ready')cancel.remove()
    if(event.data?.type==='garage-return'){
      const {report,sceneReport,choice,lost}=event.data
      let advance=false
      if(operation==='motel'){
        if(report)innCleared=true
      }else if(pursuit){
        const action=lost||choice==='withdraw'?'withdraw':choice==='restart'||choice==='backup'?'restart':report?'clear':null
        if(action&&!cases.pursue(leg,action,report,sceneReport))return
        advance=!!action
        if(action==='restart'){
          chaseDowns++
          if(choice==='backup')moreBackup=true
        }
        if(!cases.pursuing){chaseDowns=0;moreBackup=false}
        if(action==='clear'&&cases.pursuing){
          banner('stretchDone','Street secured')
          banner('reportBadge','Action Report')
        }
      }else if(report){
        if(operation==='yard')sceneReport.recovery=choice==='drive'&&!cases.call.stage?'drive':'dispatch'
        const saved=id?cases.progress(id,sites.target(id).step[0],approach,report,sceneReport):cases.advance(false,3,approach,report,sceneReport,choice)
        if(!saved)return
        advance=operation==='garage'
      }
      const seconds=event.data.seconds
      if(Number.isFinite(seconds)&&seconds>0&&seconds<86400)life.advanceSky(seconds)
      life.save()
      close(!!report,advance)
    }
  }
  window.addEventListener('message',receive)
  document.body.append(frame,cancel)
  frame.focus()
}
function describe(place){
  if(place===road.place)return road.contact()
  if(cases.call.stage>=6){
    if(!indoors&&place===intakeDoor&&escort.target(false)===intakeDoor)
      return changeArea(true,0,{x:-3,z:3.36,heading:0})
    if(!indoors&&place===world.places[0]&&cases.call.stage>=9&&cases.call.stage<=11)return changeArea(true,0)
    if(indoors&&place===room.places.at(-1))return changeArea(false)
    if(place===escort.target(indoors))return escort.interact()
    return announce(cases.call.goal)
  }
  // Shop doors let you straight in. The clues and jobs are waiting at the counter.
  // The robbery is the exception: it is staged from the sidewalk, before anyone goes in.
  const holdup=cases.records.robbery?.length===0&&sites.target('robbery')?.place===place
  if(!indoors&&!holdup&&[1,2].includes(world.places.indexOf(place)))return changeArea(true,world.places.indexOf(place))
  const choices=$('decisions')
  choices.replaceChildren()
  $('placeTitle').textContent=place.title
  $('placeText').textContent=place.text
  const index=(indoors?room:world).places.indexOf(place)
  const door=indoors?place===room.places.at(-1):!!interiors[index]
  $('transfer').hidden=!door
  $('transfer').textContent=indoors?'Exit to Main Street':'Enter '+interiors[index]?.title
  $('closePlace').textContent='Close'
  const {job,porch}=cases
  const beat=job.current
  const station=indoors&&building===0
  const stop=indoors&&!station?(index===0?building:-1):index
  if(!indoors&&radio.call.stage>0&&radio.call.stage<5&&index===4)return radio.contact()
  if(!indoors&&cases.pursuing&&cases.tracked==='delivery'&&(index===0||index===3)){
    return radioPanel('The Last Delivery · Pursuit',cases.chaseGoal+' · Eli and the envelope are safe.',[
      ['Resume pursuit',()=>garage('chase')],
      ['Let the runner go · Recover job slip',()=>{cases.pursue(cases.chase.legs.length,'withdraw');announce('Job slip secured · Continue to Reception')}]
    ])
  }
  const mainHere=beat&&!cases.pursuing&&!!beat.inside===station&&beat.place===stop
  const porchHere=!station&&porch.current?.place===stop
  const at=station?null:indoors?world.places[stop]:place
  const matches=Object.keys(cases.records).filter(id=>at&&sites.target(id)?.place===at)
  if(!indoors&&holdup)return activity('robbery')
  if(matches.includes(cases.tracked))return activity(cases.tracked)
  if(matches.length&&!mainHere&&!porchHere)return activity(matches[0])
  if(porchHere&&(!mainHere||cases.tracked==='porch')){
    const scene=porch.current
    $('placeTitle').textContent=scene.title
    $('placeText').textContent=scene.line
    for(const label of [scene.action,scene.alternate].filter(Boolean)){
      const button=document.createElement('button')
      button.textContent=label
      button.onclick=()=>{
        if(!cases.visit(stop,label===scene.alternate))return
        resume()
        announce(porch.result||'The porch light · '+world.places[porch.current.place].title)
      }
      choices.append(button)
    }
  }else if(mainHere){
    $('transfer').hidden=indoors||!door||index===0
    const question=job.step
    const intro=beat.line+(question===5?' '+cases.chaseNote:'')
    const show=(label,fn)=>{
      const button=document.createElement('button')
      button.textContent=label
      button.onclick=fn
      choices.append(button)
    }
    function commit(choice){
      if(question!==job.step)return
      if(question===3)return garage('garage',undefined,choice)
      if(!cases.advance(station,stop,choice))return
      choices.replaceChildren()
      if(job.result){
        const file=chapter(cases)
        endingCue=['honest','corrupt','keep'][outcomes.indexOf(job.result)]
        endingUntil=time+12
        $('placeTitle').textContent='Case closed'
        $('placeText').textContent=['CHAPTER ONE   /   THE LAST DELIVERY',job.result[1],...file.lines.slice(2),file.progress].join('\n\n')
        $('closePlace').textContent='Continue exploring'
        $('closePlace').focus()
        try{localStorage.setItem('delta.lastDelivery.'+actor,job.result[0])}catch{}
      }else if(beat.enter)changeArea(true)
      else resume()
    }
    function showOptions(){
      $('placeTitle').textContent=place.title
      $('placeText').textContent=intro
      choices.replaceChildren()
      if(question===5){
        outcomes.forEach(([label],i)=>show(label,()=>{
          choices.replaceChildren()
          $('placeTitle').textContent='Confirm disposition'
          $('placeText').textContent=label+'?\n\n'+endings[i].custody+'\n'+endings[i].official+'\n\nThis closes the main case. You can continue side stories and patrol.'
          show('Confirm · '+label,()=>commit(i))
          show('Review other choices',showOptions)
          choices.lastChild.focus()
        }))
        return
      }
      show(beat.action,()=>commit(0))
      if(question===1)show('Take a signed statement and duplicate receipt',()=>commit(1))
      if(question===3)approaches.slice(1).forEach((label,i)=>show(label,()=>commit(i+1)))
      for(const [label,answer] of interviews[question]||[])show(label,()=>{
        $('placeText').textContent=intro+'\n\n'+answer
      })
    }
    showOptions()
  }else if(job.result&&station&&[2,5,7].includes(index)){
    const file=chapter(cases)
    $('placeText').textContent=[file.ending.official,file.ending.custody,file.ending.voice,file.progress].join('\n')
  }else if(job.result&&!station&&stop===1){
    $('placeText').textContent=chapter(cases).ending.store
  }else if(job.step>=4&&!station&&stop===2){
    $('placeText').textContent='“His sister called. Eli made it home.”'
  }else if(!indoors&&index===3&&cases.records.tow?.length===5){
    $('placeText').textContent=repairNote(cases.records.tow)
  }else if(!indoors&&porch.result&&[6,7].includes(index)){
    $('placeText').textContent=index===6?'A collection slip hangs from the empty porch. Batch 17B picked up.':
      porch.result.startsWith('Routine')?'“The box is gone. Why did you tell them it was routine?”':'“Thank you for getting that address checked.”'
  }else if(station&&index===7){
    try{
      const last=localStorage.getItem('delta.lastDelivery.'+actor)
      if(last)$('placeText').textContent+=' Previous case · '+last
    }catch{}
  }
  if(station&&index===2)$('placeText').textContent+='\n\nOfficer inventory · '+cases.bags.evidence+' sealed items · '+cases.bags.gear+' seals available.'
  setPause(true)
  placePanel.showModal()
}
function talk(person,night,wet){
  const lines=conversation(person.id,night,wet,cases.job.step)
  $('placeTitle').textContent=person.role
  const history=life.speak(person.id)
  $('placeText').textContent=(history.visits?'Good to see you again, officer. ':'')+lines.reply
  $('transfer').hidden=true
  $('closePlace').textContent='Say goodbye'
  const choices=$('decisions')
  choices.replaceChildren()
  function ask(question,answer){
    const button=document.createElement('button')
    button.textContent=question
    button.onclick=()=>{$('placeText').textContent=answer}
    choices.append(button)
  }
  const file=chapter(cases)
  if(file.ending&&[9,36].includes(person.id))ask('What did we file?',file.ending.official+' · '+file.ending.custody)
  if(file.ending&&person.id===8)ask('About that delivery…',file.ending.supervisor)
  if(cases.job.step>=2&&[12,35].includes(person.id))ask('The county shipment?',file.ending?.store||'“Six. I counted them twice. You have the carbon.”')
  if(cases.job.step>=4&&[4,33].includes(person.id))ask('Did Eli make it home?', '“His sister called. She heard the truck come up the drive.”')
  const recollection={
    'West lot':life.account,
    Siren:'Heard that siren coming down Main. Is everybody all right?',
    Thunder:'That last clap rattled the windows. Might be time to head inside.',
    'Police activity':'Folks near the Picture House went quiet as soon as the police showed up.'
  }[person.memory||history.memory]
  if(person.id===30&&history.memory==='West lot'){
    const button=document.createElement('button')
    button.textContent=life.statement?'Review statement':'Record witness statement'
    button.onclick=()=>{
      life.interview()
      $('placeText').textContent=life.account+' · Saved in Detective Notebook'
      button.textContent='Review statement'
    }
    choices.append(button)
  }else if(recollection)ask('What just happened?',recollection)
  ask('How’s the weather?',lines.weather)
  if(cases.job.step&&!file.ending)ask('Any news about Eli?',lines.lead)
  setPause(true)
  placePanel.showModal()
}
let model,mixer,clips,actions,residents,createResident,nearby=[],torch
const visibilityRay=new T.Ray(),hit=new T.Vector3(),head=new T.Vector3()
const buildingBounds=world.obstacles.filter(b=>b.height>3).map(b=>new T.Box3(
  new T.Vector3(b.x-b.w/2,0,b.z-b.d/2),new T.Vector3(b.x+b.w/2,b.height+.4,b.z+b.d/2)
))
let occluded=false
function keepCharacterVisible(){
  if(!model)return
  head.set(player.x,1.3,player.z)
  visibilityRay.set(camera.position,head.clone().sub(camera.position).normalize())
  const distance=camera.position.distanceTo(head)
  const covered=!indoors&&buildingBounds.some(box=>visibilityRay.intersectBox(box,hit)&&camera.position.distanceTo(hit)<distance-.5)
  if(covered===occluded)return
  occluded=covered
  model.traverse(node=>{
    if(!node.isMesh)return
    node.renderOrder=occluded?15:0
    node.material.depthTest=!occluded
    node.material.depthWrite=!occluded
    node.material.transparent=occluded
    node.material.opacity=occluded?.65:1
    node.material.needsUpdate=true
  })
}
try{
  const both=await loadModels()
  const gltf=both[actor==='investigator'?1:0]
  model=clone(gltf.scene)
  model.traverse(node=>{if(node.isMesh)node.material=node.material.clone()})
  scene.add(model)
  const kit=wardrobe(model,actor==='deputy'?'SHERIFF':'POLICE')
  details=kit.animate
  kit.vest.visible=params.get('armor')==='vest'
  kit.pouch.visible=params.get('utility')==='pouch'
  optimizeActor(model,true)
  torch=new T.SpotLight(params.get('lamp')==='cool'?0xc4dfff:0xffedbe,48,12,.38,.64,1.6)
  torch.position.set(.1,1.35,.23)
  torch.target.position.set(.1,.1,5)
  torch.visible=false
  model.add(torch,torch.target)
  createResident=residentFactory(both)
  sites=locations(scene,world,cases,createResident,announce)
  sites.places.spill=road.place
  escort=custody(cases,player,world,interiors[0],radioPanel,announce,createResident,scene)
  radio=dispatch(scene,world,createResident,player,radioPanel,announce,cases,activity,escort)
  incidentScene=westLotScene(scene,world,createResident,announce)
  residents=neighborhood(scene,createResident)
  updateVisitors=visitors(world,scene,interiors,createResident)
  for(const area of interiors)area.updates=staffedRoom(area,createResident,player)
  model.traverse(node=>{if(node.isMesh){node.castShadow=node.receiveShadow=true}})
  mixer=new T.AnimationMixer(model)
  clips=gltf.animations
  actions=Object.fromEntries(['Idle','Walk','Run','Cuff','Search','Book','Enter car','Exit car','Escort'].map(name=>[name,mixer.clipAction(T.AnimationClip.findByName(clips,name))]))
  actions.Idle.play()
  visible=true
  $('enter').textContent='Enter Main Street';$('enter').disabled=false
  document.body.dataset.ready='true'
}catch(error){
  $('enter').textContent='Character could not load. Reload to retry.'
  console.error(error)
}
function motion(name){
  if(name===activeMotion)return
  if(previousAction){
    previousAction.stop()
    actions[activeMotion].stopFading().setEffectiveWeight(1)
  }
  const from=actions[activeMotion],to=actions[name]
  to.reset().setEffectiveWeight(1).play()
  if(['Walk','Run','Escort'].includes(activeMotion)&&['Walk','Run','Escort'].includes(name))to.time=from.time/from.getClip().duration*to.getClip().duration
  to.crossFadeFrom(from,.23,false)
  previousAction=from;fadeLeft=.25;activeMotion=name
}
let last=performance.now(),fpsFrames=0,fpsTime=0,lastFPS=0
function loop(now){
  requestAnimationFrame(loop)
  const elapsed=(now-last)/1000
  const dt=Math.min(elapsed,.05);last=now
  if(document.hidden)return
  if(paused&&!redraw)return
  redraw=false
  if(!entered){
    weather.update(0,0,player,daylight(life.minutes).night,Number(rain.value)/100,reduced.checked,quality.value==='low')
  }
  if(!paused){
    time+=dt
    if(input.consume('Escape')){$('pauseButton').click();return}
    if(input.consume('KeyM')||input.consume('map')){
      setPause(true)
      const position=indoors?world.places[building]:player
      let overview=false
      function showAtlas(){
        $('townMap').setAttribute('aria-label',overview?'Regional map':region(position.x,position.z)+' map')
        $('mapScope').textContent=overview?'Local map':'Regional map'
        drawMap($('atlas'),position,overview)
      }
      $('mapScope').onclick=()=>{overview=!overview;showAtlas()}
      showAtlas()
      $('townMap').showModal()
      return
    }
    if(input.consume('KeyI')){escort.inventory(indoors);return}
    if(input.consume('KeyB')&&cases.respond('backup'))announce('Backup responding')
    if(input.consume('KeyR')){
      if(cases.transporting){
        radioPanel('Moss 41 · Recovery','Dispatch can finish the delivery. Condition stays on the report.',[
          ['Request a tow',()=>{if(cases.delegateTow())switchTow(false)}]
        ])
        return
      }
      radio.radio()
      return
    }
    if(input.consume('KeyL')&&driving&&!ride&&!cases.transporting){
      signal=(signal+1)%3
      announce(['Emergency lights off','Emergency lights','Lights and siren'][signal])
    }
    if(input.consume('KeyG')&&!indoors)crashes.recover(player)
    if(input.consume('KeyV'))toggleCar()
    if(ride){
      ride.left-=dt
      if(ride.left<=0){driving=ride.enter;ride=null}
    }
    if(input.consume('KeyF')&&!driving)torch.visible=!torch.visible
    if(input.zoom)zoom=T.MathUtils.clamp(zoom+input.zoom*dt*.9,.58,1.8)
    const intent=ride?{x:0,z:0,run:false}:input.read(cameraYaw)
    const controls=driving&&!ride?input.drive():null
    if(controls){
      if(!cases.bags.fuel)controls.throttle=0
      if(cases.transporting&&cases.records.tow[3].details.condition==='Damaged')controls.throttle*=.55
    }
    const sky=life.tick(dt,$('autoDay').checked)
    day.value=life.minutes/14.4
    if($('autoRain').checked)rain.value=Math.round(life.rain*100)
    const night=sky.night,wet=Number(rain.value)/100
    const pedestrian=indoors?{x:0,z:100}:player
    const yielding=life.incident.travel>0||signal===2
    car.cruise=trafficSpeed(4.2,sky.period,wet,yielding)
    wagon.cruise=trafficSpeed(5.1,sky.period,wet,yielding)
    fuelDistance+=crashes.step(dt,controls,pedestrian,audio)
    if(controls){
      if(fuelDistance>=10){
        fuelDistance-=10
        if(!fuelPaused&&cases.spend('drive')&&!cases.bags.fuel)announce('Out of fuel · I for emergency reserve')
      }
      player.x=cruiser.x;player.z=cruiser.z
      world.patrol.rotation.y=-(cruiser.angle??0)
      world.patrol.position.set(player.x,.06,player.z)
    }
    const escorting=[7,9,10].includes(cases.call.stage)
    if(escorting)intent.run=false
    const distance=driving?0:advance(player,intent,dt,indoors?room.obstacles:world.obstacles)
    if(distance>.001){
      let delta=T.MathUtils.euclideanModulo(player.heading-faceAngle+Math.PI,Math.PI*2)-Math.PI
      faceAngle+=delta*Math.min(1,dt*12)
      motion(escorting?'Escort':intent.run?'Run':'Walk')
      const strideTime=distance/(intent.run?RUN:WALK)
      actions[activeMotion].timeScale=strideTime/dt
      walkDistance+=(intent.run?2.8:2.1)*strideTime
      if(walkDistance>1){audio.footstep(indoors?'pavement':surfaceAt(player.x,player.z));walkDistance%=1}
    }else motion(ride?(ride.enter?'Enter car':'Exit car'):escort.motion||'Idle')
    if(mixer)mixer.update(dt)
    details(time,activeMotion,reduced.checked)
    fadeLeft-=dt
    if(previousAction&&fadeLeft<=0){previousAction.stop();previousAction=null;actions[activeMotion].stopFading().setEffectiveWeight(1)}
    updateLabels()
    if(!indoors){road.update(player);sites.update(dt,player)}
    nearest=driving||ride?null:nearestPlace(player,indoors?room.places:world.places)
    if(!indoors&&!driving&&!nearest)nearest=nearestPlace(player,sites.nearby())
    if(!indoors&&!driving&&cases.spill<3&&!nearest)nearest=nearestPlace(player,[road.place])
    if(!indoors&&!driving&&!nearest)nearest=nearestPlace(player,world.town.sites)
    if(cases.call.stage>=6&&!driving){
      const target=escort.target(indoors)
      if(indoors&&(building!==0||cases.call.stage<9||cases.call.stage>=12))nearest=nearestPlace(player,[room.places.at(-1)])
      else if(cases.call.stage===8&&!escort.nearOffice())nearest=cases.spill<3?nearestPlace(player,[road.place]):null
      else if(!indoors&&(target===cruiser||cases.call.stage===6||cases.call.stage>=12))nearest=nearestPlace(player,[target])
      else if(!indoors&&target===intakeDoor)
        nearest=Math.hypot(player.x-target.x,player.z-target.z)<1.38?target:null
      else if(nearest!==target&&nearest!==room.places.at(-1))nearest=null
    }
    $('interact').hidden=!nearest
    if(nearest)$('placeName').textContent=nearest.title
    if(input.consume('KeyE')&&!ride&&nearest){
      describe(nearest)
    }
    briefing()
    motorInn()
    if(paused)return
    world.crashPose(car,wagon)
    const atmosphere=weather.update(time,dt,player,night,wet,reduced.checked,quality.value==='low',flashRequest,sky.sun)
    if(indoors)nearby=room.updates.map(update=>update(dt,sky.period,time))
    else nearby=residents(dt,time,night,wet,atmosphere.thunderCount,player,quality.value==='low',radio.call.stage>0&&radio.call.stage<5,signal,[car,wagon,cruiser],intent.run&&distance>.001,sky.period)
    if(indoors)room.light(night)
    visit=updateVisitors(dt,time,night,player,indoors?building:-1,nearby,reduced.checked,!!cases.call.stage,sky.period)
    if(!indoors)life.observe(player,signal===2)
    incidentScene(dt,time,life,sky,nearby,indoors,reduced.checked)
    for(const person of nearby)if(person.memory)life.remember(person.id,person.memory)
    world.unitLights(time,dt,night,signal>0,reduced.checked,controls,wet,driving,car.speed,wagon.speed)
    spill.intensity=signal?8*beacon(time,Math.floor(time*4)%2,reduced.checked):0
    spill.color.setHex(reduced.checked?0x9b96ff:Math.floor(time*4)%2?0xff2822:0x254aff)
    beam.intensity=driving?night*54:0
    audio.engine(time,Math.abs(cruiser.speed),driving,signal===2)
    escort.update(dt,indoors)
    if(!indoors)radio.update(dt,signal)
    // Keep the unrecorded witness reachable while the responding officer stands beside her.
    const witness=life.elapsed>=24&&!life.statement&&nearby.find(p=>p.id===30)
    const speaker=driving||ride?null:
      witness&&Math.hypot(witness.x-player.x,witness.z-player.z)<2.55?witness:closestSpeaker(player,nearby)
    $('talkPrompt').hidden=paused||!speaker
    if(speaker)$('speakerName').textContent=speaker.role
    if(input.consume('KeyT')&&speaker&&!paused)talk(speaker,night,wet)
    environmentState=atmosphere
    flashRequest=false
    music.update({...streetScore(cases,time<endingUntil?endingCue:null),voice:cases.call.stage!==lastCall})
    lastCall=cases.call.stage
    audio.update(time,night,wet,indoors?0:Math.max(0,1-Math.min(Math.abs(car.x-player.x),Math.abs(wagon.x-player.x))/22),atmosphere.train)
    if(time>noticeUntil)$('event').classList.remove('show')
    const nearVehicle=cases.call.stage<6&&!indoors&&!driving&&Math.hypot(player.x-cruiser.x,player.z-cruiser.z)<3.3&&!nearest
    $('vehiclePrompt').hidden=!nearVehicle
    if(nearVehicle)$('vehiclePrompt').textContent='V · Enter '+fleet[unit.selectedIndex][0]
    const roadName=player.z>210?locationName(player):player.x>265?region(player.x):''
    $('district').textContent=cruiser.disabled?'Vehicle disabled · G for recovery':driving?(roadName?roadName+' · ':'')+(cruiser.speed<-.01?'Reverse · ':'Patrol · ')+Math.round(Math.abs(cruiser.speed)*2.237)+' mph'+['',' · Lights',' · Siren'][signal]:indoors?room.title:locationName(player)
  }
  if(model){
    model.visible=!driving||!!ride
    marker.visible=!driving&&!ride
    model.position.set(player.x,indoors?.025:Math.abs(player.z)>5.45&&Math.abs(player.z)<9.6?.22:.05,player.z)
    model.rotation.y=faceAngle
    if(ride){
      const f=ride.enter?1-ride.left/.85:ride.left/.85
      const side=ride.spot.side??-1,seat=carPoint(cruiser,.48,side*.53)
      model.position.lerp(new T.Vector3(seat.x,.14,seat.z),f)
      model.rotation.y=(side>0?Math.PI:0)-(cruiser.angle??0)
    }
    marker.position.set(player.x,model.position.y+.015,player.z)
  }
  const target=indoors?new T.Vector3(player.x,0,player.z):survey?new T.Vector3(player.x,0,player.z-3):new T.Vector3(player.x,0,player.z-2)
  aim.lerp(target,1-Math.exp(-dt*5))
  const height=indoors?.43*zoom:survey?1.9:zoom
  camera.position.copy(aim).addScaledVector(offset,height)
  camera.lookAt(aim)
  if(!paused){
    const [step,caption]=missionStep()
    if($('objectiveStep').textContent!==caption)$('objectiveStep').textContent=caption
    const key=[cases.tracked,step,indoors?building:'street'].join('/')
    guide.update(now,key,input.consume('objective'),reduced.checked,camera,waypoint.visible?waypoint.position:null,waypoint)
  }
  keepCharacterVisible()
  renderer.render(indoors?room.scene:scene,camera)
  fpsFrames++;fpsTime+=elapsed
  if(fpsTime>=1){lastFPS=Math.round(fpsFrames/fpsTime);fpsTime=fpsFrames=0}
}
updateLabels()
world.pickup.position.set(car.x,.04,car.z)
$('environment').addEventListener('input',()=>{redraw=true})
for(const id of ['storm','survey'])$(id).disabled=true
requestAnimationFrame(loop)
// Read-only diagnostics used by the reproducible smoke test.
window.townStudy={getState:()=>({
  history:cases.history,passengers:cases.call.people.map(p=>p.name),backup:cases.call.backup,queue:cases.pickups.length,bags:{...cases.bags},unit:unit.value,signal,team:radio?.team,driving,cruiser:{...cruiser},call:radio?.call.stage,report:radio?.call.report(),
  visit,doors:world.doors.map(d=>d.rotation.y),porchStep:cases.porch.step,porchResult:cases.porch.result,
  ready:visible,tracked:cases.tracked,records:cases.records,spill:cases.spill,step:cases.job.step,result:cases.job.result?.[0],indoors,actor,nearby,entered,paused,player:{...player},surface:surfaceAt(player.x,player.z),
  motion:activeMotion,time,nearest:nearest?.title||null,
  building:indoors?room.title:null,wagon:{...wagon},car:{...car},drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,
  music:music.status(),audio:audio.ctx?.state||"idle",clock:daylight(life.minutes),incident:life.incident,night:daylight(life.minutes).night,rain:Number(rain.value)/100,environment:environmentState,fps:lastFPS,occluded,buildings:buildingCount,obstacleCount:world.obstacles.length
})}

}
