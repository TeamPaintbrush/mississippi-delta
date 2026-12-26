import {tireRow,tireObjective} from './tire-row.js'
import {traps,checkTraps} from './traps.js'
import {PLAN} from '../mission-buildings/swamp-crossing/gas-station/waves.js'

import {lodge,objective} from './lodge.js'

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

export function gasCase({read,write,spawn,clear,move,shot,notice,compound=false,tire=false}){
  const staged=compound||tire
  const site=tire?'tire':compound?'lodge':'gas'
  const target=tire?tireObjective:objective
  const plan=tire?tireRow.plan:compound?lodge.plan:PLAN
  const total=plan.list.length
  const fresh=()=>({wave:0,radio:false,shots:false,cuffs:0,down:0,cade:null,list:null,tripped:0,routes:[]})
  let saved=read()
  if(!saved||!Number.isInteger(saved.wave)||saved.wave<0||saved.wave>total)saved=fresh()
  const s={...fresh(),...saved,site,mode:saved.wave===total?(staged&&!saved.list?'evidence':'complete'):'ready',foes:[]}
  const player={hp:100,ammo:15,gun:{length:1,color:0x333940,reload:1.5}}
  function begin(reset=false){
    if(reset){saved=fresh();write(saved)}
    if(saved.wave===total)return
    if(staged&&s.mode!=='failed'&&!target(saved,player).ready){
      Object.assign(s,saved,{mode:'ready',foes:[]})
      return notice('Move to '+target(saved,player).name)
    }
    const route=tire?(s.mode==='failed'?s.routes[s.wave]:target(saved,player).route):0
    Object.assign(s,saved,{mode:'fight',clock:0,alarm:0,traps:traps(site,saved.wave),warning:'',tripped:saved.tripped||0})
    if(tire)s.routes=[...(saved.routes||[]),route]
    Object.assign(player,{slip:0,hp:100,ammo:15,kick:0,hurt:0,down:0,reload:0,cuffing:0})
    s.foes=plan.list[s.wave].people.filter(p=>staged||s.radio||!['3A','3B'].includes(p.id)).map((p,i)=>({
      ...spawn(p,route),id:p.id,who:p.who,to:p.to,hp:compound&&p.id==="4F"?5:2,kick:0,hurt:0,down:0,pace:0,delay:1.6+i*.55
    }))
    if(tire&&s.wave===0)return notice(route?'Clerk · “MS 714. The book is in back. They saw you.”':'Dispatch · Hijacked truck MS 714. Check the plate book.')
    notice(!staged&&s.wave===2&&!s.radio?'Radio silent · Only the road crew arrived':plan.list[s.wave].title)
  }
  function finish(){
    if(s.foes.some(active))return
    saved={wave:s.wave+1,radio:s.radio,shots:s.shots,cuffs:s.cuffs,down:s.down,cade:s.cade,list:null,tripped:s.tripped,routes:s.routes}
    write(saved)
    if(staged){
      Object.assign(s,saved,{mode:saved.wave===total?'evidence':'ready',foes:[]})
      notice('Checkpoint · '+target(s,player).name)
      return
    }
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
      if(!a.hp){a.outcome='Down';if(a.id==='4F')s.cade='Down';s.down++;finish()}
    }
  }
  function command(){
    if(s.mode!=='fight')return
    let count=0
    for(const a of s.foes){
      if(!live(a)||gap(player,a)>14||!clear(player,a))continue
      if(compound&&a.id==='4F'&&a.hp>2)continue
      if(a.hp===1||gap(player,a)<9||(!staged&&a.id==='1A')){
        a.outcome='Surrendered';a.pace=0;count++
      }
    }
    notice(count?'Hands up · Move within 2 m and press F':'No compliance · Get closer with a clear view')
  }
  function evidence(burn){
    if(s.mode!=='evidence'||!target(s,player).ready)return
    if(tire&&burn)return notice('MS 741 is a decoy · Check the dispatch plate')
    s.list=tire?'MS 714':burn?'Burned':'Secured'
    saved={...saved,list:s.list}
    write(saved)
    s.mode='complete'
    notice(tire?'Plate matched · Finn Lowe, Sunken Quarter':burn?'List burned · Investigator alerted':'Hijack list secured')
  }
  function cuff(deal=false){
    if(s.mode!=='fight')return
    const a=s.foes.find(a=>(!deal||!compound||a.id==='4F')&&a.outcome==='Surrendered'&&gap(player,a)<2&&clear(player,a))
    if(!a)return notice('Move within 2 m of a surrendered suspect')
    if(a.id==='4F'){
      s.cade=deal?'Deal':'Arrested'
      if(deal){a.outcome='Deal';notice('Cade walks free');finish();return}
    }
    a.outcome='Arrested';s.cuffs++;player.cuffing=.6
    notice('In custody · '+a.who)
    finish()
  }
  function tick(dt){
    if(s.mode!=='fight')return
    s.clock+=dt
    player.slip=Math.max(0,player.slip-dt)
    checkTraps(s,player,notice)
    if(s.mode==='failed')return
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
      const sentry=(tire&&['1D','3D'].includes(a.id))||compound&&(a.id==='1C'||a.id==='2E')
      const d=gap(player,a),seen=d<(sentry?31:24)&&clear(a,player)
      if(!staged&&a.id==='1A'&&!s.radio){
        if(seen||s.shots||s.alarm)s.alarm+=dt
        a.mode=s.alarm?'Calling':'Watch'
        if(s.alarm>=12){s.radio=true;a.mode='Guard';notice('Radio call sent · Boat crew alerted')}
        continue
      }
      a.pace=0
      // A pair closes on the flanks while the other guards hold a clear shot.
      const rush=compound&&['1E','2C','3B','3E'].includes(a.id)
      if((!compound||s.wave<3)&&a.y<2&&d>5&&!a.hurt&&(!seen||rush))move(a,player,dt)
      a.delay=Math.max(.65*(seen?0:1),a.delay-dt)
      if(seen&&!a.delay&&!a.hurt){
        const boss=compound&&a.id==='4F'
        a.kick=.145;a.delay=boss?1.6:sentry?3.6:2.5
        shot(a,player)
        player.hp=Math.max(0,player.hp-(boss?14:sentry?16:9));player.hurt=.4
        if(!player.hp){s.mode='failed';return}
      }
    }
  }
  return {s,player,begin,fire,command,cuff,evidence,tick,active}
}
