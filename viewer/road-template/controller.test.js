import test from 'node:test'
import assert from 'node:assert/strict'
import {controller,aimScore} from './controller.js'
import {vegetation} from './vegetation.js'
import * as T from 'three'

test('stick drift, analog throttle, single presses and switching back to keys',()=>{
  const pad={connected:true,index:1,mapping:'standard',axes:[.1,0,.05,0],buttons:Array.from({length:17},()=>({value:0}))}
  const input=controller(),read=()=>input.poll([null,pad])
  assert.equal(read(),null)
  pad.buttons[7].value=.54
  const p=read()
  assert.ok(p.press(7))
  assert.equal(p.x,0)
  assert.equal(p.throttle,.5)
  assert.ok(!read().press(7))
  pad.buttons[7].value=0
  input.keyboard()
  assert.equal(read(),null)
  pad.axes=[1,1,0,0]
  assert.ok(Math.hypot(read().x,read().y)<=1)
  pad.connected=false
  assert.equal(read(),null)
})
test('right stick aims in screen space and neutral picks nearest in range',()=>{
  const pad={rx:0,ry:-1}
  assert.ok(aimScore(pad,0,-10,20)<aimScore(pad,0,10,2))
  pad.ry=0
  assert.equal(aimScore(pad,0,10,2),2)
  assert.equal(aimScore(pad,0,10,33),Infinity)
})
test('vegetation restores matching parts after fast travel and keeps shadow casters',()=>{
  const parts=[1,2].map(y=>{
    const m=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),3)
    ;[0,400,2000].forEach((x,i)=>m.setMatrixAt(i,new T.Matrix4().makeTranslation(x,y,0)))
    return m
  })
  const update=vegetation(parts),eye=new T.Vector3(),cam={position:eye}
  for(const x of [0,2000,0]){
    eye.x=x
    update({intersectsBox:()=>false},eye,cam,600)
    parts.forEach((m,i)=>{
      assert.equal(m.count,1)
      assert.deepEqual(Array.from(m.instanceMatrix.array.slice(12,15)),[x,i+1,0])
    })
  }
  update({intersectsBox:()=>true},eye,cam,600)
  assert.equal(parts[0].count,2)
})
