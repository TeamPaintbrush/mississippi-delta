import {gamepad} from './town/gamepad.js'
import portrait from './partners.png?inline'
import {ambience} from './weather.js'
import css from './menu.css?inline'
import art from './delta.png?inline'
import rye from '@fontsource/rye/files/rye-latin-400-normal.woff2?inline'
import oswald from '@fontsource/oswald/files/oswald-latin-500-normal.woff2?inline'

const style=document.createElement('style')
style.textContent=css
document.head.append(style)
for(const [name,url] of [['DeltaTitle',rye],['DeltaSans',oswald]]){
  const face=new FontFace(name,'url('+url+')')
  document.fonts.add(face)
  face.load()
}
const el=id=>document.getElementById(id)
const home=el('home'), panel=el('panel'), viewer=el('viewer')
const names=['Golden Hour','After Dark','The Crossing']
const pictures=[...el('views').children]
for(const picture of pictures) picture.style.backgroundImage='url('+art+')'
let index=0, timer
let auto=!matchMedia('(prefers-reduced-motion: reduce)').matches
const marks=names.map((name,i)=>{
  const button=document.createElement('button')
  button.setAttribute('aria-label',name)
  button.onclick=()=>slide(i)
  el('marks').append(button)
  return button
})
function schedule(){
  clearTimeout(timer)
  if(auto&&!home.hidden&&!panel.open&&!document.hidden)
    timer=setTimeout(()=>slide(index+1),1000*Number(el('interval').value))
  el('cycle').textContent=auto?'Ⅱ':'▶'
  el('cycle').setAttribute('aria-label',auto?'Pause slideshow':'Play slideshow')
}
function slide(i){
  index=(i+names.length)%names.length
  pictures.forEach((picture,n)=>{
    picture.classList.toggle('current',index===n)
    marks[n].setAttribute('aria-pressed',String(n===index))
  })
  el('place').textContent=names[index]
  ambience(index)
  schedule()
}
el('prev').onclick=()=>slide(index-1)
el('next').onclick=()=>slide(index+1)
el('cycle').onclick=()=>{auto=!auto;schedule()}
document.addEventListener('visibilitychange',schedule)
slide(0)
function settings(){
  const level=el('brightness').value
  el('views').style.filter='brightness('+level+'%)'
  el('percent').value=level+'%'
  el('seconds').value=el('interval').value+' s'
  schedule()
}
el('brightness').oninput=el('interval').oninput=settings
settings()
const picker=el('picker')
const loading=el('loading')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const roles=['investigator','deputy']
const cards=[...picker.querySelectorAll('#cast a')]
for(const card of [...cards,el('profile')]){
  card.style.backgroundImage='linear-gradient(transparent 45%,#070707f5),url('+portrait+')'
}
el('landscape').style.backgroundImage='url('+art+')'
picker.style.backgroundImage='radial-gradient(#16130ec9,#080808fa),url('+portrait+')'
loading.style.backgroundImage='linear-gradient(transparent 56%,#080806e8),url('+portrait+')'
// Vite removes this branch entirely from the player bundle.
if(import.meta.env.DEV || import.meta.env.MODE==='developer'){
  const tools=document.createElement('button')
  tools.id='developerTools'
  tools.innerHTML='<svg viewBox="0 0 24 24"><path d="M7 6l-6 6 6 6M17 6l6 6-6 6M14 3l-4 18"/></svg>Developer Tools'
  tools.onclick=()=>location.href=document.documentElement.hasAttribute('data-offline')?'Cast.html?menu':'./developer/'
  el('characters').after(tools)
}
el('characters').onclick=()=>location.hash='characters'
function visitTown(mission=false){
  const params=new URLSearchParams({menu:'1',actor:viewer.dataset.actor||'deputy'})
  // File URLs can have separate browser storage. Carry the selected outfit explicitly.
  try{
    if(mission==='combat'){
      if(!viewer.dataset.actor&&localStorage.getItem('delta.combat.last')==='investigator')params.set('actor','investigator')
      localStorage.setItem('delta.combat.last',params.get('actor'))
    }
    const kit=JSON.parse(localStorage.getItem('delta.kit.'+params.get('actor')))
    if(kit)for(const key of ['armor','utility','lamp','sidearm'])params.set(key,kit[key])
  }catch{}
  if(mission)params.set('mission',mission===true?'delivery':mission)
  location.href=(document.documentElement.hasAttribute('data-offline')?'Town.html':'town.html')+'?'+params
}
el('combat').onclick=()=>visitTown('combat')
el('play').onclick=()=>visitTown(true)
el('townPreview').onclick=()=>visitTown()

export function startRoutes(openCharacter){
  let revision=0
  async function route(){
    const current=++revision
    const page=location.hash.slice(1)
    const actor=roles.indexOf(page)
    const previous=viewer.dataset.actor
    const choosing=page==='characters'
    const transition=actor>=0||choosing&&!home.hidden
    const duration=reduced.matches?0:360
    loading.getAnimations().forEach(a=>a.cancel())
    loading.hidden=!transition
    if(transition){
      loading.querySelector('span').textContent=choosing?'Loading characters':'Loading '+page
      await loading.animate([{opacity:0},{opacity:1}],{duration}).finished.catch(()=>{})
      if(current!==revision)return
    }
    home.hidden=choosing||actor>=0
    picker.hidden=!choosing
    viewer.hidden=actor<0
    ambience(index)
    schedule()
    if(actor>=0){
      viewer.dataset.actor=page
      el('role').textContent=cards.find(card=>card.hash===location.hash).textContent
      openCharacter(actor)
      el('return').focus()
    }else if(choosing){
      const card=cards.find(item=>item.hash==='#'+previous)||cards[0]
      card.focus()
    }else if(previous||current>1)el('characters').focus()
    document.title=(actor>=0?el('role').textContent:choosing?'Characters':'Main menu')+' · Mississippi Delta'
    if(transition){
      await new Promise(resolve=>setTimeout(resolve,reduced.matches?0:choosing?900:300))
      if(current!==revision)return
      await loading.animate([{opacity:1},{opacity:0}],{duration}).finished.catch(()=>{})
      if(current===revision)loading.hidden=true
    }
  }
  window.addEventListener('hashchange',route)
  route()
}
function openPanel(title,description=''){
  el('heading').textContent=title
  el('options').hidden=!!description
  el('notes').textContent=description
  panel.showModal()
  schedule()
}
el('settings').onclick=()=>openPanel('Settings')
el('credits').onclick=()=>openPanel('Credits','Mississippi Delta by Team Paintbrush. Created with Blender and Three.js. Menu artwork generated with OpenAI. Typefaces by the Rye and Oswald projects.')
el('quit').onclick=()=>openPanel('Quit','Close this browser tab to exit Mississippi Delta. Press Back to stay.')
el('back').onclick=()=>panel.close()
panel.onclose=schedule
document.addEventListener('keydown',event=>{
  if(panel.open||!loading.hidden)return
  if(!viewer.hidden&&!el('kit').hidden&&event.key==='Escape'){
    el('kitClose').click()
    return
  }
  if(home.hidden){
    if(event.key==='Escape')location.hash=viewer.hidden?'home':'characters'
    if(!picker.hidden&&['ArrowRight','ArrowLeft'].includes(event.key)){
      cards[document.activeElement===cards[0]?1:0].focus()
    }
    return
  }
  const buttons=[...el('choices').querySelectorAll('button:enabled')]
  const current=Math.max(0,buttons.indexOf(document.activeElement))
  if(event.key==='ArrowLeft'||event.key==='ArrowRight')slide(index+(event.key==='ArrowRight'?1:-1))
  else if(event.key==='ArrowDown'||event.key==='ArrowUp'){
    event.preventDefault()
    buttons[(current+(event.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length].focus()
  }else if(event.key==='Enter'&&document.activeElement===document.body)el('characters').click()
})
gamepad()
