// Engine-independent movement and collision rules. All distances are meters.
export const LIMITS={minX:-265,maxX:265,minZ:-200,maxZ:210}
export const WALK=1.32, RUN=3
export function blocked(x,z,obstacles,radius=.32){
  if(x<LIMITS.minX+radius||x>LIMITS.maxX-radius||z<LIMITS.minZ+radius||z>LIMITS.maxZ-radius)return true
  return obstacles.some(b=>{
    const dx=x-b.x,dz=z-b.z
    if(!b.angle)return Math.abs(dx)<b.w/2+radius&&Math.abs(dz)<b.d/2+radius
    const c=Math.cos(b.angle),s=Math.sin(b.angle)
    return Math.abs(dx*c+dz*s)<b.w/2+radius&&Math.abs(dz*c-dx*s)<b.d/2+radius
  })
}
export function advance(player,input,dt,obstacles){
  let x=input.x,z=input.z
  const n=Math.hypot(x,z)
  if(!n)return 0
  x/=n;z/=n
  const speed=input.run?RUN:WALK
  // Substeps keep collision behavior stable during occasional long frames.
  const steps=Math.max(1,Math.ceil(speed*dt/.08))
  const startX=player.x,startZ=player.z
  for(let i=0;i<steps;i++){
    const dx=x*speed*dt/steps,dz=z*speed*dt/steps
    if(!blocked(player.x+dx,player.z,obstacles)){player.x+=dx}
    if(!blocked(player.x,player.z+dz,obstacles)){player.z+=dz}
  }
  const traveled=Math.hypot(player.x-startX,player.z-startZ)
  if(traveled)player.heading=Math.atan2(player.x-startX,player.z-startZ)
  return traveled
}
export function surfaceAt(x,z){
  return Math.abs(z)<5.45?'road':Math.abs(z)<9.6?'pavement':'ground'
}
export function nearestPlace(player,places){
  let best=null,distance=2.8
  for(const p of places){
    const d=Math.hypot(p.x-player.x,p.z-player.z)
    if(d<distance){best=p;distance=d}
  }
  return best
}
export function advanceVehicle(car,player,dt){
  const ahead=(player.x-car.x)*car.direction
  const yieldToPlayer=ahead>-.9&&ahead<7&&Math.abs(player.z-car.z)<1.45
  const target=yieldToPlayer?0:(car.cruise??4.2)
  car.speed+=Math.max(-9*dt,Math.min(2*dt,target-car.speed))
  car.x+=car.speed*car.direction*dt
  if(car.x*car.direction>68)car.x=-68*car.direction
  return yieldToPlayer
}
