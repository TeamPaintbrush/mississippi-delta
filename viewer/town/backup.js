import {slide} from './impacts.js'
import {distance,along,move,nodeOf,route,lanePath,entries,upcoming,junctions,exits,kinds,reaches,clearRoad,street} from './grid.js'

// Keep a unit on the pavement even when a route starts between junctions.
const corners=[...junctions,...exits.flatMap(e=>e.points)]
const links=new Map(corners.map(a=>[a,corners.filter(b=>a!==b&&clearRoad(a,b))]))
export function approach(from,to){
  const start={x:from.x,z:from.z},end={x:to.x,z:to.z}
  if(clearRoad(start,end))return [start,end]
  const via=new Map(),queue=[]
  for(const p of corners)if(clearRoad(start,p)){via.set(p,start);queue.push(p)}
  for(const p of queue){
    if(clearRoad(p,end)){
      const path=[end]
      for(let q=p;q;q=via.get(q))path.unshift(q)
      return path
    }
    for(const q of links.get(p))if(!via.has(q)){via.set(q,p);queue.push(q)}
  }
  return [start,start]
}

// Physical backup for a district pursuit. Local units join on their own. County and
// state units come only after the officer calls for them with B, and arrive in stages.
// Every unit drives in from a road end the officer cannot see, over the street grid.
export const roster=[
  {from:'start',at:5,role:'follow',kind:kinds.municipal,call:'Municipal 32 is joining the pursuit'},
  {from:'start',at:9,role:'follow',kind:kinds.patrolBike,call:'Motor unit 24 is joining the pursuit'},
  {from:'call',at:8,role:'block',slot:0,kind:kinds.county,call:'County 08 is closing the road ahead'},
  {from:'call',at:15,role:'block',slot:1,kind:kinds.state,call:'State unit 71 is closing the second lane'}
]
const MIN_VIEW=42,BLOCK_LEAD=30

export function dispatchBackup(s,{car,traffic,tell}){
  const units=s.backup=[]
  let began=null,called=null,spawned=[],plan=null
  const others=u=>[car,s.target,...units.filter(o=>o!==u)].filter(Boolean)

  function entryFor(goal){
    let best=null,score=Infinity
    for(const e of entries){
      if(distance(e,car)<MIN_VIEW+2||(s.target&&distance(e,s.target)<24))continue
      if([...traffic,...units].some(o=>distance(o,e)<9))continue
      const lane=along(car,e)
      const conflict=lane.side<5&&lane.ahead>0&&car.speed>2
      const gap=Math.abs(e.x-goal.x)+Math.abs(e.z-goal.z)+(conflict?35:0)
      if(gap<score){score=gap;best=e}
    }
    return best
  }
  function build(entry,entryRoute,kind,role,final){
    const pts=[{x:entry.x,z:entry.z},...entryRoute]
    const points=lanePath(pts)
    if(final)points.push(final)
    const first=points[0],next=points[1]
    return {x:first.x,z:first.z,angle:Math.atan2(next.z-first.z,next.x-first.x),speed:0,kind,reach:reaches[kind],
      points,next:1,once:true,role,mode:role,cruise:kind===kinds.patrolBike?10:9,siren:true}
  }
  // A point on the suspect's path far enough ahead that a unit can get there first.
  function blockPoint(){
    const t=s.target
    if(!t||t.once)return null
    if(plan&&along(t,plan).ahead>20&&along(t,plan).side<6)return plan
    const eligible=entries.filter(e=>distance(e,car)>=MIN_VIEW)
    let pick=null,last=null
    for(const q of upcoming(t,120)){
      if(q.ds<BLOCK_LEAD||junctions.some(p=>distance(p,q)<12)||exits.some(e=>distance(e.at,q)<10))continue
      last=q
      const reach=Math.min(...eligible.map(e=>Math.abs(e.x-q.x)+Math.abs(e.z-q.z)))+8
      if(reach/9+1<q.ds/t.cruise){pick=q;break}
    }
    pick??=last
    return plan=pick&&{x:pick.x,z:pick.z,angle:pick.angle}
  }
  function slot(point,n){
    const h=point.angle
    return {x:point.x+Math.sin(h)*4*n,z:point.z-Math.cos(h)*4*n}
  }
  function spawn(item){
    if(item.role==='block'){
      const q=blockPoint()
      if(!q)return spawn({...item,role:'follow',call:item.kind===kinds.county?'County 08 joining the pursuit':'State 71 joining the pursuit'})
      const entry=entryFor(q)
      if(!entry)return false
      const goal=nodeOf(q),spot=slot(q,item.slot)
      const u=build(entry,route([entry.i,entry.j],goal),item.kind,'block',spot)
      u.blockAngle=q.angle+Math.PI/2
      units.push(u)
    }else{
      const target=s.searching?s.lastSeen:s.target
      const entry=entryFor(target)
      if(!entry)return false
      units.push(build(entry,route([entry.i,entry.j],nodeOf(target)),item.kind,'follow'))
    }
    tell(item.call)
    return true
  }

  function follow(u){
    const t=s.target
    if(!t)return
    if(s.searching||t.once){
      if(s.t<(u.replan??0))return
      u.replan=s.t+1
      // Approaching head-on, keep to the opposite lane until the target passes.
      const lead=along(t,u).ahead>0
      const aim=lead?{x:t.x-4*Math.sin(t.angle),z:t.z+4*Math.cos(t.angle)}:t
      u.points=approach(u,s.searching?s.lastSeen:street(aim.x,aim.z)?aim:t)
      u.next=1;u.done=false;u.trailing=true
      return
    }
    // Only tail the suspect once behind it. Until then, head for the junction it just passed.
    if(distance(u,t)<30&&along(t,u).ahead<-3&&clearRoad(u,t.points[t.next])){
      if(!u.done&&s.t<(u.replan??0))return
      u.replan=s.t+1
      const pts=[{x:u.x,z:u.z}]
      for(let k=0,i=t.next;k<3;k++,i=(i+1)%t.points.length)pts.push(t.points[i])
      u.points=pts;u.next=1;u.once=true;u.done=false;u.trailing=true
    }else if(u.done||u.trailing){
      const behind=junctions.filter(p=>along(t,p).ahead<-4).sort((a,b)=>distance(a,t)-distance(b,t))[0]
      u.points=approach(u,behind&&distance(u,behind)>3?behind:t)
      u.next=1;u.once=true;u.done=false;u.trailing=false
    }
  }
  function blocked(u){
    const room=4.5+u.speed*.35
    for(const o of others(u)){
      const {ahead,side}=along(u,o)
      if(ahead>0&&ahead<room+(o.reach>2?o.reach:0)&&side<2.4)return true
    }
    for(const o of traffic){
      if(o===s.target||Math.cos(o.angle-u.angle)<.7)continue
      const {ahead,side}=along(u,o)
      if(ahead>0&&ahead<room+(o.reach>2?o.reach:0)&&side<2.2)return true
    }
    return false
  }
  function leave(u){
    let best=null,score=Infinity
    for(const e of entries){const g=Math.abs(e.x-u.x)+Math.abs(e.z-u.z);if(g<score){score=g;best=e}}
    u.points=approach(u,best)
    u.next=1;u.once=true;u.done=false;u.left=true
    u.angle=Math.atan2(u.points[1].z-u.z,u.points[1].x-u.x)
  }
  function stepUnit(u,dt){
    if(u.mode==='holding'){u.speed=0;return}
    if(u.mode==='release'&&!u.left){
      u.speed=Math.max(0,u.speed-dt*12)
      if(s.t<u.leaveAt)return
      leave(u)
    }
    // A suspect who leaves the grid is no longer on the road a roadblock unit was sent to hold.
    if(u.mode==='block'&&s.target?.once){u.mode=u.role='follow';u.done=true}
    if(u.mode==='follow')follow(u)
    const t=s.target
    let want=u.cruise
    if(u.mode==='follow'&&t){
      const gap=distance(u,s.searching?s.lastSeen:t)
      want=gap>20?u.cruise+2:gap>9?t.speed+1.5:t.speed*.9
    }
    if(blocked(u))want=0
    u.speed+=Math.max(-dt*14,Math.min(dt*6,want-u.speed))
    // At converging junctions a unit can cross another unit's side without
    // entering its forward braking cone. Reserve the next position first.
    const next={...u}
    move(next,u.speed*dt)
    if(units.some(o=>o!==u&&distance(o,next)<2.8&&distance(o,next)<distance(o,u))){
      u.speed=0
      return
    }
    Object.assign(u,next)
    if(!u.done)return
    if(u.mode==='block'){
      u.mode='holding';u.angle=u.blockAngle;u.speed=0
      tell('Roadblock set · '+(u.kind===kinds.county?'County 08':'State unit 71'))
    }else if(u.mode==='release')units.splice(units.indexOf(u),1)
  }

  return {
    start(){began=s.t;called=null;spawned=roster.map(()=>false);plan=null;units.length=0},
    request(){
      if(began===null||!s.target||s.stop||called!==null)return false
      called=s.t
      tell('Dispatch · County and state units are on their way')
      return true
    },
    get called(){return called!==null},
    tick(dt){
      if(began!==null&&s.target&&!s.stop){
        roster.forEach((item,i)=>{
          const clock=item.from==='start'?began:called
          if(!spawned[i]&&clock!==null&&s.t-clock>=item.at&&spawn(item))spawned[i]=true
        })
      }
      for(const u of units.slice()){
        if(slide(u,dt))continue
        if(!u.disabled||u.mode==='release')stepUnit(u,dt)
      }
    },
    standDown(){
      for(const u of units){
        if(u.mode==='release')continue
        u.leaveAt=s.t+(u.mode==='holding'?7:3)
        u.mode='release';u.left=false;u.siren=false
      }
      began=null
    },
    holding:()=>units.filter(u=>u.mode==='holding'),
    // Roadblock units on the way or in place. A suspect sees them coming on the radio.
    blockers:()=>units.filter(u=>u.role==='block'&&(u.mode==='block'||u.mode==='holding'))
  }
}
