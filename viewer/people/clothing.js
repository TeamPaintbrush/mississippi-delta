import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
// Seed the fabric grain so the same outfit looks consistent after reloading.
function wornCanvas(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=256
  const ctx=canvas.getContext('2d')
  let seed=173
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  ctx.fillStyle='#d9d6cb'
  ctx.fillRect(0,0,256,256)
  for(let i=0;i<16000;i++){
    ctx.fillStyle=random()>.5?'#ffffff55':'#47391f33'
    ctx.fillRect(random()*256,random()*256,1+random()*3,1)
  }
  for(let i=0;i<90;i++){
    ctx.fillStyle='#fff5dc88'
    ctx.fillRect(random()*256,random()*256,2+random()*15,1)
  }
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace
  return texture
}
export const fabric=wornCanvas()
export function wardrobe(figure,patch){
  const vest=new T.Group(),pouch=new T.Group()
  figure.getObjectByName('Spine').add(vest)
  figure.getObjectByName('Pelvis').add(pouch)
  function pad(group,color,w,h,d,x,y,z){
    const mesh=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,.009),
      new T.MeshStandardMaterial({color,map:fabric,roughness:.92}))
    mesh.position.set(x,y,z)
    group.add(mesh)
  }
  const cloth=0x303633,trim=0x1d2323
  for(const side of [-1,1]){
    pad(vest,cloth,.34,.305,.07,0,.193,side*.144)
    for(const x of [-.115,.115]){
      pad(vest,cloth,.068,.135,.066,x,.371,side*.115)
      pad(vest,trim,.061,.035,.077,x,.329,side*.115)
    }
    pad(vest,cloth,.063,.054,.25,side*.115,.425,0)
    pad(vest,trim,.055,.19,.27,side*.164,.155,0)
    for(let i=0;i<3;i++)pad(vest,trim,.31,.018,.012,0,.11+i*.043,side*.18)
    pad(vest,trim,.225,.07,.012,0,.267,side*.182)
    const canvas=document.createElement('canvas')
    canvas.width=256;canvas.height=64
    const ctx=canvas.getContext('2d')
    ctx.fillStyle='#e2dac2';ctx.font='bold 58px Arial';ctx.textAlign='center'
    ctx.fillText(patch,128,53,236)
    const label=new T.Mesh(new T.PlaneGeometry(.21,.055),
      new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true}))
    label.position.set(0,.267,side*.19)
    label.rotation.y=side===1?0:Math.PI
    vest.add(label)
  }
  pad(pouch,0x634d33,.124,.14,.068,.114,.008,.133)
  pad(pouch,0x86694b,.127,.06,.024,.114,.048,.169)
  pad(pouch,trim,.025,.064,.012,.114,.012,.184)
  const prop=figure.getObjectByName('DutyProp')
  const flash=figure.getObjectByName('Spark')
  let finish
  figure.traverse(node=>{
    if(node.material?.name==='333940')finish=node.material
  })
  return {vest,pouch,prop,flash,finish}
}
