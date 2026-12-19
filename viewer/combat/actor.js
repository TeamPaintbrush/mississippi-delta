import {sidearm} from './sidearm.js'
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

export function fighter(scene,gltf,person,kit){
  const body=person?dress(gltf.scene,person):clone(gltf.scene)
  const pivot=new T.Group()
  pivot.add(body);scene.add(pivot)
  const joint=name=>body.getObjectByName(name)
  const duty=person?null:sidearm(pivot,kit.cool)
  const dressing=person?null:new T.Mesh(new T.CylinderGeometry(.046,.046,.115,12),
    new T.MeshStandardMaterial({color:0xf1e9cf}))
  if(dressing){dressing.rotation.z=Math.PI/2;pivot.add(dressing)}
  let pistol,animate
  if(!person){
    body.traverse(n=>{if(n.isMesh)n.material=n.material.clone()})
    const gear=wardrobe(body,kit.actor==='deputy'?'SHERIFF':'POLICE')
    animate=gear.animate
    gear.vest.visible=kit.vest;gear.pouch.visible=kit.pouch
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
  const cuffs=person?arms.map(([,fore,hand])=>{
    const ring=new T.Mesh(new T.TorusGeometry(.043,.009,6,12),new T.MeshStandardMaterial({color:0xc4c7c8,metalness:.5}))
    pivot.add(ring)
    return ring
  }):[]
  const torch=joint('Torch')
  // Restore clip rotations before mixing. Three skips unchanged tracks.
  const local=[pelvis,spine,...arms.flat()].map(node=>[node,node.quaternion.clone()])
  const weights=[1,0,0,0]
  let yaw=0
  const muzzle=vec()
  function pose(a,dt){
    const fall=Math.min(1,a.down/.42)
    const recoil=Math.sin(Math.PI*a.kick/.145)*(a.recoil??a.gun?.impulse??1)
    const reload=a.loading?Math.sin(Math.PI*a.loading/(a.arm?.reload??1.65)):a.reload?Math.sin(Math.PI*a.reload/a.gun.reload):0
    const yielding=a.outcome==='Surrendered'
    const fleeing=a.mode==='Flee'
    const crouch=a.crouch||!!a.treating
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
    animate?.(mixer.time,a.hurt?'Hurt':a.pace>4?'Run':a.pace>.08?'Walk':'Aim',false)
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
    if(a.hurt)spine.rotateZ(.22*a.hurt)
    if(fall&&a.outcome!=='Arrested')spine.rotateZ(.1*fall*Math.sin(3*mixer.time))
    if(a.packing)spine.rotateX(a.packing.bend*.63)
    prop.scale.setScalar(person?1:.00001)
    spark.scale.setScalar(.00001)
    torch.scale.setScalar(.00001)
    pivot.updateMatrixWorld(true)
    const grip=pivot.worldToLocal(pos(arms[0][0])).y-.075+recoil*.053-reload*.17
    const z=.465-reload*.186-recoil*.036
    const raised=fleeing?0:a.raised??1
    const lower=1-raised*raised*(3-2*raised)
    const pitch=-.19*recoil+.5*reload+lower*1.48
    const handPos=new T.Vector3()
    for(const [i,bones] of arms.entries()){
      const side=i?1:-1
      // A long gun: trigger hand back by the shoulder, the other out on the fore-end,
      // which a pump action draws back after each shot.
      const long=pistol?.userData.long
      const slide=a.pump?Math.sin(Math.PI*a.pump/a.arm.pump)*.11:0
      const target=pivot.localToWorld(long?new T.Vector3(side*.03,grip-i*(.02+reload*.165),z+(i?.17-slide:-.12)):
        new T.Vector3(side*.036,grip-i*(.035+reload*.165),z+i*.019))
      if(lower){
        const hip=pivot.worldToLocal(pos(pelvis))
        const rest=pivot.localToWorld(new T.Vector3(side*.212,hip.y+(i?-.095:.008),.059))
        target.lerp(rest,lower)
      }
      if(a.packing){
        const {bend,zip,lift}=a.packing
        target.copy(pivot.localToWorld(new T.Vector3(side*.13+zip,.39+.85*lift,.44*bend)))
      }
      if(a.treating){
        const self=a.treating==='self'
        target.copy(pivot.localToWorld(new T.Vector3(side*.095,grip-(self?.21:.42)+.033*Math.sin(mixer.time*11+i),self?.19:.43)))
      }
      if(a.cuffing)target.copy(pivot.localToWorld(new T.Vector3(side*.09,grip-.23,.47)))
      if(a.outcome==='Detained'||a.outcome==='Arrested')target.copy(pivot.localToWorld(new T.Vector3(side*.06,grip-.29,-.21)))
      if(yielding)target.copy(pivot.localToWorld(new T.Vector3(side*.34,grip+.53,.12)))
      if(a.mode==='Calling'&&i)target.copy(pivot.localToWorld(new T.Vector3(.14,grip+.24,.05)))
      reach(...bones,target,new T.Vector3(side*.55,-1,0).applyQuaternion(rot(pivot)))
      const hand=rot(pivot).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),pitch)).multiply(wrist)
      orient(bones[2],hand)
      if(!i&&duty){
        handPos.copy(pivot.worldToLocal(pos(bones[2])))
        if(a.cuffing||a.treating||a.packing)handPos.set(-.212,pivot.worldToLocal(pos(pelvis)).y+.008,.059)
      }
    }
    if(pistol){
      cuffs.forEach((ring,i)=>{
        ring.visible=a.outcome==='Arrested'
        if(ring.visible){
          ring.position.copy(pivot.worldToLocal(pos(arms[i][2])))
          ring.lookAt(pos(arms[i][1]))
        }
      })
      pistol.visible=!!a.hp&&!a.outcome&&!fleeing
      const long=pistol.userData.long
      pistol.position.set(-.025,grip+(long?.052:.066),z+(long?.06:.122))
      // Long guns are drawn along x like pistols, so pitch turns about their own side axis.
      pistol.rotation.set(pitch,-Math.PI/2,0,'XYZ')
      muzzle.set(-.025,grip+.066,z+(long?.58:.225))
      pivot.localToWorld(muzzle)
    }else{
      dressing.visible=!!a.treating
      if(a.treating)dressing.position.copy(pivot.worldToLocal(pos(arms[1][2]))).x-=.048
      muzzle.copy(duty.pose(a,handPos,pitch,reload))
    }
    return muzzle
  }
  return {pose,pivot,muzzle}
}
