import {blocked} from './simulation.js'

// Single-block driving. The cruiser stays parallel to the curbs.
export function drive(box,controls,dt,obstacles,traffic){
  const target=controls.throttle*(controls.throttle<0?4:8)
  const limit=(target===0||target*box.speed<0?13:5)*dt
  box.speed+=Math.max(-limit,Math.min(limit,target-box.speed))
  const clear=(x,z)=>clearLane(box,x,z,obstacles,traffic)
  const z=box.z+controls.steer*Math.min(2.8,Math.abs(box.speed)*.57)*dt
  if(clear(box.x,z))box.z=z
  const x=box.x+box.speed*dt
  if(clear(x,box.z))box.x=x
  else box.speed=0
}
export function clearLane(box,x,z,obstacles,traffic){
  return Number.isFinite(x)&&Number.isFinite(z)&&Math.abs(x)<41.5&&Math.abs(z)<=4.32&&
    !obstacles.some(b=>b!==box&&Math.abs(x-b.x)<(b.w+box.w)/2&&Math.abs(z-b.z)<(b.d+box.d)/2)&&
    !traffic.some(b=>Math.abs(x-b.x)<4.75&&Math.abs(z-b.z)<2)
}
export function exitPoint(box,obstacles,traffic){
  for(const dz of [1.6,-1.6]){
    const z=box.z+dz
    if(!blocked(box.x,z,obstacles)&&!traffic.some(v=>Math.abs(v.x-box.x)<4&&Math.abs(v.z-z)<1.55))
      return {x:box.x,z,heading:dz>0?0:Math.PI}
  }
}

export function callout(){
  let stage=0,person,result='',seizure=''
  const goals=['','Check the theater door','Question the witness','Verify the warrant','Decide custody','File by radio · R',
    'Search at the theater','Escort to cruiser','Drive to the station · stop and exit with V',
    'Book at Reception','Place in Holding','Confirm disposition at Holding']
  const transitions=[{}, {collect:2},{question:3},{detain:4,release:5},{arrest:5,release:5,cuff:6},
    {file:0},{seal:7,divert:7},{load:8},{unload:9},{book:10},{hold:11},{transfer:5,discharge:5}]
  return {
    get stage(){return stage},
    get goal(){return goals[stage]},
    get person(){return person},
    get result(){return result},
    start(c){
      if(stage)return false
      person=c;seizure=result='';stage=1
      return true
    },
    get seizure(){return seizure},
    allows(action){return Object.hasOwn(transitions[stage],action)},
    act(action){
      if(!this.allows(action))return false
      stage=transitions[stage][action]
      if(action==='arrest')result='Arrest on confirmed warrant · transport delegated'
      if(action==='release')result='Released pending review'
      if(action==='cuff')result='Arrest on confirmed warrant'
      if(action==='seal'||action==='divert'){
        seizure=action
        result+=' · Search of '+person.name+' · $60 and pills · '+(action==='seal'?'sealed clean':'diverted / tampered')
      }
      if(action==='book')result+=' · Booked at Reception'
      if(action==='hold')result+=' · Holding'
      if(action==='transfer')result+=' · County transfer'
      if(action==='discharge')result+=' · Released by court order'
      return true
    },
    report(){
      return person&&result?['Bayou Picture House',person.name,'Door camera still and statement',result].join(' · '):''
    }
  }
}
