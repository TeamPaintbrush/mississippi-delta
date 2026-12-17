import {Group} from 'three'
import {box,round} from '../fleet/parts.js'

export function handcart(scene,world,cases,announce,open){
  const place={title:'Crates in the road',x:-17,z:-4.85,w:2.65,d:1.25}
  const group=new Group(),cart=new Group(),cones=new Group()
  group.position.set(place.x,.04,place.z)
  group.add(cart,cones)
  cart.position.set(-.75,.29,0)
  cart.rotation.z=-.55
  for(const z of [-.33,.33]){
    round(cart,0x252626,-.25,0,z,.22,.1,'z')
    round(cart,0xa99881,-.25,0,z,.095,.11,'z')
    box(cart,0x973821,0,.23,z,.96,.07,.065)
    box(cart,0x973821,-.44,.7,z,.06,1,.065)
  }
  for(let i=0;i<4;i++)box(cart,0x805636,0,.27,i*.17-.25,.92,.06,.15)
  for(const [x,z,angle] of [[.2,.21,.34],[.92,-.18,-.36]]){
    const crate=new Group()
    group.add(crate)
    crate.position.set(x,0,z)
    crate.rotation.y=angle
    box(crate,0x995932,0,.25,0,.58,.5,.5)
    for(const y of [.06,.44])box(crate,0xd69b54,0,y,0,.62,.09,.54)
    box(crate,0xe9d8ab,0,.255,.254,.3,.14,.02)
  }
  for(const x of [-1.2,1.2]){
    box(cones,0x2f2621,x,.03,.55,.32,.06,.32)
    round(cones,0xe26416,x,.25,.55,.14,.46,'y',.025)
    round(cones,0xffeed8,x,.27,.55,.092,.09,'y',.068)
  }
  if(cases.spill<3){
    scene.add(group)
    world.obstacles.push(place)
  }
  function clear(method){
    if(!cases.resolveSpill(method))return
    group.removeFromParent()
    world.obstacles.splice(world.obstacles.indexOf(place),1)
    announce(cases.spillResult)
  }
  function contact(){
    if(cases.spill===1)open(place.title,'A cart has tipped into the curb lane. A driver slows to look. Mark the obstruction before moving the load.',[
      ['Set out warning cones',()=>{cases.secureSpill();announce('Curb marked · E to arrange clearance')}]
    ])
    else if(cases.spill===2)open('Curb lane secured','The shopkeeper is ready to take the crates back. How do you want to clear the lane?',[
      ['Help move the crates',()=>clear('help')],['Request road assistance',()=>clear('assist')]
    ])
  }
  function update(player){
    if(cases.spill>=3)return
    if(!cases.spill&&Math.hypot(player.x-place.x,player.z-place.z)<7){
      cases.discoverSpill()
      announce('Crates in the road · Check the curb near Delta General')
    }
    cones.visible=cases.spill===2
  }
  return {place,contact,update}
}
