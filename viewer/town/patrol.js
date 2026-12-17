import {blocked} from './simulation.js'

// Single-block driving. The cruiser stays parallel to the curbs.
export function drive(box,controls,dt,obstacles,traffic){
  const target=controls.throttle*(controls.throttle<0?4:8)
  const limit=(target===0||target*box.speed<0?13:5)*dt
  box.speed+=Math.max(-limit,Math.min(limit,target-box.speed))
  const clear=(x,z)=>Math.abs(x)<41.5&&Math.abs(z)<=4.32&&
    !obstacles.some(b=>b!==box&&Math.abs(x-b.x)<(b.w+box.w)/2&&Math.abs(z-b.z)<(b.d+box.d)/2)&&
    !traffic.some(b=>Math.abs(x-b.x)<4.75&&Math.abs(z-b.z)<2)
  const z=box.z+controls.steer*Math.min(2.8,Math.abs(box.speed)*.57)*dt
  if(clear(box.x,z))box.z=z
  const x=box.x+box.speed*dt
  if(clear(x,box.z))box.x=x
  else box.speed=0
}
export function exitPoint(box,obstacles,traffic){
  for(const dz of [1.6,-1.6]){
    const z=box.z+dz
    if(!blocked(box.x,z,obstacles)&&!traffic.some(v=>Math.abs(v.x-box.x)<4&&Math.abs(v.z-z)<1.55))
      return {x:box.x,z,heading:dz>0?0:Math.PI}
  }
}

export function callout(){
  let stage=0,person,result=''
  const goals=['','Check the theater door','Question the witness','Verify the warrant','Decide custody','File by radio · R']
  return {
    get stage(){return stage},
    get goal(){return goals[stage]},
    get person(){return person},
    get result(){return result},
    start(c){
      if(stage)return false
      person=c;result='';stage=1
      return true
    },
    act(action){
      if(![[],['collect'],['question'],['detain','release'],['arrest','release'],['file']][stage].includes(action))return false
      if(action==='arrest'||action==='release'){
        result=action==='arrest'?'Arrest on confirmed warrant':'Released pending review'
        stage=5
      }else stage=(stage+1)%6
      return true
    },
    report(){
      return person&&result?['Bayou Picture House',person.name,'Door camera still and statement',result].join(' · '):''
    }
  }
}
