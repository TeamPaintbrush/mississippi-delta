import assert from 'node:assert/strict'
import test from 'node:test'
import {gasCase} from './gas-case.js'
import {tireRow} from './tire-row.js'
import {traps,checkTraps} from './traps.js'

function setup(){
  let record
  return ()=>gasCase({tire:true,read:()=>record,write:r=>record=structuredClone(r),
    clear:()=>true,move(){},notice(){},shot(){},spawn(p,route){
      const [x,z,y]=tireRow.posts[route][p.id]||p.from
      return {x,z,y}
    }})
}
function start(game,route){
  const [,x,z,y]=tireRow.routes[game.s.wave][route]
  Object.assign(game.player,{x,z,y})
  game.begin()
}
for(let bits=0;bits<8;bits++){
  test('Count the Tires route '+bits+' saves all three encounters and verifies the plate',()=>{
    const load=setup(),routes=[]
    for(const [wave,n] of [4,4,5].entries()){
      const game=load(),route=(bits>>wave)&1
      routes.push(route)
      start(game,route)
      assert.equal(game.s.foes.length,n)
      assert.deepEqual(game.s.routes,routes)
      for(const a of game.s.foes){
        Object.assign(game.player,{x:a.x,z:a.z,y:a.y})
        game.fire(a);game.tick(.16);game.fire(a);game.tick(.16)
      }
    }
    const game=load()
    assert.equal(game.s.down,13)
    assert.equal(game.s.mode,'evidence')
    Object.assign(game.player,{x:-68,z:8,y:.1})
    game.evidence(false)
    assert.equal(game.s.mode,'evidence')
    Object.assign(game.player,{x:-68,z:3,y:.1})
    game.evidence(true)
    assert.equal(load().s.mode,'evidence')
    game.evidence(false)
    assert.equal(load().s.list,'MS 714')
    assert.equal(load().s.mode,'complete')
  })
}
test('trap warnings, crouch, damage, reset and same approach on retry',()=>{
  const g=setup()()
  start(g,1)
  const at=(x,z,crouch=false)=>{
    Object.assign(g.player,{x,z,crouch,y:0})
    g.tick(.05)
  }
  at(-54,27)
  assert.equal(g.s.warning,'Tin alarm')
  at(-51,27,true)
  assert.equal(g.s.tripped,0)
  at(-65,13)
  assert.ok(g.player.slip>2)
  g.player.hp=10
  at(-60,19)
  assert.equal(g.s.mode,'failed')
  g.begin()
  assert.deepEqual(g.s.routes,[1])
  assert.equal(g.s.tripped,0)
  assert.equal(g.player.slip,0)
  assert.ok(g.s.traps.every(t=>!t.spent))
})
test('each site resets traps per scene, alarms accelerate the gas lookout once',()=>{
  for(const [site,n] of [['gas',3],['tire',3],['lodge',4]]){
    for(let wave=0;wave<n;wave++)assert.ok(traps(site,wave).length>=2)
  }
  const s={site:'gas',wave:0,foes:[{delay:2}],alarm:0,traps:traps('gas',0),tripped:0}
  for(let i=0;i<2;i++)checkTraps(s,{x:-25,z:13,y:0},()=>{})
  assert.equal(s.tripped,1)
  assert.equal(s.alarm,6)
  assert.equal(s.foes[0].delay,.35)
})
