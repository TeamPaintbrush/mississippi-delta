import {outcomes} from './delivery.js'
import {activities} from './activities.js'

// Only completed interviews and handoffs may disclose a lead in the journal.
export const interviews={
  1:[
    ['Check the empty loading space','Six crates fill one row. The chalk outline on the floor has room for fourteen more.'],
    ['Who signed for twenty?','“Your supervisor. That’s his signature on the county copy. I kept the carbon.”'],
    ['When did you last see Eli?','“He walked across Main to Magnolia Diner. Said our phone was too close to the register.”']
  ],
  2:[
    ['Who saw him leave?','“I was pouring coffee. He left half a cup and asked me to keep the message.”'],
    ['What frightened him?','“He saw a county car pass the window twice. I couldn’t tell you who was in it.”'],
    ['Any other delivery problems?','“The neighbor at the Porch says they’re still dropping supplies at an empty house.”']
  ]
}
export const approaches=['Front entrance','Service gate','Front entrance with backup','Service gate with backup']
export const endings=[
  {official:'Audit requested · Receipt LD-01 issued',custody:'Originals filed with the clerk',
    voice:'Clerk · “I logged every page. The auditor gets the next copy.”',
    store:'“The clerk called about those fourteen crates. First time anyone’s asked me for the right number.”',
    supervisor:'“You wanted an audit. Send your questions through the clerk.”'},
  {official:'Vehicle breakdown · No invoice receipt',custody:'Originals surrendered to the supervisor',
    voice:'Supervisor · “It’s in as a broken truck. I’ll remember you when that position opens.”',
    store:'“A broken truck? That explains a delay. It doesn’t explain fourteen missing crates.”',
    supervisor:'“I put your name in for the next opening. Leave the rest with me.”'},
  {official:'Driver located · No invoice receipt',custody:'Originals retained in your protected case file',
    voice:'Eli · Two missed calls. “Did they give you a receipt for those papers?”',
    store:'“Eli keeps calling here. Do you still have his invoices?”',
    supervisor:'“Those papers never crossed my desk. Where are they?”'}
]
export function chapter(cases){
  const {job,records,chase}=cases
  const ending=endings[outcomes.indexOf(job.result)]
  const complete=id=>records[id]?.length===activities[id].steps.length
  const side=Number(!!cases.porch.result)+Number(complete('tow'))
  const calls=['vehicle','dispute','robbery'].filter(id=>complete(id)||cases.delegated.includes(id)).length+Number(cases.alarmFiled)
  const events=Number(cases.spill===3)+Number(complete('motorist'))+Number(complete('lane'))
  const progress='Side stories '+side+'/2   ·   Calls '+calls+'/4   ·   Street events '+events+'/3'
  const manifest=chase&&!cases.pursuing&&!chase.lost
  const lines=[]
  if(job.step>=2)lines.push('C01 · Twenty crates billed. Six received. '+(cases.statement?'Signed statement and duplicate receipt.':'Receipt copied at Delta General.'))
  if(job.step>=3)lines.push('C02 · Magnolia Diner recording. Eli asked for help at Moss Motor.')
  if(job.step>=4)lines.push('C03 · Eli is safe. '+(ending?.custody||'Original invoices and photograph in your custody.'))
  if(manifest)lines.push('Warehouse 41 · The manifest accounts for the fourteen missing crates.')
  if(ending)lines.push('Official report · '+ending.official,ending.voice)
  return {ending,lines,progress,complete:!!ending&&side===2&&calls===4&&events===3}
}
