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
