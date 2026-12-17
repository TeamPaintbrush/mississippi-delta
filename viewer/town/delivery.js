// Each step references a place in the street or office, in map order.
export const delivery=[
  {place:0,goal:'Take the call outside the sheriff’s office',action:'Accept the call',
    line:'Dispatch • 6:12 PM — “Eli Brooks missed the Friday delivery. His sister says he never misses supper. Start at Delta General. And keep this on the radio, please.”'},
  {place:1,goal:'Check the ledger at Delta General Store',action:'Copy the receipt number',
    line:'The grocer pushes a carbon slip across the counter. “County paid for twenty crates of flood supplies. I got six. Eli went to the diner to call his sister.” The receipt is signed by your supervisor.'},
  {place:2,goal:'Ask the server at Magnolia Diner',action:'Follow Eli’s message',
    line:'“He left me this before the storm.” A voice plays over the clatter of dishes. “Truck broke down at Moss Motor. I’m staying here until someone outside the office hears what happened.”'},
  {place:3,goal:'Find Eli at Moss Motor Co.',action:'Help Eli leave safely · Start encounter',
    line:'Eli hands you a sealed envelope containing the original invoices and a photograph. A car circles the garage again. Three men step out. “Give us the envelope.” Eli ducks behind the steel partition. The mechanic can drive him home once the street is clear.'},
  {place:0,goal:'Return to the sheriff’s office',action:'Enter with the envelope',
    line:'Your supervisor is waiting by the entrance. “That envelope belongs to me. Put it on my desk and we’ll forget about the paperwork.” The clerk at reception is still on duty.',enter:true},
  {place:5,inside:true,goal:'Decide what to do at Reception',
    line:'The clerk opens the incident book. Your supervisor holds out a hand. Eli is safe. What happens to the invoices is up to you.'}
]
export const outcomes=[
  ['Log the envelope with the clerk','The clerk signs the receipt and calls the county auditor. By morning your name is on the report. The supervisor stops returning your calls.'],
  ['Give it to your supervisor','The envelope disappears into a desk drawer. Your supervisor promises you the next open promotion. The official report mentions only a broken truck.'],
  ['Keep it for yourself','You leave with the originals. Eli calls twice that night. You have leverage, but no one else has a record of the missing supplies.']
]
export function assignment(enabled){
  let step=0,result=null
  return {
    get step(){return step},
    get current(){return enabled&&!result?delivery[step]:null},
    get result(){return result},
    advance(inside,index,choice){
      const beat=this.current
      if(!beat||!!beat.inside!==inside||beat.place!==index)return false
      if(!beat.action){
        if(!Number.isInteger(choice)||!outcomes[choice])return false
        result=outcomes[choice]
      }
      step++
      return true
    }
  }
}
