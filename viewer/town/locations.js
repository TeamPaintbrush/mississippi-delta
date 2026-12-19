import {wrecker} from '../fleet/wrecker.js'
import * as T from 'three'
import {box,mark} from '../fleet/parts.js'
import {vehicle} from '../fleet/vehicles.js'
import {activities,points} from './activities.js'

export function locations(scene,world,cases,create,announce){
  const places={}
  for(const [key,[index,,x,z,title]] of Object.entries(points))
    places[key]=index===null?{key,x,z,title}:world.places[index]
  const props=new T.Group()
  scene.add(props)
  function parked(kind,x,z,color){
    const car=kind==='truck'?wrecker().root:vehicle(['Civilian',kind,color,color,'','',-1]).root
    car.position.set(x,.14,z)
    props.add(car)
    const body={x,z,w:kind==='truck'?5.3:4.8,d:2}
    world.obstacles.push(body)
    return {car,body}
  }
  const tow=parked('truck',39,16.7,0xc38428)
  parked('sedan',26,11.1,0x345154)
  parked('sedan',-39,10.25,0x908465)
  for(const x of [35,43]){
    box(props,0x494842,x,1.9,17,.19,3.8,.19)
    box(props,0x494842,x,1.9,15,.19,3.8,.19)
  }
  box(props,0x524941,39,3.85,17,8.3,.2,5)
  box(props,0x665b54,39,1.9,19,8,3.8,.16)
  world.obstacles.push({x:39,z:19,w:8,d:.16})
  box(props,0x82482b,39,3.36,14.95,4,.74,.15)
  mark(props,'BAY 2','#fff0c1',39,3.36,14.86,2.7,.52,Math.PI)
  const parcel=new T.Group(),notice=new T.Group()
  props.add(parcel,notice)
  box(parcel,0x9d7347,4,.52,10.5,.88,.61,.7)
  box(parcel,0x613e22,4,.84,10.5,.13,.04,.71)
  box(parcel,0xf4e0ab,4,.51,10.13,.64,.33,.03)
  mark(parcel,'17B','#452a14',4,.51,10.1,.54,.21,Math.PI)
  box(notice,0x49382c,4,.8,10.5,.08,1.4,.08)
  box(notice,0xfcebc9,4,1.39,10.5,1.12,.49,.04)
  mark(notice,'COLLECTED','#473221',4,1.4,10.46,.96,.23,Math.PI)
  box(props,0x272d2d,36.3,2.64,-9.55,.49,.26,.6)
  box(props,0x0e1418,36.3,2.64,-9.22,.21,.17,.09)
  box(props,0x925b36,35.4,1.18,-9.61,.18,.49,.1).rotation.z=.38
  const bay=new T.Group(),receipt=new T.Group()
  props.add(bay,receipt)
  for(const x of [22,24])box(bay,0x382f27,x,.235,-8.45,.19,.014,1.7)
  box(receipt,0xe7d3a8,22,1.35,-9.36,1.43,.67,.04)
  mark(receipt,'MOSS 41','#2a231b',22,1.35,-9.32,1.25,.28)
  const smoke=Array.from({length:8},()=>new T.Mesh(new T.IcosahedronGeometry(.19,1),
    new T.MeshBasicMaterial({color:0xe5e6db,transparent:true,depthWrite:false})))
  props.add(...smoke)
  const actors=[[29,-38,8.45],[19,31,12.8],[15,11,-8.6],[1,10,-8],[3,12,-8],[22,26,9.5]].map(
    ([id,x,z])=>({...create(id,scene),x,z}))
  let elapsed=0
  function update(dt,player){
    elapsed+=dt
    parcel.visible=cases.porch.step<4
    notice.visible=!parcel.visible
    receipt.visible=cases.records.tow?.length===5
    bay.visible=!receipt.visible
    const count=id=>cases.records[id]?.length??0
    for(const [id,key] of [['motorist','shoulder'],['lane','lane']]){
      const place=places[key]
      if(Math.hypot(player.x-place.x,player.z-place.z)<6&&cases.discover(id))announce(activities[id].title+' · E to investigate')
    }
    if(tow.car.visible&&count('tow')>=4){
      tow.car.visible=false
      world.obstacles.splice(world.obstacles.indexOf(tow.body),1)
    }
    smoke.forEach((p,i)=>{
      const f=(elapsed*.46+i/8)%1
      p.position.set(-37.35+f*.55,1.15+f*2,10.18+Math.sin(i)*.12)
      p.scale.setScalar(.4+f*1.2)
      p.material.opacity=(1-f)*.38
      p.visible=count('motorist')<2
    })
    const lane=!!cases.records.lane
    const visible=[count('motorist')<2,count('tow')<3,lane&&count('lane')<3,lane&&count('lane')<2,lane&&count('lane')<2,count('vehicle')<3]
    actors.forEach(({model,update,x,z},i)=>{
      model.visible=visible[i]&&Math.hypot(player.x-x,player.z-z)<24
      if(model.visible)update(dt,x,z,Math.atan2(player.x-x,player.z-z),i===0?'Phone':i===2&&count('lane')<2?'Duck':'Talk')
    })
  }
  function target(id){
    const record=cases.records[id]
    const step=record&&activities[id].steps[record.length]
    if(step)return {step,place:places[step[0]],goal:step[0]==='radio'?step[1]+' · R':step[1]}
  }
  function nearby(){
    return Object.keys(cases.records).map(id=>target(id)?.place).filter(p=>p?.key)
  }
  return {target,nearby,update,places}
}
