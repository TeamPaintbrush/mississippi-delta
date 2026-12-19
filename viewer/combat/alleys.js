import * as T from 'three'
import {box,mark} from '../fleet/parts.js'
import {crew} from './suspects.js'
import {vehicle,crewCars} from '../fleet/vehicles.js'
import {batchRigid} from '../town/batch.js'
import {legs,leads,pursuitStep} from '../town/pursuit.js'
import {blocked} from '../town/simulation.js'

export const arenaBounds={left:-15,right:15,back:-8.75,front:19.5}
// Doors on the edge buildings, each with the way it faces. Gunmen rush out of them.
export const doorways=[
  ...[-13,-10.2,-3,3,10.2,13].map(x=>[x,-8.95,0,1]),
  ...[-6.5,3,8.5,15.5].flatMap(z=>[[-15.2,z,1,0],[15.2,z,-1,0]]),
  [-9.5,11.5,0,1],[9.5,11.5,0,1],[-7.5,8.5,1,0],[7.5,8.5,-1,0]
].map(([x,z,nx,nz])=>({x,z,nx,nz}))
export const entries=doorways.map(door=>({x:door.x+door.nx*.75,z:door.z+door.nz*.75,door}))
// Where used ammo and first aid can turn up again.
export const spots=[
  [-13,-6.5],[13,-6.5],[0,-6.5],[-12.5,-1],[12.5,-1],[-1,3],[-13,7],[13,7],
  [0,9.5],[-6,13],[6,13],[0,18],[-13,18],[13,18]
].map(([x,z])=>({x,z}))
// Places a vehicle can wait. Two are used each time, so it is never the same.
const east=0,west=Math.PI,north=-Math.PI/2,south=Math.PI/2
const bays=[[-10.5,16.5,east],[10.5,16,west],[12.5,3.5,north],[-12.5,-3.8,south]]
// The loading yard only has room for the two on its open north end.
export const parking=[0,1,2,3,4].map(leg=>bays.slice(0,leg===3?2:4).map(([x,z,heading],i)=>({kind:(i+leg)%4,x,z,heading})))
function parked(leg,luck=Math.random){
  const open=[...parking[leg]]
  return [0,1].map(()=>({...open.splice(Math.floor(luck()*open.length),1)[0],kind:Math.floor(luck()*4)}))
}
// Fuel drums standing where a charging vehicle may plough through them.
export const drums=[[-3,14.8],[3.2,-5],[-6,2.2]].map(([x,z])=>({x,z}))
export function rush(leg){return {bounds:arenaBounds,entries,spots,cars:parked(leg),waves:legs[leg].waves.slice(1),
  ambushes:leg===4?2:1,leg,lead:leads[leg]}}

export function alley(scene,leg,route){
  const lot=new T.Group(),walls=[],depot=route==='depot'
  scene.add(lot)
  const brick=[0x804d3b,0x6e5144,0x938574,0x595954,0x644739][leg]
  const block=(x,z,w,d,h,color)=>{
    box(lot,color,x,h/2,z,w,h,d,.025)
    walls.push({x,z,w,d,material:'concrete'})
  }
  // Crates and dumpsters keep their own meshes so a vehicle can scatter them.
  const props=[]
  const prop=(smash,x,z,w,d,h,color)=>{
    const mesh=new T.Group()
    box(mesh,color,0,h/2,0,w,h,d,.025)
    if(smash==='bin')box(mesh,0x232d27,0,h+.06,0,w+.1,.12,d+.1)
    mesh.position.set(x,0,z);scene.add(mesh)
    const wall={x,z,w,d,material:'concrete',smash}
    walls.push(wall)
    props.push({mesh,wall,home:{x,z}})
  }
  for(const {x,z} of drums){
    const mesh=new T.Group()
    for(const [y,h,r,color] of [[.55,1.1,.43,0x9a2f22],[.3,.07,.46,0x3a2a22],[.8,.07,.46,0x3a2a22],[.62,.16,.445,0xd8b13a]]){
      const band=new T.Mesh(new T.CylinderGeometry(r,r,h,10),new T.MeshStandardMaterial({color,roughness:.7}))
      band.position.y=y;band.castShadow=true;mesh.add(band)
    }
    mesh.position.set(x,0,z);scene.add(mesh)
    const wall={x,z,w:.86,d:.86,material:'metal',fuel:true,mesh}
    walls.push(wall)
    props.push({mesh,wall,home:{x,z}})
  }
  box(lot,0x494541,0,-.16,5.25,35,.31,32)
  for(let i=-7;i<=7;i++)box(lot,0x373734,i*2,.002,5.5,.024,.008,30)
  for(const side of [-1,1]){
    const x=side*6.6
    block(x,-9.45,8.6,1,3.7,brick)
    block(side*15.7,5.5,1,31,1.35,brick)
    block(side*13.5,-9.45,5.4,1,2.6,brick)
    block(side*9,20.5,13.4,1,1.35,brick)
    // Back buildings split off a side alley on each edge.
    block(side*9.5,8.5,4,6,2.1,brick)
    box(lot,0x34393a,side*9.5,2.16,8.5,4.2,.12,6.2)
    block(side*5.5,14.5,2.6,1.4,1.15,0x795332)
    for(const [x,z] of [[side*3.2,side<0?10:5],[side*12.8,side<0?3.5:12.5]]){
      prop('bin',x,z,1.8,1.1,1.25,0x405951)
    }
    for(let j=0;j<10;j++)box(lot,0x372f29,x,1.5,-8.935,4.6,.052+j*.004,.06)
    box(lot,0x34393a,x,1.4,-8.86,4.75,2.8,.14)
    for(let j=0;j<12;j++)box(lot,0x515558,x,.15+j*.22,-8.76,4.6,.17,.09)
    box(lot,0xffce83,x,3.12,-8.72,1.05,.15,.18)
    for(let j=0;j<6;j++)box(lot,0x332e26,side*15.08,1,-8+j*2.65,.18,2,.2)
    if(leg===1)block(side*6.5,-1.7,7,1,1.45,0x7a5141)
    if(leg>=3)block(side*6.7,-2,4.4,1.45,1.18,0x795332)
  }
  // Curb drains, stained expansion joints and worn lane paint remain flat to
  // keep the traversable ground consistent with the collision map.
  for(const side of [-1,1]){
    for(let j=0;j<28;j++){
      const z=-8.4+j
      box(lot,0x766b5c,side*14.85,.049,z,.62,.1,.968)
      if(j%4===1){
        box(lot,0x272323,side*14.15,.007,z,.64,.02,.84)
        for(let k=-3;k<=3;k++)box(lot,0x58524a,side*14.15,.02,z+k*.108,.62,.016,.035)
      }
      if(leg>=3){
        box(lot,0xb48548,side*3.72,.012,z,.074,.015,.93)
        if(j%3===1)box(lot,0xaca181,side*6.4,.012,z,5.3,.014,.075)
      }
    }
    for(let j=0;j<7;j++){
      const z=-6+j*4
      box(lot,0x302f2d,side*5,.008,z,9.95,.009,.023)
      for(let k=0;k<7;k++){
        box(lot,0x655445,side*(8+.8*Math.cos(k*3+j)),.025,z+Math.sin(k+j),.12,.018,.064).rotation.y=k
      }
    }
    if(leg>=3){
      for(let i=-2;i<=2;i++){
        const x=side*6.7+i*.8
        box(lot,0x996e43,x,1.19,-2,.764,.05,1.4)
        for(const dz of [-.73,.73])box(lot,0x412f25,x,.59,-2+dz,.055,1.18,.04)
      }
      for(const offset of [-1.65,1.65])box(lot,0x463e37,side*6.7+offset,.61,-2,.14,1.25,1.51)
    }
    const light=new T.PointLight(side<0?0xffb465:0xffda94,17,8,2)
    light.position.set(side*6.6,3,-7.95)
    scene.add(light)
    for(const [x,z] of [[side*13,7],[side*4,17]]){
      const lamp=new T.PointLight(0xffc27a,15,11,2)
      lamp.position.set(x,3,z)
      scene.add(lamp)
      box(lot,0x38342c,x,3.05,z,.3,.12,.3)
    }
    for(const i of [-1,1]){
      const x=side*6.6+i*2.72
      box(lot,0xc58733,x,.48,-8.31,.21,.96,.21)
      box(lot,0x38342c,x,.76,-8.31,.22,.14,.22)
    }
  }
  const exitZ=depot?18.6:-7.7
  if(leg!==4){
    for(let j=-2;j<=2;j++)box(lot,0xe2b457,j*.83,.023,exitZ,.56,.022,.32)
    mark(lot,depot?'DEPOT ST':'ALLEY', '#ffe3a1',0,.036,exitZ+(depot?-.6:.6),2.64,.54,0,true)
  }else{
    block(0,-9.45,4.6,1,4,brick)
    mark(lot,'DELTA FREIGHT  41','#f1d291',0,3.15,-8.84,4.2,.5,0)
  }
  // Vehicle models are built once the encounter has chosen what is parked where.
  const fleetCars=[]
  function vehicleModel(kind){
    const model=vehicle(crewCars[kind])
    const lamp=new T.SpotLight(0xffe6b2,0,18,.5,.6)
    lamp.position.set(2.6,.85,0);lamp.target.position.set(12,0,0)
    const puffs=(color,count)=>Array.from({length:count},()=>{
      const puff=new T.Mesh(new T.IcosahedronGeometry(.3,0),new T.MeshBasicMaterial({color,transparent:true,opacity:.45,depthWrite:false}))
      puff.visible=false;scene.add(puff)
      return puff
    })
    const doors=[1,-1].map(side=>{
      const hinge=new T.Group()
      hinge.position.set(.55,.9,side*.97)
      box(hinge,crewCars[kind][2],-.55,0,0,1.1,.95,.07)
      model.root.add(hinge)
      return {hinge,side,open:0}
    })
    // The passenger who leans out, and the flash of their shot.
    const shooter=new T.Group()
    box(shooter,0x2e3138,.35,1.38,1.02,.42,.55,.34)
    box(shooter,0x9a6b4f,.35,1.8,1.06,.28,.28,.28)
    box(shooter,0x2e3138,.62,1.52,1.24,.6,.13,.13)
    box(shooter,0x141414,.98,1.52,1.24,.26,.12,.08)
    shooter.visible=false
    const rear=kind===1?[1,-1].map(side=>{
      const hinge=new T.Group()
      hinge.position.set(-2.35,1.15,side*.92)
      box(hinge,crewCars[kind][2],0,0,-side*.45,.08,1.5,.88)
      model.root.add(hinge)
      return {hinge,side}
    }):[]
    const flash=new T.Mesh(new T.BoxGeometry(1,.035,.035),new T.MeshBasicMaterial({color:0xffd27a}))
    flash.visible=false;scene.add(flash)
    model.root.add(shooter,lamp,lamp.target);scene.add(model.root)
    return {...model,lamp,doors,shooter,rear,flash,flashTime:0,open:0,smoke:puffs(0x8d8a86,6),fire:puffs(0xff7a22,7)}
  }
  const van=leg===3?vehicle(['Freight','truck',0x6c817a,0x707876,'','',-1]).root:null
  const lamps=[]
  const cargo={x:12.3,z:-3.75,w:5.4,d:2,material:'metal'}
  if(van){
    scene.add(van);walls.push(cargo)
    for(const side of [-1,1]){
      const lamp=box(van,0xffffff,-2.74,.82,side*.68,.1,.22,.28)
      lamps.push(lamp)
      lamp.material=new T.MeshBasicMaterial({color:0xffebbc})
    }
  }
  const door=new T.Group(),bins=[],sheets=[]
  if(!leg){
    door.position.set(-3.9,0,-4);scene.add(door)
    box(door,0x45695f,.65,1.16,0,1.3,2.32,.14)
    block(-6.9,-4,6,.4,2.45,brick)
    mark(lot,'DINER', '#f4d596',-5,1.8,-3.76,1.35,.31,0)
    for(const x of [-1.65,1.65]){
      const bin=new T.Group()
      box(bin,0x405951,0,.51,0,.78,1,.78)
      box(bin,0x232d27,0,1.05,0,.88,.12,.86)
      bin.position.set(x,0,-2);scene.add(bin);bins.push(bin)
      walls.push({x,z:-2,w:1.25,d:.88,material:'metal'})
    }
  }
  const boots=new T.Group()
  if(leg===2){
    scene.add(boots)
    boots.position.set(1,0,-4.8)
    for(const side of [-1,1]){
      box(boots,0x312722,side*.19,.115,.08,.21,.23,.39,.04)
      box(boots,0x554739,side*.19,.44,0,.22,.51,.24)
    }
    box(boots,0x292421,0,.014,.24,.71,.01,.68)
    for(const z of [-3.35,.15]){
      box(lot,0x362c24,0,2.5,z,20,.034,.034)
      for(let i=-3;i<=3;i++){
        const sheet=box(scene,i%2?0x999884:0xb7b5ad,i*2.5,1.58,z,2.15,1.82,.05)
        sheet.material=sheet.material.clone()
        sheets.push(sheet)
      }
    }
  }
  // Low crates out in the open to fight from.
  for(const [x,z] of [[-4.5,4],[4.5,1.8],[-2.2,13],[3.4,15.5],[-9,1],[10,-5.5]]){
    if(leg===3&&z<0)continue
    prop('crate',x,z,1.7,.9,1.05,0x795332)
  }
  batchRigid(lot)
  const leaves=doorways.map(door=>{
    const frame=new T.Group()
    frame.position.set(door.x,0,door.z)
    frame.rotation.y=Math.atan2(door.nx,door.nz)
    box(frame,brick,0,1.3,-.2,1.95,2.6,.3)
    box(frame,0x0e0c0b,0,1.15,-.03,1.34,2.3,.08)
    for(const side of [-1,1])box(frame,0xc9a86f,side*.74,1.18,.05,.13,2.36,.18)
    box(frame,0xc9a86f,0,2.42,.05,1.62,.14,.2)
    box(frame,0xffce83,0,2.62,.08,.34,.12,.14)
    const leaf=new T.Group()
    leaf.position.set(-.66,0,.1)
    box(leaf,0x45695f,.66,1.14,0,1.3,2.26,.09)
    box(leaf,0xd9c08a,1.14,1.08,.08,.09,.09,.07)
    frame.add(leaf);scene.add(frame)
    return {door,leaf}
  })
  let runner,cook
  function prepare(create){
    if(leg<4)runner=create(crew[2],scene)
    if(!leg)cook=create(13,scene)
  }
  function reset(){
    for(const p of props){
      Object.assign(p.wall,p.home,{shoved:false})
      p.mesh.position.set(p.home.x,0,p.home.z);p.mesh.rotation.set(0,0,0)
      p.flight=null;p.mesh.visible=true
      delete p.wall.fuse;delete p.wall.lit
    }
    return walls.slice()
  }
  function setup(state){
    state.civilians.length=0
    // Six ammo boxes and four first-aid kits, spread around the lot.
    const place=list=>list.map(i=>({...spots[i],taken:false}))
    state.pickups.splice(0,state.pickups.length,...place([3,4,5,8,12,13]))
    state.medical.supplies.splice(0,state.medical.supplies.length,...place([6,7,2,11]))
    Object.assign(state.player,{x:leg===4&&depot?-2.6:0,z:depot?-5.7:17.5,ammo:state.player.gun.mag,reserve:state.player.gun.mag*3})
    state.chase={hint:legs[leg].warning}
    state.protected=leg<4?[{x:0,z:depot?-1:13,hp:1}]:[]
    // The first wave waits down the alley, nearest doorways first.
    const posts=entries.filter(p=>!blocked(p.x,p.z,walls)&&Math.hypot(p.x-state.player.x,p.z-state.player.z)>=10)
      .sort((a,b)=>Math.hypot(a.x-state.player.x,a.z-state.player.z)-Math.hypot(b.x-state.player.x,b.z-state.player.z))
    for(const [i,a] of state.foes.entries()){
      const {x,z,door}=posts[i]
      Object.assign(a,{x,z,cool:1.8+i*.4,morale:6,from:{x:door.x,z:door.z,at:.25}})
      state.arrivals.push({door,at:0})
    }
    if(leg===4)state.foes[2].role='Runner'
    if(leg===2){
      const z=depot?12:-4.8
      // This one was already waiting behind the sheets.
      Object.assign(state.foes[0],{x:1,z,concealed:'Hidden',from:null})
      state.arrivals.shift()
      boots.position.set(1,0,z)
    }
  }
  function step(state,dt,calm){
    const t=state.elapsed,clamp=n=>Math.max(0,Math.min(1,n))
    // Each door swings open, holds while its gunman steps out, then shuts.
    for(const {door,leaf} of leaves){
      let open=0
      for(const a of state.arrivals)if(a.door===door)open=Math.max(open,clamp((t-a.at)/.35)*clamp((a.at+2.2-t)/.4))
      leaf.rotation.y=-1.9*open
    }
    state.protected=[]
    if(runner){
      const z=depot?-1+3.45*t:13-3.45*t
      runner.model.visible=depot?z<20:z>-9
      if(runner.model.visible){
        runner.update(dt,0,z,depot?0:Math.PI,'Run',.04)
        state.protected.push({x:0,z,hp:1})
      }
    }
    if(cook){
      door.rotation.y=-1.45*clamp(t*2)
      const x=-3.25+clamp((t-.35)/4)*10.4
      cook.update(dt,x,-3.46,Math.PI/2,t<.35?'Look around':t<4.35?'Run':'Duck',.04)
      state.protected.push({x,z:-3.46,hp:1})
      for(const b of bins)b.rotation.z=-Math.sign(b.position.x)*1.53*clamp((t-.72)*3)
    }
    if(van){
      // Hold the truck while anyone is in the reversing lane.
      const next=Math.max(-11,cargo.x-dt*3.4)
      for(const lamp of lamps)lamp.visible=t>.6&&cargo.x>-11
      if(t<1.8)cargo.x=12.3
      else if(![state.player,...state.foes,state.police.partner].some(a=>a&&Math.abs(a.x-next)<3.1&&Math.abs(a.z-cargo.z)<1.4))cargo.x=next
      van.position.set(cargo.x,.05,cargo.z)
    }
    if(leg===2)boots.visible=!!state.foes[0].concealed
    for(const [i,s] of sheets.entries()){
      s.rotation.x=calm?0:Math.sin(t*2+i)*.09
      s.material.transparent=true
      const inFront=Math.abs(state.player.x-s.position.x)<1.55&&Math.abs(state.player.z-s.position.z)<2.35
      s.material.opacity=inFront?.12:t<2.6?.86:.24
    }
    // The runner's lead only grows once the last wave is down.
    for(const event of state.events){
      if(event.type!=='smash')continue
      const p=props.find(p=>p.wall===event.solid)
      if(p)p.flight={dx:event.dx,dz:event.dz,age:0,crate:event.solid.smash==='crate'}
    }
    for(const p of props){
      const f=p.flight
      if(!f||f.age>=.9)continue
      f.age+=dt
      if(f.crate){
        p.mesh.position.x+=f.dx*7*dt;p.mesh.position.z+=f.dz*7*dt
        p.mesh.position.y=Math.max(0,Math.sin(Math.PI*f.age/.9)*1.6)
        p.mesh.rotation.x+=dt*7;p.mesh.rotation.z+=dt*5
      }else{
        p.mesh.position.x+=(p.wall.x-p.mesh.position.x)*Math.min(1,dt*8)
        p.mesh.position.z+=(p.wall.z-p.mesh.position.z)*Math.min(1,dt*8)
      }
    }
    for(const [i,car] of (state.cars??[]).entries()){
      const model=fleetCars[i]??=vehicleModel(car.kind)
      const stopped=['wreck','out','burning','burnt'].includes(car.mode)
      const flipped=stopped&&car.ending==='flip'
      model.root.position.set(car.x,.04,car.z)
      model.root.rotation.y=-Math.atan2(car.dz,car.dx)
      model.update(t,car.speed,dt,car.lights&&!stopped?1:0,false,false)
      model.lamp.intensity=car.lights&&!stopped?60:0
      // A wreck sits nose-down, or rolls onto its side.
      model.root.rotation.z=stopped?-.04:car.mode==='rev'&&!calm?Math.sin(t*40)*.008:0
      model.roll=flipped?Math.min(1,(model.roll??0)+dt*3):0
      model.root.rotation.x=model.roll*1.57
      model.root.position.y=.04+model.roll*1
      for(const door of model.doors){
        door.open=stopped&&car.mode!=='wreck'?Math.min(1,door.open+dt*4):0
        door.hinge.rotation.y=door.side*1.15*door.open
      }
      model.shooter.visible=['rev','charge','reverse'].includes(car.mode)
      model.open=car.rear||car.backdoor>0&&car.backdoor<.5?Math.min(1,model.open+dt*5):0
      for(const door of model.rear)door.hinge.rotation.y=door.side*1.9*model.open
      for(const e of state.events){
        if(e.type!=='driveby'||Math.hypot(e.from.x-car.x,e.from.z-car.z)>2.5)continue
        const x=e.end.x-e.from.x,z=e.end.z-e.from.z
        model.flash.position.set(e.from.x+x/2,1.45,e.from.z+z/2)
        model.flash.rotation.y=-Math.atan2(z,x)
        model.flash.scale.x=Math.hypot(x,z)
        model.flashTime=.09
      }
      model.flash.visible=(model.flashTime-=dt)>0
      // A burnt-out wreck keeps burning low.
      const burning=car.mode==='burning'||car.mode==='burnt'
      for(const [list,on,speed] of [[model.smoke,stopped,.6],[model.fire,burning,2.2]]){
        for(const [j,puff] of list.entries()){
          puff.visible=on
          const rise=(t*speed+j/list.length)%1
          puff.position.set(car.x+car.dx*1.6+Math.sin(j*2.1)*.5,.9+rise*2.2,car.z+car.dz*1.6+Math.cos(j*2.1)*.5)
          puff.scale.setScalar(.4+rise*(list===model.fire?.8:1.4))
        }
      }
    }
    const next=pursuitStep({...state.player,elapsed:state.clearedAt===null?0:t-state.clearedAt,police:state.police,result:state.result},leg,route)
    state.result=next.result
    // The countdown only means something once the last gunman is down.
    state.chase.hint=state.clearedAt===null?'Resolve the ambush · B backup':next.hint
  }
  return {setup,prepare,step,reset}
}
