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
    if(t.hp<=0)continue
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
  for(const x of [-8,3.3])walls.push({x,z:-1.8,w:.86,d:.86,material:'metal',barrel:true,vx:0,vz:0,spin:0,yaw:0})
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
          actors.some(a=>a.hp&&range(a,b)<.8)){
          b[axis]=old;b[v]*=-.26
        }
      }
    }
    b.yaw+=b.spin*dt
    const drag=Math.exp(-3*dt)
    b.vx*=drag;b.vz*=drag;b.spin*=drag
  }
}

function unit(x,z,heading){
  return {x,z,hp:100,heading,hurt:0,kick:0,travel:0,pace:0,down:0}
}
export function encounter(solids,gun=pistols.delta,vest=false,stage=0){
  const player=Object.assign(unit(-3.6,3.4,2.94),{ammo:gun.mag,reload:0,cool:0,crouch:false})
  const spawns=[
    [[-4.6,-6.55],[2.6,-6.8],[6.9,.7]],
    [[-3.4,-6.6],[2.3,-6.8],[7.6,-2.5]],
    [[-8.5,-4.8],[.5,-6.4],[7.8,1.6]]
  ]
  const foes=spawns[stage].map(([x,z],i)=>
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
    const path=shotPath(a,angle,solids,user?foes:ducked?[]:[player],stage,user?gun.impulse:1)
    const end=path.at(-1)
    a.kick=.145
    if(end.hit){
      const b=end.hit
      const damage=user?gun.damage:(vest?11:14)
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
  function step(dt,input){
    state.events.length=0
    if(state.result)return
    state.elapsed+=dt
    if(stage)drift(solids,roster,dt)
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
