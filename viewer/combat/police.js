import {crew,hostile,route} from './suspects.js'
import {blocked} from '../town/simulation.js'

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const facing=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z)
const armed=a=>hostile(a)&&a.mode!=='Flee'
const eligible=a=>a.outcome==='Surrendered'||a.outcome==='Detained'
const near=(list,origin)=>list.sort((a,b)=>distance(a,origin)-distance(b,origin))[0]

export function policing(state,solids,trace,move,unit){
  const {player,foes}=state
  const p=state.police={drops:[],eta:0,partner:null,clear:false,notice:'',prompt:'',time:0,progress:0,delay:0}
  let subject=null,plan=0,steps=[],task=null
  const clear=(a,b)=>!trace(a,facing(a,b),solids,[],distance(a,b)).wall
  const close=(a,b)=>distance(a,b)<=1.65&&clear(a,b)
  function announce(text){
    p.notice=text;p.time=1.65
    state.events.push({type:'radio'})
  }
  function order(aim){
    const a=near(foes.filter(f=>armed(f)&&!f.concealed&&distance(aim,f)<1.45),aim)
    if(!a)return announce('Aim at an armed suspect')
    if(distance(player,a)>12||!clear(player,a))return announce('Move closer with a clear view')
    state.events.push({type:'order'})
    p.delay=1.35
    const pressure=4+(p.partner?.hp?2:0)+(a.hp<75?2:0)+(a.loading?2:0)+
      (distance(player,a)<5?2:0)+(foes.filter(armed).length===1?2:0)
    if(pressure<a.morale)return announce('“Drop the weapon!” · '+a.role+' refused')
    a.mode='Hands up';a.outcome='Surrendered'
    a.wind=a.loading=a.pace=a.kick=0
    announce('“Hands up!” · '+a.role+' complied')
  }
  function dispatch(dt){
    if(p.eta>0){
      p.eta=Math.max(0,p.eta-dt)
      if(!p.eta){
        const start=[[-9,1],[9,1],[-9,-5],[9,-5]].map(([x,z])=>({x,z}))
          .filter(b=>!blocked(b.x,b.z,solids)&&foes.every(a=>distance(a,b)>1))
        // In the alleys they run in right beside you.
        if(state.aggressive)start.splice(0,start.length,...[[1.5,0],[-1.5,0],[0,1.5],[0,-1.5],[2.5,2.5],[-2.5,-2.5]]
          .map(([x,z])=>({x:player.x+x,z:player.z+z})).filter(b=>!blocked(b.x,b.z,solids)&&foes.every(a=>distance(a,b)>1)))
        const b=near(start,player)
        if(!b){p.eta=.5;return}
        p.partner={...unit(b.x,b.z,0),gun:player.gun,raised:0,action:'',ammo:1,mode:'Assist'}
        announce('Backup on scene · Commands strengthened')
      }
    }
    const officer=p.partner
    if(!officer||officer.hp===0)return
    // While gunmen are up in the alleys, the encounter moves this officer and returns fire.
    if(state.aggressive&&!p.clear&&foes.some(armed))return
    officer.pace=0
    const target=near(p.drops.filter(d=>!d.secured),officer)??player
    if(target!==task){task=target;plan=0}
    if(close(officer,target)){
      officer.heading=facing(officer,target)
      if(target!==player){
        target.secured='Backup'
        announce('Backup recovered '+target.weapon)
      }
      return
    }
    plan-=dt
    if(plan<=0){
      steps=route(officer,solids,foes,b=>distance(b,target)*2,state.bounds)
      plan=.6
    }
    while(steps.length&&distance(officer,steps.at(-1))<.15)steps.pop()
    const next=steps.at(-1)
    if(next)move(officer,next.x-officer.x,next.z-officer.z,dt,3.1)
  }
  function before(input,dt){
    p.time=Math.max(0,p.time-dt);p.delay=Math.max(0,p.delay-dt)
    if(input.backup&&!p.partner&&!p.eta){
      p.eta=state.crowd.calls?1.5:3
      announce(state.crowd.calls?'Dispatch · Caller confirmed location · Backup expedited':'Dispatch · Backup en route')
    }
    dispatch(dt)
    if(input.order&&!p.delay&&!p.clear)order(input.aim)
    const busy=input.cuff&&foes.some(a=>eligible(a)&&close(player,a))
    if(input.order||busy||p.clear){
      return {...input,fire:false,holster:busy?player.raised===1&&!player.action:input.holster,
        switchGun:!busy&&input.switchGun,reload:!busy&&input.reload}
    }
    return input
  }
  function after(input,dt){
    player.cuffing=false
    for(const [i,a] of foes.entries()){
      if(armed(a)||p.drops.some(d=>d.id===i))continue
      p.drops.push({x:a.x,z:a.z,id:i,weapon:a.weapon??crew[i%crew.length].gun,secured:''})
    }
    if(!player.hp)return
    const drop=near(p.drops.filter(d=>!d.secured&&close(player,d)),player)
    if(input.recover&&drop){
      drop.secured='Officer'
      announce('Recovered '+drop.weapon)
    }
    const a=near(foes.filter(f=>eligible(f)&&close(player,f)),player)
    if(!input.cuff||!a||player.hurt||player.pace>.1||subject!==a)p.progress=0
    subject=a
    p.prompt=''
    if(a){
      p.prompt='Hold E · '+(a.outcome==='Detained'?'Apply cuffs':'Detain and cuff')
      if(input.cuff){
        if(player.hurt||player.pace>.1)p.prompt='Stand still to cuff'
        else if(player.raised||player.action||player.reload)p.prompt='Preparing to detain'
        else{
          player.cuffing=true
          player.heading=facing(player,a)
          a.heading=player.heading
          a.outcome='Detained';a.mode='Detained'
          p.progress=Math.min(1,p.progress+dt/1.2)
          p.prompt='Cuffing · '+Math.floor(p.progress*100)+'%'
          if(p.progress===1){
            a.outcome='Arrested';a.mode='Cuffed';p.prompt=''
            player.cuffing=false
            state.events.push({type:'cuffs'})
            if(a.driver)state.lead=true
            announce(a.driver&&state.leadText?state.leadText:a.role+' arrested')
          }
        }
      }
    }
    if(drop&&!drop.secured)p.prompt+=(p.prompt?'   ·   ':'')+'G · Secure '+drop.weapon
    const wasClear=p.clear
    p.clear=!state.pending&&!state.ambush&&!foes.some(hostile)
    if(p.clear){
      const pending=state.officerDown||foes.some(a=>eligible(a)||!a.hp&&!a.stable)||p.drops.some(d=>!d.secured)
      if(!pending||wasClear&&input.finish)state.result='Street secured'
    }
  }
  return {before,after}
}
