import * as T from 'three'

// Add gestures to copies of Idle. Each track keeps the original rig's rest rotation.
export function socialClips(clips){
  const idle=T.AnimationClip.findByName(clips,'Idle')
  const gestures=['Talk','Work','Sit','Eat','Comply','Startle','Duck','Phone','Wounded'].map(name=>{
    const clip=idle.clone()
    clip.name=name
    const delta=new T.Quaternion()
    for(const track of clip.tracks){
      const [joint,channel]=track.name.split('.')
      for(let i=0;i<track.times.length;i++){
        const t=track.times[i]/clip.duration*Math.PI*2
        const wave=Math.sin(t*3),beat=Math.pow(Math.max(0,Math.sin(t)),4)
        if((name==='Sit'||name==='Eat')&&track.name==='Pelvis.position')track.values[i*3+1]-=.42
        if((name==='Duck'||name==='Wounded')&&track.name==='Pelvis.position')track.values[i*3+1]-=.34
        if(channel!=='quaternion')continue
        let x=0,y=0
        if(name==='Wounded'){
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
        if(x||y)delta.setFromEuler(new T.Euler(x,y,0)).multiply(new T.Quaternion().fromArray(track.values,i*4)).toArray(track.values,i*4)
      }
    }
    return clip
  })
  return clips.concat(gestures)
}
