import {pressure,readPressure,witness} from './pressure.js'
import {locker,footPatrol,capacity,load,emptyLedger} from './run-save.js'
import {advance} from './simulation.js'

export const fork=0,checkpoint=20,finish=42
export function road(x,detour){
  if(!detour)return 0
  const t=Math.max(0,Math.min(1,(x-fork)/36))
  return 12*Math.sin(Math.PI*t)**2
}
export function swampRun(saved=emptyLedger(),commit=()=>{}){
  const ledger={...saved,pressure:readPressure(saved.pressure)}
  const player={x:-13,z:1.6,heading:Math.PI,pace:0}
  const car={x:-9,z:0,w:4.8,d:2,speed:0}
  const bag={x:-13,z:.92,location:'ground',cash:0,product:0}
  if(ledger.trunk){
    Object.assign(bag,load,{location:'trunk'})
    player.x=-11.8
  }
  const s={ledger,player,car,bag,driving:false,route:'',result:'',task:null}
  const watch=pressure(s,commit)
  const near=p=>Math.hypot(player.x-p.x,player.z-p.z)<1.2
  const rear={x:car.x-2.5,z:0}
  const atCar=()=>Math.hypot(player.x-car.x,player.z-car.z)<3.6
  function prompt(){
    if(s.result)return s.result+(ledger.trunk?' · R resume':' · R next run')
    if(s.task)return s.task.action
    if(s.driving)return car.x<fork?'A Main Street · D Swamp road · W Drive':'W Drive · S Brake'
    if(player.x>footPatrol-1.6)return 'Patrol ahead · Turn back or face a search'
    if(near(locker)&&ledger.station&&bag.location==='ground'&&!bag.cash)return 'E · Transfer one stored bag to cruiser'
    if(near(locker)&&bag.location==='carried')return ledger.station<capacity?'G · Deposit in station locker':'Locker full · Use the trunk'
    if(bag.location==='ground')return near(bag)?(bag.cash?'G · Recover gym bag':'G · Pack cash and product'):'Return to the gym bag'
    if(bag.location==='carried')return near(rear)?'G · Stow in trunk':'Walk to the rear bumper · B Drop'
    return atCar()?'V · Enter cruiser':'Walk to the cruiser'
  }
  function stop(searchCar){
    watch.checkpoint(bag.cash>0&&(!ledger.trunk||searchCar),searchCar)
    ledger.stops++
    if(ledger.trunk&&!searchCar){
      s.result='Foot search · Trunk safe'
    }else{
      ledger.trunk=false
      const lost=bag.cash>0
      if(lost)ledger.losses++
      bag.cash=bag.product=0
      bag.location='seized'
      s.result=searchCar?'Patrol search · Cargo seized':lost?'Foot search · Cargo seized':'Foot search · No cargo'
    }
    commit(ledger)
  }
  function step(dt,input){
    if(s.result)return
    if(s.driving&&car.x<fork&&input.route)s.route=input.route
    if(watch.tick(input,dt))return
    if(s.driving){
      const target=input.go&&!input.brake?10:0
      car.speed+=Math.max(-12*dt,Math.min(5*dt,target-car.speed))
      if(!s.route&&car.x+car.speed*dt>=fork){
        car.x=fork-.01;car.speed=0
        return
      }
      const detour=s.route==='Swamp road'
      const slope=(road(car.x+.1,detour)-car.z)*10
      car.x+=car.speed*dt/Math.hypot(1,slope)
      car.z=road(car.x,detour)
      if(car.x>=(detour?checkpoint-3:10)&&watch.ambush(detour))return
      if(!detour&&car.x>=checkpoint-3){
        stop(true)
      }else if(car.x>=finish){
        ledger.trunk=false
        watch.landing()
        ledger.house++
        bag.location='safe house'
        s.result='Delivered · Safe house secured'
        commit(ledger)
      }
      if(s.result)car.speed=0
      return
    }
    player.pace=0
    if(s.task){
      const t=s.task
      t.progress=Math.min(1,t.progress+dt/t.duration)
      if(t.progress===1){
        bag.location=t.to
        if(t.to==='carried'&&!bag.cash){
          Object.assign(bag,load)
          watch.observed()
        }
        if(t.to==='ground'){bag.x=player.x;bag.z=player.z}
        if(t.to==='trunk'){
          watch.deposit()
          ledger.trunk=true
          commit(ledger)
        }
        if(t.to==='station'){
          watch.deposit()
          ledger.station++
          s.result='Station locker · Bag secured'
          commit(ledger)
        }
        s.task=null
      }
      return
    }
    function start(action,to,duration,target){
      if(target!==player)player.heading=Math.atan2(target.x-player.x,target.z-player.z)
      s.task={action,to,duration,progress:0}
    }
    if(input.recover&&near(locker)&&ledger.pressure.photos){
      watch.recover()
      return
    }
    if(input.transfer&&near(locker)&&ledger.station&&bag.location==='ground'&&!bag.cash){
      ledger.station--
      ledger.trunk=true
      Object.assign(bag,load,{location:'trunk'})
      commit(ledger)
      return
    }
    if(input.pack&&bag.location==='ground'&&near(bag))
      return start(bag.cash?'Lift bag':'Pack · Zip · Sling','carried',bag.cash?.85:1.6,bag)
    if(bag.location==='carried'){
      if(input.pack&&near(locker)&&ledger.station<capacity)return start('Lock away bag','station',1,locker)
      if(input.pack&&near(rear))return start('Stow bag','trunk',1.35,rear)
      if(input.drop)return start('Drop bag','ground',.6,player)
    }
    if(input.enter&&bag.location==='trunk'&&atCar()){s.driving=true;watch.depart();return}
    player.pace=advance(player,input,dt,[car,locker,witness])/dt
    player.x=Math.max(-17,Math.min(-5,player.x))
    player.z=Math.max(-3,Math.min(3,player.z))
    if(player.x>=footPatrol)stop(false)
  }
  return {state:s,step,prompt,warning:()=>{
    if(!s.result&&!s.driving&&!s.reportIn&&!s.noticeTime&&near(locker)&&ledger.pressure.photos)return 'F · Recover one landing photo'
    return watch.warning()
  }}
}
