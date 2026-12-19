import {activities} from './activities.js'
import {response} from './reactions.js'
import {vehicle,crewCars} from '../fleet/vehicles.js'
import {members} from '../people/crews.js'

export function dispatch(scene,world,create,player,open,announce,shift,activity,custody){
  const {call}=shift,cache=new Map()
  const lot={x:42,z:-12.15,w:2,d:5.55}
  const cars=new Map()
  let actors=[],team=[],react,parked
  function arrive(c){
    const crew=members.filter(m=>m.gang===c.gang)
    actors=crew.map(member=>{
      if(!cache.has(member.id))cache.set(member.id,create(member,scene))
      return cache.get(member.id)
    })
    react=response(crew)
    if(!cars.has(c.gang))cars.set(c.gang,vehicle(crewCars[c.gang]).root)
    parked=cars.get(c.gang)
    parked.position.set(lot.x,.05,lot.z)
    parked.rotation.y=Math.PI/2
    scene.add(parked)
    world.obstacles.push(lot)
  }
  function clear(){
    for(const a of actors)a.model.visible=false
    team=[]
    parked.removeFromParent()
    world.obstacles.splice(world.obstacles.indexOf(lot),1)
  }
  function radio(){
    const current=shift.activeCall()
    if(current){
      const step=activities[current].steps[shift.records[current].length]
      if(step[0]==='radio')return activity(current)
      return open(activities[current].title,step[1],[['Track call',()=>shift.track(current)]])
    }
    if(call.stage===5){
      open('Incident report',call.report(),[['File report',()=>{
        if(shift.respond('file'))announce(shift.warning||(shift.bags.suspicion>=60?'Under review · Pay withheld':'Report filed · +$25'))
      }]])
    }else if(call.stage)open('Dispatch · '+call.title,call.stage>=6?call.goal:call.goal+' at the closed theater on the east end of Main.',
      call.allows('backup')?[['Request backup',()=>shift.respond('backup')]]:[])
    else{
      const options=[['Accept · Picture House Alarm',()=>{
        if(!shift.accept())return
        arrive(call.person)
        announce('Dispatch · Check the theater door')
      }]]
      for(const [id,entry] of Object.entries(activities)){
        if(entry.kind==='call'&&!shift.records[id]&&!shift.delegated.includes(id))options.push(['Accept · '+entry.title,()=>{
          if(shift.discover(id))announce(entry.steps[0][1])
        }])
      }
      const available=Object.keys(activities).filter(id=>activities[id].kind==='call'&&!shift.records[id]&&!shift.delegated.includes(id))
      if(available.length)options.push(['Assign a call to another unit',()=>open('Other units','Select a call to hand off. No player pay or evidence is awarded.',available.map(id=>[activities[id].title,()=>{
        if(shift.delegate(id))announce('Unit 32 assigned · '+activities[id].title)
      }]))])
      const take=(source)=>()=>{
        if(shift.take(source,world.cruiser))announce(call.goal)
      }
      const pickup=shift.pickups[0]
      if(pickup)options.push(['Custody pickup · '+pickup.title+' · '+pickup.people.length,take('pickup')])
      options.push(['Traffic stop · Signal violation',take('signal')],['Traffic stop · Wanted sedan',take('wanted')])
      if(shift.reports.length)options.push(['Read last report',()=>open('Last report',shift.reports.at(-1),[])])
      open('Dispatch · Available calls','A silent door alarm came in from Bayou Picture House. Choose one assignment.',options)
    }
  }
  function contact(){
    const c=call.person
    const option=(label,action)=>[label,()=>{
      if(!shift.respond(action,world.cruiser))return
      if(call.stage===5||call.stage===6)clear()
      custody.animate(action)
      announce(call.goal)
    }]
    switch(call.stage){
      case 1:open('Door camera · '+c.crew,'A still shows someone forcing the lock. Three other people turn toward the camera. The time stamp matches the alarm.',[option('Collect camera still','collect')]);break
      case 2:open(c.name,'“I tried the door after the rain started. I didn’t know the place was closed.” The jacket matches the person at the lock.',[option('Record statement','question')]);break
      case 3:open('Dispatch · Possible match','A name check returns a possible outstanding warrant. Dispatch needs to confirm identity.',[option('Detain for identity check','detain'),option('Release pending review','release')]);break
      case 4:open('Dispatch · Identity confirmed','Dispatch confirms the identity and active warrant for '+c.name+'. A transport unit is available.',[option('Cuff and book personally','cuff'),option('Arrest and request transport','arrest'),option('Release pending review','release')]);break
    }
  }
  function update(dt,signal){
    if(!call.stage||call.stage>=5)return
    team=react(dt,player,call.stage,signal)
    team.forEach(({x,z,heading,activity,state},i)=>{
      const a=actors[i]
      a.model.visible=Math.hypot(x-player.x,z-player.z)<26
      if(a.model.visible)a.update(dt,x,z,heading,activity)
      if(state==='warning crew'&&a.last!==state)announce(a.c.name+' calls out to the others')
      a.last=state
    })
  }
  if(call.stage>0&&call.stage<5)arrive(call.person)
  return {radio,contact,update,call,get team(){return team.map(a=>({...a}))}}
}
