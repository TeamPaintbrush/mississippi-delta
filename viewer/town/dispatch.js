import {callout} from './patrol.js'
import {members} from '../people/crews.js'

export function dispatch(scene,create,player,open,announce,actor){
  const call=callout(),cache=new Map()
  const key='delta.reports.'+actor
  let reports=[]
  try{
    const saved=JSON.parse(localStorage.getItem(key))
    if(Array.isArray(saved))reports=saved.slice(-8)
  }catch{}
  let next=reports.length%4
  const candidates=[members[1],members[5],members[9],members[13]]
  let target
  function radio(){
    if(call.stage===5){
      open('Incident report',call.report(),[['File report',()=>{
        reports.push(call.report())
        reports=reports.slice(-8)
        call.act('file')
        try{localStorage.setItem(key,JSON.stringify(reports));announce('Dispatch · Report filed')}
        catch{announce('Report filed for this session only')}
      }]])
    }else if(call.stage)open('Dispatch · Picture House',call.goal+' at the closed theater on the east end of Main.',[])
    else{
      const options=[['Accept call',()=>{
        const c=candidates[next++%4]
        call.start(c)
        if(!cache.has(c.id))cache.set(c.id,create(c,scene))
        target=cache.get(c.id)
        announce('Dispatch · Check the theater door')
      }]]
      if(reports.length)options.push(['Read last report',()=>open('Last report',reports.at(-1),[])])
      open('Dispatch · Door alarm','Bayou Picture House just sent a silent alarm. Check the door camera and speak to the person outside.',options)
    }
  }
  function contact(){
    const c=call.person
    const option=(label,action)=>[label,()=>{
      call.act(action)
      if(call.stage===5)target.model.visible=false
      announce(call.goal)
    }]
    switch(call.stage){
      case 1:open('Door camera','A still shows someone forcing the lock. A bystander stays in frame. The time stamp matches the alarm.',[option('Collect camera still','collect')]);break
      case 2:open(c.name,'“I tried the door after the rain started. I didn’t know the place was closed.” The jacket matches the person at the lock.',[option('Record statement','question')]);break
      case 3:open('Dispatch · Possible match','A name check returns a possible outstanding warrant. Dispatch needs to confirm identity.',[option('Detain for identity check','detain'),option('Release pending review','release')]);break
      case 4:open('Dispatch · Identity confirmed','Dispatch confirms the identity and active warrant for '+c.name+'. A transport unit is available.',[option('Arrest and request transport','arrest'),option('Release pending review','release')]);break
    }
  }
  function update(dt){
    if(!call.stage||call.stage===5)return
    const x=35,z=-7.54,d=Math.hypot(player.x-x,player.z-z)
    const aware=d<call.person.awareness*1.2
    target.model.visible=d<24
    target.update(dt,x,z,aware?Math.atan2(player.x-x,player.z-z):0,
      call.stage===4?'Idle':d<3?'Talk':aware?'Look around':'Work')
  }
  return {radio,contact,update,call}
}
