import {streetReaction} from './street-reaction.js'
import {schedule} from './living.js'
import {optimizeActor} from './batch.js'
import * as T from 'three'
import {cast} from '../people/cast.js'
import {dress,prepare} from '../people/models.js'
import {socialClips,wristBands} from '../people/social.js'

export function residentFactory(templates){
  for(const g of templates){
    prepare(g.scene)
    g.animations=socialClips(g.animations)
  }
  return (index,parent)=>{
    const c=typeof index==='number'?cast[index]:index,g=templates[c.base]
    const model=dress(g.scene,c)
    optimizeActor(model)
    parent.add(model)
    const mixer=new T.AnimationMixer(model)
    let action,previousX,previousZ,phone,bands
    function update(dt,x,z,rotation,name,y=.22){
      model.position.set(x,y,z)
      if(name==='Phone'&&!phone){
        phone=new T.Mesh(new T.BoxGeometry(.067,.134,.014),new T.MeshStandardMaterial({color:0x25282b}))
        phone.position.set(.02,.02,.02)
        model.getObjectByName('HandR').add(phone)
      }
      if(phone)phone.visible=name==='Phone'
      const moved=Math.hypot(x-previousX,z-previousZ)
      const turn=T.MathUtils.euclideanModulo(rotation-model.rotation.y+Math.PI,Math.PI*2)-Math.PI
      model.rotation.y+=turn*(previousX===undefined||moved>1?1:1-Math.exp(-12*dt))
      previousX=x;previousZ=z
      if(action?.getClip().name!==name){
        if(name.startsWith('Cuffed'))bands??=wristBands(model)
        bands?.(name)
        const next=mixer.clipAction(T.AnimationClip.findByName(g.animations,name)).reset().play()
        if(action)action.fadeOut(.18)
        action=next.setEffectiveWeight(1).fadeIn(.18)
      }
      const stride=['Walk','Cuffed walk','Limp'].includes(name)?1.32:name==='Run'?3:0
      if(stride&&dt>0&&moved<1)action.timeScale=T.MathUtils.clamp(moved/(dt*stride*c.height),.25,1.55)
      mixer.update(dt)
    }
    return {model,update,c}
  }
}

// Shift assignments come from the district clock. Door visits include a stay inside.
export function neighborhood(scene,create){
  const slots=[
    [-30,-14,'shop'],[-14,3,'shop'],
    [3,20,'shop'],[20,20,'job'],
    [34,34,'meet'],[36,36,'meet'],
    [-23,-23,'bench'],[19,20,'porch'],
    [21,20,'porch'],[-33,-33,'job']
  ]
  let shift=-1,actors=[],stormUntil=0,lastThunder=0
  const cache=new Map()
  return (dt,t,night,rain,thunder,player,low,incident=false,signal=0,traffic=[],sprinting=false,period=5)=>{
    const phase=period
    if(phase!==shift){
      shift=phase
      for(const a of actors)if(a)a.model.visible=false
      actors=slots.map((_,i)=>{
        const id=schedule(shift)[i]
        if(id===null)return null
        if(!cache.has(id))cache.set(id,create(id,scene))
        return {...cache.get(id),react:streetReaction(id),travel:t,workTime:t}
      })
    }
    if(thunder!==lastThunder){lastThunder=thunder;stormUntil=t+1.85}
    const visible=[]
    actors.forEach((actor,i)=>{
      if(!actor)return
      const {c,model,update,react}=actor
      const [a,b,kind]=slots[i]
      if(incident&&kind==='meet'){model.visible=false;return}
      const resident=actors[i]
      let x=a,z=-8.6,angle=0,name=c.routine[phase%3],inside=false
      if(kind==='shop'){
        const d=b-a+6,cycle=2*d+16
        const u=(resident.travel*(1.12+c.index%4*.08)+i*7+4)%cycle
        inside=u>d&&u<d+8||u>2*d+8
        const s=u<=d?u:2*d+8-u
        x=a+T.MathUtils.clamp(s-3,0,b-a)
        z=-6.72-Math.max(0,3-s,s-d+3)
        angle=(s<3?0:s>d-3?Math.PI:Math.PI/2)+(u>d?Math.PI:0)
        name='Walk'
      }else if(kind==='bench'){
        z=-7.29;name='Sit'
      }else if(kind==='porch'||kind==='meet'){
        z=kind==='porch'?13.95:-8.1
        angle=i%2===0&&kind==='meet'||i===7?Math.PI/2:-Math.PI/2
        name=(t+c.index*3)%(10+i)<5?'Talk':'Look around'
      }else{
        const cycle=(resident.workTime+c.index*5)%24
        name=cycle<8?'Walk':cycle<17?'Work':'Look around'
        x=a+Math.sin(cycle*Math.PI/4)*1.4
        if(name==='Walk')angle=Math.cos(cycle*Math.PI/4)>0?Math.PI/2:-Math.PI/2
        else x=a
      }
      if(rain>.68&&kind!=='bench'){
        if(kind==='shop'&&!inside){
          // Keep door visitors on the sidewalk and hurry them out of the rain.
          name='Run'
        }else if(kind!=='shop'){
          z+=kind==='porch'?.7:-.6
          name='Look around'
        }
      }
      if(rain<.45&&kind==='porch'&&phase===3)name='Eat'
      if(kind==='meet'&&phase===2)name=i%2?'Phone':'Look around'
      const reaction=react(dt,{x,z,kind},player,signal,t<stormUntil,incident,traffic,sprinting)
      // A person making a call or stepping back pauses their own walk clock.
      if(inside||!reaction.activity){
        resident.travel+=dt*(rain>.68?1.95:1)
        resident.workTime+=dt
      }
      if(!inside){
        z+=reaction.offset
        if(reaction.activity){name=reaction.activity;angle=reaction.heading}
      }
      const range=Math.hypot(x-player.x,z-player.z)
      if(!reaction.activity&&range<2.35&&kind!=='shop'&&kind!=='bench'&&name!=='Startle'){
        angle=Math.atan2(player.x-x,player.z-z)
        name='Talk'
      }
      model.visible=!inside&&range<(low?14:24)
      if(model.visible){
        update(dt,x,z,angle,name,kind==='porch'?.34:kind==='bench'?.11:.22)
        visible.push({role:c.name,activity:name,id:c.index,x,z,reason:reaction.reason,memory:reaction.memory})
      }
    })
    return visible
  }
}
