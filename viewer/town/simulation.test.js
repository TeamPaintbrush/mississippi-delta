import test from 'node:test'
import assert from 'node:assert/strict'
import {advance,blocked,nearestPlace,surfaceAt,advanceVehicle} from './simulation.js'

test('diagonals use the same movement speed as cardinal directions',()=>{
  for(const run of [false,true]){
    const a={x:0,z:0},b={x:0,z:0}
    advance(a,{x:1,z:0,run},.5,[])
    advance(b,{x:1,z:1,run},.5,[])
    assert.ok(Math.abs(Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z))<1e-9)
    assert.ok(Math.abs(a.x-(run?1.5:.66))<1e-9)
  }
})
test('running cannot tunnel through a thin wall after a long frame',()=>{
  const p={x:0,z:0}
  advance(p,{x:1,z:0,run:true},1,[{x:1,z:0,w:.1,d:4}])
  assert.ok(p.x<.64)
})
test('movement slides along a wall instead of freezing both axes',()=>{
  const p={x:0,z:0}
  for(let i=0;i<60;i++)advance(p,{x:1,z:1,run:true},1/60,[{x:1,z:0,w:.1,d:6}])
  assert.ok(p.x<.64&&p.z>2)
})
test('outer town boundary contains the player',()=>{
  const p={x:264,z:209}
  advance(p,{x:1,z:1,run:true},3,[])
  assert.ok(p.x<=264.68&&p.z<=209.68)
  assert.ok(blocked(0,-201,[]))
})
test('surface audio follows the physical road and pavement layout',()=>{
  assert.equal(surfaceAt(0,0),'road')
  assert.equal(surfaceAt(0,-7.7),'pavement')
  assert.equal(surfaceAt(0,14),'ground')
})
test('place prompts select the closest doorway and disappear out of range',()=>{
  const a={x:0,z:0,title:'A'},b={x:1,z:0,title:'B'}
  assert.equal(nearestPlace({x:.8,z:0},[a,b]),b)
  assert.equal(nearestPlace({x:12,z:0},[a,b]),null)
})
test('a passing vehicle brakes before a stationary player in its lane',()=>{
  const car={x:-10,z:0,direction:1,speed:4.2}
  const p={x:0,z:0}
  for(let i=0;i<600;i++)advanceVehicle(car,p,1/60)
  assert.ok(car.x<-2&&car.speed===0)
  for(let i=0;i<180;i++)advanceVehicle(car,{x:0,z:7},1/60)
  assert.ok(car.speed>3&&car.x>0)
})
test('camera-relative direction sets the character heading consistently',()=>{
  const p={x:0,z:0}
  advance(p,{x:0,z:1,run:false},.1,[])
  assert.equal(p.heading,0)
  advance(p,{x:1,z:0,run:false},.1,[])
  assert.equal(p.heading,Math.PI/2)
})

import {assignment,delivery,outcomes} from './delivery.js'
import {cast} from '../people/cast.js'
test('30 roles have distinct links and three shift entries',()=>{
  assert.equal(new Set(cast.map(c=>c.id)).size,30)
  for(const c of cast)assert.equal(c.routine.length,3)
})
test('free exploration and out-of-order visits cannot progress a case',()=>{
  assert.equal(assignment(false).advance(false,0),false)
  const job=assignment(true)
  assert.equal(job.advance(true,0),false)
  assert.equal(job.advance(false,2),false)
  assert.equal(job.step,0)
})
test('all three endings finish only at reception and cannot be changed',()=>{
  outcomes.forEach((ending,choice)=>{
    const job=assignment(true)
    for(const beat of delivery.slice(0,-1))assert.ok(job.advance(false,beat.place))
    assert.equal(job.advance(true,5),false)
    assert.ok(job.advance(true,5,choice))
    assert.equal(job.result,ending)
    assert.equal(job.current,null)
    assert.equal(job.advance(true,5,0),false)
  })
})

import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {socialClips} from '../people/social.js'
test('both rigs support every shift gesture without changing their original clips',async()=>{
  for(const file of ['officer','investigator']){
    const data=await readFile(new URL('../public/'+file+'.glb',import.meta.url))
    const {animations,scene}=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')
    const idle=animations.find(clip=>clip.name==='Idle')
    const original=idle.tracks.find(track=>track.name==='Pelvis.position')
    const height=original.values[1]
    const all=socialClips(animations)
    assert.equal(all.length,animations.length+19)
    for(const name of new Set(['Comply','Eat','Startle','Phone','Duck','Wounded','Cuffed','Cuffed walk','Enter car','Exit car','Escort','Limp','Loot','Search','Cuff','Book',...cast.flatMap(c=>c.routine)])){
      const clip=all.find(c=>c.name===name)
      assert.ok(clip.validate(),name)
    }
    const mixer=new AnimationMixer(scene)
    for(const name of ['Cuffed','Cuffed walk']){
      const clip=all.find(c=>c.name===name)
      mixer.stopAllAction()
      mixer.clipAction(clip).play()
      for(let i=0;i<16;i++){
        mixer.setTime(clip.duration*i/16)
        const [left,right]=['L','R'].map(side=>scene.getObjectByName('Hand'+side).getWorldPosition(new Vector3()))
        assert.ok(left.distanceTo(right)<.14&&left.z<-.12&&right.z<-.12,file+' '+name)
      }
    }
    assert.equal(original.values[1],height)
    const sitting=all.find(c=>c.name==='Sit').tracks.find(track=>track.name==='Pelvis.position')
    assert.ok(Math.abs(sitting.values[1]-height+.42)<.001)
  }
})

import {optimizeActor} from './batch.js'
import {AnimationMixer,Vector3} from 'three'
test('street meshes retain both skeletons, vertex colors and valid animated bounds',async()=>{
  for(const file of ['officer','investigator']){
    const data=await readFile(new URL('../public/'+file+'.glb',import.meta.url))
    const {scene,animations}=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')
    let original=0
    scene.traverse(n=>{if(n.isSkinnedMesh)original+=n.geometry.index.count})
    optimizeActor(scene,true)
    const parts=[]
    scene.traverse(n=>{if(n.isSkinnedMesh)parts.push(n)})
    assert.equal(parts.length,1)
    const mesh=parts[0],g=mesh.geometry
    assert.ok(g.index.count>0&&g.index.count<original)
    assert.equal(g.attributes.position.count,g.attributes.color.count)
    assert.ok(g.attributes.skinIndex.array.every(i=>i<mesh.skeleton.bones.length))
    const mixer=new AnimationMixer(scene)
    for(const name of ['Idle','Walk','Run']){
      mixer.stopAllAction()
      mixer.clipAction(animations.find(a=>a.name===name)).play()
      mixer.update(.24)
      scene.updateMatrixWorld(true)
      mesh.computeBoundingBox()
      const {min,max}=mesh.boundingBox
      assert.ok(min.y<.25&&max.y>1.45&&max.y<2.2,name)
    }
  }
})

import {conversation,closestSpeaker} from './dialogue.js'

test('conversations select the closest person in range and reflect the case and weather',()=>{
  const player={x:0,z:0},a={x:2,z:0},b={x:-1,z:0}
  assert.equal(closestSpeaker(player,[a,b]),b)
  assert.equal(closestSpeaker(player,[{x:2,z:2}]),null)
  const replies=cast.map(c=>conversation(c.index,.1,.2,0).reply)
  assert.ok(replies.every(Boolean))
  assert.equal(new Set(replies).size,cast.length)
  assert.match(conversation(4,1,1,2).weather,/rain/)
  assert.match(conversation(4,1,0,3).lead,/Moss Motor/)
})

test('westbound traffic yields and resumes at its own cruising speed',()=>{
  const wagon={x:2,z:-1.9,speed:5.1,cruise:5.1,direction:-1}
  assert.equal(advanceVehicle(wagon,{x:0,z:-1.9},.6),true)
  assert.equal(wagon.speed,0)
  advanceVehicle(wagon,{x:0,z:1.6},3)
  assert.equal(wagon.speed,5.1)
  assert.ok(wagon.x<0)
})

test('sliding beside a wall measures strides along the unblocked axis',()=>{
  const p={x:0,z:0}
  const distance=advance(p,{x:1,z:1},.5,[{x:.83,z:0,w:1,d:4}])
  assert.equal(distance,p.z)
  assert.equal(p.heading,0)
  assert.ok(distance>0&&distance<.66)
})

import {evening,diners,visitAt,visitClock,porchCase,porchStory} from './evening.js'

test('evening schedules change bookings and stagger seated meals',()=>{
  assert.equal(evening(0).clock,'17:30')
  assert.equal(evening(1).clock,'23:30')
  const guests=[0,.5,1].flatMap(n=>diners(n,0))
  assert.equal(new Set(guests.map(g=>g.id)).size,9)
  assert.ok(guests.every(g=>cast[g.id]))
  assert.deepEqual(diners(.5,0).map(g=>g.activity),['Eat','Eat','Sit'])
  assert.equal(diners(.5,10)[0].activity,'Sit')
})

test('courier parks, leaves the car, visits each shop and yields to a pedestrian',()=>{
  for(const [offset,building,x] of [[0,2,3],[56,1,-14]]){
    assert.equal(visitAt(offset+18).x,x)
    assert.equal(visitAt(offset+18).heading,Math.PI)
    assert.equal(visitAt(offset+30).building,building)
    assert.equal(visitAt(offset+37).heading,0)
    for(let t=0;t<56;t+=.05){
      const v=visitAt(offset+t)
      assert.equal([v.occupied,v.inside,v.walking].filter(Boolean).length,1)
      if(!v.occupied)assert.equal(v.x,x)
    }
  }
  assert.equal(visitClock(14,.05,{x:5,z:-4}),14)
  assert.equal(visitClock(14,.05,{x:5,z:-7}),14.05)
})

test('the porch encounter respects visit order and locks each outcome',()=>{
  for(const alternate of [false,true]){
    const event=porchCase()
    assert.equal(event.advance(6),false)
    assert.equal(event.advance(7,true),false)
    for(const index of [7,6,1,7])assert.equal(event.advance(index),true)
    assert.equal(event.advance(0,alternate),true)
    assert.ok(event.result.includes(alternate?'Routine':'flagged'))
    assert.equal(event.advance(7),false)
  }
})

import {members,crews,suspects} from '../people/crews.js'
import {equipment} from '../people/equipment.js'
import {callout,drive,exitPoint,clearLane,advanceTraffic} from './patrol.js'

test('crew identities, roles, gear and attributes stay distinct',()=>{
  assert.equal(new Set([...cast,...members].map(c=>c.id)).size,46)
  for(const crew of crews){
    const group=members.filter(m=>m.crew===crew.name)
    assert.equal(group.filter(c=>c.rank==='Boss').length,1)
    assert.equal(new Set(group.map(c=>c.gun)).size,4)
    assert.ok(group.every(c=>c.colors===crew.colors))
  }
  const types=new Set()
  for(const c of [...members,...suspects]){
    for(const stat of [c.awareness,c.speed,c.influence])assert.ok(stat>=1&&stat<=10)
    types.add(c.gun)
    assert.ok(equipment(c.gun).children.length>4)
  }
  assert.equal(types.size,6)
})

test('steer through a U-turn, straighten west and brake beyond the original block',()=>{
  const car={x:-30,z:4.3,w:4.99,d:2,speed:0}
  const tick=(steer,brake=false)=>drive(car,{throttle:1,steer,brake},.05,[car],[])
  for(let i=0;i<60&&Math.abs(car.angle??0)<3.09;i++)tick(-1)
  assert.ok(Math.abs(car.z+2.9)<.05&&car.speed>0)
  for(let i=0;i<36;i++)tick(0)
  assert.ok(car.x<-41&&Math.abs(car.angle)===Math.PI)
  for(let i=0;i<8;i++)tick(0,true)
  assert.equal(car.speed,0)
})

test('reverse curves the opposite way and stopped steering cannot pivot',()=>{
  const car={x:0,z:0,w:5,d:2,speed:0}
  drive(car,{throttle:0,steer:1},1,[],[])
  assert.equal(car.angle??0,0)
  drive(car,{throttle:-1,steer:1},1,[],[])
  assert.ok(car.angle<0&&car.x<0&&car.z>0)
})

test('a quarter turn rotates the bumper, foot collision and usable doors',()=>{
  const car={x:0,z:0,w:5,d:2,angle:Math.PI/2}
  const wall={x:1.6,z:0,w:.5,d:4}
  assert.ok(clearLane(car,0,0,[wall],[]))
  assert.ok(!clearLane(car,0,0,[wall],[],0))
  assert.ok(!clearLane(car,0,0,[],[{x:0,z:3}]))
  assert.ok(blocked(0,2,[car])&&!blocked(2,0,[car]))
  assert.ok(exitPoint(car,[car,wall],[]).x<0)
})

test('both chassis lengths can turn either way at different frame rates',()=>{
  for(const w of [4.99,5.55])for(const steer of [-1,1])for(const fps of [20,30,60,120]){
    const car={x:0,z:0,w,d:2,speed:0,angle:0}
    for(let i=0;i<fps*4&&Math.abs(car.angle)<3.09;i++)
      drive(car,{throttle:1,steer},1/fps,[],[])
    drive(car,{throttle:1,steer:0},.5,[],[])
    assert.equal(Math.abs(car.angle),Math.PI)
    assert.ok(car.z*steer>7&&car.x<0)
  }
})

test('lightning fades after the return stroke and respects reduced motion',async()=>{
  const {stormFlash}=await import('./weather.js')
  assert.ok(stormFlash(0)>stormFlash(.1))
  assert.ok(stormFlash(.19)>stormFlash(.18))
  assert.ok(stormFlash(.45)>stormFlash(.7))
  assert.equal(stormFlash(1.2),0)
  assert.equal(stormFlash(.19,true),0)
})

test('road lighting follows turns, rain, braking and reduced motion',async()=>{
  const {Group,Vector3}=await import('three')
  const {roadLight}=await import('../fleet/road-light.js')
  const car=new Group(),update=roadLight(car,true)
  const group=car.children[0]
  const [head,tail,red,,,blue]=group.children
  update(0,1,0,true,false,false)
  const dry=head.material.opacity
  assert.ok(red.material.opacity>blue.material.opacity)
  update(.25,1,1,true,false,true)
  assert.ok(head.material.opacity>dry&&blue.material.opacity>red.material.opacity)
  assert.ok(tail.material.opacity>.5)
  car.rotation.y=-Math.PI/2
  assert.ok(head.getWorldPosition(new Vector3()).z>8)
  update(.25,1,1,true,true,false)
  assert.equal(red.material.opacity,blue.material.opacity)
  update(0,0,0,false,false,false)
  assert.equal(group.visible,false)
  assert.ok(group.children.every(m=>m.material.opacity===0))
})

test('front wheels steer independently of wheel roll and brake lamps release',async()=>{
  const {vehicle,fleet}=await import('../fleet/vehicles.js')
  const model=vehicle(fleet.find(([name])=>name==='Unmarked sedan'))
  const wheels=model.root.children.filter(o=>o.position.x!==0)
  const lamps=new Set()
  model.root.traverse(o=>{
    if(o.material?.emissive?.getHex())lamps.add(o.material)
  })
  const frame=controls=>model.update(0,4,.1,0,false,false,controls)
  frame({steer:1,brake:true})
  assert.equal(wheels.length,4)
  for(const wheel of wheels){
    assert.ok(wheel.rotation.z<0)
    assert.ok(wheel.position.x>0?wheel.rotation.y<0:wheel.rotation.y===0)
  }
  const bright=[...lamps].filter(m=>m.emissiveIntensity>3)
  assert.equal(bright.length,1)
  frame({steer:-1,brake:false})
  assert.ok(bright[0].emissiveIntensity<1)
  assert.ok(wheels.filter(o=>o.position.x>0).every(o=>o.rotation.y>0))
})

test('fuel distance excludes getting in, idling and travel rejected by a wall',()=>{
  const car={x:0,z:0,w:5,d:2,speed:0}
  const controls={throttle:1,steer:0},wall={x:5,z:0,w:1,d:4}
  assert.equal(drive(car,{...controls,throttle:0},1,[],[]),0)
  const distance=drive(car,controls,2,[wall],[])
  assert.ok(distance>1.8&&distance<=2)
  assert.equal(distance,car.x)
  const reverse=drive(car,{...controls,throttle:-1},.4,[],[])
  assert.ok(Math.abs(reverse-(distance-car.x))<1e-9)
})

test('traffic cannot roll through a crosswise cruiser or wrap onto it',()=>{
  const cruiser={x:0,z:0,w:5,d:2,angle:Math.PI/2}
  const traffic={x:-3.4,z:1.65,direction:1,speed:5}
  const walker={x:0,z:12}
  advanceTraffic(traffic,walker,cruiser,.05)
  assert.equal(traffic.x,-3.4)
  assert.equal(traffic.speed,0)
  traffic.x=68
  cruiser.x=-68
  advanceTraffic(traffic,walker,cruiser,.05)
  assert.equal(traffic.x,68)
  cruiser.z=10
  advanceTraffic(traffic,walker,cruiser,.05)
  assert.equal(traffic.x,-68)
})

test('auto alignment leaves room to back away beside a tight corner',()=>{
  const car={x:0,z:0,w:5,d:2,angle:.05,speed:0}
  const post={x:-2,z:1.01,w:.1,d:.1}
  assert.ok(clearLane(car,0,0,[post],[]))
  assert.ok(!clearLane(car,0,0,[post],[],0))
  drive(car,{throttle:-1,steer:0},.1,[post],[])
  assert.ok(car.x<0)
})

test('a blocked district turn rejects both translation and rotation',()=>{
  const sim=roads(precinct()())
  const car=sim.state.car
  Object.assign(car,{x:0,z:4.78,speed:5,angle:0})
  sim.tick(.05,{steer:1,throttle:1})
  assert.equal(car.angle,0)
  assert.equal(car.z,4.78)
  assert.ok(car.speed<0)
})

test('driver stops behind parked vehicles and exits on a clear side',()=>{
  const car={x:-30,z:4.3,speed:0,w:4.7,d:2}
  const obstacles=[car,{x:-21,z:4.3,w:4.7,d:2}]
  for(let i=0;i<100;i++)drive(car,{throttle:1,steer:0},.05,obstacles,[])
  assert.ok(car.x<-25.69&&car.speed===0)
  assert.ok(exitPoint(car,obstacles,[{x:car.x,z:5.9}]).z<car.z)
})

test('reports require evidence and a statement, arrest requires confirmation',()=>{
  for(const action of ['release','arrest']){
    const call=callout()
    assert.ok(call.start(members[1]))
    assert.ok(!call.start(members[2]))
    assert.ok(!call.act('arrest'))
    assert.ok(call.act('collect')&&call.act('question'))
    assert.ok(!call.act('arrest'))
    if(action==='arrest')assert.ok(call.act('detain'))
    assert.ok(call.act(action))
    assert.ok(call.report().includes(members[1].name))
    assert.ok(call.act('file'))
    assert.equal(call.stage,0)
  }
})

import {response} from './reactions.js'
import {fleet,crewCars} from '../fleet/vehicles.js'

test('the motor pool offers eight units and one distinct ride per crew',()=>{
  assert.equal(fleet.length,8)
  assert.deepEqual(fleet.slice(6).map(v=>v[1]),['fastback','rescue'])
  assert.equal(new Set(fleet.filter(v=>v[5]).map(v=>v[5])).size,7)
  assert.equal(new Set(crewCars.map(v=>v[1])).size,4)
  crews.forEach((crew,i)=>assert.ok(crewCars[i][0].startsWith(crew.name)))
})
test('warning spreads to the crew, a driver waits at the car and detention clears space',()=>{
  for(let i=0;i<4;i++){
    const react=response(members.slice(i*4,i*4+4))
    const player={x:35,z:-6.5}
    let actors=react(.05,player,1,0)
    assert.equal(actors.filter(a=>a.state==='warning crew').length,1)
    assert.equal(actors.filter(a=>a.state==='unaware').length,3)
    for(let t=0;t<160;t++)actors=react(.05,player,1,0)
    assert.equal(actors[3].state,'waiting at vehicle')
    assert.equal(actors[2].state,'watching')
    assert.equal(react(.05,player,2,0)[1].state,'answering')
    actors=react(.05,player,4,0)
    assert.equal(actors[1].activity,'Comply')
    assert.equal(actors.filter(a=>a.state==='standing clear').length,3)
  }
})
test('siren increases detection range, an uncontacted crew relaxes after withdrawal',()=>{
  const react=response(members.slice(0,4)),player={x:14,z:-7}
  assert.ok(react(.1,player,1,0).every(a=>a.state==='unaware'))
  assert.ok(react(.1,player,1,2).some(a=>a.state==='warning crew'))
  assert.ok(react(6,player,1,0).every(a=>a.state==='unaware'))
})

import {streetReaction} from './street-reaction.js'
test('individuals notice sirens at different times, make room and remember the incident briefly',()=>{
  const fast=streetReaction(0),slow=streetReaction(3)
  const resident={x:0,z:-7,kind:'shop'}
  function frame(react,signal,x=0){
    return react(.05,resident,{x,z:2},signal,false,false,[],false)
  }
  for(let i=0;i<3;i++){frame(fast,2);frame(slow,2)}
  assert.equal(frame(fast,2).reason,'Siren')
  assert.equal(frame(slow,2).reason,'')
  for(let i=0;i<20;i++)frame(slow,2)
  assert.ok(frame(slow,2).offset<-.8)
  for(let i=0;i<80;i++)frame(slow,0)
  const quiet=frame(slow,0)
  assert.equal(quiet.memory,'Siren')
  assert.equal(quiet.offset,0)
  assert.equal(quiet.activity,undefined)
  for(let i=0;i<400;i++)frame(slow,2,32)
  assert.equal(frame(slow,0).memory,'')
})
test('approaching cars, running players and local incidents produce distinct responses',()=>{
  function sample(x,car,sprinting,incident){
    const react=streetReaction(0)
    return react(.2,{kind:'shop',x,z:-7},{x,z:-6},0,false,incident,car?[car]:[],sprinting)
  }
  const car={x:-4,z:-3.8,direction:1,speed:5}
  assert.equal(sample(0,car).reason,'Traffic')
  assert.equal(sample(0,{...car,direction:-1}).reason,'')
  assert.equal(sample(0,null,true).reason,'Rushed past')
  assert.equal(sample(31,null,false,true).reason,'Police activity')
  assert.equal(sample(-25,null,false,true).reason,'')
})

import {shift} from './shift.js'
test('each officer resumes three leads independently, including an indoor decision',()=>{
  const db=new Map()
  const storage=()=>({getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)})
  const load=()=>shift('deputy',true,storage)
  let session=load()
  for(const place of [0,1,2,3,0])assert.ok(session.advance(false,place,undefined,['Arrested','Surrendered','Escaped']))
  assert.ok(session.visit(7,false))
  assert.ok(session.visit(6,false))
  assert.ok(session.accept())
  const person=session.call.person
  assert.ok(session.respond('collect'))
  assert.ok(session.track('porch'))
  session=load()
  assert.equal(session.tracked,'porch')
  assert.equal(session.job.current.inside,true)
  assert.equal(session.porch.current.place,1)
  assert.equal(session.call.person,person)
  assert.equal(session.call.stage,2)
  assert.equal(shift('investigator',false,storage).job.step,0)
  assert.ok(session.advance(true,5,2))
  assert.ok(session.respond('question'))
  assert.ok(session.respond('release'))
  session=load()
  assert.equal(session.call.stage,5)
  assert.ok(session.respond('file'))
  assert.equal(session.respond('file'),false)
  for(const place of [1,7,0])assert.ok(session.visit(place,true))
  session=load()
  assert.equal(session.job.result,outcomes[2])
  assert.match(session.porch.result,/Routine/)
  assert.equal(session.reports.length,1)
  assert.equal(session.call.stage,0)
  assert.ok(session.replay('delivery'))
  assert.equal(load().job.step,0)
  assert.equal(load().porch.step,5)
})
test('invalid or unavailable shift storage leaves a playable session',()=>{
  const closed=shift('deputy',true,()=>{throw Error()})
  assert.ok(closed.advance(false,0))
  assert.match(closed.warning,/session only/)
  const bad=shift('deputy',false,()=>({getItem:()=>JSON.stringify({tracked:'alarm',step:999,choices:[true],actions:['file']})}))
  assert.equal(bad.tracked,'porch')
  assert.equal(bad.job.step+bad.porch.step+bad.call.stage,0)
})
test('curb incident stays hidden until observed, then clears once across reloads',()=>{
  let data
  const load=()=>shift('deputy',true,()=>({getItem:()=>data,setItem:(_,v)=>{data=v}}))
  for(const method of ['help','assist']){
    data=undefined
    assert.equal(load().track('spill'),false)
    assert.equal(load().resolveSpill(method),false)
    assert.ok(load().discoverSpill())
    assert.equal(load().tracked,'delivery')
    assert.ok(load().secureSpill())
    assert.equal(load().tracked,'spill')
    assert.ok(load().resolveSpill(method))
    assert.ok(load().spillResult)
    assert.equal(load().discoverSpill(),false)
    assert.equal(load().resolveSpill(method),false)
  }
})
test('a filed alarm restores the last tracked investigation after reload',()=>{
  let data
  const load=()=>shift('deputy',true,()=>({getItem:()=>data,setItem:(_,v)=>{data=v}}))
  assert.ok(load().track('porch'))
  assert.ok(load().accept())
  for(const action of ['collect','question','detain','arrest','file'])assert.ok(load().respond(action))
  assert.equal(load().tracked,'porch')
  assert.equal(load().reports.length,1)
})

import {witness,updateRescue} from '../combat/rescue.js'
import {activities} from './activities.js'
test('Eli needs aid after incoming fire and waits for the escort',()=>{
  const eli=witness(),state={player:{hp:90,x:0,z:0},events:[{type:'shot',a:{x:-5,z:-5},end:{x:-5,z:0}}]}
  updateRescue(eli,state,.05,false)
  assert.ok(eli.injured)
  state.events=[]
  state.result='Street secured'
  updateRescue(eli,state,1,true)
  assert.equal(state.result,'')
  assert.equal(eli.aid,0)
  state.player.x=-5
  updateRescue(eli,state,1.3,true)
  assert.ok(eli.treated)
  for(let i=0;i<120;i++){state.player.x=eli.x;updateRescue(eli,state,.05,false)}
  assert.equal(state.result,'Street secured')
  const critical=witness()
  critical.injured=true
  updateRescue(critical,state,36,false)
  assert.match(state.result,/Retry/)
})
test('new case steps survive reloads and reject duplicate or out-of-order work',()=>{
  let db
  const load=()=>shift('deputy',true,()=>({getItem:()=>db,setItem:(_,v)=>{db=v}}))
  assert.equal(load().discover('tow'),false)
  assert.equal(load().discover('lane'),false)
  for(const place of [0,1,2,3])assert.ok(load().advance(false,place,0,['Escaped','Arrested','Surrendered']))
  for(const [id,{steps,kind}] of Object.entries(activities)){
    if(id!=='tow')assert.ok(load().discover(id))
    if(kind==='call')assert.equal(load().accept(),false)
    for(const [point,,,,,fight] of steps){
      assert.equal(load().progress(id,'wrong',0),false)
      if(fight)assert.equal(load().progress(id,point,0),false)
      assert.ok(load().progress(id,point,0,fight?['Arrested','Surrendered']:undefined))
    }
    assert.equal(load().available(id),false)
    assert.equal(load().discover(id),false)
    assert.equal(load().records[id].length,steps.length)
  }
})

test('rescue details and both guard outcomes stay attached to their own cases',()=>{
  const db=new Map()
  const load=()=>shift('investigator',true,()=>({getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}))
  for(const place of [0,1,2])assert.ok(load().advance(false,place))
  const aid={aid:true,backup:true,secured:1}
  assert.ok(load().advance(false,3,0,['Arrested','Surrendered','Escaped'],aid))
  for(const point of ['garage','diner','yard'])assert.ok(load().progress('tow',point,0))
  const guards={aid:false,backup:false,secured:2}
  assert.ok(load().progress('tow','bay',0,['Arrested','Arrested'],guards))
  assert.deepEqual(load().details,aid)
  assert.deepEqual(load().records.tow[3].details,guards)
  assert.equal(load().progress('tow','bay',0,['Escaped','Escaped'],guards),false)
  assert.equal(load().accept(),true)
  assert.equal(load().discover('vehicle'),false)
})

test('personal custody survives every checkpoint without duplicating seizures or pay',()=>{
  const db=new Map(),storage=()=>({getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)})
  const load=()=>shift('deputy',false,storage)
  assert.ok(load().accept())
  for(const step of ['collect','question','detain','cuff','seal','load','unload','book','hold','transfer']){
    assert.equal(load().respond('file'),false)
    assert.ok(load().respond(step),step)
    assert.equal(load().respond(step),false)
  }
  assert.equal(load().call.stage,5)
  assert.equal(load().bags.evidence,2)
  assert.ok(load().respond('file'))
  assert.equal(load().respond('file'),false)
  assert.equal(load().bags.cash,65)
  assert.equal(load().bags.gear,2)
  assert.match(load().reports[0],/sealed clean.*Booked.*Holding.*County transfer/)
  assert.equal(shift('investigator',false,storage).bags.evidence,0)
  assert.ok(load().spend('restock'))
  assert.equal(load().spend('restock'),false)
  assert.equal(load().bags.cash,55)
})

test('corruption triggers review, then clean work restores report pay',()=>{
  let data
  const load=()=>shift('investigator',false,()=>({getItem:()=>data,setItem:(_,v)=>{data=v}}))
  function process(search){
    assert.ok(load().accept())
    for(const key of ['collect','question','detain','cuff',search,'load','unload','book','hold','discharge'])assert.ok(load().respond(key))
  }
  process('divert')
  assert.equal(load().bags.product,1)
  assert.equal(load().bags.cash,100)
  assert.ok(load().spend('sell'))
  assert.equal(load().bags.suspicion,60)
  assert.ok(load().respond('file'))
  assert.match(load().reports[0],/tampered.*Released by court/)
  assert.equal(load().bags.cash,190)
  process('seal')
  assert.ok(load().respond('file'))
  assert.equal(load().bags.suspicion,50)
  assert.equal(load().bags.cash,215)
  assert.equal(load().spend('sell'),false)
})

test('a depleted shift can always request reserve fuel and one evidence seal',()=>{
  let data=JSON.stringify({bags:{fuel:1,gear:0,cash:0,suspicion:-99,product:'3'}})
  const load=()=>shift('deputy',false,()=>({getItem:()=>data,setItem:(_,v)=>{data=v}}))
  assert.equal(load().bags.suspicion,0)
  assert.equal(load().bags.product,0)
  assert.equal(load().spend('refuel'),false)
  for(const key of ['drive','reserve','supply']){
    assert.ok(load().spend(key))
    assert.equal(load().spend(key),false)
  }
  assert.equal(load().bags.fuel,15)
  assert.equal(load().bags.gear,1)
})

import {daylight,district,schedule,trafficSpeed,westLot} from './living.js'

test('daily roster covers midnight through closing with no double bookings',()=>{
  const periods=new Set()
  for(let m=0;m<1440;m++){
    const {period,night}=daylight(m)
    periods.add(period)
    assert.ok(night>=0&&night<=1)
    const active=schedule(period).filter(id=>id!==null)
    assert.equal(new Set(active).size,active.length)
    assert.ok(active.every(id=>cast[id]))
    assert.deepEqual(diners(night,0,period).map(p=>p.id),schedule(period).slice(10))
  }
  assert.equal(periods.size,8)
  assert.equal(daylight(1440).clock,'00:00')
  assert.equal(daylight(720).night,0)
  assert.equal(daylight(0).night,1)
})

test('district clock, witness and incident persist separately for each officer',()=>{
  const db=new Map()
  const load=(id='deputy')=>district(id,()=>({getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}))
  const d=load()
  d.setTime(1439)
  assert.equal(d.tick(1,true).clock,'00:01')
  const rain=d.rain
  d.tick(24,false)
  assert.equal(d.minutes,1)
  assert.notEqual(d.rain,rain)
  assert.equal(load().record(30).memory,'West lot')
  d.remember(22,'Siren')
  assert.equal(d.speak(22).visits,0)
  assert.deepEqual(load().record(22),{visits:1,memory:'Siren'})
  assert.equal(load('investigator').record(22).visits,0)
  d.tick(60,true)
  d.save()
  assert.equal(load().incident.phase,'cleared')
  assert.equal(load().record(30).memory,'West lot')
})

test('an emergency progresses without the player and affects traffic',()=>{
  assert.deepEqual([0,20,27,33,40,57,62].map(t=>westLot(t).phase),
    ['quiet','break-in','calling','responding','interview','departing','cleared'])
  assert.equal(westLot(33).travel,.5)
  assert.equal(westLot(42).officer,1)
  assert.equal(westLot(61).travel,0)
  assert.ok(trafficSpeed(4,2,1,true)<trafficSpeed(4,2,1,false))
  assert.ok(trafficSpeed(4,2,1,false)<trafficSpeed(4,2,0,false))
})

test('approach interrupts the theft and changes the saved witness statement',()=>{
  let raw
  const load=()=>district('deputy',()=>({getItem:()=>raw,setItem:(_,s)=>{raw=s}}))
  const d=load()
  d.tick(19,true)
  d.observe({x:-39,z:8},false)
  assert.equal(d.interview(),false)
  d.tick(6,true)
  assert.ok(d.incident.interrupted)
  assert.equal(d.incident.flee,1)
  assert.ok(d.interview())
  assert.ok(load().statement)
  assert.match(load().account,/empty-handed/)
  assert.equal(load().interview(),false)
})

test('embedded scenes share weather and time without consuming Main Street incidents',()=>{
  const parent=district('deputy',()=>({getItem:()=>null,setItem:()=>{}}))
  parent.tick(17)
  const frame=district('deputy',()=>({getItem:()=>JSON.stringify(parent.atmosphere)}))
  frame.advanceSky(40)
  parent.advanceSky(40)
  assert.equal(frame.minutes,parent.minutes)
  assert.equal(frame.rain,parent.rain)
  assert.equal(parent.incident.phase,'quiet')
  parent.configure(false,.88)
  const minute=parent.minutes
  parent.advanceSky(70)
  assert.equal(parent.rain,.88)
  assert.equal(parent.minutes,minute)
})

import {staffedRoom} from './staff.js'
test('six counters change staff at night and restore their day workers without duplicates',()=>{
  const staff=[4,13,12,9,8,11].map(id=>[id,0,0,'Work'])
  const models=[]
  const shifts=staffedRoom({staff},source=>{
    const c=typeof source==='number'?cast[source]:source
    const model={visible:true}
    models.push(model)
    return {model,c,update(){}}
  },{x:4,z:4})
  for(const period of [5,6,7,0,1]){
    const workers=shifts.map(update=>update(.1,period,30))
    assert.equal(models.filter(m=>m.visible).length,6)
    assert.equal(new Set(workers.map(p=>p.id)).size,6)
    assert.ok(workers.every(p=>(p.id>=33)===(period===0||period>=6)))
    for(const worker of workers)assert.ok(conversation(worker.id,0,0,0).reply)
  }
  assert.equal(models.length,12)
})

import {routes,legs,restorePursuit,pursuitStep,towCondition,dispositions,total,chaseTotals} from './pursuit.js'

function rescuedShift(route){
  let data
  const load=()=>shift('deputy',true,()=>({getItem:()=>data,setItem:(_,v)=>{data=v}}))
  for(const place of [0,1,2,3])assert.ok(load().advance(false,place,0,['Arrested','Detained','Escaped'],null,route))
  return load
}
const legReport=(i,value='Surrendered')=>Array(total(legs[i])).fill(value)
const handoff={backup:true,secured:0,aid:false}
for(const route of routes){
  test(route+' validates gates, timeout, officer down, backup and warehouse handoff',()=>{
    const s={x:0,z:route==='depot'?18:-7,hp:100,police:{clear:true},elapsed:0,result:''}
    for(let i=0;i<4;i++){
      const result=changes=>pursuitStep({...s,...changes},i,route).result
      assert.equal(result({}),'Street secured')
      for(const changes of [{z:route==='depot'?-7:18},{x:3},{police:{clear:false}}])assert.equal(result(changes),'')
      const elapsed={alley:50,depot:40,contain:65}[route]
      assert.equal(result({elapsed}),'Trail lost')
      assert.equal(result({elapsed,police:{clear:true,partner:{}}}),'Street secured')
      assert.equal(result({hp:0,elapsed}),'Officer down')
    }
    assert.equal(pursuitStep({...s,elapsed:200},4,route).result,'')
    assert.equal(pursuitStep({...s,result:'Street secured'},4,route).result,'Street secured')
  })
  test(route+' preserves Eli through retries and withdrawal at every checkpoint',()=>{
    for(let stop=0;stop<5;stop++){
      const load=rescuedShift(route)
      for(let i=0;i<stop;i++)assert.ok(load().pursue(i,'clear',legReport(i),handoff))
      assert.equal(load().advance(false,0),false)
      assert.equal(load().pursue(stop+1,'withdraw'),false)
      assert.equal(load().pursue(stop,'clear',['invalid'],handoff),false)
      assert.ok(load().pursue(stop,'restart'))
      assert.equal(load().chase.legs.length,0)
      for(let i=0;i<stop;i++)assert.ok(load().pursue(i,'clear',legReport(i),handoff))
      assert.ok(load().pursue(stop,'withdraw'))
      assert.match(load().chaseNote,/Job slip/)
      assert.equal(load().pursuing,false)
      assert.ok(load().advance(false,0))
    }
  })
  test(route+' saves every disposition and pays each ending only once',()=>{
    for(const result of dispositions)for(const ending of [0,1,2]){
      const load=rescuedShift(route)
      for(let i=0;i<5;i++)assert.ok(load().pursue(i,'clear',legReport(i,result),handoff))
      assert.equal(load().pursuing,false)
      assert.ok(load().chaseNote.includes('Runner '+result))
      assert.ok(load().advance(false,0))
      assert.ok(load().advance(true,5,ending))
      const bags=load().bags
      assert.equal(bags.evidence,[2,0,1][ending])
      assert.equal(bags.suspicion,[0,20,10][ending])
      assert.ok(load().replay('delivery'))
      for(const place of [0,1,2,3,0])assert.ok(load().advance(false,place,0,['Arrested','Detained','Escaped']))
      assert.ok(load().advance(true,5,0))
      assert.deepEqual(load().bags,bags)
    }
  })
}
test('bad pursuit saves stop at the last valid checkpoint',()=>{
  assert.equal(restorePursuit({route:'bogus',legs:[]}),null)
  for(const bad of [null,{...handoff,outcomes:[]},{...handoff,outcomes:legReport(1),secured:13}]){
    assert.equal(restorePursuit({route:'depot',legs:[{...handoff,outcomes:[]},bad]}).legs.length,1)
  }
})
test('every wrecker condition, recovery, approach and contact choice survives reloading',()=>{
  for(const hits of [0,1,2,3,5])for(const mode of ['drive','dispatch','delegate'])
  for(const contact of [0,1,2])for(const gate of [0,1])for(const garage of [0,1])for(const diner of [0,1]){
    const load=rescuedShift()
    const condition=towCondition(hits)
    assert.equal(condition,hits===0?'Intact':hits<3?'Damaged':'Disabled')
    for(const [place,choice] of [['garage',garage],['diner',diner],['yard',contact]])assert.ok(load().progress('tow',place,choice))
    assert.ok(load().progress('tow','bay',gate,['Arrested','Detained'],{...handoff,condition,recovery:mode==='dispatch'?mode:'drive'}))
    assert.equal(load().transporting,hits<3&&mode!=='dispatch')
    if(load().transporting){
      assert.equal(load().progress('tow','garage',0),false)
      for(const x of [NaN,35])assert.equal(load().deliver(x,0),false)
      assert.equal(load().deliver(20,1),false)
      assert.ok(mode==='delegate'?load().delegateTow():load().deliver(20,0))
    }
    assert.ok(load().progress('tow','garage',0))
    assert.equal(load().records.tow[3].details.recovery,mode==='drive'&&hits<3?'drive':'dispatch')
    assert.equal(load().progress('tow','garage',0),false)
  }
})

function combinations(groups){
  return groups.reduce((rows,items)=>rows.flatMap(row=>items.map(item=>[...row,item])),[[]])
}
test('every garage report combination supports all three reception decisions',()=>{
  for(const report of combinations([dispositions,dispositions,dispositions])){
    for(const ending of [0,1,2]){
      let data
      const load=()=>shift('investigator',true,()=>({getItem:()=>data,setItem:(_,v)=>{data=v}}))
      for(const place of [0,1,2])assert.ok(load().advance(false,place))
      if(report[2]!=='Escaped')assert.equal(load().advance(false,3,0,report,handoff,'alley'),false)
      assert.ok(load().advance(false,3,0,report,handoff))
      assert.deepEqual(load().rescue,report)
      assert.ok(load().advance(false,0))
      assert.ok(load().advance(true,5,ending))
      assert.equal(load().job.step,6)
      assert.equal(load().advance(true,5,ending),false)
    }
  }
})
test('all side activity dialogue branches and pairs of guard dispositions persist',()=>{
  for(const [id,{steps}] of Object.entries(activities)){
    const options=steps.map(step=>step[3].map((_,i)=>i))
    const pairs=steps.some(step=>step[5])?combinations([dispositions,dispositions]):[null]
    for(const choices of combinations(options))for(const pair of pairs){
      const load=rescuedShift()
      if(id!=='tow')assert.ok(load().discover(id))
      for(const [i,step] of steps.entries()){
        assert.ok(load().progress(id,step[0],choices[i],pair,handoff))
        const entry=load().records[id][i]
        assert.equal(entry.choice,choices[i])
        if(step[5])assert.deepEqual(entry.fight,pair)
      }
      assert.equal(load().available(id),false)
    }
  }
})
test('all porch, road clearance and Picture House paths survive checkpoints',()=>{
  const paths=[['release'],['detain','release'],['detain','arrest']]
  for(const search of ['seal','divert'])for(const end of ['transfer','discharge']){
    paths.push(['detain','cuff',search,'load','unload','book','hold',end])
  }
  for(const path of paths){
    const load=rescuedShift()
    assert.ok(load().accept())
    for(const action of ['collect','question',...path,'file'])assert.ok(load().respond(action),action)
    assert.equal(load().call.stage,0)
    assert.equal(load().reports.length,1)
  }
  for(const method of ['help','assist']){
    const load=rescuedShift()
    assert.ok(load().discoverSpill()&&load().secureSpill()&&load().resolveSpill(method))
    assert.ok(load().spillResult)
  }
  for(const choices of combinations(porchStory.map(beat=>beat.alternate?[false,true]:[false]))){
    const load=rescuedShift()
    for(const [i,choice] of choices.entries())assert.ok(load().visit(porchStory[i].place,choice))
    assert.deepEqual(load().choices,choices)
    assert.ok(load().porch.result)
  }
})
test('each pursuit leg preserves mixed outcomes in spawn order for all routes',()=>{
  for(const route of routes)for(const [index,leg] of legs.entries()){
    const prefix=legs.slice(0,index).map((_,i)=>({...handoff,outcomes:legReport(i)}))
    const mixed=dispositions.map((_,shift)=>Array.from({length:total(leg)},(_,i)=>dispositions[(i+shift)%dispositions.length]))
    for(const outcomes of [...mixed,Array(leg.named).fill('Arrested')]){
      const saved={route,legs:[...prefix,{outcomes,backup:false,secured:0}]}
      const restored=restorePursuit(JSON.parse(JSON.stringify(saved)))
      assert.equal(restored.legs.length,index+1)
      assert.deepEqual(restored.legs[index].outcomes,outcomes)
    }
  }
})

import {roads,green,crash,junctions} from './roads.js'
import {repairCost} from './accounts.js'

function precinct(){
  const db=new Map()
  return (id='deputy')=>shift(id,false,()=>({getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}))
}
function processCall(load,actions){
  for(const a of actions)assert.ok(load().respond(a),a)
}
test('warning and citation are filed without a criminal record',()=>{
  for(const action of ['warn','cite']){
    const load=precinct()
    assert.ok(load().take('signal'))
    assert.equal(load().respond('confirm'),false)
    processCall(load,['check',action,'file'])
    assert.equal(load().history.length,0)
    assert.equal(load().bags.cash,65)
  }
})
test('warrant stop keeps escape, backup, two-person search and separate dispositions across reloads',()=>{
  for(const outcome of ['talk','catch','lose']){
    const load=precinct()
    assert.ok(load().take('wanted'))
    processCall(load,['check','confirm'])
    assert.equal(load().respond('secure'),false)
    if(outcome!=='talk')processCall(load,['press','backup'])
    processCall(load,[outcome,'secure','search'])
    if(outcome!=='lose'){
      assert.equal(load().respond('load'),false)
      processCall(load,['search'])
    }
    processCall(load,['load','unload','book','hold','transfer'])
    if(outcome!=='lose')processCall(load,['discharge'])
    processCall(load,['file'])
    assert.deepEqual(load().history.map(x=>x.outcome),outcome==='lose'?['County transfer']:['County transfer','Court release'])
    assert.equal(load().respond('file'),false)
    assert.equal(load('investigator').history.length,0)
    if(outcome==='lose')assert.match(load().reports[0],/escaped/)
  }
})
test('combat cuffs create transport batches, while surrenders and casualties stay off arrest history',()=>{
  const load=precinct()
  for(const place of [0,1,2,3])assert.ok(load().advance(false,place,0,['Arrested','Arrested','Arrested']))
  assert.deepEqual(load().pickups.map(p=>p.people.length),[2,1])
  assert.ok(load().take('pickup'))
  assert.equal(load().take('pickup'),false)
  processCall(load,['search','search','load','unload','book','hold','transfer','discharge','file'])
  assert.ok(load().take('pickup'))
  processCall(load,['search','load','unload','book','hold','discharge','file'])
  assert.equal(load().history.length,3)
  assert.equal(load().take('pickup'),false)
  assert.ok(load().discover('robbery'))
  assert.ok(load().progress('robbery','general',0,['Surrendered','Injured']))
  assert.equal(load().pickups.length,0)
})
test('standalone first clear carries weapons and custody into patrol only once',()=>{
  const load=precinct()
  const state={police:{drops:[{secured:true},{secured:false}]},foes:[{outcome:'Arrested'}]}
  assert.ok(load().clearCombat(0,state))
  assert.equal(load().clearCombat(0,state),false)
  assert.equal(load().bags.evidence,1)
  assert.equal(load().pickups.length,1)
})
test('salary, operating expenses and investigation persist without duplicate bribes',()=>{
  const load=precinct()
  for(let i=0;i<3;i++){
    assert.ok(load().take('signal'))
    processCall(load,['check','warn','file'])
    if(i<2){
      assert.ok(load().transact('bribe'))
      assert.equal(load().transact('bribe'),false)
    }
  }
  assert.equal(load().bags.salary,0)
  assert.equal(load().bags.expenses,15)
  assert.equal(load().bags.bribes,2)
  assert.ok(load().transact('review'))
  assert.equal(load().transact('review'),false)
  assert.equal(load().bags.trust,0)
  assert.equal(load().bags.debt,65)
  assert.ok(load().transact('repay'))
  assert.ok(load().transact('upgrade'))
  for(let i=0;i<3;i++){
    load().take('signal')
    processCall(load,['check','cite','file'])
  }
  assert.equal(load().bags.salary,95)
})
test('stash transfers, loans and vehicle changes conserve cash and preserve damage',()=>{
  const load=precinct()
  assert.ok(load().transact('loan'))
  assert.equal(load().transact('loan'),false)
  assert.ok(load().transact('delivery'))
  const before=load().bags.cash
  for(const key of ['deposit','hide','collect','withdraw'])assert.ok(load().transact(key))
  assert.equal(load().bags.cash,before)
  assert.equal(load().transact('withdraw'),false)
  assert.equal(load().transact('collect'),false)
  assert.equal(load().transact('select',4),false)
  assert.ok(load().transact('steal',4))
  assert.equal(load().transact('steal',4),false)
  assert.ok(load().transact('impact',15))
  assert.ok(repairCost(load().bags)>0)
  assert.ok(load().transact('buy',1))
  assert.equal(repairCost(load().bags),0)
  assert.ok(load().transact('select',4))
  assert.ok(load().transact('repair'))
  assert.equal(repairCost(load().bags),0)
})
test('district intersections cycle, collision transfers speed and pursuit leads to custody handoff',()=>{
  for(const p of junctions)assert.notEqual(green(p,0),green(p,6))
  const a={x:0,z:0,speed:12,angle:0},b={x:4,z:0,speed:3,angle:0}
  assert.equal(crash(a,b),9)
  assert.ok(a.slide.vx<12&&b.slide.vx>3)
  const load=precinct(),sim=roads(load())
  assert.ok(sim.pursuit())
  for(let i=0;i<113;i++)sim.tick(.05,{throttle:i<37?1:0,steer:0,brake:i>=78})
  assert.ok(sim.state.stop)
  assert.equal(sim.interact(),'return')
  assert.equal(load().call.stage,12)
})
test('a lighted stop on a moving sedan requires a stop before returning to Main Street',()=>{
  const load=precinct(),sim=roads(load())
  sim.state.lights=true
  sim.state.car.x=sim.state.traffic[0].x-10
  sim.state.car.speed=6
  sim.interact()
  assert.equal(sim.state.stop,sim.state.traffic[0])
  assert.equal(sim.interact(),undefined)
  sim.state.car.speed=0
  assert.equal(sim.interact(),'return')
  assert.equal(load().call.detail.source,'signal')
})
test('separate stash houses and review costs survive reloading',()=>{
  const load=precinct()
  assert.ok(load().transact('delivery'))
  assert.ok(load().transact('hide','porch'))
  assert.equal(load().transact('collect'),false)
  assert.ok(load().transact('collect','porch'))
  assert.ok(load().transact('steal',1))
  assert.ok(load().transact('steal',2))
  assert.equal(load().transact('audit'),false)
  assert.ok(load().clearCombat(2,{police:{drops:Array(4).fill({secured:true})},foes:[]}))
  assert.ok(load().transact('audit'))
  assert.equal(load().bags.evidence,0)
  assert.equal(load().bags.suspicion,45)
  assert.equal(load().transact('audit'),false)
})
test('restarting a pursuit cannot duplicate the same cuff or evidence handoff',()=>{
  const load=rescuedShift('alley')
  for(let i=0;i<2;i++){
    assert.ok(load().pursue(0,'clear',[],handoff))
    assert.ok(load().pursue(1,'clear',['Arrested','Surrendered'],{...handoff,secured:1}))
    assert.ok(load().pursue(2,'restart'))
  }
  assert.equal(load().bags.evidence,1)
  assert.equal(load().pickups.length,2)
})

import {chapter,endings} from './chapter.js'

test('chapter preserves testimony, entrance and official disposition for each officer',()=>{
  for(const officer of ['deputy','investigator'])for(const statement of [0,1])
    for(const entrance of [0,1,2,3])for(const ending of [0,1,2]){
      const db=precinct(),load=()=>db(officer)
      assert.deepEqual(chapter(load()).lines,[])
      assert.ok(load().visit(porchStory[0].place,false))
      for(const place of [0,1,2])assert.ok(load().advance(false,place,place===1?statement:0))
      assert.ok(load().advance(false,3,entrance,['Arrested','Surrendered','Escaped'],handoff))
      assert.ok(load().advance(false,0))
      assert.ok(load().advance(true,5,ending))
      assert.equal(load().entrance,entrance)
      assert.equal(load().statement,!!statement)
      assert.equal(chapter(load()).ending,endings[ending])
      assert.equal(chapter(load()).complete,false)
      assert.ok(load().visit(porchStory[1].place,false))
      assert.deepEqual(chapter(db(officer==='deputy'?'investigator':'deputy')).lines,[])
    }
})

test('chapter completion survives report rotation and counts covered calls once',()=>{
  const load=precinct()
  for(const place of [0,1,2,3,0])assert.ok(load().advance(false,place,0,['Arrested','Detained','Escaped']))
  assert.ok(load().advance(true,5,0))
  assert.ok(load().accept())
  assert.equal(load().delegate('vehicle'),false)
  processCall(load,['collect','question','detain','arrest','file'])
  for(let i=0;i<9;i++){
    assert.ok(load().take('signal'))
    processCall(load,['check','warn','file'])
  }
  assert.ok(load().alarmFiled)
  assert.ok(load().delegate('vehicle'))
  assert.equal(load().delegate('vehicle'),false)
  assert.equal(load().discover('vehicle'),false)
  for(const [id,entry] of Object.entries(activities)){
    if(id==='vehicle')continue
    if(id!=='tow')assert.ok(load().discover(id))
    for(const [point,,,,,fight] of entry.steps)
      assert.ok(load().progress(id,point,0,fight?['Surrendered','Arrested']:undefined,handoff),id)
  }
  for(const beat of porchStory)assert.ok(load().visit(beat.place,false))
  assert.ok(load().discoverSpill()&&load().secureSpill())
  assert.equal(chapter(load()).complete,false)
  assert.ok(load().resolveSpill('assist'))
  assert.equal(chapter(load()).complete,true)
})

import {reminder} from './guidance.js'

test('objective reminders fade at five seconds and refresh for Tab or a new step',()=>{
  const advance=reminder()
  const show=(at,id='delivery/1',press=false,quiet=false)=>advance(at,id,'dynamic',press,quiet)
  assert.equal(show(0).opacity,1)
  assert.ok(show(375).pulse>.99)
  assert.equal(show(1125,'delivery/1',false,true).pulse,0)
  assert.equal(show(4725).opacity,.5)
  assert.equal(show(5000).opacity,0)
  assert.equal(show(5200,'delivery/1',true).opacity,1)
  assert.equal(show(9600,'delivery/1',true).opacity,1)
  assert.equal(show(11000).opacity,1)
  assert.equal(show(14600).opacity,0)
  assert.equal(show(14620,'dispatch/1').opacity,1)
})

test('minimal and cinematic wait for Tab and always visible never times out',()=>{
  for(const mode of ['minimal','cinematic','always']){
    const step=reminder()
    assert.equal(step(0,1,mode,false,false).opacity,Number(mode==='always'))
    assert.equal(step(80,2,mode,false,false).opacity,Number(mode==='always'))
    assert.equal(step(100,2,mode,true,false).opacity,1)
    assert.equal(step(5100,2,mode,false,false).opacity,Number(mode==='always'))
  }
})

test('the chase review adds up every stretch and survives a reload',()=>{
  const entry={outcomes:['Arrested','Injured','Escaped','Surrendered'],secured:2,backup:false,tally:{hits:3,shots:9,seconds:20}}
  const saved=restorePursuit({route:'alley',legs:[{...entry,outcomes:[],secured:0},{...entry,outcomes:['Arrested','Injured'],secured:1}]})
  assert.deepEqual(saved.legs[1].tally,entry.tally)
  assert.deepEqual(chaseTotals([entry,entry]),{arrested:2,handed:2,down:2,escaped:2,secured:4,weapons:8,hits:6,shots:18,seconds:40})
})


test('a lead from a cuffed driver stays with the stretch and shows in the review',async()=>{
  const {restorePursuit,chaseTotals,reviewLine,leads,legs,total}=await import('./pursuit.js')
  const entry={outcomes:Array(total(legs[0])).fill('Arrested'),secured:0,backup:false,lead:true}
  const chase=restorePursuit({route:'alley',legs:[entry]})
  assert.equal(chase.legs[0].lead,true)
  assert.ok(reviewLine(chaseTotals(chase.legs)).endsWith(leads[0]))
})
