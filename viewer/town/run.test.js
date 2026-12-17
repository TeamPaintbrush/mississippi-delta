import test from 'node:test'
import assert from 'node:assert/strict'
import {swampRun,road,checkpoint,fork} from './run.js'

function session(){
  const {step,state}=swampRun()
  function tick(input={},frames=1){
    for(let i=0;i<frames;i++)step(.05,{x:0,z:0,...input})
  }
  function load(){
    tick({pack:true})
    tick({},34)
    tick({z:-1},21)
    tick({x:1},16)
    tick({pack:true})
    tick({},28)
    assert.equal(state.bag.location,'trunk')
    tick({enter:true})
    assert.ok(state.driving)
  }
  return {tick,state,load}
}

test('pack once, drop, walk away and recover the same load',()=>{
  const {tick,state:s}=session()
  tick({pack:true})
  tick({x:1,drop:true},12)
  assert.equal(s.player.x,-13)
  assert.equal(s.bag.cash,0)
  tick({},22)
  tick({enter:true})
  assert.equal(s.driving,false)
  tick({drop:true})
  tick({},14)
  tick({x:-1,run:true},12)
  tick({pack:true})
  assert.equal(s.task,null)
  tick({x:1,run:true},12)
  tick({pack:true})
  tick({},19)
  assert.equal(s.bag.location,'carried')
  assert.equal(s.bag.cash,250)
  assert.equal(s.bag.product,1)
})

test('fork waits for a choice and the search seizes the trunk contents',()=>{
  const {tick,state:s,load}=session()
  load()
  tick({go:true},90)
  assert.ok(s.car.x<fork)
  assert.equal(s.car.speed,0)
  tick({go:true,route:'Main Street'},100)
  assert.equal(s.bag.location,'seized')
  assert.equal(s.bag.cash+s.bag.product,0)
  assert.ok(s.result)
  assert.equal(swampRun().state.result,'')
})

test('swamp road bypasses patrol, brakes and rejoins with cargo intact',()=>{
  const {tick,state:s,load}=session()
  load()
  tick({route:'Swamp road',go:true},50)
  tick({route:'Main Street',brake:true},20)
  assert.equal(s.car.speed,0)
  assert.equal(s.route,'Swamp road')
  assert.ok(road(checkpoint,true)>10)
  tick({go:true},180)
  assert.match(s.result,/Delivered/)
  assert.ok(Math.abs(s.car.z)<1e-9)
  assert.equal(s.bag.cash,250)
  assert.equal(s.bag.product,1)
})

import {runSave,emptyLedger,capacity} from './run-save.js'

function memory(raw=null){
  const store={getItem:()=>raw,setItem:(_,data)=>{raw=data}}
  return ()=>store
}

test('stow is atomic and a foot stop leaves a saved trunk intact',()=>{
  const storage=memory()
  const save=runSave(storage)
  const run=swampRun(save.ledger,save.commit)
  const tick=(action={})=>run.step(.05,{x:0,z:0,...action})
  tick({pack:true})
  for(let i=0;i<33;i++)tick()
  Object.assign(run.state.player,{x:-11.95,z:0})
  tick({pack:true})
  tick()
  assert.equal(runSave(storage).ledger.trunk,false)
  for(let i=0;i<30;i++)tick()
  assert.equal(runSave(storage).ledger.trunk,true)
  Object.assign(run.state.player,{x:-5.7,z:2})
  tick({x:1,run:true})
  const saved=runSave(storage).ledger
  assert.deepEqual(saved,{...emptyLedger(),stops:1,trunk:true,pressure:saved.pressure})
  assert.equal(saved.pressure.reports,1)
  assert.equal(saved.pressure.seizures,0)
  assert.equal(swampRun(saved).state.bag.location,'trunk')
})

test('foot search loses carried or dropped loot once, protects both stores',()=>{
  for(const location of ['carried','ground']){
    const run=swampRun({...emptyLedger(),station:1,house:2})
    Object.assign(run.state.bag,{location,cash:250,product:1})
    Object.assign(run.state.player,{x:-5.7,z:2})
    for(let i=0;i<10;i++)run.step(.05,{x:1,z:0,run:true})
    assert.equal(run.state.bag.cash+run.state.bag.product,0)
    const {pressure,...cargo}=run.state.ledger
    assert.deepEqual(cargo,{station:1,house:2,trunk:false,stops:1,losses:1})
    assert.equal(pressure.seizures,1)
  }
})

test('a full locker rejects deposits, transfer uses one slot and cannot repeat',()=>{
  const start={...emptyLedger(),station:capacity}
  const run=swampRun(start)
  Object.assign(run.state.player,{x:-16,z:.8})
  Object.assign(run.state.bag,{location:'carried',cash:250,product:1})
  run.step(.05,{x:0,z:0,pack:true})
  assert.equal(run.state.task,null)
  const next=swampRun(start)
  Object.assign(next.state.player,{x:-16,z:.8})
  for(let i=0;i<2;i++)next.step(.05,{x:0,z:0,transfer:true})
  assert.equal(next.state.ledger.station,capacity-1)
  assert.ok(next.state.ledger.trunk)
  assert.equal(start.station,capacity)
})

test('corrupt, unavailable and stale saves preserve existing data',()=>{
  for(const storage of [memory('bad'),memory(JSON.stringify({...emptyLedger(),station:3})),()=>{throw Error()}]){
    const save=runSave(storage)
    save.commit({...emptyLedger(),trunk:true})
    assert.match(save.status,/Session only/)
    assert.ok(save.ledger.trunk)
    assert.equal(runSave(storage).ledger.trunk,false)
  }
  const storage=memory(),first=runSave(storage),second=runSave(storage)
  first.commit({...emptyLedger(),station:1})
  second.commit({...emptyLedger(),trunk:true})
  assert.match(second.status,/changed elsewhere/)
  assert.equal(runSave(storage).ledger.station,1)
})

test('an old cargo-only save opens with a clean file and invalid pressure is isolated',()=>{
  const old={trunk:true,station:2,house:4,stops:3,losses:1}
  const store=memory(JSON.stringify(old)),save=runSave(store)
  assert.deepEqual(save.ledger,{...emptyLedger(),...old})
  const active=swampRun(save.ledger,save.commit)
  active.state.ledger.pressure.law=76
  assert.equal(save.ledger.pressure.law,0)
  const corrupt=runSave(memory(JSON.stringify({...old,pressure:{...emptyLedger().pressure,law:101}})))
  assert.match(corrupt.status,/Session only/)
})

test('witness can be reassured once nearby, otherwise files one permanent statement',()=>{
  for(const reassure of [true,false]){
    const {tick,state:s}=session()
    tick({pack:true})
    tick({},34)
    assert.ok(s.reportIn>0)
    if(!reassure)s.player.x=-8
    tick({talk:true})
    tick({},150)
    assert.equal(s.ledger.pressure.reports,reassure?0:1)
    assert.equal(s.reportIn,0)
    tick({},1200)
    assert.equal(s.ledger.pressure.law,0)
    assert.equal(s.ledger.pressure.reports,reassure?0:1)
  }
})

test('a plate check holds the car without losing route selection',()=>{
  const saved=emptyLedger()
  saved.trunk=true
  saved.pressure.law=90
  const run=swampRun(saved)
  run.step(.05,{enter:true})
  run.step(.05,{go:true,route:'Swamp road'})
  assert.equal(run.state.car.speed,0)
  assert.equal(run.state.route,'Swamp road')
  assert.match(run.warning(),/plates/)
  for(let i=0;i<70;i++)run.step(.05,{go:true})
  assert.ok(run.state.car.speed>0)
})

test('high crew suspicion risks only that road and never empties protected stores',()=>{
  for(const route of ['Main Street','Swamp road']){
    const saved={...emptyLedger(),trunk:true,station:2,house:1}
    const gang=route==='Main Street'?'kings':'gators'
    saved.pressure[gang]=90
    const run=swampRun(saved)
    run.step(.05,{enter:true})
    for(let i=0;i<200;i++)run.step(.05,{go:true,route})
    const {ledger,result}=run.state
    assert.match(result,/Load taken/)
    assert.equal(ledger.trunk,false)
    assert.equal(ledger.losses,1)
    assert.equal(ledger.pressure.seizures,0)
    assert.equal(ledger.station,2)
    assert.equal(ledger.house,1)
    assert.equal(ledger.pressure[gang==='kings'?'gators':'kings'],0)
  }
})

test('a landing photo can only be recovered at the locker and stays removed on reload',()=>{
  const store=memory(),save=runSave(store)
  const run=swampRun({...save.ledger,trunk:true},save.commit)
  run.step(.05,{enter:true})
  for(let i=0;i<200;i++)run.step(.05,{go:true,route:'Swamp road'})
  const next=swampRun(runSave(store).ledger,save.commit)
  const recover=()=>next.step(.05,{x:0,z:0,recover:true})
  recover()
  assert.equal(next.state.ledger.pressure.photos,1)
  Object.assign(next.state.player,{x:-16,z:.9})
  recover()
  recover()
  const saved=runSave(store).ledger
  assert.equal(saved.pressure.photos,0)
  assert.equal(saved.house,1)
  assert.ok(saved.pressure.gators<25)
})
