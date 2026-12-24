// The gym bag is cargo in transit. Only completed deliveries settle the
// officer's proceeds. Vehicle condition follows the active vehicle class.
export const garages=['County cruiser','Cypress sedan','Delta utility','Bayou pickup','Freight van']
export function accounts(saved={}){
  const n=(key,max=999999)=>Number.isSafeInteger(saved?.[key])&&saved[key]>=0&&saved[key]<=max?saved[key]:0
  const b={street:n('street',100),trust:n('trust',100),debt:n('debt'),reviews:n('reviews'),files:n('files'),
    offers:n('offers'),salary:n('salary'),expenses:n('expenses'),stash:n('stash'),reserveCash:n('reserveCash'),eastCash:n('eastCash'),eastStash:n('eastStash',5),
    upgrade:n('upgrade',1),fleet:n('fleet',31)|1,ride:n('ride',4),thefts:n('thefts'),bribes:n('bribes'),
    combatMask:n('combatMask',7),deliveries:n('deliveries'),losses:n('losses'),infractions:n('infractions')}
  if(!(b.fleet&(1<<b.ride)))b.ride=0
  for(let i=0;i<garages.length;i++)for(const part of ['engine','tires'])b[part+i]=n(part+i,100)
  return b
}
const meter=value=>Math.min(100,Math.max(0,value))
export function transact(b,key,value){
  const charge=amount=>{
    if(b.cash<amount)return false
    b.cash-=amount;b.expenses+=amount;return true
  }
  const heat=(law,street,trust=0)=>{
    b.suspicion=meter(b.suspicion+law);b.street=meter(b.street+street);b.trust=meter(b.trust+trust)
  }
  const car=key==='patrolImpact'?0:b.ride
  const stash=value==='porch'?'eastStash':'stash'
  const stored=value==='porch'?'eastCash':'reserveCash'
  switch(key){
    case 'payroll':{
      b.files++
      if(b.files%3===0){
        if(b.suspicion<60){
          const salary=b.upgrade?95:75
          b.cash+=salary;b.salary+=salary
        }
        const expense=Math.min(15,b.cash)
        charge(expense);b.debt+=15-expense
      }
      heat(0,2)
      break
    }
    case 'bribe':
      if(b.offers>=b.files||b.suspicion>=60)return false
      b.cash+=65;b.bribes++;b.offers=b.files;heat(32,-10,12);break
    case 'refuse':
      if(b.offers>=b.files)return false
      b.offers=b.files;heat(-6,6,-4);break
    case 'payoff':
      if(!b.street||!charge(35))return false
      heat(12,-25,5);break
    case 'audit':
      if(b.suspicion<60||b.evidence<4)return false
      b.reviews++;b.evidence-=4;b.suspicion=45;b.offers=b.files;b.trust=Math.max(0,b.trust-10);break
    case 'review':
      if(b.suspicion<60)return false
      b.reviews++;b.debt+=65;b.suspicion=30;b.trust=0;b.offers=b.files;break
    case 'loan':
      if(b.debt)return false
      b.cash+=100;b.debt=120;break
    case 'repay':{
      const amount=Math.min(b.debt,b.cash)
      if(!amount)return false
      charge(amount);b.debt-=amount;break
    }
    case 'upgrade':
      if(b.upgrade||b.debt||!charge(125))return false
      b.upgrade=1;break
    case 'hide':
      if(!b.product||b[stash]>=5)return false
      b[stash]++;b.product--;break
    case 'collect':
      if(!b[stash])return false
      b.product++;b[stash]--;break
    case 'deposit':
      if(b.cash<50)return false
      b.cash-=50;b[stored]+=50;break
    case 'withdraw':
      if(b[stored]<50)return false
      b[stored]-=50;b.cash+=50;break
    case 'buy':case 'steal':case 'select':
      if(!Number.isInteger(value)||!garages[value])return false
      if(key==='select'){
        if(!(b.fleet&(1<<value)))return false
      }else{
        if(b.fleet&(1<<value))return false
        if(key==='buy'&&!charge(value*60))return false
        if(key==='steal'){heat(35,18,-10);b.thefts++}
        b.fleet|=1<<value
      }
      b.ride=value;break
    case 'patrolImpact':
    case 'impact':
      if(!Number.isFinite(value)||value<1)return false
      b['engine'+car]=meter(b['engine'+car]+Math.round(value*2))
      b['tires'+car]=meter(b['tires'+car]+Math.ceil(value*1.3));break
    case 'repair':{
      const cost=repairCost(b)
      if(!cost||!charge(cost))return false
      b['engine'+car]=b['tires'+car]=0;break
    }
    case 'red':b.infractions++;heat(3,0);break
    case 'delivery':
      b.deliveries++;b.cash+=b.trust>=25?90:65;b.product++;b.fuel=Math.max(0,b.fuel-5);heat(10,8,10);break
    case 'loss':b.losses++;b.fuel=Math.max(0,b.fuel-5);heat(20,14,-8);break
    case 'evidence':
      if(!Number.isInteger(value)||value<1||value>4)return false
      b.evidence+=value;break
    default:return false
  }
  return true
}
export const repairCost=b=>Math.ceil((b['engine'+b.ride]+b['tires'+b.ride])*.35)
export const balance=b=>'Cash $'+b.cash+' · Product '+b.product+' · Evidence '+b.evidence+' · Gear '+b.gear+' · Fuel '+b.fuel+'%'
