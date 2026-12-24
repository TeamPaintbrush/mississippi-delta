import {advanceTraffic,clearLane,drive} from './patrol.js'
import {collide,slide} from './impacts.js'
import {distance,kinds} from './grid.js'
import {recovery} from './recovery.js'

export function streetCrashes(cruiser,car,wagon,obstacles,cases,key,notify,storage){
  const traffic=[car,wagon],all=[cruiser,...traffic]
  cruiser.angle??=0
  for(const a of traffic){
    Object.assign(a,{w:4.7,d:2,lane:a.z,angle:a.direction===1?0:Math.PI})
  }
  car.kind=kinds.farmPickup
  const scenery=obstacles.filter(o=>o!==cruiser)
  const valid=(x,z,a,angle)=>clearLane(a,x,z,scenery,[],angle)
  const tow=recovery(key,cruiser,traffic,valid,notify,storage)
  let cooldown=0
  function step(dt,controls,pedestrian,audio){
    let travel=0,skid=0,impact=0
    cooldown=Math.max(0,cooldown-dt)
    function damage(speed){
      if(speed<2||cooldown)return
      cooldown=.85
      if(!cases.transporting)cases.transact('patrolImpact',speed)
      notify('Impact · G for wreck recovery')
    }
    if(!slide(cruiser,dt,valid)&&controls&&!cruiser.disabled){
      const speed=Math.abs(cruiser.speed)
      if(controls.brake||Math.abs(controls.steer)>.7)skid=Math.max(0,Math.min(1,(speed-5)/9))
      travel=drive(cruiser,controls,dt,obstacles,[])
      if(speed>2&&!cruiser.speed&&dt>0){impact=speed;damage(speed)}
    }
    for(const a of traffic){
      if(slide(a,dt,valid)||a.disabled)continue
      a.angle=a.direction===1?0:Math.PI
      a.speed=Math.max(0,a.speed)
      a.z+=Math.max(-dt,Math.min(dt,a.lane-a.z))
      advanceTraffic(a,pedestrian,cruiser,dt)
    }
    for(let i=0;i<all.length;i++){
      const a=all[i]
      for(const b of all.slice(i+1)){
        const hit=collide(a,b,false,valid)
        if(!hit?.speed)continue
        if(a===cruiser)damage(hit.speed)
        impact=Math.max(impact,hit.speed/(1+distance(pedestrian,hit)/14))
      }
      if(a.slide)skid=Math.max(skid,Math.min(1,Math.abs(a.slide.omega)*.3)/(1+distance(pedestrian,a)/14))
    }
    tow.tick(dt)
    audio.roadEffects(impact,skid)
    return travel
  }
  return {step,recover:tow.request}
}
