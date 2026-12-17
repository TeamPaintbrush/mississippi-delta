// The atmosphere slider spans the six hours from 17:30 to 23:30.
export function evening(night){
  const minutes=1050+Math.round(360*night)
  const shift=minutes<1176?0:minutes<1320?1:2
  const clock=Math.floor(minutes/60)+':'+String(minutes%60).padStart(2,'0')
  return {minutes,clock,shift}
}

// Booth bookings by shift. The seat determines direction and meal timing.
const bookings=[[20,21,23],[7,22,24],[6,14,28]]
export function diners(night,time){
  return bookings[evening(night).shift].map((id,i)=>{
    const [x,z,side]=[[-4,-2.1,1],[-4,-2.1,-1],[4,1.85,1]][i]
    return {id,x,z:z+side*.92,heading:side>0?Math.PI:0,activity:(time+i*4)%13<8?'Eat':'Sit'}
  })
}

// A courier makes alternating curbside stops. The visit clock freezes when
// a pedestrian blocks the car, so the driver cannot leave a moving vehicle.
export function visitAt(seconds){
  const t=seconds%56,building=Math.floor(seconds/56)%2?1:2
  const stop=building===1?-14:3
  const arriving=t<16,departing=t>=40
  const u=arriving?16-t:departing?t-40:0
  const distance=u<3?u*u:6*u-9
  const x=stop+(arriving?distance:-distance)
  const z=-4.34+.74*Math.min(1,distance/14)
  const walking=t>=17&&t<20.5||t>=35.5&&t<39
  const inside=t>=20.5&&t<35.5
  const progress=Math.min(1,Math.max(0,(Math.min(t,56-t)-17)/3.5))
  return {x,z,building,inside,walking,driving:arriving||departing,
    occupied:t<17||t>=39,driverZ:-5.55-4.18*progress,heading:t<28?Math.PI:0}
}

export function visitClock(seconds,dt,player){
  const v=visitAt(seconds+dt)
  if(v.driving&&Math.abs(v.z-player.z)<1.35&&Math.abs(player.x-v.x)<2.8)return seconds
  return seconds+dt
}

export const porchStory=[
  {place:7,title:'The porch light',line:'A neighbor waves you over. “Someone left a county relief box at Willow Cottage. The family moved out in May. Could you check on it?”',action:'Check Willow Cottage'},
  {place:6,title:'An empty address',line:'Under the porch light sits a sealed carton of towels. The delivery slip says “occupied” and carries yesterday’s date. A note asks for a pickup before the rain.',action:'Note the delivery slip'},
  {place:7,title:'The porch light',line:'“They’ve been counting that empty house for weeks,” the neighbor says. The relief desk agrees to collect the carton. How should the report read?',action:'Record the address discrepancy',alternate:'Log a routine pickup'}
]
export function porchCase(){
  let step=0,result=''
  return {
    get current(){return porchStory[step]},
    get step(){return step},
    get result(){return result},
    advance(place,alternate=false){
      const beat=porchStory[step]
      if(!beat||beat.place!==place||alternate&&!beat.alternate)return false
      if(++step===porchStory.length)result=alternate?'Routine pickup logged. The address remains on the route.':'Address flagged. The relief desk will review the route.'
      return true
    }
  }
}
