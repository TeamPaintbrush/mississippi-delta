// Plays one stretch of the chase the way a person would: real key and pointer events,
// reading only what is on the screen. It learns where the walls are by walking into them.
// Returns the result, or '' if the ticks ran out.
({ticks,depot,wait,stop})=>{
  const YAW=Math.atan2(2.5,15),canvas=document.querySelector('canvas')
  const bot=window.chasePlayer??={held:new Set(),walls:new Set(),path:[],plan:0,still:0,side:1,clock:0,orders:0,shown:0,leaving:0}
  const key=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true}))
  const press=code=>{key('keydown',code);key('keyup',code)}
  const hold=codes=>{
    for(const c of [...bot.held])if(!codes.includes(c)){key('keyup',c);bot.held.delete(c)}
    for(const c of codes)if(!bot.held.has(c)){key('keydown',c);bot.held.add(c)}
  }
  const mouse=(type,p)=>canvas.dispatchEvent(new PointerEvent(type,{clientX:p.x,clientY:p.y,button:0,bubbles:true}))
  const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
  const cell=(x,z)=>Math.round(x*2)+','+Math.round(z*2)
  function route(from,to){
    const queue=[{x:Math.round(from.x*2)/2,z:Math.round(from.z*2)/2}],seen=new Set([cell(from.x,from.z)])
    for(let i=0;i<queue.length;i++){
      const p=queue[i]
      if(gap(p,to)<.6){
        const path=[]
        for(let q=p;q;q=q.back)path.unshift(q)
        return path.slice(1)
      }
      for(const [dx,dz] of [[.5,0],[-.5,0],[0,.5],[0,-.5]]){
        const x=p.x+dx,z=p.z+dz,id=cell(x,z)
        if(Math.abs(x)>14.5||z<-8.5||z>19||seen.has(id)||bot.walls.has(id))continue
        seen.add(id);queue.push({x,z,back:p})
      }
    }
    bot.walls.clear()
    return []
  }
  function steer(player,dx,dz,run){
    const x=dx*Math.cos(YAW)-dz*Math.sin(YAW),z=dx*Math.sin(YAW)+dz*Math.cos(YAW)
    const dir=(Math.round(Math.atan2(z,x)*4/Math.PI)+8)%8
    hold([...['D','DS','S','AS','A','AW','W','DW'][dir]].map(c=>'Key'+c).concat(run?'ShiftLeft':[]))
  }
  function go(player,to,run){
    if(--bot.plan<=0||!bot.path.length){bot.path=route(player,to);bot.plan=12}
    while(bot.path.length>1&&gap(player,bot.path[0])<.35)bot.path.shift()
    const next=bot.path[0]??to
    // Walking into something for a moment marks it on the bot's map.
    bot.still=bot.last&&gap(bot.last,player)<.12?bot.still+1:0
    if(bot.still>2){
      const d=gap(next,player)||1
      bot.walls.add(cell(player.x+(next.x-player.x)/d*.5,player.z+(next.z-player.z)/d*.5))
      bot.walls.add(cell(next.x,next.z))
      bot.still=bot.plan=0
    }
    bot.last={x:player.x,z:player.z}
    steer(player,next.x-player.x,next.z-player.z,run)
  }
  for(let n=0;n<ticks;n++){
    const s=combatStudy.getState(),{player,foes,police}=s
    if(s.result){hold([]);mouse('pointerup',{x:0,y:0});return s.result}
    bot.clock++
    if(wait){hold([]);tick();continue}
    if(police.clear){
      mouse('pointerup',{x:0,y:0})
      if(stop==='clear'&&!bot.shown){bot.shown=1;hold([]);return 'clear'}
      // Lost on the way out: forget the map and look again.
      if(++bot.leaving%90===0){bot.walls.clear();bot.plan=0}
      if(s.leg===4)press('Enter')
      else go(player,{x:0,z:depot?18.4:-8},true)
      tick();continue
    }
    const live=foes.filter(a=>a.hostile&&!a.concealed&&a.mode!=='Flee').sort((a,b)=>gap(a,player)-gap(b,player))
    const near=live[0]
    if(bot.clock%120===5&&!police.partner){key('keydown','ShiftLeft');press('KeyB');key('keyup','ShiftLeft');bot.held.delete('ShiftLeft')}
    let firing=false
    if(near){
      mouse('pointermove',near.screen)
      firing=gap(near,player)<11&&player.ammo>0&&!player.reload&&bot.clock%3
      if(police.partner&&gap(near,player)<11&&++bot.orders%23===0)press('KeyX')
    }
    mouse(firing?'pointerdown':'pointerup',near?.screen??{x:innerWidth/2,y:innerHeight/2})
    if(!player.ammo||player.ammo<4&&(!near||gap(near,player)>9))press('KeyR')
    const aid=player.hp<60&&s.medical.supplies.filter(p=>!p.taken).sort((a,b)=>gap(a,player)-gap(b,player))[0]
    const ammo=player.reserve<=player.gun.mag&&s.pickups.filter(p=>!p.taken).sort((a,b)=>gap(a,player)-gap(b,player))[0]
    if(near?.wind>0&&near.wind<.35&&!player.diveRest)press('Space')
    if(aid||ammo)go(player,aid||ammo,true)
    else if(near){
      // Close in on someone out of range; otherwise keep circling so aimed shots miss.
      if(gap(near,player)>9)go(player,near,false)
      else{
        if(bot.clock%14===0)bot.side*=-1
        const a=Math.atan2(near.x-player.x,near.z-player.z),back=gap(near,player)<4.5?-.8:0
        steer(player,Math.cos(a)*bot.side+Math.sin(a)*back,-Math.sin(a)*bot.side+Math.cos(a)*back,true)
      }
    }else hold([])
    tick()
    if(stop==='fight'&&!bot.fight&&bot.clock>45&&foes.some(a=>a.hostile&&gap(a,player)<9)){bot.fight=1;return 'fight'}
  }
  return ''
}
