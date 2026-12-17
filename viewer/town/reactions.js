// Each crew has a boss, the subject of the call, a companion and a driver.
export function response(crew){
  let clock=0,warning=null,first=-1,lastSeen=0
  const actors=crew.map((c,i)=>({
    id:c.id,x:[30.9,35,36.6,38.2][i],z:-7.56,heading:0,activity:'Idle',state:'unaware'
  }))
  return function advance(dt,player,stage,signal){
    clock+=dt
    const ranges=actors.map(a=>Math.hypot(a.x-player.x,a.z-player.z))
    const witness=ranges.findIndex((d,i)=>d<crew[i].awareness*1.35+[0,5,15][signal])
    if(witness!==-1||stage>1){
      lastSeen=clock
      if(warning===null){warning=clock;first=witness===-1?1:witness}
    }else if(clock-lastSeen>5)warning=null
    actors.forEach((a,i)=>{
      const c=crew[i]
      const delay=i===first?0:(1.18-crew[0].influence*.06)+i*.14
      const alerted=warning!==null&&(clock-warning>=delay||stage>1)
      const facing=Math.atan2(player.x-a.x,player.z-a.z)
      let state='unaware',activity=i===1?'Work':'Idle',heading=0
      let x=[30.9,35,36.6,38.2][i],z=-7.56
      if(alerted){
        heading=facing
        if(stage===4){
          state=i===1?'detained':'standing clear'
          activity=i===1?'Comply':'Idle'
          if(i===0)x=30.75
          if(i===2)x=38
          if(i===3)x=41.5
        }else if(stage===1&&clock-warning<1.4&&i===first){
          state='warning crew';activity='Talk'
          heading=i===0?Math.PI/2:-Math.PI/2
        }else if(i===3){
          state='returning to vehicle';x=41.5
          if(a.x>41.3)z=-8.72
          if(Math.hypot(a.x-x,a.z-z)<.1&&z===-8.72)state='waiting at vehicle'
          activity='Look around'
        }else if(i===0){
          state='calling out';activity='Talk';heading=Math.PI/2
        }else if(i===2){
          state='stepping back';x=37.8
          if(a.x>37.7)state='watching'
          activity='Look around'
        }else{
          state=stage>=2?'answering':'alert'
          activity=ranges[i]<3?'Talk':'Look around'
        }
      }
      const distance=Math.hypot(x-a.x,z-a.z)
      if(distance>.015){
        const run=signal===2&&i===3&&alerted
        const step=Math.min(distance,dt*(.64+c.speed*.073)*(run?2:1))
        heading=Math.atan2(x-a.x,z-a.z)
        a.x+=Math.sin(heading)*step;a.z+=Math.cos(heading)*step
        activity=run?'Run':'Walk'
      }
      Object.assign(a,{activity,state,heading})
    })
    return actors
  }
}
