import * as T from 'three'
import {vehicle,crewCars} from '../fleet/vehicles.js'
import {box} from '../fleet/parts.js'
import {batchRigid} from '../town/batch.js'
import {cover,limits} from './encounter.js'

export function street(scene,world){
  for(const v of [world.pickup,world.wagon,world.courier])v.visible=false
  const obstacles=world.obstacles.filter(b=>b.w>.35&&b.d>.35)
  const decor=new T.Group()
  scene.add(decor)
  for(const b of cover){
    if(b.car){
      const {root}=vehicle(crewCars[3])
      root.scale.x=.83
      root.position.set(b.x,.05,b.z)
      scene.add(root)
    }else{
      const n=Math.round(b.w/1.15)
      for(let i=0;i<n;i++){
        const x=b.x+(i-(n-1)/2)*1.15
        box(decor,0x875f3d,x,.69,b.z,1.1,1.28,1.15)
        for(const side of [-1,1]){
          for(const y of [.18,1.25])box(decor,0xb58b5c,x,y,b.z+.59*side,1.11,.125,.044)
          for(const u of [-.43,.43])box(decor,0x544434,x+u,.69,b.z, .057,1.32,1.2)
          box(decor,0xad855c,x,.681,b.z+.59*side,1.37,.103,.041).rotation.z=side*.75
        }
        for(let j=-2;j<=2;j++)box(decor,j%2?0x947953:0xa67b50,x+j*.212,1.337,b.z,.201,.018,1.14)
      }
    }
    obstacles.push(b)
  }
  for(const x of [limits.left-.6,limits.right+.6]){
    for(let z=-7.7;z<6;z+=2.95){
      box(decor,0x777671,x,.41,z,.49,.78,2.78,.07)
      for(let j=-2;j<=2;j++)box(decor,0xbc6433,x,.812,z+j*.54,.48,.035,.27)
    }
  }
  batchRigid(decor)
  return obstacles
}

export function ballistics(scene,audio,reduced){
  const pool=Array.from({length:10},()=>{
    const group=new T.Group()
    const beam=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({transparent:true,depthWrite:false}))
    const flash=new T.Mesh(new T.OctahedronGeometry(.13),new T.MeshBasicMaterial({color:0xffdc94}))
    const bits=Array.from({length:6},()=>new T.Mesh(new T.BoxGeometry(.034,.034,.034),new T.MeshBasicMaterial()))
    group.add(beam,flash,...bits);group.visible=false;scene.add(group)
    return {group,beam,flash,bits,age:1}
  })
  const light=new T.PointLight(0xffb662,0,3.3)
  scene.add(light)
  let index=0
  function emit(start,end,own,pitch){
    const p=pool[index++%pool.length]
    const at=new T.Vector3(end.x,end.hit?.crouch ? .9 : 1.12,end.z)
    p.age=0;p.group.visible=true;p.at=at
    p.beam.position.lerpVectors(start,at,.5)
    p.beam.scale.set(.022,.022,start.distanceTo(at))
    p.beam.lookAt(at)
    p.beam.material.color.setHex(own?0xffdf93:0xff7957)
    p.flash.position.copy(start)
    for(const bit of p.bits){
      bit.visible=!!(end.wall||end.hit)
      bit.material.color.setHex(end.hit?0xe8b370:0xffdc88)
      bit.userData.v=new T.Vector3(Math.random()-.5,Math.random()*.95,Math.random()-.5).multiplyScalar(2.7)
    }
    light.position.copy(start)
    light.intensity=reduced()?0:4
    const gain=own?1:Math.max(.23,.74-start.distanceTo(at)*.032)
    audio.noise(.076,4200*pitch,.49*gain)
    audio.noise(.27,540*pitch,.86*gain)
    audio.chirp(155*pitch,.16,2.6*gain,.37)
    if(end.wall)audio.chirp(1450,.095,1.4,.59)
    if(end.hit&&own)audio.chirp(890,.08,1.25,.7)
  }
  function tick(dt){
    light.intensity=Math.max(0,light.intensity-dt*58)
    for(const p of pool){
      if(!p.group.visible)continue
      p.age+=dt
      if(p.age>.28){p.group.visible=false;continue}
      p.flash.visible=!reduced()&&p.age<.08
      p.beam.material.opacity=Math.max(0,1-p.age*8)
      for(const bit of p.bits){
        bit.position.copy(p.at).addScaledVector(bit.userData.v,p.age)
        bit.position.y-=5*p.age*p.age
        bit.scale.setScalar(1-p.age/.28)
      }
    }
  }
  return {tick,emit}
}
