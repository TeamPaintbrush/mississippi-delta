// District street grid shared by traffic, pursuit and backup. Metres, x east and z south.
export const columns=[-48,-16,16,48],rows=[-32,0,32]
export const junctions=columns.flatMap(x=>rows.map(z=>({x,z})))
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const LANE=2

// Road model slots used by the district view. 1 to 5 are the original cars.
export const kinds={olderSedan:6,workVan:7,farmPickup:8,bike:9,bus:10,municipal:11,county:12,state:13,patrolBike:14,tow:15,ambulance:16}
// Half-length of vehicles longer or shorter than a car, for collision spots.
export const reaches={[kinds.bus]:4.6,[kinds.bike]:.9,[kinds.patrolBike]:.9,[kinds.tow]:2.1,[kinds.ambulance]:1.68}

// Follow a.points to the end of each leg. A path marked once stops at its last point and reports done.
export function move(a,step){
  if(a.done)return
  const end=a.points[a.next],gap=distance(a,end)
  if(gap>1e-6)a.angle=Math.atan2(end.z-a.z,end.x-a.x)
  a.x+=Math.cos(a.angle)*Math.min(gap,step)
  a.z+=Math.sin(a.angle)*Math.min(gap,step)
  if(gap<=step+.001){
    if(a.once&&a.next===a.points.length-1){a.x=end.x;a.z=end.z;a.done=true;return}
    a.next=(a.next+1)%a.points.length
    if(step>gap)move(a,step-gap)
  }
}

// Distance ahead of a vehicle's heading and sideways offset of a point.
export function along(a,p){
  const c=Math.cos(a.angle),s=Math.sin(a.angle),dx=p.x-a.x,dz=p.z-a.z
  return {ahead:dx*c+dz*s,side:Math.abs(-dx*s+dz*c)}
}

export function nodeOf(p){
  let best=[0,0],near=Infinity
  columns.forEach((x,i)=>rows.forEach((z,j)=>{
    const gap=Math.hypot(p.x-x,p.z-z)
    if(gap<near){near=gap;best=[i,j]}
  }))
  return best
}
const at=(i,j)=>({x:columns[i],z:rows[j]})
// Shortest run along the street grid between two [column,row] junctions, both included.
export function route(from,to){
  const key=n=>n[0]*3+n[1],prev=new Map([[key(from),null]]),queue=[from]
  while(queue.length){
    const n=queue.shift()
    if(n[0]===to[0]&&n[1]===to[1])break
    for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const m=[n[0]+di,n[1]+dj]
      if(m[0]<0||m[0]>3||m[1]<0||m[1]>2||prev.has(key(m)))continue
      prev.set(key(m),n);queue.push(m)
    }
  }
  const out=[]
  for(let n=to;n;n=prev.get(key(n)))out.unshift(at(n[0],n[1]))
  return out
}
// Centreline points to right-hand lane waypoints.
export function lanePath(points){
  const out=[]
  const push=p=>{const last=out.at(-1);if(!last||distance(last,p)>.01)out.push(p)}
  for(let i=0;i<points.length-1;i++){
    const A=points[i],B=points[i+1],h=Math.atan2(B.z-A.z,B.x-A.x)
    const rx=-Math.sin(h)*LANE,rz=Math.cos(h)*LANE
    push({x:A.x+rx,z:A.z+rz});push({x:B.x+rx,z:B.z+rz})
  }
  return out
}
export const pathLength=points=>points.reduce((sum,p,i)=>i?sum+distance(points[i-1],p):0,0)

// Where responders can enter the district, one stub at each road end.
export const entries=[
  ...rows.flatMap((z,j)=>[{x:-52,z,i:0,j},{x:52,z,i:3,j}]),
  ...columns.flatMap((x,i)=>[{x,z:-36,i,j:0},{x,z:36,i,j:2}])
]

// Off-grid ways out of a pursuit. `at` is the loop corner where the suspect can leave.
// Rects are [x0,x1,z0,z1] and are drivable for the player too.
export const exits=[
  {id:'ramp',name:'the levee road to the boat ramp',at:{x:46,z:-30},
    points:[{x:46,z:-30},{x:46,z:-44},{x:46,z:-57}],rects:[[43.5,52.5,-60,-36]]},
  {id:'service',name:'the mill service road',at:{x:-46,z:-30},
    points:[{x:-46,z:-30},{x:-60,z:-30},{x:-60,z:2},{x:-46,z:2}],rejoin:1,
    rects:[[-63,-52.5,-33,-27],[-63,-57,-33,5],[-63,-52.5,-1,5]]},
  {id:'yard',name:'the freight yard',at:{x:46,z:2},
    points:[{x:46,z:2},{x:64,z:2},{x:64,z:-30},{x:46,z:-30}],rejoin:3,
    rects:[[52,69,-3,7],[59,69,-35,7],[52,69,-35,-25]]}
]
export const inExit=(x,z)=>exits.some(e=>e.rects.some(([x0,x1,z0,z1])=>x>=x0&&x<=x1&&z>=z0&&z<=z1))
export const street=(x,z)=>(Math.abs(x)<52.8&&Math.abs(z)<36.8&&
  (columns.some(c=>Math.abs(c-x)<4.8)||rows.some(r=>Math.abs(r-z)<4.8)))||inExit(x,z)

export function clearRoad(a,b){
  const n=Math.ceil(distance(a,b))
  for(let i=1;i<n;i++)if(!street(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false
  return true
}

// Points sampled every 4 m along a vehicle's remaining path, with the run so far in `ds`.
export function upcoming(a,limit=140){
  const out=[]
  let p={x:a.x,z:a.z},i=a.next,ds=0
  for(let guard=0;guard<40&&ds<limit;guard++){
    const end=a.points[i],len=distance(p,end)
    if(len>1e-6){
      const angle=Math.atan2(end.z-p.z,end.x-p.x)
      for(let d=4;d<=len;d+=4)out.push({x:p.x+Math.cos(angle)*d,z:p.z+Math.sin(angle)*d,ds:ds+d,angle})
    }
    ds+=len;p=end
    if(a.once&&i===a.points.length-1)break
    i=(i+1)%a.points.length
  }
  return out
}
