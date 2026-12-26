import test from 'node:test'
import assert from 'node:assert/strict'
import {gasCase,clearShot} from './gas-case.js'

function setup(){
  let checkpoint
  const load=()=>gasCase({read:()=>checkpoint,write:data=>checkpoint=structuredClone(data),
    spawn:({from:[x,z,y]})=>({x,z,y}),clear:()=>true,move(){},shot(){},notice(){}})
  return load
}
function arrestAll(g){
  for(const a of g.s.foes){
    Object.assign(g.player,{x:a.x,z:a.z,y:a.y})
    g.command()
    g.cuff()
  }
}
test('silent arrests carry over between waves and prevent boat reinforcements',()=>{
  const load=setup()
  for(const [i,count] of [3,4,2].entries()){
    const g=load()
    g.begin()
    assert.equal(g.s.wave,i)
    assert.equal(g.s.foes.length,count)
    arrestAll(g)
  }
  const g=load()
  assert.equal(g.s.mode,'complete')
  assert.equal(g.s.cuffs,9)
  assert.equal(g.s.shots,false)
  g.begin(true)
  assert.equal(g.s.cuffs,0)
})
test('radio adds two suspects, defeat restores the last checkpoint',()=>{
  const load=setup(),g=load()
  g.begin()
  Object.assign(g.player,{x:10,z:8,y:3.84})
  for(let i=0;i<245;i++)g.tick(.05)
  assert.ok(g.s.radio)
  arrestAll(g)
  g.begin()
  arrestAll(g)
  g.begin()
  assert.equal(g.s.foes.length,4)
  g.player.hp=1
  Object.assign(g.player,{x:-22,z:-39,y:0})
  for(let i=0;i<40;i++)g.tick(.05)
  assert.equal(g.s.mode,'failed')
  g.begin()
  assert.equal(g.player.hp,100)
  assert.equal(g.s.cuffs,7)
})
test('shots respect cooldown and surrender, crouching behind cover blocks return fire',()=>{
  const g=setup()()
  g.begin()
  const a=g.s.foes[1]
  Object.assign(g.player,{x:a.x+10,z:a.z,y:0})
  g.fire(a);g.fire(a)
  assert.equal(a.hp,1)
  g.tick(.2);g.command();g.fire(a)
  assert.equal(a.hp,1)
  assert.equal(a.outcome,'Surrendered')
  const wall={x0:1,x1:2,y0:0,y1:1,z0:-1,z1:1}
  const from={x:0,y:0,z:0},to={x:2.4,y:0,z:0}
  assert.ok(clearShot(from,to,[wall]))
  to.crouch=true
  assert.ok(!clearShot(from,to,[wall]))
  wall.off=true
  assert.ok(clearShot(from,to,[wall]))
})
