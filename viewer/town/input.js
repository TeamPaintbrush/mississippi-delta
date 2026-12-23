// The controller presses the same key codes (gamepad.js). Touch can do the same later.
import {gamepad} from './gamepad.js'
export class KeyboardInput {
  constructor(mode){
    this.keys=new Set()
    this.disabled=false
    this.once=new Set()
    window.addEventListener('keydown',e=>{
      if(this.disabled||e.ctrlKey||e.metaKey||e.altKey)return
      if(e.code==='Tab'){
        // Shift+Tab and all menu/form navigation remain native.
        if(!document.body.dataset.guidance||e.shiftKey||![document.body,document.getElementById('townCanvas')].includes(e.target))return
        e.preventDefault()
        if(!e.repeat)this.once.add('objective')
        return
      }
      // Keep native slider, select and button navigation while allowing WASD.
      if(['INPUT','SELECT','BUTTON','SUMMARY','TEXTAREA'].includes(e.target.tagName)
        && !['KeyW','KeyA','KeyS','KeyD','KeyE','KeyT','KeyF','KeyG','KeyR','KeyV','KeyI','KeyL','ShiftLeft','ShiftRight','Escape'].includes(e.code))return
      if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault()
      if(!e.repeat)this.once.add(e.code)
      this.keys.add(e.code)
    })
    window.addEventListener('keyup',e=>this.keys.delete(e.code))
    window.addEventListener('blur',()=>this.clear())
    gamepad(this,mode)
  }
  clear(){this.steering=0;this.keys.clear();this.once.clear()}
  consume(code){const value=this.once.has(code);this.once.delete(code);return value}
  drive(){
    const key=(a,b)=>Number(this.keys.has(a)||this.keys.has(b))
    const steer=key('KeyD','ArrowRight')-key('KeyA','ArrowLeft')||this.steering||0
    return {boost:this.keys.has('ShiftLeft')||this.keys.has('ShiftRight'),brake:this.keys.has('Space'),throttle:key('KeyW','ArrowUp')-key('KeyS','ArrowDown'),steer}
  }
  read(yaw){
    if(this.disabled)return {x:0,z:0,run:false}
    const held=(a,b)=>this.keys.has(a)||this.keys.has(b)
    const x=Number(held('KeyD','ArrowRight'))-Number(held('KeyA','ArrowLeft'))
    const z=Number(held('KeyS','ArrowDown'))-Number(held('KeyW','ArrowUp'))
    return {x:x*Math.cos(yaw)+z*Math.sin(yaw),z:-x*Math.sin(yaw)+z*Math.cos(yaw),run:this.keys.has('ShiftLeft')||this.keys.has('ShiftRight')}
  }
}
