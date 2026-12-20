import {advanceVehicle,blocked,LIMITS} from './simulation.js'

// Heading is measured clockwise from east. Reverse through the same arc.
export function drive(box,controls,dt,obstacles,traffic){
  let distance=0
  const steer=controls.steer
  const target=controls.brake?0:controls.throttle*(controls.throttle<0?4:8-2*Math.abs(steer))*(controls.boost&&controls.throttle>0?2.25:1)
  const steps=Math.max(1,Math.ceil(dt/.025))
  const step=dt/steps
  for(let i=0;i<steps;i++){
    const limit=(controls.brake?24:target===0||target*box.speed<0?13:controls.boost?10:5)*step
    box.speed+=Math.max(-limit,Math.min(limit,target-box.speed))
    const travel=box.speed*step
    if(!travel)continue
    const turn=steer*travel/Math.max(3.6,box.w*.7)
    // Let a digital steering release settle onto a straight street.
    const heading=box.angle??0
    const cardinal=Math.round(heading/(Math.PI/2))*Math.PI/2
    const align=!steer&&heading!==cardinal&&Math.abs(heading-cardinal)<.055
    const mid=align&&clearLane(box,box.x,box.z,obstacles,traffic,cardinal)?cardinal:heading+turn/2
    const x=box.x+Math.cos(mid)*travel,z=box.z+Math.sin(mid)*travel
    const angle=mid+turn/2
    if(!clearLane(box,x,z,obstacles,traffic,angle)){
      box.speed=0
      break
    }
    distance+=Math.abs(travel)
    Object.assign(box,{x,z,angle:Math.atan2(Math.sin(angle),Math.cos(angle))})
  }
  return distance
}

// Traffic may approach from either direction or wrap onto a newly occupied road.
export function advanceTraffic(vehicle,pedestrian,cruiser,dt){
  const ahead=(cruiser.x-vehicle.x)*vehicle.direction
  const angle=cruiser.angle??0
  const reach=(Math.abs(Math.sin(angle))*cruiser.w+Math.abs(Math.cos(angle))*cruiser.d)/2
  const inLane=ahead>0&&ahead<10&&Math.abs(cruiser.z-vehicle.z)<reach+1.1
  const oldX=vehicle.x
  advanceVehicle(vehicle,inLane?{x:cruiser.x-3*vehicle.direction,z:vehicle.z}:pedestrian,dt)
  if(!clearLane(cruiser,cruiser.x,cruiser.z,[],[vehicle])){
    vehicle.x=oldX
    vehicle.speed=0
  }
}

// Separating axes for the rotated vehicle and an axis-aligned obstacle.
export function clearLane(box,x,z,obstacles,traffic,angle=box.angle??0){
  if(!Number.isFinite(x)||!Number.isFinite(z)||!Number.isFinite(angle))return false
  const c=Math.cos(angle),s=Math.sin(angle),a=Math.abs(c),b=Math.abs(s)
  const l=box.w/2,r=box.d/2,rx=l*a+r*b,rz=l*b+r*a
  if(x-rx<LIMITS.minX||x+rx>LIMITS.maxX||z-rz<LIMITS.minZ||z+rz>LIMITS.maxZ)return false
  function overlaps(o){
    if(o===box)return false
    const dx=o.x-x,dz=o.z-z,w=(o.w??4.7)/2,d=(o.d??2)/2
    return Math.abs(dx)<rx+w&&Math.abs(dz)<rz+d&&
      Math.abs(dx*c+dz*s)<l+w*a+d*b&&Math.abs(dz*c-dx*s)<r+w*b+d*a
  }
  return !obstacles.some(overlaps)&&!traffic.some(overlaps)
}

export function carPoint(box,forward,side){
  const angle=box.angle??0,c=Math.cos(angle),s=Math.sin(angle)
  return {x:box.x+forward*c-side*s,z:box.z+forward*s+side*c}
}

export function exitPoint(box,obstacles,traffic){
  for(const side of [-1,1]){
    const {x,z}=carPoint(box,.48,side*(box.d/2+.6))
    if(!blocked(x,z,obstacles)&&!traffic.some(v=>Math.abs(v.x-x)<3&&Math.abs(v.z-z)<1.55))
      return {x,z,heading:(side>0?0:Math.PI)-(box.angle??0),side}
  }
}

export function callout(){
  let stage=0,person,result='',seizure='',detail,backup=false,searched=0
  let people=[],decisions=[],escaped=null,booked=false,arrested=false
  const actions=()=>{
    if(stage===12)return {check:13}
    if(stage===13)return detail.wanted?{confirm:14}:{warn:5,cite:5}
    if(stage===14)return {talk:17,press:15}
    if(stage===15)return {catch:17,lose:17}
    if(stage===17)return {secure:6,delegate:5}
    if(stage===6&&detail)return {search:searched+1<people.length?6:7}
    if(stage===11&&decisions.length+1<people.length)return {transfer:11,discharge:11}
    return transitions[stage]
  }
  const goals=['','Check the theater door','Question the witness','Verify the warrant','Decide custody','File by radio · R',
    'Search at the theater','Escort to cruiser','Drive to the station · stop and exit with V',
    'Book at Reception','Place in Holding','Confirm disposition at Holding']
  const transitions=[{}, {collect:2},{question:3},{detain:4,release:5},{arrest:5,release:5,cuff:6},
    {file:0},{seal:7,divert:7},{load:8},{unload:9},{book:10},{hold:11},{transfer:5,discharge:5}]
  return {
    get stage(){return stage},
    get detail(){return detail},
    get title(){return detail?.title||'Picture House Alarm'},
    get backup(){return backup},
    get people(){return people},
    get decisions(){return decisions.slice()},
    get booked(){return booked},
    get arrested(){return arrested},
    get goal(){
      if(stage===6&&detail)return 'Search '+people[searched].name
      return goals[stage]||({12:'Check the brown sedan by River Mercantile',13:'Verify driver and plate',
        14:'Driver refusing · B backup or E to respond',15:'Passenger fleeing · Shift run · E intercept · B backup',
        17:'Secure occupants or delegate transport'})[stage]||''
    },
    get person(){return people[stage===6?searched:stage===11?decisions.length:0]||person},
    get result(){return result},
    start(c,incident){
      if(stage)return false
      detail=incident
      people=incident?incident.people.slice():[c]
      person=people[0];seizure=result='';stage=incident?(incident.traffic?12:6):1
      backup=booked=false;searched=0;decisions=[];escaped=null
      arrested=stage===6
      if(arrested)result='Arrest at scene · cuffs verified'
      return true
    },
    get seizure(){return seizure},
    allows(action){
      if(action==='backup')return !backup&&[4,6,7,12,13,14,15,17].includes(stage)
      return Object.hasOwn(actions(),action)
    },
    act(action){
      if(!this.allows(action))return false
      if(action==='backup'){backup=true;return true}
      stage=actions()[action]
      if(action==='check')result='Plate and ID checked'
      if(action==='warn'||action==='cite')result+=action==='warn'?' · Warning':' · Citation'
      if(action==='confirm')result+=' · Two active warrants confirmed · Driver refuses'
      if(action==='talk')result+=' · Complied after dialogue'
      if(action==='press')result+=' · Passenger ran'
      if(action==='catch')result+=' · Passenger intercepted'
      if(action==='lose'){escaped=people.pop();result+=' · '+escaped.name+' escaped'}
      if(action==='secure'||action==='delegate')result+=' · Arrest on confirmed warrant'+(action==='delegate'?' · transport delegated':'')
      if(['secure','delegate','arrest','cuff'].includes(action))arrested=true
      if(action==='search')result+=' · Searched '+people[searched++].name+' · property logged'
      if(action==='book')booked=true
      if(action==='transfer'||action==='discharge'){
        result+=' · '+people[decisions.length].name
        decisions.push(action==='transfer'?'County transfer':'Court release')
      }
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
      return person&&result?[detail?.title||'Bayou Picture House',people.map(p=>p.name).join(' / '),
        !detail&&'Door camera still and statement',backup&&'Backup requested',result].filter(Boolean).join(' · '):''
    }
  }
}
