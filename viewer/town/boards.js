import locations from '../../art/chapter-one-locations.png?inline'
import {delivery} from './delivery.js'
import {porchStory} from './evening.js'

// Read the live cases on pause. Only completed conversations enter the journal.
export function investigation(panel,story,job,porch,dispatch,actor){
  let lastDelivery
  try{lastDelivery=localStorage.getItem('delta.lastDelivery.'+actor)}catch{}
  const pages=['station','notebook','field']
  const sheet=panel.querySelector('#caseSheet')
  const tabs=panel.querySelectorAll('nav button')
  const crops=[[1.5,14],[50.4,14],[98.6,14],[1.5,53],[50.4,53],[98.6,53],[1.5,92]]
  function add(parent,tag,text){
    const element=document.createElement(tag)
    element.textContent=text
    parent.append(element)
    return element
  }
  function card(photo,title,status,lines,action,fn){
    const paper=add(sheet,'article','')
    const [x,y]=crops[photo]
    const image=add(paper,'div','')
    image.style.backgroundImage='url("'+locations+'")'
    image.style.backgroundPosition=x+'% '+y+'%'
    add(paper,'small',status)
    add(paper,'h3',title)
    for(const line of lines)if(line)add(paper,'p',line)
    if(action)add(paper,'button',action).onclick=fn
  }
  function render(view){
    sheet.replaceChildren()
    sheet.dataset.view=view
    sheet.scrollTop=0
    tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',pages[i]===view))
    const radio=dispatch(),call=radio.call
    const active=story?job:porch
    const title=story?'The Last Delivery':'The Porch Light'
    const lead=story?job.current?.goal:['Visit the Porch on Main','Check Willow Cottage','Return to the neighbor'][porch.step]
    const photo=story?[0,1,2,3,0,0][job.step]??0:porch.step===1?5:4
    const showNotes=()=>render('notebook')
    const openRadio=()=>{panel.close();radio.radio()}
    if(view==='station'){
      if(!active.result)card(story?0:4,title,active.step?'Taken':'Available',
        [active.step?'See the latest lead in your notes.':lead+' · E'],
        active.step?'Read notes':'Resume patrol',active.step?showNotes:()=>panel.querySelector('#resume').click())
      if(!story)card(6,'Picture House Alarm',call.stage?'Taken':'Dispatch',['East end of Main Street'],'Field command',()=>render('field'))
      if(!sheet.children.length)card(0,'Shift complete','Filed',['No outstanding assignments.'],'Review case',showNotes)
    }else if(view==='notebook'){
      if(active.step){
        const entries=(story?delivery:porchStory).slice(0,active.step).map(beat=>beat.line)
        const ending=story?job.result?.join(' — '):porch.result
        card(photo,title,ending?'Closed':'Current lead · '+lead,[...entries,ending])
      }
      if(!story&&call.stage)card(6,'Picture House Alarm',call.goal,
        [call.stage>=2&&'Door camera still collected.',call.stage>=3&&'Statement recorded.',call.result])
      if(lastDelivery&&lastDelivery!==job.result?.[0])
        card(0,'The Last Delivery','Previous decision',[lastDelivery])
      for(const report of radio.reports.reverse())card(6,'Picture House Alarm','Filed',[report])
      if(!sheet.children.length)add(sheet,'p','No entries yet. Take an assignment to start your notes.')
    }else if(story){
      card(photo,title,job.result?'Closed':'Story assignment',[lead||job.result[0],'Patrol calls are available in Explore Town.'])
    }else{
      card(6,'Picture House Alarm',['Available','Responding','On scene','On scene','Identity confirmed','Report pending'][call.stage],
        ['East end of Main Street',call.goal||'Silent alarm at the theater door.',call.result],
        call.stage===5?'Review report':'Open radio',openRadio)
    }
  }
  tabs.forEach((tab,i)=>tab.onclick=()=>render(pages[i]))
  return ()=>render('station')
}
