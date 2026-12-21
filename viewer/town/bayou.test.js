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
  // Both sides of the T remain open. The motor inn is a U: two solid wings
  // round an open courtyard, with a way in from Main Street at each end.
  for(const [x,z] of [[-62,-104],[210,-4],[194,6],[226,6]])
    assert.ok(blocked(x,z,obstacles),'expected solid at '+[x,z])
  for(const [x,z] of [[-69,-104],[-55,-104],[210,4],[203,17],[186,-6],[234,-10]])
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
  for(const {x,z,title} of trail)
    assert.ok(open.has(Math.round(x)+','+Math.round(z)),title+' reachable from the station')
  for(const [area,x,z,w,d] of layout.lots)
    assert.ok([1,-1].some(side=>open.has(Math.round(x)+','+Math.round(z+side*(d/2+1)))),area+' '+x+','+z)
})

test('Blender parts resolve without changing access to town sites',async()=>{
  const {readFile}=await import('node:fs/promises')
  const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js')
  const bytes=await readFile(new URL('../public/delta-kit.glb',import.meta.url))
  const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'')
  const used=new Set()
  const uniqueParts=[]
  function build(kit){
    const obstacles=[]
    const {sites}=extendTown(new T.Group(),obstacles,()=>{},new T.MeshBasicMaterial(),[],undefined,kit)
    return {obstacles,sites:sites.map(({title,x,z})=>[title,x,z])}
  }
  const detailed=build({
    place(name,...values){
      assert.ok(values.every(v=>v===undefined||Number.isFinite(v)),name)
      const mesh=scene.getObjectByName(name)
      assert.ok(mesh?.geometry.getAttribute('color'),name)
      used.add(name)
      if(['Gallery','Rafters','Pump'].includes(name))uniqueParts.push([name,values[0]])
    },
    load(){}
  })
  assert.deepEqual(detailed,build(null))
  assert.deepEqual(uniqueParts.map(([name])=>name).sort(),['Gallery','Pump','Rafters'])
  for(const [name,x] of uniqueParts)assert.ok(Math.abs(x-(name==='Gallery'?70:-160))<4)
  const gallery=detailed.obstacles.find(o=>o.x===70&&o.z===97)
  assert.ok(gallery.height>8)
  assert.ok(!blocked(70,103,detailed.obstacles))
  assert.deepEqual(used,new Set(scene.children.map(mesh=>mesh.name)))
})
