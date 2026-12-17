import * as T from 'three'
import {box,round} from '../fleet/parts.js'
import {batchRigid} from '../town/batch.js'

export function makeProp(b){
  const g=new T.Group()
  if(b.barrel){
    const shell=new T.Mesh(new T.CylinderGeometry(.418,.418,1.22,32,12),
      new T.MeshStandardMaterial({color:0xa44029,metalness:.35,roughness:.5}))
    shell.position.y=.66
    const geometry=shell.geometry,positions=geometry.attributes.position
    const original=positions.array.slice()
    g.userData.restore=()=>{
      positions.array.set(original)
      positions.needsUpdate=true
      geometry.computeVertexNormals()
    }
    g.userData.dent=(at,power)=>{
      const local=shell.worldToLocal(at.clone())
      const vertex=new T.Vector3()
      for(let i=0;i<positions.count;i++){
        vertex.fromBufferAttribute(positions,i)
        const distance=vertex.distanceTo(local)
        if(distance>.19)continue
        const radial=Math.max(.33,Math.hypot(vertex.x,vertex.z)-power*.08*(1-distance/.19)**2)
        vertex.y=0
        vertex.setLength(radial)
        positions.setXYZ(i,vertex.x,positions.getY(i),vertex.z)
      }
      positions.needsUpdate=true
      geometry.computeVertexNormals()
    }
    // Add after batching so the cylinder can deform independently.
    g.userData.shell=shell
    for(const y of [.08,.41,.94,1.27])round(g,0x434746,0,y,0,.43,.055)
    round(g,0x292723,.21,1.31,0,.074,.03)
    box(g,0xdec89c,0,.69,.412,.24,.24,.025).rotation.z=Math.PI/4
  }else if(b.material==='glass'){
    const pane=new T.MeshPhongMaterial({color:0x98d7df,transparent:true,opacity:.53,depthWrite:false})
    box(g,pane,0,.97,0,b.w,1.84,b.d)
    for(const side of [-1,1]){
      box(g,0x425556,side*.93,.97,0,.05,1.88,.13)
      box(g,0xe4eee4,side*.48,1.21,.066,.13,.91,.01).rotation.z=-.46
    }
    box(g,0xd2e2dd,0,1.89,0,1.91,.035,.13)
  }else{
    box(g,0x875f3d,0,.69,0,1.1,1.28,1.15)
    for(const side of [-1,1]){
      for(const y of [.18,1.25])box(g,0xb58b5c,0,y,.59*side,1.11,.125,.044)
      box(g,0x544434,.43*side,.69,0,.057,1.32,1.2)
      box(g,0xad855c,0,.681,.59*side,1.37,.103,.041).rotation.z=side*.75
    }
    for(let j=-2;j<=2;j++)box(g,j%2?0x947953:0xa67b50,j*.212,1.337,0,.201,.018,1.14)
  }
  batchRigid(g)
  if(b.barrel)g.add(g.userData.shell)
  return g
}

const profiles={
  metal:{color:0xffbd49,mark:0x201e1c,shape:[.023,.025,.22],hz:1680,cut:3700},
  wood:{color:0xe2a25c,mark:0x40200f,shape:[.048,.035,.26],hz:133,cut:940},
  glass:{color:0xb3f4ff,mark:0x98ccdc,shape:[.086,.024,.15],hz:3210,cut:7400},
  concrete:{color:0xc5bda9,mark:0x514b43,shape:[.086,.068,.095],hz:208,cut:2100}
}

export function impacts(scene,audio,reduced){
  const marks=[],shards=[]
  let nextMark=0,nextShard=0
  // Dark puncture and chipped rim share a transform, including on moving drums.
  const hole=new T.CircleGeometry(.61,9)
  const core=new T.MeshBasicMaterial({color:0x0d0c0a,side:T.DoubleSide})
  const disc=new T.CircleGeometry(1,9),chip=new T.BoxGeometry(),sliver=new T.TetrahedronGeometry(1)
  function pooled(list,index,geometry){
    if(!list[index])list[index]=new T.Mesh(geometry,new T.MeshBasicMaterial({side:T.DoubleSide}))
    const mesh=list[index]
    scene.add(mesh)
    mesh.visible=true
    mesh.geometry=geometry
    return mesh
  }
  function strike(p,at){
    const b=p.wall,m=b.material,style=profiles[m]
    audio.noise(m==='glass'?.35:.14,style.cut,.54*p.power)
    audio.chirp(style.hz,m==='metal'?.24:.12,1.3,.58)
    if(p.bounce)audio.chirp(2850,.31,2,.18)
    if(b.barrel)b.mesh.userData.dent(at,p.power)
    const mark=pooled(marks,nextMark++%192,disc)
    if(!mark.children.length){
      const center=new T.Mesh(hole,core)
      center.position.z=.007
      mark.add(center)
    }
    mark.children[0].visible=!p.broken
    mark.material.color.setHex(style.mark)
    mark.position.copy(at)
    if(p.broken){
      // Scattered slivers remain on the pavement after the pane or crate falls.
      mark.rotation.set(-Math.PI/2,0,Math.random()*Math.PI)
      mark.position.y=.079
      mark.scale.set(.24,.046,1)
    }else{
      const gap=b.height>2?.27:b.car?.085:.025
      mark.position.x+=p.nx*gap;mark.position.z+=p.nz*gap
      mark.rotation.set(0,Math.atan2(p.nx,p.nz),0)
      mark.scale.set(m==='wood'?.055:.104,m==='wood'?.16:.092,1)
      if(b.mesh)b.mesh.attach(mark)
    }
    const count=p.broken?26:p.bounce?17:10
    for(let i=0;i<count;i++){
      const bit=pooled(shards,nextShard++%144,m==='glass'?sliver:chip)
      bit.position.copy(at)
      bit.material.color.setHex(style.color).multiplyScalar(.62+Math.random()*.5)
      const speed=p.power*(m==='metal'?5:2.8)
      const vx=p.broken?p.dx:p.nx,vz=p.broken?p.dz:p.nz
      const v=new T.Vector3(vx*.65+Math.random()-.5,Math.random()*.84,vz*.65+Math.random()-.5).multiplyScalar(speed)
      bit.scale.set(...style.shape).multiplyScalar((.65+Math.random())*(p.broken?1.45:1))
      bit.lookAt(at.clone().add(v))
      bit.userData={v,spark:m==='metal',life:(m==='metal'?.29:1.1)*(.6+Math.random()*.6)}
      if(reduced()&&m==='metal')bit.material.color.multiplyScalar(.45)
    }
  }
  function tick(dt){
    for(const bit of shards){
      if(!bit.visible)continue
      const d=bit.userData
      d.life-=dt
      if(d.life<=0){bit.visible=false;continue}
      d.v.y-=9.81*dt
      bit.position.addScaledVector(d.v,dt)
      if(bit.position.y<.09){
        bit.position.y=.09;d.v.y*=-.28;d.v.x*=.6;d.v.z*=.6
      }else if(!d.spark)bit.rotateX(dt*11)
      if(d.life<.14)bit.scale.multiplyScalar(Math.max(0,1-dt/.14))
    }
  }
  function clear(){
    nextMark=0
    for(const obj of [...marks,...shards])obj.visible=false
  }
  return {strike,tick,clear}
}
