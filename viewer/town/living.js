// Local simulation time. One day takes twelve minutes at normal speed.
const wrap=n=>(n%1440+1440)%1440
const clamp=n=>Math.max(0,Math.min(1,n))
export function daylight(minutes){
  const m=Math.floor(wrap(minutes))
  const night=Math.max(clamp((435-m)/120),clamp((m-1050)/120))
  const period=m<300?0:m<480?1:m<690?2:m<840?3:m<1050?4:m<1176?5:m<1320?6:7
  const label=['Overnight','Dawn','Morning','Lunch','Afternoon','Sunset','Blue hour','Night'][period]
  return {period,label,night,clock:[Math.floor(m/60),m%60].map(n=>String(n).padStart(2,'0')).join(':'),
    sun:clamp(Math.sin((m-360)*Math.PI/720))}
}

// Each row assigns distinct residents to the ten street routes and three diner seats.
// Vacant shifts mean the resident is off the block. Keep shop staff and the courier separate.
const roster=[
  [24,25,null,null,null,null,null,null,null,10,26,27,29],
  [27,7,16,5,2,3,21,6,22,10,24,25,26],
  [28,14,17,5,0,1,7,20,18,10,16,21,29],
  [29,16,18,26,2,3,22,6,21,10,5,14,17],
  [27,17,14,5,0,1,7,20,22,10,18,23,28],
  [27,14,16,5,0,3,7,6,22,10,20,21,23],
  [28,17,25,19,2,1,21,20,18,26,7,22,24],
  [29,25,27,26,0,3,24,23,17,19,6,14,28]
]
export const schedule=period=>roster[period]
export function trafficSpeed(base,period,rain,emergency){
  return base*[1.12,1,.84,.78,.94,.92,1,1.08][period]*(1-.32*rain)*(emergency?.55:1)
}

export function district(actor,storage=()=>globalThis.localStorage){
  const key='delta.district.v1.'+actor
  let data={},warning=''
  try{data=JSON.parse(storage().getItem(key))||{}}catch{warning='District history unavailable'}
  const valid=(value,max,fallback)=>Number.isFinite(value)&&value>=0&&value<max?value:fallback
  let minutes=valid(data.minutes,1440,1080),elapsed=valid(data.elapsed,1e10,0)
  let weatherTime=valid(data.weatherTime,1e10,elapsed)
  let autoDay=data.autoDay!==false,manualRain=valid(data.manualRain,1.01,null)
  let disturbed=Number.isFinite(data.disturbed)&&data.disturbed>=18&&data.disturbed<24&&data.disturbed<=elapsed?data.disturbed:null
  let statement=data.statement===true&&elapsed>=24
  const people=new Map(),memories=['Siren','Police activity','Thunder','West lot']
  for(const [id,p] of (Array.isArray(data.people)?data.people:[]).filter(Array.isArray).slice(0,40)){
    if(!Number.isInteger(id)||id<0||id>40||!p)continue
    people.set(id,{visits:valid(p.visits,1e8,0),memory:memories.includes(p.memory)?p.memory:''})
  }
  const record=id=>people.get(id)||{visits:0,memory:''}
  function save(){
    try{storage().setItem(key,JSON.stringify({minutes,elapsed,weatherTime,autoDay,manualRain,disturbed,statement,people:[...people]}))}
    catch{warning='District progress is session only'}
  }
  function remember(id,memory){
    const p=record(id)
    if(!memories.includes(memory)||p.memory===memory)return
    people.set(id,{...p,memory})
    save()
  }
  return {
    get minutes(){return minutes},get elapsed(){return elapsed},get warning(){return warning},
    get atmosphere(){return {minutes,weatherTime,autoDay,manualRain}},
    get autoDay(){return autoDay},
    get autoRain(){return manualRain===null},
    configure(auto,rain){autoDay=auto;manualRain=rain;save()},
    get rain(){return manualRain??clamp(.46+.38*Math.sin(weatherTime/31)+.19*Math.sin(weatherTime/14))},
    get incident(){return westLot(elapsed,disturbed)},
    get statement(){return statement},
    get account(){return disturbed===null?
      'I called 911. Somebody was inside the sedan across from the office. They ran west with a bag.':
      'I called 911. When you showed up, they let go of the door and ran west empty-handed.'},
    interview(){
      if(elapsed<24||statement)return false
      statement=true;save();return true
    },
    observe(player,siren){
      if(disturbed!==null||elapsed<18||elapsed>=24)return
      if(Math.hypot(player.x+39,player.z-8.84)<(siren?16:4)){
        disturbed=elapsed
        save()
      }
    },
    record,save,remember,
    speak(id){const p=record(id);people.set(id,{...p,visits:p.visits+1});save();return p},
    setTime(value){minutes=wrap(value);save()},
    // Other scenes advance the same sky without consuming the off-screen street incident.
    advanceSky(dt,auto=autoDay){
      weatherTime+=dt
      if(auto)minutes=wrap(minutes+dt*2)
      return daylight(minutes)
    },
    tick(dt,auto=autoDay){
      const before=elapsed
      elapsed+=dt
      const sky=this.advanceSky(dt,auto)
      if(before<24&&elapsed>=24)remember(30,'West lot')
      if(Math.floor(elapsed/10)!==Math.floor(before/10))save()
      return sky
    }
  }
}

// An authored background incident runs once per officer, independent of camera and mission.
export function westLot(t,disturbed=null){
  const phase=t<18?'quiet':t<24?'break-in':t<30?'calling':t<36?'responding':t<54?'interview':t<60?'departing':'cleared'
  const travel=clamp((t-30)/6)-clamp((t-54)/6)
  return {phase,travel,officer:clamp((t-36)/3)-clamp((t-51)/3),flee:clamp((t-(disturbed??26))/4),interrupted:disturbed!==null}
}
