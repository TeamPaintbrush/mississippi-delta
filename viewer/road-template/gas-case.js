import {PLAN} from '../mission-buildings/swamp-crossing/gas-station/waves.js'

export const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z,a.y-b.y)
export const live=a=>!a.outcome
const active=a=>live(a)||a.outcome==='Surrendered'

// Segment against a solid's three slabs. Open doors no longer stop a shot.
export function clearShot(a,b,cols){
  const y=a.y+(a.crouch?.78:1.35)
  const end=b.y+(b.crouch?.72:1.15)
  for(const c of cols){
    if(c.off||c.y1<Math.min(y,end)||c.y0>Math.max(y,end))continue
    let lo=0,hi=1
    for(const [p,q,min,max] of [[a.x,b.x,c.x0,c.x1],[a.z,b.z,c.z0,c.z1],[y,end,c.y0,c.y1]]){
      if(p===q){if(p<min||p>max)hi=-1}
      else{
        const u=(min-p)/(q-p),v=(max-p)/(q-p)
        lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v))
      }
      if(lo>hi)break
    }
    if(lo<=hi)return false
  }
  return true
}

export function gasCase({read,write,spawn,clear,move,shot,notice}){
  const fresh=()=>({wave:0,radio:false,shots:false,cuffs:0,down:0})
  let saved=read()
  if(!saved||![0,1,2,3].includes(saved.wave))saved=fresh()
  const s={...saved,mode:saved.wave===3?'complete':'ready',foes:[]}
  const player={hp:100,ammo:15,gun:{length:1,color:0x333940,reload:1.5}}
  function begin(reset=false){
    if(reset){saved=fresh();write(saved)}
    if(saved.wave===3)return
    Object.assign(s,saved,{mode:'fight',clock:0,alarm:0})
    Object.assign(player,{hp:100,ammo:15,kick:0,hurt:0,down:0,reload:0,cuffing:0})
    s.foes=PLAN.list[s.wave].people.filter(p=>s.radio||!['3A','3B'].includes(p.id)).map((p,i)=>({
      ...spawn(p),id:p.id,who:p.who,to:p.to,hp:2,kick:0,hurt:0,down:0,pace:0,delay:1.6+i*.55
    }))
    notice(s.wave===2&&!s.radio?'Radio silent · Only the road crew arrived':PLAN.list[s.wave].title)
  }
  function finish(){
    if(s.foes.some(active))return
    saved={wave:s.wave+1,radio:s.radio,shots:s.shots,cuffs:s.cuffs,down:s.down}
    write(saved)
    s.mode=saved.wave===3?'complete':'cleared'
    notice(s.mode==='complete'?'Radio log recovered · Lead at Tire and Junk Row':'Area secured · Checkpoint saved')
  }
  function fire(a){
    if(s.mode!=='fight'||player.kick||player.reload)return
    if(!player.ammo)return notice('Empty · Space to reload')
    player.ammo--;player.kick=.145;s.shots=true
    const hit=a&&live(a)&&gap(player,a)<32&&clear(player,a)
    shot(player,hit?a:null)
    if(hit){
      a.hp--;a.hurt=.6;a.delay=1.4
      if(!a.hp){a.outcome='Down';s.down++;finish()}
    }
  }
  function command(){
    if(s.mode!=='fight')return
    let count=0
    for(const a of s.foes){
      if(!live(a)||gap(player,a)>14||!clear(player,a))continue
      if(a.hp===1||gap(player,a)<9||a.id==='1A'){
        a.outcome='Surrendered';a.pace=0;count++
      }
    }
    notice(count?'Hands up · Move within 2 m and press F':'No compliance · Get closer with a clear view')
  }
  function cuff(){
    const a=s.foes.find(a=>a.outcome==='Surrendered'&&gap(player,a)<2&&clear(player,a))
    if(!a)return notice('Move within 2 m of a surrendered suspect')
    a.outcome='Arrested';s.cuffs++;player.cuffing=.6
    notice('In custody · '+a.who)
    finish()
  }
  function tick(dt){
    if(s.mode!=='fight')return
    s.clock+=dt
    for(const k of ['kick','hurt','cuffing'])player[k]=Math.max(0,player[k]-dt)
    if(player.reload){
      player.reload=Math.max(0,player.reload-dt)
      if(!player.reload)player.ammo=15
    }
    for(const a of s.foes){
      a.kick=Math.max(0,a.kick-dt);a.hurt=Math.max(0,a.hurt-dt)
      if(a.outcome==='Down')a.down+=dt
      if(!live(a))continue
      a.heading=Math.atan2(player.x-a.x,player.z-a.z)
      const d=gap(player,a),seen=d<24&&clear(a,player)
      if(a.id==='1A'&&!s.radio){
        if(seen||s.shots||s.alarm)s.alarm+=dt
        a.mode=s.alarm?'Calling':'Watch'
        if(s.alarm>=12){s.radio=true;a.mode='Guard';notice('Radio call sent · Boat crew alerted')}
        continue
      }
      a.pace=0
      if(a.y<2&&d>5&&!a.hurt&&!seen)move(a,player,dt)
      a.delay=Math.max(.65*(seen?0:1),a.delay-dt)
      if(seen&&!a.delay&&!a.hurt){
        a.kick=.145;a.delay=2.5
        shot(a,player)
        player.hp=Math.max(0,player.hp-9);player.hurt=.4
        if(!player.hp){s.mode='failed';return}
      }
    }
  }
  return {s,player,begin,fire,command,cuff,tick,active}
}
