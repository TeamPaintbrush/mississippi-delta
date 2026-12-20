import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {extendTown,buildingCount} from './bayou.js'
import {advance,blocked} from './simulation.js'
import layout from './layout.json' with {type:'json'}

test('districts connect on foot and both bridges cross the channel',()=>{
  const obstacles=layout.lots.slice(0,8).map(([,x,z,w,d])=>({x,z,w,d}))
  const {sites}=extendTown(new T.Group(),obstacles,()=>{},new T.MeshBasicMaterial())
  assert.equal(buildingCount,100)
  const trail=sites.filter(site=>layout.lots.some(l=>l[0]==='Swamp trail'&&l[5]===site.title))
  assert.equal(trail.length,4)
  for(const place of trail){
    assert.ok(place.text)
    assert.ok(!blocked(place.x,place.z,obstacles),place.title)
  }
  // Both sides of the T remain open. At the L, only the west wing
  // and occupied parking spaces should block the path into the courtyard.
  for(const [x,z] of [[-62,-104],[172,-24],[177.1,-26],[182.9,-26]])
    assert.ok(blocked(x,z,obstacles),'expected solid at '+[x,z])
  for(const [x,z] of [[-69,-104],[-55,-104],[175,-24],[180,-26]])
    assert.ok(!blocked(x,z,obstacles),'expected open at '+[x,z])
  for(const [,x,z] of layout.lots)assert.ok(blocked(x,z,obstacles))
  for(const [x,z] of [[-50,70],[52,67]]){
    const player={x,z:z-15}
    advance(player,{x:0,z:1,run:true},10,obstacles)
    assert.ok(player.z>z+14)
  }
  for(const [x,z] of layout.bayou){
    if(Math.abs(x+50)>5&&Math.abs(x-52)>5)assert.ok(blocked(x,z,obstacles),[x,z].join())
  }
  // Flood fill the walkable grid from the sheriff's office.
  const open=new Set(),queue=[[-30,-7]]
  for(let i=0;i<queue.length;i++){
    const [x,z]=queue[i]
    for(const [a,b] of [[x-1,z],[x+1,z],[x,z-1],[x,z+1]]){
      const key=a+','+b
      if(!open.has(key)&&!blocked(a,b,obstacles)){
        open.add(key);queue.push([a,b])
      }
    }
  }
  for(const [area,x,z,w,d] of layout.lots)
    assert.ok([1,-1].some(side=>open.has(Math.round(x)+','+Math.round(z+side*(d/2+1)))),area+' '+x+','+z)
})
