import {aimScore} from './controller.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {fighter} from '../combat/actor.js'
import {prepare} from '../people/models.js'
import {members} from '../people/crews.js'
import {gasCase,clearShot,live,gap} from './gas-case.js'

export function gasFight(scene,camera,canvas,foot,place,sound,actor='deputy'){
  const plot=place.walks.find(w=>w.name==='Gas station')
  if(!plot)return null
  // Decks carry the officer but aren't part of the wall collider list.
  const cover=[...plot.cols,...plot.floors.filter(f=>f.y>2.5).map(f=>({...f,y0:f.y-.12,y1:f.y}))]
  const group=new T.Group()
  group.position.set(plot.x,0,plot.z)
  scene.add(group)
  const hud=document.createElement('aside')
  hud.id='runningEmpty'
  hud.innerHTML='<b>COUNT THE TIRES &nbsp; / &nbsp; RUNNING ON EMPTY</b><strong></strong><span></span><small></small>'
  document.body.append(hud)
  const [,title,info,help]=hud.children
  const key='delta.runningEmpty.v1.'+actor
  const me=foot.me,local=(x,z,y)=>({x:x-plot.x,z:z-plot.z,y})
  const inside=()=>me.on&&foot.walkAt(me.x,me.z)===plot
  const paused=()=>document.hidden||document.getElementById('map').classList.contains('on')
  let message='',until=0,loading,models,storage=true,aim,click,flashTime=0
  function notice(text){message=text;until=performance.now()+2300}
  const light=new T.PointLight(0xffbb66,0,5)
  group.add(light)
  const line=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]),
    new T.LineBasicMaterial({color:0xffdc99,transparent:true,opacity:.85}))
  line.frustumCulled=false;line.visible=false;group.add(line)
  const markers=[]
  const pointer=new T.Vector2()
  const project=a=>new T.Vector3(a.x+plot.x,a.y+1.1,a.z+plot.z).project(camera)
  function mouse(e){
    pointer.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)
  }
  canvas.addEventListener('pointermove',mouse)
  canvas.addEventListener('pointerdown',e=>{
    if(e.button===0&&inside()&&!paused()&&s.mode==='fight'){mouse(e);click=true}
  })
  function ground(x,z,y){
    const X=x+plot.x,Z=z+plot.z
    const h=foot.floor(X,Z,y)
    if(h===null||Math.abs(h-y)>.46||foot.hits(X,Z,h))return
    return {x,z,y:h}
  }
  function spawn(p){
    // The two boat starts are beyond the trimmed shoreline. Meet them on the bank.
    const [x,z,y]=p.id.startsWith('3')?p.to:p.from
    for(let r=0;r<5;r+=.4)for(let i=0;i<12;i++){
      const at=ground(x+r*Math.cos(i*Math.PI/6),z+r*Math.sin(i*Math.PI/6),y)
      if(at)return at
    }
    return {x,z,y}
  }
  function move(a,b,dt){
    const target=gap(a,b)>16?{x:a.to[0],z:a.to[1]}:b
    if(Math.hypot(a.x-target.x,a.z-target.z)<.4)return
    const h=Math.atan2(target.x-a.x,target.z-a.z)
    for(const turn of [0,.65,-.65,1.25,-1.25]){
      const p=ground(a.x+Math.sin(h+turn)*dt*1.65,a.z+Math.cos(h+turn)*dt*1.65,a.y)
      if(!p||s.foes.some(o=>o!==a&&gap(o,p)<.85))continue
      Object.assign(a,p,{pace:1.65,stride:h+turn})
      return
    }
  }
  function shot(a,b){
    const start=new T.Vector3(a.x,a.y+1.25,a.z)
    const end=b?new T.Vector3(b.x,b.y+1.1,b.z):start.clone().add(new T.Vector3(Math.sin(a.heading),0,Math.cos(a.heading)).multiplyScalar(3))
    light.position.copy(start);light.intensity=8;flashTime=.075
    line.geometry.setFromPoints([start,end]);line.visible=true
    const v=a===player?1:.55
    sound.puff('lowpass',540,.95*v,.28)
    sound.puff('highpass',1500,.42*v,.085)
  }
  const fight=gasCase({spawn,move,shot,notice,clear:(a,b)=>clearShot(a,b,cover),
    read(){try{return JSON.parse(localStorage.getItem(key))}catch{return null}},
    write(data){try{localStorage.setItem(key,JSON.stringify(data))}catch{storage=false}}
  })
  const {s,player}=fight
  async function load(){
    const loader=new GLTFLoader()
    const rigs=await Promise.all(['officer','investigator'].map(n=>loader.loadAsync('../'+n+'.glb')))
    const hero=fighter(group,rigs[Number(actor==='investigator')],null,{actor})
    rigs.forEach(g=>prepare(g.scene))
    const gang=members.filter(m=>m.crew==='Gator Boys'&&m.rank!=='Boss')
    const foes=Array.from({length:4},(_,i)=>{
      const c=gang[i%gang.length]
      const tag=document.createElement('div')
      tag.className='gasTarget';document.body.append(tag);markers.push(tag)
      return fighter(group,rigs[c.base],c,{})
    })
    return {hero,foes}
  }
  function action(e){
    if(!inside()||paused()||e.repeat||e.ctrlKey||e.metaKey)return
    if(e.code==='KeyF'){
      if(s.mode==='fight')fight.cuff()
      else if(s.mode!=='complete'||e.shiftKey){
        if(models)fight.begin(s.mode==='complete')
        else if(!loading)loading=load().then(result=>{
          models=result
          if(inside())fight.begin(s.mode==='complete')
        }).catch(error=>{loading=null;notice('Could not load the crew · F retry');console.error(error)})
      }
    }
    if(s.mode!=='fight')return
    if(e.code==='KeyX')fight.command()
    if(e.code==='Space'&&!player.reload&&player.ammo<15)player.reload=player.gun.reload
  }
  window.addEventListener('keydown',action)
  function draw(a,m,dt){
    m.pose(a,dt)
    m.pivot.position.y=a.y+.02+Math.min(1,a.down/.42)*.2
  }
  function frame(dt,held){
    const active=inside()&&!paused()
    hud.hidden=!active
    group.visible=active&&s.mode==='fight'
    foot.body.visible=me.on&&!group.visible
    canvas.style.cursor=group.visible?'crosshair':''
    markers.forEach(m=>m.hidden=true)
    if(!active){click=false;return}
    const pad=held.pad
    const here=local(me.x,me.z,me.y)
    Object.assign(player,here,{pace:me.v,stride:me.h+Math.PI/2,crouch:!!held.KeyV})
    if(pad){
      if(pad.press(3))action({code:'KeyF',shiftKey:pad.down[4]})
      if(pad.press(2))action({code:'Space'})
      if(pad.press(4))action({code:'KeyX'})
    }
    if(group.visible){
      camera.updateMatrixWorld()
      const origin=project(player)
      let best=Infinity
      aim=null
      s.foes.forEach((a,i)=>{
        const p=project(a),tag=markers[i]
        if(!fight.active(a))return
        const d=gap(a,player),visible=clearShot(player,a,cover)
        const px=(p.x-pointer.x)*innerWidth/2,py=(p.y-pointer.y)*innerHeight/2
        const error=pad?aimScore(pad,(p.x-origin.x)*innerWidth,(origin.y-p.y)*innerHeight,d):Math.hypot(px,py*.6)
        if(live(a)&&visible&&p.z<1&&(pad?Math.abs(p.x)<1&&Math.abs(p.y)<1:error<Math.max(18,innerHeight/Math.max(8,d)*.5))&&error<best){best=error;aim=a}
        const k=Math.min(1,.81/Math.abs(p.x),.68/Math.abs(p.y))*(p.z>1?-1:1)
        tag.hidden=false
        tag.style.left=(50+p.x*k*50)+'%'
        tag.style.top=(50-p.y*k*50)+'%'
        tag.textContent=(a.outcome?(d<2?'F · Cuff':'Hands up'):a.who)+(visible?'':' · Cover')+' · '+Math.round(d*3.281)+' ft'
      })
      if(aim)markers[s.foes.indexOf(aim)].textContent='✛ '+aim.who
      const ray=new T.Raycaster()
      ray.setFromCamera(pointer,camera)
      const point=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-me.y-1),new T.Vector3())
      player.heading=aim?Math.atan2(aim.x-here.x,aim.z-here.z):point?Math.atan2(point.x-me.x,point.z-me.z):player.stride
      const wade=me.wade
      if(click||pad?.press(7))fight.fire(aim)
      click=false
      fight.tick(dt)
      me.wade=wade
      draw(player,models.hero,dt)
      models.foes.forEach((m,i)=>{
        const a=s.foes[i]
        m.pivot.visible=!!a
        if(a)draw(a,m,dt)
      })
      flashTime-=dt
      if(flashTime<=0){line.visible=false;light.intensity=0}
    }
    const done=s.mode==='complete'
    title.textContent=done?'Radio log recovered · Tire and Junk Row':s.mode==='failed'?'Officer down · F retry wave':s.mode==='fight'?
      'Wave '+(s.wave+1)+' / 3 · Health '+player.hp+' · '+(player.reload?'Reloading':player.ammo+' / 15'):
      loading&&!models?'Loading crew…':'F · '+(s.mode==='cleared'?'Continue':'Start')+' wave '+(s.mode==='cleared'?s.wave+2:s.wave+1)
    info.textContent=performance.now()<until?message:
      (s.radio?'Radio sent':s.alarm&&live(s.foes[0])?'Radio in '+Math.ceil(12-s.alarm)+' s':'Radio silent')+
      ' · '+s.cuffs+' cuffed · '+s.down+' down'+(s.shots?' · Shots reported':'')+(storage?'':' · Session only')
    help.textContent=done?'Shift + F  Replay':s.mode==='fight'?'Click fire · Space reload · V crouch · X command · F cuff':s.mode==='cleared'?'Checkpoint saved · Ready for the next wave':'Stop the lookout before the call. Use cover or order surrender.'
    if(pad){
      title.textContent=title.textContent.replace(/\bF\b/g,'Y / △')
      info.textContent=info.textContent.replace(/\bF\b/g,'Y / △').replace('Space','X / □')
      if(done)help.textContent='LB + Y / L1 + △  Replay'
      else if(s.mode==='fight')help.textContent='RS aim · RT/R2 fire · X/□ reload · B/○ crouch · LB/L1 command · Y/△ cuff'
    }
  }
  return {frame,state:s,player,fighting:()=>inside()&&s.mode==='fight'}
}
