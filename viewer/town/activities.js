// A choice index records only an action the player actually took. Each step
// resolves at an existing street landmark or a named outdoor interaction.
export const activities={
  tow:{title:'The Missing Tow Truck',kind:'side',steps:[
    ['garage','Speak to the mechanic','“You got Eli out. Can you find my yellow wrecker? Last job was a diner delivery.”',['Copy the job slip','Ask for the plate'], 'C04 · Yellow wrecker 41, last sent to Magnolia Diner.'],
    ['diner','Check the last delivery','The server remembers the yellow truck. A grease-stained ticket records a second destination.',['Ask who saw it','Read the ticket'],'C05 · The wrecker went to the loading yard across from the theater.'],
    ['yard','Question the yard contact','A worker at the fence is holding a brass tag. He glances at the side gate.',['Ask about the truck','Check his identity by radio','Watch the exit'],'C06 · Bay 2 is stamped on the yard tag.'],
    ['bay','Recover the wrecker at Bay 2','Two armed guards block the approach. The keys are on the bench. Clear the street before requesting a tow.',['Approach from the gate','Use the side lane'],'Bay secured. Keys recovered from the bench.','yard'],
    ['garage','File the recovery with the mechanic','Dispatch confirms the handoff. The mechanic checks the truck against the original job slip.',['File the recovery'],'Wrecker returned to Moss Motor.']
  ]},
  vehicle:{title:'Suspicious Vehicle',kind:'call',steps:[
    ['yard','Interview the caller','“That sedan has been waiting at the fence for an hour. Never saw it here before.”',['Record the description'],'A caller reported a parked sedan.'],
    ['sedan','Check the plate','The driver rolls down the window. A delivery sheet lies on the dashboard.',['Request a plate check'],'C11 · Registration current. No stolen vehicle report.'],
    ['sedan','Verify the destination','The delivery ticket has the old street number. The warehouse confirms the order.',['Give directions'],'Delivery confirmed by the warehouse.'],
    ['radio','File the vehicle check','No offense was observed. The driver is waiting for the gate to open.',['File checked and clear'],'Checked and clear · no detention.']
  ]},
  dispute:{title:'Disturbance at Magnolia Diner',kind:'call',steps:[
    ['diner','Separate the parties','Two adults are arguing at the diner entrance. The server points at a damaged mirror.',['Separate and listen'],'Both parties agreed to stand apart.'],
    ['diner','Hear both accounts','“His door hit my mirror.” The other driver says the mirror was already hanging loose.',['Record both statements'],'C12 · Two conflicting accounts of mirror damage.'],
    ['diner','Inspect the mirror','There is fresh paint on the mirror. Neither driver reports an assault.',['Warning and exchange details','Record a damage complaint'],'Paint transfer observed. No assault reported.'],
    ['radio','File the diner report','Dispatch requests the outcome of the disturbance.',['File report'],'Diner frontage clear.']
  ]},
  robbery:{title:'Robbery at Delta General',kind:'call',steps:[
    ['general','Stage outside Delta General','The grocer and a customer are behind the counter. Two armed suspects are leaving with the till.',['Move to cover'],'Street secured outside the store.','robbery'],
    ['general','Check on the grocer','The grocer confirms both people got out safely. The till was dropped on the sidewalk.',['Take the statement and secure the till'],'C13 · Grocer and customer safe. Till recovered.'],
    ['radio','File the robbery report','Send the witness statement and custody outcomes to dispatch.',['File report'],'Robbery handed off.']
  ]},
  motorist:{title:'Stranded Motorist',kind:'event',steps:[
    ['shoulder','Check the stopped car','“Temperature gauge went all the way up. I shut it down.” Steam curls from the hood.',['Offer help'],'Driver stopped safely after overheating.'],
    ['shoulder','Arrange assistance','The driver needs a lift and a mechanic.',['Request roadside help','Call the driver’s family'],'Driver has a confirmed ride.']
  ]},
  lane:{title:'Behind the Diner',kind:'event',steps:[
    ['lane','Check on the worker','Two adults are blocking a delivery worker in the side lane. One threatens to hurt him if he leaves.',['Announce police presence','Call backup and approach'],'Threat witnessed in the diner lane.'],
    ['lane','Resolve the threat','One person steps back. The other moves toward the worker again.',['Detain for the observed threat','Order both to stand back'],'Worker released.'],
    ['lane','Hear the worker’s account','“They wanted cash to let my van through.” The worker wants the incident recorded.',['Record complaint'],'Complaint recorded. The worker left safely.']
  ]}
}
export const points={
  station:[0,0],general:[1,1],diner:[2,2],garage:[3,3],theater:[4,6],cottage:[6,5],porch:[7,4],
  yard:[null,7,31,12,'Loading yard'],bay:[null,7,39,14,'Bay 2'],sedan:[null,7,26,9,'Parked sedan'],
  shoulder:[null,8,-38.1,8,'West shoulder'],lane:[null,2,11,-8,'Diner side lane']
}
export function activitiesFor(data={}){
  const records={}
  for(const [id,def] of Object.entries(activities)){
    const saved=data?.[id]
    if(!Array.isArray(saved))continue
    const record=records[id]=[]
    for(const item of saved.slice(0,def.steps.length)){
      const step=def.steps[record.length]
      if(!Number.isInteger(item?.choice)||!step[3][item.choice])break
      if(step[5]&&!validFight(item.fight))break
      record.push({choice:item.choice,fight:step[5]?item.fight:undefined,details:step[5]?sceneSummary(item.details):undefined})
    }
  }
  return records
}
export function validFight(fight){
  return Array.isArray(fight)&&fight.length===2&&fight.every(v=>['Arrested','Detained','Surrendered','Injured','Stabilized','Escaped'].includes(v))
}
export function activityNotes(id,record){
  return record.map(({choice,fight,details},i)=>{
    const step=activities[id].steps[i]
    let line=step[4]+' · '+step[3][choice]
    if(id==='tow'&&i===2)line+=[' · The worker identified the bay.',' · Dispatch cleared the worker.',' · The worker fled and dropped the tag.'][choice]
    if(id==='tow'&&i===3&&details?.condition)line+=' · '+details.condition+' · '+(details.recovery==='drive'?'Officer transport':'Dispatch recovery')
    if(id==='tow'&&i===4)line+=' · '+repairNote(record)
    if(fight)line+=' · '+fight.join(' / ')+sceneNote(details)
    return line
  })
}

export function sceneSummary(report){
  if(!report||typeof report.backup!=='boolean'||typeof report.aid!=='boolean'||
    !Number.isInteger(report.secured)||report.secured<0||report.secured>3)return null
  const summary={backup:report.backup,aid:report.aid,secured:report.secured}
  if(['Intact','Damaged','Disabled'].includes(report.condition)){
    summary.condition=report.condition
    summary.recovery=report.condition!=='Disabled'&&report.recovery==='drive'?'drive':'dispatch'
  }
  return summary
}
export function sceneNote(report){
  if(!report)return ''
  return ' · '+report.secured+' weapons secured'+(report.backup?' · Backup present':'')+(report.aid?' · Eli stabilized':'')
}

export function repairNote(record){
  const condition=record?.[3]?.details?.condition
  return condition==='Disabled'?'The mechanic orders a replacement engine. The bay is closed for repairs.':
    condition==='Damaged'?'The mechanic books a body repair before the next shift.':
    'The mechanic trusts you with the spare keys and offers an inspection.'
}
