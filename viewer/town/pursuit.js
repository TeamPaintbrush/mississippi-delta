// Each leg owns its arena. Only validated outcomes cross the scene boundary.
export const legs=[
  {title:'Behind Moss Motor',warning:'The diner door is opening. Watch for the cook and get through the fallen bins.',spawns:[]},
  {title:'The narrow cut',warning:'The runner passed the blind corner without slowing. Check both ends.',spawns:[[-5,1.2],[4,-5.6]]},
  {title:'Laundry yards',warning:'Watch the feet below the hanging sheets. Wait for a positive identification.',spawns:[[1,-4.8]]},
  {title:'Loading yard',warning:'Reverse lamps on the truck. Wait for it to cross before taking the dock.',spawns:[[-5,-5.9],[5,-5.9]]},
  {title:'Warehouse 41',warning:'The runner has stopped at the shutters. Resolve the warehouse crew and recover the job slip.',spawns:[[-5,-4],[5,-4],[0,-6]]}
]
export const dispositions=['Arrested','Detained','Surrendered','Injured','Stabilized','Escaped']
export const routes=['alley','depot','contain']
export function restorePursuit(data){
  if(!data||!routes.includes(data.route)||!Array.isArray(data.legs))return null
  const chase={route:data.route,legs:[],lost:false}
  for(const entry of data.legs.slice(0,legs.length)){
    const count=legs[chase.legs.length].spawns.length
    if(!Array.isArray(entry?.outcomes)||entry.outcomes.length!==count||
      !entry.outcomes.every(v=>dispositions.includes(v))||
      !Number.isInteger(entry.secured)||entry.secured<0||entry.secured>count||typeof entry.backup!=='boolean')break
    chase.legs.push({outcomes:entry.outcomes,secured:entry.secured,backup:entry.backup})
  }
  chase.lost=chase.legs.length<legs.length&&data.lost===true
  return chase
}
export const pending=chase=>!!chase&&!chase.lost&&chase.legs.length<legs.length
export function pursuitNote(chase){
  if(!chase)return ''
  const last=chase.legs.at(-1)
  const status=pending(chase)?'Next · '+legs[chase.legs.length].title:chase.lost?
    'Runner escaped · Job slip recovered at the gate':'Warehouse · Runner '+last.outcomes[2]+' · Dock manifest secured'
  return [chase.route==='depot'?'Depot Street':chase.route==='contain'?'Backup containment':'Back alley',status,
    ...chase.legs.map((entry,i)=>legs[i].title+' · '+(entry.outcomes.join(' / ')||'Gate cleared')+
      (entry.backup?' · Backup':'')+' · '+entry.secured+' weapons secured')].join(' — ')
}
export function pursuitStep(s,leg,route){
  const final=leg===legs.length-1
  const seconds=(route==='contain'?65:route==='depot'?40:50)+(s.police.partner?12:0)-s.elapsed
  const exit=route==='depot'?s.z>=4.2:s.z<=-6.7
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
