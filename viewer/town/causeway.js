import * as T from 'three'
import {box,round,mark} from '../fleet/parts.js'
import {vehicle,fleet} from '../fleet/vehicles.js'
import {road,checkpoint,finish} from './run.js'
import {batchRigid} from './batch.js'

export function causeway(scene){
  scene.background=new T.Color(0xf1ac7a)
  scene.fog=new T.FogExp2(0xc59777,.038)
  scene.add(new T.HemisphereLight(0xffedd3,0x8a9eb5,1.55))
  const sun=new T.DirectionalLight(0xffbe79,3)
  scene.add(sun,sun.target)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15,far:65})
  sun.shadow.mapSize.set(1024,1024)
  sun.shadow.normalBias=.025
  const land=new T.Group()
  scene.add(land)
  const water=box(scene,0x355554,10,-.43,0,170,.1,140)
  water.material.roughness=.25
  let seed=71
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  for(let i=0;i<1300;i++)
    box(land,rand()<.7?0x577069:0xb3916b,rand()*100-35,-.37,rand()*60-23,rand()*1.3,.01,.042)
  for(let i=0;i<205;i++){
    const x=rand()*104-36,z=rand()*60-23
    if(Math.abs(z)<5||Math.abs(z-road(x,true))<4||z>0&&z<road(x+5,true)+11)continue
    const h=4+rand()*9
    round(land,0x403730,x,h/2-.6,z,.34,h,'y',.13)
    round(land,0x524433,x,.05,z,.77,1.5,'y',.28)
    for(let j=0;j<4;j++){
      const a=x+rand()*3-1.5,b=z+rand()*3-1.5
      round(land,j%2?0x465336:0x364632,a,h-j*.59,b,1+rand(),1.7,'y',.7)
      for(let k=0;k<4;k++)
        box(land,0x747453,a+rand()*2-1,h-j*.59-1.6,b+rand()*2-1,.09,1+rand()*3,.08)
    }
  }
  box(land,0x575449,10,-.28,0,110,.56,7.4)
  for(let x=-30;x<62;x+=3)box(land,0xe6b557,x,.008,0,1.65,.012,.12)
  for(const sign of [-1,1]){
    box(land,0xdbccab,10,.008,sign*3.18,110,.012,.08)
    for(let x=-25;x<58;x+=4){
      box(land,0x776859,x,.3,sign*3.64,.14,.65,.14)
      box(land,0xf2ac4f,x,.64,sign*3.64,.15,.1,.15)
    }
  }
  for(let x=0;x<36;x+=.5){
    const z=road(x,true),next=road(x+.5,true)
    const yaw=-Math.atan2(next-z,.5)
    box(land,0x876643,x+.25,-.29,(z+next)/2,.93,.62,5).rotation.y=yaw
    if(x%2===0&&z>3)for(const side of [-1,1]){
      const edge=z+side*2.25/Math.cos(yaw)
      if(edge>3.7)round(land,0x72583e,x,.05,edge,.12,1.45)
    }
  }
  for(const [x,z,text] of [[-2,-3,'PATROL  →'],[-2,3,'SWAMP  →'],[finish,-3,'LANDING']]){
    box(land,0x6c5742,x,1,z,.13,2,.13)
    box(land,0x163f39,x,2,z,2.45,.72,.1)
    mark(land,text,'#fff1c9',x,2,z+.06,2.23,.56,0)
  }
  for(let i=-2;i<=2;i++){
    round(land,0xe47629,checkpoint-1, .36,i*1.35,.27,.72,'y',.05)
    round(land,0xffffff,checkpoint-1,.4,i*1.35,.158,.113,'y',.125)
  }
  land.children.forEach(n=>n.castShadow=true)
  batchRigid(land)
  const patrol=vehicle(fleet[1])
  patrol.root.position.set(checkpoint+.5,0,0)
  patrol.root.rotation.y=1.29
  scene.add(patrol.root)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  return (x,time,dt)=>{
    sun.position.set(x+9,11,-8);sun.target.position.x=x
    patrol.update(time,0,dt,.6,true,reduced)
  }
}
