import {advance,blocked} from '../town/simulation.js'

export const pistols={
  delta:{name:'Delta',mag:12,damage:34,interval:.21,reload:1.25,pitch:1,color:0x333940,length:1},
  reed:{name:'Reed',mag:10,damage:29,interval:.16,reload:1.08,pitch:1.22,color:0x70634c,length:.78},
  levee:{name:'Levee',mag:8,damage:51,interval:.32,reload:1.5,pitch:.84,color:0x999b96,length:1.12}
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
  let distance=max,hit=null,wall=null
  for(const b of solids){
    let lo=0,hi=distance
    for(const [offset,half,dir] of [[b.x-origin.x,b.w/2,dx],[b.z-origin.z,b.d/2,dz]]){
      if(Math.abs(dir)<1e-7){
        if(Math.abs(offset)>half)hi=-1
      }else{
        const u=(offset-half)/dir,v=(offset+half)/dir
        lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v))
      }
    }
    if(hi>=lo){wall=b;distance=lo}
  }
  for(const t of targets){
    if(t.hp<=0)continue
    const x=t.x-origin.x,z=t.z-origin.z
    const along=x*dx+z*dz,side=x*dz-z*dx
    const r=t.crouch?.29:.44
    if(along<=0||along>=distance||Math.abs(side)>r)continue
    distance=along;hit=t;wall=null
  }
  return {x:origin.x+dx*distance,z:origin.z+dz*distance,hit,wall,distance}
}

function unit(x,z,heading){
  return {x,z,hp:100,heading,hurt:0,kick:0,travel:0,pace:0,down:0}
}
export function encounter(solids,gun=pistols.delta,vest=false){
  const player=Object.assign(unit(-3.6,3.4,2.94),{ammo:gun.mag,reload:0,cool:0,crouch:false})
  const foes=[[-4.6,-6.55],[2.6,-6.8],[6.9,.7]].map(([x,z],i)=>
    Object.assign(unit(x,z,0),{cool:2.4+i*1.18,wind:0,side:i===0?1:-1,move:1+i*.45}))
  const state={player,foes,elapsed:0,result:'',shots:0,hits:0,events:[]}
  const roster=[player,...foes]
  function move(a,x,z,dt,speed){
    const before={...a}
    const dist=advance(a,{x,z},dt*speed/1.32,solids)
    a.x=Math.max(limits.left,Math.min(limits.right,a.x))
    a.z=Math.max(limits.back,Math.min(limits.front,a.z))
    if(roster.some(b=>a!==b&&b.hp>0&&range(a,b)<.8&&range(a,b)<range(before,b))){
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
    // Duck after a standing shot is lined up to evade it.
    const ducked=player.crouch&&!a.aimLow
    const end=trace(a,angle,solids,user?foes:ducked?[]:[player])
    a.kick=.145
    if(end.hit){
      const b=end.hit
      const damage=user?gun.damage:(vest?11:14)
      b.hp=Math.max(0,b.hp-damage)
      b.hurt=.26
      if(user){
        state.hits++
        b.wind=0;b.cool=Math.max(.55,b.cool)
        b.side*=-1
      }
    }
    state.events.push({type:'shot',a,end})
  }
  function step(dt,input){
    state.events.length=0
    if(state.result)return
    state.elapsed+=dt
    for(const a of roster){
      a.kick=Math.max(0,a.kick-dt)
      a.hurt=Math.max(0,a.hurt-dt)
      a.cool=Math.max(0,a.cool-dt)
      if(!a.hp)a.down+=dt
    }
    player.crouch=input.crouch
    move(player,input.x,input.z,dt,input.crouch?1.65:input.run?5.2:3.25)
    player.heading=Math.atan2(input.aim.x-player.x,input.aim.z-player.z)
    if(player.reload>0){
      player.reload=Math.max(0,player.reload-dt)
      if(!player.reload){player.ammo=gun.mag;state.events.push({type:'ready'})}
    }else if(input.reload&&player.ammo<gun.mag){
      player.reload=gun.reload;state.events.push({type:'reload'})
    }else if(input.fire&&player.ammo&&!player.cool){
      shoot(player,player.heading)
      player.ammo--;state.shots++;player.cool=gun.interval
    }
    for(const a of foes){
      if(!a.hp||!player.hp)continue
      const dist=range(player,a)
      const angle=Math.atan2(player.x-a.x,player.z-a.z)
      const clear=trace(a,angle,solids,[player]).hit===player
      a.heading=angle;a.pace=0
      if(a.wind>0){
        a.heading=a.lock
        a.wind=Math.max(0,a.wind-dt)
        if(!a.wind){
          shoot(a,a.lock)
          a.cool=1.9+foes.indexOf(a)*.27
        }
      }else if(a.hurt<=0&&clear&&dist<15&&!a.cool){
        a.wind=.8;a.lock=angle;a.aimLow=player.crouch
      }else if(a.hurt<=0){
        a.move-=dt
        if(a.move<0){a.side*=-1;a.move=1.9}
        const forward=dist>10?.92:dist<3?-.85:0
        const side=a.side*(clear?.56:1)
        const dx=Math.sin(angle)*forward+Math.cos(angle)*side
        const dz=Math.cos(angle)*forward-Math.sin(angle)*side
        if(blocked(a.x+.28*dx,a.z+.28*dz,solids)||Math.abs(a.x+dx*.25)>10)a.side*=-1
        move(a,dx,dz,dt,clear?.78:1.65)
        if(a.pace<.1)a.side*=-1
        a.heading=angle
      }
    }
    if(!player.hp)state.result='Officer down'
    else if(foes.every(a=>!a.hp))state.result='Street secured'
  }
  return {state,step}
}
