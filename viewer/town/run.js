import {advance} from './simulation.js'

export const fork=0,checkpoint=20,finish=42
export function road(x,detour){
  if(!detour)return 0
  const t=Math.max(0,Math.min(1,(x-fork)/36))
  return 12*Math.sin(Math.PI*t)**2
}
export function swampRun(){
  const player={x:-13,z:1.6,heading:Math.PI,pace:0}
  const car={x:-9,z:0,w:4.8,d:2,speed:0}
  const bag={x:-13,z:.92,location:'ground',cash:0,product:0}
  const s={player,car,bag,driving:false,route:'',result:'',task:null}
  const near=p=>Math.hypot(player.x-p.x,player.z-p.z)<1.2
  const rear={x:car.x-2.5,z:0}
  const atCar=()=>Math.hypot(player.x-car.x,player.z-car.z)<3.6
  function prompt(){
    if(s.result)return s.result+' · R to retry'
    if(s.task)return s.task.action
    if(s.driving)return car.x<fork?'A Main Street · D Swamp road · W Drive':'W Drive · S Brake'
    if(bag.location==='ground')return near(bag)?(bag.cash?'G · Recover gym bag':'G · Pack cash and product'):'Return to the gym bag'
    if(bag.location==='carried')return near(rear)?'G · Stow in trunk':'Walk to the rear bumper · B Drop'
    return atCar()?'V · Enter cruiser':'Walk to the cruiser'
  }
  function step(dt,input){
    if(s.result)return
    if(s.driving){
      if(car.x<fork&&input.route)s.route=input.route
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
      if(!detour&&car.x>=checkpoint-3){
        bag.cash=bag.product=0;bag.location='seized'
        s.result='Patrol search · Cargo seized'
      }else if(car.x>=finish)s.result='Delivered · $250 and 1 product'
      if(s.result)car.speed=0
      return
    }
    player.pace=0
    if(s.task){
      const t=s.task
      t.progress=Math.min(1,t.progress+dt/t.duration)
      if(t.progress===1){
        bag.location=t.to
        if(t.to==='carried'&&!bag.cash){bag.cash=250;bag.product=1}
        if(t.to==='ground'){bag.x=player.x;bag.z=player.z}
        s.task=null
      }
      return
    }
    function start(action,to,duration,target){
      if(target!==player)player.heading=Math.atan2(target.x-player.x,target.z-player.z)
      s.task={action,to,duration,progress:0}
    }
    if(input.pack&&bag.location==='ground'&&near(bag))
      return start(bag.cash?'Lift bag':'Pack · Zip · Sling','carried',bag.cash?.85:1.6,bag)
    if(bag.location==='carried'){
      if(input.pack&&near(rear))return start('Stow bag','trunk',1.35,rear)
      if(input.drop)return start('Drop bag','ground',.6,player)
    }
    if(input.enter&&bag.location==='trunk'&&atCar()){s.driving=true;return}
    player.pace=advance(player,input,dt,[car])/dt
    player.x=Math.max(-17,Math.min(-5,player.x))
    player.z=Math.max(-3,Math.min(3,player.z))
  }
  return {state:s,step,prompt}
}
