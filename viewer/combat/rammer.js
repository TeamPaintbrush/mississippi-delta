// A parked vehicle that may wake up, charge the officer in a straight line,
// wreck on whatever stops it and let its crew out. One ambush per scene, though
// the last stretch brings a second vehicle in behind the first.
// Shooting it stops it early. A wreck may burn, flip or back up for another run.
import {blocked} from '../town/simulation.js'

const NOSE=2.4,TOP=16
const range=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
// Collision boxes stay square to the street, sized to cover the turned body.
function footprint(car){
  const x=Math.abs(car.dx),z=Math.abs(car.dz)
  return {x:car.x,z:car.z,w:x*4.8+z*2,d:z*4.8+x*2,material:'metal',car:true}
}

export function rammer(state,solids,specs,bounds,spawn,luck=Math.random,limit=1){
  // A car with a wave number pulls in when that wave starts, drives straight
  // through its gap and stops after "stop" metres to let its crew out.
  const cars=specs.map(({x,z,heading,kind,wave,delay,stop})=>({x,z,kind,wave,delay,stop,again:!!wave,dx:Math.cos(heading),dz:Math.sin(heading),
    mode:'parked',speed:0,time:0,armed:true,lights:false}))
  for(const car of cars){car.box=footprint(car);solids.push(car.box)}
  state.cars=cars
  let used=false

  function watch(car,player){
    const d=range(car,player)
    const inFront=d<18&&((player.x-car.x)*car.dx+(player.z-car.z)*car.dz)/d>.85
    // One roll per pass, so it can be walked by several times first.
    if(d>10&&!inFront){car.armed=true;return}
    if(!(d<7||inFront)||!car.armed)return
    car.armed=false
    if(luck()>=.35)return
    used=true
    start(car,luck()<.5)
    for(const other of cars.filter(c=>c!==car).slice(0,limit-1))other.follow=1.4
  }
  function start(car,lights){
    Object.assign(car,{mode:'rev',time:1.1,lights,follow:0})
    state.events.push({type:'rev'})
  }
  function unpark(car){
    const at=solids.indexOf(car.box)
    if(at>=0)solids.splice(at,1)
  }
  function park(car){
    car.box=footprint(car)
    solids.push(car.box)
  }
  function launch(car,player){
    const d=range(car,player)||1
    if(!car.wave)Object.assign(car,{dx:(player.x-car.x)/d,dz:(player.z-car.z)/d})
    Object.assign(car,{mode:'charge',struck:new Set(),skid:null,gone:0,
      since:0,shots:0,aim:{x:player.x,z:player.z}})
    unpark(car)
    state.events.push({type:'squeal'})
  }
  // A passenger leans out and fires where the officer was a moment ago, so keep moving.
  function gunner(car,player,dt){
    car.since+=dt
    if(car.skid!==null||car.shots>1||car.since<[.25,.55][car.shots])return
    car.shots++
    const from={x:car.x-car.dz*1.15,z:car.z+car.dx*1.15},end=car.aim
    const steps=Math.ceil(range(from,end)/.3)
    const open=Array.from({length:steps},(_,i)=>(i+1)/(steps+1))
      .every(t=>!blocked(from.x+(end.x-from.x)*t,from.z+(end.z-from.z)*t,solids))
    if(open&&player.hp&&!player.dive&&range(player,end)<.8){
      player.hp=Math.max(1,player.hp-8);player.hurt=.26
    }
    state.events.push({type:'driveby',from,end})
    car.aim={x:player.x,z:player.z}
  }
  // It does not care whose side anyone is on.
  function strike(car,player){
    for(const a of [...state.foes,...state.support??[],state.police.partner]){
      if(!a||!a.hp||car.struck.has(a)||range(car,a)>1.7)continue
      car.struck.add(a)
      if(state.foes.includes(a)){
        a.hp=0;a.wind=0
        state.events.push({type:'smash'})
      }else{
        a.hp=Math.max(0,a.hp-60);a.hurt=.6
        const x=a.x-car.dz*1.7,z=a.z+car.dx*1.7
        if(!blocked(x,z,solids)){a.x=x;a.z=z}
      }
    }
    if(car.struck.has(player)||player.dive>0||range(car,player)>2)return
    car.struck.add(player)
    // It hurts and floors the officer, but never finishes them off.
    player.hp=Math.max(1,player.hp-40)
    player.hurt=.6;player.knocked=1.3
    const side=(player.x-car.x)*-car.dz+(player.z-car.z)*car.dx<0?-1:1
    for(const way of [side,-side]){
      const x=player.x-car.dz*way*1.7,z=player.z+car.dx*way*1.7
      if(blocked(x,z,solids))continue
      player.x=x;player.z=z
      break
    }
    state.events.push({type:'crash'})
  }
  function wreck(car){
    state.events.push({type:'crash'})
    car.speed=0
    const roll=car.lit?.3:luck()
    if(roll<.2&&!car.again){
      Object.assign(car,{mode:'reverse',time:1.1,again:true})
      return
    }
    Object.assign(car,{mode:'wreck',time:.9,ending:roll<.4?'fire':roll<.55?'flip':'smoke'})
    park(car)
  }
  function back(car,dt){
    car.time-=dt
    const x=car.x-car.dx*5*dt,z=car.z-car.dz*5*dt
    const tail={x:x-car.dx*NOSE,z:z-car.dz*NOSE}
    if(car.time>0&&!blocked(tail.x,tail.z,solids)&&tail.x>bounds.left&&tail.x<bounds.right){
      car.x=x;car.z=z;car.speed=-5
      return
    }
    Object.assign(car,{mode:'rev',time:.8,speed:0,lights:true})
    park(car)
    state.events.push({type:'rev'})
  }
  function explode(car){
    car.mode='burnt'
    for(const a of [state.player,...state.foes,...state.support??[],state.police.partner].filter(Boolean)){
      if(!a.hp||range(a,car)>4.5)continue
      a.hurt=.5
      if(a===state.player){a.hp=Math.max(1,a.hp-35);a.knocked=1.3}
      else a.hp=Math.max(0,a.hp-60)
    }
    state.events.push({type:'blast',drum:{x:car.x,z:car.z,mesh:{visible:true}},glass:[]})
  }
  // A bullet into the vehicle: three stop a revving one or make a charging one swerve.
  function shot(origin,angle,reach){
    for(const car of cars){
      if(car.mode!=='rev'&&car.mode!=='charge')continue
      const x=car.x-origin.x,z=car.z-origin.z
      const along=x*Math.sin(angle)+z*Math.cos(angle)
      const side=x*Math.cos(angle)-z*Math.sin(angle)
      if(along<=0||Math.abs(side)>1.15||along>reach+2.5)continue
      car.damage=(car.damage??0)+1
      state.events.push({type:'tire'})
      if(car.damage===3){
        if(car.mode==='rev'){
          Object.assign(car,{mode:'wreck',time:.5,ending:'smoke'})
        }else{
          const turn=side>0?.6:-.6,cos=Math.cos(turn),sin=Math.sin(turn)
          Object.assign(car,{dx:car.dx*cos-car.dz*sin,dz:car.dx*sin+car.dz*cos,skid:.4})
        }
      }
      return along
    }
    return null
  }
  function drive(car,player,dt){
    car.speed=Math.min(TOP,car.speed+22*dt)
    if(car.skid!==null&&(car.skid-=dt)<=0)return wreck(car)
    gunner(car,player,dt)
    const steps=Math.max(1,Math.ceil(car.speed*dt/.25))
    for(let i=0;i<steps;i++){
      const move=car.speed*dt/steps
      const nose={x:car.x+car.dx*(NOSE+move),z:car.z+car.dz*(NOSE+move)}
      const hit=solids.find(b=>!b.lit&&Math.abs(nose.x-b.x)<b.w/2+.5&&Math.abs(nose.z-b.z)<b.d/2+.5)
      if(hit?.fuel){
        // Through a fuel drum: it goes up and takes the vehicle with it.
        hit.lit=true;hit.fuse=.01;car.lit=true
        car.speed*=.7
      }else if(hit?.smash==='crate'){
        solids.splice(solids.indexOf(hit),1)
        car.speed*=.8
        state.events.push({type:'smash',solid:hit,dx:car.dx,dz:car.dz})
      }else if(hit?.smash==='bin'&&!hit.shoved){
        hit.shoved=true
        hit.x+=car.dx*2.2;hit.z+=car.dz*2.2
        car.speed*=.55
        state.events.push({type:'smash',solid:hit,dx:car.dx,dz:car.dz})
      }else if(hit||nose.x<bounds.left-.4||nose.x>bounds.right+.4||nose.z<bounds.back-.3||nose.z>bounds.front+.6){
        return wreck(car)
      }
      car.x+=car.dx*move;car.z+=car.dz*move
      car.gone+=move
      if(car.stop&&car.skid===null&&car.gone>=car.stop)car.skid=.15
      strike(car,player)
    }
  }
  function unload(car,player){
    car.mode='out'
    const wanted=1+Math.floor(luck()*3)
    const points=[]
    for(const along of [0,-1.4,1.4])for(const side of [1,-1]){
      const x=car.x+car.dx*along-car.dz*side*2.1,z=car.z+car.dz*along+car.dx*side*2.1
      if(points.length<wanted&&!blocked(x,z,solids)&&range({x,z},player)>2&&points.every(p=>range(p,{x,z})>1))
        points.push({x,z,door:{x:car.x,z:car.z}})
    }
    // Sometimes the driver is too hurt to do more than fall out.
    if(points.length&&luck()<.3)points[0].hurt=true
    spawn(points)
    // A van keeps a second crew behind the back doors.
    if(car.kind===1&&!car.rear)car.backdoor=1.8
  }
  function rear(car,player){
    car.rear=true
    const points=[]
    for(const [along,side] of [[-3.3,.6],[-3.3,-.6],[-2.2,2],[-2.2,-2],[0,2.2],[0,-2.2]]){
      const x=car.x+car.dx*along-car.dz*side,z=car.z+car.dz*along+car.dx*side
      if(points.length<2&&!blocked(x,z,solids)&&range({x,z},player)>2&&points.every(p=>range(p,{x,z})>1))
        points.push({x,z,door:{x:car.x,z:car.z}})
    }
    spawn(points)
  }
  function update(dt){
    const {player}=state
    for(const car of cars){
      if(car.backdoor>0&&(car.backdoor-=dt)<=0)rear(car,player)
      if(car.mode==='parked'&&car.wave&&!car.called&&state.wave>=car.wave){
        car.called=true;car.follow=car.delay??.1
      }
      if(car.mode==='parked'&&car.follow>0){
        if((car.follow-=dt)<=0)start(car,true)
      }else if(car.mode==='parked'&&!car.wave&&!used&&!state.police.clear)watch(car,player)
      else if(car.mode==='rev'){
        car.time-=dt
        if(car.time<=0)launch(car,player)
      }else if(car.mode==='charge')drive(car,player,dt)
      else if(car.mode==='reverse')back(car,dt)
      else if(car.mode==='burning'){
        car.time-=dt
        if(car.time<=0)explode(car)
      }
      else if(car.mode==='wreck'){
        car.time-=dt
        if(car.time<=0){
          unload(car,player)
          if(car.ending==='fire')Object.assign(car,{mode:'burning',time:3})
        }
      }
    }
    // The stretch cannot clear while a vehicle still has something to do.
    state.ambush=cars.some(c=>c.follow>0||c.backdoor>0||['rev','charge','reverse','wreck'].includes(c.mode))?1:0
  }
  return {update,shot}
}
