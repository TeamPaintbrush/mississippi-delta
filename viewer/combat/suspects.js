import {members} from '../people/crews.js'
import {blocked} from '../town/simulation.js'

export const crew=[members[1],members[0],members[3],members[2]]
export const hostile=a=>a.hp>0&&!a.outcome
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const heading=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z)
const position=({x,z})=>({x,z})

export function suspect(unit,i){
  const person=crew[i%crew.length]
  const capacity=[5,4,6,3][i%4]
  return Object.assign(unit,{role:person.rank,capacity,ammo:capacity,loading:0,
    cool:2.4+(i%4)*1.18,wind:0,mode:'Watch',memory:null,side:i===0?1:-1,
    stress:0,plan:0,retreat:0,route:[],outcome:'',morale:person.influence})
}

// Search the small street on a half-meter grid. Replan when cover changes or
// another actor gets in the way. Score reachable cells in travel order.
export function route(a,solids,actors,score,bounds={left:-10,right:10,back:-8.75,front:6}){
  const queue=[{...position(a),steps:0}],seen=new Set()
  let best=null,cost=Infinity
  for(let i=0;i<queue.length;i++){
    const p=queue[i]
    if(p.steps*.5>=cost)break
    const value=p.steps*.5+score(p)
    if(value<cost){best=p;cost=value}
    for(const [dx,dz] of [[.5,0],[-.5,0],[0,.5],[0,-.5]]){
      const x=p.x+dx,z=p.z+dz
      const key=Math.round(x*2)*64+Math.round(z*2)
      if(seen.has(key)||x<bounds.left||x>bounds.right||z<bounds.back||z>bounds.front)continue
      seen.add(key)
      if(blocked(x,z,solids)||actors.some(o=>o!==a&&o.hp&&!o.outcome&&dist(o,{x,z})<.8))continue
      queue.push({x,z,parent:p,steps:p.steps+1})
    }
  }
  const steps=[]
  for(let p=best;p?.parent;p=p.parent)steps.push(position(p))
  return steps
}

export function reactions(state,stage,solids,roster,trace,move,shoot,spawn){
  const {player,foes}=state
  const leader=foes[1]
  const sees=(a,b)=>!trace(a,heading(a,b),solids,[],dist(a,b)).wall
  let called=false,call=0,leaderLost=false
  function travel(a,mode,score,dt,speed){
    if(a.mode!==mode||a.plan<=0){
      a.route=route(a,solids,roster,score,state.bounds)
      a.plan=.7
    }
    a.mode=mode
    while(a.route.length&&dist(a,a.route.at(-1))<.13)a.route.pop()
    const next=a.route.at(-1)
    if(!next)return
    const face=a.heading
    move(a,next.x-a.x,next.z-a.z,dt,Math.min(speed,dist(a,next)/dt))
    if(mode!=='Flee')a.heading=face
    if(a.pace<.1)a.plan=0
  }
  // In a rush each gunman takes a side of the officer, and every other one holds cover.
  const crowd=(a,p)=>foes.reduce((n,o)=>n+(o!==a&&hostile(o)?Math.max(0,3.5-dist(p,o.goal??o)):0),0)
  const slot=i=>({x:player.x+Math.sin(i*2.4)*6,z:player.z+Math.cos(i*2.4)*6})
  function update(dt){
    if(!player.hp)return
    const heard=state.events.some(e=>e.type==='shot'&&e.a===player)
    const now=state.elapsed
    // A rushing crew does not fold when its first boss falls.
    const rush=state.aggressive
    if(leader&&!rush&&!leaderLost&&!hostile(leader)){
      leaderLost=true
      for(const a of foes){
        a.morale-=3
        a.retreat=1.1
      }
    }
    const visible=foes.filter(a=>hostile(a)&&!a.concealed&&a.mode!=='Flee'&&dist(a,player)<16&&sees(a,player))
    for(const [i,a] of foes.entries()){
      if(!player.hp)break
      if(!hostile(a))continue
      a.pace=0;a.plan-=dt
      a.retreat=Math.max(0,a.retreat-dt)
      if(a.concealed){
        if(leaderLost&&a.hp<55)a.concealed=''
        else{
          if(!a.revealAt&&(leaderLost||heard||now>1.75||dist(a,player)<5||state.events.some(e=>e.type==='order'))){
            a.revealAt=now+1.35
            state.events.push({type:'leather'})
          }
          if(!a.revealAt||now<a.revealAt){
            a.mode=a.revealAt?(stage===1?'Reaching':'Movement'):'Blending'
            continue
          }
          a.concealed=''
          a.cool=Math.max(1,a.cool)
        }
      }
      const sight=visible.includes(a)
      if(sight)a.blind=0
      const shared=visible.some(b=>dist(a,b)<9)
      if(rush||sight||shared||heard&&dist(a,player)<19){
        a.memory={...position(player),until:now+(sight||shared?4:2.6),source:sight?'seen':shared?'crew':'heard'}
      }else if(a.memory?.until<=now)a.memory=null
      if(heard&&a.memory&&a.stress<=0&&a.mode!=='Flee'){
        a.stress=2.8
        a.retreat=Math.max(a.retreat,.85)
      }
      a.stress-=dt
      if(a===leader&&(a.hurt>0||!a.memory))call=0
      if(a.hurt>0){
        a.retreat=Math.max(a.retreat,rush?.35:1.15)
        a.mode='Hit'
        continue
      }
      if(stage&&a!==leader&&a.mode!=='Flee'&&a.morale-(a.hp<55?3:0)<=1){
        a.wind=0;a.loading=0
        if(i===0||sight&&dist(a,player)<4){
          a.outcome='Surrendered';a.mode='Hands up'
          continue
        }
        a.mode='Flee';a.plan=0;a.escape=now+5
      }
      if(a.mode==='Flee'){
        if(Math.abs(a.x)>9.4){
          a.outcome='Escaped'
        }else if(now>a.escape){
          a.outcome='Surrendered';a.mode='Hands up'
        }else travel(a,'Flee',p=>(10-Math.abs(p.x))*2,dt,4.4)
        continue
      }
      if(a.loading>0){
        a.loading=Math.max(0,a.loading-dt)
        if(!a.loading)a.ammo=a.capacity
      }
      a.pump=Math.max(0,(a.pump??0)-dt)
      // The rest of a burst follows the first round on the same line.
      if(a.burst>0){
        if((a.burstWait-=dt)<=0){
          a.burst--;a.burstWait=.12
          shoot(a,a.lock+(a.burst%2?.05:-.04));a.ammo--
          if(!a.burst&&a.ammo<=0){a.loading=a.arm.reload;a.cool=a.arm.reload+.45}
        }
        continue
      }
      if(a.wind>0){
        a.heading=a.lock
        a.wind=Math.max(0,a.wind-dt)
        if(!a.wind){
          shoot(a,a.lock)
          a.ammo--;a.cool=a.arm?a.arm.cool+(i%4)*.12:rush?.95+(i%4)*.18:1.9+i*.27
          if(a.arm?.burst){a.burst=a.arm.burst-1;a.burstWait=.12}
          if(a.arm?.pump)a.pump=a.arm.pump
          if(a.ammo<=0){a.loading=a.arm?.reload??1.65;a.cool=(a.arm?.reload??1.65)+.45}
        }
        continue
      }
      if(stage===2&&a===leader&&!called&&now>8&&a.memory&&!a.loading){
        a.mode='Calling'
        call+=dt
        if(call>=1.6){
          const entry=[{x:9.6,z:-5.4},{x:-9.6,z:-5.4}].find(p=>
            !blocked(p.x,p.z,solids)&&roster.every(o=>dist(p,o)>1.6))
          if(entry){spawn(entry);state.events.push({type:'backup'})}
          called=true
        }
        continue
      }
      if(!a.memory){a.mode=a.loading?'Reload':'Watch';continue}
      const target=a.memory
      a.heading=heading(a,target)
      const takesCover=rush&&i%2===1
      a.crouch=false
      if(takesCover&&(a.cool>0||a.loading)&&a.wind<=0){
        travel(a,'Cover',p=>(sees(p,target)?14:0)+Math.abs(dist(p,target)-7)*.7+crowd(a,p)*2,dt,3.2)
        a.goal=a.route[0]??position(a)
        a.crouch=a.pace<.2&&!sees(a,target)
      }else if(a.loading||a.retreat>0&&a.cool>0){
        const hiding=p=>sees(p,target)?12:0
        travel(a,a.loading?'Reload':a.hp<100?'Retreat':'Cover',p=>
          hiding(p)+Math.max(0,dist(a,target)-dist(p,target))*1.5,dt,2.6)
      }else if(sight&&dist(a,target)<(a.arm?.range??15)&&!a.cool&&foes.filter(b=>b.wind>(rush?.3:.48)).length<(rush?2:1)){
        a.mode='Aim';a.wind=a.arm?.wind??(rush?.6:.8);a.lock=a.heading;a.aimLow=player.crouch
      }else if(!sight){
        if(rush){
          const side=slot(i)
          a.blind=(a.blind??0)+dt
          // Out of sight too long: take the long way round to any spot with a shot.
          const hunt=p=>sees(p,target)?dist(p,target)*.1:100+dist(p,target)*.1
          travel(a,'Move',a.blind>4?hunt:p=>dist(p,side)*1.2+(sees(p,target)?0:4)+crowd(a,p)*2,dt,3.1)
          a.goal=a.route[0]??position(a)
        }else travel(a,target.source==='heard'?'Check noise':'Search',p=>dist(p,target)*1.8,dt,1.95)
      }else{
        const flank=stage>0&&i===2
        const side=a.side*(Math.floor(now/2)%2?1:-1)
        const angle=a.heading
        const forward=flank?.45:dist(a,target)>(a.arm?.keep??(rush?5.5:11))?(rush?1:.7):dist(a,target)<3?-.9:0
        const lateral=flank?-a.side:side*.58
        let dx=Math.sin(angle)*forward+Math.cos(angle)*lateral
        let dz=Math.cos(angle)*forward-Math.sin(angle)*lateral
        // Step away from anyone crowding in.
        if(rush)for(const o of foes){
          const gap=dist(a,o)
          if(o===a||!hostile(o)||gap>3||!gap)continue
          dx+=(a.x-o.x)/gap*(3-gap);dz+=(a.z-o.z)/gap*(3-gap)
        }
        a.goal=null
        a.mode=flank?'Flank':'Move'
        move(a,dx,dz,dt,rush?2.5:flank?2.15:.8)
        a.heading=angle
        if(a.pace<.1)a.side*=-1
      }
    }
  }
  return update
}
