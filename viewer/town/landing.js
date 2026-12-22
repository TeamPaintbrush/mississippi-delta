import * as T from 'three'
import {cypress} from './wetlands.js'

export const limit=380
export const region=(x,z=0)=>z>210?'Swamp Crossing':x>=limit?'Cypress Landing':x>265?'Levee Road':'Bayou Main Street'
export const streets=[
  ['Levee Road',10,[[265,-36],[limit,-36]]],
  ['Landing Avenue',10,[[limit,-36],[486,-36]]],
  ['Mill Street',8,[[410,-41],[410,12]]],
  ['Ferry Street',8,[[482,-41],[482,12]]],
  ['Willow Lane',8,[[410,8],[482,8]]]
]
export const blocks=[
  ['Downtown',424,-52,13,11,'LANDING DRUG'],
  ['Downtown',438,-53,13,13,'DRY GOODS'],
  ['Downtown',453,-52,14,11,'CATFISH CAFÉ'],
  ['Old neighborhood',394,-54,10,12,'House'],
  ['Old neighborhood',393,-17,9,12,'House','vacant'],
  ['Old neighborhood',427,-17,11,12,'House'],
  ['Old neighborhood',449,-16,9,13,'House'],
  ['Old neighborhood',465,-13,9,10,'House','vacant'],
  ['Old neighborhood',438,26,11,11,'House'],
  ['Old neighborhood',464,27,12,12,'House']
]

export function landing(root,part,lit,label,obstacles,place,water){
  // Keep the expanded playable bounds tight against the levee and town.
  part(450,-.32,-22,240,.5,260,0x566345)
  const cut=new T.InstancedMesh(new T.BoxGeometry(38,.06,130),water,1)
  cut.position.set(326,-.04,-36)
  root.add(cut)
  for(const side of [-1,1]){
    const z=-36+side*5.45
    part(326,.76,z,41,.25,.18,0x928e83)
    obstacles.push({x:326,z,w:41,d:.22,height:1})
    obstacles.push({x:326,z:-36+side*35,w:38,d:59,height:0})
    for(let x=306;x<=346;x+=4){
      part(x,.4,z,.24,.86,.25,0x534942)
      part(x,.8,z,.27,.1,.24,0xeeb057)
    }
    for(let x=288;x<529;x+=6){
      const b=-36+side*(x<380?13+5*Math.sin(x):67+9*Math.sin(x))
      cypress(place,x,b,.82+.23*Math.cos(x),x)
      obstacles.push({x,z:b,w:.6,d:.6,height:1})
    }
    for(const [a,b] of [[380,406],[414,478]]){
      for(let x=a+1;x<b;x+=2)part(x,.06,-36+side*6.5,1.98,.2,3,0x969692)
      part((a+b)/2,.12,-36+side*5.1,b-a,.18,.2,0xbab4a7)
    }
    for(const [a,b] of [[266,404],[416,476]]){
      part((a+b)/2,.044,-36+side*.14,b-a,.01,.1,0xe7ae52)
      part((a+b)/2,.044,-36+side*4.65,b-a,.01,.12,0xdddac9)
    }
  }
  for(const x of [405,415,477])for(let z=-40;z<=-32;z++)
    part(x,.05,z,1.8,.012,.48,0xdedbc9)
  for(const x of [410,482])for(const side of [-1,1])
    part(x+side*5,.05,-12,2,.14,32,0x898883)
  part(469,.001,-53,16,.06,18,0x484951)
  for(let x=463;x<=475;x+=3)part(x,.04,-58,.1,.01,5,0xd8ceb0)
  for(const [x,title] of [[269,'CYPRESS LANDING  →'],[limit,'CYPRESS LANDING']]){
    for(const dx of [-1.6,1.6])part(x+dx,1,-42.6,.12,2,.12,0x655341)
    label(title,x,2,-42.5,4.8,1,{bg:'#204c45',rotation:0})
  }
  // Shared soft light pools stay inexpensive even with the whole block visible.
  return streetLights(root,part,lit,obstacles,[388,402,421,438,455,473,486].flatMap(x=>[-1,1].map(s=>[x,-36+s*5.55,s])))
}
export function streetLights(root,part,lit,obstacles,positions){
  const data=new Uint8Array(64*64*4)
  for(let i=0;i<4096;i++){
    const r=Math.hypot(i%64-31.5,Math.floor(i/64)-31.5)/32
    data.set([255,255,255,255*Math.max(0,1-r)**2],i*4)
  }
  const map=new T.DataTexture(data,64,64)
  map.needsUpdate=true
  const materials=[0xffad58,0x789aff].map(color=>new T.MeshBasicMaterial({
    color,map,transparent:true,depthWrite:false,blending:T.AdditiveBlending
  }))
  const pool=new T.PlaneGeometry(16,19)
  for(const [x,z,s] of positions){
    part(x,2.4,z,.13,4.8,.13,0x282e39)
    part(x,4.8,z-s,.14,.14,2.1,0x282e39)
    lit(x,4.67,z-s*2,.55,.18,.73)
    obstacles.push({x,z,w:.2,d:.2,height:1})
    const halo=new T.Mesh(pool,materials[s===1&&x%2?1:0])
    halo.rotation.x=-Math.PI/2
    halo.position.set(x,.23,z-s*2)
    root.add(halo)
  }
  return (night,rain)=>materials.forEach(m=>m.opacity=night*(.36+.25*rain))
}
