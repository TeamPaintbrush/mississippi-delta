import {street,kinds,distance} from './grid.js'

const mass=a=>({
  [kinds.bike]:.22,[kinds.patrolBike]:.28,[kinds.bus]:6,[kinds.tow]:3,
  [kinds.ambulance]:2.5,[kinds.workVan]:1.6,[kinds.farmPickup]:1.5,2:1.4,3:1.5,4:1.6
})[a.kind??a.id]??1
const radius=a=>a.reach===.9?.52:1
export function bumpers(a){
  const half=a.reach??1.34,n=half>3?8:Math.ceil(half/.85)
  return Array.from({length:n+1},(_,i)=>{
    const d=half*(2*i/n-1)
    return {x:a.x+d*Math.cos(a.angle),z:a.z+d*Math.sin(a.angle)}
  })
}
function velocity(a){
  return a.slide??{vx:a.speed*Math.cos(a.angle),vz:a.speed*Math.sin(a.angle)}
}
function local(a,x,z){
  const c=Math.cos(a.angle),s=Math.sin(a.angle)
  return {long:x*c+z*s,side:z*c-x*s}
}
function kick(a,x,z,fx,fz,spin,pit){
  const v=velocity(a),m=mass(a),force=Math.hypot(fx,fz)/m
  const hit=local(a,x-a.x,z-a.z)
  const lateral=local(a,fx,fz).side/m
  const roll=!a.overturned&&Math.abs(lateral)>9&&m<4&&m>.5
  const yaw=spin??((x-a.x)*fz-(z-a.z)*fx)/(m*(1.8+(a.reach??1.34)**2*.4))
  const omega=Math.max(-8,Math.min(8,(v.omega??0)+yaw))
  a.slide={vx:v.vx+fx/m,vz:v.vz+fz/m,omega,
    time:Math.max(v.time??0,roll?1.45:pit?1.25:Math.min(1.2,.16+force*.065)),
    roll:v.roll||(roll?Math.sign(lateral):0),phase:v.phase??0}
  if(force>1.4||pit){
    a.dents??=[]
    if(a.dents.length<8)a.dents.push({...hit,depth:Math.min(.55,.045*force+(pit?.12:0))})
  }
  if(roll||force>10||pit)a.disabled=true
}

// Resolve the deepest overlapping pair of body circles once per contact.
export function collide(a,b,pursuit=false,valid=street){
  if(distance(a,b)>(a.reach??1.34)+(b.reach??1.34)+2)return
  let d=radius(a)+radius(b),p,q
  const body=bumpers(b)
  for(const i of bumpers(a))for(const j of body){
    const gap=distance(i,j)
    if(gap<d){d=gap;p=i;q=j}
  }
  if(!p)return
  const nx=d?(q.x-p.x)/d:Math.cos(a.angle),nz=d?(q.z-p.z)/d:Math.sin(a.angle)
  const u=velocity(a),v=velocity(b)
  const closing=(u.vx-v.vx)*nx+(u.vz-v.vz)*nz
  const x=(p.x+q.x)/2,z=(p.z+q.z)/2
  const hit=local(b,x-b.x,z-b.z)
  const pit=pursuit&&!b.slide&&a.speed>5&&b.speed>4&&closing>.65&&
    Math.cos(a.angle-b.angle)>.72&&hit.long<-.65&&Math.abs(hit.side)>.48&&local(a,x-a.x,z-a.z).long>.65
  // Separate overlapping bodies even when they have already stopped closing.
  const depth=radius(a)+radius(b)-d
  for(const [car,other,sign] of [[a,b,-1],[b,a,1]]){
    const correction=sign*depth*mass(other)/(mass(a)+mass(b))
    const cx=car.x+nx*correction,cz=car.z+nz*correction
    if(valid(cx,cz,car,car.angle)){car.x=cx;car.z=cz}
  }
  if(closing<=0)return
  if(closing<1&&!pit)return {speed:0}
  const impulse=1.24*closing/(1/mass(a)+1/mass(b))
  kick(a,x,z,-nx*impulse,-nz*impulse)
  kick(b,x,z,nx*impulse,nz*impulse,pit?Math.sign(hit.side)*6:undefined,pit)
  return {speed:closing,pit,x,z}
}

export function slide(a,dt,valid=street){
  const v=a.slide
  if(!v)return false
  const x=a.x+v.vx*dt,z=a.z+v.vz*dt
  const next=a.angle+v.omega*dt
  if(valid(x,z,a,next)){a.x=x;a.z=z;a.angle=next}
  else {v.vx*=-.2;v.vz*=-.2}
  v.omega*=Math.exp(-1.65*dt)
  const drag=Math.exp(-2.4*dt)
  v.vx*=drag;v.vz*=drag
  a.speed=local(a,v.vx,v.vz).long
  if(v.roll){
    v.phase=Math.min(1,v.phase+dt/1.4)
    a.roll=v.roll*Math.PI*v.phase
  }
  v.time-=dt
  if(v.time<=0){
    a.slide=null
    if(v.roll)a.overturned=true
    a.roll=a.overturned?Math.PI:0
    if(a.disabled||a.id)a.speed=0
  }
  return true
}
