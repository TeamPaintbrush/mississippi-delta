import {enqueue,intake,restoreQueue} from './intake.js'
import {restorePursuit,pending,pursuitNote,routes,legs} from './pursuit.js'
import {duty} from './duty.js'
import {activities,activitiesFor,validFight,sceneSummary} from './activities.js'
import {assignment,outcomes} from './delivery.js'
import {porchCase} from './evening.js'
import {callout} from './patrol.js'
import {members} from '../people/crews.js'

const candidates=[members[1],members[5],members[9],members[13]]
const leads=['delivery','porch','alarm','spill',...Object.keys(activities)]
const clearance={help:'Helped the shopkeeper clear the lane.',assist:'Road assistance cleared the lane.'}

// Replay only legal actions. The street validates parked coordinates against
// its collision bounds before applying a transport checkpoint.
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
  let rescue=null,details=sceneSummary(data.details)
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
  const queue=restoreQueue(data.queue)
  // A retry may change which suspects were cuffed, but a previous handoff
  // already owns its slots and recovered evidence.
  const receipts={}
  for(const source of ['garage',...legs.map((_,i)=>'leg'+i)]){
    const prior=data.receipts?.[source]
    receipts[source]={mask:Number.isInteger(prior?.mask)?prior.mask&7:0,
      evidence:Number.isInteger(prior?.evidence)&&prior.evidence>0&&prior.evidence<=20?prior.evidence:0}
  }
  function receipt(source,report,count=0){
    const prior=receipts[source]
    const fresh=report.map((outcome,i)=>{
      if(prior.mask&(1<<i))return null
      if(outcome==='Arrested')prior.mask|=1<<i
      return outcome
    })
    enqueue(queue,source,fresh)
    if(count>prior.evidence){
      for(let left=count-prior.evidence;left>0;left-=4)ledger.apply('evidence',Math.min(4,left))
      prior.evidence=count
    }
  }
  const history=Array.isArray(data.history)?data.history.filter(item=>item&&['id','name','caseTitle','outcome','report'].every(k=>typeof item[k]==='string')):[]
  let ticket=data.ticket
  if(Array.isArray(data.actions)){
    const person=candidates.find(c=>c.id===data.person)
    const incident=intake(ticket?.source,ticket?.slots)
    if(incident||!ticket&&person){
      call.start(person,incident)
      for(const action of data.actions.slice(0,20)){
        if(typeof action!=='string'||action==='file'||!call.act(action))break
        actions.push(action)
      }
    }
  }
  let statement=job.step>=2&&data.statement===true
  let entrance=job.step>=4&&[1,2,3].includes(data.entrance)?data.entrance:0
  let alarmFiled=data.alarmFiled===true||log.some(r=>r.startsWith('Bayou Picture House'))
  const delegated=['robbery','dispute','vehicle'].filter(id=>!data.records?.[id]&&Array.isArray(data.delegated)&&data.delegated.includes(id))
  let chase=rescue?.[2]==='Escaped'?restorePursuit(data.chase):null
  if(job.step>4&&pending(chase))chase.lost=true
  let dispositionPaid=data.dispositionPaid===true||!!job.result
  let parked=call.stage>=6&&call.stage<=11?data.parked:null
  const ledger=duty(data.bags)
  const records=activitiesFor(data.records)
  if(rescue)records.tow??=[]
  const towDrive=()=>records.tow?.length===4&&records.tow[3].details?.recovery==='drive'
  let delivered=towDrive()&&data.delivered===true
  function activeCall(){
    return Object.keys(records).find(id=>activities[id].kind==='call'&&available(id))
  }
  function available(id){
    if(Object.hasOwn(records,id))return records[id].length<activities[id].steps.length
    if(id==='spill')return spill===1||spill===2
    return id==='delivery'?!!job.current:id==='porch'?!!porch.current:id==='alarm'&&!!call.stage
  }
  // Returning from a call should resume the interrupted investigation.
  const defaults=story?leads:['porch',...leads.filter(id=>id!=='porch')]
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
        statement,entrance,alarmFiled,delegated,receipts,queue,history,ticket:call.stage?ticket:null,parked,chase,dispositionPaid,delivered,bags:ledger.bags,records,spill,method,rescue,details,choices,actions,person:call.stage?call.person.id:null,next,reports:log}))
      warning=''
    }catch{warning='Storage unavailable. Progress is session only.'}
  }
  return {
    records,available,activeCall,bags:ledger.bags,
    get statement(){return statement},
    get entrance(){return entrance},
    get alarmFiled(){return alarmFiled},
    get delegated(){return delegated.slice()},
    delegate(id){
      if(call.stage||activeCall()||records[id]||delegated.includes(id)||activities[id]?.kind!=='call')return false
      delegated.push(id)
      save()
      return true
    },
    get history(){return history.slice()},
    get pickups(){return queue.map(q=>intake(q.source,q.slots))},
    take(source,car){
      if(call.stage||activeCall()||this.transporting)return false
      const pickup=source==='pickup'
      const nextTicket=pickup?queue[0]:['signal','wanted'].includes(source)?{source}:null
      const detail=intake(nextTicket?.source,nextTicket?.slots)
      if(!detail||!call.start(null,detail))return false
      ticket=nextTicket
      if(pickup)queue.shift()
      if(car)parked={x:car.x,z:car.z,angle:car.angle??0}
      tracked='alarm'
      save()
      return true
    },
    get chase(){return chase},
    get pursuing(){return pending(chase)},
    get chaseGoal(){return pending(chase)?'Resume · '+legs[chase.legs.length].title:null},
    get chaseNote(){return pursuitNote(chase)|| (rescue?.[2]==='Escaped'?'Stayed with Eli · Runner escaped · Dropped job slip secured':'')},
    pursue(leg,action,report,summary){
      if(!pending(chase)||leg!==chase.legs.length||job.step!==4)return false
      if(action==='restart')chase.legs=[]
      else if(action==='withdraw')chase.lost=true
      else if(action==='clear'){
        const next=restorePursuit({...chase,legs:[...chase.legs,{outcomes:report,secured:summary?.secured,backup:summary?.backup,tally:summary?.tally,lead:summary?.lead}]})
        if(next.legs.length!==leg+1)return false
        receipt('leg'+leg,report.slice(0,legs[leg].named),summary.secured)
        chase=next
      }else return false
      tracked='delivery'
      save()
      return true
    },
    get transporting(){return towDrive()&&!delivered},
    deliver(x,speed,z=0){
      if(!this.transporting||!Number.isFinite(x)||Math.abs(x-20)>4||!Number.isFinite(z)||Math.abs(z)>=7||speed!==0)return false
      delivered=true;save();return true
    },
    delegateTow(){
      if(!this.transporting)return false
      records.tow[3].details.recovery='dispatch'
      save();return true
    },
    get parked(){return parked},
    park({x,z,angle=0}){
      if(call.stage!==8)return
      parked={x,z,angle}
      save()
    },
    transact(action,value){
      if(!['bribe','refuse','payoff','loan','repay','upgrade','hide','collect','deposit','withdraw','review','audit','buy','steal','select','impact','patrolImpact','repair','red','delivery','loss'].includes(action)||!ledger.apply(action,value))return false
      save()
      return true
    },
    clearCombat(stage,state){
      if(!Number.isInteger(stage)||stage<0||stage>2||ledger.bags.combatMask&(1<<stage))return false
      ledger.bags.combatMask|=1<<stage
      ledger.apply('evidence',state.police.drops.filter(d=>d.secured).length)
      enqueue(queue,'combat'+stage,state.foes.map(f=>f.outcome))
      save()
      return true
    },
    spend(action){
      if(!['supply','restock','refuel','sell','reserve','drive'].includes(action)||!ledger.apply(action))return false
      save()
      return true
    },
    discover(id){
      if(delegated.includes(id)||!Object.hasOwn(activities,id)||records[id]||id==='tow')return false
      if(id==='lane'&&job.step<3)return false
      const dispatch=activities[id].kind==='call'
      if(dispatch&&(call.stage||activeCall()))return false
      records[id]=[]
      if(dispatch)tracked=id
      save()
      return true
    },
    progress(id,point,choice,fight,summary){
      if(!Object.hasOwn(records,id))return false
      const step=activities[id].steps[records[id].length]
      if(!step||step[0]!==point||!Number.isInteger(choice)||!step[3][choice])return false
      if(step[5]&&!validFight(fight))return false
      if(id==='tow'&&point==='garage'&&this.transporting)return false
      if(step[5])ledger.apply('evidence',sceneSummary(summary)?.secured)
      if(step[5])enqueue(queue,step[5],fight)
      records[id].push({choice,fight:step[5]?fight:undefined,details:step[5]?sceneSummary(summary):undefined})
      tracked=id
      save()
      return true
    },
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
    get details(){return details},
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
      if(id==='delivery'&&job.result){job=assignment(true);rescue=null;details=null;chase=null;statement=false;entrance=0}
      else if(id==='porch'&&porch.result){porch=porchCase();choices=[]}
      else return false
      return this.track(id)
    },
    advance(inside,place,choice,report,summary,route){
      if(pending(chase))return false
      if(job.step===3&&routes.includes(route)&&report?.[2]!=='Escaped')return false
      if(job.step===3&&!validRescue(report))return false
      if(!job.advance(inside,place,choice))return false
      if(job.step===2)statement=choice===1
      if(job.step===4){
        entrance=[1,2,3].includes(choice)?choice:0
        receipt('garage',report,sceneSummary(summary)?.secured)
        rescue=report;details=sceneSummary(summary);records.tow??=[]
        if(routes.includes(route))chase={route,legs:[],lost:false}
      }
      if(job.result&&!dispositionPaid){
        ledger.apply(['fileOriginals','suppress','retain'][choice])
        dispositionPaid=true
      }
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
      if(activeCall()||!call.start(candidates[next]))return false
      ticket=null
      next=(next+1)%candidates.length
      tracked='alarm'
      save()
      return true
    },
    respond(action,car){
      const report=call.report()
      if(!call.allows(action))return false
      if(['seal','divert'].includes(action)&&!ledger.apply(action))return false
      call.act(action)
      if(['secure','cuff','load'].includes(action)&&car)parked={x:car.x,z:car.z,angle:car.angle??0}
      if(action==='unload')parked=car?{x:car.x,z:car.z,angle:car.angle??0}:null
      if(call.stage===5)parked=null
      if(action==='file'){
        if(!call.detail)alarmFiled=true
        if(call.arrested)call.people.forEach((person,i)=>history.push({
          id:person.id,name:person.name,caseTitle:call.title,report,
          outcome:call.decisions[i]||'Delegated transport'
        }))
        ticket=null
        if(call.seizure==='seal')ledger.apply('clean')
        ledger.apply('file')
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
