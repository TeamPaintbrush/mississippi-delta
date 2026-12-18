import {setupLoadouts} from './loadout.js'
import {startRoutes} from './menu.js'
import {bayou} from './bayou.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

const byId = id => document.getElementById(id)
const scene = new T.Scene()
const renderer = new T.WebGLRenderer({canvas:document.querySelector('#viewer canvas'), antialias:true, alpha:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,2))
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.toneMapping = T.ACESFilmicToneMapping
const camera = new T.PerspectiveCamera(32,1,.02,30)
const controls = new OrbitControls(camera,renderer.domElement)
controls.enableDamping = true
controls.minDistance = .42
controls.maxDistance = 6
controls.maxPolarAngle = Math.PI*.57
let selected=0
function resize(){
  if(renderer.domElement.clientWidth!==innerWidth||renderer.domElement.clientHeight!==innerHeight)renderer.setSize(innerWidth,innerHeight)
  camera.aspect = innerWidth/innerHeight
  const small = innerWidth<=760
  const side=byId('side').classList.contains('active')
  const offset=byId('kit').hidden ? .16 : side ? -.055 : .035
  camera.setViewOffset(innerWidth,innerHeight,small?0:-innerWidth*offset,small?innerHeight*.13:0,innerWidth,innerHeight)
}
window.onresize = resize
resize()
function frame(close,side=false,overhead=false){
  controls.target.set(0,close?1.55:.94,0)
  camera.position.set(...(close?[.37,1.62,1.06]:[1.23,1.24,innerWidth<=760?4.95:3.88]))
  if(!side&&!close&&byId('light').selectedIndex===3){
    controls.target.set(0,.89,.85)
    camera.position.set(-2.85,1.86,-2.62)
  }
  if(overhead){
    controls.target.set(0,.94,0)
    camera.position.copy(controls.target).add(new T.Vector3(13.5,23,24).setLength(3.9))
  }
  if(side) camera.position.set(innerWidth<=760?-5:-4.1, .94, 0)
  controls.update()
  byId('overhead').classList.toggle('active',overhead)
  byId('side').classList.toggle('active',side)
  byId('full').classList.toggle('active',!close&&!side&&!overhead)
  byId('face').classList.toggle('active',close)
  resize()
}
byId('overhead').onclick = ()=>frame(false,false,true)
byId('full').onclick = ()=>frame(false)
byId('side').onclick = ()=>frame(false,true)
byId('face').onclick = ()=>frame(true)
frame(false)
const sky = new T.HemisphereLight(0xffefde,0x887463,1.25)
scene.add(sky)
function lamp(x,y,z){
  const light = new T.DirectionalLight()
  light.position.set(x,y,z)
  scene.add(light)
  return light
}
const key=lamp(-3,4,4), rim=lamp(2,2,-3), fill=lamp(4,1,2)
const presets=[
  ['#94633f',0xffd5a4,3.2,0xffac55,5,0xb6daff,1],
  ['#28455e',0x96caff,2.1,0xff9854,4,0x86acff,.95],
  ['#777773',0xfff6ea,2.7,0xffffff,2,0xe9f1ff,1.6],
  ["#223549",0xa9cfff,.86,0xffad61,2.15,0x5788ba,.42]
]
function lighting(){
  const night=byId('light').selectedIndex===3
  sky.intensity=night ? .36 : 1.25
  controls.maxPolarAngle=night?Math.PI*.53:Math.PI*.57
  shadow.visible=!night
  const [bg,k,a,r,b,f,c]=presets[byId('light').selectedIndex]
  document.body.style.setProperty('--glow',bg)
  for(const [light,color,value] of [[key,k,a],[rim,r,b],[fill,f,c]]){
    light.color.setHex(color)
    light.intensity=value
  }
}

const shadow = new T.Mesh(new T.PlaneGeometry(1.5,.94),new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(0.,0.,0.,.8*(1.-smoothstep(.0,.5,length(v-.5))));}'
}))
shadow.rotation.x=-Math.PI/2
scene.add(shadow)
const select=byId('clip')
const loader=new GLTFLoader()
const roster=await Promise.all(['./investigator.glb','./officer.glb'].map(path=>loader.loadAsync(path))).catch(error=>{
  byId('loading').textContent='Character loading failed. Reload to retry.'
  throw error
})
const mixers=roster.map(model=>new T.AnimationMixer(model.scene))
const torch=new T.Group()
const setScene=bayou(scene,torch)
const states=[]
const loadouts=setupLoadouts(roster,id=>{
  if(id==='sidearm'){
    pickVerb('Draw')
    showCategory('Weapons')
  }else if(id==='lamp'){
    power=true
    beam.textContent='Switch light off'
    showCategory('Flashlight')
  }else{
    showCategory('Movement')
    byId('light').selectedIndex=2
    lighting()
    frame(false)
  }
  invalidate()
})
new MutationObserver(()=>{resize();invalidate()}).observe(byId('kit'),{attributes:true,attributeFilter:['hidden']})
const repeat=byId('repeat')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let flashUntil=0
const spark=new T.PointLight(0xffb665,0,1.5)
const gestures=[...document.querySelectorAll('#gestures button')]
let verb='Draw'
function pickVerb(value){
  verb=value
  for(const button of gestures){
    const active=button.dataset.verb===verb
    button.classList.toggle('active',active)
    button.setAttribute('aria-pressed',String(active))
  }
}
for(const button of gestures)button.onclick=()=>{
  pickVerb(button.dataset.verb)
  select.onchange()
}
let action, outgoing
function finishBlend(){
  if(!outgoing)return
  outgoing.stop()
  action.stopFading().setEffectiveWeight(1)
  outgoing=null
}
function openCharacter(index){
  finishBlend()
  if(action){
    states[selected]={
      category,verb,repeat:repeat.checked,clip:select.value,time:action.time,paused,power,speed:speed.value,
      light:byId('light').selectedIndex,position:camera.position.clone(),
      target:controls.target.clone(),view:document.querySelector('nav button.active,#overhead.active').id
    }
    scene.remove(roster[selected].scene)
    action.stop()
    action=null
  }
  selected=index
  const figure=roster[index].scene
  scene.add(figure)
  figure.getObjectByName('Torch').add(torch)
  figure.getObjectByName('Spark').add(spark)
  const saved=states[index]
  loadouts.select(index)
  repeat.checked=saved?.repeat??false
  pickVerb(saved?.verb??'Draw')
  power=saved?.power??true
  beam.textContent=power?'Switch light off':'Switch light on'
  speed.value=saved?.speed??'1'
  showCategory(saved?.category??'Movement')
  if(saved){
    action.stop()
    action=null
    select.value=saved.clip
    select.onchange()
    action.time=saved.time
    mixers[selected].update(0)
    byId('light').selectedIndex=saved.light
    lighting()
    camera.position.copy(saved.position)
    controls.target.copy(saved.target)
    for(const id of ['full','side','face','overhead'])byId(id).classList.toggle('active',id===saved.view)
    controls.update()
    resize()
  }
  pause(saved?.paused??false)
  invalidate()
}
const categories={
  Movement:['Idle','Look around','Selection','Walk','Run','Turn','Crouch'],
  Weapons:['Idle','Walk','Run','Crouch','Turn'],
  Equipment:['Radio','Check watch'],
  Flashlight:['Light scan','Light idle','Light walk','Light run','Light crouch','Light equip']
}
let category, power=true
const beam=byId('beam')
function updateScene(){
  loadouts.pose(mixers[selected].time,action.getClip().name)
  const pulse=reduced.matches?0:Math.max(0,1-Math.abs(action.time*24%24-8)/2,(!paused&&performance.now()<flashUntil)?1:0)
  spark.intensity=category==='Weapons'&&verb==='Fire'?pulse**2*.85:0
  const equip=select.value==='Light equip'
  const raised=!equip || (action.time>.71 && action.time<3.29)
  setScene(byId('light').selectedIndex===3,category==='Flashlight'&&power&&raised,byId('lamp').value==='cool')
}
beam.onclick=()=>{
  power=!power
  beam.textContent=power?'Switch light off':'Switch light on'
}
byId('light').onchange=()=>{
  lighting()
  frame(false)
}
function showCategory(name){
  category=name
  for(const button of document.querySelectorAll('#tools button')){
    button.classList.toggle('active',button.textContent===name)
  }
  beam.hidden=name!=='Flashlight'
  byId('propActions').hidden=name!=='Weapons'
  byId('clipLabel').textContent=name==='Weapons'?'Movement':'Animation'
  select.replaceChildren(...categories[name].map(clip=>new Option(clip,clip)))
  byId('light').selectedIndex=name==='Flashlight'?3:selected===0?1:0
  byId('light').onchange()
  if(name==='Weapons')frame(false,true)
  select.onchange()
}
for(const button of document.querySelectorAll('#tools button')){
  button.onclick=()=>showCategory(button.textContent)
}
const timeline=byId('timeline')
const speed=byId('speed')
let paused=false
repeat.onchange=()=>{
  if(verb==='Fire')select.onchange()
}
function oneShot(){
  return category==='Weapons'&&(verb!=='Fire'||!repeat.checked)
}
function atEnd(){
  return oneShot() && action.time>=Number(timeline.max)/24
}
function pause(value){
  paused=value
  byId('pause').textContent=paused?(atEnd()?'Replay':'Resume'):'Pause'
}
timeline.oninput=()=>{
  finishBlend()
  invalidate()
  action.time=Number(timeline.value)/24
  pause(true)
  mixers[selected].update(0)
}
const pace={Walk:1.32,Run:3}
select.disabled=false
select.onchange=()=>{
  flashUntil=0
  const mixer=mixers[selected]
  finishBlend()
  const previous=action
  const name=category==='Weapons'?verb+' · '+select.value:select.value
  const clip=T.AnimationClip.findByName(roster[selected].animations,name)
  action=mixer.clipAction(clip).reset().play()
  if(previous && previous!==action && !paused){
    const gait=/\b(walk|run)$/i
    if(gait.test(previous.getClip().name)&&gait.test(name)&&category!=='Weapons'){
      action.time=previous.time/previous.getClip().duration*clip.duration
    }
    outgoing=previous
    action.crossFadeFrom(previous,.22,false)
  }else if(previous && previous!==action)previous.stop()
  mixer.update(0)
  timeline.max=category==='Weapons'&&verb==='Fire'&&!repeat.checked?23:Math.round(action.getClip().duration*24)-1
  if(category==='Weapons')pause(false)
  const rate=pace[select.value.replace('Light walk','Walk').replace('Light run','Run')]
  byId('pace').textContent=rate ?
    (rate===3?180:120)+' steps/min · '+rate+' m/s at 1×' : ''
}
byId('pause').onclick=()=>{
  if(paused&&atEnd())action.time=0
  pause(!paused)
}
const clock=new T.Clock()
// A paused pose needs a redraw only when a control or the camera changes.
let dirty=true
function invalidate(){ dirty=true }
controls.addEventListener('change',invalidate)
for(const event of ['click','input','change','resize']) window.addEventListener(event,invalidate)
startRoutes(openCharacter)
renderer.setAnimationLoop(()=>{
  const delta=clock.getDelta()
  if(byId("viewer").hidden||document.hidden)return
  controls.update()
  if(paused && !dirty) return
  dirty=false
  if(!paused){
    const step=Math.min(delta,.2)*Number(speed.value)
    const end=Number(timeline.max)/24
    // Frame 8 is the accent in each 24-frame cycle. Crossing detection
    // also catches it when the renderer skips a frame or the clip wraps.
    const before=action.time*24
    const after=(oneShot()?Math.min(end,action.time+step):action.time+step)*24
    if(category==='Weapons'&&verb==='Fire'&&
       Math.floor((before-8)/24)<Math.floor((after-8)/24)){
      flashUntil=performance.now()+55
      loadouts.sound([1,3].includes(byId('light').selectedIndex))
    }
    if(oneShot()&&action.time+step>=end){
      action.time=end
      mixers[selected].update(0)
      pause(true)
    }else mixers[selected].update(step)
    if(outgoing && !outgoing.enabled)finishBlend()
  }
  const frameIndex=Math.min(Number(timeline.max), Math.floor(action.time*24+.00001))
  timeline.value=frameIndex
  byId('count').value=(frameIndex+1)+'/'+(Number(timeline.max)+1)
  updateScene()
  renderer.render(scene,camera)
})
