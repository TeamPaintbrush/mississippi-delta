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
let selected=0, comparing=false
function resize(){
  renderer.setSize(innerWidth,innerHeight)
  camera.aspect = innerWidth/innerHeight
  camera.zoom=comparing ? Math.min(.85,camera.aspect*.62) : 1
  const small = innerWidth<=760
  camera.setViewOffset(innerWidth,innerHeight,small?0:-innerWidth*.16,small?innerHeight*.13:0,innerWidth,innerHeight)
}
window.onresize = resize
resize()
function frame(close,side=false){
  controls.target.set(0,close?1.55:.94,0)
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
const cards=[...document.querySelectorAll('#cast button')]
const compare=byId('compare')
const mixers=roster.map(({scene:figure},i)=>{
  figure.visible=i===selected
  scene.add(figure)
  return new T.AnimationMixer(figure)
})
const torch=new T.Group()
roster[selected].scene.getObjectByName('Torch').add(torch)
const setScene=bayou(scene,torch)
const secondShadow=shadow.clone()
scene.add(secondShadow)

// Separate figures along the camera's horizontal axis even in side view.
const across=new T.Vector3()
function layout(){
  across.setFromMatrixColumn(camera.matrixWorld,0)
  const gap=comparing ? Math.min(.53,controls.getDistance()*.19) : 0
  for(const [i,figure] of roster.entries()){
    figure.scene.visible=comparing||selected===i
    figure.scene.position.copy(across).multiplyScalar(i===0?-gap:gap)
    const ground=i===0?shadow:secondShadow
    ground.visible=figure.scene.visible&&byId('light').selectedIndex!==3
    ground.position.copy(figure.scene.position)
  }
}

function changeCast(index,both){
  if(selected===index&&comparing===both)return
  selected=index
  comparing=both
  cards.forEach((card,i)=>card.setAttribute('aria-pressed',String(selected===i)))
  compare.setAttribute('aria-pressed',String(comparing))
  compare.textContent=comparing?'Show selected only':'Compare side by side'
  roster[selected].scene.getObjectByName('Torch').add(torch)
  camera.zoom=comparing ? Math.min(.85,camera.aspect*.62) : 1
  camera.updateProjectionMatrix()
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    renderer.domElement.animate([{opacity:.08},{opacity:1}],{duration:350,easing:'ease-out'})
  }
  invalidate()
}
cards.forEach((card,i)=>card.onclick=()=>changeCast(i,comparing))
compare.onclick=()=>changeCast(selected,!comparing)
const categories={
  Movement:['Idle','Look around','Selection','Walk','Run','Turn','Crouch'],
  Equipment:['Radio','Check watch'],
  Flashlight:['Light scan','Light idle','Light walk','Light run','Light crouch','Light equip']
}
let category, power=true
const beam=byId('beam')
function updateScene(){
  const action=actions[selected]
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
let actions, paused=false
function pause(value){
  paused=value
  byId('pause').textContent=paused?'Resume':'Pause'
}
timeline.oninput=()=>{
  invalidate()
  pause(true)
  actions.forEach((action,i)=>{
    action.time=Number(timeline.value)/24
    mixers[i].update(0)
  })
}
const pace={Walk:1.32,Run:3}
select.disabled=false
select.onchange=()=>{
  actions=mixers.map((mixer,i)=>{
    mixer.stopAllAction()
    const clip=T.AnimationClip.findByName(roster[i].animations,select.value)
    const action=mixer.clipAction(clip).reset().play()
    mixer.update(0)
    return action
  })
  const action=actions[selected]
  timeline.max=Math.round(action.getClip().duration*24)-1
  const rate=pace[select.value.replace('Light walk','Walk').replace('Light run','Run')]
  byId('pace').textContent=rate ?
    Math.round(120/action.getClip().duration)+' steps/min · '+rate+' m/s at 1×' : ''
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
  if(!paused) for(const mixer of mixers)mixer.update(Math.min(delta,.2)*Number(speed.value))
  layout()
  const action=actions[selected]
  const frameIndex=Math.min(Number(timeline.max), Math.floor(action.time*24+.00001))
  timeline.value=frameIndex
  byId('count').value=(frameIndex+1)+'/'+(Number(timeline.max)+1)
  updateScene()
  renderer.render(scene,camera)
  if(!byId('loading').hidden) window.dispatchEvent(new Event('characterframe'))
})
