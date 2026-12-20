import {accounts,transact} from './accounts.js'
// Fuel use is paused for now; set to false to have driving empty the tank again.
export const fuelPaused=true
// Patrol balances are per officer. Replaying a saved call never pays out again.
export function duty(saved){
  const count=(key,start=0,max=999999)=>Number.isSafeInteger(saved?.[key])&&saved[key]>=0&&saved[key]<=max?saved[key]:start
  const bags={cash:40,product:0,evidence:0,gear:3,fuel:100,suspicion:0}
  for(const key in bags)bags[key]=count(key,bags[key],['fuel','suspicion'].includes(key)?100:999999)
  Object.assign(bags,accounts(saved))
  const risk=n=>bags.suspicion=Math.max(0,Math.min(100,bags.suspicion+n))
  return {
    bags,
    apply(action,value){
      switch(action){
        case 'fileOriginals':risk(-10);bags.evidence+=2;break
        case 'suppress':risk(20);break
        case 'retain':risk(10);bags.evidence++;break
        case 'seal':if(!bags.gear)return false
          bags.gear--;bags.evidence+=2;break
        case 'divert':bags.cash+=60;bags.product++;risk(25);break
        case 'sell':if(!bags.product||bags.suspicion>=60)return false
          bags.product--;bags.cash+=bags.trust>=25?110:90;risk(35);break
        case 'supply':if(bags.gear)return false
          bags.gear=1;break
        case 'restock':if(bags.gear>=3||bags.cash<10)return false
          bags.cash-=10;bags.gear=3;break
        case 'refuel':if(bags.fuel===100||bags.cash<15)return false
          bags.cash-=15;bags.fuel=100;break
        case 'reserve':if(bags.fuel)return false
          bags.fuel=15;break
        case 'drive':if(!bags.fuel)return false
          bags.fuel--;break
        case 'file':
          if(bags.suspicion<60)bags.cash+=25
          transact(bags,'payroll')
          break
        case 'clean':risk(-10);break
        default:return transact(bags,action,value)
      }
      return true
    }
  }
}
