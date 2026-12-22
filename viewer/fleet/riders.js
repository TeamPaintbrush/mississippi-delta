import * as T from 'three'
import {box,round,mark} from './parts.js'
import {batchRigid} from '../town/batch.js'
import {bloom,beacon,contactShadow} from './road-light.js'
import {vehicle} from './vehicles.js'

// Road models for the district grid. Both match vehicle(): tail at -x, nose at +x,
// and update(time,speed,dt,night,lights,reduced,controls,wet).
const black=0x191c20,metal=0x687074,rubber=0x15171a
const lens=color=>new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:0})

// Motorcycle spec: [name, 'bike', paint, trim, agency, unit]. An agency makes it a police bike.
export function motorcycle(spec){
  const [name,,paint,trim,agency,unit]=spec
  const police=!!agency
  const root=new T.Group(),body=new T.Group()
  root.name=name;root.add(body)
  contactShadow(root)
  const wheels=[],lights=[],strobes=[]
  const head=lens(0xffe3aa),tail=lens(0xbd2224)
  for(const x of [-.78,.78]){
    const wheel=new T.Group()
    wheel.position.set(x,.34,0);root.add(wheel)
    round(wheel,rubber,0,0,0,.34,.13,'z')
    round(wheel,metal,0,0,.07,.2,.03,'z')
    box(wheel,metal,0,0,0,.6,.03,.04)
    batchRigid(wheel)
    wheels.push(wheel)
  }
  box(body,black,0,.58,0,1.1,.26,.2,.04)
  box(body,paint,.24,.84,0,.58,.3,.34,.08)
  box(body,black,-.2,.82,0,.62,.1,.3,.04)
  box(body,paint,-.78,.74,0,.5,.18,.3,.05)
  box(body,metal,.86,.7,.0,.05,.6,.06).rotation.z=-.38
  box(body,metal,.7,1.12,0,.06,.05,.9)
  box(body,head,1.02,.92,0,.07,.2,.26,.03)
  box(body,tail,-1.06,.8,0,.05,.09,.22,.02)
  // Rider: jacket, helmet and arms show from overhead.
  const jacket=police?0x1d2a3f:0x6a4a2c
  box(body,jacket,-.06,1.18,0,.46,.62,.44,.08).rotation.z=-.22
  box(body,police?0xf0ece0:0x38424a,.2,1.62,0,.32,.3,.34,.1)
  for(const s of [-1,1]){
    box(body,jacket,.42,1.18,s*.34,.7,.14,.14,.04).rotation.z=-.18
    box(body,black,-.18,.82,s*.2,.8,.14,.16,.04)
  }
  if(police){
    mark(body,agency,'#f6f0dc',-.7,.74,.19,.5,.16,0)
    mark(body,agency,'#f6f0dc',-.7,.74,-.19,.5,.16,Math.PI)
    mark(body,unit,'#122138',-.06,1.2,.24,.26,.14,0)
    mark(body,unit,'#122138',-.06,1.2,-.24,.26,.14,Math.PI)
    box(body,trim,-.78,.94,0,.4,.08,.46,.03)
    for(const s of [-1,1]){
      const m=lens(s>0?0x134dff:0xe72121)
      lights.push(m)
      strobes.push(bloom(body,m.color,-.78,.98,s*.18,1.8))
      box(body,m,-.78,.99,s*.17,.2,.07,.16,.02)
    }
  }
  batchRigid(body)
  function update(time,speed,dt,night,on,reduced,controls){
    for(const wheel of wheels)wheel.rotation.z-=speed*dt/.34
    head.emissiveIntensity=.14+night*1.85
    tail.emissiveIntensity=controls&&controls.brake?3.6:.2+night
    lights.forEach((m,i)=>{
      const strength=on?beacon(time,i,reduced):0
      m.emissiveIntensity=strength*3.8
      strobes[i].opacity=strength*.8
    })
  }
  return {root,update,width:2.3}
}

// Bus spec: [name, 'bus', paint, trim, agency]. A long body: tail -5.4, nose +5.4.
export function bus(spec){
  const [name,,paint,trim,agency]=spec
  const root=new T.Group(),body=new T.Group()
  root.name=name;root.add(body)
  contactShadow(root)
  const wheels=[],h=2.95,glass=0x263c50
  const head=lens(0xffe3aa),tail=lens(0xbd2224)
  box(body,paint,0,1.62,0,10.8,2.6,2.5,.08)
  box(body,black,0,.42,0,10.5,.3,2.3)
  box(body,trim,0,1.08,0,10.84,.2,2.54)
  for(const s of [-1,1]){
    for(let i=0;i<7;i++)box(body,glass,-4.1+i*1.35,1.95,s*1.255,1.05,.85,.03)
    box(body,glass,4.7,1.95,s*1.255,.7,.85,.03)
    box(body,0x1d2a30,3.55,1.5,s*1.265,1.1,1.5,.03)
    for(const x of [-3.5,3.5]){
      const wheel=new T.Group()
      wheel.position.set(x,.5,s*1.02);root.add(wheel)
      round(wheel,rubber,0,0,0,.5,.3,'z')
      round(wheel,metal,0,0,s*.16,.28,.03,'z')
      batchRigid(wheel)
      wheels.push(wheel)
    }
  }
  box(body,glass,5.43,2,0,.04,.95,2.2)
  box(body,0x232b30,5.43,3.0,0,.04,.28,1.6)
  mark(body,agency||'DELTA','#f2e9d0',5.46,3.0,0,1.4,.24,Math.PI/2)
  box(body,head,5.43,.86,.9,.04,.2,.4,.02)
  box(body,head,5.43,.86,-.9,.04,.2,.4,.02)
  box(body,tail,-5.43,.9,.95,.04,.26,.3,.02)
  box(body,tail,-5.43,.9,-.95,.04,.26,.3,.02)
  for(const x of [-2.4,.2])box(body,0xb9bdb8,x,h+.12,0,1.6,.22,1.2,.05)
  mark(body,agency||'DELTA TRANSIT','#f2e9d0',0,1.55,1.27,5.6,.62,0)
  mark(body,agency||'DELTA TRANSIT','#f2e9d0',0,1.55,-1.27,5.6,.62,Math.PI)
  batchRigid(body)
  function update(time,speed,dt,night,on,reduced,controls){
    for(const wheel of wheels)wheel.rotation.z-=speed*dt/.5
    head.emissiveIntensity=.14+night*1.85
    tail.emissiveIntensity=controls&&controls.brake?3.6:.2+night
  }
  return {root,update,width:11}
}

// One entry point for every road model, picked by the spec's kind.
export function roadVehicle(spec){
  return spec[1]==='bike'?motorcycle(spec):spec[1]==='bus'?bus(spec):vehicle(spec)
}
