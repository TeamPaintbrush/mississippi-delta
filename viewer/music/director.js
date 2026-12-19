// Musical phrases in semitones over D. Section, melody and crew are independent.
export const sections=['Patrol','Investigation','Tension','Threat','Gunfight','Reinforcements','Showdown','Pursuit','Resolution']
export const cues={
  menu:['Mississippi Delta',0,[7,10,12,7,3,5,0,-2]],
  station:['Another Day on Main',0,[0,7,5,3,7,3,2,0]],
  store:['Fourteen Missing',1,[3,0,7,6,5,3,0,-2]],
  diner:["Something Ain’t Right",1,[7,6,5,0,3,2,-2,0]],
  approach:['The Wrong Signature',2,[0,1,7,6,0,3,1,-2]],
  garage:['No Way Out',4,[0,3,5,6,7,5,3,-2]],
  chase:['Running Through the Rain',7,[0,7,10,7,12,10,7,5]],
  warehouse:['Dead Freight',6,[0,-2,0,6,5,3,7,0]],
  envelope:['The Envelope',1,[12,10,7,3,2,5,3,0]],
  honest:['A Clean Record',8,[0,4,7,12,9,7,4,0]],
  corrupt:['Everybody Has a Price',8,[0,3,6,10,9,6,3,1]],
  keep:['Leverage',8,[0,5,7,10,6,5,2,-2]]
}
export const themes=[
  ['Levee Kings','Blood on the Levee',[0,3,5,6,7,10,7,5],'triangle'],
  ['Black Bayou Reapers','Blackwater',[0,-5,1,0,6,5,1,-5],'sine'],
  ['Gator Boys','Something in the Marsh',[12,7,3,7,10,5,3,0],'square'],
  ['Piney Woods Outlaws','Freight Train Coming',[0,0,7,10,0,3,5,7],'sawtooth']
]
export const stems=['Delta air','Slide guitar','Bass','Brushes','Heavy drums','Overdrive','Gang motif','Boss theme']
export function mix(level,gang){
  const end=level===8
  return [.72,level<4||end?1:.42,level>=2&&!end?.95:0,level>=3&&!end?.8:0,
    level>=4&&!end?1:0,level>=5&&!end?.78:0,gang!=null&&level>=2&&!end?.95:0,level===6?1:0]
}

// Hold brief gaps in fire. A confirmed clear takes priority over every combat trigger.
export function director(){
  let heat=0,lastShot=-Infinity,hold=0,level=0,previous=0
  return (now,s)=>{
    heat*=Math.exp(-Math.max(0,now-previous)/2)
    previous=now
    if(s.shots||s.hit||s.blast){
      heat=Math.min(9,heat+(s.shots||0)+(s.hit?2:0)+(s.blast?5:0))
      lastShot=now
    }
    let desired=s.base??0
    if(s.hostiles)desired=Math.max(desired,s.aiming?3:2)
    if(now-lastShot<2)desired=Math.max(desired,4)
    if(s.reinforcements||heat>=4||s.hostiles>=4)desired=Math.max(desired,5)
    if(s.boss&&desired>=5)desired=6
    if(s.pursuit)desired=7
    if(s.clear){
      heat=0;lastShot=-Infinity;hold=0
      return level=8
    }
    if(level===8||desired>=level||now>=hold){
      level=desired
      hold=now+2.5
    }
    return level
  }
}

export function battle(state,scene){
  const visible=state.foes.filter(a=>a.hp&&!a.outcome&&!a.concealed&&a.mode!=='Flee')
  const events=state.events
  const has=type=>events.some(e=>e.type===type)
  const chase=scene.chase&&scene.leg<4
  return {
    cue:scene.chase?(chase?'chase':'warehouse'):'garage',gang:scene.gang,
    base:2,hp:state.player.hp,hostiles:visible.length,
    shots:events.filter(e=>e.type==='shot').length,hit:state.player.hurt>0&&has('shot'),
    blast:has('blast'),voice:has('radio')||has('order')||has('evacuate')||has('backup'),
    aiming:visible.some(a=>a.mode==='Aim'),reinforcements:visible.some(a=>a.mode==='Calling')||state.foes.length>3&&visible.length>1,
    boss:visible.some(a=>a.role==='Boss'),pursuit:chase&&state.police.clear,
    clear:!chase&&state.police.clear&&!state.eli?.injured
  }
}

export function street(cases,ending){
  const {call,tracked,job,bags}=cases
  const corruption=Math.min(1,(bags.bribes||0)*.2+(bags.suspicion||0)/125)
  if(call.stage)return {cue:'approach',base:call.stage===5?1:call.stage>=12?3:2,
    gang:call.stage<6?call.people[0]?.gang:null,corruption}
  if(ending)return {cue:ending,clear:true,corruption}
  if(tracked==='delivery'){
    const cue=['station','store','diner','approach','envelope','envelope'][job.step]||'station'
    return {cue,base:cues[cue][1],corruption}
  }
  const danger=['robbery','lane'].includes(tracked)
  return {cue:danger?'approach':'station',base:danger?2:tracked?1:0,corruption}
}
