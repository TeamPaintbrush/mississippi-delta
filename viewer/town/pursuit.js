// Each leg owns its arena. Only validated outcomes cross the scene boundary.
// waves are the gunmen in each rush. named is how many of the first wave get booked
// individually; county takes the rest.
export const legs=[
  {title:'Behind Moss Motor',warning:'The diner door is opening. Guns behind the cook. They are coming in waves.',waves:[3,3,4],named:0},
  {title:'The narrow cut',warning:'The runner passed the blind corner. Crews are closing from both side alleys.',waves:[3,4,4],named:2},
  {title:'Laundry yards',warning:'Watch the feet below the hanging sheets. More are coming through the yards.',waves:[3,4,4],named:1},
  {title:'Loading yard',warning:'Reverse lamps on the truck. The dock crew is heavy.',waves:[4,4,4],named:2},
  {title:'Warehouse 41',warning:'The runner has stopped at the shutters. The whole crew is turning out.',waves:[3,4,5],named:3}
]
// What a cuffed driver gives up, one line per stretch.
export const leads=[
  'Moss Motor driver: “The cook called us in.”',
  'Side alley driver: “We were told to shut the cut.”',
  'Laundry driver: “The runner carries a job slip.”',
  'Loading yard driver: “That truck goes to Warehouse 41.”',
  'Warehouse driver: “The dock manifest says who pays.”'
]
export const total=leg=>leg.waves.reduce((n,size)=>n+size,0)
export const dispositions=['Arrested','Detained','Surrendered','Injured','Stabilized','Escaped']
export const routes=['alley','depot','contain']
export function restorePursuit(data){
  if(!data||!routes.includes(data.route)||!Array.isArray(data.legs))return null
  const chase={route:data.route,legs:[],lost:false}
  for(const entry of data.legs.slice(0,legs.length)){
    const leg=legs[chase.legs.length]
    // Saves from before the waves hold only the named suspects.
    const count=entry?.outcomes?.length
    if(!Array.isArray(entry?.outcomes)||!(count>=total(leg)&&count<=total(leg)+10)&&count!==leg.named||
      !entry.outcomes.every(v=>dispositions.includes(v))||
      !Number.isInteger(entry.secured)||entry.secured<0||entry.secured>count||typeof entry.backup!=='boolean')break
    const tally=entry.tally
    chase.legs.push({outcomes:entry.outcomes,secured:entry.secured,backup:entry.backup,...(entry.lead===true&&{lead:true}),
      ...(['hits','shots','seconds'].every(k=>Number.isFinite(tally?.[k])&&tally[k]>=0)&&
        {tally:{hits:tally.hits,shots:tally.shots,seconds:tally.seconds}})})
  }
  chase.lost=chase.legs.length<legs.length&&data.lost===true
  return chase
}
// One review for the whole chase, added up from each stretch.
export function chaseTotals(entries){
  const t={arrested:0,handed:0,down:0,escaped:0,secured:0,weapons:0,hits:0,shots:0,seconds:0}
  for(const [i,{outcomes,secured,tally,lead}] of entries.entries()){
    if(lead)(t.leads??=[]).push(leads[i])
    for(const v of outcomes)t[v==='Arrested'?'arrested':v==='Escaped'?'escaped':v==='Injured'||v==='Stabilized'?'down':'handed']++
    t.secured+=secured;t.weapons+=outcomes.length
    for(const k of ['hits','shots','seconds'])t[k]+=tally?.[k]??0
  }
  return t
}
export const reviewLine=t=>t.arrested+' arrested · '+t.down+' down · '+t.handed+' handed off · '+t.escaped+' escaped · '+
  t.secured+'/'+t.weapons+' weapons secured · '+t.hits+' hits from '+t.shots+' shots · '+Math.round(t.seconds)+' seconds'+(t.leads?' · '+t.leads.join(' · '):'')
export const pending=chase=>!!chase&&!chase.lost&&chase.legs.length<legs.length
export function pursuitNote(chase){
  if(!chase)return ''
  const last=chase.legs.at(-1)
  const status=pending(chase)?'Next · '+legs[chase.legs.length].title:chase.lost?
    'Runner escaped · Job slip recovered at the gate':'Warehouse · Runner '+last.outcomes[2]+' · Dock manifest secured'
  return [chase.route==='depot'?'Depot Street':chase.route==='contain'?'Backup containment':'Back alley',status,
    ...chase.legs.map((entry,i)=>legs[i].title+' · '+(dispositions.map(v=>[v,entry.outcomes.filter(o=>o===v).length]).filter(([,n])=>n)
      .map(([v,n])=>n+' '+v).join(', ')||'Gate cleared')+
      (entry.backup?' · Backup':'')+' · '+entry.secured+' weapons secured')].join(' — ')
}
export function pursuitStep(s,leg,route){
  const final=leg===legs.length-1
  const seconds=(route==='contain'?65:route==='depot'?40:50)+(s.police.partner?12:0)-s.elapsed
  const exit=route==='depot'?s.z>=17:s.z<=-6.7
  const through=exit&&Math.abs(s.x)<=2.2
  if(!s.hp)return {result:'Officer down',hint:'Retry pursuit'}
  if(final)return {result:s.result,hint:s.police.clear?'Enter · Secure dock manifest':'Stop the runner at the dock'}
  if(seconds<=0)return {result:'Trail lost',hint:'Recover the job slip'}
  const goal=s.police.clear?(route==='depot'?'South gate ↓':'North gate ↑'):'Resolve the ambush'
  return {result:s.police.clear&&through?'Street secured':'',hint:goal+' · '+Math.ceil(seconds)+' s · B backup'}
}
export function towCondition(hits){
  return hits>=3?'Disabled':hits>0?'Damaged':'Intact'
}
