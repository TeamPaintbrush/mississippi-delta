import {studio} from './inspect.js'
import {socialClips} from '../people/social.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {cast,groups} from '../people/cast.js'
import {prepare,dress} from '../people/models.js'
import css from './style.css?inline'

const style=document.createElement('style')
style.textContent=css
document.head.append(style)
const $=id=>document.getElementById(id)
if(import.meta.env.DEV || new URLSearchParams(location.search).has('menu')){
  const back=document.createElement('a')
  back.id='backToMenu'
  back.href=import.meta.env.DEV?'../':'Deputy.html'
  back.textContent='‹ Main menu'
  document.querySelector('nav').prepend(back)
}
const canvas=document.querySelector('canvas')
const scene=new T.Scene()
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
const camera=new T.OrthographicCamera(-1,1,1,-1,.01,60)
const orbit=new OrbitControls(camera,canvas)
orbit.enablePan=false
orbit.minZoom=.55
orbit.maxZoom=4
orbit.maxPolarAngle=Math.PI*.54
const fill=new T.HemisphereLight(0xfff3e0,0x77767e,1.6)
const key=new T.DirectionalLight(0xffe2bd,2.1)
key.position.set(-3,4,4)
const rim=new T.DirectionalLight(0xffd08d,3)
rim.position.set(3,3,-3)
scene.add(key,fill,rim)
$('lighting').onchange=()=>{
  const [a,b,c]=[[0xffe2bd,0xffd08d,1.6],[0xffae67,0xffc160,.92],[0x81adf7,0xff9759,.48]][$('lighting').selectedIndex]
  key.color.setHex(a);rim.color.setHex(b);fill.intensity=c
}
const chart=new T.Group()
scene.add(chart)
for(let i=0;i<=20;i++){
  const y=i/10
  const line=new T.Mesh(new T.PlaneGeometry(8,i%5?.002:.005),new T.MeshBasicMaterial({color:0xd8dfc4,transparent:true,opacity:i%5?.1:.3}))
  line.position.set(0,y,-.6)
  chart.add(line)
  if(i%5===0){
    const plate=document.createElement('canvas')
    plate.width=256;plate.height=64
    const ctx=plate.getContext('2d')
    ctx.font='40px monospace';ctx.fillStyle='#ddd9c7';ctx.fillText(y.toFixed(1)+' m',10,45)
    const label=new T.Mesh(new T.PlaneGeometry(.24,.06),new T.MeshBasicMaterial({map:new T.CanvasTexture(plate),transparent:true}))
    label.position.set(-1.95,y,-.59)
    chart.add(label)
  }
}
const shade=document.createElement('canvas')
shade.width=shade.height=128
const ctx=shade.getContext('2d'),grad=ctx.createRadialGradient(64,64,1,64,64,64)
grad.addColorStop(0,'#000b');grad.addColorStop(1,'#0000')
ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
const shadowMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(shade),transparent:true,depthWrite:false,side:T.DoubleSide})
const loader=new GLTFLoader()
const cache=new Map()
let gallery,exhibit,templates,active=[],lineup=false,paused=false,view='front'
const labelPoint=new T.Vector3()
function labelPositions(){
  if(!lineup)return
  for(const [i,item] of active.entries()){
    labelPoint.copy(item.root.position)
    labelPoint.y=-.06
    labelPoint.project(camera)
    const label=$('labels').children[i]
    label.style.left=(labelPoint.x+1)*50+'%'
    label.style.top=(1-labelPoint.y)*50+'%'
  }
}
function actor(c){
  if(cache.has(c.id))return cache.get(c.id)
  const model=dress(templates[c.base].scene,c)
  const shadow=new T.Mesh(new T.PlaneGeometry(.95,.56),shadowMat)
  shadow.rotation.x=-Math.PI/2+.15
  const root=new T.Group()
  root.add(shadow,model)
  const seat=new T.Mesh(new T.BoxGeometry(.47,.49*c.height,.41),new T.MeshStandardMaterial({color:0x614739}))
  seat.position.set(0,.245*c.height,-.08)
  root.add(seat)
  const item={c,model,root,seat,mixer:new T.AnimationMixer(model),clips:templates[c.base].animations}
  cache.set(c.id,item)
  return item
}
function motion(){
  for(const {mixer,clips,seat} of active){
    seat.visible=['Sit','Eat'].includes($('motion').value)
    mixer.stopAllAction()
    mixer.clipAction(T.AnimationClip.findByName(clips,$('motion').value)).reset().play()
    mixer.update(0)
  }
}
$('motion').onchange=()=>{$('routine').selectedIndex=0;motion()}
$('routine').onchange=()=>{
  for(const {mixer,clips,seat,c} of active){
    const name=c.routine[$('routine').selectedIndex-1]||$('motion').value
    seat.visible=['Sit','Eat'].includes(name)
    mixer.stopAllAction()
    mixer.clipAction(T.AnimationClip.findByName(clips,name)).reset().play()
    mixer.update(0)
  }
}
$('reset').onclick=motion
$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'Resume':'Pause'}
function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  renderer.setSize(w,h,false)
  const height=exhibit?exhibit.size*Math.max(1,h/w):Math.max(2.85,(lineup?4.3:1.65)*h/w)
  camera.top=height/2;camera.bottom=-height/2
  camera.right=height*w/h/2;camera.left=-camera.right
  camera.updateProjectionMatrix()
  labelPositions()
}
new ResizeObserver(resize).observe(canvas)
function frame(next){
  view=next
  camera.zoom=1
  orbit.target.set(0,.94,0)
  for(const item of active)item.root.rotation.y=lineup&&next==='side'?Math.PI/2:0
  const direction=next==='high'?[4.5,7.67,8]:next==='side'&&!lineup?[8,0,0]:[0,0,8]
  camera.position.copy(orbit.target).add(new T.Vector3(...direction))
  for(const id of ['front','side','high'])$(id).setAttribute('aria-pressed',String(id===view))
  orbit.update()
  resize()
}
for(const id of ['front','side','high'])$(id).onclick=()=>frame(id)
orbit.addEventListener('change',()=>{
  camera.updateMatrixWorld()
  labelPositions()
  chart.visible=lineup&&Math.abs(orbit.getAzimuthalAngle())<.05&&Math.abs(orbit.getPolarAngle()-Math.PI/2)<.05
})
function route(){
  const [mode,id]=location.hash.slice(1).split('/')
  const selected=cast.find(c=>c.id===id)||cast[0]
  lineup=mode==='lineup'
  const entries=lineup?cast.filter(c=>c.group===selected.group):[selected]
  $('single').href='#character/'+selected.id
  $('compare').href='#lineup/'+selected.id
  $('compare').classList.toggle('active',lineup)
  $('single').classList.toggle('active',!lineup)
  $('list').innerHTML=groups.map((group,i)=>'<h4>'+group+'</h4>'+cast.filter(c=>c.group===i).map(c=>
    '<a class="'+(c===selected?'active':'')+'" href="#'+(lineup?'lineup':'character')+'/'+c.id+'"><span>'+c.number+'</span>'+c.name+'</a>').join('')).join('')
  $('tag').textContent=lineup?'GROUP 0'+(selected.group+1)+' / HEIGHT IN METERS':'NPC '+selected.number+' / '+groups[selected.group].toUpperCase()
  $('role').textContent=lineup?groups[selected.group]:selected.name
  $('title').textContent=selected.name
  $('notes').innerHTML=selected.note+'<b>Temperament</b>'+selected.personality+'<b>Sunset · Dusk · Night</b>'+selected.routine.join(' / ')+'<b>Suggested location</b>'+selected.location+'<b>Base rig</b>'+(selected.base?'Investigator':'Deputy')+' · '+Math.round(selected.height*100)+'% height<b>Stage</b>Costume study'
  $('labels').innerHTML=lineup?entries.map(c=>'<a href="#character/'+c.id+'">'+c.name+'</a>').join(''):''
  for(const item of active)scene.remove(item.root)
  active=entries.map(actor)
  active.forEach(({root},i)=>{root.position.x=lineup?(i-(active.length-1)/2)*.89:0;scene.add(root)})
  chart.visible=lineup
  $('routine').onchange()
  frame(lineup?'front':view)
  camera.updateMatrixWorld()
  labelPositions()
}
$('asset').onchange=()=>{
  exhibit=gallery.items[Number($('asset').value)]
  $('role').textContent=exhibit.name
  $('tag').textContent='ASSET INSPECTION'
  orbit.target.set(exhibit.x,exhibit.y,exhibit.z)
  camera.zoom=1
  const az=exhibit.z>8?-1:1
  camera.position.copy(orbit.target).add(new T.Vector3(7,exhibit.size>=10?19:6,13*az))
  orbit.update()
  resize()
}
$('workspace').onchange=()=>{
  const index=$('workspace').selectedIndex
  for(const el of [$('roster'),$('details'),$('compare'),$('single'),$('labels'),document.querySelector('.toolbar')])el.hidden=!!index
  $('help').hidden=$('catalog').hidden=!index
  $('sky').hidden=index!==3
  if(!index){exhibit=null;route();return}
  gallery??=studio(renderer,templates)
  const [start,end]=[[0,0],[0,6],[6,17],[17]][index]
  $('asset').replaceChildren(...gallery.items.slice(start,end).map((item,i)=>new Option(item.name,start+i)))
  $('asset').onchange()
}
async function start(){
  $('workspace').disabled=true
  templates=await Promise.all(['/officer.glb','/investigator.glb'].map(path=>loader.loadAsync(path)))
  templates.forEach(g=>{prepare(g.scene);g.animations=socialClips(g.animations)})
  $('workspace').disabled=false
  window.addEventListener('hashchange',()=>{if(!exhibit)route()})
  route()
  $('status').hidden=true
  const clock=new T.Clock()
  let frames=0,since=performance.now()
  renderer.setAnimationLoop(now=>{
    const dt=Math.min(clock.getDelta(),.1)
    if(exhibit)gallery.update(exhibit,dt,Number($('night').value)/100,Number($('rain').value)/100)
    else if(!paused)for(const {mixer} of active)mixer.update(dt)
    renderer.render(exhibit?.scene||scene,camera)
    frames++
    if(now-since>1000){
      $('stats').textContent=Math.round(frames*1000/(now-since))+' FPS · '+renderer.info.render.calls+' calls · '+Math.round(renderer.info.render.triangles/1000)+'k tris'
      since=now;frames=0
    }
  })
}
start().catch(error=>{$('status').textContent='Cast review could not load. See the console.';console.error(error)})
