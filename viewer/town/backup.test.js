import test from 'node:test'
import assert from 'node:assert/strict'
import {roads,crash} from './roads.js'
import {shift} from './shift.js'
import {kinds,distance,exits,clearRoad} from './grid.js'
import {roster,approach} from './backup.js'

function precinct(){
  const db=new Map()
  return shift('deputy',false,()=>({getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}))
}
const idle={throttle:0,steer:0,brake:true}
// Park the player a set distance behind the suspect, outside the 11 m stop range.
function shadow(s,gap){
  const t=s.target
  if(!t)return
  Object.assign(s.car,{x:t.x-gap*Math.cos(t.angle),z:t.z-gap*Math.sin(t.angle),angle:t.angle,speed:0})
}
function run(sim,seconds,{each,call,gap}={}){
  const s=sim.state
  for(let i=0;i<seconds*20;i++){
    if(call!==undefined&&Math.abs(s.t-call)<.026)sim.callBackup()
    if(gap)shadow(s,gap)
    sim.tick(.05,idle)
    each?.(s,i)
  }
}

test('everyday traffic includes a bus, a motorcycle and work vehicles',()=>{
  const sim=roads(precinct()),kindsSeen=new Set(sim.state.traffic.map(a=>a.kind))
  for(const k of [kinds.bus,kinds.bike,kinds.workVan,kinds.farmPickup,kinds.olderSedan,kinds.tow,kinds.ambulance])assert.ok(kindsSeen.has(k),'kind '+k)
  assert.ok(sim.state.traffic.find(a=>a.kind===kinds.bus).reach>2)
})
test('a bus is hit along its whole body, not just at the ends',()=>{
  const bus={x:0,z:0,angle:0,speed:3,reach:4.6}
  const car={x:2.3,z:3.2,angle:-Math.PI/2,speed:6}
  assert.ok(crash(car,bus)>0)
  const plain={x:0,z:0,angle:0,speed:3}
  assert.equal(crash({x:2.3,z:3.2,angle:-Math.PI/2,speed:6},plain),0)
})
test('local backup arrives unseen and county and state units wait for the call',()=>{
  const sim=roads(precinct()),s=sim.state
  assert.ok(sim.pursuit())
  const seen=new Map()
  run(sim,12,{each:s=>{
    for(const u of s.backup)if(!seen.has(u))seen.set(u,{t:s.t,gap:distance(u,s.car)})
  }})
  const kindsIn=[...seen.keys()].map(u=>u.kind)
  assert.deepEqual(kindsIn,[kinds.municipal,kinds.patrolBike])
  for(const {gap} of seen.values())assert.ok(gap>=42,'spawned in view')
  assert.ok(s.t>=11.9)
  assert.ok(sim.callBackup())
  assert.equal(sim.callBackup(),false)
  const calledAt=s.t
  const later=new Map()
  run(sim,20,{each:s=>{for(const u of s.backup)if(!seen.has(u)&&!later.has(u))later.set(u,{t:s.t-calledAt,gap:distance(u,s.car)})}})
  const order=[...later.entries()].sort((a,b)=>a[1].t-b[1].t).map(([u])=>u.kind)
  assert.deepEqual(order,[kinds.county,kinds.state])
  for(const {gap} of later.values())assert.ok(gap>=42)
  assert.equal(roster.filter(r=>r.from==='call').length,2)
})
test('a roadblock called early pushes the suspect onto the levee road and the boat ramp',()=>{
  const sim=roads(precinct()),s=sim.state
  sim.pursuit()
  const target=s.target
  run(sim,30,{call:0,each:s=>{if(s.stop)return}})
  assert.equal(target.exit?.id,'ramp')
  assert.ok(target.bailed)
  assert.equal(s.stop,target)
  assert.ok(Math.abs(target.x-46)<.1&&target.z<-55)
})
test('a suspect with the officer on the bumper cuts through the service road and rejoins the loop',()=>{
  const sim=roads(precinct()),s=sim.state
  sim.pursuit()
  const target=s.target
  let took=false,rejoined=false
  run(sim,40,{gap:13,each:()=>{
    if(target.exit?.id==='service')took=true
    if(took&&!target.exit&&target.points===target.loop)rejoined=true
  }})
  assert.ok(took)
  assert.ok(rejoined)
  assert.ok(!s.stop)
})
test('a blocked lane stops the suspect and the units stand down afterwards',()=>{
  const sim=roads(precinct()),s=sim.state
  sim.pursuit()
  const target=s.target
  Object.assign(s.car,{x:0,z:16})
  // The county call comes after the suspect has passed the levee corner, so the road ahead is closed.
  let held=false
  run(sim,40,{call:14,each:s=>{if(s.backup.some(u=>u.mode==='holding'))held=true}})
  assert.ok(held)
  assert.equal(s.stop,target)
  assert.ok(!target.exit)
  assert.ok(target.boxed>1)
  run(sim,30)
  assert.equal(s.backup.length,0)
})
test('responders keep their distance from each other and from the suspect',()=>{
  const sim=roads(precinct()),s=sim.state
  sim.pursuit()
  let least=Infinity
  run(sim,45,{call:0,gap:14,each:s=>{
    const all=[...s.backup,...(s.target?[s.target]:[])]
    for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){
      const pair=all[i].mode==='holding'&&all[j].mode==='holding'
      if(!pair)least=Math.min(least,distance(all[i],all[j]))
    }
  }})
  assert.ok(least>2.5,'closest '+least)
})
test('the officer can drive the levee road and the service road',()=>{
  for(const [x,z,angle,dx,dz] of [[46,-40,-Math.PI/2,0,-1],[-52,-30,Math.PI,-1,0]]){
    const sim=roads(precinct()),car=sim.state.car
    Object.assign(car,{x,z,angle,speed:0})
    for(let i=0;i<60;i++)sim.tick(.05,{throttle:1,steer:0,brake:false})
    assert.ok((car.x-x)*dx+(car.z-z)*dz>6,'blocked at '+x+','+z)
  }
  assert.equal(exits.length,3)
})

test('a close cruiser with lights off prompts a freight yard detour and westbound rejoin',()=>{
  const sim=roads(precinct()),s=sim.state
  sim.pursuit()
  s.lights=false
  let yard=false,rejoined=false
  run(sim,19,{gap:13,each:()=>{
    if(s.target.x>60&&s.target.exit?.id==='yard')yard=true
    if(yard&&!s.target.exit&&s.target.angle===Math.PI)rejoined=true
  }})
  assert.ok(yard&&rejoined)
})
test('dispatch freezes the last reported position until visual contact returns',()=>{
  const sim=roads(precinct()),s=sim.state
  sim.pursuit()
  Object.assign(s.car,{x:-50,z:30})
  run(sim,3.2)
  assert.ok(s.searching)
  const last={...s.lastSeen}
  run(sim,.6)
  assert.deepEqual(s.lastSeen,last)
  run(sim,.1,{gap:14})
  assert.ok(!s.searching)
  assert.equal(s.lastSeen.x,s.target.x)
})
test('all exits and backup approaches stay on drivable ground',()=>{
  for(const e of exits){
    assert.deepEqual(e.at,e.points[0])
    for(const pts of [e.points,approach({x:16,z:32},e.points[2])]){
      if(pts!==e.points)assert.deepEqual(pts.at(-1),e.points[2])
      for(let i=1;i<pts.length;i++)assert.ok(clearRoad(pts[i-1],pts[i]))
    }
  }
})
