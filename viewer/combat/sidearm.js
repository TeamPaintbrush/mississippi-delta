import * as T from 'three'
import {box,round} from '../fleet/parts.js'
import {ammoSpots} from './handling.js'

// Local +Z points downrange. Slide and magazine move independently of the grip.
export function sidearm(parent,cool){
  const body=new T.Group(),slide=new T.Group()
  parent.add(body);body.add(slide)
  box(body,0x191d21,0,.001,0,.041,.128,.053,.005).rotation.x=-.2
  box(body,0x292c30,0,.044,.064,.043,.038,.193,.004)
  const top=box(slide,0x333940,0,.078,.066,.047,.04,.214,.004)
  for(const s of [-1,1]){
    box(slide,0x151718,.015*s,.103,-.028,.01,.011,.014)
    for(let i=0;i<5;i++)box(slide,0x202326,.024*s,.078,-.032+i*.007,.002,.031,.003)
  }
  box(slide,0xafac95,0,.103,.153,.006,.011,.01)
  round(body,0x141719,0,.077,.15,.013,.055,'z')
  const mag=box(body,0x15181b,0,-.062,-.012,.046,.03,.06,.003)
  round(body,0x232528,0,.018,.124,.019,.077,'z')
  const lens=round(body,0x999999,0,.018,.164,.016,.004,'z')
  const beam=new T.SpotLight(cool?0xc6e7ff:0xffdc98,0,15,.28,.58,1.35)
  body.add(beam,beam.target)
  beam.position.set(0,.02,.17);beam.target.position.set(0,-.19,1)
  function pose(a,hand,angle,reload){
    const g=a.gun
    body.position.copy(hand)
    body.rotation.x=angle
    body.scale.z=g.length
    top.material.color.setHex(g.color)
    const locked=!a.ammo&&(!a.reload||a.reload>.14)
    slide.position.z=locked?-.052:-.044*Math.sin(Math.PI*a.kick/.145)
    mag.position.y=-.062-.135*reload
    mag.visible=reload<.98
    const on=a.light&&a.raised===1&&!a.reload&&a.hp>0
    lens.material.emissive.setHex(on?0xfff5df:0)
    beam.intensity=on?56:0
    return body.localToWorld(new T.Vector3(0,.077,.18))
  }
  return {pose,slide,mag,beam}
}

export function supplies(scene,audio){
  function ammoBox([x,z]){
    const g=new T.Group()
    g.position.set(x,.06,z)
    box(g,0x384936,0,.14,0,.61,.28,.35,.03)
    box(g,0xb58a43,0,.29,0,.64,.055,.37)
    for(const i of [-1,0,1])box(g,0xffdc90,.12*i,.327,0,.06,.018,.24)
    scene.add(g)
    return g
  }
  const boxes=ammoSpots.map(ammoBox)
  const brass=Array.from({length:36},()=>{
    const mesh=round(scene,0xe6b257,0,0,0,.015,.056)
    mesh.visible=false
    return {mesh,v:new T.Vector3(),age:0}
  })
  let index=0
  function eject(muzzle,a){
    const c=brass[index++%brass.length],s=Math.sin(a.heading),z=Math.cos(a.heading)
    c.mesh.visible=true;c.age=0;c.bounces=0
    c.mesh.position.copy(muzzle).addScaledVector(new T.Vector3(s,0,z),-.16)
    const speed=1.35+a.gun.impulse*.48+Math.random()*.42
    c.v.set(-z*speed-s*.7,1.27,s*speed-z*.7)
  }
  function tick(dt,pickups){
    // Boxes follow their pickups, which can move and outnumber the street's three.
    pickups.forEach((p,i)=>{
      boxes[i]??=ammoBox([p.x,p.z])
      boxes[i].position.x=p.x;boxes[i].position.z=p.z
      boxes[i].visible=!p.taken
    })
    for(const c of brass){
      if(!c.mesh.visible)continue
      c.age+=dt
      if(c.age>9){c.mesh.visible=false;continue}
      if(c.bounces>=3)continue
      const p=c.mesh.position
      c.v.y-=9.81*dt
      p.addScaledVector(c.v,dt)
      c.mesh.rotation.x+=dt*19
      const floor=Math.abs(p.z)>5.45?.24:.076
      if(p.y<floor){
        p.y=floor;c.v.y*=-.34;c.v.x*=.56;c.v.z*=.56
        if(!c.bounces)audio.chirp(2640+Math.random()*410,.09,.46,.8)
        if(++c.bounces===3)c.mesh.rotation.x=Math.PI/2
      }
    }
  }
  return {tick,eject,clear(){for(const c of brass)c.mesh.visible=false}}
}
