// Keep a resident's scheduled route underneath a short-lived reaction.
export function streetReaction(id){
  const delay=.12+(id*7%11)*.055
  let noticed=0,linger=0,incident='',offset=0,side=0,recall=0,memory=''
  return function react(dt,person,player,signal,thunder,incidentNearby,traffic,sprinting){
    const {x,z,kind}=person
    const distance=Math.hypot(player.x-x,player.z-z)
    const trafficNear=traffic.find(v=>Math.abs(v.speed)>3&&Math.abs(v.z-z)<4.5&&
      (x-v.x)*(v.direction??Math.sign(v.speed))>0&&Math.abs(x-v.x)<7)
    const passing=sprinting&&distance<1.7
    const stimulus=signal===2&&distance<16?'Siren':
      incidentNearby&&Math.hypot(x-35,z+7)<10?'Police activity':
      thunder?'Thunder':trafficNear?'Traffic':passing?'Rushed past':signal===1&&distance<12?'Lights':''
    if(stimulus){
      if(incident!==stimulus)noticed=0
      incident=stimulus
      noticed+=dt
      linger=.6+delay*1.8
    }else linger=Math.max(0,linger-dt)
    const urgent=incident==='Rushed past'||incident==='Traffic'
    const active=linger>0&&noticed>=(urgent ? .075 : delay)
    if(!linger){noticed=0;incident=''}
    recall=Math.max(0,recall-dt)
    if(active&&['Siren','Police activity','Thunder'].includes(incident)){
      memory=incident;recall=18
    }
    const mobile=kind!=='bench'&&kind!=='meet'&&kind!=='porch'
    const alarm=active&&incident!=='Lights'
    const stepBack=alarm&&mobile&&z> -8.9
    const destination=stepBack?-Math.min(z+9.05,.52+id%4*.19):0
    const before=offset
    offset+=Math.max(-dt*2.45,Math.min(dt*1.22,destination-offset))
    if(!stepBack)side=0
    else if(!side)side=Math.sign(x-player.x)||1
    const moving=Math.abs(offset-before)>.001
    const look=incident==='Traffic'&&trafficNear?trafficNear:incident==='Police activity'?{x:35,z:-7}:player
    let activity
    if(kind!=='bench'){
      if(moving)activity=offset<before?'Run':'Walk'
      else if(active){
        if(incident==='Thunder')activity=id%3===0?'Duck':'Startle'
        else if(incident==='Police activity'||incident==='Siren')activity=['Look around','Phone','Startle'][id%3]
        else activity='Look around'
      }
    }
    return {offset,activity,reason:active?incident:'',memory:recall?memory:'',
      heading:moving?(offset<before?Math.PI:0)-side*.15:Math.atan2(look.x-x,look.z-z)}
  }
}
