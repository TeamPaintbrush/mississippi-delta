import test from 'node:test'
import assert from 'node:assert/strict'
import {gasCase} from './gas-case.js'
import {lodge,objective} from './lodge.js'

function setup(){
  let saved
  return ()=>gasCase({compound:true,read:()=>saved,write:v=>saved=structuredClone(v),
    spawn:p=>{const [x,z,y]=lodge.posts[p.id]||p.from;return {x,z,y}},
    clear:()=>true,move(){},shot(){},notice(){}})
}
function approach(g){
  const [,x,z,y]=lodge.steps[g.s.wave]
  Object.assign(g.player,{x,z,y})
  g.begin()
}
test('locations gate encounters, death rolls back and evidence requires the office floor',()=>{
  const load=setup(),g=load()
  Object.assign(g.player,{x:0,z:0,y:0})
  g.begin()
  assert.equal(g.s.mode,'ready')
  approach(g)
  const a=g.s.foes[0]
  Object.assign(g.player,{x:a.x,z:a.z,y:a.y})
  g.command();g.cuff()
  assert.equal(g.s.cuffs,1)
  for(const b of g.s.foes)Object.assign(b,{x:a.x,z:a.z,y:a.y})
  for(let i=0;i<500;i++)g.tick(.05)
  assert.equal(g.s.mode,'failed')
  g.begin()
  assert.equal(g.s.cuffs,0)
  assert.equal(g.player.hp,100)
  assert.equal(objective({wave:4},{x:6,z:-26,y:3.48}).ready,false)
})
for(const result of ['Down','Arrested','Deal'])for(const burn of [true,false]){
  test('22 opponents, save each scene, Cade '+result+' and burn '+burn,()=>{
    const load=setup()
    for(const [wave,count] of [5,5,6,6].entries()){
      const g=load()
      assert.equal(g.s.wave,wave)
      approach(g)
      assert.equal(g.s.foes.length,count)
      for(const a of g.s.foes){
        Object.assign(g.player,{x:a.x,z:a.z,y:a.y})
        if(a.id==='4F'){
          g.command()
          assert.ok(!a.outcome)
        }
        const shots=a.id==='4F'&&result!=='Down'?3:a.hp
        for(let i=0;i<shots;i++){g.fire(a);g.tick(.16)}
        if(a.hp){g.command();g.cuff(result==='Deal')}
      }
    }
    const g=load()
    assert.equal(g.s.mode,'evidence')
    assert.equal(g.s.cade,result)
    assert.equal(g.s.down,result==='Down'?22:21)
    Object.assign(g.player,{x:0,z:0,y:0})
    g.evidence(burn)
    assert.equal(g.s.mode,'evidence')
    Object.assign(g.player,{x:6,z:-26,y:.57})
    g.evidence(burn)
    assert.equal(load().s.list,burn?'Burned':'Secured')
    assert.equal(load().s.mode,'complete')
    g.begin(true)
    assert.equal(load().s.wave,0)
  })
}
