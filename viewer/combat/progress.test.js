import test from 'node:test'
import assert from 'node:assert/strict'
import {progress,decode} from './progress.js'
import {pistols,encounter} from './encounter.js'

function memory(){
  const files=new Map()
  return ()=>({getItem:key=>files.get(key)??null,setItem:(key,value)=>files.set(key,value)})
}

function start(save,index,choice){
  const load=save.loadout(index,false,choice)
  return encounter([],load.guns[0],false,index,false,load).state
}

test('an officer resumes at the next unlocked street with saved supplies and separate records',()=>{
  const storage=memory()
  const save=progress('investigator',pistols.levee,storage)
  const s=start(save,0)
  assert.throws(()=>start(save,1))
  assert.equal(save.complete(0,s),false)
  s.result='Officer down'
  assert.equal(save.complete(0,s),false)
  s.result='Street secured'
  s.medical.kits=3
  s.player.reserve=19
  s.foes[0].outcome='Arrested'
  s.police.drops.push({id:0,secured:'Backup'})
  assert.ok(save.complete(0,s))
  const again=progress('investigator',pistols.delta,storage)
  assert.equal(again.resume,1)
  assert.equal(again.records[0].arrests,1)
  assert.equal(again.records[0].evidence.length,1)
  const [item]=again.records[0].evidence
  assert.equal(item.suspect,'June Pike')
  assert.equal(item.weapon,'Compact pistol')
  assert.equal(item.collector,'Backup')
  assert.equal(item.condition,'Clean')
  assert.throws(()=>decode(again.exportSave().replace('June Pike','Invalid'),'investigator'))
  const next=start(again,1)
  assert.deepEqual(next.weapons,['Levee','Delta'])
  assert.deepEqual(next.inventory().Levee,{ammo:8,reserve:19})
  assert.equal(next.medical.kits,3)
  next.player.reserve=0;next.medical.kits=0
  assert.equal(start(again,1).player.reserve,19)
  assert.equal(start(again,1).medical.kits,3)
  assert.equal(progress('deputy',pistols.delta,storage).cleared,0)
})

test('no duplicate credits, checkpoint regression or bypass of stage rules',()=>{
  const storage=memory(),save=progress('deputy',pistols.reed,storage)
  for(let i=0;i<3;i++){
    const s=start(save,i,'Delta')
    s.player.ammo=s.player.reserve=s.medical.kits=0
    s.result='Street secured'
    assert.equal(save.complete(i,s),true)
    assert.equal(save.complete(i,s),false)
  }
  const file=save.exportSave()
  assert.equal(save.resume,2)
  assert.deepEqual(start(save,0,'Levee').weapons,['Reed'])
  assert.equal(start(save,2).player.reserve,12)
  assert.equal(start(save,2).medical.kits,1)
  assert.equal(start(save,2,'Levee').player.gun.name,'Levee')
  assert.throws(()=>start(save,3))
  assert.throws(()=>save.importSave(file))
  const restored=progress('deputy',pistols.delta,memory())
  restored.importSave(file)
  assert.deepEqual(JSON.parse(restored.exportSave()),JSON.parse(file))
  assert.equal(restored.cleared,3)
})

test('corrupt files, wrong officer and invalid counts leave saves intact',()=>{
  const save=progress('deputy',pistols.delta,memory())
  const s=start(save,0);s.result='Street secured';save.complete(0,s)
  const file=save.exportSave()
  assert.throws(()=>decode(file,'investigator'))
  for(const bad of ['{','{}',file.replace('"version": 1','"version": 2'),file.replace('24','9999'),file.replace('"Delta"','"prototype"')]){
    assert.throws(()=>decode(bad,'deputy'))
  }
  let writes=0
  const corrupt=progress('deputy',pistols.delta,()=>({getItem:()=>'{',setItem:()=>writes++}))
  corrupt.complete(0,s)
  assert.equal(writes,0)
  assert.match(corrupt.status,/session only/)
  assert.equal(corrupt.cleared,1)
})
test('unavailable storage retains an exportable session',()=>{
  for(const storage of [()=>{throw Error()},()=>({getItem:()=>null,setItem(){throw Error()}})]){
    const save=progress('deputy',pistols.delta,storage)
    const s=start(save,0);s.result='Street secured'
    assert.ok(save.complete(0,s))
    assert.match(save.status,/session only/)
    assert.equal(decode(save.exportSave(),'deputy').records.length,1)
  }
})

for(const first of Object.values(pistols)){
  test(first.name+' unlock path contains three unique pistols after reload',()=>{
    const storage=memory()
    for(let i=0;i<3;i++){
      const saved=progress('investigator',first,storage)
      const s=start(saved,i)
      assert.equal(s.weapons[0],first.name)
      assert.equal(new Set(s.weapons).size,i+1)
      if(i===2)assert.deepEqual(s.weapons.slice().sort(),['Delta','Levee','Reed'])
      s.result='Street secured'
      saved.complete(i,s)
    }
  })
}
