import {fuelPaused} from './duty.js'
// Positions are metres, x east and z south. All roads are two-way.
export const columns=[-48,-16,16,48],rows=[-32,0,32]
export const junctions=columns.flatMap(x=>rows.map(z=>({x,z})))
export const green=(p,t)=>Math.floor((t+Math.abs(p.x+p.z)/16)/6)%2===0
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const lots=[1,2,3,4].map((id,i)=>({id,x:-31+i*20,z:-4,angle:0,speed:0}))
const street=(x,z)=>Math.abs(x)<52.8&&Math.abs(z)<36.8&&
  (columns.some(c=>Math.abs(c-x)<4.8)||rows.some(r=>Math.abs(r-z)<4.8))
const bumpers=a=>[-1.34,1.34].map(d=>({x:a.x+d*Math.cos(a.angle),z:a.z+d*Math.sin(a.angle)}))
export function crash(a,b){
  if(distance(a,b)>5)return 0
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
  const a={...points[0],angle:0,speed:0,kind,next:1,points,cruise:speed}
  move(a,start)
  return a
}
function move(a,step){
  const end=a.points[a.next],gap=distance(a,end)
  a.angle=Math.atan2(end.z-a.z,end.x-a.x)
  a.x+=Math.cos(a.angle)*Math.min(gap,step)
  a.z+=Math.sin(a.angle)*Math.min(gap,step)
  if(gap<=step+.001){a.next=(a.next+1)%a.points.length;if(step>gap)move(a,step-gap)}
}
const circuit=[[-46,2],[46,2],[46,-30],[-46,-30]]
export function roads(duty){
  const b=duty.bags
  const car={x:-34,z:2,angle:0,speed:0}
  const traffic=[
    motorist(circuit,52,5,1),
    motorist([[-50,-34],[50,-34],[50,34],[-50,34]],60,6,2),
    motorist([[-14,30],[-14,-2],[-50,-2],[-50,30]],16,5,3),
    motorist([[18,30],[18,-2],[-18,-2],[-18,30]],32,5,4)
  ]
  const state={car,traffic,lights:false,t:0,notice:'',timer:0,follow:0,remaining:0,stop:null}
  let cooldown=0,fuel=0
  function tell(text){state.notice=text;state.timer=3}
  function pursuit(){
    if(b.ride||state.target||state.stop||distance(car,{x:-34,z:2})>8)return false
    state.target=motorist(circuit,26,8,5)
    state.remaining=55
    state.lights=true
    traffic.push(state.target)
    return true
  }
  function impact(v){
    if(v>=2&&!cooldown){
      duty.transact('impact',v)
      cooldown=.85
      tell('Impact · engine and tire damage')
    }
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
      const speed=a===s.stop||(!suspect&&(red||yieldCar))?0:a.cruise
      a.speed+=Math.max(-dt*12,Math.min(dt*6,speed-a.speed))
      move(a,a.speed*dt)
    }
    for(const a of [...traffic,...lots]){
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
      s.follow=s.lights&&distance(car,s.target)<11?s.follow+dt:0
      if(s.follow>=2)s.stop=s.target
      else if(s.remaining<=0){
        traffic.splice(traffic.indexOf(s.target),1)
        s.target=null;s.follow=0;tell('Lost sight · Return to the station to retry')
      }
    }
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
  return {state,tick,pursuit,interact,tell}
}
