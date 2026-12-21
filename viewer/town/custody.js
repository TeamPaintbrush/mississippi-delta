import {inTransportBay,intakeDoor,transportBay} from './office.js'
import {carPoint} from './patrol.js'
import {banking} from './banking.js'
import {stopPoint} from './intake.js'
export function custody(shift,player,world,station,open,announce,create,street){
  const {bags,call}=shift,car=world.cruiser
  const nearOffice=()=>inTransportBay(car)||(Math.abs(car.x-world.places[0].x)<6&&Math.abs(car.z)<7)
  const actors=new Map()
  let gesture='',remaining=0,trail=[]
  function animate(action){
    gesture={secure:'Cuff',search:'Search',cuff:'Cuff',seal:'Search',divert:'Search',load:'Cuff',unload:'Cuff',book:'Book',hold:'Book'}[action]
    remaining=gesture?1.45:0
  }
  const account=banking(shift,open,inventory)
  function inventory(inside=false){
    const choices=[]
    function offer(title,key){choices.push([title,()=>announce(shift.spend(key)?'Duty bags updated · I':'Insufficient cash')])}
    if(bags.gear<3)offer('Restock seals · $10','restock')
    if(bags.fuel<100)offer('Refuel · $15','refuel')
    if(!bags.fuel)offer('Emergency fuel · free','reserve')
    if(bags.product&&bags.suspicion<60)offer('Sell one packet · +$'+(bags.trust>=25?110:90)+' / +35 suspicion','sell')
    for(const label of ['Payroll','Contacts','Motor pool'])choices.push([label,()=>account(label)])
    for(const index of [6,7]){
      const house=world.places[index],name=index===6?'Willow Cottage':'Porch on Main'
      if(!inside&&Math.hypot(player.x-house.x,player.z-house.z)<4)choices.push([name+' · Stash',()=>account(name)])
    }
    if(!call.stage&&!shift.transporting&&!shift.activeCall())choices.push(['Drive district roads · '+(bags.ride?'Personal vehicle':'Cruiser'),()=>{
      const url=new URL(location.href)
      url.searchParams.set('mission','roads')
      location.href=url.href
    }])
    open('Duty bags · Patrol',
      'Cash $'+bags.cash+' · Product '+bags.product+' packets · Evidence '+bags.evidence+' sealed items · Gear '+bags.gear+' seals · Fuel '+bags.fuel+'% · Suspicion '+bags.suspicion+'/100. '+
      (bags.suspicion>=60?'Under review. Sales and report pay suspended.':'Report pay $25.')+' Each clean booking removes 10 suspicion. Access the stash outside Willow Cottage or the Porch.'+
      (call.stage&&call.result?' Current case · '+call.result:''),choices)
  }
  function target(inside){
    if(inside)return call.stage===9?station.places[5]:[10,11].includes(call.stage)?station.places[3]:station.places.at(-1)
    if(call.stage===15)return runner
    if(call.stage===6||call.stage>=12)return call.detail?.point||world.places[4]
    if(call.stage===7||call.stage===8&&nearOffice())return car
    if(call.stage===8)return transportBay
    if(call.stage>=9&&call.stage<=11&&inTransportBay(car))return intakeDoor
    return world.places[0]
  }
  function interact(){
    const option=(title,key)=>[title,()=>{
      if(!shift.respond(key,car))return
      animate(key)
      announce(shift.warning||call.goal)
    }]
    const name=call.person.name
    const names=call.people.map(p=>p.name).join(' / ')
    const priors=shift.history.filter(h=>call.people.some(p=>p.id===h.id)).slice(-3)
    const record=priors.length?' Prior arrests on file · '+priors.map(h=>h.name+' — '+h.outcome).join(', '):' No prior arrests on file.'
    switch(call.stage){
      case 12:return open(call.title,'The brown sedan has pulled over by River Mercantile. The right turn signal is out. '+(call.detail.wanted?'Dispatch flagged a possible plate match. Confirm both IDs.':''),[option('Check registration and ID','check')])
      case 13:return call.detail.wanted?
        open('Dispatch · '+names,'IDs match two active warrants. The driver refuses to step away from the car.'+record,[option('Confirm warrants and approach','confirm')]):
        open('Clear plate · '+name,'Registration and license are valid. Record the signal violation.'+record,[option('Give a warning','warn'),option('Issue citation','cite')])
      case 14:return open('Driver refusing · '+name,'The passenger is watching the sidewalk. B calls backup outside this panel.',[option('Explain the warrants and wait','talk'),option('Move in immediately · flight risk','press')])
      case 15:return open('Passenger fleeing',call.people[1].name+' is within reach.',[option('Intercept and return to the car','catch')])
      case 17:return open('Warrants confirmed · '+names,call.report(),[option('Cuff and transport personally','secure'),option('Arrest and request transport','delegate')])
      case 6:
        if(call.detail)return open('Custody search · '+name,'Check pockets and secure personal belongings for intake.'+record,[option('Search and log property','search')])
        open('Custody search · '+name,'Recovered $60 in marked bills and a packet of suspected pills. Diverting them leaves a discrepancy in the report.',[
          bags.gear?option('Seal both as evidence · 1 seal','seal'):['Request an evidence seal',()=>{shift.spend('supply');announce('Seal issued · E to search')}],
          option('Divert both · +25 suspicion','divert')]);break
      case 7:open('Rear seat · '+names,'Secure the passenger, then use V to drive toward the sheriff’s office.',[option('Secure in rear seat','load')]);break
      case 8:if(!nearOffice())return announce('Park at the station first')
        open('Station arrival · '+names,inTransportBay(car)?'Use the secure door on the east side of the bay to reach Reception.':'Escort the passenger inside to Reception.',[option('Remove from cruiser','unload')]);break
      case 9:open('Reception · '+names,call.report(),[option('Verify arrest and book','book')]);break
      case 10:open('Holding · '+names,'The desk officer has signed intake.',[option('Place in holding cell','hold')]);break
      case 11:open('Custody disposition · '+name,'Confirm the county handoff or process a court-authorized release. Both dispositions require a radio report.',[option('Transfer to county','transfer'),option('Process court release','discharge')]);break
    }
  }
  // The passenger runs along the open pavement. A unit called before the
  // attempt is already nearby. Calling during flight still takes time.
  const runner={...stopPoint,title:'Intercept passenger'}
  let previous=0,arrival=0,helper
  const visible=new Set()
  function actor(person){
    if(!actors.has(person.id))actors.set(person.id,create(person,street))
    const a=actors.get(person.id)
    a.model.visible=true
    visible.add(a)
    return a
  }
  function update(dt,inside){
    remaining=Math.max(0,remaining-dt)
    let stage=call.stage
    for(const a of visible)a.model.visible=false
    visible.clear()
    if(helper)helper.model.visible=false
    if(stage!==previous){
      if(stage===15)runner.x=stopPoint.x+1
      if(stage<6)trail=[]
      previous=stage
    }
    if(!call.backup)arrival=0
    if(call.backup&&[4,6,7,12,13,14,15,17].includes(stage)){
      arrival=Math.min(1,arrival+dt/3)
      helper??=create(10,street)
      const p=stage===15?runner:call.detail?.point||world.places[4]
      helper.model.visible=true
      helper.update(dt,p.x+1+(1-arrival)*6,p.z+.62,-Math.PI/2,arrival<1?'Run':'Look around')
    }
    if(stage<6||inside&&stage>=12)return
    if(stage===15){
      runner.x+=dt*2.15
      if(call.backup&&arrival===1){
        shift.respond('catch')
        announce('Backup intercepted the passenger · E at the sedan')
      }else if(runner.x>=stopPoint.x+19){
        shift.respond('lose')
        announce('Passenger escaped · Driver remains at the sedan')
      }
      stage=call.stage
    }
    const cell=stage===11,seated=stage===8
    const parent=cell?station.scene:seated?street:inside?station.scene:street
    const last=trail.at(-1)
    const distance=last?Math.hypot(player.x-last.x,player.z-last.z):Infinity
    if(distance>1){
      const angle=player.heading
      trail=[{x:player.x+.75*Math.sin(angle),z:player.z+.75*Math.cos(angle),heading:angle},{...player}]
    }else if(distance>.001)trail.push({...player})
    let length=0
    for(let i=trail.length-1;i>0;i--){
      length+=Math.hypot(trail[i].x-trail[i-1].x,trail[i].z-trail[i-1].z)
      if(length>.88){trail.splice(0,i-1);break}
    }
    call.people.forEach((person,i)=>{
      if(cell&&i<call.decisions.length)return
      const subject=actor(person)
      if(subject.model.parent!==parent)parent.add(subject.model)
      if(cell)return subject.update(dt,9+i,-5.68,0,'Cuffed',.025)
      if(seated){
        const seat=carPoint(car,-.64,i?-.35:.35)
        return subject.update(dt,seat.x,seat.z,Math.PI/2-(car.angle??0),'Sit',.13)
      }
      if(stage===15&&i)return subject.update(dt,runner.x,runner.z,Math.PI/2,'Run')
      if(stage>=12||stage===6){
        const p=target(false)===runner?stopPoint:target(false)
        const clip=stage===6?'Cuffed':stage===14&&!i?'Talk':stage>=14?'Comply':'Look around'
        return subject.update(dt,p.x+(i?.72:-.58),p.z-.38,0,clip)
      }
      const p=trail[0],pos=subject.model.position
      const offset=call.people.length===2?(i?.39:-.39):0
      const x=p.x+offset*Math.cos(p.heading),z=p.z-offset*Math.sin(p.heading)
      const moving=Math.hypot(pos.x-x,pos.z-z)>.01||distance>.001
      subject.update(dt,x,z,p.heading,moving?'Cuffed walk':'Cuffed',inside?.025:Math.abs(z)>5.45?.22:.05)
    })
  }
  return {inventory,target,interact,update,animate,nearOffice,get motion(){return remaining?gesture:null}}
}
