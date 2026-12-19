// Stable identities follow the combat roster's spawn order. The anonymous
// dock crews use the same models but have separate incident IDs.
import {members} from '../people/crews.js'
import {legs} from './pursuit.js'

export const stopPoint={x:-21,z:6.6,title:'Traffic stop · brown sedan'}
const scenes={
  combat0:['Last Light',35,-7.6],combat1:['Broken Freight',35,-7.6],combat2:['Hard Angles',35,-7.6],
  garage:['Moss Motor',20,-7.6],
  yard:['Bay 2',39,12],
  robbery:['Delta General',-14,-7.6],
  ...Object.fromEntries(legs.map(({title},i)=>['leg'+i,[title,20,-7.6]]))
}
const roster=[members[1],members[0],members[3],members[2]]
export function intake(source,slots){
  if(source==='signal'||source==='wanted'){
    const wanted=source==='wanted'
    return {source,traffic:true,wanted,title:wanted?'Traffic stop · wanted sedan':'Traffic stop · broken signal',
      point:stopPoint,people:wanted?[members[7],members[6]]:[members[11]]}
  }
  if(!Object.hasOwn(scenes,source)||!Array.isArray(slots)||!slots.length||slots.length>2)return
  const count=source.startsWith('leg')?legs[Number(source.slice(3))].spawns.length:source==='combat2'?4:source==='garage'||source.startsWith('combat')?3:2
  if(!slots.every((s,i)=>Number.isInteger(s)&&s>=0&&s<count&&slots.indexOf(s)===i))return
  const [title,x,z]=scenes[source]
  const people=slots.map(i=>{
    const model=roster[i]
    if(source==='garage'||source==='leg4'&&i===2)return model
    return {...model,id:source+'-'+i,name:title+' suspect '+(i+1)}
  })
  return {source,slots,title,point:{x,z,title:title+' · custody pickup'},people}
}
export function enqueue(queue,source,report){
  const slots=report.flatMap((s,i)=>s==='Arrested'?[i]:[])
  while(slots.length){
    const batch=slots.splice(0,2)
    if(intake(source,batch))queue.push({source,slots:batch})
  }
}
export function restoreQueue(items){
  return Array.isArray(items)?items.filter(q=>intake(q?.source,q?.slots)?.slots):[]
}
