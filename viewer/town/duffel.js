import {locker} from './run-save.js'
import * as T from 'three'
import {box,mark} from '../fleet/parts.js'

export function duffel(scene){
  const body=new T.Group()
  scene.add(body)
  const dark=0x272c2b
  box(body,0xaf5928,0,0,0,.7,.34,.33,.09)
  box(body,dark,0,-.12,0,.69,.11,.34,.04)
  box(body,dark,0,.17,0,.61,.014,.025)
  const zip=box(body,0xeabb72,-.28,.19,0,.045,.015,.035)
  for(const i of [-1,1]){
    box(body,dark,i*.206,0,0,.05,.355,.35,.035)
    box(body,0x854223,i*.343,-.016,0,.08,.23,.26,.035)
    mark(body,'DELTA','#ffdf9a',0,.025,i*.168,.27,.08,i<0?Math.PI:0)
  }
  const strap=new T.Mesh(new T.TorusGeometry(.34,.022,6,28,Math.PI),new T.MeshStandardMaterial({color:dark}))
  body.add(strap)
  body.traverse(o=>o.castShadow=true)
  const cash=box(scene,0x799963,0,0,0,.2,.09,.14)
  box(cash,0xf8dbad,0,0,0,.05,.1,.15)
  const parcel=box(scene,0xbd9660,0,0,0,.28,.18,.21,.025)
  box(parcel,0x514237,0,0,0,.08,.184,.214)
  const position=new T.Vector3()
  return ({bag,task,player,car},pivot,t)=>{
    const stowing=task?.to==='trunk'||task?.to==='station'
    const lift=task?.to==='carried'
    const p=task?.progress??0
    const travel=lift?T.MathUtils.smoothstep(p,bag.cash?.12:.47,1):
      stowing?1-T.MathUtils.smoothstep(p,.17,.73):task?1-T.MathUtils.smoothstep(p,0,1):Number(bag.location==='carried')
    body.visible=bag.location==='ground'||bag.location==='carried'
    const full=bag.cash?1:lift?T.MathUtils.smoothstep(p,.15,.43):0
    for(const [i,item] of [cash,parcel].entries()){
      item.visible=body.visible&&!bag.cash&&full<1
      item.position.set(bag.x+(i?1:-1)*.58*(1-full),.1+.24*Math.sin(full*Math.PI),bag.z)
    }
    body.scale.set(1,.63+.37*full,.8+.2*full)
    zip.position.x=-.28+.56*(bag.cash?1:T.MathUtils.smoothstep(p,.33,.56))
    const bob=Math.sin(t*10)*Math.min(1,player.pace)*.04
    const held=pivot.localToWorld(position.set(.14,.99+bob,-.26))
    body.position.set(bag.x,.12+.06*full,bag.z)
    if(stowing)body.position.set(car.x-2.02,1.12,car.z)
    if(task?.to==='station')body.position.set(locker.x,1,locker.z+.4)
    if(task?.to==='ground')body.position.set(player.x,.18,player.z)
    body.position.lerp(held,travel)
    if(task)body.position.y+=Math.sin(travel*Math.PI)*.39
    if(stowing)body.scale.multiplyScalar(1-T.MathUtils.smoothstep(p,.68,.83))
    body.rotation.set(0,pivot.rotation.y*travel,(-.24+bob)*travel)
    strap.scale.y=.36+travel*1.38
    strap.rotation.x=.56*travel
  }
}
