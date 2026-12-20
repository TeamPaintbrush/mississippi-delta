import test from 'node:test'
import assert from 'node:assert/strict'
import {blocked} from '../town/simulation.js'
import * as T from 'three'
import {alley,entries,rush,spots,parking} from './alleys.js'
import {legs,total} from '../town/pursuit.js'
import {trace,encounter,pistols,cover,missionCover,shotPath,drift,advanceFuel} from './encounter.js'

function tick(game,count=1,input={}){
  for(let i=0;i<count;i++)game.step(.05,{x:0,z:0,aim:game.state.foes[0],...input})
}

test('cars and crates stop shots from both directions, nearest live target wins',()=>{
  const a={x:-.5,z:3,hp:100},b={x:-.5,z:-6,hp:100}
  assert.equal(trace(a,Math.PI,cover,[b]).wall,cover[0])
  assert.equal(trace(b,0,cover,[a]).hit,null)
  const c={...b,z:2}
  assert.equal(trace(a,Math.PI,[],[b,c]).hit,c)
  c.hp=0
  assert.equal(trace(a,Math.PI,[],[b,c]).hit,b)
})
for(const gun of Object.values(pistols)){
  test(gun.name+' strafes while firing and respects cooldown, magazine and reload',()=>{
    const g=encounter([],gun),{player,foes}=g.state
    tick(g,2,{x:1,fire:true})
    assert.ok(player.x>-3.6)
    assert.equal(foes[0].hp,100-gun.damage)
    assert.equal(player.ammo,gun.mag-1)
    tick(g,120,{aim:{x:-4,z:10},fire:true})
    assert.equal(g.state.shots,gun.mag)
    tick(g,1,{reload:true})
    tick(g,16,{fire:true})
    assert.equal(player.ammo,0)
    tick(g,16)
    assert.equal(player.ammo,gun.mag)
  })
}
test('sidestep, duck and cover evade a locked shot, vest reduces damage',()=>{
  for(const [input,expected] of [[{},86],[{x:1},100],[{crouch:true},100],[{wall:true},100],[{vest:true},89]]){
    const walls=[],g=encounter(walls,pistols.delta,input.vest)
    g.state.foes[0].cool=0
    tick(g)
    assert.ok(g.state.foes[0].wind>0)
    if(input.wall)walls.push({x:-4,z:0,w:4,d:1})
    tick(g,17,input)
    assert.equal(g.state.player.hp,expected)
  }
})
test('taking a hit interrupts aim and both outcomes freeze the score',()=>{
  const g=encounter([])
  g.state.foes[0].cool=0
  tick(g)
  tick(g,1,{fire:true})
  assert.equal(g.state.foes[0].wind,0)
  for(const aim of g.state.foes)tick(g,16,{aim,fire:true})
  assert.ok(g.state.police.clear)
  tick(g,1,{finish:true})
  assert.equal(g.state.result,'Street secured')
  const time=g.state.elapsed
  tick(g,80)
  assert.equal(g.state.elapsed,time)
  const idle=encounter(cover)
  tick(idle,600)
  assert.equal(idle.state.result,'Officer down')
})


test('only the last encounter reflects glancing hard hits into another target',()=>{
  const origin={x:0,z:0},angle=Math.atan2(1,4),target={x:0,z:8,hp:100}
  for(const material of ['metal','concrete','wood','glass']){
    const wall={x:1.5,z:4,w:1,d:4,material}
    for(const stage of [0,1,2]){
      const path=shotPath(origin,angle,[wall],[target],stage,1)
      if(stage===2&&['metal','concrete'].includes(material)){
        assert.equal(path.length,2)
        assert.equal(path[1].hit,target)
        assert.ok(path[1].energy<1)
        assert.ok(Math.abs(path[0].dx+path[1].dx)<1e-8)
      }else assert.equal(path.length,1)
      assert.equal(shotPath({x:0,z:4},Math.PI/2,[wall],[],stage,1).length,1)
    }
  }
})
test('cover breaks for movement and shots and restores on replay',()=>{
  assert.equal(missionCover(cover,0),cover)
  for(const material of ['wood','glass']){
    const walls=missionCover(cover,1)
    const b=walls.find(o=>o.material===material)
    const origin={x:b.x,z:b.z+1}
    assert.ok(blocked(b.x,b.z,walls))
    if(material==='wood')assert.ok(!shotPath(origin,Math.PI,walls,[],1,1)[0].broken)
    assert.ok(shotPath(origin,Math.PI,walls,[],1,1)[0].broken)
    assert.ok(!blocked(b.x,b.z,walls))
    assert.ok(!trace(origin,Math.PI,walls,[],1.8).wall)
    assert.ok(blocked(b.x,b.z,missionCover(cover,1)))
  }
})
test('barrel momentum varies by sidearm, off-center impacts spin and walls stop travel',()=>{
  function roll(gun,offset,wall=false){
    const b=missionCover(cover,1).find(o=>o.barrel)
    const solids=[b],start=b.z
    shotPath({x:b.x+offset,z:start-2},0,solids,[],1,gun.impulse)
    if(wall)solids.push({x:b.x,z:start+1,w:2,d:.2})
    for(let i=0;i<10;i++)drift(solids,[],.04)
    return {yaw:b.yaw,distance:b.z-start}
  }
  assert.equal(roll(pistols.delta,0).yaw,0)
  assert.ok(roll(pistols.delta,.25).yaw*roll(pistols.delta,-.25).yaw<0)
  assert.ok(roll(pistols.levee,0).distance>roll(pistols.reed,0).distance)
  assert.ok(roll(pistols.levee,0,true).distance<.48)
})

test('drum dents reset and reused tracer segments light up immediately',async()=>{
  const T=await import('three')
  const {makeProp}=await import('./impacts.js')
  const {ballistics}=await import('./scene.js')
  const barrel=makeProp({barrel:true})
  const {shell,dent,restore}=barrel.userData
  const points=shell.geometry.attributes.position
  const original=points.array.slice()
  dent(new T.Vector3(0,1.12,.42),1)
  assert.notDeepEqual(points.array,original)
  restore()
  assert.deepEqual(points.array,original)
  const scene=new T.Scene()
  const fx=ballistics(scene,{noise(){},chirp(){}},()=>false)
  const path=[{x:3,z:4},{x:1,z:6}]
  for(let i=0;i<7;i++){
    fx.emit(new T.Vector3(0,1,0),path,true,1,2)
    const groups=scene.children.filter(g=>g.isGroup&&g.visible)
    assert.equal(groups.length,2)
    assert.ok(groups.every(g=>g.children[0].material.opacity===1))
    assert.equal(groups.filter(g=>g.children[1].visible).length,1)
    fx.tick(.2)
    fx.tick(.2)
  }
})

test('holster and draw gate fire, flashlight can stay selected',()=>{
  const g=encounter([]),p=g.state.player
  tick(g,1,{holster:true,light:true})
  tick(g,7)
  assert.equal(p.raised,0)
  tick(g,1,{fire:true})
  assert.equal(p.action,'draw')
  tick(g,7)
  assert.equal(g.state.shots,0)
  tick(g,1,{fire:true})
  assert.ok(p.light&&g.state.shots===1)
})
test('switches respect progression and retain partial reloads and reserves',()=>{
  for(const stage of [0,1,2]){
    const g=encounter([],pistols.levee,false,stage),p=g.state.player
    assert.equal(g.state.weapons.length,stage+1)
    tick(g,1,{fire:true})
    tick(g,1,{reload:true})
    tick(g,31)
    assert.equal(p.reserve,7)
    // Use a clear lane. A surrendered target may have pedestrians behind it.
    tick(g,1,{fire:true,aim:{x:p.x,z:8}})
    for(let i=0;i<=stage;i++){
      tick(g,1,{switchGun:true})
      tick(g,14)
      assert.equal(p.gun.name,g.state.weapons[(i+1)%(stage+1)])
    }
    assert.equal(p.ammo,7)
    assert.equal(p.reserve,7)
  }
})
test('empty magazines stay empty without reserve and boxes are single use',()=>{
  const g=encounter([]),p=g.state.player
  p.reserve=0;p.ammo=0
  tick(g,1,{reload:true})
  tick(g,1,{fire:true})
  assert.equal(g.state.events[0].type,'empty')
  assert.equal(g.state.shots,0)
  tick(g,19,{x:1})
  assert.ok(g.state.pickups[0].taken)
  tick(g,3)
  assert.equal(p.reserve,12)
  tick(g,1,{reload:true})
  tick(g,26)
  assert.equal(p.ammo,12)
  assert.equal(p.reserve,0)
})
test('stance adjusts actual shot angle and each pistol has a distinct firing pattern',()=>{
  function offset(gun,opts={}){
    const g=encounter([],gun)
    const aim={x:0,z:12}
    tick(g,1,{fire:true,aim})
    tick(g,5)
    g.step(.03,{x:0,z:0,aim})
    tick(g,1,{fire:true,aim,...opts})
    const ray=g.state.events[0].path[0]
    return Math.atan2(ray.dx,ray.dz)-g.state.player.heading
  }
  const d=pistols.delta
  assert.ok(Math.abs(offset(d,{crouch:true}))<Math.abs(offset(d)))
  assert.ok(Math.abs(offset(d))<Math.abs(offset(d,{x:1})))
  assert.ok(Math.abs(offset(d,{x:1}))<Math.abs(offset(d,{x:1,run:true})))
  assert.equal(new Set(Object.values(pistols).map(g=>offset(g))).size,3)
})
test('slide locks open on empty, retracts under recoil, light follows draw state',async()=>{
  const {sidearm}=await import('./sidearm.js')
  const T=await import('three')
  const model=sidearm(new T.Group(),true)
  const p=encounter([]).state.player
  const pose=()=>model.pose(p,new T.Vector3(),0,0)
  p.light=true;pose()
  assert.ok(model.beam.intensity>0)
  p.ammo=0;pose()
  assert.ok(model.slide.position.z<-.05)
  p.ammo=1;p.kick=.07;pose()
  assert.ok(model.slide.position.z<-.03)
  p.kick=0;p.raised=0;pose()
  assert.equal(Math.abs(model.slide.position.z),0)
  assert.equal(model.beam.intensity,0)
})

test('a sound behind a wall prompts investigation without tracking a hidden officer',()=>{
  const wall={x:0,z:-1,w:24,d:1}
  const g=encounter([wall]),a=g.state.foes[0]
  tick(g,1,{fire:true,aim:{x:0,z:6}})
  assert.equal(a.memory.source,'heard')
  const x=a.memory.x
  tick(g,25,{x:1})
  assert.equal(a.memory.x,x)
  assert.equal(a.mode,'Check noise')
  tick(g,55)
  assert.equal(a.memory,null)
  assert.equal(g.state.player.hp,100)
})
test('crew shares a sighting and staggers aim warnings',()=>{
  const g=encounter([{x:-4,z:-1,w:2,d:1}])
  const [a,b,c]=g.state.foes
  b.cool=c.cool=0
  tick(g)
  assert.equal(a.memory.source,'crew')
  assert.ok(b.wind>0&&!c.wind)
  tick(g,8)
  assert.ok(c.wind>0)
})
test('gunfire triggers cover, an injury interrupts aim and a reload blocks fire',()=>{
  const g=encounter(cover),a=g.state.foes[0]
  tick(g,1,{fire:true,aim:{x:-4,z:6}})
  assert.equal(a.mode,'Cover')
  assert.ok(a.route.length)
  a.cool=0;a.ammo=1
  tick(g,18)
  assert.equal(a.ammo,0)
  assert.ok(a.loading>0)
  tick(g,10)
  assert.equal(a.mode,'Reload')
  assert.equal(a.wind,0)
  tick(g,25)
  assert.equal(a.ammo,a.capacity)
})
test('loss of the boss changes morale and surrendered suspects are excluded from targeting',()=>{
  const g=encounter([],pistols.delta,false,1)
  const [lookout,boss,driver]=g.state.foes
  boss.hp=0;driver.hp=45
  tick(g)
  assert.equal(lookout.outcome,'Surrendered')
  assert.equal(driver.mode,'Flee')
  tick(g,1,{fire:true,aim:lookout})
  assert.equal(lookout.hp,100)
  tick(g,120)
  assert.equal(driver.outcome,'Escaped')
  assert.ok(g.state.police.clear)
  tick(g,1,{finish:true})
  assert.equal(g.state.result,'Street secured')
})
test('only Hard Angles can call one reinforcement, and losing the boss prevents it',()=>{
  for(const stage of [0,1,2]){
    const g=encounter([],pistols.delta,false,stage)
    g.state.elapsed=8
    for(const a of g.state.foes)a.cool=60
    tick(g,20)
    assert.equal(g.state.foes.length,3)
    tick(g,65)
    assert.equal(g.state.foes.length,stage===2?4:3)
  }
  const g=encounter([],pistols.delta,false,2)
  g.state.elapsed=8
  tick(g,20)
  assert.equal(g.state.foes[1].mode,'Calling')
  g.state.foes[1].hp=0
  tick(g,40)
  assert.equal(g.state.foes.length,3)
})

test('surrender, custody and weapon evidence are separate, reversible only on restart',()=>{
  const g=encounter([]),{player,foes,police}=g.state
  const a=foes[0]
  Object.assign(a,{x:player.x,z:player.z-1})
  tick(g,1,{order:true,fire:true})
  assert.equal(a.outcome,'Surrendered')
  assert.equal(g.state.shots,0)
  assert.equal(police.drops.length,1)
  tick(g,12,{cuff:true})
  assert.equal(a.outcome,'Detained')
  assert.ok(police.progress>0&&police.progress<1)
  tick(g,1)
  assert.equal(police.progress,0)
  tick(g,5,{cuff:true})
  player.hurt=.2
  tick(g,1,{cuff:true})
  assert.equal(police.progress,0)
  tick(g,30,{cuff:true})
  assert.equal(a.outcome,'Arrested')
  assert.equal(police.drops[0].secured,'')
  tick(g,3,{recover:true})
  assert.equal(police.drops[0].secured,'Officer')
  assert.equal(police.drops.length,1)
  assert.equal(player.ammo,12)
  assert.equal(encounter([]).state.police.drops.length,0)
})
test('walls and range prevent remote orders, cuffing and evidence pickup',()=>{
  const walls=[],g=encounter(walls),{player,foes,police}=g.state
  const a=foes[0]
  a.z=-8.5;a.x=8
  tick(g,1,{order:true})
  assert.equal(a.outcome,'')
  Object.assign(a,{x:player.x,z:player.z-1.5})
  walls.push({x:a.x,z:player.z-.75,w:3,d:.2})
  tick(g,1,{order:true})
  assert.equal(a.outcome,'')
  a.outcome='Surrendered'
  tick(g,35,{recover:true,cuff:true})
  assert.equal(a.outcome,'Surrendered')
  assert.equal(police.drops[0].secured,'')
})
test('backup arrives once, strengthens orders and recovers evidence',()=>{
  const g=encounter([]),{foes,police,player}=g.state
  for(const a of foes)a.cool=30
  const aim=foes[2]
  Object.assign(aim,{x:player.x+8,z:player.z})
  tick(g,1,{order:true,backup:true,aim})
  assert.equal(aim.outcome,'')
  tick(g,55,{backup:true})
  assert.equal(police.partner,null)
  tick(g,8)
  assert.ok(police.partner)
  Object.assign(aim,{x:player.x+8,z:player.z})
  tick(g,1,{order:true,aim})
  assert.equal(aim.outcome,'Surrendered')
  const first=police.partner
  tick(g,160,{backup:true})
  assert.equal(first,police.partner)
  assert.equal(police.drops[0].secured,'Backup')
})
test('a cleared street stays playable for cuffing and treatment until handoff',()=>{
  const g=encounter([]),{foes,player,police}=g.state
  foes.forEach((a,i)=>Object.assign(a,{x:player.x+i*.45,z:player.z-1,hp:i?0:100}))
  tick(g,1,{order:true,finish:true})
  assert.ok(police.clear)
  assert.equal(g.state.result,'')
  tick(g,35,{cuff:true,fire:true})
  assert.equal(foes[0].outcome,'Arrested')
  assert.equal(g.state.shots,0)
  assert.equal(g.state.result,'')
  tick(g,3,{recover:true})
  assert.equal(g.state.result,'')
  tick(g,1,{finish:true})
  assert.equal(g.state.result,'Street secured')
  assert.equal(police.drops.filter(d=>d.secured).length,3)
})

test('first aid holsters, restores up to 40 HP and consumes one kit per hold',()=>{
  const g=encounter([],pistols.delta,false,0,true)
  const {player,medical}=g.state
  for(const a of g.state.foes)a.cool=100
  assert.equal(medical.kits,2)
  tick(g,3,{heal:true})
  assert.equal(medical.used,0)
  player.hp=24
  tick(g,14,{heal:true,fire:true})
  assert.equal(player.raised,0)
  assert.ok(medical.progress>0)
  assert.equal(g.state.shots,0)
  tick(g,30,{heal:true})
  assert.equal(player.hp,64)
  assert.equal(medical.used,1)
  assert.equal(medical.kits,1)
  tick(g,1)
  tick(g,33,{heal:true})
  assert.equal(player.hp,100)
  assert.equal(medical.kits,0)
})
test('injury slows sprint, bleeding is bounded, first aid stops it',()=>{
  const g=encounter([]),{player,foes,medical}=g.state
  for(const a of foes)a.cool=100
  Object.assign(foes[0],{wind:.01,lock:Math.atan2(player.x-foes[0].x,player.z-foes[0].z)})
  player.hp=42
  tick(g)
  assert.equal(player.hp,28)
  foes[0].cool=100
  assert.ok(medical.bleeding)
  tick(g,1,{run:true,x:1})
  assert.ok(player.pace<4)
  tick(g,41)
  assert.equal(player.hp,27)
  player.hp=1
  tick(g,45)
  assert.equal(player.hp,1)
  tick(g,40,{heal:true})
  assert.equal(medical.bleeding,false)
  assert.equal(player.hp,41)
  tick(g,1,{run:true,x:1})
  assert.ok(player.pace>5)
})
test('movement, release and direct damage on the last treatment frame preserve supplies',()=>{
  const g=encounter([]),{player,medical,foes}=g.state
  player.hp=70
  for(const a of foes)a.cool=100
  for(const interrupt of [{x:1},{heal:false},{reload:true},{cuff:true}]){
    tick(g,10,{heal:true})
    assert.ok(medical.progress>0)
    tick(g,1,{heal:true,...interrupt})
    assert.equal(medical.progress,0)
  }
  tick(g,31,{heal:true})
  const a=foes[0]
  Object.assign(a,{wind:.01,lock:Math.atan2(player.x-a.x,player.z-a.z)})
  tick(g,1,{heal:true})
  assert.equal(player.hp,56)
  assert.equal(medical.progress,0)
  assert.equal(medical.kits,1)
  assert.equal(medical.used,0)
})
test('medical cases are single-use, capped and restored on restart',()=>{
  const g=encounter([],pistols.delta,false,0,true),{medical,player}=g.state
  for(const p of medical.supplies){
    player.x=p.x;player.z=p.z
    tick(g,3)
  }
  assert.equal(medical.kits,3)
  assert.deepEqual(medical.supplies.map(p=>p.taken),[true,false])
  assert.equal(encounter([]).state.medical.kits,1)
  assert.ok(!encounter([]).state.medical.supplies.some(p=>p.taken))
})
test('patient care needs scene clearance, supplies, proximity and a clear path',()=>{
  const solids=[],g=encounter(solids),{foes,player,medical}=g.state
  Object.assign(foes[0],{hp:0,x:player.x,z:player.z-1.4})
  tick(g,8,{assist:true})
  assert.equal(medical.progress,0)
  foes[1].hp=foes[2].hp=0
  solids.push({x:player.x,z:player.z-.7,w:3,d:.2})
  tick(g,40,{assist:true})
  assert.equal(medical.kits,1)
  solids.pop()
  tick(g,40,{assist:true})
  assert.equal(foes[0].stable,true)
  assert.equal(foes[0].hp,0)
  assert.equal(medical.kits,0)
  tick(g,1)
  player.hp=45
  tick(g,40,{heal:true})
  assert.equal(player.hp,45)
  tick(g,1,{finish:true})
  assert.equal(g.state.result,'Street secured')
})

import {bystanders} from './civilians.js'
test('a visible civilian blocks the trigger without consuming ammo, an earlier target still wins',()=>{
  const g=encounter([])
  const {player,civilians,foes}=g.state
  const a=civilians[0]
  Object.assign(a,{x:player.x,z:player.z-2})
  tick(g,1,{fire:true,aim:a})
  assert.equal(g.state.shots,0)
  assert.equal(player.ammo,player.gun.mag)
  assert.match(g.state.crowd.notice,/Hold fire/)
  Object.assign(foes[0],{x:player.x,z:player.z-1})
  tick(g,1,{fire:true,aim:a})
  assert.equal(g.state.shots,1)
  assert.ok(foes[0].hp<100)
})
test('a witness freezes, flees, calls once, checks the street and eventually resumes a routine',()=>{
  const g=encounter([])
  const {foes,civilians,crowd}=g.state
  for(const a of foes)a.cool=100
  tick(g,1,{fire:true})
  assert.ok(civilians.some(a=>a.mode==='Frozen'))
  const modes=new Set()
  for(let i=0;i<250;i++){
    tick(g)
    for(const a of civilians)modes.add(a.mode)
  }
  for(const mode of ['Fleeing','Hiding','Calling','Checking','Returning'])assert.ok(modes.has(mode),mode)
  assert.ok(civilians.every(a=>a.mode==='Calm'))
  assert.equal(crowd.calls,civilians.filter(a=>a.reported).length)
  assert.ok(crowd.calls>0)
  tick(g,1,{backup:true})
  assert.ok(g.state.police.eta<=1.5)
})
test('neighbors relay an alarm through the crowd, without inventing an eyewitness',()=>{
  const state={foes:[],player:{x:0,z:0},events:[],elapsed:0}
  const update=bystanders(state,[],trace).update
  const [a,b]=state.civilians
  Object.assign(a,{x:-10,z:1})
  Object.assign(b,{x:-7,z:1})
  state.civilians.length=2
  // Neither can see or hear the source. Only the first notices the impact.
  state.events=[{type:'shot',a:{x:-26,z:1},path:[{x:-12,z:1}]}]
  update(.05,{})
  assert.equal(a.reason,'Nearby impact')
  assert.equal(b.mode,'Calm')
  state.events=[]
  for(let i=0;i<6;i++)update(.05,{})
  assert.equal(b.reason,'Neighbor warning')
  assert.ok(!a.witnessed&&!b.witnessed)
})
test('a destroyed crate forces a new escape route and interrupts a witness call',()=>{
  const state={foes:[],player:{x:0,z:4},events:[],elapsed:0}
  const walls=[{x:0,z:0,w:3,d:1,material:'wood'}]
  const {update}=bystanders(state,walls,trace)
  state.civilians.length=1
  const a=state.civilians[0]
  Object.assign(a,{x:0,z:-2,mode:'Hiding',danger:{x:0,z:4},witnessed:true})
  update(.05,{})
  assert.equal(a.mode,'Calling')
  walls.pop()
  update(.05,{})
  assert.equal(a.mode,'Fleeing')
  assert.equal(a.call,0)
  assert.ok(a.path.length)
})
test('clear street interrupts a freeze but does not count a person twice',()=>{
  const g=encounter([])
  const a=g.state.civilians[2]
  Object.assign(a,{x:1,z:0,mode:'Frozen',wait:1,danger:{x:0,z:0}})
  tick(g,1,{evacuate:true})
  assert.equal(a.wait,0)
  assert.ok(a.directed)
  tick(g,1,{evacuate:true})
  assert.equal(g.state.crowd.directed,g.state.civilians.filter(b=>b.directed).length)
})
test('concealed suspects telegraph before they can attack or be targeted',()=>{
  for(const stage of [1,2]){
    const g=encounter([],pistols.delta,false,stage)
    const driver=g.state.foes[2]
    driver.cool=0
    tick(g,1,{fire:true,aim:driver})
    assert.equal(g.state.shots,0)
    tick(g,1,{fire:true})
    assert.equal(driver.mode,stage===1?'Reaching':'Movement')
    tick(g,25)
    assert.ok(driver.concealed)
    assert.equal(driver.ammo,driver.capacity)
    tick(g,4)
    assert.ok(!driver.concealed)
    assert.equal(driver.ammo,driver.capacity)
  }
})

test('a crossing civilian prevents fire, then only direct impacts damage the wrecker',()=>{
  const truck={x:-3.6,z:-1,w:5.5,d:2,wrecker:true,material:'metal'}
  const g=encounter([truck])
  const {player}=g.state
  const shot={aim:truck,fire:true}
  g.state.protected=[{x:player.x,z:1.75,hp:1}]
  tick(g,2,shot)
  assert.equal(g.state.shots,0)
  assert.equal(g.state.towHits,undefined)
  g.state.protected=[]
  for(let i=1;i<=3;i++){
    tick(g,1,shot)
    assert.equal(g.state.towHits,i)
    tick(g,8,{aim:truck})
  }
  assert.equal(g.state.shots,3)
})

test('only the marked Hard Angles drum ignites and a second shot never resets its timer',()=>{
  for(const stage of [0,1,2]){
    const solids=missionCover(cover,stage)
    assert.equal(solids.filter(b=>b.fuel).length,stage===2?1:0)
    for(const b of solids.filter(b=>b.barrel||b.car)){
      const aim=()=>shotPath({x:b.x,z:b.z+1.5},Math.PI,solids,[],stage,1)
      aim()
      if(!b.fuel){assert.equal(b.fuse,undefined);continue}
      assert.equal(advanceFuel(solids,[],1),undefined)
      aim()
      assert.ok(b.fuse<1)
      assert.equal(advanceFuel(solids,[],1).drum,b)
      assert.equal(advanceFuel(solids,[],2),undefined)
    }
  }
})

test('blast respects distance, solid cover and custody and breaks nearby glass',()=>{
  const targets=[{x:2},{x:-2},{x:6},{x:1,outcome:'Surrendered'}].map(a=>({...a,hp:100,z:0}))
  const wall={x:-1,z:0,w:.25,d:1,material:'concrete'}
  const pane={x:1,z:0,w:.25,d:1,strength:.4,material:'glass'}
  const solids=[wall,pane,{x:0,z:0,fuel:true,fuse:.01}]
  assert.deepEqual(advanceFuel(solids,targets,.05).glass,[pane])
  assert.deepEqual(solids,[wall])
  assert.ok(targets[0].hp<targets[1].hp&&targets[1].hp<100)
  assert.equal(targets[2].hp,100)
  assert.equal(targets[3].hp,100)
})

test('nearby civilians react to an explosion even without a new shot',()=>{
  const solids=missionCover(cover,2),game=encounter(solids,pistols.delta,false,2)
  solids.find(b=>b.fuel).fuse=.01
  tick(game)
  assert.ok(game.state.events.some(e=>e.type==='blast'))
  assert.ok(game.state.civilians.some(a=>a.reason==='Explosion'))
})

test('alley chase sends every wave before the scene can clear',()=>{
  // Building the alley paints its signs, so stand in for the browser canvas.
  const ink=new Proxy({},{get:(_,key)=>key==='measureText'?()=>({width:10}):()=>ink,set:()=>true})
  globalThis.document??={createElement:()=>({getContext:()=>ink})}
  for(const [index,leg] of legs.entries()){
    const solids=alley(new T.Group(),index,'alley').reset()
    for(const p of entries)assert.equal(blocked(p.x,p.z,solids),false,'entry '+p.x+','+p.z)
    const game=encounter(solids,pistols.delta,false,0,false,null,true,Array(leg.waves[0]).fill([0,0]),rush(index))
    const {state}=game
    assert.equal(state.waves,leg.waves.length)
    const idle={x:0,z:0,aim:{x:0,z:0}}
    for(let i=0;i<400&&state.pending;i++){
      for(const a of state.foes)a.hp=0
      state.player.hp=100
      game.step(.1,idle)
      if(state.pending)assert.equal(state.police.clear,false)
    }
    assert.equal(state.foes.length,total(leg))
    assert.equal(state.wave,leg.waves.length)
    for(const a of state.foes.slice(leg.waves[0]))assert.equal(blocked(a.x,a.z,solids),false)
  }
})

test('called backup follows the officer and shoots without hitting them',()=>{
  const rules={bounds:{left:-15,right:15,back:-8.75,front:19.5},entries:[],waves:[],support:2}
  const game=encounter([],pistols.delta,false,0,false,null,true,[[0,-4]],rules)
  const {state}=game
  Object.assign(state.foes[0],{cool:99})
  Object.assign(state.player,{x:0,z:4})
  for(let i=0;i<200&&state.foes[0].hp;i++)game.step(.05,{x:0,z:0,aim:{x:0,z:9}})
  assert.equal(state.support.length,2)
  assert.equal(state.foes[0].hp,0)
  assert.equal(state.player.hp,100)
})

test('alley gunmen use doors and used supplies return only out of sight',()=>{
  const solids=alley(new T.Group(),1,'alley').reset()
  for(const p of spots)assert.equal(blocked(p.x,p.z,solids),false,'spot '+p.x+','+p.z)
  const game=encounter(solids,pistols.delta,false,0,false,null,true,Array(3).fill([0,0]),rush(1))
  const {state}=game
  const idle={x:0,z:0,aim:{x:0,z:0}}
  for(const a of state.foes)a.hp=0
  for(let i=0;i<60&&!state.arrivals.length;i++)game.step(.1,idle)
  assert.equal(state.foes.length,3)
  for(let i=0;i<20&&state.foes.length===3;i++)game.step(.1,idle)
  assert.ok(state.foes.slice(3).every(a=>a.from))
  const box=state.pickups[0],old={x:box.x,z:box.z}
  box.taken=true
  state.seen=()=>true
  for(let i=0;i<100;i++){state.player.hp=100;game.step(.1,idle)}
  assert.equal(box.taken,true)
  state.seen=p=>p.z<10
  state.player.hp=100;game.step(.1,idle)
  assert.equal(box.taken,false)
  assert.ok(box.z>=10&&(box.x!==old.x||box.z!==old.z))
})

test('alley backup follows across the big lot and gunmen keep apart',()=>{
  // Keep the random vehicle ambush from adding new gunmen to this spacing test.
  const solids=alley(new T.Group(),0,'alley').reset()
  const game=encounter(solids,pistols.delta,false,0,false,null,true,Array(4).fill([0,0]),{...rush(0),waves:[],luck:()=>1})
  const {state}=game
  Object.assign(state.player,{x:-1,z:18})
  for(const [i,a] of state.foes.entries())Object.assign(a,{x:-6+i*4,z:-7,cool:99})
  const aim={x:-1,z:19}
  game.step(.05,{x:0,z:0,aim,backup:true})
  for(let i=0;i<120;i++){state.player.hp=100;game.step(.05,{x:0,z:0,aim})}
  const partner=state.police.partner
  assert.ok(partner&&Math.hypot(partner.x-state.player.x,partner.z-state.player.z)<4.5)
  const live=state.foes.filter(a=>a.hp&&!a.outcome)
  for(const [i,a] of live.entries())for(const b of live.slice(i+1))assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>1.5)
})

test('a parked vehicle sometimes charges, hurts without killing, wrecks and unloads',()=>{
  for(const [index] of legs.entries()){
    const solids=alley(new T.Group(),index,'alley').reset()
    for(const spec of parking[index]){
      const luck=[0,.2,.99]
      const rules={...rush(index),waves:[],cars:[spec],luck:()=>luck.shift()??.99}
      const game=encounter(solids,pistols.delta,false,0,false,null,true,[[0,-7]],rules)
      const {state}=game
      // One gunman stays up, holding fire, so the scene remains open.
      Object.assign(state.foes[0],{cool:999})
      const car=state.cars[0]
      Object.assign(state.player,{x:car.x+car.dx*6,z:car.z+car.dz*6,hp:30})
      const idle={x:0,z:0,aim:{x:0,z:0}}
      for(let i=0;i<200&&(car.mode!=='out'||car.backdoor>0);i++)game.step(.05,idle)
      assert.equal(car.mode,'out','stretch '+(index+1))
      assert.ok(state.player.hp>=1&&state.player.hp<30)
      assert.ok(state.foes.length>1&&state.foes.length<=(spec.kind===1?6:4))
      assert.equal(state.ambush,0)
      assert.equal(state.pending,0,'vehicle crews do not use up a wave')
      solids.splice(solids.indexOf(car.box),1)
    }
  }
})

test('a pass that rolls no ambush leaves the vehicle parked until the next one',()=>{
  let rolls=0
  const game=encounter([],pistols.delta,false,0,false,null,true,[[0,-7]],
    {bounds:{left:-15,right:15,back:-8.75,front:19.5},entries:[],waves:[],cars:[{x:0,z:10,heading:0,kind:0}],luck:()=>{rolls++;return .99}})
  const {state}=game
  state.foes[0].cool=999
  const idle={x:0,z:0,aim:{x:0,z:0}}
  const stand=(z,count)=>{for(let i=0;i<count;i++){Object.assign(state.player,{x:0,z,hp:100});game.step(.05,idle)}}
  stand(5,20)
  assert.equal(rolls,1)
  stand(-8,5);stand(5,5)
  assert.equal(rolls,2)
  assert.equal(state.cars[0].mode,'parked')
})


// One vehicle on an empty floor, with the officer six metres in front of it.
function ambush(rolls,extra={}){
  const luck=[0,.2,...rolls]
  const game=encounter([],pistols.delta,false,0,false,null,true,[[0,-7]],
    {bounds:{left:-20,right:20,back:-20,front:20},entries:[],waves:[],cars:[{x:0,z:0,heading:0,kind:0}],luck:()=>luck.shift()??.99,...extra})
  const {state}=game
  state.foes[0].cool=999
  Object.assign(state.player,{x:6,z:0,hp:100})
  const run=(seconds,input={})=>{for(let i=0;i<seconds*20;i++)game.step(.05,{x:0,z:0,aim:{x:0,z:0},...input})}
  return {game,state,car:state.cars[0],run}
}

test('the vehicle floors whoever it hits, and a dive gets clear of it',()=>{
  const hit=ambush([])
  hit.run(2.2)
  assert.ok(hit.state.player.hp<100&&hit.state.player.knocked>0)
  const clear=ambush([])
  clear.run(1.45)
  clear.game.step(.05,{x:0,z:1,aim:{x:0,z:0},dive:true})
  clear.run(.6)
  assert.ok(clear.state.player.hp>=90&&!clear.state.player.knocked,'clear of the vehicle, if not of the passenger')
  assert.ok(clear.state.player.z>2)
})

test('the vehicle runs over gunmen in its way',()=>{
  const {state,run}=ambush([])
  run(1.3)
  Object.assign(state.foes[0],{x:3,z:0,cool:999})
  run(.9)
  assert.equal(state.foes[0].hp,0)
})

test('three shots into a revving vehicle stop the charge',()=>{
  const {game,state,car,run}=ambush([])
  run(.1)
  assert.equal(car.mode,'rev')
  for(let i=0;i<3;i++){
    Object.assign(state.player,{cool:0})
    game.step(.05,{x:0,z:0,aim:{x:0,z:0},fire:true})
    game.step(.05,{x:0,z:0,aim:{x:0,z:0}})
    run(.2)
  }
  run(1.5)
  assert.equal(car.damage,3)
  assert.equal(state.player.hp,100)
  assert.equal(car.mode,'out')
})

test('a wreck can back up for a second run, or burn and blow up',()=>{
  const again=ambush([.1])
  again.game.state.cars[0].x=0
  const modes=new Set()
  for(let i=0;i<200;i++){again.run(.05);modes.add(again.car.mode)}
  assert.ok(modes.has('reverse'))
  assert.equal(again.car.mode,'out')
  const fire=ambush([.3])
  const events=[]
  for(let i=0;i<200;i++){fire.run(.05);events.push(...fire.state.events.map(e=>e.type))}
  assert.equal(fire.car.mode,'burnt')
  assert.ok(events.includes('blast'))
})

test('a hurt driver gives up, and cuffing them earns a lead',()=>{
  const {game,state,run}=ambush([.99,.99,0],{lead:'A lead'})
  run(5)
  const driver=state.foes.find(a=>a.driver)
  assert.equal(driver.outcome,'Surrendered')
  Object.assign(state.player,{x:driver.x+1,z:driver.z,hurt:0,knocked:0,raised:0,action:''})
  for(let i=0;i<60&&driver.outcome!=='Arrested';i++)game.step(.05,{x:0,z:0,aim:driver,cuff:true})
  assert.equal(driver.outcome,'Arrested')
  assert.equal(state.lead,true)
  assert.equal(state.police.notice,'A lead')
})

test('a van lets a second crew out of the back and the scene waits for them',()=>{
  const {state,car,run}=ambush([],{cars:[{x:0,z:0,heading:0,kind:1}]})
  for(let i=0;i<200&&car.mode!=='out';i++)run(.05)
  const first=state.foes.length
  assert.equal(state.ambush,1)
  run(2.5)
  assert.equal(state.foes.length,first+2)
  assert.equal(state.ambush,0)
})

test('the passenger hits an officer who stands still and misses one who moves',()=>{
  const still=ambush([])
  still.run(1.45)
  assert.equal(still.state.player.hp,92)
  const moving=ambush([])
  moving.run(1.1)
  moving.run(.35,{z:1})
  assert.equal(moving.state.player.hp,100)
})

test('a vehicle through a fuel drum sets it off and burns',()=>{
  const drum={x:4,z:0,w:.86,d:.86,material:'metal',fuel:true,mesh:{visible:true}}
  const solids=[drum]
  const luck=[0,.2]
  const game=encounter(solids,pistols.delta,false,0,false,null,true,[[0,-7]],
    {bounds:{left:-20,right:20,back:-20,front:20},entries:[],waves:[],cars:[{x:-2,z:0,heading:0,kind:0}],luck:()=>luck.shift()??.99})
  game.state.foes[0].cool=999
  Object.assign(game.state.player,{x:9,z:0,hp:100})
  const events=[]
  for(let i=0;i<80;i++){game.step(.05,{x:0,z:0,aim:{x:0,z:0}});events.push(...game.state.events.map(e=>e.type))}
  assert.ok(events.includes('blast'))
  assert.equal(solids.includes(drum),false)
  assert.equal(game.state.cars[0].ending,'fire')
})

test('the last stretch sends a second vehicle in behind the first',()=>{
  assert.equal(rush(4).ambushes,2)
  assert.equal(rush(0).ambushes,1)
  const {state,run}=ambush([],{ambushes:2,cars:[{x:0,z:0,heading:0,kind:0},{x:0,z:12,heading:0,kind:0}]})
  run(2.6)
  assert.ok(state.cars.every(c=>c.mode!=='parked'))
})

test('walking over a case in the alley heals a wounded officer even with a full pouch',()=>{
  const {game,state}=ambush([],{cars:[]})
  state.medical.kits=3;state.medical.bleeding=true;Object.assign(state.player,{x:15,z:0,hp:41})
  Object.assign(state.medical.supplies[0],{x:15,z:0,taken:false})
  game.step(.05,{x:0,z:0,aim:{x:0,z:0}})
  assert.equal(state.player.hp,81)
  assert.equal(state.medical.kits,3)
  assert.equal(state.medical.bleeding,false)
  assert.equal(state.medical.supplies[0].taken,true)
})

// An alley with the backup already standing beside the officer.
function squad(extra={}){
  const scene=ambush([],{cars:[],...extra})
  const {game,state}=scene
  const idle={x:0,z:0,aim:{x:0,z:0}}
  const run=(seconds,input={})=>{for(let i=0;i<Math.round(seconds*20);i++){state.foes[0].cool=999;state.player.hurt=0;game.step(.05,{...idle,...input})}}
  return {...scene,run,press:input=>game.step(.05,{...idle,...input})}
}

test('calling one officer or two starts a cooldown',()=>{
  const one=squad()
  one.press({backup:true})
  assert.equal(Math.ceil(one.state.backupWait),60)
  one.run(4)
  assert.ok(one.state.police.partner)
  assert.equal(one.state.support.length,0)
  const two=squad()
  two.press({backup2:true})
  assert.equal(Math.ceil(two.state.backupWait),90)
  two.run(4)
  assert.ok(two.state.police.partner&&two.state.support.length===1)
  two.press({backup:true})
  assert.ok(two.state.backupWait<90,'no new call while cooling down')
})

test('a downed officer can be brought back twice, then is lost',()=>{
  const {state,run,press}=squad()
  press({backup:true})
  run(4)
  const officer=state.police.partner
  for(const downs of [1,2]){
    officer.hp=0
    run(.1)
    assert.equal(officer.downs,downs)
    Object.assign(state.player,{x:officer.x+1,z:officer.z})
    run(2.2,{assist:true})
    assert.equal(officer.hp,60)
  }
  officer.hp=0
  run(.1)
  assert.equal(officer.dead,true)
})

test('a downed officer is lost if nobody reaches them in 30 seconds',()=>{
  const {state,run,press}=squad()
  press({backup:true})
  run(4)
  const officer=state.police.partner
  officer.hp=0
  Object.assign(state.player,{x:18,z:18})
  run(29)
  assert.ok(!officer.dead)
  run(1.5)
  assert.equal(officer.dead,true)
})

test('nobody stays stuck inside something that lands on them',()=>{
  const solids=[]
  const game=encounter(solids,pistols.delta,false,0,false,null,true,[[0,-7]],
    {bounds:{left:-20,right:20,back:-20,front:20},entries:[],waves:[],cars:[{x:12,z:12,heading:0,kind:0}],luck:()=>.99})
  const {state}=game
  state.foes[0].cool=999
  Object.assign(state.player,{x:0,z:0})
  solids.push({x:0,z:0,w:4,d:4,material:'metal'})
  game.step(.05,{x:0,z:0,aim:{x:0,z:0}})
  assert.equal(blocked(state.player.x,state.player.z,solids),false)
})

test('alley gunmen carry different guns that behave differently',async()=>{
  const {arms,gunFor}=await import('./arms.js')
  assert.ok([0,1,2,3].every(i=>!['Pump shotgun','Carbine','Hunting rifle'].includes(gunFor(0,i))),'first stretch is pistols only')
  assert.deepEqual(new Set([0,1,2,3,4,5,6].map(i=>gunFor(4,i))),new Set(Object.keys(arms)))
  for(const [name,gun] of Object.entries(arms)){
    const game=encounter([],pistols.delta,false,0,false,null,true,[[0,0]],{bounds:{left:-20,right:20,back:-20,front:20},entries:[],waves:[]})
    const {state}=game,foe=state.foes[0]
    Object.assign(state.player,{x:0,z:Math.min(6,gun.range-1),hp:100})
    Object.assign(foe,{arm:gun,weapon:name,capacity:gun.capacity,ammo:gun.capacity,cool:0})
    let rounds=0
    for(let i=0;i<80&&foe.ammo===gun.capacity;i++)game.step(.05,{x:0,z:0,aim:{x:0,z:0}})
    for(let i=0;i<8;i++)game.step(.05,{x:0,z:0,aim:{x:0,z:0}})
    rounds=gun.capacity-foe.ammo
    assert.equal(rounds,gun.burst??1,name)
    assert.ok(state.player.hp<100,name+' can hit')
  }
})

test('motor inn lockdown advances from parking to room doors and upstairs, with three arriving cars',async t=>{
  // The earlier alley test installs a canvas stub. Run the town in headless mode.
  const canvasStub=globalThis.document
  if(canvasStub)t.after(()=>{globalThis.document=canvasStub})
  delete globalThis.document
  const {inn,ORIGIN,waves,rushRules}=await import('./inn.js')
  const {extendTown}=await import('../town/bayou.js')
  const scene=new T.Group(),walls=[]
  extendTown(scene,walls,()=>{},new T.MeshBasicMaterial())
  for(const wall of walls){wall.x-=ORIGIN.x;wall.z-=ORIGIN.z}
  const arena=inn(scene,walls)
  const game=encounter(arena.reset(),pistols.delta,false,0,false,null,true,Array(waves[0]).fill([0,0]),rushRules())
  const s=game.state
  arena.setup(s)
  const advance=n=>{
    for(let i=0;i<n;i++){
      s.player.hp=100
      tick(game)
      arena.step(s,.05,true)
    }
  }
  assert.equal(s.foes.length,4)
  for(const wave of [2,3]){
    for(const foe of s.foes)foe.hp=0
    advance(50)
    assert.equal(s.wave,wave)
    assert.equal(s.foes.filter(f=>wave===3?f.perch:f.hold).length,waves[wave-1])
    advance(110)
  }
  assert.equal(s.cars.filter(c=>c.called&&c.mode!=='parked').length,3)
  assert.equal(s.pending,0)
})
