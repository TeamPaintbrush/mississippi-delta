import './menu.js'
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
function resize(){
  renderer.setSize(innerWidth,innerHeight)
  camera.aspect = innerWidth/innerHeight
  const small = innerWidth<=760
  camera.setViewOffset(innerWidth,innerHeight,small?0:-innerWidth*.16,small?innerHeight*.13:0,innerWidth,innerHeight)
}
window.onresize = resize
resize()
function frame(close,side=false){
  controls.target.set(0,close?(byId("actor").selectedIndex===0?1.50:1.56):.94,0)
  camera.position.set(...(close?[.37,1.62,1.06]:[1.23,1.24,innerWidth<=760?4.95:3.88]))
  if(!side&&!close&&byId('light').selectedIndex===3){
    controls.target.set(0,.89,.85)
    camera.position.set(-2.85,1.86,-2.62)
  }
  if(side) camera.position.set(innerWidth<=760?5:4.1, .94, 0)
  controls.update()
  byId('side').classList.toggle('active',side)
  byId('full').classList.toggle('active',!close&&!side)
  byId('face').classList.toggle('active',close)
}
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
  ['#28455e',0x96caff,1.7,0xff9854,4,0x6185ff,.7],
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
let model=roster[0]
scene.add(model.scene)
let mixer=new T.AnimationMixer(model.scene)
const torch=new T.Group()
model.scene.getObjectByName('Torch').add(torch)
const setScene=bayou(scene,torch)
byId('actor').onchange=()=>{
  mixer.stopAllAction()
  scene.remove(model.scene)
  model=roster[byId('actor').selectedIndex]
  model.scene.getObjectByName('Torch').add(torch)
  scene.add(model.scene)
  mixer=new T.AnimationMixer(model.scene)
  select.onchange()
  invalidate()
}
const categories={
  Movement:['Idle','Look around','Selection','Walk','Run','Turn','Crouch'],
  Equipment:['Radio','Check watch'],
  Flashlight:['Light scan','Light idle','Light walk','Light run','Light crouch','Light equip']
}
let category, power=true
const beam=byId('beam')
function updateScene(){
  const equip=select.value==='Light equip'
  const raised=!equip || (action.time>.71 && action.time<3.29)
  setScene(byId('light').selectedIndex===3,category==='Flashlight'&&power&&raised)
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
  select.replaceChildren(...categories[name].map(clip=>new Option(clip,clip)))
  byId('light').selectedIndex=name==='Flashlight'?3:0
  byId('light').onchange()
  select.onchange()
}
for(const button of document.querySelectorAll('#tools button')){
  button.onclick=()=>showCategory(button.textContent)
}
const timeline=byId('timeline')
const speed=byId('speed')
let action, paused=false
function pause(value){
  paused=value
  byId('pause').textContent=paused?'Resume':'Pause'
}
timeline.oninput=()=>{
  invalidate()
  pause(true)
  action.time=Number(timeline.value)/24
  mixer.update(0)
}
const pace={Walk:1.32,Run:3}
select.disabled=false
select.onchange=()=>{
  mixer.stopAllAction()
  action=mixer.clipAction(T.AnimationClip.findByName(model.animations,select.value)).reset().play()
  timeline.max=Math.round(action.getClip().duration*24)-1
  const rate=pace[select.value.replace('Light walk','Walk').replace('Light run','Run')]
  byId('pace').textContent=rate ?
    Math.round(120/action.getClip().duration)+' steps/min · '+rate+' m/s at 1×' : ''
  mixer.update(0)
}
showCategory('Movement')
byId('pause').onclick=()=>pause(!paused)
const clock=new T.Clock()
// A paused pose needs a redraw only when a control or the camera changes.
let dirty=true
function invalidate(){ dirty=true }
controls.addEventListener('change',invalidate)
for(const event of ['click','input','change','resize']) window.addEventListener(event,invalidate)
renderer.setAnimationLoop(()=>{
  const delta=clock.getDelta()
  if(byId("viewer").hidden)return
  controls.update()
  if(paused && !dirty) return
  dirty=false
  if(!paused) mixer.update(Math.min(delta,.2)*Number(speed.value))
  const frameIndex=Math.min(Number(timeline.max), Math.floor(action.time*24+.00001))
  timeline.value=frameIndex
  byId('count').value=(frameIndex+1)+'/'+(Number(timeline.max)+1)
  updateScene()
  renderer.render(scene,camera)
  if(!byId('loading').hidden) window.dispatchEvent(new Event('characterframe'))
})
