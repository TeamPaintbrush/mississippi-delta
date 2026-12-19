import {cast} from '../people/cast.js'
import {fleet,vehicle} from '../fleet/vehicles.js'

// The west parking bay is outside the through lanes.
export function westLotScene(scene,world,create,announce){
  const witness=create({...cast[14],index:30,name:'Mabel Reed',shirt:'8e5243',look:'bag',height:1.02},scene)
  const thief=create({...cast[3],index:31,name:'Lot prowler',look:'cap',shirt:'503938',accent:'b08953'},scene)
  const deputy=create({...cast[8],index:32,name:'Deputy Bell',shirt:'484534',height:1.01},scene)
  const unit=vehicle(fleet[1])
  scene.add(unit.root)
  const box={x:-54,z:4.25,w:unit.width,d:2}
  let previous
  return (dt,time,district,day,nearby,inside,reduced)=>{
    const {phase,travel,officer,flee}=district.incident
    if(previous!==phase){
      if(phase==='calling')announce('911 · Mabel Reed reports a break-in at the west lot')
      if(phase==='responding')announce('Dispatch · Unit 32 responding west of the station')
      if(phase==='interview')announce('Unit 32 on scene · T to speak to Mabel across from the office')
      previous=phase
    }
    const active=travel>0
    const target=-54+15*travel
    // Yield at the edge of the lot if the player's cruiser occupies the bay.
    box.x=Math.min(target,Math.abs(world.cruiser.z-box.z)<2.1?world.cruiser.x-5.5:target)
    const index=world.obstacles.indexOf(box)
    if(active&&index<0)world.obstacles.push(box)
    if(!active&&index>=0)world.obstacles.splice(index,1)
    unit.root.visible=active
    if(active){
      unit.root.position.set(box.x,.06,box.z)
      unit.update(time,phase==='responding'?2.5:phase==='departing'?-2.5:0,dt,day.night,true,reduced)
    }
    function show(a,x,z,heading,activity){
      a.model.visible=!inside
      if(inside)return
      a.update(dt,x,z,heading,activity,.22)
      nearby.push({id:a.c.index,role:a.c.name,x,z,activity})
    }
    for(const a of [witness,thief,deputy])a.model.visible=false
    if(phase!=='cleared'||day.period>=1&&day.period<=6)
      show(witness,-36,8.75,-2,phase==='calling'?'Phone':phase==='break-in'?'Startle':phase==='interview'?'Talk':'Look around')
    if(flee<1&&(phase==='break-in'||phase==='calling'))
      show(thief,-39-6*flee,8.84,flee?-Math.PI/2:0,flee?'Run':'Loot')
    if(officer>0)show(deputy,box.x+(-36.95-box.x)*officer,5.75+2.62*officer,
      phase==='interview'&&district.elapsed<51?.8:-2.34,officer<1?'Walk':'Book')
  }
}
