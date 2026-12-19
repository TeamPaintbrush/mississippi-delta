import test from 'node:test'
import assert from 'node:assert/strict'
import {director,mix,battle,street,cues,themes} from './director.js'
import {crews} from '../people/crews.js'

test('the four motifs follow the cast, all twelve sketches have a playable phrase',()=>{
  assert.deepEqual(themes.map(t=>t[0]),crews.map(c=>c.name))
  assert.equal(Object.keys(cues).length,12)
  for(const [title,level,line] of Object.values(cues)){
    assert.ok(title&&level>=0&&level<=8)
    assert.equal(line.length,8)
  }
})
test('brief cover gaps hold intensity and surrender wins over a blast',()=>{
  const decide=director()
  assert.equal(decide(0,{}),0)
  assert.equal(decide(1,{hostiles:2}),2)
  assert.equal(decide(2,{hostiles:2,aiming:true}),3)
  assert.equal(decide(3,{shots:1}),4)
  assert.equal(decide(4,{shots:4,boss:true}),6)
  assert.equal(decide(5,{hostiles:1}),6)
  assert.equal(decide(10,{hostiles:1}),2)
  assert.equal(decide(11,{reinforcements:true}),5)
  assert.equal(decide(12,{pursuit:true}),7)
  assert.equal(decide(13,{clear:true,blast:true}),8)
  assert.equal(decide(14,{base:1}),1)
})
test('boss layers and gang motifs drop out on resolution',()=>{
  assert.ok(mix(6,0).every(Boolean))
  assert.equal(mix(4,null)[6],0)
  assert.equal(mix(7,2)[7],0)
  assert.deepEqual(mix(8,3).slice(2),[0,0,0,0,0,0])
})
test('concealed opponents are silent, the alley exit leads to pursuit and the dock resolves',()=>{
  const state={foes:[{hp:90,role:'Boss',concealed:'Hidden'}],events:[],player:{hp:45},police:{clear:false}}
  const scene={chase:true,leg:1,gang:0}
  assert.equal(battle(state,scene).hostiles,0)
  state.foes[0].concealed=null
  state.events=[{type:'shot'},{type:'blast'}]
  assert.equal(director()(0,battle(state,scene)),6)
  state.police.clear=true
  assert.equal(director()(1,battle(state,scene)),7)
  scene.leg=4
  assert.equal(director()(2,battle(state,scene)),8)
})
test('street cues follow case steps, calls, ending and corruption without changing saves',()=>{
  const cases={job:{step:1},tracked:'delivery',call:{stage:0},bags:{bribes:2,suspicion:30}}
  assert.equal(street(cases).cue,'store')
  assert.equal(street(cases).corruption,.64)
  cases.job.step=3
  assert.equal(street(cases).base,2)
  cases.call={stage:2,people:[{gang:3}]}
  assert.equal(street(cases).gang,3)
  cases.call.stage=0
  assert.equal(street(cases,'corrupt').cue,'corrupt')
  assert.equal(cases.bags.suspicion,30)
})
