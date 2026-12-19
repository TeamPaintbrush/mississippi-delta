import {vehicle} from './vehicles.js'
import {box,round,mark} from './parts.js'

export function wrecker(){
  const unit=vehicle(['Moss 41','truck',0xc38428,0xc38428,'','',-1])
  const arm=box(unit.root,0x494541,-1.88,1.99,0,2.92,.21,.24)
  arm.rotation.z=-.59
  round(unit.root,0x282420,-3.05,2.09,0,.034,1.35)
  box(unit.root,0xf49619,0,2.01,0,.32,.18,1.18)
  for(const side of [1,-1])mark(unit.root,'MOSS 41','#402917',.08,.82,side*.966,1.36,.31,side===1?0:Math.PI)
  return unit
}
