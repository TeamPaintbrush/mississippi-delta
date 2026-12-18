// The theater, cruiser and office are physical checkpoints for this call.
export function custody(shift,player,world,station,open,announce,create,street){
  const {bags,call}=shift,car=world.cruiser
  const nearOffice=()=>Math.abs(car.x-world.places[0].x)<6
  const actors=new Map()
  let subject,gesture='',remaining=0,trail=[]
  function animate(action){
    gesture={cuff:'Cuff',seal:'Search',divert:'Search',load:'Cuff',unload:'Cuff',book:'Book',hold:'Book'}[action]
    remaining=gesture?1.45:0
  }
  function inventory(){
    const choices=[]
    function offer(title,key){choices.push([title,()=>announce(shift.spend(key)?'Duty bags updated · I':'Insufficient cash')])}
    if(bags.gear<3)offer('Restock seals · $10','restock')
    if(bags.fuel<100)offer('Refuel · $15','refuel')
    if(!bags.fuel)offer('Emergency fuel · free','reserve')
    if(bags.product&&bags.suspicion<60)offer('Sell one packet · +$90 / +35 suspicion','sell')
    open('Duty bags · Picture House patrol',
      'Cash $'+bags.cash+' · Product '+bags.product+' packets · Evidence '+bags.evidence+' sealed items · Gear '+bags.gear+' seals · Fuel '+bags.fuel+'% · Suspicion '+bags.suspicion+'/100. '+
      (bags.suspicion>=60?'Under review. Sales and report pay suspended.':'Report pay $25.')+' Each clean booking removes 10 suspicion.'+
      (call.stage&&call.result?' Current case · '+call.result:''),choices)
  }
  function target(inside){
    if(inside)return call.stage===9?station.places[5]:call.stage>=10?station.places[3]:station.places.at(-1)
    if(call.stage===6)return world.places[4]
    if(call.stage===7||call.stage===8&&nearOffice())return car
    return world.places[0]
  }
  function interact(){
    const option=(title,key)=>[title,()=>{
      if(!shift.respond(key,car))return
      animate(key)
      announce(shift.warning||call.goal)
    }]
    const name=call.person.name
    switch(call.stage){
      case 6:
        open('Custody search · '+name,'Recovered $60 in marked bills and a packet of suspected pills. Diverting them leaves a discrepancy in the report.',[
          bags.gear?option('Seal both as evidence · 1 seal','seal'):['Request an evidence seal',()=>{shift.spend('supply');announce('Seal issued · E to search')}],
          option('Divert both · +25 suspicion','divert')]);break
      case 7:open('Rear seat · '+name,'Secure the passenger, then use V to drive toward the sheriff’s office.',[option('Secure in rear seat','load')]);break
      case 8:if(!nearOffice())return announce('Park at the station first')
        open('Station arrival · '+name,'Escort the passenger inside to Reception.',[option('Remove from cruiser','unload')]);break
      case 9:open('Reception · '+name,call.report(),[option('Verify warrant and book','book')]);break
      case 10:open('Holding · '+name,'The desk officer has signed intake.',[option('Place in holding cell','hold')]);break
      case 11:open('Custody disposition · '+name,'Confirm the county handoff or process a court-authorized release. Both dispositions require a radio report.',[option('Transfer to county','transfer'),option('Process court release','discharge')]);break
    }
  }
  function update(dt,inside){
    remaining=Math.max(0,remaining-dt)
    const stage=call.stage
    if(stage<6){
      if(subject)subject.model.visible=false
      trail=[]
      return
    }
    if(subject?.c!==call.person){
      subject?.model.removeFromParent()
      if(!actors.has(call.person))actors.set(call.person,create(call.person,street))
      subject=actors.get(call.person)
    }
    const cell=stage===11,seated=stage===8
    const parent=cell?station.scene:seated?street:inside?station.scene:street
    if(subject.model.parent!==parent){parent.add(subject.model);trail=[]}
    subject.model.visible=true
    if(cell)return subject.update(dt,9,-5.68,0,'Cuffed',.025)
    if(seated)return subject.update(dt,car.x-.64,car.z+.35,Math.PI/2,'Sit',.13)
    // Replay the last metre of the officer's path so the escort turns through doors.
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
    const p=trail[0],pos=subject.model.position
    const moving=Math.hypot(pos.x-p.x,pos.z-p.z)>.01||distance>.001
    subject.update(dt,p.x,p.z,p.heading,moving?'Cuffed walk':'Cuffed',inside?.025:Math.abs(p.z)>5.45?.22:.05)
  }
  return {inventory,target,interact,update,animate,nearOffice,get motion(){return remaining?gesture:null}}
}
