import {crew} from './suspects.js'
import {pistols} from './encounter.js'

const roster=Object.values(pistols)
const byName=name=>roster.find(g=>g.name===name)
const count=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max
const order=first=>[first,...roster.filter(g=>g!==first)]
const validActor=actor=>actor==='deputy'||actor==='investigator'

export function physicalEvidence(drops){
  return drops.filter(d=>d.secured).map(d=>({
    id:d.id,type:'Physical',weapon:crew[d.id%crew.length].gun,suspect:crew[d.id%crew.length].name,
    collector:d.secured,source:'Recovered on scene',condition:'Clean'
  }))
}

function evidenceList(items,stage){
  if(!Array.isArray(items)||items.length>(stage===2?4:3))throw Error('Invalid evidence list')
  const seen=new Set()
  return items.map(item=>{
    if(!count(item.id,stage===2?3:2)||seen.has(item.id)||!['Officer','Backup'].includes(item.collector))
      throw Error('Invalid evidence')
    seen.add(item.id)
    const [entry]=physicalEvidence([{id:item.id,secured:item.collector}])
    if(Object.keys(entry).some(k=>entry[k]!==item[k]))throw Error('Invalid evidence details')
    return entry
  })
}

// A record is one officer's first clear of each consecutive encounter.
// No serialized scene objects, controls or game rules are accepted.
export function decode(text,actor){
  const data=JSON.parse(text)
  if(!validActor(actor)||data?.version!==1||data.actor!==actor||!byName(data.first)||
    !Array.isArray(data.records)||data.records.length>3)throw Error('Invalid combat save')
  const guns=order(byName(data.first))
  const records=data.records.map((r,i)=>{
    if(!count(r.kits,3)||!count(r.arrests,4)||!count(r.stable,4)||
      !Array.isArray(r.ammo)||r.ammo.length!==i+1||
      !r.ammo.every((n,j)=>count(n,guns[j].mag*4))||
      !guns.slice(0,i+1).some(g=>g.name===r.active))throw Error('Invalid inventory')
    return {kits:r.kits,arrests:r.arrests,evidence:evidenceList(r.evidence,i),stable:r.stable,
      active:r.active,ammo:r.ammo}
  })
  return {version:1,actor,first:data.first,records}
}

export function progress(actor,starter,storage=()=>window.localStorage){
  if(!validActor(actor))throw Error('Unknown officer')
  const key='delta.combat.v1.'+actor
  let data={version:1,actor,first:starter.name,records:[]}
  let status='Autosave on first return to station'
  let writable=true
  function read(){
    const raw=storage().getItem(key)
    return raw===null?null:decode(raw,actor)
  }
  try{
    const saved=read()
    if(saved){data=saved;status='Checkpoint loaded on this device'}
  }catch{
    writable=false
    status='Save unavailable · session only'
  }
  function persist(next){
    data=next
    if(!writable)return
    try{
      const current=read()
      if(current&&current.records.length>=next.records.length){
        status='Newer save found · reload to use it'
        return
      }
      storage().setItem(key,JSON.stringify(next))
      status='Filed at station · saved on this device'
    }catch{
      writable=false
      status='Save unavailable · session only'
    }
  }
  function loadout(stage,pouch,choice){
    if(!count(stage,Math.min(data.records.length,2)))throw Error('Encounter locked')
    const guns=order(byName(data.first)).slice(0,stage+1)
    const last=data.records[stage-1]
    const selected=guns.find(g=>g.name===(choice??last?.active))??guns[0]
    // Issue the normal starting supply and carry any surplus into the next block.
    const reserves={}
    guns.forEach((g,i)=>reserves[g.name]=Math.max(g.mag,(last?.ammo[i]??0)-g.mag))
    return {guns:[selected,...guns.filter(g=>g!==selected)],reserves,kits:Math.max(pouch?2:1,last?.kits??0)}
  }
  function complete(stage,s){
    if(stage!==data.records.length||stage>2||s.result!=='Street secured')return false
    const stock=s.inventory()
    const record={
      kits:s.medical.kits,active:s.player.gun.name,
      ammo:order(byName(data.first)).slice(0,stage+1).map(g=>stock[g.name].ammo+stock[g.name].reserve),
      arrests:s.foes.filter(f=>f.outcome==='Arrested').length,
      evidence:physicalEvidence(s.police.drops),
      stable:s.foes.filter(f=>f.stable).length
    }
    persist({...data,records:[...data.records,record]})
    return true
  }
  return {
    loadout,complete,
    get cleared(){return data.records.length},
    get resume(){return Math.min(2,data.records.length)},
    get status(){return status},
    get records(){return data.records.map(r=>({...r,ammo:[...r.ammo],evidence:r.evidence.map(e=>({...e}))}))},
    exportSave:()=>JSON.stringify(data,null,2),
    importSave(text){
      const next=decode(text,actor)
      if(next.records.length<=data.records.length)throw Error('No newer checkpoint')
      persist(next)
    }
  }
}
