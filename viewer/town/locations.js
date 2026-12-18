import * as T from 'three'
import {box,round,mark} from '../fleet/parts.js'
import {vehicle} from '../fleet/vehicles.js'
import {activities,points} from './activities.js'

export function locations(scene,world,cases,create,announce){
  const places={}
  for(const [key,[index,,x,z,title]] of Object.entries(points))
    places[key]=index===null?{key,x,z,title}:world.places[index]
  const props=new T.Group()
  scene.add(props)
  function parked(kind,x,z,color){
    const car=vehicle(['Civilian',kind,color,color,'','',-1]).root
    car.position.set(x,.14,z)
    props.add(car)
    const body={x,z,w:kind==='truck'?5.3:4.8,d:2}
    world.obstacles.push(body)
    return {car,body}
  }
  const tow=parked('truck',39,16.7,0xc38428)
  const arm=box(tow.car,0x494541,-1.88,1.99,0,2.92,.21,.24)
  arm.rotation.z=-.59
  round(tow.car,0x282420,-3.05,2.09,0,.034,1.35)
  box(tow.car,0xf49619,0,2.01,0,.32,.18,1.18)
  mark(tow.car,'MOSS 41','#402917',.08,.82,-.966,1.36,.31,Math.PI)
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
  const smoke=Array.from({length:8},()=>new T.Mesh(new T.IcosahedronGeometry(.19,1),
    new T.MeshBasicMaterial({color:0xe5e6db,transparent:true,depthWrite:false})))
  props.add(...smoke)
  const actors=[[29,-38,8.45],[19,31,12.8],[15,11,-8.6],[1,10,-8],[3,12,-8],[22,26,9.5]].map(
    ([id,x,z])=>({...create(id,scene),x,z}))
  let elapsed=0
  function update(dt,player){
    elapsed+=dt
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
