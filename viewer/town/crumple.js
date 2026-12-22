import * as T from 'three'

// Compress vertices in vehicle space. Keep the wheel joints and light effects independent.
export function crumple(model,dents=[]){
  const body=model.root.children[0]
  if(!body||model.applied===dents.length)return
  const v=new T.Vector3()
  body.traverse(mesh=>{
    if(!mesh.isMesh||mesh.material.transparent||mesh.material.map)return
    const g=mesh.geometry
    const pos=g.attributes.position
    if(!mesh.userData.undamaged)mesh.userData.undamaged=pos.clone()
    mesh.updateMatrix()
    const inverse=mesh.matrix.clone().invert()
    for(let i=0;i<pos.count;i++){
      v.fromBufferAttribute(mesh.userData.undamaged,i).applyMatrix4(mesh.matrix)
      for(const {long,side,depth} of dents){
        const falloff=Math.max(0,1-Math.hypot(v.x-long,v.z-side,(v.y-.82)*.8)/1.65)
        const amount=depth*falloff/Math.max(.4,Math.hypot(long,side))
        v.x-=long*amount;v.z-=side*amount
        v.y+=amount*.26*Math.sin(v.z*7+v.x*5)
      }
      v.applyMatrix4(inverse)
      pos.setXYZ(i,v.x,v.y,v.z)
    }
    pos.needsUpdate=true
    g.computeVertexNormals()
  })
  model.applied=dents.length
}
