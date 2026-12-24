import {recovery} from './recovery.js'
import {fuelPaused} from './duty.js'
import {columns,rows,junctions,distance,move,along,street,clearRoad,exits,kinds,reaches} from './grid.js'
import {dispatchBackup} from './backup.js'
// Positions are metres, x east and z south. All roads are two-way.
export {columns,rows,junctions,distance,kinds}
export const green=(p,t)=>Math.floor((t+Math.abs(p.x+p.z)/16)/6)%2===0
export const lots=[1,2,3,4].map((id,i)=>({id,x:-31+i*20,z:-4,angle:0,speed:0}))
import {bumpers,collide,slide} from './impacts.js'
export function crash(a,b){return collide(a,b)?.speed??0}
function motorist(loop,start,speed,kind){
  const points=loop.map(([x,z])=>({x,z}))
  const a={...points[0],angle:0,speed:0,kind,next:1,points,cruise:speed,loop:points,reach:reaches[kind]}
  move(a,start)
  return a
}
const circuit=[[-46,2],[46,2],[46,-30],[-46,-30]]
export function roads(duty,actor,storage){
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
  const parked=lots.map(a=>({...a}))
  const state={car,parked,traffic,lights:false,t:0,notice:'',timer:0,follow:0,remaining:0,stop:null,backup:[]}
  const civilian=new Set(traffic)
  const tow=recovery('delta.wrecks.district.v1.'+actor+'.'+b.ride,car,[...traffic,...parked],street,tell,storage)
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
  function collisions(s,dt,old){
    const all=[car,...traffic,...parked,...s.backup]
    for(const a of parked)slide(a,dt)
    for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){
      const a=all[i],b=all[j]
      // Crossing civilian routes can collide independently of a pursuit.
      const crossing=civilian.has(a)&&civilian.has(b)&&Math.abs(Math.sin(a.angle-b.angle))>.7&&a.speed>2&&b.speed>2
      if(!crossing&&a!==car&&!a.slide&&!b.slide&&!a.disabled&&!b.disabled)continue
      const hit=collide(a,b,a===car&&b===s.target&&!s.stop)
      if(!hit)continue
      if(!hit.speed){
        if(a===car&&!car.slide){car.speed=0;car.x=old.x;car.z=old.z}
        continue
      }
      if(a===car)impact(hit.speed)
      if(crossing&&hit.speed>4){
        for(const vehicle of [a,b]){
          if(vehicle.dents?.reduce((n,d)=>n+d.depth,0)>.52)vehicle.disabled=true
        }
        if(!s.target&&!s.timer)tell('Dispatch · Civilian collision reported')
      }
      s.crash=Math.max(s.crash,hit.speed/(1+distance(car,hit)/14))
      if(hit.pit)tell('PIT · Suspect spinning out')
    }
    for(const a of all){
      if(a.slide)s.skid=Math.max(s.skid,Math.min(1,Math.abs(a.slide.omega)*.3)/(1+distance(car,a)/14))
    }
    const t=s.target
    if(t?.disabled&&!t.slide&&!t.bailed){
      t.bailed=true;t.speed=0;s.stop=t
      const side=[1,-1].find(k=>street(t.x-k*2*Math.sin(t.angle),t.z+k*2*Math.cos(t.angle)))??1
      s.driver={x:t.x,z:t.z,side,elapsed:0}
      tell('Driver out · Brake near the wreck and press E for custody')
    }
    if(s.driver){
      const d=s.driver
      d.elapsed+=dt
      const r=d.side*Math.min(2.3,d.elapsed*3)
      d.x=t.x-r*Math.sin(t.angle);d.z=t.z+r*Math.cos(t.angle)
    }
  }
  function tick(dt,input){
    const s=state
    s.t+=dt;s.timer=Math.max(0,s.timer-dt);cooldown=Math.max(0,cooldown-dt)
    s.crash=0;s.skid=0
    const old={...car}
    car.kind=b.ride
    if(!slide(car,dt)&&!car.disabled){
      const engine=b['engine'+b.ride],tires=b['tires'+b.ride]
      const max=engine===100||tires===100||!b.fuel?0:16*(1-engine*.007)
      const target=input.brake?0:input.throttle*max*(input.throttle<0?.4:input.boost?1.5:1)
      const change=dt*(input.brake?19:target===0?6:8)*(1-tires*.005)
      car.speed+=Math.max(-change,Math.min(change,target-car.speed))
      car.angle+=input.steer*dt*Math.max(-1,Math.min(1,car.speed/4))*1.9*(1-tires*.006)
      const step=car.speed*dt
      car.x+=Math.cos(car.angle)*step;car.z+=Math.sin(car.angle)*step
      if(input.brake||Math.abs(input.steer)>.7)s.skid=Math.min(1,Math.max(0,(Math.abs(car.speed)-6)/9))
      if(!bumpers(car).every(p=>street(p.x,p.z))&&(bumpers(old).every(p=>street(p.x,p.z))||!street(car.x,car.z))){
        s.crash=Math.abs(car.speed);impact(s.crash)
        car.x=old.x;car.z=old.z;car.angle=old.angle;car.speed*=-.28
      }
    }else if(!car.slide&&!car.overturned)car.disabled=false
    for(const a of traffic){
      if(slide(a,dt)||a.disabled||a.bailed)continue
      const suspect=a===s.target
      // A distracted driver occasionally misses a signal. Contact still requires
      // two actual vehicles in the intersection, even when the officer is away.
      const distracted=!s.target&&Math.floor(s.t/12)%traffic.length===traffic.indexOf(a)
      const red=!distracted&&junctions.some(p=>{
        const east=Math.abs(Math.cos(a.angle))>.7
        const along=(p.x-a.x)*Math.cos(a.angle)+(p.z-a.z)*Math.sin(a.angle)
        return along>3.5&&along<8&&distance(a,p)<8.5&&green(p,s.t)!==east
      })
      const ahead=(car.x-a.x)*Math.cos(a.angle)+(car.z-a.z)*Math.sin(a.angle)
      const yieldCar=distance(car,a)<7&&ahead>0
      const wreck=traffic.some(other=>{
        if(!other.disabled||other.slide)return false
        const {ahead,side}=along(a,other)
        return ahead>0&&ahead<8+(a.reach??1.34)&&side<2.8
      })
      const siren=!suspect&&s.backup.some(u=>distance(u,a)<12&&Math.cos(u.angle-a.angle)<.7)
      let speed=a===s.stop||(!suspect&&(red||yieldCar||siren||wreck))?0:a.cruise
      if(suspect)speed=chase(a,dt,speed)
      a.speed+=Math.max(-dt*12,Math.min(dt*6,speed-a.speed))
      move(a,a.speed*dt)
      if(suspect)arrived(a)
    }
    backup.tick(dt)
    collisions(s,dt,old)
    tow.tick(dt)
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
      s.follow=!s.target.slide&&!car.slide&&s.lights&&sight&&distance(car,s.target)<11?s.follow+dt:0
      if(s.follow>=2)s.stop=s.target
      else if(s.remaining<=0&&!s.target.disabled){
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
    if(car.slide||state.stop?.slide||Math.abs(car.speed)>.6)return tell('Stop first')
    if(state.stop&&distance(car,state.stop)<12)return duty.take(state.target?'wanted':'signal')?'return':undefined
    if(state.target)return tell('Close the gap with lights on')
    if(state.stop)return tell('Pull within 12 m of the stopped sedan')
    const lot=parked.find(p=>distance(car,p)<7&&!(b.fleet&(1<<p.id)))
    if(lot)return {lot:lot.id}
    tell('Approach a parked vehicle or the stopped suspect')
  }
  return {recover:()=>tow.request(),state,tick,pursuit,interact,tell,callBackup:()=>backup.request(),backupCalled:()=>backup.called}
}
