import locations from '../../art/chapter-one-locations.png?inline'
import {delivery} from './delivery.js'
import {porchStory} from './evening.js'

// Read the live cases on pause. Only completed conversations enter the journal.
export function investigation(panel,cases,dispatch,actor,resume){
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
    const {job,porch,tracked}=cases
    panel.querySelector('.eyebrow').textContent=(actor==='deputy'?'DEPUTY':'INVESTIGATOR')+' / SHIFT PAUSED'+(cases.warning?' · '+cases.warning:'')
    const openRadio=()=>{panel.close();radio.radio()}
    function follow(id){
      if(cases.track(id))resume()
    }
    const records=[
      {id:'delivery',title:'The Last Delivery',state:job,beats:delivery,photo:[0,1,2,3,0,0,0][job.step],ending:job.result?.join(' — ')},
      {id:'porch',title:'The Porch Light',state:porch,beats:porchStory,photo:[4,5,1,4,0,4][porch.step],ending:porch.result}
    ]
    for(const {id,title,state,beats,photo,ending} of records){
      const lead=state.current?.goal
      const status=ending?'Closed':tracked===id?'Tracking':state.step?'In progress':'Available'
      const progress=id==='delivery'?Math.min(state.step,4)+(ending?1:0):state.step
      const label=status+' · '+progress+' / 5'
      if(view==='station'&&!ending){
        card(photo,title,label,[lead],tracked===id?'Resume patrol':'Track lead',()=>follow(id))
      }else if(view==='notebook'&&state.step){
        const entries=beats.slice(0,state.step).map((beat,i)=>id==='porch'?
          beat.line+' — '+(cases.choices[i]?beat.alternate:beat.action):beat.line)
        if(id==='delivery'&&cases.rescue)entries.splice(4,0,'Eli left safely with the mechanic. Moss Motor · '+cases.rescue.join(' / '))
        card(photo,title,label,[lead,...entries,ending],ending?'Replay case':'Track lead',()=>{
          if(!ending)return follow(id)
          sheet.replaceChildren()
          card(photo,title,'Replay this case?',['Replace this completed entry and its notes. Other cases stay intact.'],
            'Start again',()=>{if(cases.replay(id))resume()})
          add(sheet.lastChild,'button','Cancel').onclick=()=>render('notebook')
        })
      }
    }
    if(cases.spill&&(view==='notebook'||view==='field'&&cases.spill<3)){
      card(1,'Crates in the road',cases.spillResult?'Closed':'Observed · Delta General',
        [cases.spillResult||(cases.spill===1?'Mark the blocked curb.':'Cones set. Arrange clearance.')],
        cases.spillResult?null:'Track obstruction',()=>follow('spill'))
    }
    const alarm='Picture House Alarm'
    const status=['Available','Responding','On scene','On scene','Identity confirmed','Report pending'][call.stage]
    if(view==='station'){
      card(6,alarm,status,[call.goal||'East end of Main Street'],'Field command',()=>render('field'))
    }else if(view==='notebook'){
      if(call.stage)card(6,alarm,call.goal,
        [call.stage>=2&&'Door camera still collected.',call.stage>=3&&'Statement recorded.',call.result],
        'Track call',()=>follow('alarm'))
      if(lastDelivery&&lastDelivery!==job.result?.[0])card(0,'The Last Delivery','Previous decision',[lastDelivery])
      for(const report of cases.reports.reverse())card(6,alarm,'Filed',[report])
      if(!sheet.children.length)add(sheet,'p','No entries yet. Take an assignment to start your notes.')
    }else{
      card(6,alarm,status,['East end of Main Street',call.goal||'Silent alarm at the theater door.',call.result],
        call.stage===5?'Review report':'Open radio',openRadio)
      if(call.stage&&tracked!=='alarm')add(sheet.lastChild,'button','Track call').onclick=()=>follow('alarm')
    }
  }
  tabs.forEach((tab,i)=>tab.onclick=()=>render(pages[i]))
  return ()=>render('station')
}
