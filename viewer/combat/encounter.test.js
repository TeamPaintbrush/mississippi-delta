import test from 'node:test'
import assert from 'node:assert/strict'
import {trace,encounter,pistols,cover} from './encounter.js'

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
  assert.equal(g.state.result,'Street secured')
  const time=g.state.elapsed
  tick(g,80)
  assert.equal(g.state.elapsed,time)
  const idle=encounter(cover)
  tick(idle,600)
  assert.equal(idle.state.result,'Officer down')
})
