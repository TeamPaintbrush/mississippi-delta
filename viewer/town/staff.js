import {cast} from '../people/cast.js'

// Alternate crews keep mission desks staffed. Each relief worker has a separate
// identity for conversations and memories, even at the same counter.
const relief={
  4:[33,'Nora Shaw · Server','395461',0,.96],
  13:[34,'Cal Brooks · Cook','d1bfa1',1,1.01],
  12:[35,'Edie Price · Grocer','784f45',1,.94],
  9:[36,'Roy Cotton · Desk clerk','4c634f',0,1.02],
  8:[37,'Jo Porter · Watch commander','565442',1,.98],
  11:[38,'Lee Dunn · Medic','505e72',1,.91]
}
export function staffedRoom(area,create,player){
  return area.staff.map(([role,x,z,name])=>{
    const [index,label,shirt,base,height]=relief[role]
    const day=create(role,area.scene)
    let night
    return (dt,period,time)=>{
      const late=period===0||period>=6
      if(late&&!night)night=create({...cast[role],index,name:label,shirt,base,height},area.scene)
      day.model.visible=!late
      if(night)night.model.visible=late
      const current=late?night:day
      const talking=Math.hypot(player.x-x,player.z-z)<2.55
      const cycle=(time+role*13)%66
      const activity=talking?'Talk':cycle<5?'Phone':cycle<12?'Look around':name
      current.update(dt,x,z,talking?Math.atan2(player.x-x,player.z-z):0,activity,.025)
      return {id:current.c.index,x,z,role:current.c.name,activity}
    }
  })
}
