import * as T from 'three'

// One marked drum per arena. Reuse the effect across retries.
export function blastEffect(scene,audio,reduced){
  const group=new T.Group(),light=new T.PointLight(0xff9745,0,8)
  scene.add(group)
  group.add(light)
  group.visible=false
  const geo=new T.IcosahedronGeometry(1,1),metal=new T.BoxGeometry(.09,.04,.17)
  const particles=Array.from({length:48},(_,i)=>{
    const shard=i>=24,smoke=i>=9&&!shard
    const mesh=new T.Mesh(shard?metal:geo,new T.MeshBasicMaterial({
      color:smoke?0x382f2b:shard?0xa5673b:i%2?0xff7315:0xffd985,transparent:true,depthWrite:false
    }))
    group.add(mesh)
    const angle=i*2.4,speed=shard?2+i%6:.45+(i%4)*.32
    return {mesh,shard,smoke,dx:speed*Math.sin(angle),dz:speed*Math.cos(angle),rise:shard?2+i%5:1+i%4*.56}
  })
  let age=null
  function clear(){
    age=null;group.visible=false;light.intensity=0
  }
  function burst({drum,glass},player,debris){
    drum.mesh.visible=false
    for(const pane of glass){
      pane.mesh.visible=false
      debris.strike({wall:pane,broken:true,power:1,dx:0,dz:-1,nx:0,nz:1},new T.Vector3(pane.x,1,pane.z))
    }
    age=0
    group.position.set(drum.x,0,drum.z)
    const d=Math.hypot(drum.x-player.x,drum.z-player.z),gain=1/(1+d*.13)
    audio.noise(.16,3200,gain*1.3)
    audio.chirp(110,.78,gain*3,.29)
    audio.noise(1.6,350,gain*2.4)
    if(d<4&&!reduced())audio.chirp(2420,.84,.15*gain,.94)
    return gain
  }
  function tick(dt,drum){
    if(age===null&&!drum)return clear()
    const burning=age===null
    if(burning)group.position.set(drum.x,0,drum.z)
    else if((age+=dt)>4)return clear()
    const t=burning?1.65-drum.fuse:age
    group.visible=true
    light.position.y=1.4
    light.intensity=reduced()?0:burning?2:32*Math.exp(-8*t)
    for(const [i,{mesh,smoke,shard,dx,dz,rise}] of particles.entries()){
      const u=burning?(t+i*.17)%1:t
      const fade=1-u/(burning?1:shard?1.35:smoke?4:.43)
      mesh.visible=fade>0&&(!shard||!burning&&!reduced())
      if(!mesh.visible)continue
      mesh.material.opacity=fade*(smoke?.35:1)
      const r=burning?.25*u:shard?u:Math.sqrt(u)*(smoke?1.2:2.6)
      mesh.position.set(dx*r,Math.max(.05,(burning?1.25:.7)+rise*u-(shard?4.9*u*u:0)),dz*r)
      mesh.scale.setScalar(shard?1:burning?.12+u*.23:smoke?.47+.59*u:.31+(i%4)*.09+u*1.45)
      mesh.rotation.z=shard?u*9:i
    }
  }
  return {tick,burst,clear}
}
