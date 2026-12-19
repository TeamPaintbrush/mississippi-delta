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
  // The cruiser faces east, so the driver's door is on its north side.
  for(const dz of [-1.6,1.6]){
    const z=box.z+dz
    if(!blocked(box.x,z,obstacles)&&!traffic.some(v=>Math.abs(v.x-box.x)<4&&Math.abs(v.z-z)<1.55))
      return {x:box.x,z,heading:dz>0?0:Math.PI}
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
