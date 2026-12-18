// Eli waits on the sheltered side of the loading crates. Only incoming
// trajectories that actually reach him can create an injury.
export function witness(){
  return {x:-5,z:-.74,injured:false,treated:false,aid:0,remaining:35,escort:false,safe:false}
}
export function updateRescue(eli,state,dt,assist){
  const {player,events}=state
  if(!player.hp||eli.safe)return
  const near=Math.hypot(player.x-eli.x,player.z-eli.z)
  for(const shot of events){
    if(shot.type!=='shot'||shot.a===player||eli.treated)continue
    const dx=shot.end.x-shot.a.x,dz=shot.end.z-shot.a.z
    const t=Math.min(1,Math.max(0,((eli.x-shot.a.x)*dx+(eli.z-shot.a.z)*dz)/(dx*dx+dz*dz)))
    if(Math.hypot(eli.x-shot.a.x-t*dx,eli.z-shot.a.z-t*dz)<.54)eli.injured=true
  }
  if(state.result==='Street secured'){
    eli.escort=true
    state.result=''
  }
  if(eli.injured){
    eli.remaining-=dt
    eli.aid=assist&&near<=1.8?eli.aid+dt:0
    if(eli.aid>=1.25){eli.injured=false;eli.treated=true}
    else if(eli.remaining<=0)state.result='Eli needs rescue · Retry'
    return
  }
  if(eli.escort&&near<3.5){
    eli.x-=dt*(eli.treated?.96:1.35)
    if(eli.x<=-9){
      eli.safe=true
      state.result='Street secured'
    }
  }
}
