import {diners,visitAt,visitClock} from './evening.js'

export function visitors(world,street,interiors,create){
  const driver=create(15,street)
  const seats=new Map()
  let seconds=7
  const collider={x:90,z:-4,w:4.6,d:1.9}
  world.obstacles.push(collider)
  return (dt,time,night,player,area,nearby,reduced,reserveCurb=false,period)=>{
    // Defer new courier trips during the alarm. Let visits already in view finish.
    if(reserveCurb&&Math.abs(visitAt(seconds).x)>45)seconds=Math.floor(seconds/56)*56
    seconds=visitClock(seconds,dt,area===-1?player:{x:0,z:100})
    const v=visitAt(seconds)
    world.courier.position.set(v.x,.04,v.z)
    world.courier.occupants.visible=v.occupied
    collider.x=v.x;collider.z=v.z
    driver.model.visible=false
    function show(actor,x,z,heading,activity,y){
      actor.model.visible=true
      actor.update(dt,x,z,heading,activity,y)
      nearby.push({id:actor.c.index,role:actor.c.name,x,z,activity})
    }
    if(v.walking&&area===-1&&Math.hypot(player.x-v.x,player.z-v.driverZ)<24){
      if(driver.model.parent!==street)street.add(driver.model)
      show(driver,v.x,v.driverZ,v.heading,'Walk',.22)
    }else if(v.inside&&area===v.building){
      const scene=interiors[area].scene
      if(driver.model.parent!==scene)scene.add(driver.model)
      const elapsed=seconds%56-20.5
      const progress=Math.min(1,elapsed/4,(15-elapsed)/4)
      show(driver,.72,3.8-progress*4.56,elapsed<11?Math.PI:0,progress<1?'Walk':'Talk',.025)
    }
    for(const actor of seats.values())actor.model.visible=false
    if(area===2){
      for(const seat of diners(night,time,period)){
        if(!seats.has(seat.id))seats.set(seat.id,create(seat.id,interiors[2].scene))
        const guest=seats.get(seat.id)
        show(guest,seat.x,seat.z,seat.heading,seat.activity,.56-.46*guest.c.height)
      }
    }
    world.doors.forEach((door,i)=>{
      const p=world.places[i]
      const open=area===-1&&([player,...nearby].some(a=>Math.hypot(a.x-p.x,a.z-p.z)<1.55))
      door.rotation.y+=((open?-1.4:0)-door.rotation.y)*(reduced?1:1-Math.exp(-7*dt))
    })
    return v
  }
}

export function roomLighting(scene){
  const sources=scene.children.filter(n=>n.isLight).map(light=>[light,light.intensity])
  return night=>{
    for(const [light,base] of sources){
      light.intensity=base*(light.isDirectionalLight?1-.76*night:light.isPointLight?1+1.3*night:1-.22*night)
    }
  }
}
