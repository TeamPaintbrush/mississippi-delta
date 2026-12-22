import * as T from 'three'

// The town's spotlight lights walls. These soft footprints keep both beams
// visible from the overhead camera without adding lights per passing car.
function falloff(beam){
  const pixels=new Uint8Array(64*64*4)
  for(let i=0;i<4096;i++){
    const u=(i%64+.5)/64,v=(Math.floor(i/64)+.5)/32-1
    const distance=beam?Math.abs(v)/(.13+.87*u):Math.hypot(2*u-1,v)
    const edge=Math.max(0,1-distance*distance)
    const alpha=beam?edge**2*(1-u)**1.6*Math.min(1,u*24):edge**4
    pixels.set([255,255,255,255*alpha],4*i)
  }
  const map=new T.DataTexture(pixels,64,64)
  map.magFilter=map.minFilter=T.LinearFilter
  map.needsUpdate=true
  return map
}
const cone=falloff(true),pool=falloff(false)
export function contactShadow(parent){
  const shade=new T.Mesh(new T.PlaneGeometry(9,4.7),new T.MeshBasicMaterial({
    color:0x090914,map:pool,transparent:true,opacity:.86,depthWrite:false
  }))
  shade.rotation.x=-Math.PI/2
  shade.position.y=.055
  shade.renderOrder=-1
  parent.add(shade)
}
export function bloom(parent,color,x,y,z,size){
  const material=new T.SpriteMaterial({map:pool,color,transparent:true,opacity:0,
    depthWrite:false,blending:T.AdditiveBlending})
  const sprite=new T.Sprite(material)
  sprite.position.set(x,y,z)
  sprite.scale.set(size,size,1)
  parent.add(sprite)
  return material
}

// Keep the light bar, ground spill and nearby illuminated walls in phase.
export function beacon(time,side,reduced){
  if(reduced)return .48
  const phase=(time*2+side*.5)%1
  return phase<.5?.76+.24*Math.cos(phase*Math.PI*4):.07
}
export function roadLight(parent,emergency=false){
  const group=new T.Group()
  parent.add(group)
  function patch(map,color,x,z,w,d){
    const material=new T.MeshBasicMaterial({map,color,transparent:true,opacity:0,
      depthWrite:false,blending:T.AdditiveBlending})
    const mesh=new T.Mesh(new T.PlaneGeometry(w,d),material)
    mesh.rotation.x=-Math.PI/2
    mesh.position.set(x,.14,z)
    group.add(mesh)
    return material
  }
  const lamps=[-1,1].map(s=>({
    head:patch(cone,0xfff3e1,8.35,s*.72,12,7.5),
    tail:patch(pool,0xff2313,-2.6,s*.72,3,2),
    flash:emergency?patch(pool,s<0?0xff1526:0x235fff,0,s*1.55,11,8):null
  }))
  return (time,night,wet,signal,reduced,brake)=>{
    group.visible=!!(night||signal||brake)
    lamps.forEach(({head,tail,flash},i)=>{
      head.opacity=night*(.35+.18*wet)
      tail.opacity=brake?.68:night*.26
      if(flash)flash.opacity=signal?beacon(time,i,reduced)*(.58+.32*wet):0
    })
  }
}
