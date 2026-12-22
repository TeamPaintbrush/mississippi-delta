import {fuelPaused} from './duty.js'
import {columns,rows,junctions,distance,move,along,street,clearRoad,exits,kinds,reaches} from './grid.js'
import {dispatchBackup} from './backup.js'
// Positions are metres, x east and z south. All roads are two-way.
export {columns,rows,junctions,distance,kinds}
export const green=(p,t)=>Math.floor((t+Math.abs(p.x+p.z)/16)/6)%2===0
export const lots=[1,2,3,4].map((id,i)=>({id,x:-31+i*20,z:-4,angle:0,speed:0}))
// Cars have a bumper at each end. Long vehicles add spots along the body.
const bumpers=a=>{
  const half=a.reach??1.34,marks=half>2?[-1,-.5,0,.5,1]:[-1,1]
  return marks.map(k=>({x:a.x+k*half*Math.cos(a.angle),z:a.z+k*half*Math.sin(a.angle)}))
}
const span=a=>a.reach>2?a.reach:0
export function crash(a,b){
  if(distance(a,b)>5+span(a)+span(b))return 0
  for(const p of bumpers(a))for(const q of bumpers(b))if(distance(p,q)<2){
    const velocity=Math.hypot(a.speed*Math.cos(a.angle)-b.speed*Math.cos(b.angle),a.speed*Math.sin(a.angle)-b.speed*Math.sin(b.angle))
    a.speed*=-.24
    b.speed*=.35
    return velocity
  }
  return 0
}
function motorist(loop,start,speed,kind){
  const points=loop.map(([x,z])=>({x,z}))
  const a={...points[0],angle:0,speed:0,kind,next:1,points,cruise:speed,loop:points,reach:reaches[kind]}
  move(a,start)
  return a
}
const circuit=[[-46,2],[46,2],[46,-30],[-46,-30]]
export function roads(duty){
  const b=duty.bags
  const car={x:-34,z:2,angle:0,speed:0}
  const traffic=[
    motorist(circuit,52,5,1),
    motorist([[-50,-34],[50,-34],[50,34],[-50,34]],60,6,2),
    motorist([[-14,30],[-14,-2],[-50,-2],[-50,30]],16,5,3),
    motorist([[18,30],[18,-2],[-18,-2],[-18,30]],32,5,4),
    // Everyday mix: older cars, work vehicles, a farm truck, a motorcycle and the county bus.
    motorist([[-50,-34],[50,-34],[50,34],[-50,34]],150,6,kinds.workVan),
    motorist([[-50,-34],[50,-34],[50,34],[-50,34]],12,8,kinds.bike),
    motorist([[-14,30],[-14,-2],[-50,-2],[-50,30]],52,4,kinds.farmPickup),
    motorist([[18,30],[18,-2],[-18,-2],[-18,30]],70,5,kinds.olderSedan),
    motorist([[46,-2],[46,30],[14,30],[14,-2]],10,4.5,kinds.bus),
    motorist([[-50,-34],[50,-34],[50,34],[-50,34]],226,5,kinds.tow),
    motorist([[18,30],[18,-2],[-18,-2],[-18,30]],112,5.5,kinds.ambulance)
  ]
  const state={car,traffic,lights:false,t:0,notice:'',timer:0,follow:0,remaining:0,stop:null,backup:[]}
  const backup=dispatchBackup(state,{car,traffic,tell:text=>tell(text)})
  let hunting=false
  let cooldown=0,fuel=0
  function tell(text){state.notice=text;state.timer=3}
  function pursuit(){
    if(b.ride||state.target||state.stop||distance(car,{x:-34,z:2})>8)return false
    state.target=motorist(circuit,26,8,5)
    state.lastSeen={x:state.target.x,z:state.target.z}
    state.searching=false
    state.unseen=0
    state.remaining=55
    state.lights=true
    traffic.push(state.target)
    backup.start()
    hunting=true
    return true
  }
  function impact(v){
    if(v>=2&&!cooldown){
      duty.transact('impact',v)
      cooldown=.85
      tell('Impact · engine and tire damage')
    }
  }
  // Nearest roadblock vehicle straight ahead of the suspect, in metres.
  function holdAhead(a){
    let gap=Infinity
    for(const u of backup.holding()){
      const {ahead,side}=along(a,u)
      if(ahead>0&&side<3&&ahead<gap)gap=ahead
    }
    return gap
  }
  // At a loop corner with an exit, the suspect leaves the grid when pressed: the boat ramp
  // when units are closing in, the service road when the officer is on the bumper.
  function considerExit(a){
    a.seen??={}
    for(const e of exits){
      const near=distance(a,e.at)
      if(near>30)a.seen[e.id]=false
      if(a.seen[e.id]||a.points!==a.loop||distance(a.points[a.next],e.at)>.01||near>24)continue
      a.seen[e.id]=true
      const leave=e.id==='ramp'?backup.blockers().length>0||state.backup.length>=3:
        e.id==='yard'?distance(car,a)<16&&!state.lights:distance(car,a)<16
      if(!leave)continue
      a.points=e.points.map(q=>({...q}));a.next=0;a.once=true;a.done=false;a.exit=e
      tell('Suspect is cutting through '+e.name)
      return
    }
  }
  function chase(a,dt,speed){
    if(a.bailed)return 0
    if(!a.once)considerExit(a)
    const gap=holdAhead(a)
    if(gap<Infinity){
      speed=Math.min(speed,a.cruise*Math.max(0,Math.min(1,(gap-8)/8)))
      if(gap<12&&a.speed<.3){
        a.boxed=(a.boxed??0)+dt
        if(a.boxed>1&&!state.stop){state.stop=a;tell('Suspect boxed in at the roadblock · Brake near the vehicle and press E')}
      }
    }
    return speed
  }
  function arrived(a){
    if(a.done){
      if(a.exit?.rejoin){a.points=a.loop;a.next=a.exit.rejoin;a.once=false;a.done=false;a.exit=null}
      else if(!a.bailed){a.bailed=true;a.speed=0}
    }
    if(a.bailed&&!state.stop){state.stop=a;tell('Suspect abandoned the car at the boat ramp · Brake near the vehicle and press E')}
  }
  function tick(dt,input){
    const s=state
    s.t+=dt;s.timer=Math.max(0,s.timer-dt);cooldown=Math.max(0,cooldown-dt)
    const engine=b['engine'+b.ride],tires=b['tires'+b.ride]
    const max=engine===100||tires===100||!b.fuel?0:16*(1-engine*.007)
    const target=input.brake?0:input.throttle*max*(input.throttle<0?.4:input.boost?1.5:1)
    const change=dt*(input.brake?19:target===0?6:8)*(1-tires*.005)
    car.speed+=Math.max(-change,Math.min(change,target-car.speed))
    const old={...car}
    car.angle+=input.steer*dt*Math.max(-1,Math.min(1,car.speed/4))*1.9*(1-tires*.006)
    const step=car.speed*dt
    car.x+=Math.cos(car.angle)*step;car.z+=Math.sin(car.angle)*step
    let blocked=!bumpers(car).every(p=>street(p.x,p.z))
    if(blocked){impact(Math.abs(car.speed));car.speed*=-.28}
    for(const a of traffic){
      const suspect=a===s.target
      const red=junctions.some(p=>{
        const east=Math.abs(Math.cos(a.angle))>.7
        const along=(p.x-a.x)*Math.cos(a.angle)+(p.z-a.z)*Math.sin(a.angle)
        return along>3.5&&along<8&&distance(a,p)<8.5&&green(p,s.t)!==east
      })
      const ahead=(car.x-a.x)*Math.cos(a.angle)+(car.z-a.z)*Math.sin(a.angle)
      const yieldCar=distance(car,a)<7&&ahead>0
      const siren=!suspect&&s.backup.some(u=>distance(u,a)<12&&Math.cos(u.angle-a.angle)<.7)
      let speed=a===s.stop||(!suspect&&(red||yieldCar||siren))?0:a.cruise
      if(suspect)speed=chase(a,dt,speed)
      a.speed+=Math.max(-dt*12,Math.min(dt*6,speed-a.speed))
      move(a,a.speed*dt)
      if(suspect)arrived(a)
    }
    backup.tick(dt)
    for(const a of [...traffic,...lots,...s.backup]){
      const v=crash(car,a)
      if(v){impact(v);blocked=true}
    }
    if(blocked){car.x=old.x;car.z=old.z;car.angle=old.angle}
    for(const p of junctions){
      if(distance(old,p)>=5&&distance(car,p)<5&&!s.lights&&green(p,s.t)!==(Math.abs(Math.cos(car.angle))>.7)){
        duty.transact('red');tell('Red light · +3 law suspicion')
      }
    }
    fuel+=distance(car,old)
    if(fuel>=35){fuel-=35;if(!fuelPaused)duty.spend('drive')}
    if(s.target&&!s.stop){
      s.remaining-=dt
      const sight=distance(car,s.target)<34&&clearRoad(car,s.target)
      if(sight||s.backup.some(u=>distance(u,s.target)<26&&clearRoad(u,s.target))){
        if(s.searching)tell('Dispatch · Visual contact restored')
        s.lastSeen={x:s.target.x,z:s.target.z}
        s.unseen=0;s.searching=false
      }else if((s.unseen+=dt)>3&&!s.searching){
        s.searching=true
        tell('Lost sight · Check the last reported position')
      }
      s.follow=s.lights&&sight&&distance(car,s.target)<11?s.follow+dt:0
      if(s.follow>=2)s.stop=s.target
      else if(s.remaining<=0){
        traffic.splice(traffic.indexOf(s.target),1)
        s.target=null;s.follow=0;tell('Lost sight · Return to the station to retry')
      }
    }
    if(hunting&&!(s.target&&!s.stop)){hunting=false;s.searching=false;backup.standDown()}
  }
  function interact(){
    if(!state.stop&&!state.target&&state.lights){
      const sedan=traffic[0]
      const gap=distance(car,sedan)
      if(gap<14&&(sedan.x-car.x)*Math.cos(car.angle)+(sedan.z-car.z)*Math.sin(car.angle)>0){
        state.stop=sedan
        return tell('Signal violation · Brake and press E to contact')
      }
      return tell('Follow the brown sedan within 14 m')
    }
    if(Math.abs(car.speed)>.6)return tell('Stop first')
    if(state.stop&&distance(car,state.stop)<12)return duty.take(state.target?'wanted':'signal')?'return':undefined
    if(state.target)return tell('Close the gap with lights on')
    if(state.stop)return tell('Pull within 12 m of the stopped sedan')
    const lot=lots.find(p=>distance(car,p)<7&&!(b.fleet&(1<<p.id)))
    if(lot)return {lot:lot.id}
    tell('Approach a parked vehicle or the stopped suspect')
  }
  return {state,tick,pursuit,interact,tell,callBackup:()=>backup.request(),backupCalled:()=>backup.called}
}
