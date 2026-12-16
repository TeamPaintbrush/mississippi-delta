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
function screen(showMenu){
  home.hidden=!showMenu
  ambience(index)
  viewer.hidden=showMenu
  el(showMenu?'characters':'return').focus()
  window.dispatchEvent(new Event('resize'))
  schedule()
}
for(const button of document.querySelectorAll('#cast button')){
  button.style.backgroundImage='linear-gradient(transparent 45%,#070707f5),url('+portrait+')'
}
const loading=el('loading')
loading.style.backgroundImage='linear-gradient(transparent 56%,#080806e8),url('+portrait+')'
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
async function enter(){
  if(!loading.hidden)return
  loading.hidden=false
  home.inert=true
  const ready=new Promise(resolve=>window.addEventListener('characterframe',resolve,{once:true}))
  const fade=(from,to)=>loading.animate([{opacity:from},{opacity:to}],{duration:reduced.matches?0:480,fill:'forwards'}).finished
  await fade(0,1)
  screen(false)
  await Promise.all([ready,wait(reduced.matches?0:1700)])
  await fade(1,0)
  loading.hidden=true
  loading.getAnimations().forEach(a=>a.cancel())
  home.inert=false
}
el('characters').onclick=enter
el('return').onclick=()=>screen(true)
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
  if(home.hidden){
    if(event.key==='Escape')screen(true)
    return
  }
  const buttons=[...el('choices').querySelectorAll('button:enabled')]
  const current=Math.max(0,buttons.indexOf(document.activeElement))
  if(event.key==='ArrowLeft'||event.key==='ArrowRight')slide(index+(event.key==='ArrowRight'?1:-1))
  else if(event.key==='ArrowDown'||event.key==='ArrowUp'){
    event.preventDefault()
    buttons[(current+(event.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length].focus()
  }else if(event.key==='Enter'&&document.activeElement===document.body)enter()
})
