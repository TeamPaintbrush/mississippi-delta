import {distance} from './grid.js'

// Only durable vehicle data is saved. Navigation, input and mission actors stay live.
export function recovery(key,player,vehicles,valid,notify,storage=()=>window.localStorage){
  const entries=[player,...vehicles]
  const starts=entries.map(a=>({...a}))
  let last='',job,dirty=false
  try{
    const saved=JSON.parse(storage().getItem(key))
    entries.forEach((a,i)=>{
      const w=saved?.[i]
      if(w)dirty=true
      if(!w||![w.x,w.z,w.angle].every(Number.isFinite)||!valid(w.x,w.z,a,w.angle))return
      const dents=Array.isArray(w.dents)?w.dents.slice(0,8).filter(d=>d&&[d.long,d.side,d.depth].every(Number.isFinite)&&d.depth>=0&&d.depth<=.6):[]
      Object.assign(a,{x:w.x,z:w.z,angle:w.angle,speed:0,dents,disabled:true,
        overturned:!!w.overturned,roll:w.overturned?Math.PI:0})
    })
  }catch{/* Private browsing can disable local storage. */}
  function save(){
    const active=entries.some(a=>a.disabled)
    if(!active&&!dirty)return
    dirty=active
    const data=JSON.stringify(entries.map(a=>a.disabled&&!a.slide?
      {x:a.x,z:a.z,angle:a.angle,dents:a.dents,overturned:a.overturned}:null))
    if(data===last)return
    last=data
    try{storage().setItem(key,data)}catch{/* Continue the current drive. */}
  }
  function request(at=player){
    if(job)return notify('Recovery already dispatched')
    if(player.slide||Math.abs(player.speed)>.6)return notify('Stop before requesting recovery')
    const target=player.disabled?player:vehicles.filter(a=>a.disabled&&!a.slide&&distance(at,a)<14)
      .sort((a,b)=>distance(at,a)-distance(at,b))[0]
    if(!target)return notify('No disabled vehicle within 14 m')
    job={target,seconds:3}
    notify('Moss 41 dispatched · Recovery in 3 seconds')
  }
  function tick(dt){
    if(job&&(job.seconds-=dt)<=0){
      const a=job.target
      if(a.slide)return
      if(a!==player){
        const start=starts[entries.indexOf(a)]
        const options=[start,...(start.points??[]).map((point,i,route)=>{
          const next=(i+1)%route.length
          return {...start,...point,next,angle:Math.atan2(route[next].z-point.z,route[next].x-point.x)}
        })]
        const spot=options.find(p=>entries.every(b=>b===a||distance(b,p)>=(b.reach??1.34)+(a.reach??1.34)+2))
        if(!spot){
          notify('Recovery waiting for a clear lane')
          job.seconds=2
          return
        }
        Object.assign(a,spot,{dents:[]})
      }
      Object.assign(a,{disabled:false,overturned:false,roll:0,speed:0})
      notify(a===player?'Vehicle upright · Mechanical damage remains':'Moss 41 cleared the wreck')
      job=null
    }
    save()
  }
  return {request,tick,get busy(){return !!job}}
}
