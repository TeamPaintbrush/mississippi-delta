const voices=[
  'I fixed that bike three summers ago. Still starts on the first try.',
  'Somebody keeps leaving the back gate open after closing.',
  'The high-water marks on the trees are older than this road.',
  'I was waiting for a ride. It never came.',
  'Eli takes the last booth. Says the window keeps him company.',
  'Heard that truck coming three blocks away. The fan belt sings.',
  'Most folks who buy bait from me stay and tell me where they’re going.',
  'Nothing biting since the river turned brown. I saved you a seat.',
  'A quiet shift around here means the phones are down.',
  'If you need an old receipt, try Records at the far end of the hall.',
  'We’re keeping the motor pool ready until the water drops.',
  'If you see the driver, ask if he needs someone to check him over.',
  'I still keep a paper ledger. Power goes out here every August.',
  'I’ve got one plate of catfish left. It’s yours if you want it.',
  'I lost my whole crop of zinnias the last time the ditch overflowed.',
  'It takes two trips to do the river route now. They closed the short bridge.',
  'I keep a spare battery for the radio. The weather changes that fast.',
  'We unloaded at sunrise. Nobody signed for the second pallet.',
  'I can mend a net. That old pier is another matter.',
  'The gate was chained up when I left. Talk to the night crew.',
  'The school bus has to turn around at the old cotton gin now.',
  'I’ve been watching this corner for thirty years. People still surprise me.',
  'I could use three days of sunshine and a borrowed tractor.',
  'The church kitchen will be open all evening if anyone needs a meal.',
  'You’d be surprised how many people still pay for a room in cash.',
  'We’re collecting dry towels at the clinic until nine.',
  'Two calls since supper. Both cars got stuck in the same rut.',
  'Pump three is down again. The owner says tomorrow, same as yesterday.',
  'I’m following the flood relief story. The numbers don’t add up.',
  'I missed the last bus. Is there somewhere nearby I can get coffee?',
  'I watch the lot while I wait for the bus.',
  'I’m leaving, all right?',
  'Unit 32. I’ll take the witness statement.',
  'The regulars leave a booth open for Eli after dark.',
  'Last truck in gets the last plate of cornbread.',
  'I keep the night receipts in a separate box.',
  'The day clerk left me the intake sheets.',
  'Check the lot before you head out on patrol.',
  'We moved the aid kits inside after the storm.'
]

export function closestSpeaker(player,people){
  let best=null,distance=2.55
  for(const person of people){
    const d=Math.hypot(person.x-player.x,person.z-player.z)
    if(d<distance){best=person;distance=d}
  }
  return best
}
export function conversation(id,night,wet,step){
  const reply=voices[id]
  const weather=wet>.68?'Hear that rain? The drains on Main can’t take much more.':
    night>.75?'After dark the only lights past the bend belong to the freight train.':
    'Best time to see the river is just before the sun goes down.'
  const caseNotes=[
    'Dispatch has been trying to get through. Try the sheriff’s office.',
    'The grocer keeps the delivery slips under the till.',
    'I saw Eli’s truck by the diner. Ask the server about him.',
    'The truck went east to Moss Motor. I recognized that broken taillight.',
    'Someone from the county office was asking after you.',
    'The clerk at reception can enter it in the book.',
    'I heard Eli made it home. His sister finally got some sleep.'
  ]
  return {reply,weather,lead:caseNotes[step]}
}
