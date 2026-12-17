// Suspicion cools during play. Filed items only change on explicit events.
export const witness={x:-14.5,z:-.65,w:.35,d:.35}
export const emptyPressure=()=>({law:0,kings:0,gators:0,reports:0,seizures:0,photos:0})
export function readPressure(data){
  const p=emptyPressure()
  if(data===undefined)return p // Existing cargo-only saves.
  for(const key in p){
    const n=data[key]
    const meter=['law','kings','gators'].includes(key)
    if(!Number.isFinite(n)||n<0||(meter?n>100:!Number.isSafeInteger(n)))throw Error('Invalid case file')
    p[key]=n
  }
  return p
}
export const evidenceCount=p=>p.reports+p.seizures+p.photos
export const threshold=65

export function pressure(s,commit){
  const p=s.ledger.pressure
  const add=(key,amount)=>{p[key]=Math.max(0,Math.min(100,p[key]+amount))}
  const nearby=()=>Math.hypot(s.player.x-witness.x,s.player.z-witness.z)<3
  Object.assign(s,{reportIn:0,questioning:0,notice:'',noticeTime:0})
  function notify(message){
    s.notice=message
    s.noticeTime=3
  }
  function report(){
    if(!s.reportIn)return
    s.reportIn=0
    p.reports++
    add('law',24)
    notify('Mechanic filed a witness report')
  }
  function tick(input,dt){
    s.noticeTime=Math.max(0,s.noticeTime-dt)
    if(!s.reportIn&&!s.questioning){
      for(const key of ['law','kings','gators'])add(key,-dt*.75)
    }
    if(s.reportIn){
      if(input.talk&&nearby()&&!s.task){
        s.reportIn=0
        add('law',-12)
        notify('Mechanic reassured · No report')
        commit(s.ledger)
      }else if(s.reportIn<=dt){
        report()
        commit(s.ledger)
      }else s.reportIn-=dt
    }
    if(s.questioning){
      s.questioning=Math.max(0,s.questioning-dt)
      s.car.speed=0
      return true
    }
    return false
  }
  function warning(){
    if(s.result)return ''
    if(s.questioning)return 'Dispatch checking your plates · '+Math.ceil(s.questioning)+'s'
    if(s.reportIn)return (nearby()?'T · Reassure mechanic':'Return to the mechanic')+' · Report in '+Math.ceil(s.reportIn)+'s'
    if(s.driving&&s.route==='Main Street')return p.kings>=threshold?'Levee Kings waiting ahead · Load at risk':'Levee Kings watching Main Street · Patrol search ahead'
    if(p.gators>=threshold&&(!s.driving||s.route!=='Main Street'))return 'Gator Boys blocking the detour · Wait for their suspicion to fall below 65'
    if(s.noticeTime)return s.notice
    if(!s.driving&&p.law>=threshold)return 'Dispatch will question your departure'
    if(s.driving&&s.route==='Swamp road')return 'Gator Boys watching the landing'
    return ''
  }
  return {
    tick,warning,
    observed(){
      s.reportIn=6
      add('law',12)
    },
    depart(){
      report()
      if(p.law>=threshold)s.questioning=3
      commit(s.ledger)
    },
    checkpoint(lost,car){
      report()
      add('law',lost?35:12)
      if(lost)p.seizures++
      if(car)add('kings',32)
    },
    deposit(){report()},
    recover(){
      p.photos--
      add('gators',-16)
      notify('Landing photo recovered · Case file reduced')
      commit(s.ledger)
    },
    ambush(detour){
      const crew=detour?'gators':'kings'
      if(p[crew]<threshold)return false
      add(crew,-30)
      s.ledger.trunk=false
      s.ledger.stops++
      s.ledger.losses++
      Object.assign(s.bag,{cash:0,product:0,location:'seized'})
      s.result=(detour?'Gator Boys':'Levee Kings')+' · Load taken'
      s.car.speed=0
      commit(s.ledger)
      return true
    },
    landing(){
      add('gators',38)
      p.photos++
    }
  }
}
