import {emptyPressure,readPressure} from './pressure.js'
// Each load in this study contains the same cash and parcel.
export const load={cash:250,product:1}
export const capacity=2
export const locker={x:-16,z:0,w:1.4,d:.65}
export const footPatrol=-5.6
export const emptyLedger=()=>({station:0,house:0,trunk:false,losses:0,stops:0,pressure:emptyPressure()})

export function runSave(storage=()=>window.localStorage,actor='deputy'){
  const key='delta.swamp.v1.'+actor
  let ledger=emptyLedger(),last=null,status='Local save'
  try{
    last=storage().getItem(key)
    if(last!==null){
      const {station,house,trunk,losses,stops,pressure}=JSON.parse(last)
      if(![station,house,losses,stops].every(n=>Number.isSafeInteger(n)&&n>=0)||
        station>capacity||typeof trunk!=='boolean'||losses>stops)throw Error('Invalid ledger')
      ledger={station,house,trunk,losses,stops,pressure:readPressure(pressure)}
    }
  }catch{status='Session only · Save unavailable'}
  return {
    get ledger(){return structuredClone(ledger)},
    get status(){return status},
    commit(next){
      ledger=structuredClone(next)
      if(status.startsWith('Session'))return
      try{
        const store=storage()
        if(store.getItem(key)!==last){
          status='Session only · Save changed elsewhere'
          return
        }
        const data=JSON.stringify(ledger)
        store.setItem(key,data)
        last=data
        status='Saved locally'
      }catch{status='Session only · Save unavailable'}
    }
  }
}
