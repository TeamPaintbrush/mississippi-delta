// Controller support. Buttons press the same key codes the keyboard does, so game
// code reads one input shape. Keep docs/mechanics/controls.html in step with these maps.
// Button numbers follow the browser "standard" gamepad layout.
export const A=0,B=1,X=2,Y=3,LB=4,RB=5,LT=6,RT=7,BACK=8,START=9,L3=10,R3=11,UP=12,DOWN=13,LEFT=14,RIGHT=15

export const maps={
  town:{[A]:'KeyE',[B]:'KeyF',[X]:'KeyT',[Y]:'KeyV',[LB]:'KeyL',[RB]:'KeyR',[LT]:'ShiftLeft',[L3]:'ShiftLeft',
    [BACK]:'KeyI',[R3]:'KeyB',[START]:'Escape',[UP]:'KeyW',[DOWN]:'KeyS',[LEFT]:'KeyA',[RIGHT]:'KeyD'},
  drive:{[A]:'KeyE',[B]:'Space',[X]:'KeyF',[Y]:'KeyR',[LB]:'KeyL',[RB]:'KeyP',[LT]:'KeyS',[RT]:'KeyW',
    [R3]:'KeyB',[START]:'Escape',[UP]:'KeyW',[DOWN]:'KeyS',[LEFT]:'KeyA',[RIGHT]:'KeyD'},
  run:{[A]:'KeyE',[B]:'KeyB',[X]:'KeyT',[Y]:'KeyV',[LB]:'KeyF',[RB]:'KeyG',[LT]:'KeyS',[RT]:'KeyW',[L3]:'ShiftLeft',
    [R3]:'KeyR',[BACK]:'KeyJ',[START]:'Escape',[UP]:'KeyW',[DOWN]:'KeyS',[LEFT]:'KeyA',[RIGHT]:'KeyD'},
  combat:{[A]:'KeyE',[B]:'KeyC',[X]:'KeyR',[Y]:'KeyQ',[LB]:'KeyX',[RB]:'KeyB',[LT]:'ShiftLeft',[RT]:'PadFire',
    [BACK]:'Enter',[START]:'Escape',[L3]:'KeyF',[R3]:'KeyH',[UP]:'KeyZ',[DOWN]:'KeyG',[LEFT]:'KeyM',[RIGHT]:'KeyT'}
}

const DEAD=.35
const axis=v=>Math.abs(v||0)>DEAD?v:0

function read(){
  const pad=[...(navigator.getGamepads?.()||[])].find(p=>p?.connected&&p.mapping==='standard')
  if(!pad)return null
  const down=new Set()
  pad.buttons.forEach((b,i)=>{if(b.pressed||b.value>.5)down.add(i)})
  const [lx,ly,rx,ry]=[0,1,2,3].map(i=>axis(pad.axes[i]))
  return {down,lx,ly,rx,ry}
}

function visible(el){
  return !!el&&!el.hidden&&el.getClientRects().length>0
}

// The open screen that should take controller focus, or null during play.
function openScreen(){
  const dialog=[...document.querySelectorAll('dialog[open]')].pop()
  if(dialog)return dialog
  for(const id of ['introFight','welcome']){
    const screen=document.getElementById(id)
    if(visible(screen))return screen
  }
  return null
}

function focusables(screen){
  return [...screen.querySelectorAll('button,a[href],input,select,summary')]
    .filter(el=>!el.disabled&&el.type!=='file'&&visible(el))
}

function move(screen,step){
  const list=focusables(screen)
  if(!list.length)return
  const at=list.indexOf(document.activeElement)
  const next=at<0?0:(at+step+list.length)%list.length
  list[next].focus({focusVisible:true})
}

function adjust(screen,step){
  const el=document.activeElement
  if(el?.type==='range'){
    step>0?el.stepUp(5):el.stepDown(5)
    el.dispatchEvent(new Event('input',{bubbles:true}))
  }else if(el?.tagName==='SELECT'){
    el.selectedIndex=Math.max(0,Math.min(el.options.length-1,el.selectedIndex+step))
    el.dispatchEvent(new Event('change',{bubbles:true}))
  }else move(screen,step)
}

function back(screen){
  if(screen.tagName==='DIALOG'){
    // Screens with their own cancel handler resume through it.
    if(screen.dispatchEvent(new Event('cancel',{cancelable:true})))screen.close()
  }else if(screen.id==='introFight'){
    const begin=document.getElementById('begin')
    if(begin.textContent==='Resume')begin.click()
  }else document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',code:'Escape',bubbles:true}))
}

function menuPress(screen,button){
  if(button===UP)move(screen,-1)
  else if(button===DOWN)move(screen,1)
  else if(button===LEFT)adjust(screen,-1)
  else if(button===RIGHT)adjust(screen,1)
  else if(button===A){
    if(focusables(screen).includes(document.activeElement))document.activeElement.click()
    else move(screen,1)
  }else if(button===B)back(screen)
  else if(button===START){
    const main=['resume','begin','enter'].map(id=>document.getElementById(id))
      .find(el=>el&&!el.disabled&&screen.contains(el)&&visible(el))
    main?main.click():back(screen)
  }
}

// keys is a KeyboardInput. Without it the controller only drives menus.
export function gamepad(keys,mode){
  const base=maps[mode]||{}
  const vehicle={...base,[B]:'Space',[LT]:'KeyS',[RT]:'KeyW'}
  const added=new Set()
  let before=new Set()
  // Buttons used in a menu stay ignored until released, so A does not also act in play.
  const latched=new Set()
  function release(){
    for(const code of added)keys.keys.delete(code)
    added.clear()
  }
  function poll(){
    requestAnimationFrame(poll)
    // The Moss Motor fight runs in a frame and reads the controller itself.
    const pad=document.hidden||document.getElementById('garage')?null:read()
    if(keys){keys.stick=keys.zoom=null;keys.steering=0}
    if(!pad){release();before=new Set();latched.clear();return}
    const {down,lx,ly,rx,ry}=pad
    // In fights the physical D-pad issues commands. Only menus may
    // translate combat stick motion into D-pad presses.
    const screen=keys?openScreen():openScreen()||document.body
    const walking=mode==='combat'&&!screen
    const directions=walking?new Set():down
    const driving=!screen&&(mode==='drive'||(mode==='town'&&keys.inVehicle))
    if(driving){
      keys.steering=Math.sign(lx)*Math.max(0,(Math.abs(lx)-DEAD)/(1-DEAD))
    }else{
      if(lx<-.5)directions.add(LEFT)
      if(lx>.5)directions.add(RIGHT)
    }
    if(ly<-.5)directions.add(UP)
    if(ly>.5)directions.add(DOWN)
    const pressed=[...down].filter(i=>!before.has(i))
    before=down
    for(const i of latched)if(!down.has(i))latched.delete(i)
    if(screen){
      if(keys)release()
      for(const i of down)latched.add(i)
      for(const i of pressed)menuPress(screen,i)
      return
    }
    if(keys.disabled){release();return}
    const next=new Set()
    if(walking)for(const i of directions)next.add(maps.town[i])
    const map=mode==="town"&&keys.inVehicle?vehicle:base
    for(const i of down)if(map[i]&&!latched.has(i))next.add(map[i])
    for(const code of added)if(!next.has(code))keys.keys.delete(code)
    for(const code of next){
      if(!added.has(code))keys.once.add(code)
      keys.keys.add(code)
    }
    added.clear()
    for(const code of next)added.add(code)
    if(rx||ry){
      keys.stick={x:rx,y:ry}
      keys.zoom=ry
    }
  }
  requestAnimationFrame(poll)
}
