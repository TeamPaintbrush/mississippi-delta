// Standard Gamepad API layout, shared by Xbox and PlayStation controllers.
function stick(x=0,y=0){
  const n=Math.hypot(x,y)
  const k=n>.18?Math.min(1,(n-.18)/.82)/n:0
  return [x*k,y*k]
}
export function controller(){
  let last=[],index,using=false
  function poll(pads){
    const p=Array.from(pads).find(p=>p?.connected&&p.mapping==='standard')
    if(!p){last=[];index=undefined;using=false;return null}
    const [x,y]=stick(...p.axes),[rx,ry]=stick(p.axes[2],p.axes[3])
    const down=p.buttons.map(b=>b.pressed||b.value>.5)
    const prev=index===p.index?last:[]
    const press=i=>down[i]&&!prev[i]
    index=p.index;last=down
    const trigger=i=>Math.max(0,((p.buttons[i]?.value||0)-.08)/.92)
    const throttle=trigger(7)-trigger(6)
    if(x||y||rx||ry||throttle||down.some(Boolean))using=true
    return using?{x,y,rx,ry,throttle,down,press}:null
  }
  return {poll,keyboard(){using=false}}
}

// Prefer the suspect closest to the stick direction, or the nearest with a neutral stick.
export function aimScore(pad,dx,dy,d){
  if(d>=32)return Infinity
  const n=Math.hypot(pad.rx,pad.ry)
  if(!n)return d
  const dot=(dx*pad.rx+dy*pad.ry)/(n*Math.hypot(dx,dy)||1)
  return dot>.55?(1-dot)*100+d*.1:Infinity
}
