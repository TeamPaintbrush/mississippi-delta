import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {wardrobe} from '../people/clothing.js'
import {dress} from '../people/models.js'
import {equipment} from '../people/equipment.js'
import {optimizeActor} from '../town/batch.js'

const vec=()=>new T.Vector3()
const pos=node=>node.getWorldPosition(vec())
const rot=node=>node.getWorldQuaternion(new T.Quaternion())
function orient(node,q){
  node.quaternion.copy(rot(node.parent).invert().multiply(q))
  node.updateMatrixWorld(true)
}
function point(node,child,target){
  const from=pos(node)
  const q=new T.Quaternion().setFromUnitVectors(pos(child).sub(from).normalize(),target.clone().sub(from).normalize())
  orient(node,q.multiply(rot(node)))
}

// Solve each elbow in a plane below and outside the grip. Both wrists follow
// the same moving target while the legs travel in an independent direction.
function reach(arm,fore,hand,target,pole){
  const shoulder=pos(arm),axis=target.clone().sub(shoulder)
  const l=pos(fore).distanceTo(shoulder),r=pos(hand).distanceTo(pos(fore))
  const d=T.MathUtils.clamp(axis.length(),Math.abs(l-r)+.001,l+r-.001)
  axis.normalize()
  const along=(d*d+l*l-r*r)/(2*d)
  pole.addScaledVector(axis,-axis.dot(pole)).normalize()
  const elbow=shoulder.addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(Math.max(0,l*l-along*along)))
  point(arm,fore,elbow)
  point(fore,hand,target)
}

export function fighter(scene,gltf,person,kit,gun){
  const body=person?dress(gltf.scene,person):clone(gltf.scene)
  const pivot=new T.Group()
  pivot.add(body);scene.add(pivot)
  const joint=name=>body.getObjectByName(name)
  let pistol
  if(!person){
    body.traverse(n=>{if(n.isMesh)n.material=n.material.clone()})
    const gear=wardrobe(body,kit.actor==='deputy'?'SHERIFF':'POLICE')
    gear.vest.visible=kit.vest;gear.pouch.visible=kit.pouch
    if(gear.finish)gear.finish.color.setHex(gun.color)
  }else{
    pistol=equipment(person.gun)
    pistol.rotation.y=-Math.PI/2
    pivot.add(pistol)
  }
  optimizeActor(body,!person)
  const mixer=new T.AnimationMixer(body)
  const action=name=>mixer.clipAction(T.AnimationClip.findByName(gltf.animations,name))
  const ref=action('Fire · Idle').play()
  mixer.update(0)
  const wrist=rot(joint('HandR'))
  ref.stop()
  const clips=['Idle','Walk','Run','Fire · Crouch'].map(name=>action(name).play())
  const prop=joint('DutyProp'),spark=joint('Spark')
  const pelvis=joint('Pelvis'),spine=joint('Spine')
  const arms=['R','L'].map(side=>[joint('Arm'+side),joint('Forearm'+side),joint('Hand'+side)])
  const torch=joint('Torch')
  // Restore clip rotations before mixing. Three skips unchanged tracks.
  const local=[pelvis,spine,...arms.flat()].map(node=>[node,node.quaternion.clone()])
  const weights=[1,0,0,0]
  let yaw=0
  const muzzle=vec()
  function pose(a,dt){
    const fall=Math.min(1,a.down/.42)
    const recoil=Math.sin(Math.PI*a.kick/.145)
    const reload=a.reload?Math.sin(Math.PI*a.reload/gun.reload):0
    const crouch=a.crouch
    const idx=crouch?3:a.pace>4?2:a.pace>.08?1:0
    const diff=a.stride===undefined?0:a.stride-a.heading
    const reverse=Math.cos(diff)<-.12
    const angle=idx===1||idx===2?Math.atan2(Math.sin(diff)*(reverse?-1:1),Math.cos(diff)*(reverse?-1:1)):0
    yaw+=(angle-yaw)*Math.min(1,dt*14)
    clips.forEach((clip,i)=>{
      weights[i]+=((idx===i?1:0)-weights[i])*Math.min(1,dt*12)
      clip.setEffectiveWeight(weights[i])
      clip.timeScale=i===1||i===2?(reverse?-1:1)*Math.min(2,a.pace/(i===1?1.32:3)):1
    })
    for(const [node,q] of local)node.quaternion.copy(q)
    mixer.update(dt)
    for(const [node,q] of local)q.copy(node.quaternion)
    pivot.position.set(a.x,(Math.abs(a.z)>5.45?.22:.05)+fall*.2,a.z)
    pivot.rotation.set(-fall*1.54,a.heading,0,'YXZ')
    const turn=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw)
    // Leg rotation in the rig's parent space, countered above the waist.
    pivot.updateMatrixWorld(true)
    const upper=rot(spine)
    turn.premultiply(rot(pivot)).multiply(rot(pivot).invert())
    orient(pelvis,turn.multiply(rot(pelvis)))
    orient(spine,upper)
    spine.rotateX(.07+.16*reload-.35*a.hurt)
    prop.scale.set(1,gun.length,1)
    spark.scale.setScalar(.00001)
    torch.scale.setScalar(.00001)
    pivot.updateMatrixWorld(true)
    const grip=pivot.worldToLocal(pos(arms[0][0])).y-.075+recoil*.053-reload*.17
    const z=.465-reload*.186-recoil*.036
    for(const [i,bones] of arms.entries()){
      const side=i?1:-1
      const target=pivot.localToWorld(new T.Vector3(side*.036,grip-i*(.035+reload*.165),z+i*.019))
      reach(...bones,target,new T.Vector3(side*.55,-1,0).applyQuaternion(rot(pivot)))
      const hand=rot(pivot).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.19*recoil+.5*reload)).multiply(wrist)
      orient(bones[2],hand)
    }
    if(pistol){
      pistol.position.set(-.025,grip+.066,z+.122)
      pistol.rotation.x=-.19*recoil
      muzzle.set(-.025,grip+.066,z+.225)
      pivot.localToWorld(muzzle)
    }else spark.getWorldPosition(muzzle)
    return muzzle
  }
  return {pose,pivot,muzzle}
}
