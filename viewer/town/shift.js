import {assignment,outcomes} from './delivery.js'
import {porchCase} from './evening.js'
import {callout} from './patrol.js'
import {members} from '../people/crews.js'

const candidates=[members[1],members[5],members[9],members[13]]
const leads=['delivery','porch','alarm','spill']
const clearance={help:'Helped the shopkeeper clear the lane.',assist:'Road assistance cleared the lane.'}

// Rebuild only legal actions. No positions, scene objects or player-supplied
// dialogue enter the simulation from storage.
export function shift(actor,story,storage=()=>globalThis.localStorage){
  const key='delta.shift.v1.'+actor
  let data={},warning='',legacy=[]
  try{
    data=JSON.parse(storage().getItem(key)||'{}')||{}
    legacy=JSON.parse(storage().getItem('delta.reports.'+actor)||'[]')
  }catch{warning='Could not read all shift records.'}
  const reports=Array.isArray(data.reports)?data.reports:legacy
  const log=Array.isArray(reports)?reports.filter(r=>typeof r==='string').slice(-8):[]
  let job=assignment(true),porch=porchCase(),call=callout()
  let spill=Number.isInteger(data.spill)&&data.spill>=1&&data.spill<=3?data.spill:0
  let method=Object.hasOwn(clearance,data.method)?data.method:null
  if(spill===3&&!method)spill=2
  let rescue=null
  let choices=[],actions=[],next=Number.isInteger(data.next)&&candidates[data.next]?data.next:log.length%4
  let tracked=leads.includes(data.tracked)?data.tracked:story?'delivery':'porch'
  if(Number.isInteger(data.step)&&data.step>=0&&data.step<=6&&(data.step<4||validRescue(data.rescue))){
    while(job.step<data.step){
      const beat=job.current
      if(!job.advance(!!beat.inside,beat.place,data.ending))break
    }
  }
  if(job.step>=4&&validRescue(data.rescue))rescue=data.rescue
  if(Array.isArray(data.choices))for(const choice of data.choices.slice(0,5)){
    if(typeof choice!=='boolean'||!porch.current||!porch.advance(porch.current.place,choice))break
    choices.push(choice)
  }
  if(Array.isArray(data.actions)){
    const person=candidates.find(c=>c.id===data.person)
    if(person){
      call.start(person)
      for(const action of data.actions.slice(0,4)){
        if(typeof action!=='string'||action==='file'||!call.act(action))break
        actions.push(action)
      }
    }
  }
  function available(id){
    if(id==='spill')return spill===1||spill===2
    return id==='delivery'?!!job.current:id==='porch'?!!porch.current:id==='alarm'&&!!call.stage
  }
  // Returning from a call should resume the interrupted investigation.
  const defaults=story?leads:['porch','delivery','alarm','spill']
  let recent=Array.isArray(data.recent)?data.recent.filter(id=>leads.includes(id)).slice(0,4):[]
  function fallback(){
    if(!available(tracked))tracked=recent.find(available)||defaults.find(available)||null
    recent=[tracked,...recent.filter(id=>id!==tracked)].filter(available)
  }
  fallback()
  function save(){
    fallback()
    try{
      storage().setItem(key,JSON.stringify({tracked,recent,step:job.step,ending:outcomes.indexOf(job.result),
        spill,method,rescue,choices,actions,person:call.stage?call.person.id:null,next,reports:log}))
      warning=''
    }catch{warning='Storage unavailable. Progress is session only.'}
  }
  return {
    get spill(){return spill},
    get spillResult(){return spill===3?clearance[method]:null},
    discoverSpill(){
      if(spill)return false
      spill=1
      save()
      return true
    },
    secureSpill(){
      if(spill!==1)return false
      spill=2
      tracked='spill'
      save()
      return true
    },
    resolveSpill(choice){
      if(spill!==2||!Object.hasOwn(clearance,choice))return false
      method=choice
      spill=3
      save()
      return true
    },
    get rescue(){return rescue},
    get job(){return job},get porch(){return porch},call,
    get tracked(){return tracked},get warning(){return warning},
    get reports(){return log.slice()},get choices(){return choices.slice()},
    track(id){
      if(!available(id))return false
      tracked=id
      save()
      return true
    },
    replay(id){
      if(id==='delivery'&&job.result){job=assignment(true);rescue=null}
      else if(id==='porch'&&porch.result){porch=porchCase();choices=[]}
      else return false
      return this.track(id)
    },
    advance(inside,place,choice,report){
      if(job.step===3&&!validRescue(report))return false
      if(!job.advance(inside,place,choice))return false
      if(job.step===4)rescue=report
      tracked='delivery'
      save()
      return true
    },
    visit(place,alternate){
      if(!porch.advance(place,alternate))return false
      choices.push(!!alternate)
      tracked='porch'
      save()
      return true
    },
    accept(){
      if(!call.start(candidates[next]))return false
      next=(next+1)%candidates.length
      tracked='alarm'
      save()
      return true
    },
    respond(action){
      const report=call.report()
      if(!call.act(action))return false
      if(action==='file'){
        log.push(report)
        if(log.length>8)log.shift()
        actions=[]
      }else actions.push(action)
      tracked='alarm'
      save()
      return true
    }
  }
}

function validRescue(report){
  return Array.isArray(report)&&report.length===3&&report.every(value=>
    ['Arrested','Surrendered','Detained','Escaped','Injured','Stabilized'].includes(value))
}
