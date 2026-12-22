import {officeExterior,inTransportBay,intakeDoor,transportBay} from './office.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {extendTown,buildingCount,drawMap} from './bayou.js'
import {region,blocks,streets} from './landing.js'
import {avenues,lanes,piers,crossingLots} from './crossing-plan.js'
import {advance,blocked} from './simulation.js'
import {clearLane,drive,exitPoint} from './patrol.js'
import layout from './layout.json' with {type:'json'}

test('districts connect on foot and both bridges cross the channel',()=>{
  const obstacles=layout.lots.slice(0,8).map(([,x,z,w,d])=>({x,z,w,d}))
  const {sites}=extendTown(new T.Group(),obstacles,()=>{},new T.MeshBasicMaterial())
  assert.equal(buildingCount,270)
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
      if(b>210)continue // The south road network is checked independently.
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

test('south causeway, every crossing lane, pier and lot are connected',()=>{
  const obstacles=[]
  extendTown(new T.Group(),obstacles,()=>{},new T.MeshBasicMaterial())
  const south=obstacles.filter(o=>o.z+o.d/2>=175)
  const clear=(x,z,angle)=>assert.ok(clearLane({w:5.55,d:2},x,z,south,[],angle),[x,z].join())
  for(const s of [-1,1]){
    for(const x of lanes)for(let z=x===46?190:430;z<=750;z++)clear(x+s*1.9,z,Math.PI/2)
    for(const z of avenues)for(let x=-434;x<=46;x++)clear(x,z+s*2,0)
  }
  for(const x of piers)for(let z=750;z<822;z++)assert.ok(!blocked(x,z,south))
  for(const l of crossingLots)assert.ok(blocked(l.x,l.z,south))
  assert.ok(blocked(53,277,south)&&blocked(-300,810,south))
  for(const [x,z] of [[46,211],[46,399],[-434,430],[-194,821]]){
    assert.equal(region(x,z),'Swamp Crossing')
    let transform,marker
    const ctx=new Proxy({
      setTransform(...values){transform=values},
      arc(u,v){marker=[u,v]}
    },{get:(obj,key)=>obj[key]??(()=>{})})
    drawMap({getContext:()=>ctx},{x,z})
    assert.deepEqual(marker,[x,z])
    const [scale,,,,tx,ty]=transform
    assert.ok(Math.abs(x*scale+tx-530)<520&&Math.abs(z*scale+ty-410)<400)
  }
})

test('local and regional maps share Bayou styling and keep the player visible',()=>{
  for(const p of [{x:0,z:0},{x:325,z:-36},{x:446,z:8},{x:46,z:288},{x:-194,z:821}]){
    for(const overview of [false,true]){
      const colors=new Set(),names=new Set()
      let marker
      const ctx=new Proxy({
        setTransform(a,b,c,d,e,f){this.project=(x,z)=>[a*x+e,d*z+f]},
        fillRect(){colors.add(this.fillStyle)},stroke(){colors.add(this.strokeStyle)},fillText(s){names.add(s)},
        arc(x,z){marker=this.project(x,z)}
      },{get:(obj,key)=>obj[key]??(()=>{})})
      drawMap({getContext:()=>ctx},p,overview)
      assert.ok(colors.has('#34433b')&&colors.has('#568592'))
      assert.equal(ctx.fillStyle,'#ffbc32')
      assert.ok(marker[0]>9&&marker[0]<1051&&marker[1]>9&&marker[1]<811)
      if(overview)for(const s of ['BAYOU MAIN STREET','CYPRESS LANDING','SWAMP CROSSING'])assert.ok(names.has(s))
    }
  }
})

test('Levee Road connects both towns and the Landing loop in both directions',()=>{
  const obstacles=[]
  extendTown(new T.Group(),obstacles,()=>{},new T.MeshBasicMaterial())
  for(const [,x,z] of blocks)assert.ok(blocked(x,z,obstacles))
  for(const [name,,[[a,b],[c,d]]] of streets){
    const angle=Math.atan2(d-b,c-a)
    for(let i=0;i<=100;i++){
      const x=a+(c-a)*i/100,z=b+(d-b)*i/100
      assert.ok(!blocked(x,z,obstacles))
      for(const s of [-1,1])assert.ok(clearLane({w:4.8,d:2},x-s*1.8*Math.sin(angle),z+s*1.8*Math.cos(angle),obstacles,[],angle),name+' '+[x,z])
    }
  }
  assert.ok(blocked(326,-42,obstacles))
  assert.ok(blocked(300,0,obstacles))
  const ctx=new Proxy({},{get:(obj,key)=>obj[key]??(()=>{})})
  for(const x of [245,315,379,380,498,360,260]){
    let scale
    ctx.setTransform=s=>scale=s
    drawMap({getContext:()=>ctx},{x,z:-36})
    assert.equal(region(x),x>=380?'Cypress Landing':x>265?'Levee Road':'Bayou Main Street')
    assert.equal(scale,x>=380?5.8:x>265?3.6:1.94)
  }
})

test('Blender parts resolve without changing access to town sites',async()=>{
  const {readFile}=await import('node:fs/promises')
  const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js')
  const bytes=await readFile(new URL('../public/delta-kit.glb',import.meta.url))
  const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'')
  const used=new Set()
  const uniqueParts=[]
  const repairs={Rafters:[],VineScreen:[],StormPatch:[]}
  const trailers=[]
  function build(kit){
    const obstacles=[]
    const {sites}=extendTown(new T.Group(),obstacles,()=>{},new T.MeshBasicMaterial(),[],undefined,kit)
    officeExterior(()=>{},()=>{},(x,z,w,d,height,material)=>obstacles.push({x,z,w,d,height,material}),kit?.place||(()=>{}))
    return {obstacles,sites:sites.map(({title,x,z})=>[title,x,z])}
  }
  const detailed=build({
    place(name,...values){
      assert.ok(values.every(v=>v===undefined||Number.isFinite(v)),name)
      const mesh=scene.getObjectByName(name)
      assert.ok(mesh?.geometry.getAttribute('color'),name)
      used.add(name)
      if(name==='SingleWide')trailers.push(values)
      if(Object.hasOwn(repairs,name))repairs[name].push(Math.round(values[0]))
      if(['Gallery','Pump'].includes(name))uniqueParts.push([name,values[0]])
    },
    load(){}
  })
  assert.deepEqual(detailed,build(null))
  assert.equal(trailers.length,3)
  for(const [x,,z,scale,,,angle] of trailers){
    const front=Math.round(Math.cos(angle))
    const at=(u,v)=>blocked(x+front*scale*u,z+front*v,detailed.obstacles)
    assert.ok(at(0,-1)&&at(-.85,3.4),'body and stairs are solid')
    assert.ok(!at(-.85,4.15)&&!at(2.9,2.5)&&!at(-3.3,2.5),'approach and both sides of steps are open')
  }
  assert.deepEqual(uniqueParts.map(([name])=>name).sort(),['Gallery','Pump'])
  const shotguns=[-119,-113,94]
  const ordered=xs=>xs.sort((a,b)=>a-b)
  assert.deepEqual(ordered(repairs.Rafters),[-160,...shotguns,395])
  assert.deepEqual(ordered(repairs.VineScreen),[...shotguns,397])
  assert.deepEqual(ordered(repairs.StormPatch),[-120,-112,95,393])
  for(const [name,x] of uniqueParts)assert.ok(Math.abs(x-(name==='Gallery'?70:-160))<4)
  const gallery=detailed.obstacles.find(o=>o.x===70&&o.z===97)
  assert.ok(gallery.height>8)
  assert.ok(!blocked(70,103,detailed.obstacles))
  assert.deepEqual(used,new Set(scene.children.map(mesh=>mesh.name)))
})

test('cruisers can pass and stop at both sides of Bayou Quick Mart',()=>{
  const obstacles=[]
  extendTown(new T.Group(),obstacles,()=>{},new T.MeshBasicMaterial())
  for(const side of [-1,1]){
    const car={x:149+side*2.85,z:-8,w:5,d:2,speed:0,angle:-Math.PI/2}
    for(const z of [-19.13,-24.87]){
      assert.ok(!clearLane(car,149,z,obstacles,[]),'island blocks vehicle')
      assert.ok(exitPoint({...car,z},obstacles,[]),'driver can step out')
      assert.ok(blocked(149,z,obstacles))
    }
    drive(car,{steer:0,throttle:1},3.5,obstacles,[])
    assert.ok(car.z< -28,'clear from Main Street through the pump lane')
  }
  for(const x of [126.1,131.9])assert.ok(clearLane({w:5,d:2},x,-19,obstacles,[],Math.PI/2))
  for(let z=-11;z>=-17;z-=.25)assert.ok(!blocked(138,z,obstacles),'clear path to shop')
  for(const x of [135.12,140.88])assert.ok(blocked(x,-16.68,obstacles))
})

test('west intake allows a straight cruiser approach, unloading and a walk to booking',()=>{
  const obstacles=[{x:-30,z:-15,w:12,d:10},{x:-37,z:-7.9,w:.65,d:.65}]
  officeExterior(()=>{},()=>{},(x,z,w,d)=>obstacles.push({x,z,w,d}),()=>{})
  for(const x of [-42.54,transportBay.x]){
    const car={x,z:-4,w:5,d:2,angle:-Math.PI/2,speed:0}
    drive(car,{steer:0,throttle:1},2.2,obstacles,[])
    assert.ok(car.z< -15&&car.z> -16)
    assert.equal(inTransportBay(car),x===transportBay.x)
    const exit=exitPoint(car,obstacles,[])
    assert.ok(exit)
    if(!inTransportBay(car))continue
    for(let z=exit.z;z< -11.6;z+=.1)assert.ok(!blocked(exit.x,z,[car,...obstacles]))
    for(let u=exit.x;u<intakeDoor.x;u+=.1)assert.ok(!blocked(u,-11.6,[car,...obstacles]))
    for(let z=-11.6;z>=intakeDoor.z;z-=.1)assert.ok(!blocked(intakeDoor.x,z,[car,...obstacles]))
    assert.ok(!inTransportBay({...car,x:-37.7}),'too close to intake door')
    assert.ok(!inTransportBay({...car,angle:0}),'sideways parking')
  }
})

test('wetland planting leaves both bridge decks and the full Swamp Trail clear',()=>{
  const obstacles=[]
  extendTown(new T.Group(),obstacles,()=>{},new T.MeshBasicMaterial())
  for(const [x,z] of [[-50,70],[52,67]]){
    for(const sign of [-1,1]){
      const car={x,z:z-16*sign,angle:sign*Math.PI/2,w:5,d:2,speed:0}
      drive(car,{steer:0,throttle:1},5,obstacles,[])
      assert.ok(sign*(car.z-z)>15,'crossing at '+x)
    }
  }
  const points=layout.roads.find(([name])=>name==='Swamp trail')[2]
  const walker={x:points[0][0],z:points[0][1]}
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[a,b]=points[i]
    const length=Math.hypot(a-x,b-z)
    advance(walker,{x:a-x,z:b-z,run:true},length/3,obstacles)
    assert.ok(Math.hypot(walker.x-a,walker.z-b)<.01,'walk to '+[a,b])
    for(let j=0;j<=10;j++){
      assert.ok(clearLane({w:5,d:2},x+(a-x)*j/10,z+(b-z)*j/10,obstacles,[],Math.atan2(b-z,a-x)), 'cruiser segment '+i)
    }
  }
})
