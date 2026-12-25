import {feet} from './units.js'
import {residentFactory} from './residents.js'
import {crumple} from './crumple.js'
import {playerMusic} from '../music/player.js'
import {guidance} from './guidance.js'
import * as T from 'three'
import {fleet,crewCars,stateTrooper,olderSedan,workVan,farmPickup,countyBus,delivery,patrolBike,towTruck,ambulance} from '../fleet/vehicles.js'
import {roadVehicle} from '../fleet/riders.js'
import {roadLight} from '../fleet/road-light.js'
import {exits,inExit} from './grid.js'
import {box,mark} from '../fleet/parts.js'
import {batchRigid} from './batch.js'
import {roads,junctions,columns,rows,distance,green,kinds} from './roads.js'
import {garages,repairCost} from './accounts.js'
import {KeyboardInput} from './input.js'
import {TownAudio} from './audio.js'
import {district} from './living.js'
import {shift} from './shift.js'
import {fuelPaused} from './duty.js'

export function driveTown(scene,renderer,loadModels){
  const url=new URL(location.href)
  const actor=url.searchParams.get('actor')==='investigator'?'investigator':'deputy'
  const duty=shift(actor,false),b=duty.bags,life=district(actor)
  if(fuelPaused)b.fuel=100
  url.searchParams.delete('mission')
  const exit=()=>location.assign(url)
  if(duty.call.stage||duty.transporting||duty.activeCall())return exit()
  const sim=roads(duty,actor),s=sim.state,car=s.car,lots=s.parked
  const canvas=renderer.domElement,ui=document.createElement('div')
  ui.id='districtRoads'
  ui.innerHTML=`<header><a>‹ Main Street</a> BAYOU  /  DISTRICT ROADS <small></small></header>
    <aside hidden><div class="eyebrow">MOTOR POOL</div><strong></strong><p></p><canvas width="224" height="152"></canvas></aside>
    <footer hidden><div class="eyebrow"></div><strong></strong><p>W / S drive &nbsp; Mouse or A / D steer &nbsp; Space brake &nbsp; L lights &nbsp; E interact<br>F refuel &nbsp; R repair · G recovery &nbsp; B backup in a pursuit &nbsp; Esc return &nbsp; Tab show / hide</p><div id="roadGuide"></div></footer>`
  document.body.replaceChildren(canvas,ui)
  const el=q=>ui.querySelector(q)
  el('a').href=url.href
  document.title='District roads · Mississippi Delta'
  const input=new KeyboardInput('drive'),audio=new TownAudio()
  const music=playerMusic(el('aside canvas'),audio)
  let chasing=false,resolved=0
  const guide=guidance(el('#roadGuide'),el('aside canvas'),audio)
  window.addEventListener('keydown',()=>audio.start().catch(()=>{}),{once:true})
  window.addEventListener('pagehide',life.save)
  const camera=new T.PerspectiveCamera(46,1,.1,180)
  function resize(){
    camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
    renderer.setSize(innerWidth,innerHeight)
  }
  resize();window.addEventListener('resize',resize)
  const hemi=new T.HemisphereLight(0xffeed8,0x786451,1.85),sun=new T.DirectionalLight(0xffd29b,2)
  sun.position.set(-21,34,15)
  scene.add(hemi,sun)
  scene.background=new T.Color(0x94795b)
  scene.fog=new T.FogExp2(0x9e907e,.012)
  const lot=new T.Group(),signals=[]
  scene.add(lot)
  const piece=(c,x,y,z,w,h,d)=>box(lot,c,x,y,z,w,h,d)
  piece(0x424c35,0,-.24,0,240,.4,180)
  for(const x of columns){
    piece(0x38383a,x,-.06,0,11,.14,75)
    for(let z=-31;z<32;z+=2)if(Math.abs(z%32)>5&&Math.abs(z%32)<27)piece(0xb89656,x,.026,z,.11,.02,1.3)
  }
  for(const z of rows){
    piece(0x38383a,0,-.05,z,107,.14,11)
    for(let x=-47;x<48;x+=2)if(columns.every(c=>Math.abs(x-c)>5))piece(0xb89656,x,.04,z,1.3,.02,.11)
  }
  for(const p of junctions){
    const lights=[]
    for(const side of [-1,1]){
      const x=p.x+side*5.7,z=p.z+side*5.7
      piece(0x272625,x,1.65,z,.13,3.3,.13)
      piece(0x272625,x,3.3,z,1,.54,.48)
      const lamp=box(scene,new T.MeshBasicMaterial(),x,3.58,z,.76,.09,.39)
      lights.push(lamp)
      piece(0xe2d3b2,p.x+side*5.4,.04,p.z-side*2.6,.24,.018,4.5)
      piece(0xe2d3b2,p.x+side*2.6,.04,p.z+side*5.4,4.5,.018,.24)
    }
    signals.push({p,lights})
  }
  const names=['SHERIFF','DINER','MOSS  41','MERCANTILE','WILLOW','FREIGHT']
  for(let i=0;i<6;i++){
    const x=(i%3-1)*32,z=i<3?-16:16,side=i<3?1:-1
    piece(0x827766,x,.06,z,20,.18,20)
    for(const k of [-1,1]){
      const h=3+(i+3*k+6)%4,cx=x+k*4.6
      piece([0x85513c,0x85725a,0x666455][i%3],cx,h/2,z,8,h,14)
      piece(0x4d4941,cx,h,z,8.35,.25,14.4)
      piece(0x77726a,cx+1,h+.42,z-2,2.1,.82,2.2)
      piece(0x3a423f,cx,h+.87,z-2,.97,.09,1)
      for(let j=-1;j<=1;j++)piece(0xd7ac67,cx+j*2.27,1.62,z+side*7.05,1.55,1.9,.12)
      piece(0x354d49,cx,2.9,z+side*7.65,7.9,.24,1.6)
      for(let j=-3;j<=3;j++)piece(0x736b5c,cx+j,.17,z-side*8.4,.06,.03,2.8)
    }
    mark(lot,names[i],'#f8dfaa',x,7.35,z,12,2.4,0,true)
  }
  for(let i=0;i<64;i++){
    const x=i<32?i*3.7-56:(i%2?59:-59),z=i<32?(i%2?42:-42):(i-48)*2.8
    if([0,3,-3].some(d=>inExit(x+d,z)||inExit(x,z+d)))continue
    piece(0x493e2d,x,2,z,.52,4,.65)
    for(let n=0;n<3;n++){
      const crown=new T.Mesh(new T.IcosahedronGeometry(2.4+n*.35,0),new T.MeshStandardMaterial({color:[0x384026,0x5a592b,0x444d2b][n]}))
      crown.position.set(x+Math.cos(n*2),4+n,z+Math.sin(n*2));lot.add(crown)
    }
  }
  // Gravel exits: the levee road to the boat ramp, and the mill service road behind the west blocks.
  for(const e of exits)for(const [x0,x1,z0,z1] of e.rects)piece(0x6c6455,(x0+x1)/2,-.05,(z0+z1)/2,x1-x0,.14,z1-z0)
  piece(0x77716a,48,-.04,-60.8,6,.1,3.2)
  piece(0x2f4a52,48,-.16,-69,18,.1,13)
  mark(lot,'BOAT RAMP','#e2d3b2',48,.1,-42,6.4,1.1,0,true)
  mark(lot,'MILL RD','#e2d3b2',-60,.1,-16,5.2,1.2,0,true)
  mark(lot,'FREIGHT','#e2d3b2',64,.1,-14,7,1.4,0,true)
  for(const z of [-20,-8]){
    piece(0x844433,55.5,1.2,z,4,2.4,9)
    for(let i=-4;i<=4;i++)piece(0x64372a,55.5,2.44,z+i,4,.1,.16)
  }
  batchRigid(lot)
  const specs=[fleet[0],...['sedan','suv','truck','van'].map((type,i)=>[garages[i+1],type,[0x826044,0xc1ad83,0x375865,0x596451][i],0x49413b,'','',-1]),[crewCars[3][0],'sedan',0x826044,0x383738,'','',3]]
  specs[kinds.olderSedan]=olderSedan;specs[kinds.workVan]=workVan;specs[kinds.farmPickup]=farmPickup
  specs[kinds.bike]=delivery;specs[kinds.bus]=countyBus
  specs[kinds.tow]=towTruck;specs[kinds.ambulance]=ambulance
  specs[kinds.municipal]=fleet[1];specs[kinds.county]=fleet[2];specs[kinds.state]=stateTrooper;specs[kinds.patrolBike]=patrolBike
  let driver,loadingDriver
  const models=new Map()
  function draw(a,id,dt,night,controls){
    if(!models.has(a)){
      const m=roadVehicle(specs[id])
      if(a===car||a.siren)m.spill=roadLight(m.root,true)
      models.set(a,m);scene.add(m.root)
    }
    const m=models.get(a)
    const roll=a.roll||0
    m.root.rotation.set(roll,-a.angle,0,'YXZ')
    m.root.position.set(a.x,.08+.94*(1-Math.cos(roll))+Math.abs(Math.sin(roll))*.95,a.z)
    if(a.dents)crumple(m,a.dents)
    const lights=a===car?s.lights:!!a.siren
    m.update(s.t,a.speed,dt,night,lights,reduce,controls,life.rain)
    m.spill?.(s.t,night,life.rain,lights,reduce,controls?.brake)
  }
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
  const ctx=el('canvas').getContext('2d')
  function map(){
    // The view is wide enough to show the levee road and the service road beyond the grid.
    const k=1.3
    ctx.fillStyle='#111e1d';ctx.fillRect(0,0,224,152)
    ctx.strokeStyle='#6f796b';ctx.lineWidth=3;ctx.beginPath()
    for(const x of columns){ctx.moveTo(112+x*k,76-37.5*k);ctx.lineTo(112+x*k,76+37.5*k)}
    for(const z of rows){ctx.moveTo(112-53*k,76+z*k);ctx.lineTo(112+53*k,76+z*k)}
    ctx.stroke()
    ctx.strokeStyle='#8a7a58';ctx.lineWidth=2;ctx.beginPath()
    for(const e of exits){ctx.moveTo(112+e.at.x*k,76+e.at.z*k);for(const p of e.points)ctx.lineTo(112+p.x*k,76+p.z*k)}
    ctx.stroke()
    for(const a of [...lots,...s.traffic,...s.backup,car]){
      if(a===s.target&&s.searching){
        ctx.strokeStyle='#ffb452';ctx.beginPath()
        ctx.arc(112+s.lastSeen.x*k,76+s.lastSeen.z*k,9,0,7);ctx.stroke()
        continue
      }
      ctx.fillStyle=a===car?'#ffcb61':a===s.target||a===s.stop?'#ff6551':s.backup.includes(a)?'#6aa8ff':s.lights&&a===s.traffic[0]?'#f09d68':lots.includes(a)?'#72bba5':'#bbb5a7'
      ctx.beginPath();ctx.arc(112+a.x*k,76+a.z*k,a===car||a===s.target?4:2,0,7);ctx.fill()
    }
  }
  // Mouse steering: the car turns toward the pointer. A, D or the stick take over until the mouse moves again.
  let pointer=null
  const ray=new T.Raycaster(),ground=new T.Plane(new T.Vector3(0,1,0),0),aim=new T.Vector3()
  window.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse')pointer=e.target===canvas?new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2):null
  })
  document.addEventListener('pointerleave',()=>pointer=null)
  function steering(){
    const drive=input.drive()
    if(drive.steer)pointer=null
    if(!pointer)return drive
    ray.setFromCamera(pointer,camera)
    if(!ray.ray.intersectPlane(ground,aim)||distance(car,aim)<2)return drive
    const turn=Math.atan2(aim.z-car.z,aim.x-car.x)-car.angle
    const steer=Math.max(-1,Math.min(1,Math.atan2(Math.sin(turn),Math.cos(turn))*2))
    return {...drive,steer:car.speed<0?-steer:steer}
  }
  let last=performance.now(),confirm=0
  function frame(now){
    requestAnimationFrame(frame)
    const dt=Math.min(.05,(now-last)/1000);last=now
    if(input.consume('Escape'))return exit()
    if(input.consume('KeyL')&&!b.ride)s.lights=!s.lights
    if(input.consume('KeyB')&&!sim.callBackup())sim.tell(s.target&&!s.stop?'Backup is already on the way':'Backup is for an active pursuit')
    if(input.consume('KeyP')&&!sim.pursuit())sim.tell('Start in a cruiser beside the sheriff’s office')
    if(input.consume('KeyF'))sim.tell(duty.spend('refuel')?'Tank filled':duty.spend('reserve')?'Emergency fuel issued':'Tank full or insufficient cash')
    if(input.consume('KeyG'))sim.recover()
    if(input.consume('KeyR')){
      const paid=duty.transact('repair')
      if(paid)car.dents=[]
      sim.tell(paid?'Vehicle repaired':'No repairs due or insufficient cash')
    }
    if(input.consume('KeyE')){
      const action=sim.interact()
      if(action==='return')return exit()
      if(action?.lot){
        if(confirm===action.lot&&s.timer>0&&duty.transact('steal',action.lot))return location.reload()
        confirm=action.lot
        sim.tell('E again · Steal '+garages[confirm]+' · +35 law / +18 street')
      }
    }
    const controls=steering()
    sim.tick(dt,controls)
    audio.roadEffects(s.crash,s.skid)
    if(s.target&&!loadingDriver){
      loadingDriver=loadModels().then(templates=>{
        driver=residentFactory(templates)(3,scene)
        driver.model.visible=false
        return driver
      })
      window.roadStudy.driverReady=loadingDriver
    }
    if(s.driver&&driver?.model){
      const d=s.driver
      driver.model.visible=true
      driver.update(dt,d.x,d.z,Math.atan2(car.x-d.x,car.z-d.z),d.elapsed<.85?'Exit car':'Comply',.08)
    }
    const sky=life.advanceSky(dt,life.autoDay)
    sun.intensity=2.45-2*sky.night
    for(const {p,lights} of signals)for(const [i,lamp] of lights.entries()){
      lamp.material.color.setHex(green(p,s.t)===!i?0x71ff80:0xff2a18)
    }
    for(const [a,m] of models)if(a!==car&&!lots.includes(a)&&!s.traffic.includes(a)&&!s.backup.includes(a)){
      m.root.removeFromParent();models.delete(a)
    }
    for(const a of lots)draw(a,a.id,dt,sky.night)
    for(const a of s.traffic)draw(a,a.kind,dt,sky.night)
    for(const a of s.backup)draw(a,a.kind,dt,sky.night)
    draw(car,b.ride,dt,sky.night,controls)
    camera.position.set(car.x,24,car.z+15);camera.lookAt(car.x,0,car.z)
    audio.engine(s.t,Math.abs(car.speed),true,s.lights)
    if(chasing&&(!s.target||s.stop))resolved=s.t+5
    chasing=!!s.target&&!s.stop
    music.update({cue:chasing?'chase':'station',speed:Math.abs(car.speed),pursuit:chasing,
      clear:!chasing&&resolved>s.t,base:s.lights?2:0})
    audio.update(s.t,sky.night,life.rain,0,0)
    el('header small').textContent=sky.clock+'  /  $'+b.cash+'  /  FUEL '+b.fuel+'%'
    el('aside strong').textContent=garages[b.ride]+' · '+Math.round(Math.abs(car.speed)*2.237)+' mph'
    el('aside p').textContent='Engine '+(100-b['engine'+b.ride])+'% · Tires '+(100-b['tires'+b.ride])+'% · Repair $'+repairCost(b)
    const next=junctions.find(p=>distance(car,p)<12&&((p.x-car.x)*Math.cos(car.angle)+(p.z-car.z)*Math.sin(car.angle))>0)
    const signal=next?(green(next,s.t)===(Math.abs(Math.cos(car.angle))>.7)?'GREEN':'RED'):''
    el('footer .eyebrow').textContent=(s.lights?'EMERGENCY LIGHTS   /   ':'')+(signal||'DISTRICT ROUTE')
    el('footer strong').textContent=s.timer?s.notice:car.overturned?'Overturned · G for recovery':s.driver?'Driver surrendered · Stop nearby and press E for custody':s.stop?'Brake near the sedan · E for curbside handoff':s.searching?
      'Search last sighting · '+Math.ceil(s.remaining)+' s · '+s.backup.length+' backup':s.target?
      'Pursuit · '+feet(distance(car,s.target))+' ft · Hold within 36 ft for 2 s · '+Math.ceil(s.remaining)+' s · '+s.backup.length+' backup'+(sim.backupCalled()?'':' · B county and state'):
      b.ride?'Personal vehicle · Esc to return':s.lights?'E behind brown sedan · Traffic stop':'P pursuit at station · Green dots are parked cars'
    const dest=s.stop||(s.searching?s.lastSeen:s.target)||(!b.ride?{x:-34,z:2}:null)
    const goal=s.stop?'Approach the stopped vehicle':s.searching?'Search last sighting':s.target?'Follow the suspect with lights on':b.ride?'Explore the district':'Sheriff’s office · P to start a pursuit'
    el('#roadGuide').textContent=goal+(dest?' · '+feet(distance(car,dest))+' ft':'')
    const called=input.consume('objective')
    if(called)el('aside').hidden=el('footer').hidden=!el('aside').hidden
    guide.update(now,goal,called,reduce,camera,dest&&distance(car,dest)>4?dest:null)
    map();renderer.render(scene,camera)
  }
  window.roadStudy={state:s,bags:b,music:music.status}
  document.body.dataset.ready='true'
  requestAnimationFrame(frame)
}
