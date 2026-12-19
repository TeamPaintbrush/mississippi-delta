import {blastEffect} from './blast.js'
import * as T from 'three'
import {vehicle,crewCars} from '../fleet/vehicles.js'
import {box} from '../fleet/parts.js'
import {batchRigid} from '../town/batch.js'
import {makeProp,impacts} from './impacts.js'
import {cover,limits,missionCover} from './encounter.js'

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
  const props=missionCover(obstacles,1).filter(b=>b.barrel||b.strength).map(b=>{
    const mesh=makeProp(b)
    if(b.barrel){
      const band=new T.Mesh(new T.CylinderGeometry(.424,.424,.27,24),new T.MeshStandardMaterial({color:0xffc32a}))
      band.position.y=.69
      mesh.userData.band=band
      mesh.add(band)
    }
    scene.add(mesh)
    return mesh
  })
  function reset(stage){
    const solids=missionCover(obstacles,stage)
    const parts=(stage?solids:missionCover(obstacles,1)).filter(b=>b.barrel||b.strength)
    parts.forEach((b,i)=>{
      b.mesh=props[i]
      b.mesh.position.set(b.x,0,b.z)
      if(b.barrel){
        b.mesh.userData.restore()
        b.mesh.userData.band.visible=b.fuel
      }
      b.mesh.rotation.y=0
      b.mesh.visible=!!stage||b.material==='wood'
    })
    return solids
  }
  return reset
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
  const debris=impacts(scene,audio,reduced)
  let fire
  let index=0
  function emit(start,path,own,stage){
    for(const [i,end] of path.entries()){
      start=segment(start,end,own,stage,i>0)
    }
  }
  function segment(start,end,own,stage,reflected){
    const p=pool[index++%pool.length]
    const at=new T.Vector3(end.x,end.hit?.crouch ? .9 : 1.12,end.z)
    p.reflected=reflected;p.age=0;p.group.visible=true;p.at=at
    p.beam.material.opacity=1
    p.beam.position.lerpVectors(start,at,.5)
    const width=stage?.041:.022
    p.beam.scale.set(width,width,start.distanceTo(at))
    p.beam.lookAt(at)
    p.beam.material.color.setHex(reflected?0xff992e:own?0xffdf93:0xff7957)
    p.flash.position.copy(start)
    p.flash.visible=!reflected&&!reduced()
    for(const bit of p.bits){
      bit.scale.setScalar(1)
      bit.visible=!!((!stage&&end.wall)||end.hit)
      bit.material.color.setHex(end.hit?0xe8b370:0xffdc88)
      bit.userData.v=new T.Vector3(Math.random()-.5,Math.random()*.95,Math.random()-.5).multiplyScalar(2.7)
    }
    if(stage&&end.wall){
      debris.strike(end,at)
      if(end.broken)end.wall.mesh.visible=false
    }
    if(end.hit&&own)audio.chirp(890,.08,1.25,.7)
    if(reflected)return at
    light.position.copy(start)
    light.intensity=reduced()?0:stage?8:4
    if(!stage&&end.wall)audio.chirp(1450,.095,1.4,.59)
    return at
  }
  function tick(dt,drum){
    if(drum)fire??=blastEffect(scene,audio,reduced)
    fire?.tick(dt,drum)
    debris.tick(dt)
    light.intensity=Math.max(0,light.intensity-dt*58)
    for(const p of pool){
      if(!p.group.visible)continue
      p.age+=dt
      if(p.age>.28){p.group.visible=false;continue}
      p.flash.visible=!p.reflected&&!reduced()&&p.age<.08
      p.beam.material.opacity=Math.max(0,1-p.age*8)
      for(const bit of p.bits){
        bit.position.copy(p.at).addScaledVector(bit.userData.v,p.age)
        bit.position.y-=5*p.age*p.age
        bit.scale.setScalar(1-p.age/.28)
      }
    }
  }
  function burst(event,player){
    fire??=blastEffect(scene,audio,reduced)
    return fire.burst(event,player,debris)
  }
  return {tick,emit,burst,clear(){debris.clear();fire?.clear()}}
}
