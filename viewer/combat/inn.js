// The Bayou Motor Inn lockdown. The arena is the real town around the inn,
// shifted so the middle of its lot sits at the origin.
import * as T from 'three'
import {box} from '../fleet/parts.js'
import {vehicle,crewCars} from '../fleet/vehicles.js'
import {motelDoors,MOTEL_LOT,MOTEL_GATE,SIDE_GAP} from '../town/parcels.js'
import {blocked} from '../town/simulation.js'
import layout from '../town/layout.json' with {type:'json'}

export const ORIGIN={x:MOTEL_LOT.x,z:MOTEL_LOT.z-4}
const local=p=>({...p,x:p.x-ORIGIN.x,z:p.z-ORIGIN.z})
const lot=layout.lots.find(l=>l[5]==='Motel')
const half=MOTEL_LOT.w/2
export const gate=local(MOTEL_GATE)
const gapZ=SIDE_GAP.z-ORIGIN.z
// Room for the cars to wait outside the wall. The officer is held inside it.
export const innBounds={left:-32,right:32,back:-13.5,front:38}
export const doorways=motelDoors(lot).map(local)
export const entries=doorways.map(door=>({x:door.x+door.nx*.75,z:door.z+door.nz*.75,door}))
// The same doors upstairs, opening on to the walkway.
export const upstairs=doorways.map(door=>({...door,level:1}))
export const WALKWAY=3.14
// Wave one is out among the parked cars.
export const lotPosts=[[-15,1.5],[-6,2],[7,2],[15,1.5]].map(([x,z])=>({x,z}))
// Wave two comes out downstairs and holds the front of the inn.
const defenders=[1,4,8,11].map(i=>({...entries[i],hold:1}))
// Wave three fires down from the second floor.
const balcony=[0,2,3,5,7,10].map((n,i)=>{
  const door=upstairs[n]
  return {x:door.x+door.nx,z:door.z+door.nz,door,perch:true,gun:['Carbine','Service pistol','Revolver'][i%3]}
})
export const pick=wave=>wave===2?defenders:balcony
export const spots=[[-22,-8],[22,-8],[-8,-10],[8,-10],[-22,4],[22,4],[-10,1],[10,1],
  [-14,12],[14,12],[0,13],[-20,23],[20,23],[0,-10]].map(([x,z])=>({x,z}))
// One car bursts through the front gate, then one through each side gap.
export const cars=[
  {kind:0,x:gate.x,z:gate.z+8,heading:-Math.PI/2,wave:2,delay:.8,stop:19},
  {kind:2,x:-half-3,z:gapZ,heading:0,wave:3,delay:.5,stop:17},
  {kind:3,x:half+3,z:gapZ,heading:Math.PI,wave:3,delay:2.4,stop:17}
]
export const waves=[lotPosts.length,defenders.length,balcony.length]
export const rushRules=()=>({bounds:innBounds,entries,spots,cars,waves:waves.slice(1),ambushes:3,leg:2,
  stagger:.4,pick,resupply:'Resupply in the lot'})

export function inn(scene,solids){
  // Only what stands inside the arena matters to bullets and footsteps.
  const near=solids.filter(b=>Math.abs(b.x)<innBounds.right+b.w/2&&b.z>innBounds.back-4-b.d/2&&b.z<innBounds.front+b.d/2)
  const walls=[]
  // Sheriff's barriers across the three ways out. A charging car scatters them.
  const barriers=[]
  const barrier=(x,z,along)=>{
    const w=along?1.9:.5,d=along?.5:1.9
    const mesh=new T.Group()
    box(mesh,0xe9e2cd,0,.78,0,w,.34,d,.02)
    for(const s of [-1,1]){
      box(mesh,0xc4482f,along?s*.55:0,.78,along?0:s*.55,along?.34:w+.02,.36,along?d+.02:.34)
      box(mesh,0x3a3d3c,along?s*.82:0,.33,along?0:s*.82,.13,.66,.13)
    }
    mesh.position.set(x,0,z);scene.add(mesh)
    const wall={x,z,w,d,material:'wood',smash:'crate'}
    walls.push(wall)
    barriers.push({mesh,wall,home:{x,z}})
  }
  for(let i=-2;i<=1;i++)barrier(gate.x+(i+.5)*gate.w/4,gate.z,true)
  for(const x of [-half,half])for(const s of [-1,0,1])barrier(x,gapZ+s*2,false)
  const beacons=[-1,1].map(side=>{
    const light=new T.PointLight(side<0?0xff2822:0x254aff,0,16,2)
    light.position.set(gate.x+side*5,3,gate.z-1)
    scene.add(light)
    return light
  })
  // A door leaf and a dark room behind each painted door.
  const leaves=[...doorways,...upstairs].map(door=>{
    const frame=new T.Group()
    frame.position.set(door.x,door.level?WALKWAY-.04:0,door.z)
    frame.rotation.y=Math.atan2(door.nx,door.nz)
    const dark=new T.Group()
    box(dark,0x0e0c0b,0,1.14,.19,1.06,2.24,.02)
    const leaf=new T.Group()
    leaf.position.set(-.55,0,.22)
    box(leaf,0x295155,.55,1.14,0,1.1,2.26,.07)
    box(leaf,0xd9c08a,.94,1.12,.06,.09,.09,.07)
    frame.add(dark,leaf);scene.add(frame)
    dark.visible=leaf.visible=false
    return {door,dark,leaf}
  })
  const fleetCars=[]
  function vehicleModel(kind){
    const model=vehicle(crewCars[kind])
    const smoke=Array.from({length:6},()=>{
      const puff=new T.Mesh(new T.IcosahedronGeometry(.3,0),new T.MeshBasicMaterial({color:0x8d8a86,transparent:true,opacity:.45,depthWrite:false}))
      puff.visible=false;scene.add(puff)
      return puff
    })
    scene.add(model.root)
    return {...model,smoke}
  }
  function reset(){
    for(const p of barriers){
      Object.assign(p.wall,p.home,{shoved:false})
      p.mesh.position.set(p.home.x,0,p.home.z);p.mesh.rotation.set(0,0,0)
      p.flight=null
    }
    return near.concat(walls)
  }
  function setup(state){
    state.civilians.length=0
    const place=list=>list.map(i=>({...spots[i],taken:false}))
    state.pickups.splice(0,state.pickups.length,...place([2,3,4,5,11,12]))
    state.medical.supplies.splice(0,state.medical.supplies.length,...place([13,6,7,10]))
    Object.assign(state.player,{x:gate.x,z:gate.z-11,heading:Math.PI,ammo:state.player.gun.mag,reserve:state.player.gun.mag*3})
    state.protected=[]
    state.chase={hint:'Lockdown · Clear the parking lot'}
    for(const [i,a] of state.foes.entries()){
      const {x,z}=lotPosts[i%lotPosts.length]
      Object.assign(a,{x,z,heading:Math.atan2(state.player.x-x,state.player.z-z),cool:2.2+i*.5,morale:6})
    }
  }
  function step(state,dt,calm){
    const t=state.elapsed,clamp=n=>Math.max(0,Math.min(1,n)),player=state.player
    // The barriers may go, but the officer stays inside the lot.
    player.x=Math.max(-half+.5,Math.min(half-.5,player.x))
    player.z=Math.min(gate.z-4,player.z)
    for(const {door,dark,leaf} of leaves){
      let open=0
      for(const a of state.arrivals)if(a.door.x===door.x&&a.door.z===door.z&&!a.door.level===!door.level)open=Math.max(open,clamp((t-a.at+.2)/.3)*clamp((a.at+2.4-t)/.4))
      dark.visible=leaf.visible=open>0
      leaf.rotation.y=-1.9*open
    }
    beacons.forEach((light,i)=>light.intensity=calm?9:(Math.floor(t*3)+i)%2?30:3)
    for(const event of state.events){
      if(event.type!=='smash')continue
      const p=barriers.find(p=>p.wall===event.solid)
      if(p)p.flight={dx:event.dx,dz:event.dz,age:0}
    }
    for(const p of barriers){
      const f=p.flight
      if(!f||f.age>=.9)continue
      f.age+=dt
      p.mesh.position.x+=f.dx*7*dt;p.mesh.position.z+=f.dz*7*dt
      p.mesh.position.y=Math.max(0,Math.sin(Math.PI*f.age/.9)*1.6)
      p.mesh.rotation.x+=dt*7;p.mesh.rotation.z+=dt*5
    }
    for(const [i,car] of (state.cars??[]).entries()){
      const model=fleetCars[i]??=vehicleModel(car.kind)
      const stopped=['wreck','out','burning','burnt'].includes(car.mode)
      model.root.position.set(car.x,.04,car.z)
      model.root.rotation.set(0,-Math.atan2(car.dz,car.dx),stopped?-.04:0)
      model.root.visible=car.mode!=='parked'
      model.update(t,car.speed,dt,0,false,false)
      for(const [j,puff] of model.smoke.entries()){
        puff.visible=stopped
        const rise=(t*.6+j/6)%1
        puff.position.set(car.x+car.dx*1.6+Math.sin(j*2.1)*.5,.9+rise*2.2,car.z+car.dz*1.6+Math.cos(j*2.1)*.5)
        puff.scale.setScalar(.4+rise*1.4)
      }
    }
    state.chase.hint=state.police.clear?'Inn secured · Press Enter to lift the lockdown':
      ['Lockdown · Clear the parking lot','They are holding the inn · Push up','Second floor · Gunmen on the walkway'][state.wave-1]
  }
  function prepare(){}
  return {setup,prepare,step,reset}
}
