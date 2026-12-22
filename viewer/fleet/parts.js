import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

export function part(parent,geo,color,x,y,z){
  const m=new T.Mesh(geo,color?.isMaterial?color:new T.MeshStandardMaterial({color,roughness:.74,flatShading:true}))
  m.position.set(x,y,z)
  parent.add(m)
  return m
}
export function box(p,c,x,y,z,w,h,d,r=0){
  return part(p,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),c,x,y,z)
}
export function round(p,c,x,y,z,r,h,axis='y',top=r){
  const obj=part(p,new T.CylinderGeometry(top,r,h,16),c,x,y,z)
  if(axis==='z')obj.rotation.x=Math.PI/2
  if(axis==='x')obj.rotation.z=-Math.PI/2
  return obj
}
export function mark(p,text,ink,x,y,z,w,h,angle=0,roof=false){
  const canvas=document.createElement('canvas')
  canvas.width=roof?160:512;canvas.height=128
  const ctx=canvas.getContext('2d')
  ctx.fillStyle=ink;ctx.font='bold 108px sans-serif';ctx.textAlign='center'
  ctx.fillText(text,canvas.width/2,102,canvas.width-13)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  const m=part(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),x,y,z)
  if(roof)m.rotation.x=-Math.PI/2
  else m.rotation.y=angle
}
