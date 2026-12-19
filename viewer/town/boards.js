import {chapter,approaches} from './chapter.js'
import {activities,activityNotes,points,sceneNote} from './activities.js'
import locations from '../../art/chapter-one-locations.png?inline'
import {delivery} from './delivery.js'
import {porchStory} from './evening.js'

// Read the live cases on pause. Only completed conversations enter the journal.
export function investigation(panel,cases,dispatch,actor,resume,places,position,life){
  let lastDelivery
  try{lastDelivery=localStorage.getItem('delta.lastDelivery.'+actor)}catch{}
  const pages=['station','notebook','field']
  const sheet=panel.querySelector('#caseSheet')
  const tabs=panel.querySelectorAll('nav button')
  const crops=[[1.5,14],[50.4,14],[98.6,14],[1.5,53],[50.4,53],[98.6,53],[1.5,92],[50.4,92],[98.6,92]]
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
  function evidence(paper,steps){
    if(!steps.length)return
    const details=add(paper,'details','')
    add(details,'summary','Evidence trail · '+steps.length)
    const thread=add(details,'section','')
    const note=add(details,'p','Select a lead to review the connection.')
    for(const [title,detail] of steps){
      const pin=add(thread,'button',title)
      pin.onclick=()=>{
        for(const other of thread.children)other.setAttribute('aria-pressed',String(pin===other))
        note.textContent=detail
      }
    }
  }
  function map(leads,follow){
    const chart=document.createElement('section')
    chart.id='streetMap'
    sheet.prepend(chart)
    add(chart,'small','MAIN STREET  /  FIELD MAP')
    const grid=add(chart,'section','')
    add(grid,'strong','W     —     MAIN STREET     —     E')
    function locate(node,point){
      node.style.left=Math.max(4,Math.min(96,(point.x+45)/90*100))+'%'
      node.style.top=Math.max(8,Math.min(92,(point.z+16)/39*100))+'%'
    }
    const officer=add(grid,'i','')
    officer.title='Officer position'
    locate(officer,position())
    const groups=new Map()
    for(const [id,label,point,fn] of leads){
      if(!point)continue
      const key=point.x+','+point.z
      if(!groups.has(key))groups.set(key,[])
      groups.get(key).push({id,label,point,fn})
    }
    const actions=add(chart,'section','')
    let index=0
    for(const group of groups.values()){
      const pin=add(grid,'button',String(++index))
      locate(pin,group[0].point)
      pin.title=group.map(item=>item.label).join(' / ')
      pin.setAttribute('aria-label',pin.title)
      pin.setAttribute('aria-pressed',String(group.some(item=>item.id===cases.tracked)))
      const show=()=>{
        actions.replaceChildren()
        for(const {id,label,fn} of group)add(actions,'button',label).onclick=fn||(()=>follow(id))
      }
      pin.onclick=show
      if(!actions.children.length||pin.getAttribute('aria-pressed')==='true')show()
    }
    add(chart,'small','◆ Officer   ·   Select a numbered location to choose a lead')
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
    const locations=places()
    const leads=[]
    const file=chapter(cases)
    if(file.ending&&view==='notebook'){
      const summary=add(sheet,'section','')
      summary.className='chapterSummary'
      add(summary,'small',file.complete?'All chapter assignments resolved':'Chapter One · Main story complete')
      add(summary,'h3','The Last Delivery')
      add(summary,'p',file.progress)
      for(const line of file.lines)add(summary,'p',line)
    }
    const records=[
      {id:'delivery',title:'The Last Delivery',state:job,beats:delivery,photo:[0,1,2,3,0,0,0][job.step],ending:job.result?.join(' — ')},
      {id:'porch',title:'The Porch Light',state:porch,beats:porchStory,photo:[4,5,1,4,0,4][porch.step],ending:porch.result}
    ]
    for(const {id,title,state,beats,photo,ending} of records){
      const lead=id==='delivery'&&cases.pursuing?cases.chaseGoal:state.current?.goal
      const status=ending?'Closed':tracked===id?'Tracking':state.step?'In progress':'Available'
      const progress=id==='delivery'?Math.min(state.step,4)+(ending?1:0):state.step
      const label=status+' · '+progress+' / 5'
      if(!ending)leads.push([id,title+' · '+lead,id==='delivery'&&cases.pursuing?locations.garage:id==='delivery'?[locations.station,locations.general,locations.diner,locations.garage,locations.station,locations.station][job.step]:[locations.porch,locations.cottage,locations.general,locations.porch,locations.station][porch.step]])
      if(view==='station'&&!ending){
        card(photo,title,label,[lead],tracked===id?'Resume patrol':'Track lead',()=>follow(id))
      }else if(view==='notebook'&&state.step){
        const entries=beats.slice(0,state.step).map((beat,i)=>id==='porch'?
          beat.line+' — '+(cases.choices[i]?beat.alternate:beat.action):beat.line)
        if(id==='delivery'&&cases.statement)entries.push('Grocer’s signed statement attached to C01.')
        if(id==='delivery'&&cases.rescue)entries.splice(4,0,'Eli left safely with the mechanic. Moss Motor · '+approaches[cases.entrance]+' · '+cases.rescue.join(' / ')+sceneNote(cases.details))
        if(id==='delivery'&&cases.chaseNote)entries.push(cases.chaseNote)
        card(photo,title,label,[lead,...entries,ending],ending?'Replay case':'Track lead',()=>{
          if(!ending)return follow(id)
          sheet.replaceChildren()
          card(photo,title,'Replay this case?',['Replace this completed entry and its notes. Other cases stay intact.'],
            'Start again',()=>{if(cases.replay(id))resume()})
          add(sheet.lastChild,'button','Cancel').onclick=()=>render('notebook')
        })
        const chain=id==='delivery'?[['Receipt','20 paid, 6 received. The signature links the store to the office.'],['Message','The diner recording places Eli at Moss Motor.'],['Envelope','Original invoices and a photograph back up the receipt.']]:
          [['Label','Batch 17B is marked occupied at an empty house.'],['Register','Two entries match the photographed batch.'],['Collection','The neighbor and relief desk confirmed collection.']]
        const clues=chain.slice(0,Math.max(0,state.step-1))
        if(id==='delivery'&&cases.rescue&&!cases.pursuing){
          if(cases.chase&&!cases.chase.lost)clues.push(['Manifest','Warehouse 41 lists fourteen county crates. That accounts for the gap on the store receipt.'])
          else if(cases.rescue[2]==='Escaped')clues.push(['Job slip','The dropped slip lists Moss 41 on a diner run. Ask the mechanic about the missing wrecker.'])
        }
        if(id==='delivery'&&file.ending)clues.push(['Disposition',file.ending.custody+' · '+file.ending.official])
        evidence(sheet.lastChild,clues)
      }
    }
    if(cases.spill&&cases.spill<3)leads.push(['spill','Crates in the road',locations.spill])
    if(cases.spill&&(view==='notebook'||view==='field'&&cases.spill<3)){
      card(1,'Crates in the road',cases.spillResult?'Closed':'Observed · Delta General',
        [cases.spillResult||(cases.spill===1?'Mark the blocked curb.':'Cones set. Arrange clearance.')],
        cases.spillResult?null:'Track obstruction',()=>follow('spill'))
    }
    const alarm=call.stage?call.title:'Picture House Alarm'
    if(view==='notebook'){
      for(const record of cases.history.reverse())card(0,record.name,'Arrest record · '+record.outcome,[record.caseTitle,record.report])
    }
    if(cases.pickups.length)card(0,'Custody pickups','Awaiting transport',cases.pickups.map(p=>p.title+' · '+p.people.map(a=>a.name).join(' / ')),'Open radio',openRadio)
    const status=['Available','Responding','On scene','On scene','Identity confirmed','Report pending'][call.stage]||call.goal
    if(view==='station'&&!cases.activeCall()){
      card(6,alarm,status,[call.goal||'East end of Main Street'],'Field command',()=>render('field'))
    }else if(view==='notebook'){
      if(call.stage)card(6,alarm,call.goal,
        [!call.detail&&call.stage>=2&&'Door camera still collected.',!call.detail&&call.stage>=3&&'Statement recorded.',call.result],
        'Track call',()=>follow('alarm'))
      if(lastDelivery&&lastDelivery!==job.result?.[0])card(0,'The Last Delivery','Previous decision',[lastDelivery])
      for(const report of cases.reports.reverse())card(6,report.split(' · ')[0],'Filed',[report])
    }else if(view==='field'&&!cases.activeCall()){
      card(6,alarm,status,['East end of Main Street',call.goal||'Silent alarm at the theater door.',call.result],
        call.stage===5?'Review report':'Open radio',openRadio)
      if(call.stage&&tracked!=='alarm')add(sheet.lastChild,'button','Track call').onclick=()=>follow('alarm')
    }
    if(!cases.activeCall())leads.push(['alarm',alarm,call.stage===5||call.stage>=8&&call.stage<=11?locations.station:call.detail?.point||locations.theater,call.stage&&call.stage!==5?null:openRadio])
    for(const [id,entry] of Object.entries(activities)){
      if(cases.delegated.includes(id)){
        if(view==='notebook')card(points[entry.steps[0][0]][1],entry.title,'Delegated',['Unit 32 accepted the call. No personal statement or evidence.'])
        continue
      }
      const record=cases.records[id]
      const offered=!record&&entry.kind==='call'&&!call.stage&&!cases.activeCall()
      if(!record&&!offered)continue
      const count=record?.length||0,step=entry.steps[count]
      const location=step?.[0]==='radio'?'station':step?.[0]||entry.steps[0][0]
      const action=offered?()=>{if(cases.discover(id))resume()}:step?.[0]==='radio'?openRadio:()=>follow(id)
      if(step)leads.push([id,entry.title+' · '+(offered?'Accept call':step[1]),locations[location],action])
      if(view==='notebook'&&offered||view!=='notebook'&&!step||view==='station'&&entry.kind==='event')continue
      const notes=record?activityNotes(id,record):[]
      const status=step?(offered?'Available':tracked===id?'Tracking':'Open')+' · '+count+' / '+entry.steps.length:'Closed'
      card(points[location][1],entry.title,status,[step?.[1],...(view==='notebook'?notes:[])],
        step&&(offered?'Accept call':step[0]==='radio'?'File by radio':'Track lead'),action)
      if(view==='notebook')evidence(sheet.lastChild,notes.map((line,i)=>[entry.steps[i][1],line]))
    }
    if(life.elapsed>=24&&view!=='station'){
      const phase=life.incident.phase
      const status={calling:'911 call',responding:'Unit 32 en route',interview:'Unit 32 on scene',departing:'Unit 32 leaving',cleared:'Unit 32 clear'}[phase]
      card(0,'West lot break-in',status,[
        'Across from the sheriff’s office · Mabel Reed',
        life.statement?life.account:'Press T by the west sedan to record a statement. Mabel returns at 05:00.'
      ])
    }
    if(view==='field')map(leads,follow)
    if(!sheet.children.length)add(sheet,'p','No entries yet. Take an assignment to start your notes.')
  }
  tabs.forEach((tab,i)=>tab.onclick=()=>render(pages[i]))
  return ()=>render('station')
}
