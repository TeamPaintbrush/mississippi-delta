import {evidenceCount,threshold} from './pressure.js'

export function caseFile(ui){
  const $=id=>document.getElementById(id)
  $('stores').insertAdjacentHTML('beforeend',`
    <div class="heat"><span>Law</span><progress id="law" max="100"></progress><b id="lawValue"></b>
    <span>Street</span><progress id="street" max="100"></progress><b id="streetValue"></b></div>
    <div id="fileHint"></div>`)
  ui.insertAdjacentHTML('beforeend',`
    <div id="runAlert" role="status" hidden></div>
    <section id="dossier" hidden>
      <div class="eyebrow">SWAMP RUN &nbsp; / &nbsp; DEPUTY &nbsp; / &nbsp; PAUSED</div>
      <h2>Case file</h2>
      <h3>Current suspicion</h3>
      <div id="readings"></div>
      <p>Suspicion fades during play. At ${threshold}, patrol checks your plates or a crew takes your load on its road. Street shows the higher crew score.</p>
      <h3 id="evidenceTitle"></h3>
      <div id="evidenceRows"></div>
      <p>Filed items stay on record. Press F at the station locker to recover one landing photo.</p>
      <div class="eyebrow">J OR ESC &nbsp; / &nbsp; RETURN TO RUN</div>
    </section>`)
  function rows(id,items){
    $(id).replaceChildren(...items.map(([name,value])=>{
      const row=document.createElement('div'),number=document.createElement('b')
      row.textContent=name
      number.textContent=value
      row.append(number)
      return row
    }))
  }
  return {
    toggle(p){
      const file=$('dossier')
      file.hidden=!file.hidden
      if(file.hidden)return false
      rows('readings',[['Law · County patrol',Math.floor(p.law)],['Street · Levee Kings',Math.floor(p.kings)],['Street · Gator Boys',Math.floor(p.gators)]])
      $('evidenceTitle').textContent='Evidence on file · '+evidenceCount(p)
      rows('evidenceRows',[['Witness statements · Mechanic',p.reports],['Seizure reports · Patrol',p.seizures],['Landing photos · Gator Boys',p.photos]])
      return true
    },
    update(p,warning){
      for(const [id,value] of [['law',p.law],['street',Math.max(p.kings,p.gators)]]){
        $(id).value=value
        $(id).classList.toggle('high',value>=threshold)
        $(id+'Value').textContent=Math.floor(value)
      }
      $('fileHint').textContent='J · Case file  /  '+evidenceCount(p)+' on file'
      $('runAlert').hidden=!warning
      $('runAlert').textContent=warning
    }
  }
}
