import './style.css'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {makeWorld} from './world.js'
import {makeWeather} from './weather.js'
import {KeyboardInput} from './input.js'
import {advance,surfaceAt,nearestPlace,advanceVehicle} from './simulation.js'
import {TownAudio} from './audio.js'

const $=id=>document.getElementById(id)
const renderer=new T.WebGLRenderer({canvas:$('townCanvas'),antialias:true,powerPreference:'high-performance'})
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.17
const scene=new T.Scene()
const world=makeWorld(scene)
const camera=new T.PerspectiveCamera(42,1,.1,450)
const input=new KeyboardInput(),audio=new TownAudio()
const player={x:-30,z:-7.7,heading:0}
const car={x:-58,z:-2.7,speed:4.2,direction:1}
let dayClock=12
let environmentState={}
let entered=false,paused=true,time=0,zoom=1,survey=false,flashRequest=false,noticeUntil=0
const aim=new T.Vector3(player.x,0,player.z-2)
const offset=new T.Vector3(13.5,23,24)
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
$('day').oninput=()=>{dayClock=Number(day.value);$('autoDay').checked=false;updateLabels()}
function updateLabels(){
  $('dayOutput').value=Number(day.value)<35?'Sunset':Number(day.value)<75?'Blue hour':'Night'
  $('rainOutput').value=rain.value+'%'
  $('volumeOutput').value=$('volume').value+'%'
  $('clockLabel').textContent=$('dayOutput').value
}
rain.oninput=updateLabels
$('volume').oninput=()=>{audio.volume=Number($('volume').value)/100;updateLabels();audio.level(paused)}
$('survey').onclick=()=>{
  survey=!survey
  $('survey').textContent=survey?'Return to walking view':'Survey the block'
  announce(survey?'A look across Main Street':'Back on foot')
}
$('storm').onclick=()=>{rain.value=100;flashRequest=true;updateLabels()}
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
  if(value) $('interact').hidden=true
}
$('pauseButton').onclick=()=>{
  if(!entered)return
  setPause(true);popup.showModal()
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
  player.x=-30;player.z=-7.7;player.heading=0;faceAngle=0
  aim.set(player.x,0,player.z-2);survey=false;zoom=1
  $('survey').textContent='Survey the block'
  resume();announce('Back at the police station')
}
window.addEventListener('blur',()=>{if(entered&&!paused){setPause(true);popup.showModal()}})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&entered&&!paused){setPause(true);popup.showModal()}})
$('enter').onclick=async()=>{
  audio.start().catch(()=>announce('Audio unavailable. You can still explore.'))
  for(const id of ['storm','survey'])$(id).disabled=false
  entered=true;$('welcome').hidden=true;$('hud').hidden=false;$('hints').hidden=false
  setPause(false);$('townCanvas').tabIndex=0;$('townCanvas').focus()
  announce('Walk to a storefront. Press E to take a look.')
}

const marker=new T.Mesh(new T.RingGeometry(.38,.43,32),new T.MeshBasicMaterial({color:'#f1c374',transparent:true,opacity:.65,depthWrite:false}))
marker.rotation.x=-Math.PI/2;scene.add(marker)
let model,mixer,clips,actions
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
  const covered=buildingBounds.some(box=>visibilityRay.intersectBox(box,hit)&&camera.position.distanceTo(hit)<distance-.5)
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
  const gltf=await new GLTFLoader().loadAsync('./officer.glb')
  model=gltf.scene;scene.add(model)
  model.traverse(node=>{if(node.isMesh){node.castShadow=node.receiveShadow=true}})
  mixer=new T.AnimationMixer(model)
  clips=gltf.animations
  actions=Object.fromEntries(['Idle','Walk','Run'].map(name=>[name,mixer.clipAction(T.AnimationClip.findByName(clips,name))]))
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
  if(activeMotion!=='Idle'&&name!=='Idle')to.time=from.time/from.getClip().duration*to.getClip().duration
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
    weather.update(0,0,player,Number(day.value)/100,Number(rain.value)/100,reduced.checked,quality.value==='low')
  }
  if(!paused){
    time+=dt
    if(input.consume('Escape')){$('pauseButton').click();return}
    const intent=input.read(cameraYaw)
    const distance=advance(player,intent,dt,world.obstacles)
    if(distance>.001){
      let delta=T.MathUtils.euclideanModulo(player.heading-faceAngle+Math.PI,Math.PI*2)-Math.PI
      faceAngle+=delta*Math.min(1,dt*12)
      motion(intent.run?'Run':'Walk')
      walkDistance+=(intent.run?2.8:2.1)*dt
      if(walkDistance>1){audio.footstep(surfaceAt(player.x,player.z));walkDistance=0}
    }else motion('Idle')
    if(mixer)mixer.update(dt)
    fadeLeft-=dt
    if(previousAction&&fadeLeft<=0){previousAction.stop();previousAction=null;actions[activeMotion].stopFading().setEffectiveWeight(1)}
    if($('autoDay').checked){
      dayClock=Math.min(100,dayClock+dt*.35)
      day.value=dayClock
    }else dayClock=Number(day.value)
    updateLabels()
    nearest=nearestPlace(player,world.places)
    $('interact').hidden=!nearest
    if(nearest)$('placeName').textContent=nearest.title
    if(input.consume('KeyE')&&nearest){
      $('placeTitle').textContent=nearest.title;$('placeText').textContent=nearest.text
      setPause(true);placePanel.showModal()
    }
    advanceVehicle(car,player,dt)
    world.pickup.position.set(car.x,.04,car.z)
    const night=Number(day.value)/100,wet=Number(rain.value)/100
    const atmosphere=weather.update(time,dt,player,night,wet,reduced.checked,quality.value==='low',flashRequest)
    environmentState=atmosphere
    flashRequest=false
    audio.update(time,night,wet,Math.max(0,1-Math.abs(car.x-player.x)/22),atmosphere.train)
    if(time>noticeUntil)$('event').classList.remove('show')
    $('district').textContent=player.z>12?'The porches':player.x>24?'The quiet end of Main':'Bayou Main Street'
  }
  if(model){
    model.position.set(player.x,Math.abs(player.z)>5.45&&Math.abs(player.z)<9.6?.22:.05,player.z)
    model.rotation.y=faceAngle
    marker.position.set(player.x,model.position.y+.015,player.z)
  }
  const target=survey?new T.Vector3(0,0,-3):new T.Vector3(player.x,0,player.z-2)
  aim.lerp(target,1-Math.exp(-dt*5))
  const height=survey?1.9:zoom
  camera.position.copy(aim).addScaledVector(offset,height)
  camera.lookAt(aim)
  keepCharacterVisible()
  renderer.render(scene,camera)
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
  ready:visible,entered,paused,player:{...player},surface:surfaceAt(player.x,player.z),
  motion:activeMotion,time,nearest:nearest?.title||null,
  car:{...car},drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,
  audio:audio.ctx?.state||"idle",night:Number(day.value)/100,rain:Number(rain.value)/100,environment:environmentState,fps:lastFPS,occluded,buildings:world.places.length,obstacleCount:world.obstacles.length
})}
