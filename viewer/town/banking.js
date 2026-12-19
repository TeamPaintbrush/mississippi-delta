import {balance,garages,repairCost} from './accounts.js'

export function banking(shift,open,back){
  const b=shift.bags
  function page(name){
    const choices=[]
    const offer=(label,key,value)=>choices.push([label,()=>{
      if(shift.transact(key,value))page(name)
      else open('Transaction declined','Check available funds, outstanding debt and review status.',[['Back',()=>page(name)]])
    }])
    const lines=[balance(b)]
    if(name==='Payroll'){
      lines.push('Report pay $25 · Salary $'+(b.upgrade?95:75)+' every third report · '+(3-b.files%3)+' until payday. $15 expenses apply even under review.',
        'Salary received $'+b.salary+' · Expenses $'+b.expenses+' · Debt $'+b.debt)
      if(b.debt)offer('Pay debt from available cash','repay')
      else{
        offer('Borrow $100 · owe $120','loan')
        if(!b.upgrade)offer('Certification · $125 · +$20 salary','upgrade')
      }
    }else if(name==='Contacts'){
      lines.push('Law suspicion '+b.suspicion+' · Street suspicion '+b.street+' · Crew trust '+b.trust,
        'Recorded bribes '+b.bribes+' · Vehicle thefts '+b.thefts+' · Investigations '+b.reviews,
        'A contact offers cash after a report. Trust 25 improves sale and delivery payouts. Street suspicion 65 brings extra pressure on Swamp Run.')
      if(b.suspicion>=60){
        lines.push('Internal Affairs has suspended pay and sales. Clean bookings reduce suspicion. Accept discipline to reset trust and reduce law suspicion to 30.')
        if(b.evidence>=4)offer('Submit 4 evidence for review · law 45 · −10 trust','audit')
        offer('Accept discipline · $65 debt','review')
      }else if(b.files>b.offers){
        offer('Take payment · +$65 · +32 law','bribe')
        offer('Report offer · −6 law · +6 street','refuse')
      }
      if(b.street)offer('Pay contact · $35 · −25 street · +12 law','payoff')
    }else if(name==='Willow Cottage'||name==='Porch on Main'){
      const east=name==='Porch on Main',site=east?'porch':'cottage'
      const stored=east?b.eastCash:b.reserveCash,packets=east?b.eastStash:b.stash
      lines.push('Stored $'+stored+' · Product '+packets+'/5')
      if(b.cash>=50)offer('Leave $50','deposit',site)
      if(stored)offer('Retrieve $50','withdraw',site)
      if(b.product&&packets<5)offer('Store one packet','hide',site)
      if(packets)offer('Collect one packet','collect',site)
    }else{
      lines.push('District roads · '+garages[b.ride]+' · Engine '+(100-b['engine'+b.ride])+'% · Tires '+(100-b['tires'+b.ride])+'%')
      if(repairCost(b))offer('Repair · $'+repairCost(b),'repair')
      garages.forEach((label,i)=>{
        if(i===b.ride)return
        if(b.fleet&(1<<i))offer('Drive '+label,'select',i)
        else offer('Buy '+label+' · $'+i*60,'buy',i)
      })
    }
    choices.push(['Back to duty bags',back])
    open(name,lines.join('\n'),choices)
  }
  return page
}
