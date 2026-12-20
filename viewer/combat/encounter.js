import {arm,gunFor} from './arms.js'
import {bystanders} from './civilians.js'
import {rammer} from './rammer.js'
import {firstAid} from './medical.js'
import {policing} from './police.js'
import {suspect,reactions,hostile,route} from './suspects.js'
import {handling} from './handling.js'
import {advance,blocked} from '../town/simulation.js'

export const pistols={
  delta:{name:'Delta',impulse:1,mag:12,damage:34,interval:.21,reload:1.25,pitch:1,color:0x333940,length:1},
  reed:{name:'Reed',impulse:.74,mag:10,damage:29,interval:.16,reload:1.08,pitch:1.22,color:0x70634c,length:.78},
  levee:{name:'Levee',impulse:1.55,mag:8,damage:51,interval:.32,reload:1.5,pitch:.84,color:0x999b96,length:1.12}
}
export const cover=[
  {x:-.5,z:-.9,w:3.9,d:1.8,car:true},
  {x:-6.3,z:-2.25,w:2.3,d:1.2},
  {x:4.4,z:3.1,w:2.3,d:1.2},
  {x:6,z:-4.1,w:1.2,d:1.2}
]
export const limits={left:-10,right:10,back:-8.75,front:6}
const range=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)

// Intersect a finite ray with solid cover before testing character silhouettes.
export function trace(origin,angle,solids,targets,max=32){
  const dx=Math.sin(angle),dz=Math.cos(angle)
  let distance=max,hit=null,wall=null,nx=0,nz=0
  for(const b of solids){
    if(b.barrel){
      const x=b.x-origin.x,z=b.z-origin.z,r=b.w/2
      const along=x*dx+z*dz,disc=r*r-(x*dz-z*dx)**2
      if(disc<0)continue
      const t=along-Math.sqrt(disc)
      if(t>=0&&t<distance){
        distance=t;wall=b;nx=(dx*t-x)/r;nz=(dz*t-z)/r
      }
      continue
    }
    let lo=0,hi=distance,faceX=0,faceZ=0
    for(const [offset,half,dir,isX] of [[b.x-origin.x,b.w/2,dx,true],[b.z-origin.z,b.d/2,dz,false]]){
      if(Math.abs(dir)<1e-7){
        if(Math.abs(offset)>half)hi=-1
      }else{
        const u=(offset-half)/dir,v=(offset+half)/dir
        if(Math.min(u,v)>lo){
          faceX=isX?-Math.sign(dir):0
          faceZ=isX?0:-Math.sign(dir)
        }
        lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v))
      }
    }
    if(hi>=lo){wall=b;distance=lo;nx=faceX;nz=faceZ}
  }
  for(const t of targets){
    if(t.hp<=0||t.outcome||t.mode==='Flee')continue
    const x=t.x-origin.x,z=t.z-origin.z
    const along=x*dx+z*dz,side=x*dz-z*dx
    const r=t.crouch?.29:.44
    if(along<=0||along>=distance||Math.abs(side)>r)continue
    distance=along;hit=t;wall=null
  }
  return {x:origin.x+dx*distance,z:origin.z+dz*distance,hit,wall,distance,nx,nz,dx,dz}
}

// Each follow-up starts with fresh colliders. Only the barrel moves intact.
export function missionCover(base,stage){
  if(!stage)return base
  const walls=base.filter(b=>!cover.includes(b)||b.car).map(b=>({
    ...b,material:b.car?'metal':b.material||'wood'
  }))
  for(const b of cover.filter(b=>!b.car)){
    const count=Math.round(b.w/1.15)
    for(let i=0;i<count;i++)walls.push({
      x:b.x+(i-(count-1)/2)*1.15,z:b.z,w:1.14,d:1.2,material:'wood',strength:2
    })
  }
  for(const x of [-8,3.3])walls.push({x,z:-1.8,w:.86,d:.86,material:'metal',barrel:true,fuel:stage===2&&x===-8,vx:0,vz:0,spin:0,yaw:0})
  for(const x of [-3.5,2.1])walls.push({x,z:-4.3,w:1.9,d:.12,material:'glass',strength:.4})
  return walls
}

export function shotPath(origin,angle,solids,targets,stage,impulse){
  const path=[]
  let energy=1,left=32
  while(true){
    const p=trace(origin,angle,solids,targets,left)
    path.push(p)
    p.energy=energy
    if(!stage||!p.wall)break
    const b=p.wall,power=impulse*energy
    p.power=power
    if(b.strength!=null){
      b.strength-=power
      if(b.strength<=0){
        p.broken=true
        solids.splice(solids.indexOf(b),1)
      }
    }
    const dot=p.dx*p.nx+p.dz*p.nz
    const hard=b.material==='metal'||b.material==='concrete'
    const bounce=stage>=2&&hard&&dot<0&&dot>-.46&&path.length<3
    if(b.barrel){
      if(b.fuel&&!bounce&&power>.5)b.fuse??=1.65
      const push=power*(bounce?1:3.4)
      b.vx+=p.dx*push;b.vz+=p.dz*push
      b.spin+=((p.z-b.z)*p.dx-(p.x-b.x)*p.dz)*push*4
    }
    left-=p.distance+.01
    if(!bounce||left<=0)break
    p.bounce=true
    energy*=b.material==='metal'?.64:.48
    angle=Math.atan2(p.dx-2*dot*p.nx,p.dz-2*dot*p.nz)
    origin={x:p.x+.01*p.nx,z:p.z+.01*p.nz}
  }
  return path
}

export function drift(solids,actors,dt){
  for(const b of solids){
    if(!b.barrel)continue
    const steps=Math.max(1,Math.ceil(Math.hypot(b.vx,b.vz)*dt/.09))
    for(let i=0;i<steps;i++){
      for(const axis of ['x','z']){
        const v='v'+axis,old=b[axis]
        b[axis]+=b[v]*dt/steps
        if(Math.abs(b.x)>10||b.z<limits.back||b.z>limits.front||
          solids.some(o=>o!==b&&Math.abs(b.x-o.x)<(o.w+b.w)/2&&Math.abs(b.z-o.z)<(o.d+b.d)/2)||
          actors.some(a=>a.hp&&!a.outcome&&range(a,b)<.8)){
          b[axis]=old;b[v]*=-.26
        }
      }
    }
    b.yaw+=b.spin*dt
    const drag=Math.exp(-3*dt)
    b.vx*=drag;b.vz*=drag;b.spin*=drag
  }
}

// Snapshot cover before breaking panes so damage never depends on iteration order.
export function advanceFuel(solids,actors,dt){
  const drum=solids.find(b=>b.fuel&&b.fuse!=null)
  if(!drum)return
  drum.fuse-=dt
  if(drum.fuse>0)return
  solids.splice(solids.indexOf(drum),1)
  const glass=solids.filter(b=>b.material==='glass'&&b.strength&&range(drum,b)<6)
  for(const a of actors){
    const d=range(a,drum)
    if(d>=5||!a.hp||a.outcome||a.mode==='Flee'||a.concealed)continue
    const angle=Math.atan2(a.x-drum.x,a.z-drum.z)
    const obstacle=trace(drum,angle,solids,[],d).wall
    const cover=obstacle&&obstacle.material!=='glass'?.15:1
    a.hp=Math.max(0,a.hp-Math.round(74*(1-d/5)*cover))
    a.hurt=.26
  }
  for(const pane of glass)solids.splice(solids.indexOf(pane),1)
  return {type:'blast',drum,glass}
}

function unit(x,z,heading){
  return {x,z,hp:100,heading,hurt:0,kick:0,travel:0,pace:0,down:0}
}
export function encounter(solids,gun=pistols.delta,vest=false,stage=0,pouch=false,loadout=null,pair=false,positions=null,rules=null){
  const player=Object.assign(unit(-3.6,3.4,2.94),{ammo:gun.mag,reload:0,cool:0,crouch:false})
  const spawns=[
    [[-4.6,-6.55],[2.6,-6.8],[6.9,.7]],
    [[-3.4,-6.6],[2.3,-6.8],[7.6,-2.5]],
    [[-8.5,-4.8],[.5,-6.4],[7.8,1.6]]
  ]
  const foes=(positions??spawns[stage].slice(0,pair&&!stage?2:3)).map(([x,z],i)=>suspect(unit(x,z,0),i))
  const state={player,foes,elapsed:0,result:'',shots:0,hits:0,events:[]}
  const bounds=rules?.bounds??limits
  const waves=rules?.waves??[]
  Object.assign(state,{bounds,aggressive:!!rules,wave:1,waves:waves.length+1,pending:waves.reduce((n,size)=>n+size,0),clearedAt:null,arrivals:[]})
  const guns=loadout?.guns??[gun,...Object.values(pistols).filter(g=>g!==gun)].slice(0,stage+1)
  if(stage)foes[2].concealed=stage===1?'Undercover':'Hidden'
  const crowd=bystanders(state,solids,trace)
  function holdFire(angle){
    const hit=trace(player,angle,solids,[...foes,...state.civilians]).hit
    if(state.protected?.length&&trace(player,angle,solids,state.protected,hit?range(player,hit):32).hit){
      crowd.announce('Hold fire · Unarmed person crossing')
      return true
    }
    if(state.eli){
      const witness=trace(player,angle,solids,[{...state.eli,hp:1}])
      if(witness.hit){crowd.announce('Hold fire · Eli in line');return true}
    }
    if(!hit?.profile&&!hit?.concealed)return false
    crowd.announce('Hold fire · Unidentified person in line')
    return true
  }
  const handle=handling(player,guns,state,loadout?.reserves,holdFire)
  const roster=[player,...foes]
  const respond=reactions(state,stage,solids,roster,trace,move,shoot,({x,z})=>{
    const reinforcement=suspect(unit(x,z,0),3)
    reinforcement.cool=2
    foes.push(reinforcement);roster.push(reinforcement)
  })
  function move(a,x,z,dt,speed){
    // Gunmen on an upstairs walkway stay where they came out.
    if(a.perch){a.pace=0;return 0}
    const before={...a}
    const dist=advance(a,{x,z},dt*speed/1.32,solids)
    a.x=Math.max(bounds.left,Math.min(bounds.right,a.x))
    a.z=Math.max(bounds.back,Math.min(bounds.front,a.z))
    // Defenders will not come further out than their line.
    if(a.hold!=null)a.z=Math.min(a.z,Math.max(a.hold,before.z))
    // A gunman stuck out of sight for a while squeezes past the others.
    if(!(a.blind>6)&&roster.some(b=>a!==b&&hostile(b)&&range(a,b)<.8&&range(a,b)<range(before,b))){
      a.x=before.x;a.z=before.z
    }
    a.pace=dt?range(a,before)/dt:0
    if(a.pace>.05){
      a.stride=Math.atan2(a.x-before.x,a.z-before.z)
      a.travel+=a.pace*dt
    }
    return dist
  }
  function shoot(a,angle){
    const user=a===player
    const officer=rules&&(a===state.police.partner||state.support.includes(a))
    const backers=rules?officers().filter(o=>o.hp):[]
    // Every third shot goes at an officer the gunman can see.
    if(!user&&!officer&&backers.length&&++volley%3===0){
      const mark=backers.filter(o=>range(a,o)<16&&!trace(a,Math.atan2(o.x-a.x,o.z-a.z),solids,[],range(a,o)).wall)
        .sort((x,y)=>range(a,x)-range(a,y))[0]
      if(mark)angle=a.heading=Math.atan2(mark.x-a.x,mark.z-a.z)
    }
    // Duck after a standing shot is lined up to evade it.
    const ducked=player.crouch&&!a.aimLow
    const path=shotPath(a,angle,solids,user?foes:[...ducked?[]:[player],...backers],stage,user?player.gun.impulse:1)
    let end=path.at(-1)
    const car=user?ram?.shot(a,angle,end.distance):null
    if(car!=null){
      end=path[path.length-1]={...end,hit:null,x:a.x+Math.sin(angle)*Math.min(car,end.distance),z:a.z+Math.cos(angle)*Math.min(car,end.distance)}
    }
    if(end.wall?.wrecker)state.towHits=(state.towHits||0)+1
    a.kick=.145
    if(end.hit){
      const b=end.hit
      // Buckshot loses its punch with distance.
      const spread=a.arm?.pump&&range(a,b)>5?.45:1
      const damage=user?player.gun.damage:b!==player?20:a.arm?a.arm.damage*spread*(vest?.8:1):rules?(vest?7:9):(vest?11:14)
      b.hp=Math.max(0,b.hp-Math.round(damage*end.energy))
      b.hurt=.26
      if(user){
        state.hits++
        b.wind=0;b.cool=Math.max(.55,b.cool)
        b.side*=-1
      }
    }
    state.events.push({type:'shot',a,end,path})
  }
  const aid=firstAid(state,pouch,solids,trace)
  if(loadout)state.medical.kits=loadout.kits
  const police=policing(state,solids,trace,move,unit)
  // The next wave rushes in while the last gunman of this one is still up.
  let waveIn=1.5,coming=null,comingIn=0
  function reinforce(dt){
    if(!state.pending||foes.filter(hostile).filter(a=>a.outcome!=='Surrendered').length>1)return
    const size=waves[state.wave-1]
    if(coming){
      comingIn-=dt
      if(comingIn>0)return
      arrive(coming)
      coming=null;waveIn=1.5
      return
    }
    waveIn-=dt
    if(waveIn>0)return
    // An arena can choose where each wave comes from.
    const chosen=rules.pick?.(state.wave+1)
    if(chosen){
      coming=chosen;comingIn=.6
      for(const [i,p] of coming.entries())if(p.door)state.arrivals.push({door:p.door,at:state.elapsed+i*(rules.stagger??0)})
      return
    }
    const open=rules.entries.filter(p=>!blocked(p.x,p.z,solids)&&roster.every(o=>range(p,o)>1.2))
    const far=open.filter(p=>range(p,player)>=8).sort((a,b)=>range(a,player)-range(b,player))
    const points=[...far,...open.filter(p=>!far.includes(p)).sort((a,b)=>range(b,player)-range(a,player))]
    // Doors swing first, then the gunmen step through.
    coming=points.slice(0,size);comingIn=.6
    // Some arenas open their doors one after another.
    for(const [i,p] of coming.entries())if(p.door)state.arrivals.push({door:p.door,at:state.elapsed+i*(rules.stagger??0)})
  }
  // Vehicle crews add to the fight without counting as one of the waves.
  function join(points){
    for(const [i,{x,z,door}] of points.entries()){
      const next=suspect(unit(x,z,Math.atan2(player.x-x,player.z-z)),foes.length)
      if(rules.leg!=null)arm(next,gunFor(rules.leg,foes.length))
      // A vehicle's crew can land just past the edge, where no route starts.
      if(bounds){next.x=Math.max(bounds.left,Math.min(bounds.right,x));next.z=Math.max(bounds.back,Math.min(bounds.front,z))}
      const {perch,hold,gun}=points[i]
      if(gun)arm(next,gun)
      Object.assign(next,{perch,hold,cool:1.2+i*.35,morale:6,from:door&&{x:door.x,z:door.z,at:state.elapsed+i*(rules.stagger??0)}})
      // A hurt driver gives up where they are. Cuffing them is worth a lead.
      if(points[i].hurt){
        Object.assign(next,{hp:25,mode:'Hands up',outcome:'Surrendered',driver:true,crouch:true})
        crowd.announce('Driver hurt · Cuff them for a lead')
      }
      foes.push(next);roster.push(next)
    }
  }
  function arrive(points){
    const size=points.length
    join(points)
    state.wave++
    state.pending-=size
    // Each wave brings a breather: resupply and some health back.
    for(const p of [...state.pickups,...state.medical.supplies])if(p.taken)p.wait=0
    player.reserve=Math.max(player.reserve,player.gun.mag*2)
    player.hp=Math.min(100,player.hp+25)
    crowd.announce('Wave '+state.wave+' of '+state.waves+' · '+(rules.resupply??'Resupply in the alley'))
    state.events.push({type:'radio'})
  }
  // In the alleys backup can be shot down, and each call starts a cooldown.
  const officers=()=>[state.police.partner,...state.support].filter(Boolean)
  state.backupWait=0
  // A wreck or a shoved dumpster can land on someone. Put them on the nearest open ground.
  function unstick(){
    for(const a of [...roster,...officers()]){
      if(a.concealed||!blocked(a.x,a.z,solids))continue
      search:for(let r=.25;r<=6;r+=.25)for(let i=0;i<16;i++){
        const x=a.x+Math.sin(i*Math.PI/8)*r,z=a.z+Math.cos(i*Math.PI/8)*r
        if(x<bounds.left||x>bounds.right||z<bounds.back||z>bounds.front||blocked(x,z,solids))continue
        a.x=x;a.z=z
        break search
      }
    }
  }
  let second=0,volley=0,treat=0
  function call(want){
    if(state.backupWait>0)return crowd.announce('Backup unavailable · '+Math.ceil(state.backupWait)+' s')
    const room=2-officers().filter(o=>!o.dead).length-(state.police.eta?1:0)-(second>0?1:0)
    if(room<=0)return crowd.announce('Two officers are already with you')
    let count=Math.min(want,room)
    const eta=state.crowd.calls?1.5:3
    const partner=state.police.partner
    if(!state.police.eta&&(!partner||partner.dead)){
      state.police.partner=null;state.police.eta=eta;count--
    }
    if(count)second=eta
    state.backupWait=want===2?90:60
    state.events.push({type:'radio'})
    crowd.announce(want===2?'Dispatch · Two officers en route':'Dispatch · Backup en route')
  }
  // Downed officers have 30 seconds, and can be brought back twice.
  function casualties(input,dt){
    state.backupWait=Math.max(0,state.backupWait-dt)
    if(second>0&&(second-=dt)<=0){
      const officer=Object.assign(unit(player.x+1.2,player.z,player.heading),
        {gun:player.gun,raised:1,action:'',ammo:1,mode:'Assist',cool:.8,plan:0,steps:[]})
      if(blocked(officer.x,officer.z,solids))officer.x=player.x-1.2
      const slot=state.support.findIndex(o=>o.dead)
      if(slot<0)state.support.push(officer)
      else state.support[slot]=officer
    }
    for(const o of officers()){
      if(o.hp){o.fallen=false;continue}
      o.down+=dt
      if(!o.fallen){
        Object.assign(o,{fallen:true,downs:(o.downs??0)+1,left:30,pace:0,kick:0})
        o.dead=o.downs>2
        crowd.announce(o.dead?'Officer lost':'Officer down! Hold T beside them · 30 s')
      }else if(!o.dead&&(o.left-=dt)<=0){
        o.dead=true
        crowd.announce('Officer lost')
      }
    }
    state.officerDown=officers().some(o=>!o.hp&&!o.dead)
    const patient=officers().find(o=>!o.hp&&!o.dead&&range(o,player)<=1.7)
    if(!patient||!input.assist||input.x||input.z||player.hurt){
      if(treat)player.treating=''
      treat=0
      return input
    }
    treat+=dt
    player.treating='patient'
    player.heading=Math.atan2(patient.x-player.x,patient.z-player.z)
    state.aidProgress=Math.min(1,treat/2)
    if(treat>=2){
      Object.assign(patient,{hp:60,down:0,fallen:false,cool:1})
      treat=0;player.treating=''
      state.events.push({type:'treated'})
      crowd.announce('Officer back up'+(patient.downs>1?' · Next time is the last':''))
    }
    return {...input,assist:false,fire:false,heal:false}
  }
  // Extra officers called in after going down. They stay close and return fire.
  if(rules?.leg!=null)for(const [i,a] of foes.entries())arm(a,gunFor(rules.leg,i))
  state.support=[]
  state.leadText=rules?.lead
  function support(dt){
    if(state.support.length<(rules?.support??0)){
      for(let i=0;i<rules.support;i++)state.support.push(Object.assign(unit(player.x+(i?1:-1),player.z,player.heading),
        {gun:player.gun,raised:1,action:'',ammo:1,mode:'Assist',cool:.8+i*.6,plan:0,steps:[]}))
    }
    const partner=state.police.partner
    if(partner&&partner.cool===undefined)Object.assign(partner,{cool:.8,plan:0,steps:[],raised:1})
    const fighting=partner&&!state.police.clear&&foes.some(a=>hostile(a)&&a.mode!=='Flee')
    for(const officer of fighting?[...state.support,partner]:state.support){
      if(!officer.hp)continue
      officer.cool=Math.max(0,officer.cool-dt);officer.kick=Math.max(0,officer.kick-dt)
      officer.pace=0;officer.plan-=dt
      if(range(officer,player)>3){
        if(officer.plan<=0){
          officer.steps=route(officer,solids,foes,p=>range(p,player)*2,bounds)
          officer.plan=.6
        }
        while(officer.steps.length&&range(officer,officer.steps.at(-1))<.15)officer.steps.pop()
        const next=officer.steps.at(-1)
        if(next)move(officer,next.x-officer.x,next.z-officer.z,dt,4)
      }
      const aim=a=>Math.atan2(a.x-officer.x,a.z-officer.z)
      const target=foes.filter(a=>hostile(a)&&!a.concealed&&a.mode!=='Flee'&&range(a,officer)<12&&
        !trace(officer,aim(a),solids,[],range(a,officer)).wall).sort((a,b)=>range(a,officer)-range(b,officer))[0]
      if(!target)continue
      officer.heading=aim(target)
      // Never fire through the officer they came to help.
      if(officer.cool||trace(officer,officer.heading,solids,[player],range(target,officer)).hit)continue
      const end=trace(officer,officer.heading,solids,foes)
      officer.cool=1.2;officer.kick=.145
      if(end.hit){end.hit.hp=Math.max(0,end.hit.hp-20);end.hit.hurt=.26}
      state.events.push({type:'shot',a:officer,end:{...end,energy:1},path:[{...end,energy:1}]})
    }
  }
  // Used supplies come back somewhere else, and never where the player can see.
  let turn=0
  function restock(dt){
    const seen=state.seen??(p=>range(p,player)<13)
    const items=[...state.pickups,...state.medical.supplies]
    for(const item of items){
      if(!item.taken)continue
      item.wait=(item.wait??8)-dt
      if(item.wait>0)continue
      const free=(rules.spots??[]).filter(p=>!seen(p)&&!blocked(p.x,p.z,solids)&&
        !items.some(o=>!o.taken&&range(o,p)<2)&&range(item,p)>2)
      if(!free.length)continue
      const {x,z}=free[turn++*5%free.length]
      Object.assign(item,{x,z,taken:false,wait:null})
    }
  }
  const ram=rules?.cars&&rammer(state,solids,rules.cars,bounds,join,rules.luck,rules.ambushes)
  function step(dt,input){
    state.events.length=0
    if(state.result)return
    state.elapsed+=dt
    if(stage)drift(solids,roster,dt)
    if(stage===2||rules){
      const blast=advanceFuel(solids,rules?[...roster,...officers()]:roster,dt)
      if(blast)state.events.push(blast)
    }
    for(const a of roster){
      a.kick=Math.max(0,a.kick-dt)
      a.hurt=Math.max(0,a.hurt-dt)
      a.cool=Math.max(0,a.cool-dt)
      if(!a.hp)a.down+=dt
    }
    // A quick dive out of the way, in the direction of travel.
    player.diveRest=Math.max(0,(player.diveRest??0)-dt)
    if(input.dive&&!player.diveRest&&!player.knocked){
      const moving=input.x||input.z
      player.dive=.35;player.diveRest=1.2
      player.diveWay={x:moving?input.x:Math.sin(player.heading),z:moving?input.z:Math.cos(player.heading)}
      state.events.push({type:'dive'})
    }
    if(player.dive>0){
      player.dive=Math.max(0,player.dive-dt)
      move(player,player.diveWay.x,player.diveWay.z,dt,9)
      input={...input,x:0,z:0,fire:false}
    }
    if(player.knocked>0){
      player.knocked=Math.max(0,player.knocked-dt)
      input={...input,x:0,z:0,fire:false,crouch:true}
    }
    if(rules&&player.hp){
      state.aidProgress=0
      if(input.backup||input.backup2)call(input.backup2?2:1)
      input=casualties({...input,backup:false,backup2:false},dt)
    }
    player.crouch=input.crouch
    move(player,input.x,input.z,dt,input.crouch?1.65:input.run&&player.hp>30?5.2:3.25)
    player.heading=Math.atan2(input.aim.x-player.x,input.aim.z-player.z)
    input=aid.before(input,dt)
    const hpBefore=player.hp
    const shot=handle(police.before(input,dt),dt)
    if(shot!==undefined)shoot(player,shot)
    if(player.hp&&rules){
      ram?.update(dt)
      if(ram)unstick()
      if(state.events.some(e=>e.type==='rev'))crowd.announce('Vehicle! Get clear!')
      reinforce(dt);support(dt);restock(dt)}
    respond(dt)
    aid.after(dt,hpBefore)
    police.after(input,dt)
    if(state.police.clear)state.clearedAt??=state.elapsed
    crowd.update(dt,input)
    if(stage===2){
      if(state.events.some(e=>e.type==='blast'))crowd.announce('Explosion · Check for injuries')
      else if(solids.some(b=>b.fuse>0))crowd.announce('Fuel drum burning · Move away')
    }
    if(!player.hp)state.result='Officer down'

  }
  return {state,step}
}
