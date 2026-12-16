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
test('boundary contains the player and keeps water inaccessible',()=>{
  const p={x:43,z:29}
  advance(p,{x:1,z:1,run:true},3,[])
  assert.ok(p.x<=43.68&&p.z<=29.68)
  assert.ok(blocked(0,-10,[]))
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
