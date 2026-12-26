import * as T from 'three'

// Keep one draw per material. All parts of a tree share an instance order.
export function vegetation(meshes){
  const cells=new Map(), matrices=meshes.map(m=>m.instanceMatrix.array.slice())
  const a=matrices[0]
  for(let i=0;i<a.length;i+=16){
    const x=Math.floor(a[i+12]/96),z=Math.floor(a[i+14]/96),key=x+','+z
    if(!cells.has(key))cells.set(key,{bounds:new T.Box3(
      new T.Vector3(x*96-16,-20,z*96-16),new T.Vector3(x*96+112,32,z*96+112)
    ),offsets:[],visible:false})
    cells.get(key).offsets.push(i)
  }
  // These buffers change contents, so the original bounding sphere is obsolete.
  for(const m of meshes){m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage)}
  let first=true
  return (view,eye,camera,range)=>{
    let dirty=first
    first=false
    for(const c of cells.values()){
      // Include off-camera casters around the moving 140 m shadow map.
      const visible=c.bounds.distanceToPoint(eye)<150||
        (view.intersectsBox(c.bounds)&&c.bounds.distanceToPoint(camera.position)<range)
      if(visible!==c.visible){dirty=true;c.visible=visible}
    }
    if(!dirty)return
    let n=0
    for(const c of cells.values())if(c.visible)for(const offset of c.offsets){
      for(let j=0;j<meshes.length;j++)
        meshes[j].instanceMatrix.array.set(matrices[j].subarray(offset,offset+16),n*16)
      n++
    }
    for(const m of meshes){
      m.count=n
      m.instanceMatrix.clearUpdateRanges()
      if(n){m.instanceMatrix.addUpdateRange(0,n*16);m.instanceMatrix.needsUpdate=true}
    }
  }
}
