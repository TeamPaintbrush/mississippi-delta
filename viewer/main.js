import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

const byId = id => document.getElementById(id)
const scene = new T.Scene()
const renderer = new T.WebGLRenderer({canvas:document.querySelector('canvas'), antialias:true, alpha:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,2))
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
function frame(close){
  controls.target.set(0,close?1.56:.94,0)
  camera.position.set(...(close?[.37,1.62,1.06]:[1.23,1.24,innerWidth<=760?4.95:3.88]))
  controls.update()
  byId('full').classList.toggle('active',!close)
  byId('face').classList.toggle('active',close)
}
byId('full').onclick = ()=>frame(false)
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
  ['#777773',0xfff6ea,2.7,0xffffff,2,0xe9f1ff,1.6]
]
byId('light').onchange=()=>{
  const [bg,k,a,r,b,f,c]=presets[byId('light').selectedIndex]
  document.body.style.setProperty('--glow',bg)
  for(const [light,color,value] of [[key,k,a],[rim,r,b],[fill,f,c]]){
    light.color.setHex(color)
    light.intensity=value
  }
}
byId('light').onchange()
const shadow = new T.Mesh(new T.PlaneGeometry(1.5,.94),new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(0.,0.,0.,.8*(1.-smoothstep(.0,.5,length(v-.5))));}'
}))
shadow.rotation.x=-Math.PI/2
scene.add(shadow)
const select=byId('clip')
const model=await new GLTFLoader().loadAsync('./officer.glb').catch(error=>{
  select.options[0].text='Could not load officer.glb'
  throw error
})
scene.add(model.scene)
const mixer=new T.AnimationMixer(model.scene)
select.replaceChildren()
for(const name of ['Idle','Look around','Selection','Walk','Run','Turn','Crouch','Radio','Check watch']){
  select.add(new Option(name))
}
select.disabled=false
select.onchange=()=>{
  mixer.stopAllAction()
  mixer.clipAction(T.AnimationClip.findByName(model.animations,select.value)).reset().play()
  mixer.update(0)
}
select.onchange()
byId('pause').onclick=()=>{
  mixer.timeScale=1-mixer.timeScale
  byId('pause').textContent=mixer.timeScale?'Pause':'Resume'
}
const clock=new T.Clock()
renderer.setAnimationLoop(()=>{
  mixer.update(Math.min(clock.getDelta(),.1))
  controls.update()
  renderer.render(scene,camera)
})
