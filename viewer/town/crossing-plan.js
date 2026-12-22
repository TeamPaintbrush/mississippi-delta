// The south extension shares coordinates between movement, scenery and the atlas.
export const avenues=[430,510,590,670,750]
export const lanes=[-434,-338,-242,-146,-50,46]
export const piers=[-386,-194]
export const districts=[
  ['Ghost Hamlet','Ghost Hamlet','Pine Camp','Town Edge','Town Edge'],
  ['Hunting Lodge','Cypress Row','Old Main Street','Tire & Junk Row','Tire & Junk Row'],
  ['Hunting Lodge','Sunken Quarter','Old Main Street','Cotton Lane','East Bank'],
  ['Bayou Point','Bayou Point','Bayou Point','Sunken Quarter','East Bank']
]
export function district(x,z){
  if(z<400)return 'Swamp Crossing · Causeway'
  const row=Math.max(0,Math.min(3,Math.floor((z-430)/80)))
  const col=Math.max(0,Math.min(4,Math.floor((x+434)/96)))
  return districts[row][col]
}
export function outsideCrossing(x,z,rx,rz){
  if(z-rz<400)return Math.abs(x-46)+rx>5
  if(x-rx< -460||x+rx>72)return true
  return z+rz>780&&!piers.some(a=>Math.abs(x-a)+rx<2.8&&z+rz<=822)
}
const landmarks={
  '4/0/3':'LAST GAS','4/0/2':'LIVE BAIT','4/0/1':'FARM STAND',
  '4/1/3':'TIRE WORKS','4/1/1':'SCRAP METAL','3/1/3':'WELDING','3/1/0':'RETREADS',
  '2/1/4':'CLOSED BANK','2/1/5':'JUKE JOINT','2/1/6':'LAUNDRY','2/1/7':'BARBER',
  '2/2/0':'GENERAL STORE','1/2/1':'CHAPEL','1/2/6':'PUMP HOUSE',
  '0/1/5':'HUNTING LODGE','0/2/2':'GENERATOR','0/2/5':'BOAT SHED',
  '0/3/5':'FERRY OFFICE','2/3/4':'BAYOU POINT'
}
export const crossingLots=[]
for(let row=0;row<4;row++)for(let col=0;col<5;col++)for(let i=0;i<8;i++){
  const area=districts[row][col],name=landmarks[[col,row,i].join('/')]
  const seed=col*53+row*37+i*17
  const side=i<4?-1:1
  const x=lanes[col]+18+i%4*20+(seed%3-1)
  const z=avenues[row]+40+side*(name==='LAST GAS'?17:18+seed%6)
  const vacant=area==='Ghost Hamlet'||area==='Sunken Quarter'||['LAST GAS','CLOSED BANK','GENERAL STORE'].includes(name)||(!name&&seed%5===0)
  const type=name==='CLOSED BANK'?'bank':name==='CHAPEL'?'chapel':name==='HUNTING LODGE'?'lodge':
    area==='Tire & Junk Row'||['GENERATOR','BOAT SHED','PUMP HOUSE'].includes(name)?'workshop':
    area==='Bayou Point'?'gallery':name||area==='Old Main Street'?'store':'cabin'
  const w=type==='lodge'?16:type==='cabin'?7+seed%5:11+seed%4
  const d=type==='lodge'?15:8+seed%6
  crossingLots.push({area,name,x,z,side,seed,type,w,d,vacant})
}
