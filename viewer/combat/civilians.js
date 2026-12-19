import {advance,blocked} from '../town/simulation.js'
import {route,hostile} from './suspects.js'

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const facing=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z)
const point=({x,z})=>({x,z})
// Each segment can be a direct shot or a deflection off hard cover.
function passesNear(a,shot){
  let from=shot.a
  for(const end of shot.path){
    const dx=end.x-from.x,dz=end.z-from.z
    const t=((a.x-from.x)*dx+(a.z-from.z)*dz)/(dx*dx+dz*dz)
    if(t>0&&t<1&&Math.hypot(a.x-from.x-t*dx,a.z-from.z-t*dz)<1.35)return true
    from=end
  }
  return false
}
// Different response latencies, hearing ranges, running speeds and routines.
export const locals=[
  {cast:4,x:-7.6,z:-6.8,delay:.22,hears:12,speed:3.4,idle:'Talk'},
  {cast:5,x:-9,z:-4.9,delay:.48,hears:9,speed:3,idle:'Work'},
  {cast:12,x:4.5,z:-6.8,delay:1.45,hears:10,speed:2.6,idle:'Look around'},
  {cast:7,x:8.6,z:3.9,delay:.3,hears:15,speed:3.6,idle:'Walk'},
  {cast:14,x:-7.3,z:4.7,delay:.62,hears:11,speed:2.9,idle:'Walk'}
]

function spawn(profile,solids,actors){
  for(let r=0;r<=5;r+=.5)for(let i=0;i<12;i++){
    const x=profile.x+r*Math.sin(i*Math.PI/6),z=profile.z+r*Math.cos(i*Math.PI/6)
    if(Math.abs(x)>9.7||z< -8.5||z>5.8||blocked(x,z,solids)||actors.some(a=>distance(a,{x,z})<1))continue
    return {x,z,home:{x,z},heading:0,mode:'Calm',clip:profile.idle,quiet:0,plan:0,path:[],wait:0,
      witnessed:false,reported:false,call:0,alerted:false,directed:false,reason:''}
  }
  return null
}

export function bystanders(state,solids,trace){
  const {player,foes}=state
  const people=state.civilians=[]
  for(const profile of locals){
    const a=spawn(profile,solids,[player,...foes,...people])
    if(a)people.push({...a,profile})
  }
  const crowd=state.crowd={calls:0,directed:0,notice:'',time:0}
  const wall=(a,b)=>trace(a,facing(a,b),solids,[],distance(a,b)).wall
  const safe=(p,threat)=>{
    const b=wall(p,threat)
    return b&&b.material!=='glass'&&!b.barrel
  }
  function announce(text){
    crowd.notice=text;crowd.time=2
  }
  function alarm(a,source,reason){
    const fresh=['Calm','Returning','Checking'].includes(a.mode)
    if(fresh){
      a.wait=a.profile.delay
      a.mode='Startled'
      a.alerted=false
    }
    if(fresh||!a.danger||distance(a,source)<distance(a,a.danger)||a.quiet>2){
      a.danger=point(source)
      a.plan=0
    }
    a.quiet=0
    a.reason=reason
  }
  function walk(a,target,dt,speed){
    const d=distance(a,target)
    if(d<.08)return false
    const dtMove=Math.min(d,dt*speed)/1.32
    const before=point(a)
    const moved=advance(a,{x:target.x-a.x,z:target.z-a.z},dtMove,solids)
    if([player,...foes,...people].some(b=>a!==b&&distance(a,b)<.52&&distance(a,b)<distance(before,b))){
      Object.assign(a,before)
      return false
    }
    return moved>.001
  }
  function travel(a,dt,home){
    if(a.plan<=0){
      const actors=[player,...foes,...people.filter(b=>a!==b).map(b=>({...point(b),hp:1}))]
      a.path=route(a,solids,actors,p=>{
        if(home)return distance(a.home,p)*2
        const separation=Math.max(0,7-distance(p,a.danger))
        const exit=10-Math.abs(p.x)
        return separation*1.7+(safe(p,a.danger)?0:Math.min(12,exit*1.8))+
          (actors.some(b=>distance(b,p)<1.15)?3:0)
      })
      a.plan=home?1.4:1
    }
    while(a.path.length&&distance(a,a.path.at(-1))<.12)a.path.pop()
    const next=a.path.at(-1)
    if(!next||!walk(a,next,dt,home?1.25:a.profile.speed)){
      a.clip=home?'Look around':'Duck'
      return false
    }
    a.clip=home?'Walk':'Run'
    return true
  }
  function update(dt,input){
    crowd.time=Math.max(0,crowd.time-dt)
    const blast=state.events.find(e=>e.type==='blast')
    const shots=state.events.filter(e=>e.type==='shot')
    const order=state.events.some(e=>e.type==='order')
    let reached=0
    for(const a of people){
      a.plan-=dt;a.quiet+=dt
      for(const shot of shots){
        const seen=distance(a,shot.a)<14&&!wall(a,shot.a)
        const impact=shot.path.some(hit=>distance(a,hit)<3.5)
        const close=passesNear(a,shot)
        if(seen)a.witnessed=true
        if(seen||impact||close||distance(a,shot.a)<a.profile.hears){
          alarm(a,shot.a,close?'Near miss':seen?'Saw gunfire':impact?'Nearby impact':'Heard gunfire')
          if(close){a.wait=0;a.plan=0}
        }
      }
      if(blast&&distance(a,blast.drum)<15){
        alarm(a,blast.drum,'Explosion')
        a.wait=0;a.plan=0
      }
      if(order&&distance(a,player)<7&&a.mode==='Calm')alarm(a,player,'Police order')
      if(input.evacuate&&distance(a,player)<(wall(a,player)?10:14)){
        reached++
        const threat=foes.filter(hostile).sort((b,c)=>distance(a,b)-distance(a,c))[0]
        alarm(a,threat||player,'Officer warning')
        if(!a.directed)crowd.directed++
        a.directed=true
        a.wait=0
      }
    }
    if(input.evacuate)state.events.push({type:'evacuate'})
    if(input.evacuate)announce(reached?'Clear the street! · '+reached+' heard you':'No civilians within earshot')
    for(const a of people){
      if(a.mode==='Calm'){
        a.clip=a.profile.idle
        if(a.clip==='Walk'){
          const target={x:a.home.x+Math.sin(state.elapsed*.95)*1.25,z:a.home.z}
          if(!walk(a,target,dt,1.2))a.clip='Look around'
        }
        continue
      }
      if(!a.alerted&&a.quiet>.15){
        a.alerted=true
        for(const b of people)if(b.mode==='Calm'&&distance(a,b)<5&&!wall(a,b))alarm(b,a.danger,'Neighbor warning')
      }
      if(a.wait>0){
        a.wait-=dt
        a.mode=a.wait>.7?'Frozen':'Startled'
        a.heading=facing(a,a.danger)
        a.clip=a.mode==='Frozen'?'Duck':'Startle'
        continue
      }
      if(a.quiet>6+a.profile.delay){
        if(a.mode!=='Returning')a.plan=0
        a.mode='Returning'
        if(distance(a,a.home)<.45){a.mode='Calm';a.reason='';a.clip=a.profile.idle}
        else travel(a,dt,true)
        continue
      }
      if(a.quiet>4+a.profile.delay){
        a.mode='Checking';a.clip='Look around'
        continue
      }
      const protectedSpot=(safe(a,a.danger)&&distance(a,a.danger)>3)||Math.abs(a.x)>9.3
      if(!protectedSpot&&(a.mode==='Calling'||a.mode==='Hiding'&&a.sheltered)){
        a.plan=0
        a.call=0
      }
      a.sheltered=!!protectedSpot
      if(!protectedSpot&&travel(a,dt,false)){
        a.mode='Fleeing'
        continue
      }
      a.mode='Hiding';a.clip='Duck'
      if(a.witnessed&&!a.reported&&protectedSpot){
        a.mode='Calling';a.clip='Phone';a.call+=dt
        if(a.call>=1.8){
          a.reported=true
          crowd.calls++
          if(state.police.eta>1.5)state.police.eta=1.5
          announce('Dispatch · Witness reported gunfire')
          state.events.push({type:'radio'})
        }
      }
    }
  }
  return {update,announce}
}
