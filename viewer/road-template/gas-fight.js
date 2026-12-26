import {tireRow,tireObjective} from './tire-row.js'
import {trapModels} from './trap-models.js'
import {lodge,objective,outcome} from './lodge.js'
import {aimScore} from './controller.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {fighter} from '../combat/actor.js'
import {prepare} from '../people/models.js'
import {members} from '../people/crews.js'
import {gasCase,clearShot,live,gap} from './gas-case.js'

export function gasFight(scene,camera,canvas,foot,place,sound,actor='deputy',site='gas'){
  const tire=site==='tire',compound=site==='lodge',staged=tire||compound
  const plot=place.walks.find(w=>w.name===(tire?'Tire and junk row':compound?'Hunting lodge':'Gas station'))
  if(!plot)return null
  // Decks carry the officer but aren't part of the wall collider list.
  const cover=[...plot.cols,...plot.floors.filter(f=>f.y>2.5).map(f=>({...f,y0:f.y-.12,y1:f.y}))]
  const group=new T.Group()
  group.position.set(plot.x,0,plot.z)
  scene.add(group)
  const hazards=trapModels(group)
  const hud=document.createElement('aside')
  hud.id=tire?'tireRow':compound?'theLodge':'runningEmpty';hud.className='caseHud'
  hud.innerHTML='<b>COUNT THE TIRES &nbsp; / &nbsp; RUNNING ON EMPTY</b><strong></strong><span></span><small></small>'
  document.body.append(hud)
  const [,title,info,help]=hud.children
  if(tire)hud.firstChild.textContent='COUNT THE TIRES   /   03   /   TIRE AND JUNK ROW'
  const warning=document.createElement('div')
  warning.style.color='#ffd07c'
  hud.append(warning)
  if(compound)hud.firstChild.textContent='COUNT THE TIRES   /   06   /   THE LODGE'
  const waypoint=document.createElement('div')
  if(staged){waypoint.className='gasTarget waypoint';waypoint.hidden=true;document.body.append(waypoint)}
  const key=(tire?'delta.tireRow.v1.':compound?'delta.theLodge.v1.':'delta.runningEmpty.v1.')+actor
  const me=foot.me,local=(x,z,y)=>({x:x-plot.x,z:z-plot.z,y})
  const inside=()=>me.on&&foot.walkAt(me.x,me.z)===plot
  const paused=()=>document.hidden||document.getElementById('map').classList.contains('on')
  let message='',until=0,loading,models,storage=true,aim,click,flashTime=0
  function notice(text,kind){
    message=text;until=performance.now()+2300
    if(kind)sound.puff('bandpass',kind==='alarm'?2300:kind==='glass'?4800:280,.6,.38)
  }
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
  function spawn(p,route){
    // The two boat starts are beyond the trimmed shoreline. Meet them on the bank.
    const [x,z,y]=tire?(tireRow.posts[route][p.id]||p.from):compound?(lodge.posts[p.id]||p.from):p.id.startsWith('3')?p.to:p.from
    for(let r=0;r<5;r+=.4)for(let i=0;i<12;i++){
      const at=ground(x+r*Math.cos(i*Math.PI/6),z+r*Math.sin(i*Math.PI/6),y)
      if(at)return at
    }
    return {x,z,y}
  }
  function move(a,b,dt){
    const target=!staged&&gap(a,b)>16?{x:a.to[0],z:a.to[1]}:b
    if(Math.hypot(a.x-target.x,a.z-target.z)<.4)return
    if(staged&&gap(a,b)>29)return
    const h=Math.atan2(target.x-a.x,target.z-a.z)
    const flank=compound&&gap(a,b)>9?({'1E':.6,'2C':-.5,'3B':.7,'3E':-.7}[a.id]||0):0
    for(const turn of [flank,.65,-.65,1.25,-1.25]){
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
  const fight=gasCase({compound,tire,spawn,move,shot,notice,clear:(a,b)=>clearShot(a,b,cover),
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
    const foes=Array.from({length:tire?5:compound?6:4},(_,i)=>{
      const c=gang[i%gang.length]
      const tag=document.createElement('div')
      tag.className='gasTarget';document.body.append(tag);markers.push(tag)
      return fighter(group,rigs[c.base],c,{})
    })
    const boss=compound&&members.find(m=>m.name==='Russ Cade')
    return {hero,foes,cade:boss&&fighter(group,rigs[boss.base],boss,{})}
  }
  function action(e){
    if(!inside()||paused()||e.repeat||e.ctrlKey||e.metaKey)return
    if(e.code==='KeyF'){
      if(s.mode==='evidence')fight.evidence(e.shiftKey)
      else if(s.mode==='fight')fight.cuff(e.shiftKey)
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
    if(staged){
      waypoint.hidden=true
      hud.classList.toggle('hit',group.visible&&player.hurt>0)
    }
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
        const floor=staged&&Math.abs(a.y-here.y)>2?(a.y>here.y?' ↑':' ↓'):''
        tag.textContent=(a.outcome?(d<2?(pad?'Y/△ · Cuff':'F · Cuff'):'Hands up'):a.who)+floor+(visible?'':' · Cover')+' · '+Math.round(d*3.281)+' ft'
      })
      if(aim)markers[s.foes.indexOf(aim)].textContent='✛ '+aim.who+(aim.id==='4F'?' · '+aim.hp+'/5':'')
      const ray=new T.Raycaster()
      ray.setFromCamera(pointer,camera)
      const point=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-me.y-1),new T.Vector3())
      player.heading=aim?Math.atan2(aim.x-here.x,aim.z-here.z):point?Math.atan2(point.x-me.x,point.z-me.z):player.stride
      const wade=me.wade
      if(click||pad?.press(7))fight.fire(aim)
      click=false
      fight.tick(dt)
      hazards(s.traps)
      me.wade=wade
      draw(player,models.hero,dt)
      if(models.cade)models.cade.pivot.visible=false
      models.foes.forEach((m,i)=>{
        const a=s.foes[i]
        m.pivot.visible=!!a&&a.id!=='4F'
        if(a?.id==='4F'){m=models.cade;m.pivot.visible=true}
        if(a)draw(a,m,dt)
      })
      flashTime-=dt
      if(flashTime<=0){line.visible=false;light.intensity=0}
    }
    warning.textContent=s.mode==='fight'&&s.warning?s.warning+' · Hold '+(pad?'B/○':'V')+' to bypass':s.mode==='fight'&&player.slip?'Slowed by oil':''
    if(staged){
      const key=pad?'Y/△':'F',alt=pad?'LB+Y / L1+△':'Shift+F'
      const stats=s.cuffs+' cuffed · '+s.down+' down'+(storage?'':' · Session only')
      if(s.mode==='complete'){
        if(tire){
          title.textContent='MS 714 matched · Finn Lowe'
          info.textContent=stats+' · '+s.tripped+' traps triggered'
          help.textContent='Lead · Sunken Quarter   /   '+alt+' replay'
          return
        }
        title.textContent=outcome(s)
        info.textContent='Hijack list '+s.list.toLowerCase()+' · '+stats
        help.textContent=(s.list==='Burned'?'Investigator alerted':'Evidence filed')+' · '+alt+' replay'
        return
      }
      const step=tire?tireObjective(s,here):objective(s,here)
      const scene='Scene '+(s.wave+1)+(tire?'/3 · ':'/4 · ')
      if(s.mode==='fight'){
        const left=s.foes.filter(fight.active).length
        title.textContent=scene+(tire?(s.wave===1&&s.routes[1]?'Junk Alley ambush':tireRow.plan.list[s.wave].title):lodge.plan.list[s.wave].title)
        info.textContent='Health '+player.hp+' · '+(player.reload?'Reloading':player.ammo+'/15')+' · '+left+' left'
        const deal=s.foes.some(a=>a.id==='4F'&&a.outcome==='Surrendered')
        const cade=s.foes.find(a=>a.id==='4F'&&live(a)&&a.hp<=2)
        help.textContent=deal?key+' arrest Cade · '+alt+' take deal':cade?(pad?'LB/L1':'X')+' · Demand Cade’s surrender up close':performance.now()<until?message.replace(/\bF\b/g,pad?'Y/△':'F').replace('Space',pad?'X/□':'Space'):
          pad?'RT/R2 fire · X/□ reload · B/○ crouch · LB/L1 command · Y/△ cuff':'Click fire · Space reload · V crouch · X command · F cuff'
      }else if(s.mode==='failed'){
        title.textContent='Officer down · '+key+' retry scene'
        info.textContent=step.name
        help.textContent='Retry restores the last checkpoint.'
      }else{
        title.textContent=(s.mode==='evidence'?'Evidence · ':scene)+step.name
        info.textContent=(s.mode==='evidence'?outcome(s):stats)
        help.textContent=!models&&performance.now()<until?message:loading&&!models?'Loading crew…':step.ready?
          (s.mode==='evidence'?key+' secure list · '+alt+' burn list':key+' begin · '+step.hint):
          'Reach the marker · '+step.hint
        if(tire&&s.mode==='evidence'){
          info.textContent=performance.now()<until?message:step.hint
          help.textContent=step.ready?key+' log MS 714 · '+alt+' log MS 741':'Return to the tire shop office'
        }
        camera.updateMatrixWorld()
        const p=project(step),k=Math.min(1,.8/Math.abs(p.x),.6/Math.abs(p.y))*(p.z>1?-1:1)
        waypoint.hidden=step.ready
        waypoint.style.left=(50+p.x*k*50)+'%'
        waypoint.style.top=(50-p.y*k*50)+'%'
        waypoint.textContent='◆ '+step.name+' · '+Math.round(step.distance*3.281)+' ft'
      }
      return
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
  return {frame,state:s,player,slowed:()=>inside()&&s.mode==='fight'&&player.slip>0,rendering:()=>group.visible,fighting:()=>inside()&&s.mode==='fight'}
}
