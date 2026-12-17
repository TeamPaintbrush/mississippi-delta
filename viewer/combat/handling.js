// Angular offsets in radians. Pausing between strings restores the first shot.
const patterns={
  Delta:[0,.009,.017,.006,-.013,-.021],
  Reed:[0,-.012,.009,-.019,.016,-.024,.022],
  Levee:[0,.018,.032,.013,-.026]
}
export const ammoSpots=[[-.5,3.6],[-7.8,.3],[5.2,-2.4]]

export function handling(player,guns,state,reserves={},holdFire=()=>false){
  const stocks=guns.map(g=>({ammo:g.mag,reserve:reserves[g.name]??g.mag}))
  state.pickups=ammoSpots.map(([x,z])=>({x,z,taken:false}))
  state.weapons=guns.map(g=>g.name)
  let slot=0,gun=guns[0],idle=0,burst=0,pending=null
  Object.assign(player,stocks[0],{gun,raised:1,action:'',light:false,spread:0})
  state.inventory=()=>Object.fromEntries(guns.map((g,i)=>{
    const {ammo,reserve}=i===slot?player:stocks[i]
    return [g.name,{ammo,reserve}]
  }))
  const cue=type=>state.events.push({type})
  function update(input,dt){
    idle+=dt
    if(idle>gun.interval+.18)burst=0
    if(input.light)player.light=!player.light
    for(const p of state.pickups){
      if(p.taken||Math.hypot(p.x-player.x,p.z-player.z)>.88)continue
      if(player.reserve>=gun.mag*3)continue
      player.reserve=Math.min(gun.mag*3,player.reserve+gun.mag)
      p.taken=true;cue('pickup')
    }
    const stance=player.crouch?.3:player.pace>4?2.6:player.pace>.1?1:.5
    player.spread=stance*(.009+Math.min(burst,4)*.003)
    if(player.reload>0){
      player.reload=Math.max(0,player.reload-dt)
      if(!player.reload){
        const count=Math.min(gun.mag-player.ammo,player.reserve)
        player.ammo+=count;player.reserve-=count;cue('ready')
      }
      return
    }
    if(!player.action){
      if(input.switchGun&&guns.length>1){
        pending=(slot+1)%guns.length
        player.action='lower'
      }else if(input.holster)player.action=player.raised?'lower':'draw'
      else if(!player.raised&&input.fire)player.action='draw'
      if(player.action)cue('leather')
    }
    if(player.action){
      if(player.action==='lower'){
        player.raised=Math.max(0,player.raised-dt/.29)
        if(!player.raised){
          player.action=''
          if(pending!==null){
            stocks[slot]={ammo:player.ammo,reserve:player.reserve}
            slot=pending;pending=null
            player.gun=gun=guns[slot]
            Object.assign(player,stocks[slot])
            player.action='draw';cue('leather')
          }
        }
      }else{
        player.raised=Math.min(1,player.raised+dt/.32)
        if(player.raised===1)player.action=''
      }
      return
    }
    if(!player.raised)return
    if(input.reload&&player.ammo<gun.mag&&player.reserve){
      player.reload=gun.reload;cue('reload')
    }else if(input.fire&&!player.cool){
      if(!player.ammo){
        player.cool=.4;cue('empty')
        return
      }
      const pattern=patterns[gun.name]
      const offset=pattern[burst%pattern.length]*stance+Math.sin(state.elapsed*19)*stance*.008
      if(holdFire(player.heading+offset))return
      player.ammo--;state.shots++;player.cool=gun.interval
      burst++;idle=0
      return player.heading+offset
    }
  }
  return update
}
