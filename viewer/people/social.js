import * as T from 'three'

// Add gestures to copies of Idle. Each track keeps the original rig's rest rotation.
export function socialClips(clips){
  const idle=T.AnimationClip.findByName(clips,'Idle')
  const gestures=['Talk','Work','Sit','Eat','Comply','Startle','Duck','Phone','Wounded','Cuff','Search','Book','Cuffed','Cuffed walk','Enter car','Exit car','Escort','Limp','Loot'].map(name=>{
    const clip=(['Cuffed walk','Escort','Limp'].includes(name)?T.AnimationClip.findByName(clips,'Walk'):idle).clone()
    clip.name=name
    const delta=new T.Quaternion()
    for(const track of clip.tracks){
      const [joint,channel]=track.name.split('.')
      for(let i=0;i<track.times.length;i++){
        const t=track.times[i]/clip.duration*Math.PI*2
        const wave=Math.sin(t*3),beat=Math.pow(Math.max(0,Math.sin(t)),4)
        if((name==='Sit'||name==='Eat')&&track.name==='Pelvis.position')track.values[i*3+1]-=.42
        if((name==='Duck'||name==='Wounded')&&track.name==='Pelvis.position')track.values[i*3+1]-=.34
        const vehicle=name==='Enter car'||name==='Exit car'
        const bend=vehicle?.5-.5*Math.cos(t*.5):.5-.5*Math.cos(t)
        const weight=name==='Exit car'?1-bend:bend
        if(track.name==='Pelvis.position'){
          if(vehicle)track.values[i*3+1]-=.39*weight
          if(name==='Loot')track.values[i*3+1]-=.19*weight
          if(name==='Limp')track.values[i*3+1]-=.075*beat
        }
        if(channel!=='quaternion')continue
        let x=0,y=0,z=0
        if(vehicle||name==='Loot'){
          const side=joint.endsWith('L')?1:-1
          if(joint.startsWith('Thigh'))x=-(vehicle?1.48:.8)*weight
          if(joint.startsWith('Shin'))x=1.47*weight
          if(joint.startsWith('Foot')&&!vehicle)x=-.67*weight
          if(joint==='Spine'){x=vehicle?.5*Math.sin(Math.PI*weight):.74*weight;y=.24*weight}
          if(joint.startsWith('Arm'))x=vehicle?-.76*weight:-.5+side*.26*wave
          if(joint.startsWith('Forearm'))x=vehicle?-.64*weight:-.56-.36*wave
        }else if(name==='Limp'){
          if(joint==='Spine'){x=.18;z=-.13-.13*beat}
          if(joint==='ShinL')x=.32*beat
          if(joint==='ForearmR')x=-1.5
          if(joint==='ArmR')z=.42
        }else if(name==='Escort'){
          if(joint==='Spine')y=-.23
          if(joint==='Head')y=-.26-.09*wave
          if(joint==='ArmR')x=.62
          if(joint==='ForearmR')x=-.58
        }else if(name.startsWith('Cuffed')){
          if(joint==='Spine')x=.14
          if(joint==='Head')x=.22
          // Override the stride's opposing arm swing so the wrists stay paired.
          if(/^(Arm|Forearm)[LR]$/.test(joint)){
            const side=joint.endsWith('L')?1:-1
            const angles=joint.startsWith('Arm')?[-Math.PI+.74,0,-side*.08]:[-.76,0,side*.91]
            delta.setFromEuler(new T.Euler(...angles)).toArray(track.values,i*4)
            continue
          }
        }else if(['Cuff','Search','Book'].includes(name)){
          const side=joint.endsWith('L')?1:-1
          const reach=name==='Search'?.32*Math.sin(t*2):name==='Book'?.1*wave:.16*wave
          if(joint==='Head')x=.28
          if(joint==='Spine')x=name==='Search'?.44+reach:.16
          if(joint.startsWith('Arm')){x=-.79+side*reach;z=-side*(name==='Search'?.09:.4)}
          if(joint.startsWith('Forearm'))x=(name==='Book'?-1.05:-.65)-reach
        }else if(name==='Wounded'){
          if(joint.startsWith('Thigh'))x=-1.02
          if(joint.startsWith('Shin'))x=1.94
          if(joint.startsWith('Foot'))x=-.92
          if(joint==='Spine'){x=.62+.05*wave;y=-.22}
          if(joint==='Head')x=.35
          if(joint==='ArmR'){x=-.6;y=-.35}
          if(joint==='ForearmR')x=-1.6
        }else if(name==='Duck'){
          if(joint.startsWith('Thigh'))x=-1.03
          if(joint.startsWith('Shin'))x=1.94
          if(joint.startsWith('Foot'))x=-.91
          if(joint==='Spine')x=.52
          if(joint==='Head')x=.22+.08*wave
          if(joint.startsWith('Arm'))x=-1.03
          if(joint.startsWith('Forearm'))x=-1.95
        }else if(name==='Phone'){
          if(joint==='ArmR'){x=-.62;y=-.25}
          if(joint==='ForearmR')x=-2.43
          if(joint==='Head'){x=.09*wave;y=.14}
        }else if(name==='Comply'){
          if(joint.startsWith('Arm'))x=-1.46
          if(joint.startsWith('Forearm'))x=-1.43
          if(joint==='Head')x=.18
        }else if(name==='Talk'){
          if(joint==='ForearmL')x=-1.1+.26*wave
          if(joint==='ArmL')x=-.28
          if(joint==='Head'){x=.09*wave;y=.18*Math.sin(t)}
        }else if(name==='Work'){
          if(joint.startsWith('Arm'))x=-.68
          if(joint.startsWith('Forearm'))x=-.66+(joint.endsWith('L')?1:-1)*.32*wave
          if(joint==='Head'||joint==='Spine')x=.22
        }else if((name==='Sit'||name==='Eat')){
          if(joint.startsWith('Thigh'))x=-1.55
          if(joint.startsWith('Shin'))x=1.55
          if(joint.startsWith('Forearm'))x=-1.17
          if(joint.startsWith('Arm'))x=-.34
          if(name==='Eat'){
            const bite=(1-Math.cos(t))*.5
            if(joint==='ArmR'){x=-.62+.26*bite;y=-.22}
            if(joint==='ForearmR')x=-.92-1.32*bite
            if(joint==='Head')x=.12+.14*bite
            if(joint==='Spine')x=.11
          }
        }else{
          if(joint==='Spine')x=-.25*beat
          if(joint==='Head')y=.71*beat
          if(joint.startsWith('Forearm'))x=-1.7*beat
        }
        if(x||y||z)delta.setFromEuler(new T.Euler(x,y,z)).multiply(new T.Quaternion().fromArray(track.values,i*4)).toArray(track.values,i*4)
      }
    }
    if(name==='Enter car'||name==='Exit car'){
      for(const track of clip.tracks)track.scale(.9/clip.duration)
      clip.resetDuration()
    }
    return clip
  })
  return clips.concat(gestures)
}

// A steel band at each wrist follows the skeleton through the full stride.
export function wristBands(model){
  const steel=new T.MeshStandardMaterial({color:0xb0bbc0,metalness:.54,roughness:.36})
  const band=new T.TorusGeometry(.043,.009,6,16)
  const pair=['L','R'].map(side=>{
    const mesh=new T.Mesh(band,steel)
    mesh.rotation.x=Math.PI/2
    mesh.visible=false
    model.getObjectByName('Hand'+side).add(mesh)
    return mesh
  })
  return name=>{for(const mesh of pair)mesh.visible=name.startsWith('Cuffed')}
}
